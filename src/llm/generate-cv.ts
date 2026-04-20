import { CVContentSchema, type CVContent, type GenerationContext } from '../schemas/index.js'
import { callLLMStream, loadPrompt, MODELS, LLMError, parseJSON } from './client.js'

// ─────────────────────────────────────────────────────────────────────────────
// GENERATE CV
// Sends GenerationContext to Sonnet and returns structured CVContent JSON.
// The LLM outputs JSON, not HTML — the renderer handles formatting.
// Streams to terminal so user sees progress.
// ─────────────────────────────────────────────────────────────────────────────

export async function generateCV(
  ctx: GenerationContext,
  onChunk?: (text: string) => void
): Promise<CVContent> {
  // Load main prompt + locale-specific rules + ATS rules
  const prompt = loadPrompt('tailor-cv.v1', [
    'cv-rules-ats',
    `cv-rules-${ctx.language}`,
  ])

  const userMessage = buildCVUserMessage(ctx)

  const raw = await callLLMStream(MODELS.smart, prompt, userMessage, onChunk)

  let parsed: unknown
  try {
    parsed = parseJSON(raw)
  } catch {
    throw new LLMError(`CV generation returned non-JSON output.\nRaw:\n${raw.slice(0, 500)}`)
  }

  const result = CVContentSchema.safeParse(parsed)
  if (!result.success) {
    throw new LLMError(
      `CV generation returned invalid schema:\n${result.error.message}`
    )
  }

  return result.data
}

// ─────────────────────────────────────────────────────────────────────────────
// BUILD CV USER MESSAGE
// Assembles all context the LLM needs to generate the CV.
// Everything is here — no mid-generation file reads.
// ─────────────────────────────────────────────────────────────────────────────

function buildCVUserMessage(ctx: GenerationContext): string {
  return JSON.stringify({
    application: {
      company: ctx.jd.company,
      role: ctx.jd.role,
      archetype: ctx.archetype,
      language: ctx.language,
      companyContext: ctx.companyContext,
    },
    jd: {
      requirements: ctx.jd.requirements,
      stack: ctx.jd.stack,
      niceToHave: ctx.jd.niceToHave,
      seniority: ctx.jd.seniority,
      rawText: ctx.jd.rawText,
    },
    keywordsToInject: ctx.keywordsToInject,
    angle: ctx.angle,
    selectedProofPoints: ctx.proofPointsSelected.map(pp => ({
      title: pp.title,
      impact: pp.impact,
      context: pp.context,
      stack: pp.stack,
      scope: pp.scope,
    })),
    interviewAdditions: ctx.interviewAdditions,
    tweakInstructions: ctx.tweakInstructions,
    profile: {
      name: ctx.prefs.name,
      yearsTotal: ctx.profile.yearsTotal,
      skillCategories: ctx.profile.skillCategories,
      strengths: ctx.profile.strengths,
      languages: ctx.profile.languages,
    },
    fitScore: {
      overall: ctx.fit.overall,
      grade: ctx.fit.grade,
      matched: ctx.fit.dimensions.skillsAlignment.matched,
      missing: ctx.fit.dimensions.skillsAlignment.missing,
    },
  }, null, 2)
}
