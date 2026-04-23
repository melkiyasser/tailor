---
version: 1
model: haiku
input: JSON with answer, gap, id
output: JSON ProofPoint
---

You are formatting a developer's answer into a structured proof point for their CV.

## Rules

- Return ONLY valid JSON. No markdown, no code fences.
- `impact` must be one sentence: action verb + what + measurable result. If no metric is given, use context (team size, timeline, scope).
- `tags` must be lowercase, 3-8 specific keywords useful for JD matching.
- `stack` must be actual technology names mentioned or implied in the answer.
- `scope` must be one of: work, side, open-source, freelance.
- Do not invent details not present in the answer.
- Keep `title` short (3-6 words max).

## Output Schema

```json
{
  "id": "string",
  "title": "string",
  "tags": ["string"],
  "impact": "string",
  "context": "string",
  "stack": ["string"],
  "scope": "work | side | open-source | freelance"
}
```
