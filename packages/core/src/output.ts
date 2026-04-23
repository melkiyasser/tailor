import { readFileSync, writeFileSync, renameSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import Handlebars from 'handlebars'
import type { CVContent } from './schemas/index.js'

const TEMPLATES_DIR = join(dirname(fileURLToPath(import.meta.url)), '../templates')

// ─────────────────────────────────────────────────────────────────────────────
// HANDLEBARS HELPERS
// Registered once — available in all templates.
// LLM-NOTE: {{#if array}} works for non-empty arrays in Handlebars.
// Do NOT use {{#if array.length}} — Handlebars treats it as a property path.
// ─────────────────────────────────────────────────────────────────────────────

Handlebars.registerHelper('eq', (a: unknown, b: unknown) => a === b)
Handlebars.registerHelper('gt', (a: number, b: number) => a > b)

// Standalone escape function — called by helpers that build LaTeX commands in JS
function latexEscapeStr(text: unknown): string {
  if (text == null) return ''
  return String(text)
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/&/g, '\\&')
    .replace(/%/g, '\\%')
    .replace(/\$/g, '\\$')
    .replace(/#/g, '\\#')
    .replace(/_/g, '\\_')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}')
}

function urlDisplayStr(url: unknown): string {
  if (url == null) return ''
  return String(url).replace(/^https?:\/\/(www\.)?/, '')
}

// SafeString prevents Handlebars from HTML-encoding the helper's output a second time.
// Without it, {{ helper }} double-escapes: our \& becomes \&amp;, ' becomes &#x27;, etc.
const hbsSafe = (s: string) => new Handlebars.SafeString(s)

Handlebars.registerHelper('latexEscape', (text: unknown) => hbsSafe(latexEscapeStr(text)))

// Strips protocol and www for display text — used in subexpressions
Handlebars.registerHelper('urlDisplay', (url: unknown) => hbsSafe(urlDisplayStr(url)))

// Builds \href{url}{display} in JS to avoid LaTeX brace / Handlebars token clashes
Handlebars.registerHelper('latexHref', (url: unknown) => {
  if (!url) return ''
  const u = String(url)
  return hbsSafe(`\\href{${u}}{${latexEscapeStr(urlDisplayStr(u))}}`)
})

// Builds \href{mailto:email}{email} for contact email links
Handlebars.registerHelper('latexMailto', (email: unknown) => {
  if (!email) return ''
  const e = String(email)
  return hbsSafe(`\\href{mailto:${e}}{${latexEscapeStr(e)}}`)
})

// Section label helper: returns the correct heading for the given language
Handlebars.registerHelper('sectionLabel', (key: string, language: string) => {
  const labels: Record<string, Record<string, string>> = {
    fr: {
      summary: 'Résumé',
      experience: 'Expérience professionnelle',
      skills: 'Compétences',
      projects: 'Projets',
      education: 'Formation',
      certifications: 'Certifications',
      presentations: 'Conférences',
    },
    en: {
      summary: 'Summary',
      experience: 'Experience',
      skills: 'Skills',
      projects: 'Projects',
      education: 'Education',
      certifications: 'Certifications',
      presentations: 'Talks',
    },
  }
  return hbsSafe(labels[language]?.[key] ?? key)
})

// Cover letter label helper: fixed strings used in the letter shell
Handlebars.registerHelper('coverLabel', (key: string, language: string) => {
  const labels: Record<string, Record<string, string>> = {
    fr: {
      hiringManager: 'Responsable du recrutement',
      re: 'Objet\u00a0:',
      dear: 'Madame, Monsieur,',
      signoff: 'Cordialement,',
    },
    en: {
      hiringManager: 'Hiring Manager',
      re: 'Re:',
      dear: 'Dear Hiring Manager,',
      signoff: 'Sincerely,',
    },
  }
  return hbsSafe(labels[language]?.[key] ?? key)
})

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
// RENDER CV TO LATEX
// Maps CVContent JSON to a .tex file via templates/cv.tex (moderncv).
// The contact.name is split on the first space into firstName / lastName
// so moderncv's \name{First}{Last} renders correctly.
// ─────────────────────────────────────────────────────────────────────────────

export function renderCVtoLaTeX(content: CVContent, language: 'fr' | 'en'): string {
  const templateSrc = readFileSync(join(TEMPLATES_DIR, 'cv.tex'), 'utf8')
  const template = Handlebars.compile(templateSrc)

  const [firstName, ...rest] = content.contact.name.trim().split(/\s+/)
  const lastName = rest.join(' ')

  const safe = {
    ...content,
    language,
    contact: { ...content.contact, firstName, lastName },
    education:       content.education       ?? [],
    certifications:  content.certifications  ?? [],
    projects:        content.projects        ?? [],
    presentations:   content.presentations   ?? [],
  }

  return template(safe)
}

// ─────────────────────────────────────────────────────────────────────────────
// HTML COVER BODY → LATEX PARAGRAPHS
// Extracts <p> content from the Sonnet-generated HTML body and converts each
// paragraph to LaTeX-safe text. Handles <strong>, <em>, <br>. The sign-off
// paragraph ("Best,\nName" or "Cordialement,\nName") is stripped — the template
// renders the sign-off block structurally.
// ─────────────────────────────────────────────────────────────────────────────

function htmlCoverToParagraphs(html: string): string[] {
  const paragraphs: string[] = []
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi
  let match: RegExpExecArray | null

  while ((match = pRegex.exec(html)) !== null) {
    const inner = match[1]

    // Convert inline HTML to LaTeX before stripping remaining tags
    const converted = inner
      .replace(/<br\s*\/?>/gi, '\\\\')
      .replace(/<strong>([\s\S]*?)<\/strong>/gi, (_, t) => `\\textbf{${latexEscapeStr(t)}}`)
      .replace(/<em>([\s\S]*?)<\/em>/gi, (_, t) => `\\textit{${latexEscapeStr(t)}}`)
      .replace(/<[^>]+>/g, '')       // strip any remaining tags
      .replace(/&amp;/g, '\\&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, '~')
      .trim()

    if (!converted) continue

    // Skip pure sign-off paragraphs (already rendered by the template shell)
    const isSignoff = /^(Best|Sincerely|Regards|Cordialement|Bien (cordialement|à vous)|Yours)[,\s]/i.test(converted)
    if (isSignoff) continue

    // Skip standalone name-only paragraphs (e.g. "<p><strong>Name</strong></p>")
    const isNameOnly = /^\\textbf\{[A-ZÀÂÄÉÈÊËÎÏÔÙÛÜ][^}]+\}$/.test(converted)
    if (isNameOnly) continue

    paragraphs.push(converted)
  }

  return paragraphs
}

// ─────────────────────────────────────────────────────────────────────────────
// RENDER COVER LETTER TO LATEX
// ─────────────────────────────────────────────────────────────────────────────

export function renderCoverToLaTeX(params: {
  bodyHtml: string
  name: string
  title: string
  email: string
  location: string
  linkedin?: string
  github?: string
  company: string
  role: string
  language: 'fr' | 'en'
}): string {
  const templateSrc = readFileSync(join(TEMPLATES_DIR, 'cover.tex'), 'utf8')
  const template = Handlebars.compile(templateSrc)

  const date = new Date().toLocaleDateString(
    params.language === 'fr' ? 'fr-FR' : 'en-GB',
    { year: 'numeric', month: 'long', day: 'numeric' }
  )

  const paragraphs = htmlCoverToParagraphs(params.bodyHtml)

  return template({
    contact: {
      name:     params.name,
      title:    params.title,
      email:    params.email,
      location: params.location,
      linkedin: params.linkedin,
      github:   params.github,
    },
    company:    params.company,
    role:       params.role,
    language:   params.language,
    date,
    paragraphs,
  })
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
  writeAtomic(join(dir, 'cv.json'), JSON.stringify(cvContent, null, 2))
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
