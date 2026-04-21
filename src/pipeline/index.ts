import { readFileSync } from 'fs'
import { join } from 'path'
import chalk from 'chalk'
import ora from 'ora'
import inquirer from 'inquirer'

import { loadPrefs, loadSkillsCache } from '../profile.js'
import { extractJD } from '../llm/extract.js'
import { scoreFit } from '../llm/score.js'
import { generateCV } from '../llm/generate-cv.js'
import { generateCover } from '../llm/generate-cover.js'
import { checkATS } from '../llm/ats-check.js'
import {
  detectGaps,
  generateInterviewQuestions,
  formatProofPoint,
  formatProofPointMarkdown,
} from '../llm/interview.js'
import { assembleContext } from './context.js'
import { generateApplicationId } from './proofs.js'
import {
  findByHash,
  appendApplication,
  ensureOutputDir,
} from '../tracker.js'
import { writeOutputs, buildContextMd, renderCVtoHTML } from '../output.js'
import { LIMITS, PipelineError, costTracker } from '../llm/client.js'
import { appendProofPointToCV } from '../profile.js'
import type { ProofPoint } from '../schemas/index.js'

// ─────────────────────────────────────────────────────────────────────────────
// RUN OPTIONS
// ─────────────────────────────────────────────────────────────────────────────

export interface RunOptions {
  jdFile: string            // path to offer .txt file
  dryRun?: boolean          // extract + score only, no generation
  tweak?: boolean           // prompt for tweak instructions before generation
  skipInterview?: boolean   // skip interview step even if gaps detected
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PIPELINE
// ─────────────────────────────────────────────────────────────────────────────

export async function run(options: RunOptions): Promise<void> {
  const { jdFile, dryRun = false, tweak = false, skipInterview = false } = options

  costTracker.reset()
  console.log(chalk.bold('\n🚀 career-ops-fr\n'))

  // ── Step 1: Load profile ──────────────────────────────────────────────────
  const spinner = ora('Loading profile...').start()
  let prefs, cache
  try {
    prefs = loadPrefs()
    cache = loadSkillsCache()
    spinner.succeed(chalk.green('Profile loaded'))
  } catch (err) {
    spinner.fail()
    throw err
  }

  // ── Step 2: Read JD file ──────────────────────────────────────────────────
  let rawText: string
  try {
    rawText = readFileSync(jdFile, 'utf8').trim()
    if (rawText.length < 100) {
      throw new PipelineError(`JD file seems too short (${rawText.length} chars): ${jdFile}`)
    }
  } catch (err: any) {
    if (err.code === 'ENOENT') {
      throw new PipelineError(`JD file not found: ${jdFile}`)
    }
    throw err
  }

  // ── Step 3: Extract JD ────────────────────────────────────────────────────
  const extractSpinner = ora('Extracting job description...').start()
  const jd = await extractJD(rawText)
  extractSpinner.succeed(
    chalk.green(`Extracted: ${chalk.bold(jd.role)} @ ${chalk.bold(jd.company)}`)
  )

  // ── Step 4: Dedup check ───────────────────────────────────────────────────
  const existing = findByHash(jd.hash)
  if (existing) {
    console.log(chalk.yellow(
      `\n⚠️  Already evaluated: ${existing.company} — ${existing.role} (${existing.id})`
    ))
    const { proceed } = await inquirer.prompt([{
      type: 'confirm',
      name: 'proceed',
      message: 'Re-run anyway?',
      default: false,
    }])
    if (!proceed) {
      console.log(chalk.gray('Exiting. Existing evaluation preserved.'))
      return
    }
  }

  // ── Step 5: Score fit ─────────────────────────────────────────────────────
  const scoreSpinner = ora('Scoring fit...').start()
  const fit = await scoreFit(jd, cache, prefs)
  scoreSpinner.succeed(
    chalk.green(`Score: ${chalk.bold(fit.overall.toFixed(1))}/5 (${gradeColor(fit.grade)})`)
  )

  // Print dimension breakdown
  console.log(chalk.gray(`  Role match:      ${fit.dimensions.roleMatch.score}/5 — ${fit.dimensions.roleMatch.reason}`))
  console.log(chalk.gray(`  Skills:          ${fit.dimensions.skillsAlignment.score}/5`))
  console.log(chalk.gray(`  Matched:         ${fit.dimensions.skillsAlignment.matched.join(', ') || 'none'}`))
  if (fit.dimensions.skillsAlignment.missing.length > 0) {
    console.log(chalk.yellow(`  Missing:         ${fit.dimensions.skillsAlignment.missing.join(', ')}`))
  }
  console.log(chalk.gray(`  Seniority:       ${fit.dimensions.seniority.score}/5`))
  console.log(chalk.gray(`  Remote:          ${fit.dimensions.remote.score}/5`))

  // ── Step 6: Gate check ────────────────────────────────────────────────────
  if (fit.gateFailed) {
    console.log(chalk.red(`\n🚫 Gate failed: ${fit.gateReason}`))
    const { proceed } = await inquirer.prompt([{
      type: 'confirm',
      name: 'proceed',
      message: `Score is ${fit.overall.toFixed(1)}/5 — continue anyway?`,
      default: false,
    }])
    if (!proceed) {
      console.log(chalk.gray('Skipped. Not logged to tracker.'))
      return
    }
  }

  // ── Dry run exit ──────────────────────────────────────────────────────────
  if (dryRun) {
    console.log(chalk.cyan('\n--dry-run: stopping before generation. No files written.'))
    return
  }

  // ── Step 7: Interview mode ────────────────────────────────────────────────
  const interviewAdditions: ProofPoint[] = []
  const interviewTexts: string[] = []

  if (!skipInterview) {
    const gaps = detectGaps(jd, cache)

    if (gaps.length > 0) {
      console.log(chalk.cyan(`\n💬 Interview mode — ${gaps.length} gap(s) detected\n`))
      const questions = await generateInterviewQuestions(gaps, jd)

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i]
        console.log(chalk.bold(`\n[${i + 1}/${questions.length}] Gap: ${q.gap}`))
        console.log(q.question)

        const { answer } = await inquirer.prompt([{
          type: 'input',
          name: 'answer',
          message: '>',
        }])

        if (!answer.trim()) {
          console.log(chalk.gray('Skipped.'))
          continue
        }

        // Follow-up if answer is very short
        let finalAnswer = answer
        if (q.followUp && answer.trim().split(' ').length < 8) {
          console.log(chalk.gray(q.followUp))
          const { followUpAnswer } = await inquirer.prompt([{
            type: 'input',
            name: 'followUpAnswer',
            message: '>',
          }])
          if (followUpAnswer.trim()) {
            finalAnswer = `${answer}. ${followUpAnswer}`
          }
        }

        // Ask disposition
        const { disposition } = await inquirer.prompt([{
          type: 'list',
          name: 'disposition',
          message: 'How should I use this?',
          choices: [
            { name: '1. Add to cv.md permanently', value: 'permanent' },
            { name: '2. Use for this application only', value: 'temporary' },
            { name: '3. Skip — don\'t use it', value: 'skip' },
          ],
        }])

        if (disposition === 'skip') continue

        // Format the answer as a proof point
        const nextId = `PP${String(cache.proofPoints.length + interviewAdditions.length + 1).padStart(3, '0')}`
        const proofPoint = await formatProofPoint(finalAnswer, q.gap, nextId)

        if (disposition === 'permanent') {
          const mdBlock = formatProofPointMarkdown(proofPoint)
          appendProofPointToCV(mdBlock)
          console.log(chalk.green(`✓ Added to cv.md: [${proofPoint.id}] ${proofPoint.title}`))
          console.log(chalk.gray('  Remember to run build-profile before the next application.'))
        }

        interviewAdditions.push(proofPoint)
        interviewTexts.push(finalAnswer)
      }
    } else {
      console.log(chalk.gray('\nNo gaps detected — interview step skipped.'))
    }
  }

  // ── Step 8: Tweak instructions ────────────────────────────────────────────
  let tweakInstructions: string | null = null
  if (tweak) {
    const { tweakText } = await inquirer.prompt([{
      type: 'input',
      name: 'tweakText',
      message: 'Any specific instructions for this application? (Enter to skip)',
    }])
    tweakInstructions = tweakText.trim() || null
    if (tweakInstructions) {
      console.log(chalk.gray(`  Tweak: "${tweakInstructions}"`))
    }
  }

  // ── Step 9: Assemble context ──────────────────────────────────────────────
  const ctx = assembleContext({
    jd, fit, profile: cache, prefs,
    interviewAdditions,
    tweakInstructions,
  })

  console.log(chalk.gray(`\n  Archetype: ${ctx.archetype}`))
  console.log(chalk.gray(`  Angle: ${ctx.angle}`))
  console.log(chalk.gray(`  Keywords: ${ctx.keywordsToInject.slice(0, 6).join(', ')}...`))
  console.log(chalk.gray(`  Proof points: ${ctx.proofPointsSelected.map(p => p.id).join(', ')}`))

  // ── Step 10: Generate CV ──────────────────────────────────────────────────
  console.log(chalk.cyan('\n📝 Generating CV...\n'))
  const cvContentRaw = await generateCV(ctx, chunk => process.stdout.write(chalk.gray(chunk)))
  // Override contact fields with authoritative values from prefs — never let LLM hallucinate these
  const cvContent = {
    ...cvContentRaw,
    contact: {
      ...cvContentRaw.contact,
      name: prefs.name,
      email: prefs.email,
      phone: prefs.phone,
      location: prefs.location ?? cvContentRaw.contact.location,
      linkedin: prefs.linkedin ?? cvContentRaw.contact.linkedin,
      github: prefs.github ?? cvContentRaw.contact.github,
      website: prefs.website ?? cvContentRaw.contact.website,
    },
  }
  console.log('\n')

  // ── Step 11: Generate cover letter ───────────────────────────────────────
  console.log(chalk.cyan('✉️  Generating cover letter...\n'))
  const coverHtml = await generateCover(ctx, chunk => process.stdout.write(chalk.gray(chunk)))
  console.log('\n')

  // ── Step 12: ATS check ────────────────────────────────────────────────────
  const atsSpinner = ora('Running ATS check...').start()
  const cvHtml = renderCVtoHTML(cvContent, ctx.language)
  const ats = await checkATS(cvHtml, jd)
  atsSpinner.succeed(
    chalk.green(`ATS score: ${atsScoreColor(ats.score)}`)
  )

  if (ats.keywordsMissing.length > 0) {
    console.log(chalk.yellow(`  Missing keywords: ${ats.keywordsMissing.join(', ')}`))
  }
  if (ats.suggestions.length > 0) {
    ats.suggestions.forEach(s => console.log(chalk.gray(`  → ${s}`)))
  }

  // Gate: warn if ATS score is low
  if (ats.score < LIMITS.atsWarnThreshold) {
    const { proceed } = await inquirer.prompt([{
      type: 'confirm',
      name: 'proceed',
      message: `ATS score is ${ats.score}/100 — continue writing files anyway?`,
      default: true,
    }])
    if (!proceed) {
      console.log(chalk.gray('Files not written. Try again with --tweak to adjust.'))
      return
    }
  }

  // ── Step 13: Write files ──────────────────────────────────────────────────
  const id = generateApplicationId(jd.company, ctx.archetype)
  const dir = ensureOutputDir(id)

  const promptVersions: Record<string, string> = {
    extract: 'v1', score: 'v1', cv: 'v2', cover: 'v3', ats: 'v1',
  }

  const contextMd = buildContextMd({
    id,
    company: jd.company,
    role: jd.role,
    score: fit.overall,
    grade: fit.grade,
    atsScore: ats.score,
    archetype: ctx.archetype,
    language: ctx.language,
    promptVersions,
    jdStack: jd.stack,
    jdSeniority: jd.seniority,
    jdRemote: jd.remote,
    salaryMentioned: jd.salaryMentioned,
    companySize: jd.companySize,
    matchedSkills: fit.dimensions.skillsAlignment.matched,
    missingSkills: fit.dimensions.skillsAlignment.missing,
    atsKeywordsMissing: ats.keywordsMissing,
    keywordsInjected: ctx.keywordsToInject,
    proofPointsUsed: ctx.proofPointsSelected.map(p => p.id),
    angle: ctx.angle,
    tweakInstructions,
    interviewAdditions: interviewTexts,
    date: new Date().toISOString().slice(0, 10),
  })

  writeOutputs({
    dir,
    id,
    cvContent,
    coverHtml,
    language: ctx.language,
    contextMd,
    contact: {
      name: cvContent.contact.name,
      title: cvContent.contact.title,
      email: cvContent.contact.email,
      location: cvContent.contact.location,
      linkedin: cvContent.contact.linkedin,
    },
    company: jd.company,
    role: jd.role,
  })

  // ── Step 14: Update tracker ───────────────────────────────────────────────
  appendApplication({
    id,
    company: jd.company,
    role: jd.role,
    archetype: ctx.archetype,
    stack: jd.stack,
    companyContext: ctx.companyContext,
    language: ctx.language,
    hash: jd.hash,
    score: fit.overall,
    grade: fit.grade,
    recommendation: fit.recommendation,
    atsScore: ats.score,
    status: 'pending',
    appliedAt: null,
    dir: join('outputs', id),
    promptVersions,
    tweaked: false,
    tweakNotes: '',
    humanNotes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })

  // ── Done ──────────────────────────────────────────────────────────────────
  console.log(chalk.bold.green(`\n✅ Done — ${id}\n`))
  console.log(chalk.white(`  context.md  → outputs/${id}/context.md`))
  console.log(chalk.white(`  cv.html     → outputs/${id}/cv.html`))
  console.log(chalk.white(`  cover.html  → outputs/${id}/cover.html`))
  console.log(chalk.gray(`\n  When ready to send: npm run pdf ${id}`))
  console.log(chalk.gray(`  To update status:   npm run update ${id} --status applied\n`))

  // ── Cost summary ──────────────────────────────────────────────────────────
  const { totalCostUsd, rows } = costTracker.summary()
  console.log(chalk.bold('  Cost breakdown:'))
  for (const row of rows) {
    console.log(chalk.gray(`    ${row.step.padEnd(12)} ${String(row.tokens).padStart(6)} tok   $${row.costUsd.toFixed(4)}`))
  }
  console.log(chalk.bold(`    ${'total'.padEnd(12)}              $${totalCostUsd.toFixed(4)}\n`))
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function gradeColor(grade: string): string {
  const colors: Record<string, (s: string) => string> = {
    A: chalk.bold.green,
    B: chalk.green,
    C: chalk.yellow,
    D: chalk.red,
    F: chalk.bold.red,
  }
  return (colors[grade] ?? chalk.white)(grade)
}

function atsScoreColor(score: number): string {
  if (score >= 90) return chalk.bold.green(`${score}/100`)
  if (score >= 75) return chalk.green(`${score}/100`)
  if (score >= 60) return chalk.yellow(`${score}/100`)
  return chalk.red(`${score}/100`)
}
