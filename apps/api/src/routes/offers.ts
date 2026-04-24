import type { FastifyInstance } from 'fastify'
import { readFileSync, writeFileSync, existsSync, readdirSync, unlinkSync, statSync } from 'fs'
import { join } from 'path'

const ROOT = process.cwd()
const OFFERS_DIR = join(ROOT, 'offers')

interface OfferFile {
  filename: string
  preview: string
  sizeBytes: number
  createdAt: string
}

export async function offersRoutes(app: FastifyInstance) {
  // GET /api/offers — list all .txt files in offers/
  app.get('/', async (_req, reply) => {
    if (!existsSync(OFFERS_DIR)) return reply.send([])
    const files = readdirSync(OFFERS_DIR)
      .filter(f => f.endsWith('.txt'))
      .map(filename => {
        const fullPath = join(OFFERS_DIR, filename)
        const content = readFileSync(fullPath, 'utf8')
        const stat = statSync(fullPath)
        return {
          filename,
          preview: content.slice(0, 200).replace(/\n+/g, ' '),
          sizeBytes: stat.size,
          createdAt: stat.mtime.toISOString(),
        } satisfies OfferFile
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    reply.send(files)
  })

  // GET /api/offers/:filename — read one offer file as text
  app.get('/:filename', async (req, reply) => {
    const { filename } = req.params as { filename: string }
    if (filename.includes('/') || filename.includes('..') || !filename.endsWith('.txt')) {
      return reply.status(400).send({ error: 'Invalid filename' })
    }
    const filePath = join(OFFERS_DIR, filename)
    if (!existsSync(filePath)) return reply.status(404).send({ error: 'Offer not found' })
    reply.type('text/plain').send(readFileSync(filePath, 'utf8'))
  })

  // POST /api/offers — save JD text as a .txt file
  // Body: { filename: string, jdText: string }
  app.post('/', async (req, reply) => {
    const { filename, jdText } = req.body as { filename?: string; jdText: string }
    if (!jdText || jdText.length < 50) {
      return reply.status(400).send({ error: 'jdText must be at least 50 characters' })
    }
    const safe = (filename ?? `offer-${Date.now()}`)
      .replace(/[^a-zA-Z0-9_\-\s]/g, '')
      .trim()
      .replace(/\s+/g, '-')
    const fname = safe.endsWith('.txt') ? safe : `${safe}.txt`
    const filePath = join(OFFERS_DIR, fname)
    writeFileSync(filePath, jdText, 'utf8')
    const stat = statSync(filePath)
    reply.status(201).send({
      filename: fname,
      preview: jdText.slice(0, 200).replace(/\n+/g, ' '),
      sizeBytes: stat.size,
      createdAt: stat.mtime.toISOString(),
    })
  })

  // DELETE /api/offers/:filename — remove an offer file
  app.delete('/:filename', async (req, reply) => {
    const { filename } = req.params as { filename: string }
    if (filename.includes('/') || filename.includes('..') || !filename.endsWith('.txt')) {
      return reply.status(400).send({ error: 'Invalid filename' })
    }
    const filePath = join(OFFERS_DIR, filename)
    if (!existsSync(filePath)) return reply.status(404).send({ error: 'Offer not found' })
    unlinkSync(filePath)
    reply.status(204).send()
  })
}
