#!/usr/bin/env node
import chalk from 'chalk'
import { queryApplications, loadTracker } from '../tracker.js'
import type { ApplicationStatus } from '../schemas/index.js'

const args = process.argv.slice(2)

function getArg(flag: string): string | null {
  const idx = args.indexOf(flag)
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null
}

const filters = {
  status: getArg('--status') as ApplicationStatus | undefined,
  archetype: getArg('--archetype') ?? undefined,
  grade: getArg('--grade') ?? undefined,
  company: getArg('--company') ?? undefined,
  stack: getArg('--stack') ?? undefined,
}

// Remove undefined keys
Object.keys(filters).forEach(k => {
  if (filters[k as keyof typeof filters] === undefined) {
    delete filters[k as keyof typeof filters]
  }
})

const results = queryApplications(filters)
const tracker = loadTracker()

console.log(chalk.bold(`\n📋 career-ops-fr tracker — ${results.length}/${tracker.applications.length} applications\n`))

if (results.length === 0) {
  console.log(chalk.gray('No applications match the current filters.\n'))
  process.exit(0)
}

// Header
console.log(
  chalk.bold(
    [
      'ID'.padEnd(35),
      'Score'.padEnd(8),
      'ATS'.padEnd(6),
      'Status'.padEnd(14),
      'Applied'.padEnd(12),
    ].join(' ')
  )
)
console.log(chalk.gray('─'.repeat(80)))

// Rows
for (const app of results) {
  const gradeStr = gradeColor(app.grade)(app.grade)
  const statusStr = statusColor(app.status)(app.status)
  const scoreStr = `${app.score.toFixed(1)} (${gradeStr})`
  const atsStr = atsColor(app.atsScore)(`${app.atsScore}`)
  const appliedStr = app.appliedAt ?? '—'

  console.log(
    [
      app.id.padEnd(35),
      scoreStr.padEnd(8),
      atsStr.padEnd(6),
      statusStr.padEnd(14),
      appliedStr.padEnd(12),
    ].join(' ')
  )

  // Show notes if present
  if (app.humanNotes) {
    console.log(chalk.gray(`  → ${app.humanNotes}`))
  }
}

console.log()

// ─────────────────────────────────────────────────────────────────────────────
// COLOR HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function gradeColor(grade: string): (s: string) => string {
  const m: Record<string, (s: string) => string> = {
    A: chalk.bold.green, B: chalk.green, C: chalk.yellow,
    D: chalk.red, F: chalk.bold.red,
  }
  return m[grade] ?? chalk.white
}

function statusColor(status: string): (s: string) => string {
  const m: Record<string, (s: string) => string> = {
    pending: chalk.gray,
    applied: chalk.cyan,
    interviewing: chalk.blue,
    offer: chalk.bold.green,
    rejected: chalk.red,
    skipped: chalk.gray,
    withdrawn: chalk.gray,
  }
  return m[status] ?? chalk.white
}

function atsColor(score: number): (s: string) => string {
  if (score >= 90) return chalk.bold.green
  if (score >= 75) return chalk.green
  if (score >= 60) return chalk.yellow
  return chalk.red
}
