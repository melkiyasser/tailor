# Architectural Decisions

Log of every significant decision with context and tradeoffs.
Update this when making any non-trivial architectural choice.

---

## 2026-04-19 — TypeScript over JavaScript

**Decision:** TypeScript throughout, strict mode enabled.

**Why:** Every LLM response is an unknown at runtime. Zod schemas + TypeScript
give us compile-time and runtime type safety on the most error-prone part of
the system (LLM output parsing). The cost is minor tooling setup. The benefit
is zero silent type errors from bad LLM responses.

**Tradeoff:** Slightly more setup. Worth it immediately.

---

## 2026-04-19 — Haiku for extractive, Sonnet for generative

**Decision:** Route analytical tasks to Haiku, generative output to Sonnet.

**Why:** Haiku is ~20x cheaper than Sonnet and produces identical quality on
structured extraction and scoring tasks. Quality difference only matters when
output ships to a human (CV, cover letter). Enforced via MODELS constants in
client.ts — single place to change if models evolve.

**Tradeoff:** Two model configs to maintain. Acceptable.

**Revisit if:** Haiku quality degrades on complex multi-requirement JDs.

---

## 2026-04-19 — JD input via text file, not URL scraping

**Decision:** User pastes JD text to a .txt file. No Playwright for JD ingestion.

**Why:** URL scraping is the biggest source of fragility in Career-Ops — job
boards change HTML constantly. Paste works on every platform immediately.
The user is already reading the JD to decide it's interesting — paste is 10 seconds.
Playwright would add a permanent maintenance burden for zero real benefit at Phase 1 scale.

**Tradeoff:** No batch URL processing. This is Phase 3 if ever needed.

---

## 2026-04-19 — CVContent JSON, not raw HTML from LLM

**Decision:** Sonnet outputs structured CVContent JSON. Handlebars renders to HTML.

**Why:** The LLM should never write HTML. Separating content from presentation means:
- Template changes don't require prompt changes
- LaTeX export is a new renderer, not a new prompt
- CVContent is fully Zod-validated before rendering
- Rendering bugs are in the template, not the LLM output

**Tradeoff:** Extra rendering step. Trivially cheap.

---

## 2026-04-19 — HTML first, PDF on demand

**Decision:** Pipeline generates HTML. PDF only generated via `npm run pdf`.

**Why:** Puppeteer adds ~3-5 seconds and significant memory overhead. Most runs
will result in HTML the user wants to inspect before committing to PDF.
Keeping PDF out of the hot path makes every pipeline run faster.

**Tradeoff:** Two-step process to get a PDF. Worth it.

---

## 2026-04-19 — JSON tracker, not CSV or SQLite

**Decision:** tracker.json as append-only flat file.

**Why:** At personal scale (<200 applications), Array.filter() over JSON is fast
enough. JSON is schema-flexible (adding fields doesn't break old entries).
No migration pain. Readable in any text editor. Git-committable.

**Tradeoff:** No complex queries. Will degrade past ~500 entries.

**Revisit if:** Need to query across many fields or entries exceed 500.
Migration path: same ApplicationRecord schema maps cleanly to SQLite.

---

## 2026-04-19 — skills-cache.json as profile compression layer

**Decision:** cv.md is compressed once to skills-cache.json. Every pipeline run
loads the cache, not the raw markdown.

**Why:** Full cv.md sent on every run wastes 3-4K tokens per application.
At 100 applications that's 300-400K tokens wasted — meaningful on a budget plan.
Pre-computed cache also enables the staleness guard which prevents silent drift.

**Tradeoff:** Extra build-profile step. Must remember to rebuild when cv.md changes.
Mitigated by the hard-stop staleness guard.

---

## 2026-04-19 — Atomic writes everywhere

**Decision:** All file writes use temp-file → rename pattern. tracker.json uses
file lock in addition.

**Why:** A process that crashes mid-write corrupts the output file. For context.md
and tracker.json, corruption means lost application data that cannot be regenerated.
Atomic rename is an OS-level guarantee on all supported platforms.

**Tradeoff:** Slightly more complex write code. Worth it.

---

## 2026-04-19 — Prompts as external versioned .md files

**Decision:** All prompts live in `packages/core/prompts/` as .md files with version
in the filename. Prompt version used for each generation is logged in tracker.json.

**Why:** Prompts are as important as code. They need version history and isolated
editing. Logging which version generated each output is the foundation for the
calibration loop (Phase 3) — correlating prompt versions with interview rates.

**Tradeoff:** Prompts not colocated with the code that uses them. Acceptable —
`loadPrompt()` in client.ts makes the association explicit.

---

## 2026-04-19 — Application ID: YYYYMMDD-company-archetype

**Decision:** IDs like `20260419-doctolib-frontend` instead of UUIDs or integers.

**Why:** Human-readable in terminal output, file explorers, and tracker.json.
Chronologically sortable without a date field lookup.
Safe as a directory name on all platforms.
Unique enough at personal scale (one application per company per day is realistic).

**Tradeoff:** Collision possible if you apply to the same company twice in one day.
Mitigated by dedup check on JD hash.

---

## 2026-04-20 — Cover letter v3: reader address, human fit, gap-aware tone

**Decision:** `cover-letter.v3.md` + updated locale partials. The model must address the recruiter
with you/vous (especially paragraph 1), may show grounded pride in the proof paragraph, and must
write each body paragraph as one coherent flow rather than disconnected staccato sentences. When
`fitScore` < 3.5 or `skillsMissing` is substantive, the letter may include honest motivation and
learning appetite without inventing skills. French partials stress human / cultural fit alongside
technical fit.

**Why:** v2 fixed AI-ish patterns but read cold. Real letters talk to one reader, blend ideas in a
paragraph, and (when relevant) acknowledge gaps with credible motivation. French hiring still
weights soft skills and team fit heavily.

**Tradeoff:** Slightly longer letters allowed (220-300 words) when human fit needs space.

---

## 2026-04-20 — Tagged bullet pool in cv.md experience entries

**Decision:** Each `## Experience` entry in cv.md carries a pool of bullets tagged with archetype
prefixes (`[frontend]`, `[backend]`, `[devops]`, `[fullstack]`, `[mobile]`, `[all]`). Untagged
bullets always show. Entries also carry an optional `role_variants` block mapping archetypes to
appropriate role titles.

**Why:** Sonnet was reconstructing the experience section from scratch by inferring company names
from proof point context strings. This was fragile and blocked two real needs:

1. Applying for a backend or devops role while your official title says "Frontend Engineer"
2. Reusing carefully written, quantified bullets without relying on Sonnet to regenerate them

**Tag vocabulary:** `frontend`, `backend`, `fullstack`, `devops`, `mobile`, `all`

**Tradeoff:** Tagging is a maintenance burden. Untagged = always shown (safe default).
Degrades gracefully if no experiences in cache — Sonnet falls back to proof-point generation.

---

## 2026-04-19 — selectProofPoints as pure function, no LLM

**Decision:** Proof point selection uses tag-based scoring, not semantic similarity.

**Why:** Tag matching is deterministic, free, fast, and testable. LLM is not needed
for keyword-based relevance scoring. The LLM's job is generation, not selection.
Determinism is a feature — same JD always selects the same proof points.

**Tradeoff:** Misses semantic similarity. Mitigated by good tagging discipline in cv.md.
Phase 3: embeddings if tag matching proves insufficient.

---

## 2026-04-22 — Monorepo with npm workspaces

**Decision:** Single git repository with three packages: `packages/core`, `apps/cli`, `apps/api`.

**Why:** Started as a pure CLI tool. Adding a REST API (for the Next.js dashboard) required
a clean separation between business logic and delivery mechanism. Options considered:

- **Wrap the CLI with an API** — rejected. The CLI is procedure-first (`void` returns,
  `inquirer` prompts baked in). Wrapping it produces permanent duct-tape architecture.
- **Separate repos** — rejected. Schemas drift, prompt versions diverge, bug fixes
  need to be applied twice. Single dev → no real benefit from isolation.
- **Monorepo with workspaces** — chosen. One `npm install`, one git history,
  shared types with zero overhead. CLI and API consume the same `@tailor/core`.

**Structure:**
- `packages/core` — pure business logic, no CLI, no HTTP. `runHeadless()` returns data.
- `apps/cli` — wraps core with `inquirer`/`ora`/`chalk`. `run()` is interactive.
- `apps/api` — wraps core with Fastify routes. Thin layer, all logic in core.

**Tradeoff:** All scripts must run from the monorepo root (CWD = root) for data path
resolution. `npm run doctor`, not `npm run -w @tailor/cli doctor`.

---

## 2026-04-22 — prompts/ and templates/ live in packages/core, not project root

**Decision:** LLM prompt files and Handlebars templates moved from root into `packages/core/`.
Loaded via `import.meta.url` instead of `process.cwd()`.

**Why:** Prompts and templates are app logic — owned by core, versioned alongside the
LLM functions that use them. Keeping them at root was an artifact of the original
single-package structure. In the monorepo, `packages/core` should be self-contained:
clone it and it works, no dependency on root-level assets.

**Contrast with profile/:** profile/ stays at root because it is user data
(cv.md is human-authored, prefs.json is personal config). Data is not code.

**Tradeoff:** `loadPrompt()` and `TEMPLATES_DIR` now use `import.meta.url` path resolution.
Works correctly when run via tsx (dev) or compiled (prod). Doctor and health checks
updated to look in `packages/core/prompts` and `packages/core/templates`.

---

## 2026-04-22 — Fastify over Express for the API

**Decision:** `apps/api` uses Fastify 4.x, not Express.

**Why:** Fastify has native TypeScript support, built-in schema validation hooks,
~2x faster request handling, and a plugin system that handles CORS/static files
cleanly. For a local single-user API the performance difference is irrelevant,
but the native TypeScript ergonomics (typed request/reply, plugin types) are better
day-to-day than Express + DefinitelyTyped.

**Tradeoff:** Less StackOverflow coverage than Express. Acceptable for a focused API.

---

## 2026-04-22 — No job queue in the API (single-user, in-memory flag)

**Decision:** Pipeline concurrency guard is a module-level boolean (`pipelineRunning`),
not BullMQ + Redis.

**Why:** The tool is single-user running locally. A job queue solves concurrent requests
from multiple users. One pipeline at a time is the correct constraint here — if a second
request arrives while one is running, return 409. No Redis process, no queue overhead,
no persistence concern.

**Revisit if:** Tool is ever adapted for multi-user / hosted use.

---

## 2026-04-22 — No streaming in the API (single long-running POST)

**Decision:** `POST /api/applications/run` waits for the full pipeline to finish
(~30-60s) and returns the complete result as JSON. No SSE, no WebSocket.

**Why:** The dashboard shows a loading state during the run. Users don't need to
watch step-by-step progress in the UI — a spinner is sufficient UX. SSE adds
implementation complexity on both server and client for marginal UX gain.

**Revisit if:** Pipeline time exceeds 90s, or users find the wait frustrating.
Migration path: replace the POST body with SSE events — `runHeadless()` already
supports an `onProgress` callback hook point.
