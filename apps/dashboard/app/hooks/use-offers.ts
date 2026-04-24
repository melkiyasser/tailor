import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export function useOffers() {
  return useQuery({ queryKey: ['offers'], queryFn: api.offers })
}

export function useSaveOffer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { filename: string; jdText: string }) => api.saveOffer(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['offers'] }),
  })
}

export function useDeleteOffer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (filename: string) => api.deleteOffer(filename),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['offers'] }),
  })
}
