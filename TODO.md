# TODO

## Phase 1 — Done ✅

- [x] All Zod schemas
- [x] LLM client with model routing, streaming, retry, error classes
- [x] JD extraction (Haiku)
- [x] Fit scoring (Haiku)
- [x] Proof point selection (pure function)
- [x] GenerationContext assembler (pure function)
- [x] CV generation (Sonnet + streaming)
- [x] Cover letter generation (Sonnet + streaming)
- [x] ATS check (Haiku)
- [x] Interview mode — gap detection + Q&A loop
- [x] Profile interview (build-profile)
- [x] Atomic file writes + file lock on tracker
- [x] Full pipeline orchestration
- [x] CLI commands: build-profile, run, pdf, list, update, search, latex, clean
- [x] Awesome-CV-style HTML + LaTeX templates (Handlebars)
- [x] All prompts + locale partials (FR/EN)
- [x] Master cv.md template
- [x] Fill in profile/cv.md with real experience
- [x] Test pipeline end to end on real JDs

## Phase 2 — Monorepo + API — Done ✅

- [x] Monorepo with npm workspaces (packages/core, apps/cli, apps/api)
- [x] Extract @tailor/core — all business logic, no CLI/HTTP coupling
- [x] Move prompts/ and templates/ into packages/core (loaded via import.meta.url)
- [x] runHeadless() — headless pipeline entry point, returns PipelineResult
- [x] Fastify REST API (apps/api) with all routes
- [x] Docker support (Dockerfile + docker-compose.yml)
- [x] TypeScript project references (composite + references)
- [x] Updated CLAUDE.md, DECISIONS.md, README.md, DASHBOARD.md

## Phase 3 — Dashboard — Next 🔜

- [ ] Next.js + shadcn/ui dashboard (separate repo: tailor-dashboard)
      See DASHBOARD.md for full spec, API contract, and AI session briefing

## Phase 4 — Intelligence features

- [ ] Interview prep generator
      Input: outputs/[id]/context.md
      Output: 10 likely questions + suggested answers based on proof points
      API: POST /api/applications/:id/prep
      CLI: npm run prep -- [id]

- [ ] Follow-up trigger
      Reads tracker.json, flags applications with no update after 7 days
      API: GET /api/applications/followups
      Output: list of stale applications + ready-to-send follow-up message

- [ ] Rejection pattern tracker
      After 20+ applications with outcomes, analyze where rejections cluster
      API: GET /api/insights/rejections
      Output: summary of patterns (seniority level, stack gaps, company size)

- [ ] Skills gap log
      Every scoring step writes missing skills to gaps.json
      After 10+ applications: ranked list of most frequently missing skills
      API: GET /api/insights/gaps

- [ ] Hash dedup improvement
      Current: SHA-256 of first 500 chars of raw text
      Problem: reposted jobs with different intros get re-evaluated
      Fix: hash the requirements array from ExtractedJD instead

## Phase 5 — Scale

- [ ] Calibration loop
      Track prompt version vs interview rate in tracker.json
      After 30+ applications: correlate prompt versions with outcomes
      Allows systematic prompt improvement with real data

- [ ] URL scraping mode (optional)
      Playwright-based JD extraction from URL
      Flag: POST /api/applications/run with { jdUrl } instead of { jdText }

- [ ] SQLite migration (if tracker.json exceeds 500 entries)
      Same ApplicationRecord schema maps cleanly to SQLite
      Drop-in replacement for tracker.ts functions

## Icebox

- [ ] Semantic proof point matching (embeddings)
      Replace tag-based selectProofPoints with vector similarity
      Only justified if tag matching proves insufficient at scale

- [ ] LinkedIn outreach generator
      From context.md, generate a short personalized outreach message
      API: POST /api/applications/:id/outreach

- [ ] Company research digest
      Before interview, generate 1-page brief from company public pages
      API: POST /api/applications/:id/research
