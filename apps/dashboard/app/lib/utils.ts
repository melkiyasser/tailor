import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  try {
    return format(parseISO(iso), 'dd MMM yyyy')
  } catch {
    return iso
  }
}

export function gradeColor(grade: string): string {
  switch (grade) {
    case 'A': return 'bg-green-100 text-green-800'
    case 'B': return 'bg-emerald-100 text-emerald-800'
    case 'C': return 'bg-yellow-100 text-yellow-800'
    case 'D': return 'bg-orange-100 text-orange-800'
    case 'F': return 'bg-red-100 text-red-800'
    default:  return 'bg-gray-100 text-gray-800'
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case 'pending':      return 'bg-gray-100 text-gray-700'
    case 'applied':      return 'bg-blue-100 text-blue-700'
    case 'interviewing': return 'bg-purple-100 text-purple-700'
    case 'offer':        return 'bg-green-100 text-green-700'
    case 'rejected':     return 'bg-red-100 text-red-700'
    case 'skipped':      return 'bg-gray-100 text-gray-500'
    case 'withdrawn':    return 'bg-gray-100 text-gray-500'
    default:             return 'bg-gray-100 text-gray-700'
  }
}

export function atsColor(score: number): string {
  if (score >= 90) return 'text-green-600'
  if (score >= 75) return 'text-yellow-600'
  return 'text-red-600'
}
