import type { ApplicationRecord } from '@/types/api'

interface Props {
  apps: ApplicationRecord[]
}

const RECOMMENDATION_COLORS: Record<string, string> = {
  apply:    'bg-green-500',
  consider: 'bg-yellow-500',
  skip:     'bg-red-500',
}

const RECOMMENDATION_LABELS: Record<string, string> = {
  apply:    'Apply',
  consider: 'Consider',
  skip:     'Skip',
}

export function RejectionChart({ apps }: Props) {
  const total = apps.length
  if (total === 0) return null

  // Recommendation breakdown
  const recCounts: Record<string, number> = {}
  apps.forEach(a => {
    recCounts[a.recommendation] = (recCounts[a.recommendation] ?? 0) + 1
  })

  // Response rate: (interviewing + offer) / applied
  const applied = apps.filter(a => a.status === 'applied').length
  const positive = apps.filter(a => ['interviewing', 'offer'].includes(a.status)).length
  const totalApplied = applied + positive + apps.filter(a => a.status === 'rejected').length
  const responseRate = totalApplied > 0 ? Math.round((positive / totalApplied) * 100) : 0

  // Best archetype by average grade
  const archetypeScores: Record<string, number[]> = {}
  apps.forEach(a => {
    if (!archetypeScores[a.archetype]) archetypeScores[a.archetype] = []
    archetypeScores[a.archetype].push(a.score)
  })
  const bestArchetype = Object.entries(archetypeScores)
    .map(([arch, scores]) => ({ arch, avg: scores.reduce((s, v) => s + v, 0) / scores.length }))
    .sort((a, b) => b.avg - a.avg)[0]

  return (
    <div className="rounded-lg border bg-card p-4 space-y-4">
      <h2 className="font-semibold">Analytics</h2>

      {/* Recommendation breakdown */}
      <div>
        <p className="text-xs text-muted-foreground mb-2">By recommendation</p>
        <div className="flex gap-1 h-4 rounded-full overflow-hidden">
          {['apply', 'consider', 'skip'].map(rec => {
            const count = recCounts[rec] ?? 0
            const pct = total > 0 ? (count / total) * 100 : 0
            return pct > 0 ? (
              <div
                key={rec}
                className={`${RECOMMENDATION_COLORS[rec]} transition-all`}
                style={{ width: `${pct}%` }}
                title={`${RECOMMENDATION_LABELS[rec]}: ${count}`}
              />
            ) : null
          })}
        </div>
        <div className="flex gap-4 mt-2">
          {['apply', 'consider', 'skip'].map(rec => (
            <div key={rec} className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className={`inline-block w-2 h-2 rounded-full ${RECOMMENDATION_COLORS[rec]}`} />
              {RECOMMENDATION_LABELS[rec]}: {recCounts[rec] ?? 0}
            </div>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-md bg-muted/50 p-3">
          <p className="text-xs text-muted-foreground">Response rate</p>
          <p className="text-xl font-bold mt-0.5">{responseRate}%</p>
          <p className="text-xs text-muted-foreground">({positive} of {totalApplied} applications)</p>
        </div>
        {bestArchetype && (
          <div className="rounded-md bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Best archetype</p>
            <p className="text-xl font-bold mt-0.5 capitalize">{bestArchetype.arch}</p>
            <p className="text-xs text-muted-foreground">avg score {bestArchetype.avg.toFixed(1)}</p>
          </div>
        )}
      </div>
    </div>
  )
}
