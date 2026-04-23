import type { FastifyInstance } from 'fastify'
import { loadPrefs, loadSkillsCache } from '@tailor/core'

export async function profileRoutes(app: FastifyInstance) {
  // GET /api/profile — prefs + skills cache
  app.get('/', async (_req, reply) => {
    const prefs = loadPrefs()
    const cache = loadSkillsCache()
    reply.send({ prefs, cache })
  })
}
