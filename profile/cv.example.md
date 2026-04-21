# Master CV — YOUR NAME

<!-- ─────────────────────────────────────────────────────────────────
  SOURCE OF TRUTH — never edit generated outputs, edit here.
  After any significant update: npm run build-profile

  HOW TO USE THIS FILE
  ────────────────────
  1. Copy this file to profile/cv.md
  2. Replace every placeholder with your real information
  3. Delete this comment block
  4. Run: npm run build-profile
  5. Run: npm run doctor  (checks everything is wired up)

  WHAT THIS FILE IS
  ─────────────────
  This is NOT a formatted CV. It is a structured data source the LLM
  reads to generate tailored CVs per job application. Think of it as
  your career database — complete, tagged, and slightly over-detailed.
  The LLM selects and reframes the most relevant parts per JD.

  The more specific and quantified your proof points, the better the
  output. Vague entries ("worked on various features") produce generic
  CVs. Concrete entries ("reduced bundle size from 800kb to 320kb")
  produce targeted, ATS-optimized output.
──────────────────────────────────────────────────────────────── -->

## Contact

<!-- All fields below are used to populate the CV header.
     linkedin and github: include full URL or just the handle (e.g. github.com/yourname).
     phone: optional but recommended for French market applications.
     website: optional — include only if it adds value (portfolio, blog). -->

name: Your Full Name
title: Your Current Role Title
email: your@email.com
phone: +33 6 XX XX XX XX
location: City, Country
linkedin: linkedin.com/in/yourhandle
github: github.com/yourhandle
website: yourportfolio.com

---

## Summary

<!-- 3-4 sentences. Factual, no buzzwords. This is adapted per application
     so write it as a neutral base — the LLM rewrites it with JD keywords.

     Include:
     - Your current role and company
     - Your core specialization (tech stack + domain)
     - One standout proof point (quantified)
     - A differentiator (side project, breadth, depth)

     Avoid: "passionate", "motivated", "dynamic", "rigorous", "team player".
     The LLM is explicitly banned from using these words. -->

Software engineer specializing in [your stack] with X years of experience building [what you build].
Currently [role] at [Company], responsible for [main ownership area].
[One standout achievement with a number].
[Differentiator — side project, open source, writing, breadth].

---

## Proof Points

<!-- Proof points are the CORE of this file. They are structured career stories
     used to populate CV bullet points and score fit against job descriptions.

     FIELD GUIDE
     ───────────
     tags:    Comma-separated keywords (lowercase, hyphenated). Used for JD matching.
              Be specific: prefer "react-query" over "state-management", "github-actions"
              over "ci/cd". Include both the tech AND the domain concept.

     scope:   One of: work | side | open-source | freelance
              Used to filter entries by context (e.g. a startup JD values "side" more).

     impact:  ONE sentence. Must include a metric or scale indicator.
              Start with a verb: Built, Reduced, Migrated, Designed, Led, Shipped.
              Bad:  "Worked on the CI/CD pipeline."
              Good: "Migrated CI/CD from Jenkins to GitHub Actions, reducing build time
                     from 12 min to 3 min across 4 environments."

     context: 1-2 sentences explaining WHY and at what scale. Team size, company stage,
              your ownership level. The LLM uses this to frame the bullet correctly.
              "Solo freelance project" reads differently from "cross-team initiative".

     stack:   Technologies actually used in this proof point (not your full skillset).
              Comma-separated. Exact names matter for ATS matching.

     NAMING
     ──────
     Use [PP001], [PP002] etc. in sequence. The number is an ID used in context.md
     to track which proof points were selected per application.

     AIM FOR 8-20 PROOF POINTS
     ──────────────────────────
     More is better — the LLM selects the most relevant ones per JD.
     Group by theme: infra, frontend architecture, performance, testing, leadership. -->

### [PP001] Short descriptive title of the achievement

tags: tag1, tag2, tag3, relevant-tech, domain-concept
scope: work
impact: [Verb] [what you did] [quantified result — time, %, users, €, scale].
context: [Where: company/project, team size, your role/ownership level]. [Why it mattered].
stack: Tech1, Tech2, Tech3

### [PP002] Another achievement

tags: tag1, tag2, tag3
scope: work
impact: [Verb] [what you did] [quantified result].
context: [Context and ownership].
stack: Tech1, Tech2

### [PP003] Side project or open source contribution

tags: tag1, tag2, tag3
scope: side
impact: [What you shipped and who uses it / what impact it had].
context: [Built solo / with a team. Time invested. Current state].
stack: Tech1, Tech2, Tech3

<!-- Add more proof points here. Suggested themes:
     - Performance improvements (bundle size, latency, CI time)
     - Architecture decisions (migrations, design systems, monorepos)
     - Testing strategy (coverage, TDD, test pyramid)
     - Team/process impact (velocity, onboarding, standards)
     - Leadership (tech lead, mentoring, cross-team coordination)
     - Side projects / open source / writing -->

---

## Experience

<!-- Work history with tagged bullet pools. The LLM selects and reorders bullets
     per application — you don't need to curate these per JD.

     FIELD GUIDE
     ───────────
     role:          Your job title. Used as-is if no role_variants defined.

     role_variants: Optional. Map of archetype → adapted title.
                    Archetypes: frontend | backend | fullstack | devops | mobile
                    Use when your title could legitimately vary (e.g. "Fullstack Engineer"
                    vs "Frontend Engineer" for the same role).
                    Format:  role_variants: { frontend: "Frontend Engineer", fullstack: "Fullstack Engineer" }

     location:      City or "Remote" or "City (Remote)"

     period:        "MMM. YYYY – MMM. YYYY" or "MMM. YYYY – Present"

     tags:          Role-level tags for filtering (archetype keywords).

     bullets:       Write 6-8 bullets per role. The LLM picks the 4 most JD-relevant.
                    Each bullet should:
                    - Start with an action verb
                    - Contain ONE quantifier (number, %, users, time)
                    - Describe what you did AND the result

                    Archetype tags on bullets (optional but powerful):
                    - [frontend] — only shown for frontend archetypes
                    - [backend] — only shown for backend archetypes
                    - [fullstack] — shown for both
                    - No tag — shown for all archetypes

                    Format:  [archetype] Bullet text here.

     MAX 4 BULLETS PER ROLE IN OUTPUT — write more here, LLM selects best. -->

### Company Name

role: Your Role Title
role_variants: { frontend: "Frontend Engineer", fullstack: "Fullstack Engineer" }
location: City, Country (Remote)
period: Jan. 2024 – Present
tags: frontend, react, typescript, ci/cd

bullets:
- [frontend] Built X resulting in Y improvement (metric here).
- Migrated [system A] to [system B], reducing [thing] from X to Y across N environments.
- [fullstack] Designed [architecture/system] enabling [business outcome] with estimated [€/user/scale] impact.
- Maintained [system] (N+ components/packages) in [monorepo/platform], establishing [standard] adopted by [scope].
- Identified and resolved [problem] via [technique], improving [metric] by [amount].
- Established [process/standard] adopted across [scope] — [concrete outcome].

### Previous Company

role: Your Role Title
location: City, Country
period: Jun. 2022 – Dec. 2023
tags: frontend, vue, typescript

bullets:
- Built [what] for [client/product] ([scale: N users, N regions]), [impact].
- Developed [what] increasing [metric] by N%.
- [Established/Introduced] [standard/process] — [outcome].

### Earlier Company or Freelance

role: Frontend Developer (Freelance, Remote)
location: Country (Remote)
period: Mar. 2021 – May. 2022
tags: frontend, react, freelance

bullets:
- Developed [what] with [technique], achieving [metric] test coverage.
- Wrote [test type] tests with [tools] using [approach] across [scope].
- Documented [components/APIs] in [tool] to [purpose].
- Participated in [process] — collaborated with [stakeholders] on [outcome].

---

## Skills

<!-- One line per category. The LLM reorders categories AND skills within each
     category to put JD-relevant items first. Write your full skillset here —
     don't pre-filter. The LLM will surface what's relevant per application.

     Category names become the left column in the CV. Keep them short (1-2 words).
     Skills: exact technology names, comma-separated. ATS systems match exact strings. -->

Frontend: React, TypeScript, Next.js, JavaScript, Tailwind CSS, Styled Components, React Query, Redux, Zustand, HTML5, CSS3
Testing: Jest, React Testing Library, Cypress, Playwright, Storybook, MSW
CI/CD & Tooling: GitHub Actions, Docker, Kubernetes, Nx, Lerna, Pnpm, Git
Backend & Other: Node.js, Express, PostgreSQL, Redis, REST APIs, GraphQL
Mobile: React Native (iOS + Android)

---

## Education

<!-- Optional but include if: less than 7 years experience, JD mentions degrees,
     or your degree is from a well-known institution in the target market.

     bullets: optional — use for thesis, notable projects, or awards. -->

### Your Degree Name

institution: University Name
location: City, Country
period: 2019 – 2021
bullets:
- Notable thesis, project, or achievement (optional).

---

## Projects

<!-- Optional. Include side projects, open source, or freelance work that
     demonstrates skills not covered in your work experience.

     Most valuable when: JD rewards side work, you're changing domain,
     or your work experience is thin in a key area.

     scope: side | open-source | freelance
     tags: used for JD relevance matching -->

### Project Name — Short Tagline

tags: react, typescript, ai, full-stack
scope: side
role: Founder & Developer
period: 2024
bullets:
- Built [what] using [stack], [quantified outcome or scale].
- [Key technical decision or challenge you solved].
url: github.com/yourhandle/project or yourproject.com

---

## Writing

<!-- Optional. Talks, articles, conference presentations.
     Include if you have public technical writing or speaking experience.
     Strong signal for senior/lead roles. -->

### Article or Talk Title

role: Author / Speaker / Co-presenter
event: Publication name, Conference, or Meetup
location: Online or City
date: Month YYYY
bullets:
- Brief description of the topic and reach (e.g. "X views", "N attendees").

---

## Languages

<!-- Format: Language: Level
     Levels: Native | Fluent | Professional | Conversational | Basic
     Used by the LLM when selecting CV language (fr/en). -->

French: Native
English: Fluent
Arabic: Native

---

## Notes for LLM

<!-- Free text. The LLM reads this section during CV generation.
     Use it to:
     - Flag things to always/never include
     - Provide context about career transitions
     - Set tone preferences (startup vs enterprise)
     - Note gaps or sensitivities

     Examples: -->

- Prefer "Senior" in title only when JD explicitly asks for it.
- For startup/scaleup JDs, lead with impact and autonomy proof points.
- For enterprise JDs, lead with scale, standards, and cross-team collaboration.
- Do not mention freelance work if JD explicitly requires CDI history only.
- [Add any other guidance specific to your situation]
