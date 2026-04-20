import { readFileSync, writeFileSync, renameSync } from 'fs'
import { join } from 'path'
import Handlebars from 'handlebars'
import type { CVContent } from './schemas/index.js'

const TEMPLATES_DIR = join(process.cwd(), 'templates')

// ─────────────────────────────────────────────────────────────────────────────
// HANDLEBARS HELPERS
// Registered once — available in all templates.
// LLM-NOTE: {{#if array}} works for non-empty arrays in Handlebars.
// Do NOT use {{#if array.length}} — Handlebars treats it as a property path.
// ─────────────────────────────────────────────────────────────────────────────

Handlebars.registerHelper('eq', (a: unknown, b: unknown) => a === b)
Handlebars.registerHelper('gt', (a: number, b: number) => a > b)

// ─────────────────────────────────────────────────────────────────────────────
// RENDER CV TO HTML
// ─────────────────────────────────────────────────────────────────────────────

export function renderCVtoHTML(content: CVContent, language: 'fr' | 'en'): string {
  const templateSrc = readFileSync(join(TEMPLATES_DIR, 'cv.html'), 'utf8')
  const template = Handlebars.compile(templateSrc)

  // Ensure optional arrays are never undefined — Handlebars {{#if arr}} needs
  // an empty array, not undefined, to render correctly
  const safe = {
    ...content,
    language,
    education:       content.education       ?? [],
    certifications:  content.certifications  ?? [],
    projects:        content.projects        ?? [],
    presentations:   content.presentations   ?? [],
  }

  return template(safe)
}

// ─────────────────────────────────────────────────────────────────────────────
// RENDER COVER LETTER TO HTML
// Wraps the Sonnet-generated HTML body in the cover.html template.
// Sonnet returns the letter body (paragraphs only) — we provide the shell.
// ─────────────────────────────────────────────────────────────────────────────

export function renderCoverToHTML(params: {
  bodyHtml: string
  name: string
  title: string
  email: string
  location: string
  linkedin?: string
  company: string
  role: string
  language: 'fr' | 'en'
}): string {
  const templateSrc = readFileSync(join(TEMPLATES_DIR, 'cover.html'), 'utf8')
  const template = Handlebars.compile(templateSrc)

  const date = new Date().toLocaleDateString(
    params.language === 'fr' ? 'fr-FR' : 'en-GB',
    { year: 'numeric', month: 'long', day: 'numeric' }
  )

  return template({ ...params, date })
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE FILE ATOMICALLY
// Writes to a temp file first, then renames to final path.
// A crash mid-write never corrupts the output file.
// ─────────────────────────────────────────────────────────────────────────────

export function writeAtomic(targetPath: string, content: string): void {
  const tmpPath = `${targetPath}.tmp`
  try {
    writeFileSync(tmpPath, content, 'utf8')
    renameSync(tmpPath, targetPath)
  } catch (err) {
    // Clean up temp file on failure
    try { renameSync(tmpPath, tmpPath + '.failed') } catch {}
    throw err
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE ALL OUTPUTS FOR AN APPLICATION
// Writes context.md, cv.html, cover.html to outputs/[id]/
// ─────────────────────────────────────────────────────────────────────────────

export function writeOutputs(params: {
  dir: string
  id: string
  cvContent: CVContent
  coverHtml: string             // raw body HTML from Sonnet
  language: 'fr' | 'en'
  contextMd: string
  contact: {
    name: string
    title: string
    email: string
    location: string
    linkedin?: string
  }
  company: string
  role: string
}): void {
  const { dir, cvContent, coverHtml, language, contextMd, contact, company, role } = params

  writeAtomic(join(dir, 'context.md'), contextMd)
  writeAtomic(join(dir, 'cv.html'), renderCVtoHTML(cvContent, language))
  writeAtomic(join(dir, 'cover.html'), renderCoverToHTML({
    bodyHtml: coverHtml,
    name: contact.name,
    title: contact.title,
    email: contact.email,
    location: contact.location,
    linkedin: contact.linkedin,
    company,
    role,
    language,
  }))
}

// ─────────────────────────────────────────────────────────────────────────────
// BUILD CONTEXT.MD
// Generates the context.md file for an application.
// This is the human-readable record of what was generated and why.
// ─────────────────────────────────────────────────────────────────────────────

export function buildContextMd(params: {
  id: string
  company: string
  role: string
  score: number
  grade: string
  atsScore: number
  archetype: string
  language: 'fr' | 'en'
  promptVersions: Record<string, string>
  jdStack: string[]
  jdSeniority: string
  jdRemote: string
  salaryMentioned: string | null
  companySize: string
  matchedSkills: string[]
  missingSkills: string[]
  atsKeywordsMissing: string[]
  keywordsInjected: string[]
  proofPointsUsed: string[]
  angle: string
  tweakInstructions: string | null
  interviewAdditions: string[]
  date: string
}): string {
  const {
    id, company, role, score, grade, atsScore, archetype, language,
    promptVersions, jdStack, jdSeniority, jdRemote, salaryMentioned,
    companySize, matchedSkills, missingSkills, atsKeywordsMissing,
    keywordsInjected, proofPointsUsed, angle, tweakInstructions,
    interviewAdditions, date,
  } = params

  return `# ${company} — ${role} — ${date}

## Meta
- id: ${id}
- score: ${score.toFixed(1)} / grade: ${grade}
- atsScore: ${atsScore}/100
- archetype: ${archetype}
- language: ${language}
- promptVersions: ${JSON.stringify(promptVersions)}

## The Offer
- Stack: ${jdStack.join(', ')}
- Seniority: ${jdSeniority}
- Remote: ${jdRemote}
- Salary: ${salaryMentioned ?? 'not mentioned'}
- Company size: ${companySize}

## Fit Analysis
- Matched: ${matchedSkills.join(', ')}
- Missing: ${missingSkills.join(', ') || 'none'}
- ATS missing keywords: ${atsKeywordsMissing.join(', ') || 'none'}

## My Positioning
- Angle: ${angle}
- Keywords injected: ${keywordsInjected.join(', ')}
- Proof points used: ${proofPointsUsed.join(', ')}
${tweakInstructions ? `- Tweak instructions: ${tweakInstructions}` : ''}

## Interview Additions
${interviewAdditions.length > 0
  ? interviewAdditions.map(a => `- ${a}`).join('\n')
  : '- none'}

## Application Status
- Applied: —
- Response: —
- Human notes: 
`
}
