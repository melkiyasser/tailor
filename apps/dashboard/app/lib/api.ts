import type {
  HealthResponse,
  ProfileResponse,
  ApplicationRecord,
  ApplicationDetailResponse,
  PipelineResult,
  UpdateBody,
  RunPipelineBody,
  OfferFile,
} from '@/types/api'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

class ApiError extends Error {
  status: number
  body: unknown
  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.status = status
    this.body = body
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  // 304 means browser cache — re-fetch without conditions
  if (res.status === 304) {
    const retry = await fetch(`${BASE}${path}`, {
      cache: 'reload',
      headers: { 'Content-Type': 'application/json' },
      ...init,
    })
    return retry.json() as Promise<T>
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const msg = (body as { error?: string }).error ?? `HTTP ${res.status}`
    throw new ApiError(msg, res.status, body)
  }
  return res.json() as Promise<T>
}

async function fetchText(path: string): Promise<string> {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new ApiError(`HTTP ${res.status}`, res.status, null)
  return res.text()
}

export { ApiError }

export const api = {
  health:            () => apiFetch<HealthResponse>('/api/health'),
  profile:           () => apiFetch<ProfileResponse>('/api/profile'),
  applications:      (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return apiFetch<ApplicationRecord[]>(`/api/applications${qs}`)
  },
  application:       (id: string) => apiFetch<ApplicationDetailResponse>(`/api/applications/${id}`),
  updateApplication: (id: string, body: UpdateBody) =>
    apiFetch<ApplicationRecord>(`/api/applications/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  runPipeline: (body: RunPipelineBody) =>
    apiFetch<PipelineResult>('/api/applications/run', { method: 'POST', body: JSON.stringify(body) }),
  fileText: (id: string, filename: string) =>
    fetchText(`/api/applications/${id}/files/${filename}`),
  offers:         () => apiFetch<OfferFile[]>('/api/offers'),
  offer:          (filename: string) => fetchText(`/api/offers/${encodeURIComponent(filename)}`),
  saveOffer:      (body: { filename: string; jdText: string }) =>
    apiFetch<OfferFile>('/api/offers', { method: 'POST', body: JSON.stringify(body) }),
  deleteOffer:    (filename: string) =>
    fetch(`${BASE}/api/offers/${encodeURIComponent(filename)}`, { method: 'DELETE' }),
  updatePrefs:    (updates: Record<string, unknown>) =>
    apiFetch<Record<string, unknown>>('/api/profile/prefs', { method: 'PATCH', body: JSON.stringify(updates) }),
  buildProfile:   () => apiFetch<{ ok: boolean; cache: unknown }>('/api/profile/build', { method: 'POST' }),

  // Application mutations
  deleteApplication: (id: string) =>
    fetch(`${BASE}/api/applications/${id}`, { method: 'DELETE' }),
  updateCV: (id: string, cv: unknown) =>
    apiFetch<{ ok: boolean }>(`/api/applications/${id}/cv`, { method: 'PUT', body: JSON.stringify(cv) }),
  updateCover: (id: string, html: string) =>
    apiFetch<{ ok: boolean }>(`/api/applications/${id}/cover`, { method: 'PUT', body: JSON.stringify({ html }) }),
  generateLatex: (id: string) =>
    apiFetch<{ ok: boolean; files: { name: string; url: string }[] }>(`/api/applications/${id}/latex`, { method: 'POST' }),
  generatePdf: (id: string) =>
    apiFetch<{ ok: boolean; files: { name: string; url: string }[] }>(`/api/applications/${id}/pdf`, { method: 'POST' }),
}
