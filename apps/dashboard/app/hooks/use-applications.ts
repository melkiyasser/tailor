import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { UpdateBody } from '@/types/api'

export function useApplications() {
  return useQuery({
    queryKey: ['applications'],
    queryFn: () => api.applications(),
  })
}

export function useApplication(id: string) {
  return useQuery({
    queryKey: ['application', id],
    queryFn: () => api.application(id),
  })
}

export function useUpdateApplication(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateBody) => api.updateApplication(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['application', id] })
      qc.invalidateQueries({ queryKey: ['applications'] })
    },
  })
}
