import { useState } from 'react'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

// Mirrors CVContentSchema from core
export interface CVContact {
  name: string; title: string; email: string; phone: string
  location: string; linkedin?: string; github?: string; website?: string
}
export interface CVExperience {
  role: string; company: string; location: string; period: string; bullets: string[]
}
export interface CVSkillCategory { category: string; skills: string }
export interface CVEducation {
  degree: string; institution: string; location?: string; period?: string; bullets?: string[]
}
export interface CVProject {
  name: string; role?: string; period?: string; bullets: string[]; url?: string
}
export interface CVContent {
  contact: CVContact
  summary: string
  experience: CVExperience[]
  skills: CVSkillCategory[]
  education?: CVEducation[]
  projects?: CVProject[]
}

interface Props {
  initial: CVContent
  onSave: (cv: CVContent) => Promise<unknown>
  saving: boolean
}

function Field({ label, value, onChange, textarea }: {
  label: string; value: string; onChange: (v: string) => void; textarea?: boolean
}) {
  const cls = "w-full border rounded-md px-2.5 py-1.5 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-ring"
  return (
    <div>
      <label className="text-xs text-muted-foreground block mb-1">{label}</label>
      {textarea
        ? <textarea className={cn(cls, 'resize-none min-h-[80px]')} value={value} onChange={e => onChange(e.target.value)} />
        : <input className={cls} value={value} onChange={e => onChange(e.target.value)} />
      }
    </div>
  )
}

function BulletsEditor({ bullets, onChange }: { bullets: string[]; onChange: (b: string[]) => void }) {
  return (
    <div className="space-y-1.5">
      {bullets.map((b, i) => (
        <div key={i} className="flex gap-1.5 items-start">
          <GripVertical size={14} className="text-muted-foreground mt-2 shrink-0" />
          <textarea
            className="flex-1 border rounded-md px-2.5 py-1.5 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-ring resize-none min-h-[56px]"
            value={b}
            onChange={e => { const n = [...bullets]; n[i] = e.target.value; onChange(n) }}
          />
          <button onClick={() => onChange(bullets.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-red-500 mt-2">
            <Trash2 size={13} />
          </button>
        </div>
      ))}
      <button
        onClick={() => onChange([...bullets, ''])}
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mt-1"
      >
        <Plus size={12} /> Add bullet
      </button>
    </div>
  )
}

export function CvEditor({ initial, onSave, saving }: Props) {
  const [cv, setCv] = useState<CVContent>(initial)

  function setContact(k: keyof CVContact, v: string) {
    setCv(c => ({ ...c, contact: { ...c.contact, [k]: v } }))
  }

  function setExp(i: number, patch: Partial<CVExperience>) {
    setCv(c => { const e = [...c.experience]; e[i] = { ...e[i], ...patch }; return { ...c, experience: e } })
  }

  function removeExp(i: number) {
    setCv(c => ({ ...c, experience: c.experience.filter((_, j) => j !== i) }))
  }

  function addExp() {
    setCv(c => ({ ...c, experience: [...c.experience, { role: '', company: '', location: '', period: '', bullets: [''] }] }))
  }

  function setSkill(i: number, patch: Partial<CVSkillCategory>) {
    setCv(c => { const s = [...c.skills]; s[i] = { ...s[i], ...patch }; return { ...c, skills: s } })
  }

  function removeSkill(i: number) {
    setCv(c => ({ ...c, skills: c.skills.filter((_, j) => j !== i) }))
  }

  function addSkill() {
    setCv(c => ({ ...c, skills: [...c.skills, { category: '', skills: '' }] }))
  }

  function setProject(i: number, patch: Partial<CVProject>) {
    const proj = cv.projects ?? []
    const updated = [...proj]; updated[i] = { ...updated[i], ...patch }
    setCv(c => ({ ...c, projects: updated }))
  }

  function removeProject(i: number) {
    setCv(c => ({ ...c, projects: (c.projects ?? []).filter((_, j) => j !== i) }))
  }

  function addProject() {
    setCv(c => ({ ...c, projects: [...(c.projects ?? []), { name: '', bullets: [''] }] }))
  }

  return (
    <div className="space-y-6 pb-6">
      {/* Contact */}
      <section className="rounded-lg border p-4 space-y-3">
        <h3 className="font-semibold text-sm">Contact</h3>
        <div className="grid grid-cols-2 gap-3">
          {(['name', 'title', 'email', 'phone', 'location', 'linkedin', 'github', 'website'] as (keyof CVContact)[]).map(k => (
            <Field key={k} label={k} value={(cv.contact[k] ?? '') as string} onChange={v => setContact(k, v)} />
          ))}
        </div>
      </section>

      {/* Summary */}
      <section className="rounded-lg border p-4 space-y-2">
        <h3 className="font-semibold text-sm">Summary</h3>
        <Field label="" value={cv.summary} onChange={v => setCv(c => ({ ...c, summary: v }))} textarea />
      </section>

      {/* Experience */}
      <section className="rounded-lg border p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Experience</h3>
          <button onClick={addExp} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <Plus size={13} /> Add entry
          </button>
        </div>
        {cv.experience.map((exp, i) => (
          <div key={i} className="border rounded-md p-3 space-y-3 relative">
            <button onClick={() => removeExp(i)} className="absolute top-2 right-2 text-muted-foreground hover:text-red-500">
              <Trash2 size={13} />
            </button>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Role" value={exp.role} onChange={v => setExp(i, { role: v })} />
              <Field label="Company" value={exp.company} onChange={v => setExp(i, { company: v })} />
              <Field label="Location" value={exp.location} onChange={v => setExp(i, { location: v })} />
              <Field label="Period" value={exp.period} onChange={v => setExp(i, { period: v })} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1.5">Bullets</label>
              <BulletsEditor bullets={exp.bullets} onChange={bullets => setExp(i, { bullets })} />
            </div>
          </div>
        ))}
      </section>

      {/* Skills */}
      <section className="rounded-lg border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Skills</h3>
          <button onClick={addSkill} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <Plus size={13} /> Add category
          </button>
        </div>
        {cv.skills.map((s, i) => (
          <div key={i} className="flex gap-2 items-start">
            <div className="w-40 shrink-0">
              <Field label="Category" value={s.category} onChange={v => setSkill(i, { category: v })} />
            </div>
            <div className="flex-1">
              <Field label="Skills (comma-separated)" value={s.skills} onChange={v => setSkill(i, { skills: v })} />
            </div>
            <button onClick={() => removeSkill(i)} className="text-muted-foreground hover:text-red-500 mt-5">
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </section>

      {/* Projects */}
      <section className="rounded-lg border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Projects <span className="text-muted-foreground font-normal">(optional)</span></h3>
          <button onClick={addProject} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <Plus size={13} /> Add project
          </button>
        </div>
        {(cv.projects ?? []).map((p, i) => (
          <div key={i} className="border rounded-md p-3 space-y-3 relative">
            <button onClick={() => removeProject(i)} className="absolute top-2 right-2 text-muted-foreground hover:text-red-500">
              <Trash2 size={13} />
            </button>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Name" value={p.name} onChange={v => setProject(i, { name: v })} />
              <Field label="Role" value={p.role ?? ''} onChange={v => setProject(i, { role: v })} />
              <Field label="Period" value={p.period ?? ''} onChange={v => setProject(i, { period: v })} />
              <Field label="URL" value={p.url ?? ''} onChange={v => setProject(i, { url: v })} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1.5">Bullets</label>
              <BulletsEditor bullets={p.bullets} onChange={bullets => setProject(i, { bullets })} />
            </div>
          </div>
        ))}
      </section>

      <div className="flex justify-end pt-2">
        <button
          onClick={() => onSave(cv)}
          disabled={saving}
          className="px-5 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:opacity-90 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save & re-render'}
        </button>
      </div>
    </div>
  )
}
