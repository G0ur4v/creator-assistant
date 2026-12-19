import { AlertCircle, Download, FileImage, Eye, ImagePlus } from 'lucide-react'
import { useId, useRef, useState, type ReactNode } from 'react'
import { debug } from '../utils/debug'
import { exportDocument, readLocalImage } from '../utils/export'
import { currencies } from '../utils/math'
import type { Currency } from '../types'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>
}

export function Text({ label, value, set, placeholder, type = 'text', max = 120 }: {
  label: string; value: string; set: (value: string) => void; placeholder?: string; type?: string; max?: number
}) {
  return <Field label={label}><input type={type} value={value} maxLength={max} placeholder={placeholder} onChange={event => set(event.target.value)} /></Field>
}

export function Area({ label, value, set, placeholder, max = 500 }: {
  label: string; value: string; set: (value: string) => void; placeholder?: string; max?: number
}) {
  return <Field label={label}><textarea value={value} maxLength={max} placeholder={placeholder} onChange={event => set(event.target.value)} rows={3} /></Field>
}

export function NumberField({ label, value, set, max = 100, step = 1, slider = false }: {
  label: string; value: number; set: (value: number) => void; max?: number; step?: number; slider?: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const normalize = (raw: string) => {
    const bounded = Math.max(0, Math.min(max, Number(raw) || 0))
    return step === 1 ? Math.round(bounded) : Math.round(bounded * 100) / 100
  }
  return <div className="number-field"><Field label={label}>
    <input type="number" min={0} max={max} step={step} value={editing ? draft : value}
      onFocus={() => { setDraft(String(value)); setEditing(true) }}
      onChange={event => { setDraft(event.target.value); set(normalize(event.target.value)) }}
      onBlur={() => setEditing(false)} />
  </Field>{slider && <input type="range" aria-label={`${label} slider`} min={0} max={max} step={step} value={value} onChange={event => set(normalize(event.target.value))} />}</div>
}

export function CurrencyField({ value, set }: { value: Currency; set: (value: Currency) => void }) {
  const symbols = { INR: '₹', USD: '$', EUR: '€', GBP: '£' }
  return <Field label="Currency"><select value={value} onChange={event => {
    const selected = currencies.find(currency => currency === event.target.value)
    if (selected) set(selected)
  }}>{currencies.map(currency => <option key={currency} value={currency}>{currency} ({symbols[currency]})</option>)}</select></Field>
}

export function Toggle({ label, checked, set }: { label: string; checked: boolean; set: (value: boolean) => void }) {
  return <label className="toggle"><input type="checkbox" checked={checked} onChange={event => set(event.target.checked)} />{label}</label>
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="editor-section"><h2>{title}</h2><div className="grid gap-3">{children}</div></section>
}

export function ImageField({ label, value, set }: { label: string; value: string; set: (value: string) => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const id = useId()
  return <div className="image-field">
    {value && <img src={value} alt="" />}
    <label htmlFor={id} className="button secondary"><ImagePlus size={16} />{label}</label>
    <input className="visually-hidden" id={id} type="file" accept="image/png,image/jpeg,image/webp" disabled={busy}
      onChange={async event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file) return
        setBusy(true)
        setError('')
        try {
          set(await readLocalImage(file))
          debug('Local image processed')
        } catch {
          debug('Local image processing failed', 'warn')
          setError('Could not load this image. Choose a valid PNG, JPEG or WebP under 10 MB.')
        } finally { setBusy(false) }
      }} />
    {value && <button className="text-button" type="button" disabled={busy} onClick={() => { set(''); setError('') }}>Remove image</button>}
    {busy && <span role="status">Processing image…</span>}
    {error && <span className="error" role="alert">{error}</span>}
  </div>
}

export function Workspace({ title, description, editor, children, filename, png = false, singlePage = false, pdfAttachment, pdfAttachmentPending = false }: {
  title: string; description: string; editor: ReactNode; children: ReactNode; filename: string; png?: boolean; singlePage?: boolean
  pdfAttachment?: Uint8Array; pdfAttachmentPending?: boolean
}) {
  const preview = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<{ text: string; error: boolean }>()
  async function save(format: 'pdf' | 'png') {
    if (!preview.current || busy || (format === 'pdf' && pdfAttachmentPending)) return
    setBusy(true)
    setStatus(undefined)
    try {
      await exportDocument(preview.current, filename, format, singlePage, format === 'pdf' ? pdfAttachment : undefined)
      setStatus({ text: `${format.toUpperCase()} download prepared.`, error: false })
    } catch {
      debug(`${format} export failed`, 'error')
      setStatus({ text: format === 'pdf' && pdfAttachment
        ? 'Could not export with the attached PDF. Try again, or replace or remove the attachment.'
        : 'Could not export. Try again, or use your browser’s Print option for PDF.', error: true })
    } finally { setBusy(false) }
  }
  return <>
    <div className="tool-intro"><span className="eyebrow">CREATOR TOOLKIT</span><h1>{title}</h1><p>{description}</p></div>
    <div className="workspace">
      <div className="editor" aria-label="Editor">{editor}</div>
      <section className="preview-panel" aria-label="Live preview">
        <div className="preview-toolbar"><h2><Eye size={17} /> Live preview</h2><div className="export-actions">
          {png && <button className="button secondary" disabled={busy} onClick={() => void save('png')}><FileImage size={16} /> Download PNG</button>}
          <button className="button primary" disabled={busy || pdfAttachmentPending} onClick={() => void save('pdf')}><Download size={16} /> Download PDF</button>
        </div></div>
        {busy && <p className="export-status" role="status">Preparing your download…</p>}
        {status && <p className={`export-status ${status.error ? 'error' : ''}`} role={status.error ? 'alert' : 'status'}>{status.error && <AlertCircle size={16} />}{status.text}</p>}
        <div className="preview-stage"><div ref={preview} className="document">{children}</div></div>
      </section>
    </div>
  </>
}

export function AdSlot() {
  return <aside className="ad-slot" aria-label="Advertisement placeholder">ADVERTISEMENT PLACEHOLDER <span>No ads or trackers are loaded.</span></aside>
}

export function Guide({ title, entries }: { title: string; entries: { question: string; answer: string }[] }) {
  return <><AdSlot /><section className="guide"><span className="eyebrow">FIELD GUIDE</span><h2>{title}</h2>
    {entries.map(entry => <details key={entry.question}><summary>{entry.question}</summary><p>{entry.answer}</p></details>)}
  </section></>
}
