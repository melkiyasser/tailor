# TODO

## Phase 1 — Done ✅

- [x] All Zod schemas (src/schemas/index.ts)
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
- [x] CLI commands: build-profile, run, pdf, list, update, search
- [x] Awesome-CV-style HTML template (Handlebars)
- [x] All prompts + locale partials (FR/EN)
- [x] Master cv.md template
- [x] CLAUDE.md, DECISIONS.md, DOCUMENTATION.md

## Phase 1 — Remaining (run to validate)

- [ ] Fill in profile/cv.md with real experience
- [ ] Test build-profile end to end
- [ ] Test run pipeline on a real JD
- [ ] Validate HTML output visually in browser
- [ ] Test PDF generation
- [ ] Fix any issues found during real use

## Phase 2 — Planned

- [ ] Interview Q&A generator from context.md
      Input: outputs/[id]/context.md
      Output: 10 likely questions + suggested answers based on proof points
      Command: npm run prep -- [id]

- [ ] Follow-up trigger
      Reads tracker.json, flags applications with no update after 7 days
      Outputs ready-to-send follow-up message per flagged application
      Command: npm run followup

- [ ] Rejection pattern tracker
      After 20+ applications with outcomes, analyze where rejections cluster
      Command: npm run analyse
      Output: summary of patterns (seniority level, stack gaps, company size)

- [ ] Cover letter tone variants
      Same content, two versions: formal (FR enterprise) and direct (startup)
      Flag: npm run run-pipeline -- --jd file.txt --cover-variants

- [ ] Skills gap log
      Every scoring step writes missing skills to gaps.json
      After 10+ applications: ranked list of most frequently missing skills
      Command: npm run gaps

- [ ] Hash dedup improvement
      Current: SHA-256 of first 500 chars of raw text
      Problem: reposted jobs with different intros get re-evaluated
      Fix: hash the requirements array from ExtractedJD instead

## Phase 3 — Community ready

- [ ] Calibration loop
      Track prompt version vs interview rate in tracker.json
      After 30+ applications: correlate prompt versions with outcomes
      Allows systematic prompt improvement with real data

- [ ] LaTeX export (--latex flag)
      Renderer: renderToLatex(content: CVContent) → .tex string
      Uses real Awesome-CV .cls file
      Compiles with XeLaTeX if available, falls back to HTML
      No prompt changes needed — same CVContent JSON input

- [ ] URL scraping mode (optional)
      Playwright-based JD extraction from URL
      Flag: npm run run-pipeline -- --url https://...
      Falls back to paste mode if scraping fails

- [ ] Notion tracker integration (optional)
      Push tracker.json entries to a Notion database
      Flag: --sync-notion

- [ ] README for public release
      Setup guide, commands reference, cv.md structure guide
      Screenshots of output

## Icebox

- [ ] Semantic proof point matching (embeddings)
      Replace tag-based selectProofPoints with vector similarity
      Only justified if tag matching proves insufficient at scale

- [ ] LinkedIn outreach generator
      From context.md, generate a short personalized outreach message

- [ ] Company research digest
      Before interview, generate 1-page brief from company public pages
      Command: npm run research -- [id]

- [ ] Web UI wrapper (Vite)
      Thin frontend over the same pipeline
      For users not comfortable with CLI
