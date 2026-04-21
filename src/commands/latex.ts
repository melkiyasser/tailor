#!/usr/bin/env node
import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import chalk from 'chalk'
import { CVContentSchema } from '../schemas/index.js'
import { renderCVtoLaTeX, renderCoverToLaTeX, writeAtomic } from '../output.js'
import { PipelineError } from '../llm/client.js'

// ─────────────────────────────────────────────────────────────────────────────
// CLI: npm run latex -- <application-id> [--fr|--en]
// Reads outputs/[id]/cv.json + cover.html, renders to LaTeX,
// writes outputs/[id]/cv.tex and outputs/[id]/cover.tex.
// The user then compiles: cd outputs/[id] && pdflatex cv.tex && pdflatex cover.tex
// ─────────────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2)
const id = args.find(a => !a.startsWith('--'))
const langFlag = args.includes('--fr') ? 'fr' : args.includes('--en') ? 'en' : null

if (!id) {
  console.error(chalk.red('Error: application id is required'))
  console.error(chalk.gray('Usage: npm run latex -- 20260419-doctolib-frontend'))
  console.error(chalk.gray('       npm run latex -- 20260419-doctolib-frontend --fr'))
  process.exit(1)
}

const dir = join(process.cwd(), 'outputs', id)

if (!existsSync(dir)) {
  console.error(chalk.red(`Output directory not found: outputs/${id}`))
  process.exit(1)
}

const cvJsonPath = join(dir, 'cv.json')

if (!existsSync(cvJsonPath)) {
  console.error(chalk.red(`cv.json not found in outputs/${id}`))
  console.error(chalk.gray('Re-run the pipeline for this application to generate cv.json.'))
  process.exit(1)
}

function generateLaTeX(): void {
  const raw = JSON.parse(readFileSync(cvJsonPath, 'utf8'))
  const result = CVContentSchema.safeParse(raw)
  if (!result.success) {
    console.error(chalk.red('cv.json failed schema validation:'))
    console.error(result.error.message)
    process.exit(1)
  }

  // Detect language + company/role from context.md if not passed as flag
  let language: 'fr' | 'en' = langFlag ?? 'fr'
  let company = ''
  let role = ''
  const contextPath = join(dir, 'context.md')
  if (existsSync(contextPath)) {
    const ctx = readFileSync(contextPath, 'utf8')
    if (!langFlag) {
      const match = ctx.match(/language:\s*(fr|en)/)
      if (match) language = match[1] as 'fr' | 'en'
    }
    const companyMatch = ctx.match(/^#\s+(.+?)\s+—\s+(.+?)\s+—/m)
    if (companyMatch) {
      company = companyMatch[1]
      role    = companyMatch[2]
    }
  }

  // ── CV ──────────────────────────────────────────────────────────────────────
  const cvTex = renderCVtoLaTeX(result.data, language)
  writeAtomic(join(dir, 'cv.tex'), cvTex)
  console.log(chalk.green(`✅ cv.tex written to outputs/${id}/cv.tex`))

  // ── Cover letter ────────────────────────────────────────────────────────────
  const coverHtmlPath = join(dir, 'cover.html')
  if (existsSync(coverHtmlPath)) {
    const bodyHtml = readFileSync(coverHtmlPath, 'utf8')
    const { contact } = result.data
    const coverTex = renderCoverToLaTeX({
      bodyHtml,
      name:     contact.name,
      title:    contact.title,
      email:    contact.email     ?? '',
      location: contact.location  ?? '',
      linkedin: contact.linkedin,
      github:   contact.github,
      company,
      role,
      language,
    })
    writeAtomic(join(dir, 'cover.tex'), coverTex)
    console.log(chalk.green(`✅ cover.tex written to outputs/${id}/cover.tex`))
  } else {
    console.log(chalk.yellow(`⚠️  cover.html not found — skipping cover.tex`))
  }

  console.log(chalk.gray('\nCompile with:'))
  console.log(chalk.bold(`  cd outputs/${id} && pdflatex cv.tex && pdflatex cover.tex\n`))
  console.log(chalk.gray('Requires: TeX Live or MiKTeX'))
}

try {
  generateLaTeX()
} catch (err) {
  if (err instanceof PipelineError) {
    console.error(chalk.red(`\n❌ ${err.message}\n`))
  } else {
    console.error(chalk.red('\n❌ LaTeX generation failed:'), err)
  }
  process.exit(1)
}
