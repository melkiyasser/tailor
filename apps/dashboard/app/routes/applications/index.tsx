import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { api } from '@/lib/api'
import { formatDate, gradeColor, statusColor } from '@/lib/utils'
import { useState, useMemo } from 'react'
import type { ApplicationRecord, ApplicationStatus } from '@/types/api'
import { differenceInDays, parseISO } from 'date-fns'
import { FollowUpBadge } from '@/components/applications/follow-up-badge'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  createColumnHelper,
  flexRender,
  type ColumnFiltersState,
  type SortingState,
} from '@tanstack/react-table'

const colHelper = createColumnHelper<ApplicationRecord>()

const STATUS_OPTIONS: ApplicationStatus[] = ['pending', 'applied', 'interviewing', 'offer', 'rejected', 'skipped', 'withdrawn']
const GRADE_OPTIONS = ['A', 'B', 'C', 'D', 'F']

export function ApplicationsPage() {
  const navigate = useNavigate()
  const { data: apps = [], isLoading } = useQuery({
    queryKey: ['applications'],
    queryFn: () => api.applications(),
  })

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }])
  const [search, setSearch] = useState('')

  const columns = useMemo(() => [
    colHelper.accessor('createdAt', {
      header: 'Date',
      cell: ({ getValue }) => <span className="text-sm text-muted-foreground">{formatDate(getValue())}</span>,
    }),
    colHelper.accessor('company', {
      header: 'Company',
      enableColumnFilter: true,
      cell: ({ getValue }) => <span className="font-medium text-sm">{getValue()}</span>,
    }),
    colHelper.accessor('role', {
      header: 'Role',
      cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
    }),
    colHelper.accessor('archetype', {
      header: 'Type',
      enableColumnFilter: true,
      cell: ({ getValue }) => <span className="text-sm capitalize">{getValue()}</span>,
    }),
    colHelper.accessor('grade', {
      header: 'Grade',
      enableColumnFilter: true,
      cell: ({ getValue }) => (
        <span className={`text-xs font-bold rounded px-1.5 py-0.5 ${gradeColor(getValue())}`}>{getValue()}</span>
      ),
    }),
    colHelper.accessor('score', {
      header: 'Fit',
      sortingFn: 'basic',
      cell: ({ getValue }) => <span className="text-sm">{getValue().toFixed(1)}</span>,
    }),
    colHelper.accessor('atsScore', {
      header: 'ATS',
      sortingFn: 'basic',
      cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
    }),
    colHelper.accessor('status', {
      header: 'Status',
      enableColumnFilter: true,
      cell: ({ getValue }) => (
        <span className={`text-xs rounded-full px-2 py-0.5 capitalize ${statusColor(getValue())}`}>{getValue()}</span>
      ),
    }),
    colHelper.display({
      id: 'followUp',
      header: 'Follow-up',
      cell: ({ row }) => <FollowUpBadge record={row.original} />,
    }),
  ], [])

  const filtered = useMemo(() => {
    if (!search.trim()) return apps
    const q = search.toLowerCase()
    return apps.filter(a =>
      a.company.toLowerCase().includes(q) ||
      a.role.toLowerCase().includes(q) ||
      a.archetype.toLowerCase().includes(q) ||
      a.stack.some(s => s.toLowerCase().includes(q))
    )
  }, [apps, search])

  const table = useReactTable({
    data: filtered,
    columns,
    state: { columnFilters, sorting },
    onColumnFiltersChange: setColumnFilters,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const statusFilter = (columnFilters.find(f => f.id === 'status')?.value as string) ?? ''
  const gradeFilter = (columnFilters.find(f => f.id === 'grade')?.value as string) ?? ''

  function setFilter(id: string, value: string) {
    setColumnFilters(prev => {
      const without = prev.filter(f => f.id !== id)
      return value ? [...without, { id, value }] : without
    })
  }

  const anyFilter = !!(search || statusFilter || gradeFilter)

  if (isLoading) return <div className="text-muted-foreground py-12 text-center">Loading…</div>

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Applications</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search company, role, stack…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="text-sm border rounded-md px-3 py-1.5 bg-background w-64 focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <select
          value={statusFilter}
          onChange={e => setFilter('status', e.target.value)}
          className="text-sm border rounded-md px-3 py-1.5 bg-background"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={gradeFilter}
          onChange={e => setFilter('grade', e.target.value)}
          className="text-sm border rounded-md px-3 py-1.5 bg-background"
        >
          <option value="">All grades</option>
          {GRADE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        {anyFilter && (
          <button
            onClick={() => { setColumnFilters([]); setSearch('') }}
            className="text-sm text-muted-foreground hover:text-foreground underline"
          >
            Clear all
          </button>
        )}
        <span className="text-sm text-muted-foreground ml-auto self-center">
          {table.getFilteredRowModel().rows.length} of {apps.length}
        </span>
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b">
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id}>
                {hg.headers.map(header => (
                  <th
                    key={header.id}
                    className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase tracking-wide cursor-pointer hover:text-foreground"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {header.column.getIsSorted() === 'asc' && ' ↑'}
                    {header.column.getIsSorted() === 'desc' && ' ↓'}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y">
            {table.getRowModel().rows.map(row => (
              <tr
                key={row.id}
                className="hover:bg-muted/30 cursor-pointer transition-colors"
                onClick={() => navigate({ to: '/applications/$id', params: { id: row.original.id } })}
              >
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-muted-foreground">
                  No applications match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
