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
- LaTeX export (Phase 2) is a new renderer, not a new prompt
- CVContent is fully Zod-validated before rendering
- Rendering bugs are in the template, not the LLM output

**Tradeoff:** Extra rendering step. Trivially cheap.

---

## 2026-04-19 — HTML first, PDF on demand

**Decision:** Pipeline generates HTML. PDF only generated via `npm run pdf`.

**Why:** Puppeteer adds ~3-5 seconds and significant memory overhead. Most runs
will result in HTML the user wants to inspect before committing to PDF.
Keeping PDF out of the hot path makes every `npm run run-pipeline` faster.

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

**Decision:** All prompts live in prompts/ as .md files with version in the filename.
Prompt version used for each generation is logged in tracker.json.

**Why:** Prompts are as important as code. They need version history and isolated
editing. Logging which version generated each output is the foundation for the
calibration loop (Phase 3) — correlating prompt versions with interview rates.

**Tradeoff:** Prompts not colocated with the code that uses them. Acceptable —
prompts/index.ts exports a loadPrompt() helper that makes the association explicit.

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

## 2026-04-19 — selectProofPoints as pure function, no LLM

**Decision:** Proof point selection uses tag-based scoring, not semantic similarity.

**Why:** Tag matching is deterministic, free, fast, and testable. LLM is not needed
for keyword-based relevance scoring. The LLM's job is generation, not selection.
Determinism is a feature — same JD always selects the same proof points.

**Tradeoff:** Misses semantic similarity (e.g., "performance optimization" won't
match a tag of "core web vitals" without explicit tagging). Mitigated by good
tagging discipline in cv.md. Phase 2: embeddings if tag matching proves insufficient.
