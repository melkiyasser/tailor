import type { ProofPoint, ExtractedJD, SkillsCache } from '../schemas/index.js'
import { LIMITS } from '../llm/client.js'

// ─────────────────────────────────────────────────────────────────────────────
// SELECT PROOF POINTS
// Pure function — no LLM, deterministic, fully testable.
//
// Scores each proof point against the JD and returns the top N ranked by
// relevance. This determines what goes into the CV and in what order.
//
// Scoring rules:
//   +3  exact tag match against a JD requirement
//   +2  exact tag match against JD stack
//   +1  partial tag match (tag contains or is contained by requirement word)
//   +1  per stack item overlap with JD stack
//   +0.5 scope === 'work' bonus (work experience > side projects for most JDs)
//
// LLM-NOTE: This is intentionally not an LLM call. Tag matching is
// deterministic and cheap. The LLM's job is generation, not selection.
// If semantic matching is ever needed, add embeddings here in Phase 2.
// ─────────────────────────────────────────────────────────────────────────────

export function selectProofPoints(
  jd: ExtractedJD,
  cache: SkillsCache,
  additionalPoints: ProofPoint[] = [],
  limit = LIMITS.maxProofPointsSelected
): ProofPoint[] {
  const allPoints = [...cache.proofPoints, ...additionalPoints]

  const jdRequirementsLower = jd.requirements.map(r => r.toLowerCase())
  const jdStackLower = jd.stack.map(s => s.toLowerCase())
  const jdNiceToHaveLower = jd.niceToHave.map(n => n.toLowerCase())

  const scored = allPoints.map(pp => {
    let score = 0
    const tagsLower = pp.tags.map(t => t.toLowerCase())
    const stackLower = pp.stack.map(s => s.toLowerCase())

    // Exact tag → requirement match (highest value)
    for (const tag of tagsLower) {
      if (jdRequirementsLower.some(req => req.includes(tag) || tag.includes(req))) {
        score += 3
      }
    }

    // Exact tag → JD stack match
    for (const tag of tagsLower) {
      if (jdStackLower.some(s => s.includes(tag) || tag.includes(s))) {
        score += 2
      }
    }

    // Partial tag → nice-to-have match
    for (const tag of tagsLower) {
      if (jdNiceToHaveLower.some(n => n.includes(tag) || tag.includes(n))) {
        score += 1
      }
    }

    // Stack overlap with JD stack
    for (const tech of stackLower) {
      if (jdStackLower.some(s => s.includes(tech) || tech.includes(s))) {
        score += 1
      }
    }

    // Work experience bonus — weighted higher than side projects for most roles
    if (pp.scope === 'work') score += 0.5

    return { pp, score }
  })

  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(s => s.pp)
}

// ─────────────────────────────────────────────────────────────────────────────
// EXTRACT KEYWORDS TO INJECT
// Returns top N keywords from the JD ranked by importance.
// Importance is determined by: position in JD, frequency, and section.
// Requirements > stack > nice-to-have > rest.
// ─────────────────────────────────────────────────────────────────────────────

export function extractKeywords(
  jd: ExtractedJD,
  limit = LIMITS.maxKeywordsToInject
): string[] {
  // Deduplicate while preserving priority order:
  // requirements first, then stack, then nice-to-have
  const seen = new Set<string>()
  const ordered: string[] = []

  const addIfNew = (keyword: string) => {
    const lower = keyword.toLowerCase()
    if (!seen.has(lower)) {
      seen.add(lower)
      ordered.push(keyword)
    }
  }

  // Priority 1: Requirements (gate-pass criteria)
  for (const req of jd.requirements) {
    // Extract individual meaningful words from requirement sentences
    const words = req.split(/[\s,()\/]+/).filter(w => w.length > 2)
    for (const w of words) addIfNew(w)
  }

  // Priority 2: Stack (exact tech keywords — highest ATS value)
  for (const tech of jd.stack) addIfNew(tech)

  // Priority 3: Nice-to-have
  for (const n of jd.niceToHave) {
    const words = n.split(/[\s,()\/]+/).filter(w => w.length > 2)
    for (const w of words) addIfNew(w)
  }

  return ordered.slice(0, limit)
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECT ARCHETYPE
// Resolves the best archetype for this application from the intersection
// of what the JD wants and what the profile can offer.
// ─────────────────────────────────────────────────────────────────────────────

export function detectArchetype(
  jd: ExtractedJD,
  cache: SkillsCache
): string {
  // If JD archetype is known and profile supports it, use it
  if (jd.archetype !== 'unknown' && cache.archetypes.includes(jd.archetype)) {
    return jd.archetype
  }

  // If JD archetype is known but profile doesn't explicitly list it,
  // still use the JD archetype — let generation handle the framing
  if (jd.archetype !== 'unknown') {
    return jd.archetype
  }

  // Fallback: use first profile archetype
  return cache.archetypes[0] ?? 'frontend'
}

// ─────────────────────────────────────────────────────────────────────────────
// GENERATE APPLICATION ID
// Format: YYYYMMDD-company-archetype
// Sortable, human-readable, safe for use as a directory name.
// ─────────────────────────────────────────────────────────────────────────────

export function generateApplicationId(
  company: string,
  archetype: string,
  date = new Date()
): string {
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const companySlug = company
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 20)
  const archetypeSlug = archetype.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return `${dateStr}-${companySlug}-${archetypeSlug}`
}
