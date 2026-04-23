import type { GenerationContext } from '../schemas/index.js'
import { callLLMStream, loadPrompt, MODELS, LLMError } from './client.js'

// ─────────────────────────────────────────────────────────────────────────────
// GENERATE COVER LETTER
// Returns HTML string directly (cover letter is simpler than CV —
// no complex schema needed, just structured prose).
// ─────────────────────────────────────────────────────────────────────────────

export async function generateCover(
  ctx: GenerationContext,
  onChunk?: (text: string) => void
): Promise<string> {
  const prompt = loadPrompt('cover-letter.v3', [
    `cover-rules-${ctx.language}`,
  ])

  const userMessage = buildCoverUserMessage(ctx)
  const raw = await callLLMStream(MODELS.smart, prompt, userMessage, onChunk, 'cover')

  // Cover letter output is HTML — basic sanity check
  if (!raw.includes('<') || raw.length < 100) {
    throw new LLMError(
      `Cover letter generation returned unexpected output.\nRaw:\n${raw.slice(0, 300)}`
    )
  }

  return raw
}

function buildCoverUserMessage(ctx: GenerationContext): string {
  // Use top proof point as the primary anchor for the letter
  const topProofPoint = ctx.proofPointsSelected[0]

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
      sector: ctx.jd.sector,
      rawText: ctx.jd.rawText,
    },
    angle: ctx.angle,
    primaryProofPoint: topProofPoint ? {
      impact: topProofPoint.impact,
      context: topProofPoint.context,
      stack: topProofPoint.stack,
    } : null,
    interviewAdditions: ctx.interviewAdditions,
    tweakInstructions: ctx.tweakInstructions,
    candidateName: ctx.prefs.name,
    fitScore: ctx.fit.overall,
    fitGrade: ctx.fit.grade,
    skillsMatched: ctx.fit.dimensions.skillsAlignment.matched,
    skillsMissing: ctx.fit.dimensions.skillsAlignment.missing,
  }, null, 2)
}
