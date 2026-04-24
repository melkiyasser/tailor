import { differenceInDays, parseISO } from 'date-fns'
import { Link } from '@tanstack/react-router'
import type { ApplicationRecord } from '@/types/api'

export function FollowUpAlerts({ apps }: { apps: ApplicationRecord[] }) {
  const stale = apps
    .filter(a => a.status === 'applied' && a.appliedAt)
    .filter(a => differenceInDays(new Date(), parseISO(a.appliedAt!)) > 14)
    .sort((a, b) => a.appliedAt!.localeCompare(b.appliedAt!))

  if (stale.length === 0) return null

  return (
    <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
      <h3 className="font-medium text-yellow-800 mb-2 text-sm">
        Follow-up needed ({stale.length})
      </h3>
      <div className="space-y-1">
        {stale.map(a => (
          <Link
            key={a.id}
            to="/applications/$id"
            params={{ id: a.id }}
            className="flex items-center justify-between text-sm text-yellow-700 hover:text-yellow-900"
          >
            <span>{a.company} — {a.role}</span>
            <span className="text-xs">
              {differenceInDays(new Date(), parseISO(a.appliedAt!))}d ago
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
