#!/usr/bin/env node
import chalk from 'chalk'
import ora from 'ora'
import inquirer from 'inquirer'
import {
  readCVMarkdown,
  writeSkillsCache,
  appendProofPointToCV,
} from '../profile.js'
import { callLLM, loadPrompt, MODELS, LLMError } from '../llm/client.js'
import { formatProofPoint, formatProofPointMarkdown } from '../llm/interview.js'
import { SkillsCacheSchema } from '../schemas/index.js'
import { z } from 'zod'

const args = process.argv.slice(2)
const skipInterview = args.includes('--no-interview')

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE GAP QUESTIONS SCHEMA
// Haiku returns a list of targeted gap questions based on cv.md content.
// ─────────────────────────────────────────────────────────────────────────────

const GapQuestionsSchema = z.array(z.object({
  category: z.string(),       // "Testing", "Mentoring", "Accessibility"...
  question: z.string(),
  followUp: z.string().optional(),
}))

async function buildProfile(): Promise<void> {
  console.log(chalk.bold('\n🔧 build-profile\n'))

  // ── Step 1: Read cv.md ────────────────────────────────────────────────────
  const spinner = ora('Reading cv.md...').start()
  const cvText = readCVMarkdown()
  spinner.succeed(chalk.green(`cv.md loaded (${cvText.length} chars)`))

  // ── Step 2: Profile interview (unless --no-interview) ─────────────────────
  if (!skipInterview) {
    console.log(chalk.cyan('\n💬 Profile interview — I\'ll ask about gaps in your cv.md\n'))

    const gapSpinner = ora('Detecting gaps in your profile...').start()
    const gapPrompt = loadPrompt('interview-profile.v1')
    const raw = await callLLM(MODELS.fast, gapPrompt, cvText)
    const parsed = GapQuestionsSchema.safeParse(raw)

    if (!parsed.success) {
      gapSpinner.fail('Could not generate gap questions')
      console.log(chalk.gray('Skipping interview, continuing with compression.'))
    } else {
      const questions = parsed.data
      gapSpinner.succeed(chalk.green(`${questions.length} gap question(s) generated`))

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i]
        console.log(chalk.bold(`\n[${i + 1}/${questions.length}] ${q.category}`))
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

        // Follow-up for short answers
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

        // Ask to add permanently
        const { addToCV } = await inquirer.prompt([{
          type: 'confirm',
          name: 'addToCV',
          message: 'Add this to cv.md?',
          default: true,
        }])

        if (!addToCV) continue

        // Format and append
        const nextId = `PP${String(i + 100).padStart(3, '0')}` // temp ID, user can rename
        try {
          const pp = await formatProofPoint(finalAnswer, q.category, nextId)
          const mdBlock = formatProofPointMarkdown(pp)
          appendProofPointToCV(mdBlock)
          console.log(chalk.green(`✓ Added: [${pp.id}] ${pp.title}`))
        } catch {
          console.log(chalk.yellow('Could not format — saving raw answer instead.'))
          appendProofPointToCV(`\n<!-- RAW ANSWER: ${q.category} -->\n<!-- ${finalAnswer} -->\n`)
        }
      }
    }
  } else {
    console.log(chalk.gray('--no-interview: skipping profile gap interview.'))
  }

  // ── Step 3: Compress cv.md → skills-cache.json ────────────────────────────
  const compressSpinner = ora('Compressing profile...').start()

  const compressPrompt = loadPrompt('compress-profile.v1')

  // Re-read cv.md in case interview added new proof points
  const updatedCV = readCVMarkdown()
  const raw = await callLLM(MODELS.fast, compressPrompt, updatedCV, 0, 8192)

  const result = SkillsCacheSchema.safeParse(raw)
  if (!result.success) {
    compressSpinner.fail()
    throw new LLMError(
      `Profile compression returned invalid schema:\n${result.error.message}`
    )
  }

  // Inject current timestamp
  const cache = {
    ...result.data,
    builtAt: new Date().toISOString(),
  }

  writeSkillsCache(cache)
  compressSpinner.succeed(
    chalk.green(`skills-cache.json written — ${cache.proofPoints.length} proof points, ${cache.stack.length} stack items`)
  )

  console.log(chalk.bold.green('\n✅ Profile ready\n'))
  console.log(chalk.gray(`  Archetypes: ${cache.archetypes.join(', ')}`))
  console.log(chalk.gray(`  Stack:      ${cache.stack.slice(0, 8).join(', ')}...`))
  console.log(chalk.gray(`  Years:      ${cache.yearsTotal}\n`))
}

buildProfile().catch(err => {
  console.error(chalk.red('\n❌ build-profile failed:'), err.message)
  process.exit(1)
})
