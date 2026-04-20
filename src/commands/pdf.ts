#!/usr/bin/env node
import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import puppeteer from 'puppeteer'
import chalk from 'chalk'
import ora from 'ora'
import { PipelineError } from '../llm/client.js'

// ─────────────────────────────────────────────────────────────────────────────
// CLI: npm run pdf -- <application-id> [--cv] [--cover]
// Defaults to generating both if no flag is given.
// ─────────────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2)
const id = args[0]
const cvOnly = args.includes('--cv')
const coverOnly = args.includes('--cover')
const both = !cvOnly && !coverOnly

if (!id) {
  console.error(chalk.red('Error: application id is required'))
  console.error(chalk.gray('Usage: npm run pdf -- 20260419-doctolib-frontend'))
  console.error(chalk.gray('       npm run pdf -- 20260419-doctolib-frontend --cv'))
  console.error(chalk.gray('       npm run pdf -- 20260419-doctolib-frontend --cover'))
  process.exit(1)
}

const dir = join(process.cwd(), 'outputs', id)

if (!existsSync(dir)) {
  console.error(chalk.red(`Output directory not found: outputs/${id}`))
  process.exit(1)
}

async function renderPDF(htmlFile: string, pdfFile: string, label: string): Promise<void> {
  const spinner = ora(`Rendering ${label}...`).start()

  if (!existsSync(htmlFile)) {
    spinner.fail(chalk.red(`${label} HTML not found: ${htmlFile}`))
    return
  }

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  })

  try {
    const page = await browser.newPage()
    const html = readFileSync(htmlFile, 'utf8')

    // Load HTML content directly — no network requests needed
    await page.setContent(html, { waitUntil: 'networkidle0' })

    await page.pdf({
      path: pdfFile,
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    })

    spinner.succeed(chalk.green(`${label} → ${pdfFile}`))
  } finally {
    await browser.close()
  }
}

async function generatePDFs(): Promise<void> {
  console.log(chalk.bold(`\n📄 Generating PDF(s) for ${id}\n`))

  if (both || cvOnly) {
    await renderPDF(
      join(dir, 'cv.html'),
      join(dir, 'cv.pdf'),
      'CV'
    )
  }

  if (both || coverOnly) {
    await renderPDF(
      join(dir, 'cover.html'),
      join(dir, 'cover.pdf'),
      'Cover letter'
    )
  }

  console.log(chalk.bold.green('\n✅ Done\n'))
}

generatePDFs().catch(err => {
  if (err instanceof PipelineError) {
    console.error(chalk.red(`\n❌ ${err.message}\n`))
  } else {
    console.error(chalk.red('\n❌ PDF generation failed:'), err)
  }
  process.exit(1)
})
