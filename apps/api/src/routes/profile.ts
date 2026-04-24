import type { FastifyInstance } from 'fastify'
import { writeFileSync } from 'fs'
import { join } from 'path'
import { spawn } from 'child_process'
import { loadPrefs, loadSkillsCache } from '@tailor/core'

const ROOT = process.cwd()

export async function profileRoutes(app: FastifyInstance) {
  // GET /api/profile — prefs + skills cache
  app.get('/', async (_req, reply) => {
    const prefs = loadPrefs()
    const cache = loadSkillsCache()
    reply.send({ prefs, cache })
  })

  // PATCH /api/profile/prefs — update prefs.json
  app.patch('/prefs', async (req, reply) => {
    const current = loadPrefs()
    const updates = req.body as Record<string, unknown>
    const merged = { ...current, ...updates }
    writeFileSync(join(ROOT, 'profile', 'prefs.json'), JSON.stringify(merged, null, 2), 'utf8')
    reply.send(merged)
  })

  // POST /api/profile/build — rebuild skills-cache.json
  app.post('/build', async (_req, reply) => {
    await new Promise<void>((resolve, reject) => {
      const child = spawn('node', ['--import', 'tsx/esm', 'apps/cli/src/commands/build-profile.ts'], {
        cwd: ROOT,
        env: { ...process.env },
        stdio: 'inherit',
      })
      child.on('close', code => code === 0 ? resolve() : reject(new Error(`build-profile exited with code ${code}`)))
      child.on('error', reject)
    })
    const cache = loadSkillsCache()
    reply.send({ ok: true, cache })
  })
}
