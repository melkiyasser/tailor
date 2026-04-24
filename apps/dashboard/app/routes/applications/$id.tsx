import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Download, Trash2, FileText, FileCode, Loader2 } from 'lucide-react'
import { api } from '@/lib/api'
import { formatDate, gradeColor, statusColor, atsColor, cn } from '@/lib/utils'
import type { ApplicationStatus } from '@/types/api'
import { CvEditor, type CVContent } from '@/components/application-detail/cv-editor'
import { CoverEditor } from '@/components/application-detail/cover-editor'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'
const STATUSES: ApplicationStatus[] = ['pending', 'applied', 'interviewing', 'offer', 'rejected', 'skipped', 'withdrawn']
const TABS = ['CV', 'Edit CV', 'Cover Letter', 'Edit Cover', 'Context', 'JSON'] as const
type Tab = typeof TABS[number]

export function ApplicationDetailPage() {
  const { id } = useParams({ from: '/applications/$id' })
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: ['application', id],
    queryFn: () => api.application(id),
  })

  const [tab, setTab] = useState<Tab>('CV')
  const [notes, setNotes] = useState<string | null>(null)
  const [latexFiles, setLatexFiles] = useState<{ name: string; url: string }[] | null>(null)
  const [pdfFiles, setPdfFiles] = useState<{ name: string; url: string }[] | null>(null)

  // Lazy-loaded file queries
  const { data: contextMd } = useQuery({
    queryKey: ['file', id, 'context.md'],
    queryFn: () => api.fileText(id, 'context.md'),
    enabled: tab === 'Context',
  })
  const { data: cvJsonText } = useQuery({
    queryKey: ['file', id, 'cv.json'],
    queryFn: () => api.fileText(id, 'cv.json'),
    enabled: tab === 'JSON' || tab === 'Edit CV',
  })
  const { data: coverHtmlText } = useQuery({
    queryKey: ['file', id, 'cover.html'],
    queryFn: () => api.fileText(id, 'cover.html'),
    enabled: tab === 'Edit Cover',
  })

  const patchMutation = useMutation({
    mutationFn: (body: Parameters<typeof api.updateApplication>[1]) => api.updateApplication(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['application', id] }),
  })

  const deleteMutation = useMutation({
    mutationFn: () => api.deleteApplication(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      void navigate({ to: '/applications' })
    },
  })

  const saveCvMutation = useMutation({
    mutationFn: (cv: CVContent) => api.updateCV(id, cv),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['file', id, 'cv.json'] })
      setTab('CV')
    },
  })

  const saveCoverMutation = useMutation({
    mutationFn: (html: string) => api.updateCover(id, html),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['file', id, 'cover.html'] })
      setTab('Cover Letter')
    },
  })

  const latexMutation = useMutation({
    mutationFn: () => api.generateLatex(id),
    onSuccess: (data) => setLatexFiles(data.files),
  })

  const pdfMutation = useMutation({
    mutationFn: () => api.generatePdf(id),
    onSuccess: (data) => setPdfFiles(data.files),
  })

  if (isLoading) return <div className="text-muted-foreground py-12 text-center">Loading…</div>
  if (error || !data) return <div className="text-red-500 py-12 text-center">Failed to load application.</div>

  const { record } = data
  const currentNotes = notes ?? record.humanNotes ?? ''
  const cvJson: CVContent | null = cvJsonText ? JSON.parse(cvJsonText) : null

  function confirmDelete() {
    if (confirm(`Delete "${record.company} — ${record.role}"? This removes it from the tracker and deletes all output files.`)) {
      deleteMutation.mutate()
    }
  }

  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/applications" className="hover:text-foreground">Applications</a>
          <span>/</span>
          <span className="text-foreground font-medium">{record.company} — {record.role}</span>
        </div>
        <button
          onClick={confirmDelete}
          disabled={deleteMutation.isPending}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-red-600 border rounded-md px-3 py-1.5 hover:border-red-300 transition-colors"
        >
          <Trash2 size={13} /> Delete
        </button>
      </div>

      <div className="grid lg:grid-cols-[360px_1fr] gap-6">
        {/* ── Left column ───────────────────────────────────────────────── */}
        <div className="space-y-4">
          {/* Header card */}
          <div className="rounded-lg border bg-card p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-lg font-bold">{record.company}</h1>
                <p className="text-sm text-muted-foreground">{record.role}</p>
              </div>
              <span className={`text-xs font-bold rounded px-1.5 py-0.5 ${gradeColor(record.grade)}`}>{record.grade}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="text-xs bg-muted rounded px-2 py-0.5 capitalize">{record.archetype}</span>
              <span className="text-xs bg-muted rounded px-2 py-0.5">{record.language.toUpperCase()}</span>
              <span className="text-xs text-muted-foreground">{formatDate(record.createdAt)}</span>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Status</label>
              <select
                value={record.status}
                onChange={e => patchMutation.mutate({ status: e.target.value as ApplicationStatus })}
                className="w-full text-sm border rounded-md px-2 py-1.5 bg-background"
              >
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Fit score */}
          <div className="rounded-lg border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">Fit Score</h2>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{record.score.toFixed(1)}</span>
                <span className={`text-xs font-bold rounded px-1.5 py-0.5 ${gradeColor(record.grade)}`}>{record.grade}</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground capitalize">Recommendation: {record.recommendation}</p>
          </div>

          {/* ATS score */}
          <div className="rounded-lg border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">ATS Score</h2>
              <span className={`text-2xl font-bold ${atsColor(record.atsScore)}`}>{record.atsScore}</span>
            </div>
            <div className="h-2 bg-muted rounded-full">
              <div
                className={cn('h-2 rounded-full', record.atsScore >= 90 ? 'bg-green-500' : record.atsScore >= 75 ? 'bg-yellow-500' : 'bg-red-500')}
                style={{ width: `${record.atsScore}%` }}
              />
            </div>
          </div>

          {/* Export actions */}
          <div className="rounded-lg border bg-card p-4 space-y-2">
            <h2 className="font-semibold text-sm mb-3">Export</h2>
            <button
              onClick={() => latexMutation.mutate()}
              disabled={latexMutation.isPending}
              className="w-full flex items-center justify-center gap-2 text-sm border rounded-md px-3 py-2 hover:bg-muted disabled:opacity-50 transition-colors"
            >
              {latexMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : <FileCode size={13} />}
              Generate LaTeX (.tex)
            </button>
            <button
              onClick={() => pdfMutation.mutate()}
              disabled={pdfMutation.isPending}
              className="w-full flex items-center justify-center gap-2 text-sm border rounded-md px-3 py-2 hover:bg-muted disabled:opacity-50 transition-colors"
            >
              {pdfMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : <FileText size={13} />}
              Generate PDF (HTML→Puppeteer)
            </button>
            {latexFiles && latexFiles.length > 0 && (
              <div className="pt-1 space-y-1">
                {latexFiles.map(f => (
                  <a key={f.name} href={`${API_BASE}${f.url}`} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
                    <Download size={11} /> {f.name}
                  </a>
                ))}
              </div>
            )}
            {pdfFiles && pdfFiles.length > 0 && (
              <div className="pt-1 space-y-1">
                {pdfFiles.map(f => (
                  <a key={f.name} href={`${API_BASE}${f.url}`} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
                    <Download size={11} /> {f.name}
                  </a>
                ))}
              </div>
            )}
            {latexMutation.isError && <p className="text-xs text-red-600">{String(latexMutation.error)}</p>}
            {pdfMutation.isError && <p className="text-xs text-red-600">{String(pdfMutation.error)}</p>}
          </div>

          {/* Stack */}
          {record.stack.length > 0 && (
            <div className="rounded-lg border bg-card p-4">
              <h2 className="font-semibold text-sm mb-2">Stack</h2>
              <div className="flex flex-wrap gap-1.5">
                {record.stack.map(t => <span key={t} className="text-xs bg-muted rounded px-2 py-0.5">{t}</span>)}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="rounded-lg border bg-card p-4">
            <label className="font-semibold text-sm block mb-2">Notes</label>
            <textarea
              className="w-full text-sm border rounded-md p-2 bg-background resize-none min-h-[80px] focus:outline-none focus:ring-1 focus:ring-ring"
              value={currentNotes}
              onChange={e => setNotes(e.target.value)}
              onBlur={() => {
                if (currentNotes !== record.humanNotes) patchMutation.mutate({ humanNotes: currentNotes })
              }}
              placeholder="Add notes…"
            />
          </div>
        </div>

        {/* ── Right column ──────────────────────────────────────────────── */}
        <div className="rounded-lg border bg-card overflow-hidden flex flex-col min-h-[600px]">
          {/* Tab bar */}
          <div className="flex border-b bg-muted/30 overflow-x-auto">
            {TABS.map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors shrink-0',
                  tab === t ? 'border-b-2 border-primary text-foreground -mb-px bg-background' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-auto">
            {tab === 'CV' && (
              <iframe
                key={`cv-${saveCvMutation.submittedAt}`}
                src={`${API_BASE}/outputs/${id}/cv.html`}
                sandbox="allow-same-origin"
                className="w-full h-full min-h-[600px] border-0"
                title="CV Preview"
              />
            )}

            {tab === 'Edit CV' && (
              <div className="p-4">
                {cvJson ? (
                  <CvEditor
                    initial={cvJson}
                    onSave={cv => saveCvMutation.mutateAsync(cv)}
                    saving={saveCvMutation.isPending}
                  />
                ) : (
                  <p className="text-muted-foreground text-sm py-8 text-center">Loading cv.json…</p>
                )}
              </div>
            )}

            {tab === 'Cover Letter' && (
              <iframe
                key={`cover-${saveCoverMutation.submittedAt}`}
                src={`${API_BASE}/outputs/${id}/cover.html`}
                sandbox="allow-same-origin"
                className="w-full h-full min-h-[600px] border-0"
                title="Cover Letter Preview"
              />
            )}

            {tab === 'Edit Cover' && (
              <div className="p-4">
                {coverHtmlText !== undefined ? (
                  <CoverEditor
                    initial={coverHtmlText}
                    onSave={html => saveCoverMutation.mutateAsync(html)}
                    saving={saveCoverMutation.isPending}
                    previewUrl={`${API_BASE}/outputs/${id}/cover.html`}
                  />
                ) : (
                  <p className="text-muted-foreground text-sm py-8 text-center">Loading cover.html…</p>
                )}
              </div>
            )}

            {tab === 'Context' && (
              <div className="p-4 prose prose-sm max-w-none">
                {contextMd
                  ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{contextMd}</ReactMarkdown>
                  : <p className="text-muted-foreground">Loading…</p>
                }
              </div>
            )}

            {tab === 'JSON' && (
              <pre className="p-4 text-xs font-mono overflow-auto whitespace-pre-wrap">
                {cvJsonText ?? 'Loading…'}
              </pre>
            )}
          </div>

          {/* Download row */}
          <div className="border-t px-4 py-2 flex gap-3 flex-wrap">
            {data.files.map(f => (
              <a key={f.name} href={`${API_BASE}${f.url}`} target="_blank" rel="noreferrer"
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                <Download size={12} /> {f.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
