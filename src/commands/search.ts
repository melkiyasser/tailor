#!/usr/bin/env node
import chalk from 'chalk'
import { queryApplications } from '../tracker.js'
import type { ApplicationStatus } from '../schemas/index.js'

// ─────────────────────────────────────────────────────────────────────────────
// CLI: npm run search -- --stack react --archetype frontend --status applied
// ─────────────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2)

function getArg(flag: string): string | null {
  const idx = args.indexOf(flag)
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null
}

if (args.length === 0 || args.includes('--help')) {
  console.log(chalk.bold('\nUsage: npm run search -- [filters]\n'))
  console.log(chalk.gray('  --status    pending|applied|interviewing|offer|rejected|skipped'))
  console.log(chalk.gray('  --archetype frontend|backend|fullstack|devops'))
  console.log(chalk.gray('  --grade     A|B|C|D|F'))
  console.log(chalk.gray('  --company   partial company name'))
  console.log(chalk.gray('  --stack     technology name\n'))
  process.exit(0)
}

const filters = {
  status: (getArg('--status') ?? undefined) as ApplicationStatus | undefined,
  archetype: getArg('--archetype') ?? undefined,
  grade: getArg('--grade') ?? undefined,
  company: getArg('--company') ?? undefined,
  stack: getArg('--stack') ?? undefined,
}

// Strip undefined
Object.keys(filters).forEach(k => {
  if (filters[k as keyof typeof filters] === undefined) delete filters[k as keyof typeof filters]
})

const results = queryApplications(filters)

console.log(chalk.bold(`\n🔍 Search results — ${results.length} match(es)\n`))

if (results.length === 0) {
  console.log(chalk.gray('No applications match these filters.\n'))
  process.exit(0)
}

for (const app of results) {
  console.log(chalk.bold(`${app.id}`))
  console.log(chalk.gray(`  ${app.role} @ ${app.company}`))
  console.log(chalk.gray(`  Score: ${app.score.toFixed(1)} (${app.grade}) | ATS: ${app.atsScore} | Status: ${app.status}`))
  console.log(chalk.gray(`  Stack: ${app.stack.slice(0, 5).join(', ')}`))
  if (app.humanNotes) console.log(chalk.gray(`  Notes: ${app.humanNotes}`))
  console.log()
}
