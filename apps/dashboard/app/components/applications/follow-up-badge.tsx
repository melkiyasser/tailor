import { differenceInDays, parseISO } from 'date-fns'
import type { ApplicationRecord } from '@/types/api'

export function FollowUpBadge({ record }: { record: ApplicationRecord }) {
  if (record.status !== 'applied' || !record.appliedAt) return null
  const days = differenceInDays(new Date(), parseISO(record.appliedAt))
  const color =
    days > 14 ? 'text-red-600 bg-red-50' :
    days > 7  ? 'text-yellow-600 bg-yellow-50' :
                'text-gray-500 bg-gray-50'
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ${color}`}>
      {days}d
    </span>
  )
}
