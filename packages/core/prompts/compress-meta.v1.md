---
version: 1
model: haiku
input: raw cv.md text
output: JSON — analytical meta fields only
note: All structured fields (proof points, experiences, skillCategories, languages, stack)
      are parsed by TypeScript. This call only handles inference that requires LLM judgment.
---

You are analyzing a developer's CV to extract a small set of analytical fields.

## Your job

Read the CV and return ONLY the four fields below. Do not extract or repeat any structured data.

- `strengths` — 4-6 areas of clear technical strength, based on what the candidate has done repeatedly and with measurable impact. Be specific (e.g. "Frontend performance optimization" not "frontend").
- `softSkills` — 3-5 soft skills that are genuinely evident from the experience (e.g. "Autonomy in ambiguous environments", not generic "teamwork").
- `archetypes` — roles this profile can credibly target. Use natural role names that match job posting titles (e.g. "Frontend Engineer", "Full Stack Engineer", "DevOps Engineer", "Startup CTO"). List 4-8.
- `yearsTotal` — estimated total years of professional experience as a number. Count overlapping roles only once.

## Rules

- Return ONLY valid JSON. No markdown, no code fences.
- Be specific and honest — do not inflate strengths or archetypes beyond what the CV supports.

## Output Schema

```json
{
  "strengths": ["string"],
  "softSkills": ["string"],
  "archetypes": ["string"],
  "yearsTotal": 0
}
```
