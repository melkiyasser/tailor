import type { FastifyInstance } from 'fastify'
import { existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const ROOT = process.cwd()
const CORE_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../../../packages/core')

export async function healthRoutes(app: FastifyInstance) {
  app.get('/health', async (_req, reply) => {
    const checks = {
      apiKey:      !!process.env.ANTHROPIC_API_KEY,
      cvMd:        existsSync(join(ROOT, 'profile', 'cv.md')),
      prefsJson:   existsSync(join(ROOT, 'profile', 'prefs.json')),
      skillsCache: existsSync(join(ROOT, 'profile', 'skills-cache.json')),
      tracker:     existsSync(join(ROOT, 'tracker.json')),
      prompts:     existsSync(join(CORE_DIR, 'prompts')),
      templates:   existsSync(join(CORE_DIR, 'templates')),
    }

    const ok = Object.values(checks).every(Boolean)
    reply.status(ok ? 200 : 503).send({ ok, checks })
  })
}
