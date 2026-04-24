import { useState } from 'react'
import { formatDate } from '@/lib/utils'
import { useOffers, useSaveOffer, useDeleteOffer } from '@/hooks/use-offers'
import { RunModal } from '@/components/run-pipeline/run-modal'
import { Trash2, Play, Plus, X } from 'lucide-react'
import { api } from '@/lib/api'

export function OffersPage() {
  const { data: offers = [], isLoading } = useOffers()
  const saveOffer = useSaveOffer()
  const deleteOffer = useDeleteOffer()

  const [showForm, setShowForm] = useState(false)
  const [filename, setFilename] = useState('')
  const [jdText, setJdText] = useState('')
  const [formError, setFormError] = useState('')

  const [runModalOpen, setRunModalOpen] = useState(false)
  const [prefilledJd, setPrefilledJd] = useState('')

  async function handleRunOffer(offerFilename: string) {
    const text = await api.offer(offerFilename)
    setPrefilledJd(text)
    setRunModalOpen(true)
  }

  function handleDelete(offerFilename: string) {
    if (!confirm(`Delete "${offerFilename}"?`)) return
    deleteOffer.mutate(offerFilename)
  }

  function handleSave() {
    setFormError('')
    if (jdText.length < 50) {
      setFormError('Job description must be at least 50 characters.')
      return
    }
    saveOffer.mutate(
      { filename, jdText },
      {
        onSuccess: () => {
          setShowForm(false)
          setFilename('')
          setJdText('')
        },
        onError: (err) => setFormError(err instanceof Error ? err.message : 'Save failed'),
      }
    )
  }

  if (isLoading) return <div className="text-muted-foreground py-12 text-center">Loading…</div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Offers inbox</h1>
        <button
          onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
        >
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Cancel' : 'Save new offer'}
        </button>
      </div>

      {/* Inline save form */}
      {showForm && (
        <div className="rounded-lg border bg-card p-4 space-y-3">
          <h2 className="font-semibold text-sm">New offer file</h2>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Filename (optional)</label>
            <input
              className="w-full border rounded-md px-3 py-1.5 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-ring"
              placeholder="e.g. acme-engineer (no extension needed)"
              value={filename}
              onChange={e => setFilename(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Job description *</label>
            <textarea
              className="w-full border rounded-md p-2.5 text-sm bg-background resize-none min-h-[160px] focus:outline-none focus:ring-1 focus:ring-ring"
              placeholder="Paste the full job description here…"
              value={jdText}
              onChange={e => setJdText(e.target.value)}
            />
            <p className="text-xs text-muted-foreground mt-1">{jdText.length} chars</p>
          </div>
          {formError && <p className="text-xs text-red-600">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-sm border rounded-md hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saveOffer.isPending}
              className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:opacity-90 disabled:opacity-50"
            >
              {saveOffer.isPending ? 'Saving…' : 'Save offer'}
            </button>
          </div>
        </div>
      )}

      {/* Offers list */}
      {offers.length === 0 ? (
        <div className="rounded-lg border bg-card p-8 text-center text-muted-foreground text-sm">
          No offers saved yet. Use "Save new offer" to add a job description.
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden divide-y">
          {offers.map(offer => (
            <div key={offer.filename} className="flex items-start gap-4 px-4 py-3 hover:bg-muted/30 transition-colors">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{offer.filename}</p>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{offer.preview}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDate(offer.createdAt)} · {Math.round(offer.sizeBytes / 1024 * 10) / 10} KB
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleRunOffer(offer.filename)}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border hover:bg-muted transition-colors"
                >
                  <Play size={12} /> Run pipeline
                </button>
                <button
                  onClick={() => handleDelete(offer.filename)}
                  disabled={deleteOffer.isPending}
                  className="text-muted-foreground hover:text-red-600 transition-colors p-1.5"
                  aria-label="Delete offer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <RunModal
        open={runModalOpen}
        onOpenChange={setRunModalOpen}
        initialJdText={prefilledJd}
      />
    </div>
  )
}
