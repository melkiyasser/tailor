import { callLLM, loadPrompt, MODELS, LLMError, LIMITS } from './client.js'
import type {
  ExtractedJD,
  SkillsCache,
  InterviewQuestion,
  ProofPoint,
} from '../schemas/index.js'
import { z } from 'zod'

// ─────────────────────────────────────────────────────────────────────────────
// DETECT GAPS
// Compares JD requirements against the profile's proof point tags.
// Returns gaps as a list of unmatched requirement strings.
// Pure function — no LLM, cheap, runs first to decide if interview is needed.
// ─────────────────────────────────────────────────────────────────────────────

export function detectGaps(jd: ExtractedJD, cache: SkillsCache): string[] {
  const allTags = new Set(
    cache.proofPoints.flatMap(pp => pp.tags.map(t => t.toLowerCase()))
  )
  const stackLower = new Set(cache.stack.map(s => s.toLowerCase()))

  return jd.requirements.filter(req => {
    const words = req.toLowerCase().split(/[\s,()\/]+/).filter(w => w.length > 2)
    // Gap = no tag and no stack item matches any word in this requirement
    return !words.some(
      w => allTags.has(w) || stackLower.has(w) ||
        [...allTags].some(t => t.includes(w) || w.includes(t))
    )
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// GENERATE INTERVIEW QUESTIONS
// Sends detected gaps to Haiku and gets targeted, specific questions.
// Max LIMITS.maxInterviewQuestions questions, ordered by JD weight.
// ─────────────────────────────────────────────────────────────────────────────

const InterviewQuestionsSchema = z.array(z.object({
  id: z.string(),
  gap: z.string(),
  question: z.string(),
  followUp: z.string().optional(),
  weight: z.number().min(1).max(5),
}))

export async function generateInterviewQuestions(
  gaps: string[],
  jd: ExtractedJD
): Promise<InterviewQuestion[]> {
  const prompt = loadPrompt('interview-jd.v1')

  const userMessage = JSON.stringify({
    gaps,
    role: jd.role,
    company: jd.company,
    stack: jd.stack,
    seniority: jd.seniority,
  })

  const raw = await callLLM(MODELS.fast, prompt, userMessage, 0, undefined, 'interview')
  const result = InterviewQuestionsSchema.safeParse(raw)

  if (!result.success) {
    throw new LLMError(`Interview questions returned invalid schema:\n${result.error.message}`)
  }

  // Sort by weight descending, cap at max
  return result.data
    .sort((a, b) => b.weight - a.weight)
    .slice(0, LIMITS.maxInterviewQuestions)
}

// ─────────────────────────────────────────────────────────────────────────────
// FORMAT PROOF POINT FROM ANSWER
// Given a user's interview answer, asks Haiku to format it as a ProofPoint
// block ready to append to cv.md.
// ─────────────────────────────────────────────────────────────────────────────

const ProofPointOutputSchema = z.object({
  id: z.string(),
  title: z.string(),
  tags: z.array(z.string()),
  impact: z.string(),
  context: z.string(),
  stack: z.array(z.string()),
  scope: z.enum(['work', 'side', 'open-source', 'freelance']),
})

export async function formatProofPoint(
  answer: string,
  gap: string,
  nextId: string
): Promise<ProofPoint> {
  const prompt = loadPrompt('format-proof-point.v1')

  const userMessage = JSON.stringify({ answer, gap, id: nextId })
  const raw = await callLLM(MODELS.fast, prompt, userMessage, 0, undefined, 'proof-point')

  const result = ProofPointOutputSchema.safeParse(raw)
  if (!result.success) {
    throw new LLMError(`Proof point formatting failed:\n${result.error.message}`)
  }

  return result.data
}

// ─────────────────────────────────────────────────────────────────────────────
// FORMAT PROOF POINT AS MARKDOWN BLOCK
// Converts a ProofPoint object to the markdown format used in cv.md.
// This string is appended directly to cv.md when user chooses 'permanent'.
// ─────────────────────────────────────────────────────────────────────────────

export function formatProofPointMarkdown(pp: ProofPoint): string {
  return `
### [${pp.id}] ${pp.title}
tags: ${pp.tags.join(', ')}
scope: ${pp.scope}
impact: ${pp.impact}
context: ${pp.context}
stack: ${pp.stack.join(', ')}
`
}
