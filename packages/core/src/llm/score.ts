import { FitScoreSchema, type FitScore, type ExtractedJD, type SkillsCache, type UserPrefs } from '../schemas/index.js'
import { callLLM, loadPrompt, MODELS, LLMError } from './client.js'

// ─────────────────────────────────────────────────────────────────────────────
// SCORE FIT
// Evaluates the match between JD and profile across 5 dimensions.
// Uses SkillsCache (not full cv.md) — cheaper and sufficient for scoring.
// ─────────────────────────────────────────────────────────────────────────────

export async function scoreFit(
  jd: ExtractedJD,
  cache: SkillsCache,
  prefs: UserPrefs
): Promise<FitScore> {
  const prompt = loadPrompt('score-fit.v1')

  const userMessage = JSON.stringify({
    jd: {
      company: jd.company,
      role: jd.role,
      seniority: jd.seniority,
      remote: jd.remote,
      stack: jd.stack,
      requirements: jd.requirements,
      niceToHave: jd.niceToHave,
      companySize: jd.companySize,
      sector: jd.sector,
    },
    profile: {
      stack: cache.stack,
      yearsTotal: cache.yearsTotal,
      archetypes: cache.archetypes,
      strengths: cache.strengths,
    },
    prefs: {
      remotePolicy: prefs.remotePolicy,
      locations: prefs.locations,
      seniorityTarget: prefs.seniorityTarget,
      salaryMin: prefs.salaryMin,
      salaryMax: prefs.salaryMax,
    },
  })

  const raw = await callLLM(MODELS.fast, prompt, userMessage, 0, undefined, 'score')

  const result = FitScoreSchema.safeParse(raw)
  if (!result.success) {
    throw new LLMError(
      `Fit scoring returned invalid schema:\n${result.error.message}`
    )
  }

  return result.data
}
