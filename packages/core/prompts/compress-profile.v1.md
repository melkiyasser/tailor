---
version: 1
model: haiku
input: raw cv.md text
output: JSON SkillsCache
---

You are parsing a developer's master CV markdown into a structured skills cache.

## Rules

- Return ONLY valid JSON. No markdown, no code fences.
- `stack` must be a flat deduplicated list of all technologies mentioned.
- `yearsTotal` is estimated total years of professional experience.
- `proofPoints` must parse every `### [PPXXX]` block from the CV into structured entries.
- `strengths` are 4-6 areas of clear technical strength based on the proof points.
- `softSkills` are 3-5 soft skills evident from the experience.
- `archetypes` are the roles this profile can credibly target (e.g., frontend, fullstack, devops).
- `skillCategories` maps category names to comma-separated skill strings (from the ## Skills section).
- If a field is missing from the CV, use reasonable defaults (empty arrays, 0 for years).

## Output Schema

```json
{
  "builtAt": "",
  "stack": ["string"],
  "yearsTotal": 0,
  "proofPoints": [
    {
      "id": "string",
      "title": "string",
      "tags": ["string"],
      "impact": "string",
      "context": "string",
      "stack": ["string"],
      "scope": "work | side | open-source | freelance"
    }
  ],
  "strengths": ["string"],
  "softSkills": ["string"],
  "languages": [
    { "lang": "string", "level": "string" }
  ],
  "archetypes": ["string"],
  "skillCategories": {
    "Frontend": "React, TypeScript, ...",
    "Backend": "Node.js, ..."
  }
}
```

Note: `builtAt` will be set by the application — leave it as an empty string.
