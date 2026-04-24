import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export function useProfile() {
  return useQuery({ queryKey: ['profile'], queryFn: api.profile })
}

export function useUpdatePrefs() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (updates: Record<string, unknown>) => api.updatePrefs(updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  })
}

export function useBuildProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.buildProfile,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  })
}
