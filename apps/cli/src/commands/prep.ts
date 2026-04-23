#!/usr/bin/env node
/**
 * prep — Interview preparation generator
 *
 * Reads outputs/[id]/context.md and generates:
 * - 10 likely interview questions based on the JD and your positioning
 * - Suggested answers grounded in your selected proof points
 * - Output written to outputs/[id]/prep.md
 *
 * STATUS: Phase 2 — not yet implemented
 * See TODO.md for implementation plan
 */

import chalk from 'chalk'

const args = process.argv.slice(2)
const id = args[0]

if (!id) {
  console.error(chalk.red('Usage: npm run prep -- <application-id>'))
  console.error(chalk.gray('Example: npm run prep -- 20260419-doctolib-frontend'))
  process.exit(1)
}

console.log(chalk.yellow(`\n⏳ prep is not yet implemented (Phase 2)\n`))
console.log(chalk.gray(`Planned: reads outputs/${id}/context.md and generates`))
console.log(chalk.gray('  - 10 likely interview questions for this specific role'))
console.log(chalk.gray('  - Suggested answers grounded in your proof points'))
console.log(chalk.gray(`  - Written to outputs/${id}/prep.md\n`))
console.log(chalk.gray('See TODO.md → Phase 2 for implementation plan.'))
console.log()
