import { readFileSync, statSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { UserPrefsSchema, SkillsCacheSchema, type UserPrefs, type SkillsCache } from './schemas/index.js'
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
// WRITE SKILLS CACHE
// Called at end of build-profile after LLM compression
// ─────────────────────────────────────────────────────────────────────────────

export function writeSkillsCache(cache: SkillsCache): void {
  const path = join(PROFILE_DIR, 'skills-cache.json')
  writeFileSync(path, JSON.stringify(cache, null, 2), 'utf8')
}
