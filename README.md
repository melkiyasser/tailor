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

- Node.js 20+
- An Anthropic API key (or Claude Pro plan)
- Puppeteer dependencies (for PDF generation only)

---

## Setup

```bash
# 1. Clone and install
git clone https://github.com/yacine/career-ops-fr
cd career-ops-fr
npm install

# 2. Add your API key
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# 3. Fill in your profile
# Edit profile/cv.md with your real experience
# Edit profile/prefs.json with your preferences

# 4. Build your profile cache
npm run build-profile
```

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

### `npm run pdf`

Renders HTML output to PDF. Run when you're ready to send.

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

## Outputs

Each application creates a folder `outputs/[id]/`:

```
outputs/20260419-doctolib-frontend/
├── context.md    # full application context — what was generated and why
├── cv.html       # tailored CV — review in browser, edit if needed
├── cover.html    # cover letter
├── cv.pdf        # generated on demand with: npm run pdf
└── cover.pdf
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

| Step | Model | ~Cost |
|---|---|---|
| JD extraction | Haiku | $0.0001 |
| Fit scoring | Haiku | $0.0002 |
| Gap detection | Haiku | $0.0001 |
| CV generation | Sonnet | $0.003 |
| Cover letter | Sonnet | $0.002 |
| ATS check | Haiku | $0.0002 |
| **Total** | | **~$0.007** |

100 applications ≈ $0.70 on API pricing.

---

## Stack

TypeScript · Anthropic SDK · Zod · Handlebars · Puppeteer · Inquirer · Chalk · Ora

---

## Roadmap

See [TODO.md](./TODO.md) for the full phased roadmap.

---

## License

MIT
