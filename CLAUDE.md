# tailor — LLM Context

> Feed this file first in any development session working on this project.
> Also feed `packages/core/src/schemas/index.ts` for the full type system.

---

## What This Project Does

A local tool that automates the analytical and generative work of a job search.
Paste a job description → get a tailored ATS-optimized CV, cover letter, fit score,
ATS score, and a context file — all logged to a tracker.

Human reviews and decides. AI generates and analyzes. Nothing auto-sends.

Exposed as both a CLI (interactive, terminal) and a REST API (consumed by the Next.js dashboard).

---

## Architecture in One Paragraph

Raw JD text → Haiku extracts structured JSON → Haiku scores fit against
skills-cache.json → gap detection → GenerationContext assembled (pure function) →
Sonnet generates CVContent JSON → Handlebars renders HTML → Haiku checks ATS score →
files written atomically → tracker.json updated. Pipeline runs headlessly via
`runHeadless()` (API path) or interactively via `run()` (CLI path).

---

## Monorepo Structure

```
tailor/                              ← monorepo root (npm workspaces)
│
├── packages/
│   └── core/                        ← @tailor/core — all business logic
│       ├── src/
│       │   ├── schemas/index.ts     ← all Zod schemas — single source of truth
│       │   ├── llm/client.ts        ← Anthropic client, model constants, retry
│       │   ├── llm/extract.ts       ← extractJD() — Haiku
│       │   ├── llm/score.ts         ← scoreFit() — Haiku
│       │   ├── llm/generate-cv.ts   ← generateCV() — Sonnet, streaming
│       │   ├── llm/generate-cover.ts← generateCover() — Sonnet, streaming
│       │   ├── llm/ats-check.ts     ← checkATS() — Haiku
│       │   ├── llm/interview.ts     ← detectGaps(), generateInterviewQuestions()
│       │   ├── pipeline/context.ts  ← assembleContext() — pure function
│       │   ├── pipeline/proofs.ts   ← selectProofPoints(), extractKeywords()
│       │   ├── pipeline/headless.ts ← runHeadless() — API entry point, returns data
│       │   ├── profile.ts           ← loadPrefs(), loadSkillsCache(), parsers
│       │   ├── tracker.ts           ← appendApplication(), queryApplications()
│       │   ├── output.ts            ← renderCVtoHTML(), writeOutputs()
│       │   └── index.ts             ← barrel export of everything
│       ├── prompts/                 ← versioned LLM prompt .md files
│       └── templates/               ← Handlebars templates (cv.html, cover.html, *.tex)
│
├── apps/
│   ├── cli/                         ← @tailor/cli — interactive terminal commands
│   │   └── src/
│   │       ├── commands/            ← one file per CLI command
│   │       └── pipeline/index.ts   ← run() — interactive pipeline with inquirer/ora
│   │
│   └── api/                         ← @tailor/api — Fastify REST API
│       ├── src/
│       │   ├── server.ts            ← Fastify setup, static file serving
│       │   └── routes/
│       │       ├── health.ts        ← GET /api/health
│       │       ├── profile.ts       ← GET /api/profile
│       │       └── applications.ts  ← /api/applications — all app CRUD + run
│       └── Dockerfile
│
├── profile/                         ← USER DATA — never auto-modify
│   ├── cv.md                        ← master CV, human-maintained
│   ├── prefs.json                   ← user preferences
│   └── skills-cache.json            ← auto-generated, never edit manually
│
├── offers/                          ← raw JD .txt files (input)
├── outputs/[id]/                    ← generated files per application
├── tracker.json                     ← append-only application log
└── docker-compose.yml
```

---

## Conventions — Never Break These

- All LLM calls go through `packages/core/src/llm/client.ts` — never instantiate Anthropic directly
- All schemas defined in `packages/core/src/schemas/index.ts` — never inline Zod schemas
- Tracker writes always go through `packages/core/src/tracker.ts` — never write tracker.json directly
- Profile reads always go through `packages/core/src/profile.ts` — staleness guard must run
- File writes always use `writeAtomic()` from `packages/core/src/output.ts`
- Haiku for extractive/analytical tasks, Sonnet for generative tasks — see client.ts MODELS
- Every LLM response validated with Zod before any downstream step runs
- Retry once on JSON parse failure, then throw LLMError — no silent corruption
- GenerationContext assembled once in pipeline/context.ts — never re-read files mid-generation
- Prompts and templates load via `import.meta.url` — never `process.cwd()` for these
- Data files (profile/, outputs/, tracker.json) always resolved via `process.cwd()` — must run from monorepo root

---

## Two Pipeline Entry Points

### `run()` — CLI path (`apps/cli/src/pipeline/index.ts`)
- Interactive: uses `inquirer` for dedup warning, gate check, interview Q&A, ATS warning
- Prints progress with `ora` spinners and `chalk` colors
- Returns `void`

### `runHeadless()` — API path (`packages/core/src/pipeline/headless.ts`)
- No prompts, no spinners
- All gate decisions via params: `forceProceed`, `skipInterview`, `tweakInstructions`
- Returns `PipelineResult` with full structured data
- Throws `PipelineError` with prefixed codes: `DUPLICATE:`, `GATE_FAILED:`, `ATS_LOW:`

---

## API Endpoints

```
GET  /api/health                           → system checks
GET  /api/profile                          → prefs + skills cache
GET  /api/applications                     → list with ?status=&grade=&archetype=&company=&stack=
GET  /api/applications/:id                 → record + output file list
PATCH /api/applications/:id               → { status?, humanNotes?, tweakNotes?, appliedAt? }
POST /api/applications/run                 → { jdText, skipInterview?, tweakInstructions?, forceProceed? }
GET  /api/applications/:id/files/:filename → serve cv.html, cover.html, context.md, cv.json
GET  /outputs/:id/:filename                → static file serving
```

409 if pipeline already running (in-memory single-run guard).
422 if DUPLICATE / GATE_FAILED / ATS_LOW — frontend can offer "force" button.

---

## Model Routing

```
Haiku  → extract, score, gap detection, interview questions, ATS check, proof point formatting
Sonnet → CV generation, cover letter generation
```

Cost target: ~$0.069 per full pipeline run (measured 2026-04-21). Sonnet CV+cover = ~87% of spend.

---

## Key Design Decisions

1. JD input is text — no URL scraping
2. skills-cache.json is pre-computed from cv.md — never send full cv.md to LLM per run
3. CVContent is JSON (not HTML) — Handlebars renders it, LLM never writes HTML
4. HTML first, PDF on demand — Puppeteer only runs for `npm run pdf`
5. tracker.json is append-only — use status:'skipped' instead of deleting
6. Application ID format: YYYYMMDD-company-archetype — sortable, human-readable
7. Prompts are in `packages/core/prompts/` — versioned .md files, loaded via import.meta.url
8. Atomic writes everywhere — temp file → rename, never write directly to final path
9. Monorepo via npm workspaces — CLI and API share core logic, no duplication
10. All scripts run from monorepo root — CWD must be the repo root for data path resolution

---

## Current State

### Done
- All Zod schemas
- LLM client with model routing, streaming, retry
- Full pipeline: extract → score → interview → generate CV → generate cover → ATS → write → track
- All CLI commands: build-profile, run, pdf, list, update, search, latex, clean
- Awesome-CV-style HTML + LaTeX templates
- All prompts + locale partials (FR/EN) in packages/core/prompts/
- Master cv.md template
- Tracker with file lock + atomic writes
- Monorepo structure (npm workspaces): packages/core, apps/cli, apps/api
- `runHeadless()` — headless pipeline for API use
- Fastify REST API with all routes
- Docker support (Dockerfile + docker-compose.yml)

### Next — Phase 2 (Dashboard)
- Next.js + shadcn/ui dashboard (separate repo: `tailor-dashboard`)
- See `DASHBOARD.md` for full spec and AI session briefing

### Phase 3
- Interview Q&A generator from context.md (`npm run prep [id]`)
- Rejection pattern tracker (`npm run analyse`)
- Follow-up trigger (`npm run followup`)
- Calibration loop (prompt version vs outcomes)

---

## What to Never Touch

- `profile/cv.md` — never auto-modify (except appendProofPointToCV() which appends only)
- `profile/skills-cache.json` — never edit manually, always rebuild via build-profile
- `tracker.json` — never write directly, always use tracker.ts functions
- `outputs/` generated files — user may hand-edit HTML before PDF export

---

## Adding a New Feature Checklist

1. Does it need a new schema? → add to `packages/core/src/schemas/index.ts`
2. Does it need a new LLM call? → new file in `packages/core/src/llm/`, use MODELS constants
3. Does it need a new prompt? → new file in `packages/core/prompts/`, version it from v1
4. Does it write files? → use `writeAtomic()` from `packages/core/src/output.ts`
5. Does it touch tracker? → go through `packages/core/src/tracker.ts` only
6. Does it need a new CLI command? → new file in `apps/cli/src/commands/`, add to root package.json
7. Does it need a new API endpoint? → add route to `apps/api/src/routes/`
8. Update TODO.md, DECISIONS.md, and CLAUDE.md
