#!/usr/bin/env node
import { run } from '../pipeline/index.js'
import { PipelineError } from '../llm/client.js'
import chalk from 'chalk'

// ─────────────────────────────────────────────────────────────────────────────
// CLI: npm run run-pipeline -- --jd offers/company.txt [--dry-run] [--tweak]
// ─────────────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2)

function getArg(flag: string): string | null {
  const idx = args.indexOf(flag)
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null
}

function hasFlag(flag: string): boolean {
  return args.includes(flag)
}

const jdFile = getArg('--jd')

if (!jdFile) {
  console.error(chalk.red('Error: --jd <file> is required'))
  console.error(chalk.gray('Usage: npm run run-pipeline -- --jd offers/company-role.txt'))
  console.error(chalk.gray('       npm run run-pipeline -- --jd offers/company-role.txt --tweak'))
  console.error(chalk.gray('       npm run run-pipeline -- --jd offers/company-role.txt --dry-run'))
  process.exit(1)
}

run({
  jdFile,
  dryRun: hasFlag('--dry-run'),
  tweak: hasFlag('--tweak'),
  skipInterview: hasFlag('--skip-interview'),
}).catch(err => {
  if (err instanceof PipelineError) {
    console.error(chalk.red(`\n❌ ${err.name}: ${err.message}\n`))
  } else {
    console.error(chalk.red('\n❌ Unexpected error:'), err)
  }
  process.exit(1)
})
