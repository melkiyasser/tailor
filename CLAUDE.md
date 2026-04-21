# career-ops-fr — LLM Context

> Feed this file first in any development session working on this project.
> Also feed `src/schemas/index.ts` for the full type system.

---

## What This Project Does

A local CLI tool that automates the analytical and generative work of a job search.
Paste a job description text file → get a tailored ATS-optimized CV, cover letter,
fit score, ATS score, and a context file — all logged to a tracker.

Human reviews and decides. AI generates and analyzes. Nothing auto-sends.

---

## Architecture in One Paragraph

Raw JD text → Haiku extracts structured JSON → Haiku scores fit against
skills-cache.json → gap interview (Haiku generates questions, user answers) →
GenerationContext assembled (pure function) → Sonnet generates CVContent JSON →
Handlebars renders HTML → Haiku checks ATS score → files written atomically →
tracker.json updated. PDF generated on-demand with Puppeteer.

---

## Folder Map

```
src/schemas/index.ts       All Zod schemas — single source of truth for types
src/llm/client.ts          Anthropic client, model constants, retry, errors
src/llm/extract.ts         extractJD() — Haiku
src/llm/score.ts           scoreFit() — Haiku
src/llm/generate-cv.ts     generateCV() — Sonnet, streaming
src/llm/generate-cover.ts  generateCover() — Sonnet, streaming
src/llm/ats-check.ts       checkATS() — Haiku
src/llm/interview.ts       detectGaps(), generateInterviewQuestions() — Haiku
src/pipeline/proofs.ts     selectProofPoints(), extractKeywords() — pure functions
src/pipeline/context.ts    assembleContext() — pure function
src/pipeline/index.ts      run() — full pipeline orchestration
src/profile.ts             loadPrefs(), loadSkillsCache(), staleness guard
src/tracker.ts             appendApplication(), updateApplication() — file lock
src/output.ts              renderCVtoHTML(), writeOutputs(), buildContextMd()
src/commands/              CLI entry points — one file per command
prompts/                   Versioned prompt files + locale partials
templates/cv.html          Awesome-CV-inspired Handlebars template
profile/cv.md              Master CV — source of truth, human-maintained
profile/prefs.json         User preferences (salary, remote, archetypes)
profile/skills-cache.json  Auto-generated from cv.md — never edit manually
offers/                    Raw JD text files — one per application
outputs/[id]/              One folder per application
tracker.json               Append-only application log
```

---

## Conventions — Never Break These

- All LLM calls go through `src/llm/client.ts` — never instantiate Anthropic directly
- All schemas defined in `src/schemas/index.ts` — never inline Zod schemas elsewhere
- Tracker writes always go through `src/tracker.ts` — never write tracker.json directly
- Profile reads always go through `src/profile.ts` — staleness guard must run
- File writes always use `writeAtomic()` from `src/output.ts`
- Haiku for extractive/analytical tasks, Sonnet for generative tasks — see client.ts MODELS
- Every LLM response validated with Zod before any downstream step runs
- Retry once on JSON parse failure, then throw LLMError — no silent corruption
- GenerationContext assembled once in pipeline/context.ts — never re-read files mid-generation

---

## Model Routing

```
Haiku  → extract, score, gap detection, interview questions, ATS check, proof point formatting
Sonnet → CV generation, cover letter generation
```

Cost target: ~$0.069 per full pipeline run (measured 2026-04-21). Sonnet CV+cover = ~87% of spend.

---

## Key Design Decisions

1. JD input is a text file — no URL scraping, no Playwright in hot path
2. skills-cache.json is pre-computed from cv.md — never send full cv.md to LLM per run
3. CVContent is JSON (not HTML) — Handlebars template renders it, LLM never writes HTML
4. HTML first, PDF on demand — Puppeteer only runs for `npm run pdf`
5. tracker.json is append-only — use status:'skipped' instead of deleting
6. Application ID format: YYYYMMDD-company-archetype — sortable, human-readable
7. Prompts are external versioned .md files — changing a prompt = bump version number
8. Atomic writes everywhere — temp file → rename, never write directly to final path

---

## Current State

### Built (Phase 1 complete)
- All Zod schemas
- LLM client with model routing, streaming, retry
- Full pipeline: extract → score → interview → generate CV → generate cover → ATS → write → track
- All CLI commands: build-profile, run, pdf, list, update, search
- Awesome-CV-style HTML template (Handlebars)
- All prompts + locale partials (FR/EN)
- Master cv.md template
- Tracker with file lock + atomic writes

### Not built yet (Phase 2)
- Interview Q&A generator from context.md
- Rejection pattern tracker
- Follow-up trigger
- Calibration loop (prompt version vs outcomes)
- LaTeX export (--latex flag)

---

## What to Never Touch

- `profile/cv.md` — never auto-modify (except appendProofPointToCV() which appends only)
- `profile/skills-cache.json` — never edit manually, always rebuild
- `tracker.json` — never write directly, always use tracker.ts functions
- `outputs/` generated files — user may hand-edit HTML before PDF export

---

## Adding a New Feature Checklist

1. Does it need a new schema? → add to `src/schemas/index.ts`
2. Does it need a new LLM call? → new file in `src/llm/`, use MODELS constants
3. Does it need a new prompt? → new file in `prompts/`, version it from v1
4. Does it write files? → use `writeAtomic()` from `src/output.ts`
5. Does it touch tracker? → go through `src/tracker.ts` only
6. Does it need a new command? → new file in `src/commands/`, add to package.json scripts
7. Update TODO.md and DECISIONS.md
