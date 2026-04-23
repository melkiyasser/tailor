# tailor

AI-powered job application system for the French tech market.

Built for personal use. Designed to be open-sourced later.

---

## What it does

You paste a job description. The system:

1. Extracts and structures the JD
2. Scores your fit across 5 dimensions (1-5 scale, A-F grade)
3. Detects gaps in your profile vs the JD
4. Selects your most relevant proof points
5. Generates a tailored ATS-optimized CV (Awesome-CV style)
6. Generates a non-generic cover letter
7. Simulates an ATS keyword check
8. Writes all outputs to a per-application folder
9. Logs everything to a tracker

You review. You decide. You apply.

Available as a **CLI** (interactive terminal) and a **REST API** (for the Next.js dashboard).

---

## Design principles

- **HITL first** — AI generates, human decides. Nothing auto-sends.
- **Reframe freely, fabricate never** — real experience presented in the most relevant way
- **Token-efficient** — ~$0.069 per full pipeline run (Claude Haiku + Sonnet)
- **Fail loudly** — no silent corruption, no partial writes, hard stop on stale cache

---

## Architecture

```
tailor/                       ← monorepo root (npm workspaces)
├── packages/core/            ← @tailor/core — all business logic
│   ├── src/                  ← schemas, LLM calls, pipeline, tracker, output
│   ├── prompts/              ← versioned LLM prompt .md files
│   └── templates/            ← Handlebars templates (HTML + LaTeX)
├── apps/cli/                 ← interactive terminal commands
├── apps/api/                 ← Fastify REST API (port 3001)
├── profile/                  ← your CV, prefs, skills cache (user data)
├── offers/                   ← raw JD .txt files (input)
├── outputs/[id]/             ← generated files per application
└── tracker.json              ← append-only application log
```

Core logic lives once in `packages/core`. Both the CLI and the API consume it.
See [CLAUDE.md](./CLAUDE.md) for the full architecture reference.

---

## Requirements

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 20+ | Runtime |
| npm | 9+ | Package manager |
| Anthropic API key | — | LLM calls (Haiku + Sonnet) |
| Google Chrome | any | PDF via Puppeteer (`npm run pdf`) |
| TeX Live or MiKTeX | 2023+ | PDF via LaTeX (`npm run latex`) |

---

## Setup

### 1. Install dependencies

```bash
git clone https://github.com/yacine/tailor
cd tailor
npm install
```

### 2. Add your API key

```bash
cp .env.example .env
# Edit .env — add ANTHROPIC_API_KEY
```

### 3. Fill in your profile

```bash
cp profile/cv.example.md profile/cv.md
# Edit profile/cv.md with your real experience

# Edit profile/prefs.json with your salary, remote, and role preferences
```

### 4. Build your profile cache

```bash
npm run build-profile
```

Run once at setup. Run again after any significant CV update.

### 5. Verify setup

```bash
npm run doctor
```

---

## CLI usage

### Run the pipeline

```bash
# Save the job description as a .txt file
cp "paste JD here" offers/company-role.txt

# Run
npm run run-pipeline -- --jd offers/company-role.txt

# With custom instructions
npm run run-pipeline -- --jd offers/company-role.txt --tweak

# Dry run — extract + score only, no Sonnet tokens spent
npm run run-pipeline -- --jd offers/company-role.txt --dry-run
```

### Other commands

```bash
npm run list                                          # all applications
npm run list -- --status applied --grade A            # with filters
npm run update -- 20260419-doctolib-frontend --status applied
npm run update -- 20260419-doctolib-frontend --notes "Great first call"
npm run search -- --stack react --company doctolib
npm run pdf -- 20260419-doctolib-frontend             # generate PDF
npm run latex -- 20260419-doctolib-frontend           # generate LaTeX
npm run clean -- --artifacts                          # remove build artifacts
npm run doctor                                        # validate setup
```

---

## REST API

Start the API server:

```bash
npm run api                   # dev mode with --watch
# or
docker compose up             # via Docker
```

API runs on `http://localhost:3001`.

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | System checks (API key, profile, prompts) |
| `GET` | `/api/profile` | Prefs + skills cache |
| `GET` | `/api/applications` | List with `?status=&grade=&archetype=&company=&stack=` |
| `GET` | `/api/applications/:id` | Single record + output file list |
| `PATCH` | `/api/applications/:id` | Update status, notes, appliedAt |
| `POST` | `/api/applications/run` | Run pipeline — `{ jdText, skipInterview?, tweakInstructions?, forceProceed? }` |
| `GET` | `/api/applications/:id/files/:name` | Serve output file (cv.html, cover.html, context.md) |
| `GET` | `/outputs/:id/:file` | Static file serving |

**409** — pipeline already running.
**422** — gate condition hit (DUPLICATE / GATE_FAILED / ATS_LOW) — include `forceProceed: true` to override.

---

## Outputs

Each application creates `outputs/[id]/`:

```
outputs/20260419-doctolib-frontend/
├── context.md    ← full application context — what was generated and why
├── cv.json       ← raw CVContent JSON — source for LaTeX rendering
├── cv.html       ← tailored CV — review in browser, edit if needed
├── cover.html    ← cover letter
├── cv.tex        ← generated on demand: npm run latex
├── cover.tex
├── cv.pdf        ← generated on demand: npm run pdf
└── cover.pdf
```

---

## PDF generation

### Path A — HTML → PDF via Puppeteer

```bash
npm run pdf -- 20260419-doctolib-frontend
npm run pdf -- 20260419-doctolib-frontend --cv
npm run pdf -- 20260419-doctolib-frontend --cover
```

Requires Google Chrome at `/Applications/Google Chrome.app/` (macOS default).

### Path B — LaTeX → PDF

```bash
# Install TeX Live (macOS)
brew install basictex
sudo tlmgr update --self && sudo tlmgr install titlesec enumitem
eval "$(/usr/libexec/path_helper)"

# Generate and compile
npm run latex -- 20260419-doctolib-frontend
cd outputs/20260419-doctolib-frontend
pdflatex cv.tex && pdflatex cv.tex
```

---

## Docker

```bash
# Create .env with ANTHROPIC_API_KEY
docker compose up
# API available at http://localhost:3001
```

Data volumes (`outputs/`, `tracker.json`, `offers/`) are mounted from the host
so your application history persists across container restarts.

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

100 applications ≈ $6.90. Cost is dominated by Sonnet (CV + cover = ~87% of spend).

---

## Stack

TypeScript · npm workspaces · Fastify · Anthropic SDK · Zod · Handlebars · Puppeteer · Inquirer · Chalk · Ora · Docker

---

## Roadmap

See [TODO.md](./TODO.md) for the full phased roadmap.
Next: [DASHBOARD.md](./DASHBOARD.md) — Next.js dashboard spec.

---

## License

MIT
