import { statusColor } from '@/lib/utils'
import type { ApplicationStatus } from '@/types/api'

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs capitalize ${statusColor(status)}`}>
      {status}
    </span>
  )
}
