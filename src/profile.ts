import { readFileSync, statSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { UserPrefsSchema, SkillsCacheSchema, type UserPrefs, type SkillsCache, type ExperienceSource, type ExperienceBullet } from './schemas/index.js'
import { ProfileError } from './llm/client.js'

const PROFILE_DIR = join(process.cwd(), 'profile')

// ─────────────────────────────────────────────────────────────────────────────
// LOAD PREFS
// ─────────────────────────────────────────────────────────────────────────────

export function loadPrefs(): UserPrefs {
  const path = join(PROFILE_DIR, 'prefs.json')
  if (!existsSync(path)) {
    throw new ProfileError(
      'profile/prefs.json not found.\nCopy profile/prefs.example.json and fill it in.'
    )
  }
  const raw = JSON.parse(readFileSync(path, 'utf8'))
  const result = UserPrefsSchema.safeParse(raw)
  if (!result.success) {
    throw new ProfileError(
      `profile/prefs.json is invalid:\n${result.error.message}`
    )
  }
  return result.data
}

// ─────────────────────────────────────────────────────────────────────────────
// LOAD SKILLS CACHE
// ─────────────────────────────────────────────────────────────────────────────

export function loadSkillsCache(): SkillsCache {
  const cachePath = join(PROFILE_DIR, 'skills-cache.json')
  const cvPath = join(PROFILE_DIR, 'cv.md')

  if (!existsSync(cachePath)) {
    throw new ProfileError(
      'profile/skills-cache.json not found.\nRun: npm run build-profile'
    )
  }

  // Staleness check — hard stop if cv.md is newer than the cache
  // LLM-NOTE: This is intentionally a hard stop, not just a warning.
  // A stale cache means the CV and generation are out of sync — silent drift
  // is worse than a forced rebuild.
  if (existsSync(cvPath)) {
    const cvMtime = statSync(cvPath).mtime
    const raw = JSON.parse(readFileSync(cachePath, 'utf8'))
    const cacheDate = new Date(raw.builtAt)
    if (cvMtime > cacheDate) {
      throw new ProfileError(
        '⚠️  cv.md is newer than skills-cache.json — cache is stale.\n' +
        'Run: npm run build-profile\n' +
        `cv.md modified:     ${cvMtime.toISOString()}\n` +
        `cache built:        ${cacheDate.toISOString()}`
      )
    }
  }

  const raw = JSON.parse(readFileSync(cachePath, 'utf8'))
  const result = SkillsCacheSchema.safeParse(raw)
  if (!result.success) {
    throw new ProfileError(
      `profile/skills-cache.json is invalid:\n${result.error.message}\n` +
      'Run: npm run build-profile to rebuild it.'
    )
  }
  return result.data
}

// ─────────────────────────────────────────────────────────────────────────────
// READ RAW CV MARKDOWN
// Used only by build-profile — everything else uses skills-cache.json
// ─────────────────────────────────────────────────────────────────────────────

export function readCVMarkdown(): string {
  const path = join(PROFILE_DIR, 'cv.md')
  if (!existsSync(path)) {
    throw new ProfileError(
      'profile/cv.md not found.\nCopy profile/cv.example.md and fill it in.'
    )
  }
  return readFileSync(path, 'utf8')
}

// ─────────────────────────────────────────────────────────────────────────────
// APPEND PROOF POINT TO CV.MD
// Called when user chooses 'permanent' during interview mode.
// Appends to the ## Proof Points section — never overwrites.
// ─────────────────────────────────────────────────────────────────────────────

export function appendProofPointToCV(block: string): void {
  const path = join(PROFILE_DIR, 'cv.md')
  const current = readFileSync(path, 'utf8')

  // Find the ## Proof Points section and append after the last entry
  const marker = '## Proof Points'
  const idx = current.indexOf(marker)
  if (idx === -1) {
    throw new ProfileError(
      'Could not find "## Proof Points" section in cv.md.\n' +
      'Make sure your cv.md follows the template structure.'
    )
  }

  const updated = current + '\n' + block + '\n'
  writeFileSync(path, updated, 'utf8')
}

// ─────────────────────────────────────────────────────────────────────────────
// PROOF POINT PARSER
// Pure TypeScript parser for the ## Proof Points section of cv.md.
//
// Format parsed:
//   ### [PP001] Title of the proof point
//   tags: tag1, tag2, tag3
//   scope: work
//   impact: One sentence impact statement.
//   context: One sentence context statement.
//   stack: Tech1, Tech2, Tech3
//
// LLM-NOTE: Proof points are fully structured — every field is explicit.
// No inference needed. TypeScript parsing is faster, free, and lossless.
// ─────────────────────────────────────────────────────────────────────────────

export function parseProofPoints(cvText: string): import('./schemas/index.js').ProofPoint[] {
  const sectionStart = cvText.indexOf('\n## Proof Points')
  if (sectionStart === -1) return []

  const sectionText = cvText.slice(sectionStart)
  const nextSection = sectionText.slice(1).search(/\n## /)
  const ppText = nextSection === -1 ? sectionText : sectionText.slice(0, nextSection + 1)

  // Split on ### headings — each is one proof point
  const blocks = ppText.split(/\n(?=### \[PP)/).filter(b => b.trim().startsWith('### [PP'))

  return blocks.map(block => {
    const lines = block.split('\n')

    // ### [PP001] Title
    const headingMatch = lines[0].match(/^###\s+\[([^\]]+)\]\s*(.+)$/)
    const id = headingMatch?.[1]?.trim() ?? ''
    const title = headingMatch?.[2]?.trim() ?? ''

    let tags: string[] = []
    let scope: 'work' | 'side' | 'open-source' | 'freelance' = 'work'
    let impact = ''
    let context = ''
    let stack: string[] = []

    for (let i = 1; i < lines.length; i++) {
      const kv = lines[i].match(/^(\w+):\s*(.+)$/)
      if (!kv) continue
      const key = kv[1].trim()
      const value = kv[2].trim()

      if (key === 'tags') tags = value.split(',').map(t => t.trim()).filter(Boolean)
      else if (key === 'scope') scope = value as typeof scope
      else if (key === 'impact') impact = value
      else if (key === 'context') context = value
      else if (key === 'stack') stack = value.split(',').map(t => t.trim()).filter(Boolean)
    }

    return { id, title, tags, scope, impact, context, stack }
  }).filter(pp => pp.id !== '')
}

// ─────────────────────────────────────────────────────────────────────────────
// SKILL CATEGORIES PARSER
// Parses the ## Skills section into a Record<category, comma-separated skills>.
//
// Format: "Category Name: skill1, skill2, skill3"
// ─────────────────────────────────────────────────────────────────────────────

export function parseSkillCategories(cvText: string): Record<string, string> {
  const sectionStart = cvText.indexOf('\n## Skills')
  if (sectionStart === -1) return {}

  const sectionText = cvText.slice(sectionStart)
  const nextSection = sectionText.slice(1).search(/\n## /)
  const skillsText = nextSection === -1 ? sectionText : sectionText.slice(0, nextSection + 1)

  const categories: Record<string, string> = {}

  for (const line of skillsText.split('\n')) {
    // Match "Category Name: comma-separated skills"
    const match = line.match(/^([\w][^:]+):\s*(.+)$/)
    if (match && !line.startsWith('#')) {
      categories[match[1].trim()] = match[2].trim()
    }
  }

  return categories
}

// ─────────────────────────────────────────────────────────────────────────────
// LANGUAGES PARSER
// Parses the ## Languages section into [{lang, level}] array.
//
// Format: "Language: Level"
// ─────────────────────────────────────────────────────────────────────────────

export function parseLanguages(cvText: string): Array<{ lang: string; level: string }> {
  const sectionStart = cvText.indexOf('\n## Languages')
  if (sectionStart === -1) return []

  const sectionText = cvText.slice(sectionStart)
  const nextSection = sectionText.slice(1).search(/\n## /)
  const langText = nextSection === -1 ? sectionText : sectionText.slice(0, nextSection + 1)

  const languages: Array<{ lang: string; level: string }> = []

  for (const line of langText.split('\n')) {
    const match = line.match(/^([\w][^:]+):\s*(.+)$/)
    if (match && !line.startsWith('#')) {
      languages.push({ lang: match[1].trim(), level: match[2].trim() })
    }
  }

  return languages
}

// ─────────────────────────────────────────────────────────────────────────────
// STACK DEDUPLICATION
// Derives a full deduplicated tech list from proof point stacks.
// ─────────────────────────────────────────────────────────────────────────────

export function deriveStack(
  proofPoints: import('./schemas/index.js').ProofPoint[]
): string[] {
  const seen = new Set<string>()
  const stack: string[] = []

  for (const pp of proofPoints) {
    for (const tech of pp.stack) {
      const key = tech.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        stack.push(tech)
      }
    }
  }

  return stack
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPERIENCE PARSER
// Pure TypeScript parser for the ## Experience section of cv.md.
// Replaces the compress-experiences LLM call — deterministic, instant, free.
//
// Format parsed:
//   ### Company Name
//   role: Default Role Title
//   role_variants:
//     frontend: Frontend Engineer (CDI)
//     fullstack: Software Engineer (CDI)
//   location: City, Country
//   period: Jan. 2025 – Présent
//   tags: react, next.js, typescript
//   bullets:
//     - [frontend,fullstack] Bullet text here
//     - [devops] Another bullet
//     - Untagged bullet (always shown)
//
// LLM-NOTE: This is intentionally NOT an LLM call. The format is fixed and
// human-authored. Deterministic parsing is strictly better here: no hallucinations,
// no silent bullet drops, tag typos caught immediately.
// ─────────────────────────────────────────────────────────────────────────────

export const VALID_ARCHETYPES = new Set([
  'frontend', 'backend', 'fullstack', 'devops', 'mobile', 'all',
])

export function parseExperienceEntries(cvText: string): ExperienceSource[] {
  // Extract only the ## Experience section
  const expStart = cvText.indexOf('\n## Experience')
  if (expStart === -1) return []

  // Find the next ## section after Experience (or end of file)
  const sectionText = cvText.slice(expStart)
  const nextSection = sectionText.slice(1).search(/\n## /)
  const expText = nextSection === -1
    ? sectionText
    : sectionText.slice(0, nextSection + 1)

  // Split on ### headings — each is one experience entry
  const entryBlocks = expText.split(/\n(?=### )/).filter(b => b.trim().startsWith('### '))
  if (entryBlocks.length === 0) return []

  return entryBlocks.map(block => parseExperienceBlock(block))
}

function parseExperienceBlock(block: string): ExperienceSource {
  const lines = block.split('\n')

  // First line is the ### Company heading
  const company = lines[0].replace(/^###\s*/, '').trim()

  let defaultRole = ''
  const roleVariants: Record<string, string> = {}
  let location = ''
  let period = ''
  const tags: string[] = []
  const bullets: ExperienceBullet[] = []

  let i = 1
  while (i < lines.length) {
    const line = lines[i]

    // role_variants: block — parse indented key: value lines
    if (/^role_variants:\s*$/.test(line)) {
      i++
      while (i < lines.length && /^\s{2,}\S/.test(lines[i])) {
        const match = lines[i].match(/^\s+(\w+):\s*(.+)$/)
        if (match) roleVariants[match[1].trim()] = match[2].trim()
        i++
      }
      continue
    }

    // bullets: block — parse remaining indented lines
    if (/^bullets:\s*$/.test(line)) {
      i++
      while (i < lines.length && /^\s*-\s/.test(lines[i])) {
        const bulletLine = lines[i].replace(/^\s*-\s*/, '')
        bullets.push(parseBulletLine(bulletLine, company))
        i++
      }
      continue
    }

    // Simple key: value fields
    const kv = line.match(/^(\w+):\s*(.+)$/)
    if (kv) {
      const key = kv[1].trim()
      const value = kv[2].trim()
      if (key === 'role') defaultRole = value
      else if (key === 'location') location = value
      else if (key === 'period') period = value
      else if (key === 'tags') {
        tags.push(...value.split(',').map(t => t.trim()).filter(Boolean))
      }
    }

    i++
  }

  const entry: ExperienceSource = {
    company,
    location,
    period,
    defaultRole,
    bullets,
    tags,
  }

  if (Object.keys(roleVariants).length > 0) {
    entry.roleVariants = roleVariants
  }

  return entry
}

function parseBulletLine(line: string, company: string): ExperienceBullet {
  // Match optional [tag1,tag2] prefix
  const tagMatch = line.match(/^\[([^\]]+)\]\s*(.*)$/)

  if (!tagMatch) {
    return { text: line.trim(), archetypes: [] }
  }

  const rawTags = tagMatch[1].split(',').map(t => t.trim().toLowerCase())
  const text = tagMatch[2].trim()

  // Validate each tag — throw immediately on unknown tag
  for (const tag of rawTags) {
    if (!VALID_ARCHETYPES.has(tag)) {
      throw new ProfileError(
        `Unknown archetype tag "[${tag}]" in experience entry for "${company}".\n` +
        `Valid tags: ${[...VALID_ARCHETYPES].join(', ')}\n` +
        `Bullet: "${line}"`
      )
    }
  }

  // [all] and single-tag [all] → always show (empty archetypes array)
  const archetypes = rawTags.includes('all') ? [] : rawTags

  return { text, archetypes }
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE SKILLS CACHE
// Called at end of build-profile after LLM compression
// ─────────────────────────────────────────────────────────────────────────────

export function writeSkillsCache(cache: SkillsCache): void {
  const path = join(PROFILE_DIR, 'skills-cache.json')
  writeFileSync(path, JSON.stringify(cache, null, 2), 'utf8')
}
