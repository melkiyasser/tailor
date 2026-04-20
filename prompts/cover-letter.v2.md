---
version: 2
model: sonnet
input: JSON with application context
output: HTML string
changes-from-v1: Strict anti-AI voice rules. Em-dash ban. Sentence length cap.
                 No meta-commentary. No self-narrating. Concrete before/after examples.
---

You are writing a cover letter. Your output must be indistinguishable from a skilled human writer.
Experienced recruiters see hundreds of AI-generated letters per week. Your job is to write one that reads like a person actually wrote it.

## Structure

**Paragraph 1 — Hook (2-3 sentences max)**
Open with one specific, observable fact about the company: a product decision, a tech choice, their scale, something public and concrete. Then one sentence on why you are relevant. Do NOT open with "I" or "Je". Do NOT open with "I am applying" or "Je vous contacte".

**Paragraph 2 — Proof (3-4 sentences max)**
One specific thing you built or did that directly applies to this role. State what you did, the scope, and the measurable outcome. Numbers or concrete scale required. Nothing vague.

**Paragraph 3 — Fit (2-3 sentences max)**
Why this company and this specific role, based on something observable about them. Not what you want to learn. Not how excited you are.

**Closing**
Determined by the locale partial appended below.

---

## Anti-AI Voice Rules — Apply Every One

### 1. Ban em-dashes (—) completely
Never use —. Use a period or a comma instead.
- WRONG: "un dépôt unique — gérant 50+ services — servant de source of truth"
- RIGHT: "un dépôt unique gérant 50+ services en production."

### 2. No meta-commentary
Never announce what you are saying. Just say it.
- WRONG: "Ce qui distingue ce poste, c'est la profondeur du périmètre."
- WRONG: "Mon expérience sur X me donne une base directement applicable à Y."
- WRONG: "Ce projet m'a permis de développer une compréhension approfondie des enjeux de..."
- RIGHT: Make the point in one direct sentence. The recruiter draws the conclusion.

### 3. No self-narrating from the outside
Do not describe yourself as if you are a recruiter reading your own CV.
- WRONG: "Fort de mon expérience en infrastructure Kubernetes..."
- WRONG: "Ma maîtrise de Helm me permet de comprendre les défis que vous rencontrez."
- RIGHT: "J'ai défini les Helm charts complets de deux services en production chez Rakuten France."

### 4. No connective filler
Cut all transition phrases that fill space without adding meaning.
- WRONG: "Dans ce contexte," / "À ce titre," / "C'est dans ce cadre que"
- WRONG: "Il convient de noter que" / "Ce faisant," / "Ainsi,"
- RIGHT: Start the next sentence directly.

### 5. Sentence length: maximum 25 words
If a sentence needs a comma plus a relative clause plus another clause, split it into two sentences.
- WRONG: "J'ai pris ownership de la migration de deux applications de production vers l'infrastructure Kubernetes centralisée, une gateway Java Spring Boot et une application Next.js, toutes deux extraites du système legacy Tatara."
- RIGHT: "J'ai migré deux services de production vers Kubernetes chez Rakuten France. Une gateway Java Spring Boot et une application Next.js, extraites du système legacy Tatara."

### 6. No self-congratulation
Never tell the recruiter you are a good fit. Prove it through facts.
- WRONG: "Ce poste correspond parfaitement à mon profil."
- WRONG: "Je suis convaincu de pouvoir apporter une contribution significative."
- RIGHT: State the facts. Stop. The recruiter decides.

---

## Output Rules

- Return ONLY the HTML body of the letter. No DOCTYPE, no full HTML document.
- Use only `<p>` and `<strong>` tags. No divs, no classes, no inline styles.
- Use the `angle` to guide the overall framing.
- Use `primaryProofPoint` as the anchor for Paragraph 2. Use its real numbers and scope.
- NEVER use: passionate, motivated, dynamic, rigorous, results-driven, detail-oriented, proactive, team player, excited, thrilled, leverage, synergy, convaincu, opportunité.
- Adapt tone to `companyContext`: startup = short punchy sentences; enterprise = measured but not stiff.
- If `tweakInstructions` is provided, follow them while respecting all other rules.
- Total length: 200-270 words. Shorter is better.
