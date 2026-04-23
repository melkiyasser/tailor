#!/usr/bin/env node
/**
 * doctor — Validates the full setup before first use.
 * Run this after installation to catch issues before spending tokens.
 *
 * Usage: npm run doctor
 */

import 'dotenv/config'
import { existsSync, readFileSync, statSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import chalk from 'chalk'

interface Check {
  label: string
  pass: boolean
  message: string
  fix?: string
}

const checks: Check[] = []
const cwd = process.cwd()
const CORE_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../../../packages/core')

function check(label: string, pass: boolean, message: string, fix?: string) {
  checks.push({ label, pass, message, fix })
}

// ── 1. API key ────────────────────────────────────────────────────────────────
const apiKey = process.env.ANTHROPIC_API_KEY
check(
  'ANTHROPIC_API_KEY',
  !!apiKey && apiKey.startsWith('sk-ant-'),
  apiKey
    ? apiKey.startsWith('sk-ant-')
      ? 'Found and looks valid'
      : 'Found but format looks wrong (expected sk-ant-...)'
    : 'Not set',
  'Copy .env.example to .env and add your key'
)

// ── 2. profile/cv.md ──────────────────────────────────────────────────────────
const cvPath = join(cwd, 'profile', 'cv.md')
const cvExists = existsSync(cvPath)
let cvFilled = false
if (cvExists) {
  const content = readFileSync(cvPath, 'utf8')
  // Check for placeholder text that means it hasn't been filled in
  cvFilled = !content.includes('[ajouter') &&
             !content.includes('[Titre court') &&
             !content.includes('[Company Name A]') &&
             !content.includes('yacine@example.com')
}
check(
  'profile/cv.md',
  cvExists && cvFilled,
  cvExists
    ? cvFilled
      ? 'Found and appears filled in'
      : 'Found but still contains placeholder text'
    : 'Not found',
  'Fill in profile/cv.md with your real experience'
)

// ── 3. profile/prefs.json ─────────────────────────────────────────────────────
const prefsPath = join(cwd, 'profile', 'prefs.json')
const prefsExists = existsSync(prefsPath)
let prefsFilled = false
if (prefsExists) {
  const prefs = JSON.parse(readFileSync(prefsPath, 'utf8'))
  prefsFilled = prefs.name !== 'Yacine [Lastname]' &&
                !prefs.name.includes('[') &&
                prefs.salaryMin > 0
}
check(
  'profile/prefs.json',
  prefsExists && prefsFilled,
  prefsExists
    ? prefsFilled
      ? 'Found and filled in'
      : 'Found but still has placeholder values'
    : 'Not found',
  'Fill in profile/prefs.json with your name, salary range, and preferences'
)

// ── 4. skills-cache.json ──────────────────────────────────────────────────────
const cachePath = join(cwd, 'profile', 'skills-cache.json')
const cacheExists = existsSync(cachePath)
let cacheValid = false
if (cacheExists && cvExists) {
  const cvMtime = statSync(cvPath).mtime
  const cache = JSON.parse(readFileSync(cachePath, 'utf8'))
  const cacheDate = new Date(cache.builtAt)
  cacheValid = cvMtime <= cacheDate
}
check(
  'skills-cache.json',
  cacheExists && cacheValid,
  cacheExists
    ? cacheValid
      ? 'Found and up to date'
      : 'Found but stale (cv.md is newer)'
    : 'Not found — not built yet',
  'Run: npm run build-profile'
)

// ── 5. tracker.json ───────────────────────────────────────────────────────────
const trackerPath = join(cwd, 'tracker.json')
check(
  'tracker.json',
  existsSync(trackerPath),
  existsSync(trackerPath) ? 'Found' : 'Not found',
  'Should be committed — check git status'
)

// ── 6. offers/ directory ──────────────────────────────────────────────────────
const offersPath = join(cwd, 'offers')
check(
  'offers/ directory',
  existsSync(offersPath),
  existsSync(offersPath) ? 'Found' : 'Not found',
  'Create the offers/ directory: mkdir offers'
)

// ── 7. outputs/ directory ─────────────────────────────────────────────────────
const outputsPath = join(cwd, 'outputs')
check(
  'outputs/ directory',
  existsSync(outputsPath),
  existsSync(outputsPath) ? 'Found' : 'Not found',
  'Create the outputs/ directory: mkdir outputs'
)

// ── 8. prompts directory ──────────────────────────────────────────────────────
const promptsExist = [
  'extract-jd.v1.md', 'score-fit.v1.md', 'tailor-cv.v2.md',
  'cover-letter.v3.md', 'ats-check.v1.md', 'compress-meta.v1.md',
  'interview-jd.v1.md', 'interview-profile.v1.md', 'format-proof-point.v1.md',
].every(f => existsSync(join(CORE_DIR, 'prompts', f)))
check(
  'prompts/',
  promptsExist,
  promptsExist ? 'All prompt files found' : 'Some prompt files missing',
  'Re-clone the repository or check git status'
)

// ── 9. templates ─────────────────────────────────────────────────────────────
const templatesExist =
  existsSync(join(CORE_DIR, 'templates', 'cv.html')) &&
  existsSync(join(CORE_DIR, 'templates', 'cover.html'))
check(
  'templates/',
  templatesExist,
  templatesExist ? 'cv.html and cover.html found' : 'Template files missing',
  'Re-clone the repository or check git status'
)

// ── 10. Node.js version ───────────────────────────────────────────────────────
const nodeVersion = parseInt(process.version.slice(1).split('.')[0])
check(
  'Node.js version',
  nodeVersion >= 20,
  `v${process.version.slice(1)} (need 20+)`,
  'Install Node.js 20+ from nodejs.org'
)

// ─────────────────────────────────────────────────────────────────────────────
// RENDER RESULTS
// ─────────────────────────────────────────────────────────────────────────────

console.log(chalk.bold('\n🩺 tailor doctor\n'))

const passed = checks.filter(c => c.pass).length
const total = checks.length

for (const c of checks) {
  const icon = c.pass ? chalk.green('✓') : chalk.red('✗')
  const label = chalk.bold(c.label.padEnd(28))
  const msg = c.pass ? chalk.gray(c.message) : chalk.yellow(c.message)
  console.log(`  ${icon}  ${label} ${msg}`)
  if (!c.pass && c.fix) {
    console.log(chalk.gray(`       → ${c.fix}`))
  }
}

console.log()

if (passed === total) {
  console.log(chalk.bold.green('  ✅ All checks passed — ready to run\n'))
  console.log(chalk.gray('  Next: npm run run-pipeline -- --jd offers/your-jd.txt\n'))
} else {
  const failing = total - passed
  console.log(chalk.bold.red(`  ❌ ${failing} check(s) failing — fix the issues above first\n`))

  // Suggest the most impactful next step
  if (!apiKey) {
    console.log(chalk.white('  Most important: add ANTHROPIC_API_KEY to .env\n'))
  } else if (!cacheExists || !cacheValid) {
    console.log(chalk.white('  Most important: run npm run build-profile\n'))
  }

  process.exit(1)
}
