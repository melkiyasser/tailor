import { readFileSync } from 'fs'
import { join } from 'path'

import { loadPrefs, loadSkillsCache } from '../profile.js'
import { extractJD } from '../llm/extract.js'
import { scoreFit } from '../llm/score.js'
import { generateCV } from '../llm/generate-cv.js'
import { generateCover } from '../llm/generate-cover.js'
import { checkATS } from '../llm/ats-check.js'
import { detectGaps, generateInterviewQuestions, formatProofPoint } from '../llm/interview.js'
import { assembleContext } from './context.js'
import { generateApplicationId } from './proofs.js'
import { findByHash, appendApplication, ensureOutputDir } from '../tracker.js'
import { writeOutputs, buildContextMd, renderCVtoHTML } from '../output.js'
import { LIMITS, PipelineError, costTracker } from '../llm/client.js'
import type {
  ApplicationRecord,
  FitScore,
  ATSResult,
  CVContent,
  ExtractedJD,
} from '../schemas/index.js'

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export interface HeadlessRunOptions {
  jdText: string
  skipInterview?: boolean
  tweakInstructions?: string
  forceProceed?: boolean   // bypass dedup warning, gate check, ATS warning
}

export interface PipelineResult {
  id: string
  record: ApplicationRecord
  jd: ExtractedJD
  fit: FitScore
  ats: ATSResult
  cvContent: CVContent
  coverHtml: string
  duplicate: ApplicationRecord | null  // non-null if a prior run existed
  cost: {
    totalCostUsd: number
    rows: Array<{ step: string; tokens: number; costUsd: number }>
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// HEADLESS PIPELINE
// Same steps as the interactive CLI pipeline — no prompts, no spinners.
// All gate decisions handled via forceProceed or thrown PipelineError.
// ─────────────────────────────────────────────────────────────────────────────

export async function runHeadless(options: HeadlessRunOptions): Promise<PipelineResult> {
  const {
    jdText,
    skipInterview = false,
    tweakInstructions = null,
    forceProceed = false,
  } = options

  costTracker.reset()

  if (!jdText || jdText.trim().length < 100) {
    throw new PipelineError(`JD text is too short (${jdText?.trim().length ?? 0} chars). Paste the full job description.`)
  }

  // ── Step 1: Load profile ──────────────────────────────────────────────────
  const prefs = loadPrefs()
  const cache = loadSkillsCache()

  // ── Step 2: Extract JD ────────────────────────────────────────────────────
  const jd = await extractJD(jdText)

  // ── Step 3: Dedup check ───────────────────────────────────────────────────
  const duplicate = findByHash(jd.hash)
  if (duplicate && !forceProceed) {
    throw new PipelineError(
      `DUPLICATE: Already evaluated "${duplicate.company} — ${duplicate.role}" (${duplicate.id}). ` +
      `Pass forceProceed=true to re-run.`
    )
  }

  // ── Step 4: Score fit ─────────────────────────────────────────────────────
  const fit = await scoreFit(jd, cache, prefs)

  // ── Step 5: Gate check ────────────────────────────────────────────────────
  if (fit.gateFailed && !forceProceed) {
    throw new PipelineError(
      `GATE_FAILED: Fit score ${fit.overall.toFixed(1)}/5 — ${fit.gateReason}. ` +
      `Pass forceProceed=true to override.`
    )
  }

  // ── Step 6: Interview mode (gap detection, no user Q&A) ───────────────────
  // In headless mode we detect gaps but skip the interactive Q&A.
  // The API can expose detected gaps separately if needed.
  const interviewAdditions: import('../schemas/index.js').ProofPoint[] = []

  if (!skipInterview) {
    const gaps = detectGaps(jd, cache)
    if (gaps.length > 0) {
      const questions = await generateInterviewQuestions(gaps, jd)
      // No user interaction — skip. Gaps are visible in the fit score dimensions.
      void questions // acknowledged but not used in headless mode
    }
  }

  // ── Step 7: Assemble context ──────────────────────────────────────────────
  const ctx = assembleContext({
    jd, fit, profile: cache, prefs,
    interviewAdditions,
    tweakInstructions: tweakInstructions ?? null,
  })

  // ── Step 8: Generate CV ───────────────────────────────────────────────────
  const cvContentRaw = await generateCV(ctx)
  const cvContent: CVContent = {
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

  // ── Step 9: Generate cover letter ─────────────────────────────────────────
  const coverHtml = await generateCover(ctx)

  // ── Step 10: ATS check ────────────────────────────────────────────────────
  const cvHtml = renderCVtoHTML(cvContent, ctx.language)
  const ats = await checkATS(cvHtml, jd)

  if (ats.score < LIMITS.atsWarnThreshold && !forceProceed) {
    throw new PipelineError(
      `ATS_LOW: ATS score is ${ats.score}/100. ` +
      `Pass forceProceed=true to write files anyway.`
    )
  }

  // ── Step 11: Write files ──────────────────────────────────────────────────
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
    tweakInstructions: tweakInstructions ?? null,
    interviewAdditions: [],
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

  // ── Step 12: Update tracker ───────────────────────────────────────────────
  const record: ApplicationRecord = {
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
    tweaked: !!tweakInstructions,
    tweakNotes: tweakInstructions ?? '',
    humanNotes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  appendApplication(record)

  return {
    id,
    record,
    jd,
    fit,
    ats,
    cvContent,
    coverHtml,
    duplicate,
    cost: costTracker.summary(),
  }
}
