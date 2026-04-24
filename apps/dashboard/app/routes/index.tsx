import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { formatDate, gradeColor, statusColor } from '@/lib/utils'
import { Link } from '@tanstack/react-router'
import { startOfWeek, parseISO, differenceInDays } from 'date-fns'
import { StatCard } from '@/components/dashboard/stat-card'
import { FollowUpAlerts } from '@/components/dashboard/follow-up-alerts'

export function DashboardPage() {
  const { data: apps = [], isLoading } = useQuery({
    queryKey: ['applications'],
    queryFn: () => api.applications(),
  })
  const { data: offers = [] } = useQuery({
    queryKey: ['offers'],
    queryFn: api.offers,
  })

  const weekStart = startOfWeek(new Date())

  const totalApps = apps.length
  const appliedThisWeek = apps.filter(a => a.appliedAt && parseISO(a.appliedAt) >= weekStart).length
  const inProgress = apps.filter(a => ['applied', 'interviewing', 'offer'].includes(a.status)).length
  const avgFit = apps.length ? (apps.reduce((s, a) => s + a.score, 0) / apps.length).toFixed(1) : '—'

  const appliedCount = apps.filter(a => a.status === 'applied').length
  const positiveCount = apps.filter(a => ['interviewing', 'offer'].includes(a.status)).length
  const responseRate = appliedCount + positiveCount > 0
    ? Math.round((positiveCount / (appliedCount + positiveCount)) * 100)
    : null

  const gradeCounts = { A: 0, B: 0, C: 0, D: 0, F: 0 }
  apps.forEach(a => { if (a.grade in gradeCounts) gradeCounts[a.grade as keyof typeof gradeCounts]++ })

  const statusCounts: Record<string, number> = {}
  apps.forEach(a => { statusCounts[a.status] = (statusCounts[a.status] ?? 0) + 1 })

  const recent = [...apps].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)

  if (isLoading) return <div className="text-muted-foreground py-12 text-center">Loading…</div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <FollowUpAlerts apps={apps} />

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total applications" value={totalApps} />
        <StatCard label="Applied this week" value={appliedThisWeek} />
        <StatCard label="In progress" value={inProgress} />
        <StatCard
          label="Response rate"
          value={responseRate !== null ? `${responseRate}%` : '—'}
          sub={`avg fit ${avgFit}/5`}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Grade distribution */}
        <div className="rounded-lg border bg-card p-4">
          <h2 className="font-semibold mb-3">Grade distribution</h2>
          <div className="space-y-2">
            {Object.entries(gradeCounts).map(([grade, count]) => (
              <div key={grade} className="flex items-center gap-3">
                <span className={`w-8 text-center text-xs font-bold rounded px-1 py-0.5 ${gradeColor(grade)}`}>{grade}</span>
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-primary transition-all"
                    style={{ width: totalApps ? `${(count / totalApps) * 100}%` : '0%' }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-6 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status funnel */}
        <div className="rounded-lg border bg-card p-4">
          <h2 className="font-semibold mb-3">Status funnel</h2>
          <div className="space-y-2">
            {['pending', 'applied', 'interviewing', 'offer', 'rejected'].map(s => (
              <div key={s} className="flex items-center gap-3">
                <span className={`text-xs rounded-full px-2 py-0.5 capitalize w-24 text-center ${statusColor(s)}`}>{s}</span>
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-primary transition-all"
                    style={{ width: totalApps ? `${((statusCounts[s] ?? 0) / totalApps) * 100}%` : '0%' }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-6 text-right">{statusCounts[s] ?? 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent applications */}
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Recent applications</h2>
            <Link to="/applications" className="text-sm text-muted-foreground hover:text-foreground">View all →</Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No applications yet.</p>
          ) : (
            <div className="divide-y">
              {recent.map(app => (
                <Link key={app.id} to="/applications/$id" params={{ id: app.id }} className="flex items-center gap-3 py-2.5 hover:bg-muted/50 -mx-4 px-4 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{app.company} — {app.role}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(app.createdAt)}</p>
                  </div>
                  <span className={`text-xs font-bold rounded px-1.5 py-0.5 ${gradeColor(app.grade)}`}>{app.grade}</span>
                  <span className={`text-xs rounded-full px-2 py-0.5 capitalize ${statusColor(app.status)}`}>{app.status}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Offers inbox */}
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Offers inbox</h2>
            <Link to="/offers" className="text-sm text-muted-foreground hover:text-foreground">Manage →</Link>
          </div>
          {offers.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No saved offers.{' '}
              <Link to="/offers" className="underline hover:text-foreground">Add one →</Link>
            </p>
          ) : (
            <div className="divide-y">
              {offers.slice(0, 5).map(offer => (
                <div key={offer.filename} className="py-2.5">
                  <p className="font-medium text-sm truncate">{offer.filename.replace('.txt', '')}</p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">{offer.preview}</p>
                </div>
              ))}
              {offers.length > 5 && (
                <p className="pt-2 text-xs text-muted-foreground">+{offers.length - 5} more in inbox</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
