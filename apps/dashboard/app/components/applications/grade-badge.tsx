import { gradeColor } from '@/lib/utils'

export function GradeBadge({ grade }: { grade: string }) {
  return (
    <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-bold ${gradeColor(grade)}`}>
      {grade}
    </span>
  )
}
