import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface Props {
  initial: string
  onSave: (html: string) => Promise<unknown>
  saving: boolean
  previewUrl: string
}

export function CoverEditor({ initial, onSave, saving, previewUrl }: Props) {
  const [html, setHtml] = useState(initial)
  const [preview, setPreview] = useState(false)

  return (
    <div className="space-y-3 pb-6">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Edit the raw HTML. Changes are saved and re-rendered on the server.
        </p>
        <button
          onClick={() => setPreview(v => !v)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          {preview ? <EyeOff size={13} /> : <Eye size={13} />}
          {preview ? 'Edit' : 'Preview'}
        </button>
      </div>

      {preview ? (
        <iframe
          src={previewUrl}
          sandbox="allow-same-origin"
          className="w-full border rounded-md min-h-[500px]"
          title="Cover Letter Preview"
        />
      ) : (
        <textarea
          className="w-full border rounded-md p-3 text-xs font-mono bg-background focus:outline-none focus:ring-1 focus:ring-ring resize-none min-h-[500px]"
          value={html}
          onChange={e => setHtml(e.target.value)}
          spellCheck={false}
        />
      )}

      <div className="flex justify-end">
        <button
          onClick={() => onSave(html)}
          disabled={saving}
          className="px-5 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:opacity-90 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save cover letter'}
        </button>
      </div>
    </div>
  )
}
