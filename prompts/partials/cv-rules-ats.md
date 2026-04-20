# ATS Formatting Rules

These rules ensure the CV parses correctly through Applicant Tracking Systems.

## Structure Rules

- Single column layout only — no multi-column structures
- Section headers must be plain text labels
- All content must be actual text (no text in images)
- Use standard section names: Summary, Work Experience, Skills, Education, Certifications, Projects

## Content Rules

- The role title in `contact.title` must match or closely mirror the job title in the JD
- Keywords from `keywordsToInject` must appear in: the summary, the first bullet of the most recent role, and the skills section
- Every bullet must start with an action verb (Built, Led, Designed, Migrated, Reduced, Implemented...)
- Every bullet must contain at least one quantifier: a number, percentage, team size, user count, or time period
- Never write "Responsible for" or "In charge of" or "Helped with"
- Skills must be listed as exact technology names — not descriptions

## Keyword Injection Priority

1. `contact.title` — must contain the primary JD role keyword
2. Summary — must contain at least 3 of the top keywords
3. First bullet of most recent role — must contain the primary tech keyword
4. Skills section — JD stack items must appear here verbatim
