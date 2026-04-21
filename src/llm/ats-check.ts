import { ATSResultSchema, type ATSResult, type ExtractedJD } from '../schemas/index.js'
import { callLLM, loadPrompt, MODELS, LLMError } from './client.js'

// ─────────────────────────────────────────────────────────────────────────────
// CHECK ATS
// Simulates ATS keyword matching against the generated CV HTML.
// Uses Haiku — analytical task, no creativity needed.
// ─────────────────────────────────────────────────────────────────────────────

export async function checkATS(
  cvHtml: string,
  jd: ExtractedJD
): Promise<ATSResult> {
  const prompt = loadPrompt('ats-check.v1')

  // Strip HTML tags for cleaner text extraction by the LLM
  // LLM-NOTE: We strip tags server-side rather than asking the LLM to handle
  // HTML parsing — cheaper and more reliable.
  const cvText = cvHtml
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const userMessage = JSON.stringify({
    cvText,
    jd: {
      role: jd.role,
      stack: jd.stack,
      requirements: jd.requirements,
      niceToHave: jd.niceToHave,
      seniority: jd.seniority,
    },
  })

  const raw = await callLLM(MODELS.fast, prompt, userMessage, 0, undefined, 'ats')

  const result = ATSResultSchema.safeParse(raw)
  if (!result.success) {
    throw new LLMError(
      `ATS check returned invalid schema:\n${result.error.message}`
    )
  }

  return result.data
}
