# career-ops-fr

AI-powered job application system for the French tech market.

Built for personal use. Designed to be open-sourced later.

---

## What it does

You paste a job description. The system:

1. Extracts and structures the JD
2. Scores your fit across 5 dimensions (1-5 scale, A-F grade)
3. Asks targeted questions about missing experience
4. Selects your most relevant proof points
5. Generates a tailored ATS-optimized CV (Awesome-CV style)
6. Generates a non-generic cover letter
7. Simulates an ATS keyword check
8. Writes all outputs to a per-application folder
9. Logs everything to a tracker

You review. You decide. You apply.

---

## Design principles

- **HITL first** — AI generates, human decides. Nothing auto-sends.
- **Reframe freely, fabricate never** — real experience presented in the most relevant way
- **Token-efficient** — designed to run on Claude Pro ($20/mo), ~$0.007 per full run
- **Fail loudly** — no silent corruption, no partial writes

---

## Requirements

| Tool | Version | Purpose |
| --- | --- | --- |
| Node.js | 20+ | Runtime |
| npm | 9+ | Package manager |
| Anthropic API key | — | LLM calls (Haiku + Sonnet) |
| Google Chrome | any | PDF via Puppeteer (`npm run pdf`) |
| TeX Live or MiKTeX | 2023+ | PDF via LaTeX (`npm run latex`) |

---

## Setup

### 1. Install Node dependencies

```bash
git clone https://github.com/yacine/career-ops-fr
cd career-ops-fr
npm install
```

### 2. Add your API key

```bash
cp .env.example .env
# Edit .env — add your ANTHROPIC_API_KEY
```

### 3. Fill in your profile

```bash
# Copy the annotated template and fill in your real experience
cp profile/cv.example.md profile/cv.md

# Edit profile/prefs.json with your salary, remote, and role preferences
```

See [`profile/cv.example.md`](profile/cv.example.md) for a full field guide — what each section means, how proof points work, and how the LLM uses the data.

### 4. Build your profile cache

```bash
npm run build-profile
```

Run once at setup. Run again after significant CV updates.

---

## PDF generation — two paths

### Path A: HTML → PDF via Puppeteer (default)

Uses Chrome headless. No extra install needed beyond `npm install`.

```bash
npm run pdf -- 20260419-doctolib-frontend        # both CV + cover
npm run pdf -- 20260419-doctolib-frontend --cv    # CV only
npm run pdf -- 20260419-doctolib-frontend --cover # cover only
```

Requires Google Chrome at `/Applications/Google Chrome.app/` (macOS default).

### Path B: LaTeX → PDF via pdflatex

Produces a cleaner, print-optimized PDF with the LinkedIn blue colour system.

#### Install TeX Live (macOS)

```bash
# Option 1 — lightweight (~300 MB, recommended):
brew install basictex
sudo tlmgr update --self
sudo tlmgr install titlesec enumitem

# Option 2 — full TeX Live (~4 GB):
brew install --cask mactex-no-gui
```

After install, reload your shell:

```bash
eval "$(/usr/libexec/path_helper)"
```

#### Generate and compile

```bash
# Step 1 — generate cv.tex from cv.json
npm run latex -- 20260419-doctolib-frontend

# Step 2 — compile to PDF (run twice for correct bookmarks)
cd outputs/20260419-doctolib-frontend
pdflatex cv.tex && pdflatex cv.tex
```

> `cv.json` is written automatically by `npm run run-pipeline`. If it's missing,
> re-run the pipeline for that application.

---

## Commands

### `npm run build-profile`

Runs a gap interview then compresses `profile/cv.md` into `profile/skills-cache.json`.

Run once at setup. Run again after significant CV updates.

```bash
npm run build-profile
npm run build-profile -- --no-interview   # skip interview, just compress
```

---

### `npm run run-pipeline`

Main pipeline. Evaluates a JD and generates all outputs.

```bash
# 1. Save the job description as a .txt file
cp "paste JD here" offers/company-role.txt

# 2. Run
npm run run-pipeline -- --jd offers/company-role.txt

# With tweak instructions
npm run run-pipeline -- --jd offers/company-role.txt --tweak

# Dry run — extract + score only, no generation, no tokens spent on Sonnet
npm run run-pipeline -- --jd offers/company-role.txt --dry-run
```

---

### `npm run latex`

Generates `cv.tex` (and `cover.tex` if available) from the saved `cv.json`. Requires TeX Live — see PDF generation section below.

```bash
npm run latex -- 20260419-doctolib-frontend
npm run latex -- 20260419-doctolib-frontend --en   # force English
npm run latex -- 20260419-doctolib-frontend --fr   # force French
```

---

### `npm run pdf`

Renders HTML output to PDF via Chrome headless. Run when you're ready to send.

```bash
npm run pdf -- 20260419-doctolib-frontend        # both CV and cover
npm run pdf -- 20260419-doctolib-frontend --cv    # CV only
npm run pdf -- 20260419-doctolib-frontend --cover # cover only
```

---

### `npm run list`

Prints all applications from tracker.json.

```bash
npm run list
npm run list -- --status applied
npm run list -- --grade A
npm run list -- --archetype frontend
```

---

### `npm run update`

Updates application status or notes.

```bash
npm run update -- 20260419-doctolib-frontend --status applied
npm run update -- 20260419-doctolib-frontend --status interviewing
npm run update -- 20260419-doctolib-frontend --notes "Great first call"
```

---

### `npm run search`

Filters applications.

```bash
npm run search -- --stack react
npm run search -- --company doctolib
npm run search -- --status applied --grade A
```

---

### `npm run clean`

Removes LaTeX compile artifacts, stale lock files, and skills cache. Optionally resets everything for a fresh start.

```bash
npm run clean                   # interactive mode selector
npm run clean -- --artifacts    # safe: remove .aux/.log/.out, lock files, skills cache
npm run clean -- --full         # destructive: also clears outputs/ and resets tracker.json
```

---

## Outputs

Each application creates a folder `outputs/[id]/`:

```
outputs/20260419-doctolib-frontend/
├── context.md    # full application context — what was generated and why
├── cv.json       # raw CVContent JSON — source for LaTeX rendering
├── cv.html       # tailored CV — review in browser, edit if needed
├── cover.html    # cover letter
├── cv.tex        # generated on demand with: npm run latex
├── cover.tex
├── cv.pdf        # generated on demand with: npm run pdf  (HTML path)
└── cover.pdf     #                       or: pdflatex cv.tex  (LaTeX path)
```

---

## Profile structure

### `profile/cv.md`

Your master CV — the single source of truth. Never edit generated outputs. Edit here.

Key sections:
- **Contact** — name, title, email, location, LinkedIn, GitHub
- **Proof Points** — tagged stories from your career, each with impact + context + stack
- **Experience** — full chronological experience with bullets
- **Skills** — complete, unfiltered tech list (LLM reorders per JD)
- **Education**, **Certifications**, **Projects** (optional)

### `profile/prefs.json`

Your search preferences: target roles, salary range, remote policy, locations.

---

## Token budget

Measured on a real run (2026-04-21, Doctolib senior frontend):

| Step | Model | ~Cost |
| --- | --- | --- |
| JD extraction | Haiku | $0.0020 |
| Fit scoring | Haiku | $0.0030 |
| Interview questions | Haiku | $0.0007 |
| CV generation | Sonnet | $0.0412 |
| Cover letter | Sonnet | $0.0181 |
| ATS check | Haiku | $0.0036 |
| **Total** | | **~$0.069** |

100 applications ≈ $6.90 on API pricing.

Cost is dominated by Sonnet (CV + cover = ~87% of spend). The pipeline prints a live breakdown after every run.

---

## Stack

TypeScript · Anthropic SDK · Zod · Handlebars · Puppeteer · Inquirer · Chalk · Ora · pdflatex

---

## Roadmap

See [TODO.md](./TODO.md) for the full phased roadmap.

---

## License

MIT
