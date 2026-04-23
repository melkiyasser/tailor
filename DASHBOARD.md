# tailor-dashboard — AI Session Briefing

> Feed this file at the start of the dashboard development session.
> Also feed `CLAUDE.md` from the tailor monorepo for full backend context.

---

## What We Are Building

A local SPA dashboard that consumes the `tailor` REST API.
It replaces the CLI as the primary interface for day-to-day job search work.

The CLI still exists and still works — the dashboard is an additional consumer
of the same API, not a replacement for the backend.

---

## TanStack Stack — Why and Which Packages

This project uses the full TanStack ecosystem. Here is what each package does
and why it was chosen over alternatives.

| Package | Role | Why |
|---|---|---|
| `@tanstack/react-start` | Framework (Vite + SSR-capable, used as SPA) | Bundles TanStack Router + Vite. Type-safe from route to component. |
| `@tanstack/react-router` | Client-side routing | Fully type-safe routes, params, search params. No `useParams` casting. |
| `@tanstack/react-query` | Server state (data fetching, caching, mutations) | Handles loading/error/stale states. Invalidates list after pipeline run. |
| `@tanstack/react-table` | Applications table | Headless, type-safe columns. Handles filtering, sorting, column visibility. |
| `@tanstack/react-form` | New Application form | One form in the whole app — fits the ecosystem, Zod validation built in. |

**No Redux, no Zustand.** TanStack Query is the server state layer.
`useState` for local UI state. That is all.

---

## Backend: tailor API

**Base URL (local):** `http://localhost:3001`

Start it with `npm run api` or `docker compose up` from the tailor monorepo root.

### Full API Contract

#### `GET /api/health`

```json
{
  "ok": true,
  "checks": {
    "apiKey": true,
    "cvMd": true,
    "prefsJson": true,
    "skillsCache": true,
    "tracker": true,
    "prompts": true,
    "templates": true
  }
}
```

#### `GET /api/profile`

```json
{
  "prefs": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "location": "string",
    "linkedin": "string",
    "github": "string",
    "website": "string",
    "targetRoles": ["string"],
    "salaryMin": 0,
    "salaryMax": 0,
    "locations": ["string"],
    "remotePolicy": "full | hybrid | onsite | any",
    "workLanguages": ["fr | en"],
    "noticePeriod": "string",
    "excludeCompanies": ["string"],
    "seniorityTarget": ["string"],
    "archetypes": ["string"]
  },
  "cache": {
    "builtAt": "ISO date",
    "stack": ["string"],
    "yearsTotal": 0,
    "proofPoints": [],
    "experiences": [],
    "strengths": ["string"],
    "softSkills": ["string"],
    "languages": [{ "lang": "string", "level": "string" }],
    "archetypes": ["string"],
    "skillCategories": {}
  }
}
```

#### `GET /api/applications`

Query params: `status`, `archetype`, `grade`, `company`, `stack` (all optional strings).

Returns `ApplicationRecord[]`.

#### `GET /api/applications/:id`

```json
{
  "record": {},
  "files": [
    { "name": "cv.html",    "url": "/outputs/20260419-doctolib-frontend/cv.html" },
    { "name": "cover.html", "url": "/outputs/20260419-doctolib-frontend/cover.html" },
    { "name": "context.md", "url": "/outputs/20260419-doctolib-frontend/context.md" },
    { "name": "cv.json",    "url": "/outputs/20260419-doctolib-frontend/cv.json" }
  ]
}
```

#### `PATCH /api/applications/:id`

Request body (all fields optional):

```json
{
  "status": "pending | applied | interviewing | offer | rejected | skipped | withdrawn",
  "humanNotes": "string",
  "tweakNotes": "string",
  "appliedAt": "ISO date string"
}
```

Returns updated `ApplicationRecord`.

#### `POST /api/applications/run`

Request body:

```json
{
  "jdText": "string (required, min 100 chars)",
  "skipInterview": false,
  "tweakInstructions": "string (optional)",
  "forceProceed": false
}
```

Long-running (~30-60s). Show a loading state. Do not set a short timeout.

**Success 200:** Returns `PipelineResult`.

**409** — pipeline already running. Show message, do not retry automatically.

**422** — gate condition. Message is prefixed:
- `DUPLICATE: Already evaluated "Company — Role" (id). Pass forceProceed=true to re-run.`
- `GATE_FAILED: Fit score 2.1/5 — reason. Pass forceProceed=true to override.`
- `ATS_LOW: ATS score is 58/100. Pass forceProceed=true to write files anyway.`

On 422: show the reason and offer a "Run anyway" button that re-submits with `forceProceed: true`.

#### `GET /api/applications/:id/files/:filename`

Returns file text content. Filenames: `cv.html`, `cover.html`, `context.md`, `cv.json`.

#### `GET /outputs/:id/:filename`

Static file serving — use directly in `<iframe src="...">` for HTML previews.

---

## Key Data Types

Copy these into `src/types/api.ts` in the dashboard project.

### ApplicationRecord

```typescript
export type ApplicationStatus =
  | 'pending' | 'applied' | 'interviewing'
  | 'offer' | 'rejected' | 'skipped' | 'withdrawn'

export interface ApplicationRecord {
  id: string                          // "20260419-doctolib-frontend"
  company: string
  role: string
  archetype: string                   // "frontend" | "backend" | "fullstack" | "devops" | "mobile"
  stack: string[]
  companyContext: string              // "startup" | "scaleup" | "enterprise" | "unknown"
  language: 'fr' | 'en'
  hash: string
  score: number                       // 1-5
  grade: string                       // "A" | "B" | "C" | "D" | "F"
  recommendation: string              // "apply" | "consider" | "skip"
  atsScore: number                    // 0-100
  status: ApplicationStatus
  appliedAt: string | null
  dir: string                         // "outputs/20260419-doctolib-frontend"
  promptVersions: Record<string, string>
  tweaked: boolean
  tweakNotes: string
  humanNotes: string
  createdAt: string
  updatedAt: string
}
```

### PipelineResult

```typescript
export interface PipelineResult {
  id: string
  record: ApplicationRecord
  jd: {
    company: string
    role: string
    language: 'fr' | 'en'
    seniority: 'junior' | 'mid' | 'senior' | 'lead' | 'head' | 'unknown'
    remote: 'full' | 'hybrid' | 'onsite' | 'unknown'
    stack: string[]
    requirements: string[]
    niceToHave: string[]
    salaryMentioned: string | null
    sector: string | null
    companySize: 'startup' | 'scaleup' | 'enterprise' | 'unknown'
    archetype: string
  }
  fit: {
    overall: number
    grade: string
    dimensions: {
      roleMatch:       { score: number; reason: string }
      skillsAlignment: { score: number; matched: string[]; missing: string[] }
      seniority:       { score: number; reason: string }
      remote:          { score: number; reason: string }
      companyCulture:  { score: number; reason: string }
    }
    recommendation: 'apply' | 'consider' | 'skip'
    gateFailed: boolean
    gateReason: string | null
  }
  ats: {
    score: number
    keywordsFound: string[]
    keywordsMissing: string[]
    flags: string[]
    suggestions: string[]
  }
  cvContent: object
  coverHtml: string
  duplicate: ApplicationRecord | null
  cost: {
    totalCostUsd: number
    rows: Array<{ step: string; tokens: number; costUsd: number }>
  }
}
```

---

## Screens

### 1. Dashboard Home `/`

**Purpose:** At-a-glance overview of the job search.

**Data:** `GET /api/applications` (all) + `GET /api/health`

**Components:**

- Health banner — shown only if `ok: false`. Lists each failing check with a fix hint.
  Dismissible per session (`sessionStorage`).
- Stats row (4 cards): Total applications · Applied this week ·
  In progress (applied + interviewing + offer) · Average fit score
- Grade distribution — simple bar chart (A/B/C/D/F counts)
- Status funnel — horizontal bars: pending → applied → interviewing → offer / rejected
- Recent applications — last 5 entries, company + role + grade badge + status badge
- "New Application" button → opens run modal

---

### 2. Applications List `/applications`

**Purpose:** Browse and filter the full history.

**Data:** `GET /api/applications` (fetch all, filter client-side via TanStack Table)

**TanStack Table usage:**

Fetch all applications once. Let TanStack Table handle filtering and sorting client-side.
At personal scale (<200 rows) this is faster than round-tripping the API on every filter change.

```typescript
import { useReactTable, getCoreRowModel, getFilteredRowModel, getSortedRowModel, createColumnHelper } from '@tanstack/react-table'

const columnHelper = createColumnHelper<ApplicationRecord>()

const columns = [
  columnHelper.accessor('createdAt', { header: 'Date', ... }),
  columnHelper.accessor('company',   { header: 'Company', enableColumnFilter: true }),
  columnHelper.accessor('role',      { header: 'Role' }),
  columnHelper.accessor('archetype', { header: 'Archetype', enableColumnFilter: true }),
  columnHelper.accessor('grade',     { header: 'Grade', cell: ({ getValue }) => <GradeBadge grade={getValue()} /> }),
  columnHelper.accessor('score',     { header: 'Fit', sortingFn: 'basic' }),
  columnHelper.accessor('atsScore',  { header: 'ATS', sortingFn: 'basic' }),
  columnHelper.accessor('status',    { header: 'Status', enableColumnFilter: true, cell: ({ getValue }) => <StatusBadge status={getValue()} /> }),
  columnHelper.display({ id: 'actions', cell: ({ row }) => <StatusDropdown record={row.original} /> }),
]
```

Column filters for status, grade, archetype are driven by controlled `<Select>` inputs
that call `table.getColumn('status').setFilterValue(value)`.

Clicking a row → `router.navigate({ to: '/applications/$id', params: { id: row.original.id } })`.

**Grade badge colors:** A → green · B → emerald · C → yellow · D → orange · F → red

**Status badge colors:** pending → gray · applied → blue · interviewing → purple ·
offer → green · rejected → red · skipped/withdrawn → muted

---

### 3. Application Detail `/applications/$id`

**Purpose:** Full view of one application — review outputs, update status, read notes.

**Route params:** `$id` (TanStack Router convention for dynamic segments)

**Data:**
- `GET /api/applications/:id` → record + file list
- `GET /api/applications/:id/files/context.md` (lazy, only when Context tab active)

**Layout:** Two-column on desktop, stacked on mobile.

**Left column:**

- Header: company · role · archetype badge · created date
- Status selector — `<Select>` that calls `PATCH /api/applications/:id` on change,
  then `queryClient.invalidateQueries(['application', id])`
- Fit score card:
  - Overall score (large) + grade badge
  - 5 dimension progress bars (roleMatch, skillsAlignment, seniority, remote, companyCulture)
    each scored 1-5, with reason text on hover
  - Matched skills: green tags · Missing skills: red tags
- ATS score card:
  - Score number (large, color-coded: ≥90 green · ≥75 yellow · <75 red)
  - Keywords found: green tags · Keywords missing: red tags
  - Suggestions: plain list
- Cost breakdown: collapsible, shows per-step token + cost rows
- Notes textarea: `humanNotes` — save on blur via PATCH, no debounce needed
- Stack tags

**Right column:**

- Tab group: **CV** | **Cover Letter** | **Context** | **JSON**
  - CV tab: `<iframe src="http://localhost:3001/outputs/:id/cv.html" sandbox="allow-same-origin">`
  - Cover Letter tab: same pattern with cover.html
  - Context tab: fetch context.md, render with `react-markdown` + `remark-gfm`
  - JSON tab: fetch cv.json, render in a `<pre>` with syntax highlighting
- Download row: links to each output file

---

### 4. New Application Modal (global)

**Purpose:** Paste JD text, run the pipeline, navigate to result.

**Trigger:** "New Application" button — available in the top nav on every page.

**Implementation:** shadcn `<Dialog>` — not a route, not a page.

**TanStack Form usage:**

```typescript
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

const schema = z.object({
  jdText:             z.string().min(100, 'Paste the full job description (min 100 chars)'),
  tweakInstructions:  z.string().optional(),
  skipInterview:      z.boolean().default(false),
})

const form = useForm({
  defaultValues: { jdText: '', tweakInstructions: '', skipInterview: false },
  validators: { onChange: schema },
  onSubmit: async ({ value }) => { /* call mutation */ },
})
```

**TanStack Query mutation:**

```typescript
const runMutation = useMutation({
  mutationFn: (body: RunPipelineBody) => api.runPipeline(body),
  onSuccess: (result) => {
    queryClient.invalidateQueries({ queryKey: ['applications'] })
  },
})
```

**Modal states (driven by `runMutation.status` + local `gateError` state):**

1. **idle** — form with jdText textarea, optional tweakInstructions, skipInterview checkbox
2. **pending** — static pipeline steps list with animated spinner on "current" step
   (steps are fixed labels, not real-time: Extract → Score → Generate CV → Cover → ATS → Save)
3. **422 gate** — show `gateError.message` + "Cancel" / "Run anyway" buttons
   ("Run anyway" re-submits with `forceProceed: true`)
4. **success** — company · role · grade badge · ATS score · cost · "View Application" button
5. **error** — error message + "Try again" button

---

### 5. Profile `/profile`

**Purpose:** Read-only view of the loaded profile.

**Data:** `GET /api/profile`

**Components:**

- Personal info card: name, email, phone, location, LinkedIn, GitHub, website
- Search preferences card: target roles, salary range, remote policy, locations, notice period
- Skills cache card:
  - "Built at" date (flag as stale if >7 days old)
  - Years of experience
  - Full stack tag cloud
  - Proof points count
  - Archetypes
  - Strengths + soft skills pills
- Info callout: "To update your profile, edit `profile/cv.md` in the tailor repo and run `npm run build-profile`"

---

## Project Setup

### Repository

New standalone repo: `tailor-dashboard`

```bash
npm create tanstack@latest
# Select: React, TanStack Start, TypeScript, Tailwind, file-based routing
# Project name: tailor-dashboard
```

Add shadcn/ui after scaffold:

```bash
cd tailor-dashboard
npx shadcn@latest init
```

### shadcn components to install upfront

```bash
npx shadcn@latest add button card badge dialog select textarea tabs
npx shadcn@latest add table dropdown-menu scroll-area separator skeleton
npx shadcn@latest add toast progress
```

### Full dependency list

```bash
# TanStack ecosystem
npm install @tanstack/react-query @tanstack/react-query-devtools
npm install @tanstack/react-table
npm install @tanstack/react-form

# Validation
npm install zod

# Utilities
npm install date-fns lucide-react
npm install react-markdown remark-gfm
```

### Environment

```bash
# .env (TanStack Start uses Vite conventions — no NEXT_PUBLIC_ prefix)
VITE_API_URL=http://localhost:3001
```

Access in code: `import.meta.env.VITE_API_URL`

### TanStack Query setup

In `app/router.tsx` (or a `Providers` wrapper):

```tsx
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
})
```

Pass via TanStack Start's `RouterProvider` context or wrap the root route outlet.

### API client

In `app/lib/api.ts`:

```typescript
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const err = new Error(body.error ?? `HTTP ${res.status}`)
    ;(err as any).status = res.status
    ;(err as any).body = body
    throw err
  }
  return res.json()
}

export const api = {
  health:            () => apiFetch<HealthResponse>('/api/health'),
  profile:           () => apiFetch<ProfileResponse>('/api/profile'),
  applications:      () => apiFetch<ApplicationRecord[]>('/api/applications'),
  application:       (id: string) => apiFetch<ApplicationDetailResponse>(`/api/applications/${id}`),
  updateApplication: (id: string, body: UpdateBody) =>
    apiFetch<ApplicationRecord>(`/api/applications/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  runPipeline:       (body: RunPipelineBody) =>
    apiFetch<PipelineResult>('/api/applications/run', { method: 'POST', body: JSON.stringify(body) }),
  file:              (id: string, filename: string) =>
    apiFetch<string>(`/api/applications/${id}/files/${filename}`),
}
```

---

## File Structure

TanStack Start uses `app/routes/` with file-based routing.
Each route file exports a `Route` created with `createFileRoute()`.

```
tailor-dashboard/
├── app/
│   ├── routes/
│   │   ├── __root.tsx               ← root layout: nav shell, Providers, health banner
│   │   ├── index.tsx                ← / Dashboard Home
│   │   ├── applications/
│   │   │   ├── index.tsx            ← /applications List
│   │   │   └── $id.tsx              ← /applications/:id Detail
│   │   └── profile.tsx              ← /profile
│   ├── components/
│   │   ├── layout/
│   │   │   ├── nav.tsx
│   │   │   └── new-application-button.tsx  ← triggers run modal from anywhere
│   │   ├── dashboard/
│   │   │   ├── stats-row.tsx
│   │   │   ├── grade-chart.tsx
│   │   │   ├── status-funnel.tsx
│   │   │   └── recent-applications.tsx
│   │   ├── applications/
│   │   │   ├── applications-table.tsx      ← TanStack Table instance
│   │   │   ├── filter-bar.tsx              ← controls table column filters
│   │   │   ├── grade-badge.tsx
│   │   │   └── status-badge.tsx
│   │   ├── application-detail/
│   │   │   ├── fit-score-card.tsx
│   │   │   ├── ats-score-card.tsx
│   │   │   ├── output-tabs.tsx
│   │   │   └── notes-field.tsx
│   │   ├── run-pipeline/
│   │   │   ├── run-modal.tsx               ← Dialog + TanStack Form + mutation states
│   │   │   ├── pipeline-loading.tsx
│   │   │   └── gate-warning.tsx
│   │   └── profile/
│   │       └── profile-cards.tsx
│   ├── lib/
│   │   ├── api.ts                          ← typed fetch wrapper
│   │   └── utils.ts                        ← cn(), formatDate(), gradeColor()
│   ├── hooks/
│   │   ├── use-applications.ts             ← useQuery wrappers
│   │   ├── use-application.ts
│   │   ├── use-profile.ts
│   │   └── use-run-pipeline.ts             ← useMutation + gate error state
│   ├── types/
│   │   └── api.ts                          ← ApplicationRecord, PipelineResult, etc.
│   ├── router.tsx                          ← TanStack Router + QueryClient setup
│   ├── client.tsx                          ← client entry
│   └── ssr.tsx                             ← SSR entry (keep default from scaffold)
├── public/
├── .env
└── package.json
```

---

## TanStack Router — Key Patterns

### Typed route params

```typescript
// app/routes/applications/$id.tsx
export const Route = createFileRoute('/applications/$id')({
  component: ApplicationDetailPage,
})

function ApplicationDetailPage() {
  const { id } = Route.useParams()   // fully typed — id: string
}
```

### Typed search params (for filter persistence in URL)

```typescript
// app/routes/applications/index.tsx
export const Route = createFileRoute('/applications/')({
  validateSearch: (search) => ({
    status: (search.status as ApplicationStatus) ?? undefined,
    grade:  (search.grade as string) ?? undefined,
  }),
  component: ApplicationsPage,
})

function ApplicationsPage() {
  const { status, grade } = Route.useSearch()
  const navigate = Route.useNavigate()
  // update: navigate({ search: (prev) => ({ ...prev, status: newStatus }) })
}
```

This gives you free shareable/bookmarkable filter URLs.

### Navigation

```typescript
import { Link, useNavigate } from '@tanstack/react-router'

// Declarative
<Link to="/applications/$id" params={{ id: record.id }}>View</Link>

// Imperative
const navigate = useNavigate()
navigate({ to: '/applications/$id', params: { id } })
```

---

## UX Notes

- **No auth** — local tool, single user, no login.
- **No optimistic updates** — data is small. Invalidate and refetch after mutations.
- **Pipeline run** invalidates `['applications']` on success so the list refreshes automatically.
- **Notes field** — save on blur via PATCH. No debounce complexity needed.
- **iframe previews** — point directly at `http://localhost:3001/outputs/:id/cv.html`.
  Use `sandbox="allow-same-origin"` to block scripts.
- **Filter state in URL** — use TanStack Router search params so filters survive refresh.
- **Desktop first** — this is a local tool. Mobile is functional but not the target.
- **Error boundaries** — wrap each major section independently so one failing query
  doesn't crash the whole page.
- **Health banner** — fetch on app load, show only when `ok: false`,
  dismiss to `sessionStorage`.

---

## What NOT to Build (yet)

- No PDF generation from the dashboard — user runs `npm run pdf` from the CLI
- No profile editing — user edits `profile/cv.md` directly
- No auth / multi-user support
- No dark mode (add later)
- No real-time pipeline progress — spinner is enough UX
- No file upload for JD — textarea paste matches CLI behavior and is simpler
