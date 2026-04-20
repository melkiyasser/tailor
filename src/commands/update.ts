#!/usr/bin/env node
import chalk from 'chalk'
import { updateApplication } from '../tracker.js'
import type { ApplicationStatus } from '../schemas/index.js'

const args = process.argv.slice(2)
const id = args[0]

function getArg(flag: string): string | null {
  const idx = args.indexOf(flag)
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null
}

if (!id) {
  console.error(chalk.red('Error: application id is required'))
  console.error(chalk.gray('Usage: npm run update -- <id> --status applied'))
  console.error(chalk.gray('       npm run update -- <id> --notes "Had a great first call"'))
  process.exit(1)
}

const status = getArg('--status') as ApplicationStatus | null
const notes = getArg('--notes')
const tweakNotes = getArg('--tweak-notes')
const appliedAt = getArg('--applied-at') ?? (status === 'applied' ? new Date().toISOString().slice(0, 10) : null)

const validStatuses: ApplicationStatus[] = [
  'pending', 'applied', 'interviewing', 'offer', 'rejected', 'skipped', 'withdrawn'
]

if (status && !validStatuses.includes(status)) {
  console.error(chalk.red(`Invalid status: ${status}`))
  console.error(chalk.gray(`Valid values: ${validStatuses.join(', ')}`))
  process.exit(1)
}

const updates: Parameters<typeof updateApplication>[1] = {}
if (status) updates.status = status
if (notes) updates.humanNotes = notes
if (tweakNotes) updates.tweakNotes = tweakNotes
if (appliedAt) updates.appliedAt = appliedAt

if (Object.keys(updates).length === 0) {
  console.error(chalk.yellow('Nothing to update. Use --status, --notes, or --tweak-notes.'))
  process.exit(1)
}

try {
  updateApplication(id, updates)
  console.log(chalk.green(`\n✓ Updated: ${id}`))
  Object.entries(updates).forEach(([k, v]) => {
    console.log(chalk.gray(`  ${k}: ${v}`))
  })
  console.log()
} catch (err: any) {
  console.error(chalk.red(`\n❌ ${err.message}\n`))
  process.exit(1)
}
