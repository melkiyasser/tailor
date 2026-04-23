import { CVContentSchema, type CVContent, type GenerationContext, type ExperienceSource } from '../schemas/index.js'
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
  const prompt = loadPrompt('tailor-cv.v2', [
    'cv-rules-ats',
    `cv-rules-${ctx.language}`,
  ])

  const userMessage = buildCVUserMessage(ctx)

  const raw = await callLLMStream(MODELS.smart, prompt, userMessage, onChunk, 'cv')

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
    experienceSources: buildExperienceSources(ctx),
    interviewAdditions: ctx.interviewAdditions,
    tweakInstructions: ctx.tweakInstructions,
    profile: {
      name: ctx.prefs.name,
      email: ctx.prefs.email,
      phone: ctx.prefs.phone,
      location: ctx.prefs.location ?? null,
      linkedin: ctx.prefs.linkedin ?? null,
      github: ctx.prefs.github ?? null,
      website: ctx.prefs.website ?? null,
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

// ─────────────────────────────────────────────────────────────────────────────
// BUILD EXPERIENCE SOURCES
// Filters the tagged bullet pool by the detected archetype so Sonnet only sees
// bullets relevant to this application. Bullets tagged [] or [all] always pass.
// roleVariants gives Sonnet explicit title options to choose from.
// ─────────────────────────────────────────────────────────────────────────────

function buildExperienceSources(ctx: GenerationContext): ReturnType<typeof mapExperienceSource>[] | null {
  if (!ctx.profile.experiences?.length) return null

  return ctx.profile.experiences.map(exp => mapExperienceSource(exp, ctx.archetype))
}

function mapExperienceSource(exp: ExperienceSource, archetype: string) {
  const candidateBullets = exp.bullets
    .filter(b => b.archetypes.length === 0 || b.archetypes.includes(archetype) || b.archetypes.includes('all'))
    .map(b => b.text)

  return {
    company: exp.company,
    location: exp.location,
    period: exp.period,
    defaultRole: exp.defaultRole,
    roleVariants: exp.roleVariants ?? null,
    candidateBullets,
  }
}
