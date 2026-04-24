import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { api, ApiError } from '@/lib/api'
import type { RunPipelineBody } from '@/types/api'

interface RunModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialJdText?: string
}

type ModalState = 'idle' | 'running' | 'gate' | 'success' | 'error'

const STEPS = ['Extract JD', 'Score fit', 'Generate CV', 'Cover letter', 'ATS check', 'Save']

const EMOJIS = ['📄','✍️','🔍','🧠','💼','🎯','✅','📊','🚀','💡','🤖','⚡','📝','🎨','💻','🌟','🏆','🔧','🧩','🎲','🦾','🛸','🔮','🪄']
const QUIPS = [
  'Reading between the lines…',
  'Consulting the oracle…',
  'Matching your vibe to the JD…',
  'Teaching AI to brag for you…',
  'Crafting the perfect humble-brag…',
  'Checking your ATS score…',
  'Making your CV look effortless…',
  'Convincing the algorithm you\'re great…',
  'Polishing bullets…',
  'This is the way…',
  'Almost there, hang tight…',
  'Finding the keywords they\'re hiding…',
]

function EmojiLoader({ step }: { step: number }) {
  const [emoji, setEmoji] = useState(() => EMOJIS[Math.floor(Math.random() * EMOJIS.length)])
  const [quip, setQuip] = useState(() => QUIPS[Math.floor(Math.random() * QUIPS.length)])
  const [fade, setFade] = useState(true)

  useEffect(() => {
    const id = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setEmoji(EMOJIS[Math.floor(Math.random() * EMOJIS.length)])
        setQuip(QUIPS[Math.floor(Math.random() * QUIPS.length)])
        setFade(true)
      }, 150)
    }, 1800)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="space-y-4 py-2">
      <div className="flex flex-col items-center gap-2">
        <span
          style={{ transition: 'opacity 0.15s ease', opacity: fade ? 1 : 0, fontSize: '3rem', lineHeight: 1 }}
        >
          {emoji}
        </span>
        <p style={{ transition: 'opacity 0.15s ease', opacity: fade ? 1 : 0 }}
          className="text-sm text-muted-foreground text-center min-h-[20px]">
          {quip}
        </p>
      </div>
      <div className="space-y-1.5">
        {STEPS.map((s, i) => (
          <div key={s} className={`flex items-center gap-2 text-sm transition-colors ${i <= step ? 'text-foreground' : 'text-muted-foreground'}`}>
            <span className="w-4 text-center">{i < step ? '✓' : i === step ? '⟳' : '○'}</span>
            {s}
          </div>
        ))}
      </div>
    </div>
  )
}

export function RunModal({ open, onOpenChange, initialJdText = '' }: RunModalProps) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const [jdText, setJdText] = useState(initialJdText)

  useEffect(() => {
    if (open) setJdText(initialJdText)
  }, [open, initialJdText])
  const [tweakInstructions, setTweakInstructions] = useState('')
  const [skipInterview, setSkipInterview] = useState(false)
  const [modalState, setModalState] = useState<ModalState>('idle')
  const [gateMessage, setGateMessage] = useState('')
  const [result, setResult] = useState<Awaited<ReturnType<typeof api.runPipeline>> | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [currentStep, setCurrentStep] = useState(0)

  const mutation = useMutation({
    mutationFn: (body: RunPipelineBody) => api.runPipeline(body),
    onMutate: () => {
      setModalState('running')
      const interval = setInterval(() => {
        setCurrentStep(s => s < STEPS.length - 1 ? s + 1 : s)
      }, 8000)
      return { interval }
    },
    onSuccess: (data, _vars, ctx) => {
      clearInterval((ctx as { interval: ReturnType<typeof setInterval> }).interval)
      setCurrentStep(STEPS.length - 1)
      setResult(data)
      setModalState('success')
      void queryClient.invalidateQueries({ queryKey: ['applications'] })
    },
    onError: (err, _vars, ctx) => {
      clearInterval((ctx as { interval: ReturnType<typeof setInterval> }).interval)
      if (err instanceof ApiError && err.status === 422) {
        setGateMessage(err.message)
        setModalState('gate')
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Unknown error')
        setModalState('error')
      }
    },
  })

  function submit(force = false) {
    setCurrentStep(0)
    mutation.mutate({ jdText, tweakInstructions: tweakInstructions || undefined, skipInterview, forceProceed: force })
  }

  function reset() {
    setJdText('')
    setTweakInstructions('')
    setSkipInterview(false)
    setModalState('idle')
    setGateMessage('')
    setResult(null)
    setErrorMsg('')
    setCurrentStep(0)
  }

  function close() {
    reset()
    onOpenChange(false)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={close} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">New Application</h2>
          <button onClick={close} className="text-muted-foreground hover:text-foreground text-xl leading-none">×</button>
        </div>

        {modalState === 'idle' && (
          <>
            <div>
              <label className="text-sm font-medium block mb-1">Job description *</label>
              <textarea
                className="w-full border rounded-md p-2.5 text-sm bg-background resize-none min-h-[160px] focus:outline-none focus:ring-1 focus:ring-ring"
                placeholder="Paste the full job description here (min 100 characters)…"
                value={jdText}
                onChange={e => setJdText(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">{jdText.length} chars</p>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Tweak instructions (optional)</label>
              <input
                className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                placeholder="e.g. Emphasise TypeScript skills"
                value={tweakInstructions}
                onChange={e => setTweakInstructions(e.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={skipInterview} onChange={e => setSkipInterview(e.target.checked)} />
              Skip interview gap questions
            </label>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={close} className="px-4 py-2 text-sm border rounded-md hover:bg-muted">Cancel</button>
              <button
                onClick={() => submit()}
                disabled={jdText.length < 100}
                className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:opacity-90 disabled:opacity-50"
              >
                Run pipeline
              </button>
            </div>
          </>
        )}

        {modalState === 'running' && <EmojiLoader step={currentStep} />}

        {modalState === 'gate' && (
          <div className="space-y-4">
            <div className="rounded-md bg-yellow-50 border border-yellow-200 p-3 text-sm text-yellow-800">{gateMessage}</div>
            <div className="flex gap-2 justify-end">
              <button onClick={close} className="px-4 py-2 text-sm border rounded-md hover:bg-muted">Cancel</button>
              <button onClick={() => submit(true)} className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:opacity-90">
                Run anyway
              </button>
            </div>
          </div>
        )}

        {modalState === 'success' && result && (
          <div className="space-y-3">
            <div className="rounded-md bg-green-50 border border-green-200 p-3">
              <p className="font-medium text-green-800">{result.record.company} — {result.record.role}</p>
              <div className="flex gap-3 mt-1 text-sm text-green-700">
                <span>Grade: {result.record.grade}</span>
                <span>ATS: {result.record.atsScore}</span>
                <span>Cost: ${result.cost.totalCostUsd.toFixed(3)}</span>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={close} className="px-4 py-2 text-sm border rounded-md hover:bg-muted">Close</button>
              <button
                onClick={() => { close(); void navigate({ to: '/applications/$id', params: { id: result.id } }) }}
                className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:opacity-90"
              >
                View Application →
              </button>
            </div>
          </div>
        )}

        {modalState === 'error' && (
          <div className="space-y-3">
            <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">{errorMsg}</div>
            <div className="flex gap-2 justify-end">
              <button onClick={close} className="px-4 py-2 text-sm border rounded-md hover:bg-muted">Cancel</button>
              <button onClick={() => { setModalState('idle') }} className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:opacity-90">
                Try again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
