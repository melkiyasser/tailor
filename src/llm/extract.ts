import { createHash } from 'crypto'
import { ExtractedJDSchema, type ExtractedJD } from '../schemas/index.js'
import { callLLM, loadPrompt, MODELS, LLMError } from './client.js'

// ─────────────────────────────────────────────────────────────────────────────
// EXTRACT JD
// Sends raw JD text to Haiku for structured extraction.
// Returns a validated ExtractedJD or throws LLMError.
// ─────────────────────────────────────────────────────────────────────────────

export async function extractJD(rawText: string): Promise<ExtractedJD> {
  const hash = createHash('sha256')
    .update(rawText.slice(0, 500))
    .digest('hex')

  const prompt = loadPrompt('extract-jd.v1')
  const raw = await callLLM(MODELS.fast, prompt, rawText, 0, undefined, 'extract')

  const result = ExtractedJDSchema.safeParse(raw)
  if (!result.success) {
    throw new LLMError(
      `JD extraction returned invalid schema:\n${result.error.message}`
    )
  }

  // Inject hash and raw text — these are not LLM outputs
  return {
    ...result.data,
    hash,
    rawText,
  }
}
