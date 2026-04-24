import type { FastifyInstance } from 'fastify'
import { readFileSync, existsSync, readdirSync, rmSync } from 'fs'
import { join } from 'path'
import { spawn } from 'child_process'

import {
  queryApplications,
  updateApplication,
  deleteApplication,
  loadTracker,
  runHeadless,
  PipelineError,
  TrackerError,
  CVContentSchema,
  renderCVtoHTML,
  renderCVtoLaTeX,
  renderCoverToLaTeX,
  writeAtomic,
  type ApplicationStatus,
} from '@tailor/core'

const ROOT = process.cwd()

// In-memory flag — prevents two pipeline runs at once (single-user tool)
let pipelineRunning = false

export async function applicationsRoutes(app: FastifyInstance) {

  // ── GET /api/applications ─────────────────────────────────────────────────
  // List all applications with optional filters
  app.get('/', async (req, reply) => {
    const { status, archetype, grade, company, stack } = req.query as Record<string, string>
    const results = queryApplications({
      status: status as ApplicationStatus | undefined,
      archetype,
      grade,
      company,
      stack,
    })
    reply.send(results)
  })

  // ── GET /api/applications/:id ─────────────────────────────────────────────
  // Single application record + list of available output files
  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string }
    const tracker = loadTracker()
    const record = tracker.applications.find(a => a.id === id)

    if (!record) {
      return reply.status(404).send({ error: `Application ${id} not found` })
    }

    const dir = join(ROOT, 'outputs', id)
    const files = existsSync(dir)
      ? readdirSync(dir).map(name => ({ name, url: `/outputs/${id}/${name}` }))
      : []

    reply.send({ record, files })
  })

  // ── PATCH /api/applications/:id ───────────────────────────────────────────
  // Update status, notes, appliedAt
  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string }
    const body = req.body as {
      status?: ApplicationStatus
      humanNotes?: string
      tweakNotes?: string
      appliedAt?: string
    }

    try {
      updateApplication(id, body)
      const tracker = loadTracker()
      const updated = tracker.applications.find(a => a.id === id)
      reply.send(updated)
    } catch (err) {
      if (err instanceof TrackerError) {
        return reply.status(404).send({ error: err.message })
      }
      throw err
    }
  })

  // ── POST /api/applications/run ────────────────────────────────────────────
  // Run the full pipeline. Body: { jdText, skipInterview?, tweakInstructions?, forceProceed? }
  app.post('/run', async (req, reply) => {
    if (pipelineRunning) {
      return reply.status(409).send({ error: 'A pipeline run is already in progress. Please wait.' })
    }

    const { jdText, skipInterview, tweakInstructions, forceProceed } = req.body as {
      jdText: string
      skipInterview?: boolean
      tweakInstructions?: string
      forceProceed?: boolean
    }

    if (!jdText) {
      return reply.status(400).send({ error: 'jdText is required' })
    }

    pipelineRunning = true
    try {
      const result = await runHeadless({ jdText, skipInterview, tweakInstructions, forceProceed })
      reply.send(result)
    } catch (err) {
      if (err instanceof PipelineError) {
        const message = err.message
        // Surface actionable gate errors as 422 so frontend can offer "force" button
        if (message.startsWith('DUPLICATE:') || message.startsWith('GATE_FAILED:') || message.startsWith('ATS_LOW:')) {
          return reply.status(422).send({ error: message })
        }
        return reply.status(400).send({ error: message })
      }
      throw err
    } finally {
      pipelineRunning = false
    }
  })

  // ── GET /api/applications/:id/files/:filename ─────────────────────────────
  // Read a specific output file as text (cv.html, cover.html, context.md, cv.json)
  app.get('/:id/files/:filename', async (req, reply) => {
    const { id, filename } = req.params as { id: string; filename: string }

    // Sanitize filename — no path traversal
    if (filename.includes('/') || filename.includes('..')) {
      return reply.status(400).send({ error: 'Invalid filename' })
    }

    const filePath = join(ROOT, 'outputs', id, filename)
    if (!existsSync(filePath)) {
      return reply.status(404).send({ error: `File ${filename} not found for application ${id}` })
    }

    const content = readFileSync(filePath, 'utf8')
    const contentType = filename.endsWith('.json')
      ? 'application/json'
      : filename.endsWith('.html')
        ? 'text/html'
        : 'text/plain'

    reply.type(contentType).send(content)
  })

  // ── DELETE /api/applications/:id ─────────────────────────────────────────
  // Remove application from tracker + delete output directory
  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string }
    if (id.includes('/') || id.includes('..')) {
      return reply.status(400).send({ error: 'Invalid id' })
    }
    try {
      deleteApplication(id)
    } catch (err) {
      if (err instanceof TrackerError) return reply.status(404).send({ error: err.message })
      throw err
    }
    const dir = join(ROOT, 'outputs', id)
    if (existsSync(dir)) rmSync(dir, { recursive: true, force: true })
    reply.status(204).send()
  })

  // ── PUT /api/applications/:id/cv ──────────────────────────────────────────
  // Overwrite cv.json + re-render cv.html from new content
  app.put('/:id/cv', async (req, reply) => {
    const { id } = req.params as { id: string }
    const dir = join(ROOT, 'outputs', id)
    if (!existsSync(dir)) return reply.status(404).send({ error: `Application ${id} not found` })

    const parsed = CVContentSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.message })
    }

    // Detect language from context.md so re-render uses the right locale
    let language: 'fr' | 'en' = 'fr'
    const ctxPath = join(dir, 'context.md')
    if (existsSync(ctxPath)) {
      const ctx = readFileSync(ctxPath, 'utf8')
      const match = ctx.match(/language:\s*(fr|en)/)
      if (match) language = match[1] as 'fr' | 'en'
    }

    writeAtomic(join(dir, 'cv.json'), JSON.stringify(parsed.data, null, 2))
    writeAtomic(join(dir, 'cv.html'), renderCVtoHTML(parsed.data, language))
    reply.send({ ok: true })
  })

  // ── PUT /api/applications/:id/cover ──────────────────────────────────────
  // Overwrite cover.html with raw HTML string
  app.put('/:id/cover', async (req, reply) => {
    const { id } = req.params as { id: string }
    const dir = join(ROOT, 'outputs', id)
    if (!existsSync(dir)) return reply.status(404).send({ error: `Application ${id} not found` })

    const { html } = req.body as { html: string }
    if (!html || typeof html !== 'string') {
      return reply.status(400).send({ error: 'html field is required' })
    }
    writeAtomic(join(dir, 'cover.html'), html)
    reply.send({ ok: true })
  })

  // ── POST /api/applications/:id/latex ─────────────────────────────────────
  // Generate cv.tex + cover.tex from cv.json
  app.post('/:id/latex', async (req, reply) => {
    const { id } = req.params as { id: string }
    const dir = join(ROOT, 'outputs', id)
    if (!existsSync(dir)) return reply.status(404).send({ error: `Application ${id} not found` })

    const cvJsonPath = join(dir, 'cv.json')
    if (!existsSync(cvJsonPath)) return reply.status(404).send({ error: 'cv.json not found — run the pipeline first' })

    const parsed = CVContentSchema.safeParse(JSON.parse(readFileSync(cvJsonPath, 'utf8')))
    if (!parsed.success) return reply.status(400).send({ error: 'cv.json is invalid' })

    let language: 'fr' | 'en' = 'fr'
    const ctxPath = join(dir, 'context.md')
    if (existsSync(ctxPath)) {
      const ctx = readFileSync(ctxPath, 'utf8')
      const match = ctx.match(/language:\s*(fr|en)/)
      if (match) language = match[1] as 'fr' | 'en'
    }

    const cvTex = renderCVtoLaTeX(parsed.data, language)
    writeAtomic(join(dir, 'cv.tex'), cvTex)

    const coverHtmlPath = join(dir, 'cover.html')
    if (existsSync(coverHtmlPath)) {
      const bodyHtml = readFileSync(coverHtmlPath, 'utf8')
      // Extract company/role from context.md
      let company = '', role = ''
      if (existsSync(ctxPath)) {
        const ctx = readFileSync(ctxPath, 'utf8')
        company = ctx.match(/company:\s*(.+)/)?.[1]?.trim() ?? ''
        role    = ctx.match(/role:\s*(.+)/)?.[1]?.trim() ?? ''
      }
      const { contact } = parsed.data
      const coverTex = renderCoverToLaTeX({
        bodyHtml, language, company, role,
        name: contact.name, title: contact.title,
        email: contact.email, location: contact.location,
        linkedin: contact.linkedin, github: contact.github,
      })
      writeAtomic(join(dir, 'cover.tex'), coverTex)
    }

    reply.send({
      ok: true,
      files: [
        { name: 'cv.tex', url: `/outputs/${id}/cv.tex` },
        ...(existsSync(join(dir, 'cover.tex')) ? [{ name: 'cover.tex', url: `/outputs/${id}/cover.tex` }] : []),
      ],
    })
  })

  // ── POST /api/applications/:id/pdf ───────────────────────────────────────
  // Generate PDF from HTML via puppeteer (spawns CLI to avoid bundling puppeteer in API)
  app.post('/:id/pdf', async (req, reply) => {
    const { id } = req.params as { id: string }
    const dir = join(ROOT, 'outputs', id)
    if (!existsSync(dir)) return reply.status(404).send({ error: `Application ${id} not found` })

    await new Promise<void>((resolve, reject) => {
      const child = spawn(
        'node',
        ['--import', 'tsx/esm', 'apps/cli/src/commands/pdf.ts', id],
        { cwd: ROOT, env: { ...process.env }, stdio: 'inherit' }
      )
      child.on('close', code => code === 0 ? resolve() : reject(new Error(`pdf exited ${code}`)))
      child.on('error', reject)
    })

    const files = readdirSync(dir)
      .filter(f => f.endsWith('.pdf'))
      .map(name => ({ name, url: `/outputs/${id}/${name}` }))

    reply.send({ ok: true, files })
  })
}
