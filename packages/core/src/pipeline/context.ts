import type {
  ExtractedJD,
  FitScore,
  SkillsCache,
  UserPrefs,
  GenerationContext,
  ProofPoint,
} from '../schemas/index.js'
import {
  selectProofPoints,
  extractKeywords,
  detectArchetype,
} from './proofs.js'

// ─────────────────────────────────────────────────────────────────────────────
// ASSEMBLE GENERATION CONTEXT
// Pure function — no LLM, no file I/O.
// Combines all inputs into the single object passed to every generative step.
// Both CV and cover letter generation read from this — nothing else.
//
// LLM-NOTE: This function is the boundary between the analytical pipeline
// (extract, score) and the generative pipeline (CV, cover).
// If something is wrong in the generated output, check here first.
// ─────────────────────────────────────────────────────────────────────────────

export function assembleContext(params: {
  jd: ExtractedJD
  fit: FitScore
  profile: SkillsCache
  prefs: UserPrefs
  interviewAdditions: ProofPoint[]
  tweakInstructions: string | null
}): GenerationContext {
  const { jd, fit, profile, prefs, interviewAdditions, tweakInstructions } = params

  const archetype = detectArchetype(jd, profile)
  const keywords = extractKeywords(jd)
  const proofPoints = selectProofPoints(jd, profile, interviewAdditions)
  const angle = buildAngle(jd, fit, archetype)
  const companyContext = resolveCompanyContext(jd)

  return {
    jd,
    fit,
    profile,
    prefs,
    archetype,
    keywordsToInject: keywords,
    proofPointsSelected: proofPoints,
    angle,
    tweakInstructions,
    interviewAdditions: interviewAdditions.map(pp => pp.impact),
    language: jd.language,
    companyContext,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// BUILD ANGLE
// Generates a short positioning narrative for this specific application.
// Used in both CV summary and cover letter.
// Pure function — derived from JD + fit data.
// ─────────────────────────────────────────────────────────────────────────────

function buildAngle(
  jd: ExtractedJD,
  fit: FitScore,
  archetype: string
): string {
  const matched = fit.dimensions.skillsAlignment.matched
  const missing = fit.dimensions.skillsAlignment.missing
  const seniority = jd.seniority

  const parts: string[] = []

  // Lead with archetype + seniority context
  parts.push(`${seniority !== 'unknown' ? seniority + ' ' : ''}${archetype} engineer`)

  // Emphasize strongest matched skills (top 3)
  if (matched.length > 0) {
    parts.push(`strong in ${matched.slice(0, 3).join(', ')}`)
  }

  // Acknowledge key gap honestly (only if it exists)
  if (missing.length > 0 && fit.dimensions.skillsAlignment.score < 4) {
    parts.push(`growing in ${missing.slice(0, 2).join(', ')}`)
  }

  // Add company context signal
  if (jd.companySize === 'startup' || jd.companySize === 'scaleup') {
    parts.push('comfortable with ownership and ambiguity')
  } else if (jd.companySize === 'enterprise') {
    parts.push('experienced working in structured environments')
  }

  return parts.join(', ') + '.'
}

// ─────────────────────────────────────────────────────────────────────────────
// RESOLVE COMPANY CONTEXT
// Maps JD companySize to GenerationContext companyContext.
// Affects tone in both CV summary and cover letter generation.
// ─────────────────────────────────────────────────────────────────────────────

function resolveCompanyContext(
  jd: ExtractedJD
): 'startup' | 'scaleup' | 'enterprise' | 'unknown' {
  return jd.companySize === 'unknown' ? 'unknown' : jd.companySize
}
