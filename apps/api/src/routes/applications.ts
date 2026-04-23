import type { FastifyInstance, FastifyRequest } from 'fastify'
import { readFileSync, existsSync, readdirSync } from 'fs'
import { join } from 'path'

import {
  queryApplications,
  updateApplication,
  loadTracker,
  runHeadless,
  PipelineError,
  TrackerError,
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
}
