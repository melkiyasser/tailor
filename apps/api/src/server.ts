import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import staticFiles from '@fastify/static'
import multipart from '@fastify/multipart'
import { join } from 'path'
import { existsSync } from 'fs'

import { applicationsRoutes } from './routes/applications.js'
import { profileRoutes } from './routes/profile.js'
import { healthRoutes } from './routes/health.js'
import { offersRoutes } from './routes/offers.js'

const PORT = Number(process.env.PORT ?? 3001)
const ROOT = process.cwd()   // monorepo root — all data files live here

const app = Fastify({ logger: { level: 'info' } })

await app.register(cors, { origin: true })
await app.register(multipart, { limits: { fileSize: 5 * 1024 * 1024 } })

// Serve generated output files (cv.html, cover.html, context.md, *.pdf)
if (existsSync(join(ROOT, 'outputs'))) {
  await app.register(staticFiles, {
    root: join(ROOT, 'outputs'),
    prefix: '/outputs/',
  })
}

await app.register(healthRoutes, { prefix: '/api' })
await app.register(profileRoutes, { prefix: '/api/profile' })
await app.register(applicationsRoutes, { prefix: '/api/applications' })
await app.register(offersRoutes, { prefix: '/api/offers' })

app.setErrorHandler((err, _req, reply) => {
  const status = err.statusCode ?? 500
  reply.status(status).send({ error: err.message })
})

await app.listen({ port: PORT, host: '0.0.0.0' })
console.log(`tailor API running on http://localhost:${PORT}`)
