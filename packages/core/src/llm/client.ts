import 'dotenv/config'
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const PROMPTS_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../prompts')

// ─────────────────────────────────────────────────────────────────────────────
// MODEL CONSTANTS
// Change model strings here only — never scattered across files
// ─────────────────────────────────────────────────────────────────────────────

export const MODELS = {
  // Extractive tasks: JD parsing, scoring, gap detection, ATS check
  fast: 'claude-haiku-4-5',
  // Generative tasks: CV writing, cover letter — output ships to humans
  smart: 'claude-sonnet-4-6',
} as const

export const LIMITS = {
  maxTokens: 4096,
  retries: 1,
  gateThreshold: 3.0,    // score below this triggers gate warning
  atsWarnThreshold: 70,  // ATS score below this triggers warning
  maxInterviewQuestions: 5,
  maxBulletsPerRole: 4,
  maxKeywordsToInject: 15,
  maxProofPointsSelected: 5,
} as const

// ─────────────────────────────────────────────────────────────────────────────
// COST TRACKER
// Accumulates token usage across one pipeline run. Reset at pipeline start,
// read at pipeline end. Prices as of 2026-04.
// ─────────────────────────────────────────────────────────────────────────────

const TOKEN_PRICES: Record<string, { input: number; output: number }> = {
  'claude-haiku-4-5':          { input: 0.80,  output: 4.00  },
  'claude-haiku-4-5-20251001': { input: 0.80,  output: 4.00  },
  'claude-sonnet-4-6':         { input: 3.00,  output: 15.00 },
}

type UsageEntry = { step: string; model: string; inputTokens: number; outputTokens: number }

export const costTracker = {
  entries: [] as UsageEntry[],

  reset() {
    this.entries = []
  },

  add(step: string, model: string, inputTokens: number, outputTokens: number) {
    this.entries.push({ step, model, inputTokens, outputTokens })
  },

  summary(): { totalCostUsd: number; rows: Array<{ step: string; tokens: number; costUsd: number }> } {
    const rows = this.entries.map(e => {
      const p = TOKEN_PRICES[e.model] ?? { input: 3.00, output: 15.00 }
      const costUsd = (e.inputTokens * p.input + e.outputTokens * p.output) / 1_000_000
      return { step: e.step, tokens: e.inputTokens + e.outputTokens, costUsd }
    })
    const totalCostUsd = rows.reduce((sum, r) => sum + r.costUsd, 0)
    return { totalCostUsd, rows }
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// CLIENT
// ─────────────────────────────────────────────────────────────────────────────

// LLM-NOTE: Client is initialized once and reused.
// API key must be in ANTHROPIC_API_KEY env var — never hardcoded.
if (!process.env.ANTHROPIC_API_KEY) {
  console.error('\n❌ ANTHROPIC_API_KEY is not set.\nCopy .env.example to .env and add your key.\n')
  process.exit(1)
}

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

// ─────────────────────────────────────────────────────────────────────────────
// PROMPT LOADER
// Loads prompt file + optional partials and joins them with a separator.
// Partials are appended in order — main prompt first.
// ─────────────────────────────────────────────────────────────────────────────

export function loadPrompt(name: string, partials: string[] = []): string {
  const base = readFileSync(
    join(PROMPTS_DIR, `${name}.md`),
    'utf8'
  )
  if (partials.length === 0) return base

  const partialContents = partials.map(p =>
    readFileSync(join(PROMPTS_DIR, 'partials', `${p}.md`), 'utf8')
  )

  return [base, ...partialContents].join('\n\n---\n\n')
}

// ─────────────────────────────────────────────────────────────────────────────
// JSON RESPONSE PARSER
// Strips markdown code fences before parsing.
// LLMs sometimes wrap JSON in ```json blocks — this handles that.
// ─────────────────────────────────────────────────────────────────────────────

export function parseJSON(raw: string): unknown {
  const cleaned = raw
    .replace(/^```json\s*/m, '')
    .replace(/^```\s*/m, '')
    .replace(/```\s*$/m, '')
    .trim()
  return JSON.parse(cleaned)
}

// ─────────────────────────────────────────────────────────────────────────────
// CALL LLM — structured JSON output
// Used for all Haiku calls (extractive, analytical tasks).
// Validates response is valid JSON before returning.
// Retries once on parse failure before throwing.
// ─────────────────────────────────────────────────────────────────────────────

export async function callLLM(
  model: string,
  systemPrompt: string,
  userMessage: string,
  retryCount = 0,
  maxTokens: number = LIMITS.maxTokens,
  step = 'unknown'
): Promise<unknown> {
  const response = await anthropic.messages.create({
    model,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  })

  costTracker.add(step, model, response.usage.input_tokens, response.usage.output_tokens)

  const raw = response.content
    .filter(b => b.type === 'text')
    .map(b => (b as { type: 'text'; text: string }).text)
    .join('')

  try {
    return parseJSON(raw)
  } catch {
    if (retryCount < LIMITS.retries) {
      const stricterMessage = `${userMessage}\n\nIMPORTANT: Your response must be valid JSON only. No markdown, no code fences, no explanation.`
      return callLLM(model, systemPrompt, stricterMessage, retryCount + 1, maxTokens, step)
    }
    throw new LLMError(`JSON parse failed after ${LIMITS.retries + 1} attempts.\nRaw response:\n${raw}`)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CALL LLM STREAMING — text output
// Used for Sonnet calls (generative tasks: CV, cover letter).
// Streams to stdout in real time so user sees progress.
// Returns the full accumulated text on completion.
// ─────────────────────────────────────────────────────────────────────────────

export async function callLLMStream(
  model: string,
  systemPrompt: string,
  userMessage: string,
  onChunk?: (text: string) => void,
  step = 'unknown'
): Promise<string> {
  const stream = anthropic.messages.stream({
    model,
    max_tokens: LIMITS.maxTokens,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  })

  let fullText = ''

  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      const chunk = event.delta.text
      fullText += chunk
      if (onChunk) onChunk(chunk)
    }
  }

  const finalMsg = await stream.finalMessage()
  costTracker.add(step, model, finalMsg.usage.input_tokens, finalMsg.usage.output_tokens)

  return fullText
}

// ─────────────────────────────────────────────────────────────────────────────
// ERROR CLASSES
// All pipeline errors extend PipelineError for consistent catch handling.
// ─────────────────────────────────────────────────────────────────────────────

export class PipelineError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PipelineError'
  }
}

export class LLMError extends PipelineError {
  constructor(message: string) {
    super(message)
    this.name = 'LLMError'
  }
}

export class ProfileError extends PipelineError {
  constructor(message: string) {
    super(message)
    this.name = 'ProfileError'
  }
}

export class TrackerError extends PipelineError {
  constructor(message: string) {
    super(message)
    this.name = 'TrackerError'
  }
}
