# tailor 🪡

AI-powered job application system. Paste a JD, get a tailored CV, cover letter, fit score, and ATS check — all tracked locally.

Built for personal use on the French tech market.

---

## What it does

1. Extracts and structures the job description (Haiku)
2. Scores your fit across 5 dimensions — 1–5 scale, A–F grade (Haiku)
3. Detects gaps in your profile vs. the JD
4. Selects your most relevant proof points
5. Generates a tailored ATS-optimized CV in JSON → renders to HTML + LaTeX (Sonnet)
6. Generates a non-generic cover letter (Sonnet)
7. Runs an ATS keyword simulation (Haiku)
8. Writes all outputs to `outputs/[id]/`
9. Logs everything to `tracker.json`

**You review. You decide. You apply.**

Primary interface: the local **React dashboard** at `http://localhost:3000`.
Also available as a **CLI** for scripting and a **REST API** for programmatic access.

---

## Design principles

- **HITL first** — AI generates, human decides. Nothing auto-sends.
- **Reframe freely, fabricate never** — real experience, presented at its most relevant.
- **Token-efficient** — ~$0.069 per full pipeline run (Haiku for analysis, Sonnet for generation)
- **Fail loudly** — no silent corruption, no partial writes, hard stop on stale cache

---

## Monorepo structure

```
tailor/                       ← monorepo root (npm workspaces)
├── packages/
│   └── core/                 ← @tailor/core — all business logic
│       ├── src/              ← schemas, LLM calls, pipeline, tracker, output
│       ├── prompts/          ← versioned LLM prompt .md files
│       └── templates/        ← Handlebars templates (HTML + LaTeX)
├── apps/
│   ├── cli/                  ← interactive terminal commands
│   ├── api/                  ← Fastify REST API (port 3001)
│   └── dashboard/            ← React SPA dashboard (port 3000)
├── profile/                  ← your CV, prefs, skills cache (user data — never auto-modified)
├── offers/                   ← saved JD .txt files (inbox)
├── outputs/[id]/             ← generated files per application
└── tracker.json              ← application log
```

Core logic lives once in `packages/core`. The CLI, API, and dashboard all consume it.
Full architecture reference: [CLAUDE.md](./CLAUDE.md).

---

## Requirements

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 20+ | Runtime |
| npm | 9+ | Workspace package manager |
| Anthropic API key | — | Haiku + Sonnet |
| Google Chrome | any | PDF via Puppeteer (`npm run pdf`) |
| TeX Live / MiKTeX | 2023+ | Optional — PDF via LaTeX |

---

## Setup

```bash
git clone https://github.com/yacine/tailor
cd tailor
npm install
```

```bash
# Add your API key
cp .env.example .env
# → set ANTHROPIC_API_KEY=sk-ant-...
```

```bash
# Fill in your profile
cp profile/cv.example.md profile/cv.md
# Edit cv.md with your real experience
# Edit profile/prefs.json with salary, remote policy, and role preferences
```

```bash
# Build the skills cache (run once, then again after any CV update)
npm run build-profile

# Verify the full setup
npm run doctor
```

---

## Running the stack

You need two terminals:

```bash
# Terminal 1 — API (must run from monorepo root)
npm run api
# → Fastify at http://localhost:3001

# Terminal 2 — Dashboard
cd apps/dashboard
npm run dev
# → Vite at http://localhost:3000
```

> **Important:** Always start the API from the monorepo root. The API resolves `profile/`, `offers/`, `outputs/`, and `tracker.json` relative to `process.cwd()`.

---

## Dashboard

The dashboard at `http://localhost:3000` is the primary interface for day-to-day work.

### Pages

| Page | Path | What it does |
|------|------|-------------|
| Dashboard | `/` | Stats, grade distribution, status funnel, follow-up alerts, recent applications |
| Applications | `/applications` | Full history — filter by status/grade/archetype, sortable table |
| Application detail | `/applications/:id` | Preview and edit CV + cover letter, update status, export LaTeX/PDF |
| Offers inbox | `/offers` | Browse saved JDs, run pipeline directly from a saved offer |
| Profile | `/profile` | View prefs and skills cache, rebuild cache via the API |

### Application detail tabs

| Tab | Purpose |
|-----|---------|
| CV | Live iframe preview of `cv.html` |
| Edit CV | Structured form editor — contact, summary, experience bullets, skills, projects |
| Cover Letter | Live iframe preview of `cover.html` |
| Edit Cover | Raw HTML editor with inline preview |
| Context | Rendered `context.md` — full generation context |
| JSON | Raw `cv.json` |

Saving from Edit CV or Edit Cover re-renders the HTML server-side via the same Handlebars template. The preview refreshes automatically.

---

## CLI manual

All commands run from the **monorepo root**. Arguments after `--` are passed to the script.

### `npm run build-profile` — compile your CV into the skills cache

Run this once after setup, and again every time you update `profile/cv.md`.

```bash
# Build the skills cache from profile/cv.md
npm run build-profile
```

This reads `profile/cv.md`, extracts your stack, proof points, and experience entries, and writes `profile/skills-cache.json`. The pipeline loads the cache on every run — it never reads the raw CV directly.

```
✔ Skills cache written → profile/skills-cache.json
  Stack: 34 technologies
  Proof points: 12
  Archetypes: frontend, fullstack
```

---

### `npm run run-pipeline` — run the full pipeline on a JD

Paste the job description into a `.txt` file in `offers/`, then run:

```bash
# Basic run — interactive prompts for gate check, interview Q&A, ATS warning
npm run run-pipeline -- --jd offers/doctolib-senior-frontend.txt

# Skip the interview questions step (faster, saves ~$0.001)
npm run run-pipeline -- --jd offers/doctolib-senior-frontend.txt --skip-interview

# Provide custom generation instructions (tweak mode — prompts you for text)
npm run run-pipeline -- --jd offers/doctolib-senior-frontend.txt --tweak

# Dry run — extracts and scores but does not generate CV or write files
npm run run-pipeline -- --jd offers/doctolib-senior-frontend.txt --dry-run
```

**What happens:**

1. Extracts JD → `company`, `role`, `stack`, `requirements`, `seniority`, `remote`
2. Scores fit → 1–5 overall + A–F grade. If score < threshold, you're prompted to continue or abort.
3. Detects skill gaps + selects proof points
4. Generates CV JSON → renders `cv.html`
5. Generates `cover.html`
6. Runs ATS check → warns if score < 75
7. Writes all files to `outputs/[id]/`
8. Appends record to `tracker.json`

**Output example:**

```
✔ JD extracted        — Doctolib · Senior Frontend Engineer
✔ Fit scored          — 4.2 / 5  Grade A  → apply
✔ Gaps detected       — 2 gaps: Figma, Storybook
✔ Proof points        — 5 selected
✔ CV generated        — 3 sections, 8 bullets
✔ Cover generated     — 280 words
✔ ATS check           — 82 / 100
✔ Files written       — outputs/20260424-doctolib-frontend/
✔ Tracker updated     — 20260424-doctolib-frontend
```

---

### `npm run list` — list tracked applications

```bash
# List all applications (newest first)
npm run list

# Filter by status
npm run list -- --status applied
npm run list -- --status interviewing

# Filter by fit grade
npm run list -- --grade A
npm run list -- --grade B

# Combine filters
npm run list -- --status applied --grade A
```

**Output example:**

```
┌─────────────────────────────────────────┬──────────┬───────┬─────┬─────┬──────────┐
│ ID                                      │ Company  │ Grade │ Fit │ ATS │ Status   │
├─────────────────────────────────────────┼──────────┼───────┼─────┼─────┼──────────┤
│ 20260424-doctolib-frontend              │ Doctolib │ A     │ 4.2 │ 82  │ applied  │
│ 20260420-hivebrite-frontend             │ Hivebrite│ B     │ 3.6 │ 77  │ pending  │
└─────────────────────────────────────────┴──────────┴───────┴─────┴─────┴──────────┘
```

---

### `npm run update` — update an application record

```bash
# Mark as applied
npm run update -- 20260424-doctolib-frontend --status applied

# Add a human note
npm run update -- 20260424-doctolib-frontend --notes "Great first call, follow up Thursday"

# Set the date you sent the application
npm run update -- 20260424-doctolib-frontend --applied-at 2026-04-24
```

---

### `npm run search` — search across all applications

```bash
# By stack technology
npm run search -- --stack react
npm run search -- --stack typescript

# By company name (partial match)
npm run search -- --company doctolib

# Combine
npm run search -- --stack react --company doctolib
```

---

### `npm run latex` — generate LaTeX source files

Generates `cv.tex` and `cover.tex` from the stored `cv.json` for a given application.
Requires a prior pipeline run to have produced `cv.json`.

```bash
npm run latex -- 20260424-doctolib-frontend
```

Output:

```
✔ cv.tex written     → outputs/20260424-doctolib-frontend/cv.tex
✔ cover.tex written  → outputs/20260424-doctolib-frontend/cover.tex
```

---

### LaTeX → PDF (compile manually)

Compiling `.tex` to `.pdf` requires a working TeX Live installation.

**Install TeX Live (macOS):**

```bash
brew install basictex
sudo tlmgr update --self
sudo tlmgr install titlesec enumitem fontawesome5 xcolor geometry hyperref
eval "$(/usr/libexec/path_helper)"   # reload PATH so pdflatex is found
```

**Compile:**

```bash
cd outputs/20260424-doctolib-frontend

# Run twice — first pass builds structure, second resolves references
pdflatex cv.tex && pdflatex cv.tex

# Cover letter
pdflatex cover.tex
```

Output files: `cv.pdf` and `cover.pdf` in the same directory.

> Run `pdflatex` twice — this is normal LaTeX behavior. Single-pass output may have missing sections or wrong page numbers.

---

### `npm run pdf` — generate PDF via Puppeteer (HTML → PDF)

If you don't have TeX Live, use Puppeteer to render `cv.html` directly to PDF.
Requires Google Chrome at `/Applications/Google Chrome.app/`.

```bash
npm run pdf -- 20260424-doctolib-frontend
```

Output: `outputs/20260424-doctolib-frontend/cv.pdf`

This is faster to set up than LaTeX but the output quality is slightly lower for print use.

---

### `npm run doctor` — verify your setup

```bash
npm run doctor
```

Checks API key, `profile/cv.md`, `prefs.json`, `skills-cache.json`, tracker, prompts, and templates. Fix any `✗` before running the pipeline.

---

### `npm run clean` — remove generated artifacts

```bash
# Remove all generated output folders (keeps tracker.json intact)
npm run clean -- --artifacts
```

---

## REST API

```bash
npm run api        # dev mode with --watch
docker compose up  # via Docker
```

Base URL: `http://localhost:3001`

### Applications

| Method | Path | Description |
| ------ | ---- | ----------- |
| `GET` | `/api/applications` | List with `?status=&grade=&archetype=&company=&stack=` |
| `GET` | `/api/applications/:id` | Record + output file list |
| `PATCH` | `/api/applications/:id` | Update `status`, `humanNotes`, `tweakNotes`, `appliedAt` |
| `DELETE` | `/api/applications/:id` | Remove from tracker + delete output folder |
| `POST` | `/api/applications/run` | Run pipeline — `{ jdText, skipInterview?, tweakInstructions?, forceProceed? }` |
| `PUT` | `/api/applications/:id/cv` | Overwrite `cv.json` + re-render `cv.html` |
| `PUT` | `/api/applications/:id/cover` | Overwrite `cover.html` |
| `POST` | `/api/applications/:id/latex` | Generate `cv.tex` + `cover.tex` |
| `POST` | `/api/applications/:id/pdf` | Generate PDF via Puppeteer |
| `GET` | `/api/applications/:id/files/:name` | Read output file as text |
| `GET` | `/outputs/:id/:file` | Static file serving |

### Profile

| Method | Path | Description |
| ------ | ---- | ----------- |
| `GET` | `/api/profile` | Prefs + skills cache |
| `PATCH` | `/api/profile/prefs` | Update any field in `prefs.json` |
| `POST` | `/api/profile/build` | Rebuild `skills-cache.json` (runs `build-profile`) |

### Offers

| Method | Path | Description |
| ------ | ---- | ----------- |
| `GET` | `/api/offers` | List saved `.txt` files in `offers/` |
| `GET` | `/api/offers/:filename` | Read one offer as text |
| `POST` | `/api/offers` | Save JD text as `offers/:filename.txt` |
| `DELETE` | `/api/offers/:filename` | Delete an offer file |

### Other

| Method | Path | Description |
| ------ | ---- | ----------- |
| `GET` | `/api/health` | System checks (API key, profile files, prompts, templates) |

**409** — pipeline already running.
**422** — gate condition (DUPLICATE / GATE_FAILED / ATS_LOW) — re-submit with `forceProceed: true` to override.

---

## Outputs

```text
outputs/20260424-doctolib-frontend/
├── context.md    ← full generation context
├── cv.json       ← CVContent JSON — source of truth for all renders
├── cv.html       ← rendered CV (Handlebars template)
├── cover.html    ← cover letter
├── cv.tex        ← generated on demand (npm run latex / API)
├── cover.tex
├── cv.pdf        ← generated on demand (npm run pdf / API)
└── cover.pdf
```

---

## Docker

```bash
docker compose up
# API at http://localhost:3001
```

`outputs/`, `tracker.json`, and `offers/` are mounted from the host — your data persists across restarts.

---

## Token budget

Measured on a real run (2026-04-21, Doctolib senior frontend):

| Step | Model | ~Cost |
|------|-------|-------|
| JD extraction | Haiku | $0.0020 |
| Fit scoring | Haiku | $0.0030 |
| Interview questions | Haiku | $0.0007 |
| CV generation | Sonnet | $0.0412 |
| Cover letter | Sonnet | $0.0181 |
| ATS check | Haiku | $0.0036 |
| **Total** | | **~$0.069** |

100 applications ≈ $6.90. Sonnet (CV + cover) = ~87% of spend.

---

## Stack

**Backend / Core**
TypeScript · npm workspaces · Fastify · Anthropic SDK · Zod · Handlebars · Puppeteer · Inquirer · Chalk · Ora · Docker

**Dashboard**
React 18 · Vite · TanStack Router · TanStack Query · TanStack Table · TanStack Form · shadcn/ui · Tailwind CSS · date-fns · react-markdown

---

## Roadmap

- [x] Full pipeline (extract → score → CV → cover → ATS → track)
- [x] CLI commands
- [x] Fastify REST API
- [x] React dashboard (applications, offers inbox, profile view, CV/cover editor, export)
- [ ] Interview prep generator from `context.md` (`npm run prep [id]`)
- [ ] Rejection pattern analysis (`npm run analyse`)
- [ ] Follow-up trigger (`npm run followup`)
- [ ] Calibration loop — prompt version vs. interview rate correlation

---

## License

MIT
