import { useState } from 'react'
import { formatDate } from '@/lib/utils'
import { useProfile, useUpdatePrefs, useBuildProfile } from '@/hooks/use-profile'
import { differenceInDays, parseISO } from 'date-fns'
import { Edit2, Check, X, RefreshCw } from 'lucide-react'

function EditableField({ label, value, onSave }: { label: string; value: string; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  function commit() {
    onSave(draft)
    setEditing(false)
  }
  function cancel() {
    setDraft(value)
    setEditing(false)
  }

  return (
    <div className="contents">
      <dt className="text-muted-foreground self-center">{label}</dt>
      <dd className="flex items-center gap-2">
        {editing ? (
          <>
            <input
              className="flex-1 border rounded px-2 py-0.5 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-ring"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') cancel() }}
              autoFocus
            />
            <button onClick={commit} className="text-green-600 hover:text-green-700"><Check size={14} /></button>
            <button onClick={cancel} className="text-muted-foreground hover:text-foreground"><X size={14} /></button>
          </>
        ) : (
          <>
            <span className="flex-1">{value || '—'}</span>
            <button onClick={() => { setDraft(value); setEditing(true) }} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground transition-opacity">
              <Edit2 size={13} />
            </button>
          </>
        )}
      </dd>
    </div>
  )
}

export function ProfilePage() {
  const { data, isLoading } = useProfile()
  const updatePrefs = useUpdatePrefs()
  const buildProfile = useBuildProfile()

  if (isLoading) return <div className="text-muted-foreground py-12 text-center">Loading…</div>
  if (!data) return null

  const { prefs, cache } = data
  const cacheAge = differenceInDays(new Date(), parseISO(cache.builtAt))
  const cacheStale = cacheAge > 7

  function save(key: string) {
    return (value: string) => updatePrefs.mutate({ [key]: value })
  }
  function saveArray(key: string) {
    return (value: string) => updatePrefs.mutate({ [key]: value.split(',').map(s => s.trim()).filter(Boolean) })
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Profile</h1>

      {/* Personal info */}
      <div className="rounded-lg border bg-card p-4">
        <h2 className="font-semibold mb-3">Personal info</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          {([
            ['name', 'Name', prefs.name],
            ['email', 'Email', prefs.email],
            ['phone', 'Phone', prefs.phone],
            ['location', 'Location', prefs.location],
            ['linkedin', 'LinkedIn', prefs.linkedin],
            ['github', 'GitHub', prefs.github],
            ['website', 'Website', prefs.website],
          ] as [string, string, string][]).map(([key, label, value]) => (
            <div key={key} className="contents group">
              <EditableField label={label} value={value ?? ''} onSave={save(key)} />
            </div>
          ))}
        </dl>
      </div>

      {/* Search preferences */}
      <div className="rounded-lg border bg-card p-4">
        <h2 className="font-semibold mb-3">Search preferences</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div className="contents group">
            <EditableField label="Target roles" value={prefs.targetRoles?.join(', ') ?? ''} onSave={saveArray('targetRoles')} />
          </div>
          <div className="contents group">
            <EditableField label="Salary min" value={String(prefs.salaryMin ?? '')} onSave={v => updatePrefs.mutate({ salaryMin: Number(v) })} />
          </div>
          <div className="contents group">
            <EditableField label="Salary max" value={String(prefs.salaryMax ?? '')} onSave={v => updatePrefs.mutate({ salaryMax: Number(v) })} />
          </div>
          <div className="contents group">
            <EditableField label="Remote policy" value={prefs.remotePolicy ?? ''} onSave={save('remotePolicy')} />
          </div>
          <div className="contents group">
            <EditableField label="Locations" value={prefs.locations?.join(', ') ?? ''} onSave={saveArray('locations')} />
          </div>
          <div className="contents group">
            <EditableField label="Notice period" value={prefs.noticePeriod ?? ''} onSave={save('noticePeriod')} />
          </div>
          <div className="contents group">
            <EditableField label="Work languages" value={prefs.workLanguages?.join(', ') ?? ''} onSave={saveArray('workLanguages')} />
          </div>
          <div className="contents group">
            <EditableField label="Archetypes" value={prefs.archetypes?.join(', ') ?? ''} onSave={saveArray('archetypes')} />
          </div>
        </dl>
      </div>

      {/* Skills cache */}
      <div className="rounded-lg border bg-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold">Skills cache</h2>
            {cacheStale && (
              <span className="text-xs bg-yellow-100 text-yellow-700 rounded px-2 py-0.5">Stale ({cacheAge}d old)</span>
            )}
            <span className="text-xs text-muted-foreground">Built {formatDate(cache.builtAt)}</span>
          </div>
          <button
            onClick={() => buildProfile.mutate()}
            disabled={buildProfile.isPending}
            className="flex items-center gap-1.5 text-sm border rounded-md px-3 py-1.5 hover:bg-muted disabled:opacity-50 transition-colors"
          >
            <RefreshCw size={13} className={buildProfile.isPending ? 'animate-spin' : ''} />
            {buildProfile.isPending ? 'Building…' : 'Rebuild cache'}
          </button>
        </div>
        {buildProfile.isError && (
          <p className="text-xs text-red-600 mb-2">Build failed: {buildProfile.error instanceof Error ? buildProfile.error.message : 'Unknown error'}</p>
        )}
        {buildProfile.isSuccess && (
          <p className="text-xs text-green-600 mb-2">Cache rebuilt successfully.</p>
        )}
        <dl className="space-y-3 text-sm">
          <div className="flex gap-3">
            <dt className="text-muted-foreground w-32 shrink-0">Experience</dt>
            <dd>{cache.yearsTotal} years</dd>
          </div>
          <div className="flex gap-3">
            <dt className="text-muted-foreground w-32 shrink-0">Proof points</dt>
            <dd>{cache.proofPoints?.length ?? 0}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="text-muted-foreground w-32 shrink-0">Archetypes</dt>
            <dd className="flex flex-wrap gap-1">
              {cache.archetypes?.map(a => <span key={a} className="text-xs bg-muted rounded px-2 py-0.5 capitalize">{a}</span>)}
            </dd>
          </div>
          <div className="flex gap-3">
            <dt className="text-muted-foreground w-32 shrink-0">Stack</dt>
            <dd className="flex flex-wrap gap-1">
              {cache.stack?.slice(0, 30).map(s => <span key={s} className="text-xs bg-muted rounded px-2 py-0.5">{s}</span>)}
              {(cache.stack?.length ?? 0) > 30 && <span className="text-xs text-muted-foreground">+{cache.stack.length - 30} more</span>}
            </dd>
          </div>
          <div className="flex gap-3">
            <dt className="text-muted-foreground w-32 shrink-0">Strengths</dt>
            <dd className="flex flex-wrap gap-1">
              {cache.strengths?.map(s => <span key={s} className="text-xs bg-blue-50 text-blue-700 rounded px-2 py-0.5">{s}</span>)}
            </dd>
          </div>
          <div className="flex gap-3">
            <dt className="text-muted-foreground w-32 shrink-0">Soft skills</dt>
            <dd className="flex flex-wrap gap-1">
              {cache.softSkills?.map(s => <span key={s} className="text-xs bg-purple-50 text-purple-700 rounded px-2 py-0.5">{s}</span>)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
        Editing fields above updates <code className="font-mono">profile/prefs.json</code> directly.
        To update your CV and proof points, edit <code className="font-mono">profile/cv.md</code> then click "Rebuild cache".
      </div>
    </div>
  )
}
