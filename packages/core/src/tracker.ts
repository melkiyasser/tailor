import {
  readFileSync, writeFileSync, existsSync,
  mkdirSync, renameSync, unlinkSync
} from 'fs'
import { join } from 'path'
import {
  TrackerSchema, ApplicationRecordSchema,
  type Tracker, type ApplicationRecord, type ApplicationStatus
} from './schemas/index.js'
import { TrackerError } from './llm/client.js'

const TRACKER_PATH = join(process.cwd(), 'tracker.json')
const LOCK_PATH = join(process.cwd(), 'tracker.lock')
const TMP_PATH = join(process.cwd(), 'tracker.tmp.json')

// ─────────────────────────────────────────────────────────────────────────────
// LOAD TRACKER
// ─────────────────────────────────────────────────────────────────────────────

export function loadTracker(): Tracker {
  if (!existsSync(TRACKER_PATH)) {
    return { version: '1.0', applications: [] }
  }
  const raw = JSON.parse(readFileSync(TRACKER_PATH, 'utf8'))
  const result = TrackerSchema.safeParse(raw)
  if (!result.success) {
    throw new TrackerError(
      `tracker.json is malformed:\n${result.error.message}`
    )
  }
  return result.data
}

// ─────────────────────────────────────────────────────────────────────────────
// DEDUP CHECK
// Returns existing record if JD hash is already in tracker, null otherwise.
// ─────────────────────────────────────────────────────────────────────────────

export function findByHash(hash: string): ApplicationRecord | null {
  const tracker = loadTracker()
  return tracker.applications.find(a => a.hash === hash) ?? null
}

// ─────────────────────────────────────────────────────────────────────────────
// APPEND APPLICATION
// Adds a new record to tracker.json atomically with file lock.
// ─────────────────────────────────────────────────────────────────────────────

export function appendApplication(record: ApplicationRecord): void {
  // Validate before acquiring lock — fail fast
  const validated = ApplicationRecordSchema.safeParse(record)
  if (!validated.success) {
    throw new TrackerError(
      `Invalid application record:\n${validated.success}`
    )
  }

  withLock(() => {
    const tracker = loadTracker()
    tracker.applications.push(validated.data)
    writeAtomic(tracker)
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE APPLICATION
// Updates status, notes, or any field on an existing record.
// ─────────────────────────────────────────────────────────────────────────────

export function updateApplication(
  id: string,
  updates: Partial<Pick<ApplicationRecord, 'status' | 'humanNotes' | 'tweakNotes' | 'tweaked' | 'appliedAt'>>
): void {
  withLock(() => {
    const tracker = loadTracker()
    const idx = tracker.applications.findIndex(a => a.id === id)
    if (idx === -1) {
      throw new TrackerError(`Application not found: ${id}`)
    }
    tracker.applications[idx] = {
      ...tracker.applications[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    writeAtomic(tracker)
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// QUERY HELPERS
// ─────────────────────────────────────────────────────────────────────────────

export function queryApplications(filters: {
  status?: ApplicationStatus
  archetype?: string
  grade?: string
  company?: string
  stack?: string
}): ApplicationRecord[] {
  const tracker = loadTracker()
  return tracker.applications.filter(a => {
    if (filters.status && a.status !== filters.status) return false
    if (filters.archetype && a.archetype !== filters.archetype) return false
    if (filters.grade && a.grade !== filters.grade) return false
    if (filters.company && !a.company.toLowerCase().includes(filters.company.toLowerCase())) return false
    if (filters.stack && !a.stack.some(s => s.toLowerCase().includes(filters.stack!.toLowerCase()))) return false
    return true
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// FILE LOCK PATTERN
// Before any write: acquire lock → read → write → release lock.
// If lock exists: wait 500ms → retry once → throw on second failure.
// LLM-NOTE: This is a simple file-based lock sufficient for a single-user
// local tool. Not suitable for concurrent multi-process access.
// ─────────────────────────────────────────────────────────────────────────────

function withLock(fn: () => void): void {
  if (existsSync(LOCK_PATH)) {
    // Wait 500ms and retry once
    const start = Date.now()
    while (existsSync(LOCK_PATH) && Date.now() - start < 500) {
      // busy wait — acceptable for local single-user tool
    }
    if (existsSync(LOCK_PATH)) {
      throw new TrackerError(
        'tracker.lock exists — another process may be writing.\n' +
        'If this is stale, delete tracker.lock manually.'
      )
    }
  }

  try {
    writeFileSync(LOCK_PATH, new Date().toISOString(), 'utf8')
    fn()
  } finally {
    if (existsSync(LOCK_PATH)) unlinkSync(LOCK_PATH)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ATOMIC WRITE
// Write to temp file → rename on success.
// A crash mid-write never corrupts tracker.json.
// ─────────────────────────────────────────────────────────────────────────────

function writeAtomic(tracker: Tracker): void {
  writeFileSync(TMP_PATH, JSON.stringify(tracker, null, 2), 'utf8')
  renameSync(TMP_PATH, TRACKER_PATH)
}

// ─────────────────────────────────────────────────────────────────────────────
// DELETE APPLICATION
// Removes a record from tracker.json atomically. Does NOT delete output files
// (caller is responsible for cleanup).
// ─────────────────────────────────────────────────────────────────────────────

export function deleteApplication(id: string): void {
  withLock(() => {
    const tracker = loadTracker()
    const idx = tracker.applications.findIndex(a => a.id === id)
    if (idx === -1) throw new TrackerError(`Application not found: ${id}`)
    tracker.applications.splice(idx, 1)
    writeAtomic(tracker)
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// ENSURE OUTPUT DIR
// Creates outputs/[id]/ directory if it doesn't exist.
// ─────────────────────────────────────────────────────────────────────────────

export function ensureOutputDir(id: string): string {
  const dir = join(process.cwd(), 'outputs', id)
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }
  return dir
}
