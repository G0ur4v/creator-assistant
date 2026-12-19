import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy, RenderTask } from 'pdfjs-dist'
import { ChevronLeft, ChevronRight, Download, MoveDiagonal, Undo2 } from 'lucide-react'
import SignaturePad, { type SignatureMode } from '../components/SignaturePad'
import { Field, Guide, Section } from '../components/Workspace'
import { debug } from '../utils/debug'
import { download } from '../utils/export'
import { moveSignature, resizeSignature, signatureBox, toPdfStamp, type SignatureBox } from '../utils/pdfPlacement'
import { makeStamp, openPdf, signPdf, type SignatureStamp } from '../utils/pdfSigner'

type Viewport = ReturnType<PDFPageProxy['getViewport']>
type OpenDocument = { bytes: Uint8Array; pdf: PDFDocumentProxy }

function PdfPage({ pdf, page, stamps, canPlace, busy, place, update }: {
  pdf: PDFDocumentProxy; page: number; stamps: SignatureStamp[]; canPlace: boolean; busy: boolean
  place: (x: number, y: number, viewport: Viewport) => void
  update: (index: number, box: SignatureBox, viewport: Viewport) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const gesture = useRef<{ pointer: number; x: number; y: number; box: SignatureBox }>(null)
  const [viewport, setViewport] = useState<Viewport>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    let render: RenderTask | undefined
    void (async () => {
      try {
        const source = await pdf.getPage(page)
        const node = canvas.current
        if (!active || !node) return
        const size = source.getViewport({ scale: 1 })
        const view = source.getViewport({ scale: 1600 / Math.max(size.width, size.height) })
        node.width = Math.ceil(view.width)
        node.height = Math.ceil(view.height)
        render = source.render({ canvas: node, viewport: view })
        await render.promise
        if (active) setViewport(view)
      } catch {
        if (active) {
          debug('PDF page render failed', 'error')
          setFailed(true)
        }
      }
    })()
    return () => { active = false; render?.cancel() }
  }, [pdf, page])

  return <>
    {failed ? <p className="error" role="alert">This page could not be displayed. Try another page or PDF.</p> :
      !viewport && <p role="status">Rendering PDF page…</p>}
    <div className="pdf-page" hidden={!viewport}
      style={viewport && { width: `min(100%, ${68 * viewport.width / viewport.height}vh)`, aspectRatio: `${viewport.width} / ${viewport.height}` }}>
      <canvas ref={canvas} aria-label={`PDF page ${page}`} />
      <button className="pdf-place" type="button" disabled={!canPlace}
        aria-label={`Place signature on page ${page}. Press Enter to place it at the center.`}
        onClick={event => {
          if (!viewport) return
          const rect = event.currentTarget.getBoundingClientRect()
          place(event.detail ? (event.clientX - rect.left) / rect.width : 0.5,
            event.detail ? (event.clientY - rect.top) / rect.height : 0.5, viewport)
        }} />
      {viewport && stamps.map((stamp, index) => {
        if (stamp.page !== page) return null
        const { image, box } = stamp
        function controls(transform: typeof moveSignature) {
          function finish(event: PointerEvent<HTMLButtonElement>) {
            if (gesture.current?.pointer === event.pointerId) gesture.current = null
          }
          return {
            onPointerDown(event: PointerEvent<HTMLButtonElement>) {
              if (busy || event.button !== 0 || gesture.current) return
              event.currentTarget.setPointerCapture(event.pointerId)
              gesture.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, box }
            },
            onPointerMove(event: PointerEvent<HTMLButtonElement>) {
              const start = gesture.current
              const rect = canvas.current?.getBoundingClientRect()
              if (!viewport || !rect?.width || !rect.height || start?.pointer !== event.pointerId || busy) return
              update(index, transform(start.box, viewport, {
                x: (event.clientX - start.x) * viewport.width / rect.width,
                y: (event.clientY - start.y) * viewport.height / rect.height,
              }), viewport)
            },
            onPointerUp: finish, onPointerCancel: finish, onLostPointerCapture: finish,
          }
        }
        const keys = (event: React.KeyboardEvent<HTMLButtonElement>, resizing: boolean) => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
          event.preventDefault()
          const step = Math.min(viewport.width, viewport.height) * (event.shiftKey ? 0.025 : 0.005)
          const x = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0
          const y = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0
          const direction = Math.sign(x + y)
          update(index, resizing ? resizeSignature(box, viewport, {
            x: direction * step, y: direction * step,
          }) : moveSignature(box, viewport, { x, y }), viewport)
        }
        return <div key={index} className="pdf-stamp" style={{
          left: `${box.x / viewport.width * 100}%`, top: `${box.y / viewport.height * 100}%`,
          width: `${box.width / viewport.width * 100}%`, height: `${box.height / viewport.height * 100}%`,
        }}>
          <button type="button" className="pdf-stamp-move" disabled={busy} aria-label={`Move signature ${index + 1} with arrow keys`}
            {...controls(moveSignature)} onKeyDown={event => keys(event, false)}><img src={image} alt="" draggable={false} /></button>
          <button type="button" className="pdf-stamp-resize" disabled={busy} aria-label={`Resize signature ${index + 1} with arrow keys`}
            {...controls(resizeSignature)} onKeyDown={event => keys(event, true)}><MoveDiagonal size={14} aria-hidden="true" /></button>
        </div>
      })}
    </div>
  </>
}

export default function PdfSigner() {
  const [file, setFile] = useState<File>()
  const [opened, setOpened] = useState<OpenDocument>()
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [stamps, setStamps] = useState<SignatureStamp[]>([])
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<SignatureMode>('draw')
  const [drawing, setDrawing] = useState('')
  const [image, setImage] = useState('')
  const [typedName, setTypedName] = useState('')
  const [signatureDate, setSignatureDate] = useState('')
  const signature = { draw: drawing, upload: image, type: typedName.trim() }[mode]

  useEffect(() => {
    if (!file) return
    let active = true
    let task: PDFDocumentLoadingTask | undefined
    let passwordRequired = false
    void (async () => {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer())
        if (!active) return
        task = await openPdf(bytes)
        if (!active) { await task.destroy(); return }
        task.onPassword = () => {
          passwordRequired = true
          void task?.destroy().catch(() => debug('PDF cleanup failed', 'warn'))
        }
        const pdf = await task.promise
        if (active) {
          setOpened({ bytes, pdf })
          debug('PDF opened locally')
        }
      } catch {
        if (active) {
          debug('PDF load failed', 'warn')
          setLoadError(passwordRequired ? 'Password-protected PDFs are not supported. Choose an unlocked copy.' :
            'Could not open this PDF. Choose a valid, unlocked PDF.')
        }
      }
    })()
    return () => {
      active = false
      if (!passwordRequired) void task?.destroy().catch(() => debug('PDF cleanup failed', 'warn'))
    }
  }, [file])

  async function place(x: number, y: number, viewport: Viewport) {
    if (busy || !signature) return
    setBusy(true)
    setError('')
    setStatus('')
    try {
      const stamp = await makeStamp(signature, mode === 'type', signatureDate)
      const box = signatureBox({ x, y }, viewport, stamp)
      const pdf = toPdfStamp(box, (px, py) => viewport.convertToPdfPoint(px, py))
      setStamps(current => [...current, { page, image: stamp.image, box, pdf }])
      setStatus(`Signature placed on page ${page}.`)
      debug('PDF signature placed')
    } catch {
      debug('PDF signature preparation failed', 'warn')
      setError('Could not place the signature. Make sure it is not blank, then try again.')
    } finally { setBusy(false) }
  }

  async function save() {
    if (!opened || !file || !stamps.length || busy) return
    setBusy(true)
    setError('')
    setStatus('Preparing signed PDF…')
    try {
      const signed = await signPdf(opened.bytes, stamps)
      download(signed, `${file.name.replace(/\.pdf$/i, '')}-signed.pdf`)
      setStatus('Signed PDF download prepared.')
      debug('Signed PDF download prepared')
    } catch {
      debug('Signed PDF export failed', 'error')
      setStatus('')
      setError('Could not save this PDF. Try an unlocked, editable copy of the original.')
    } finally { setBusy(false) }
  }

  return <>
    <div className="tool-intro"><span className="eyebrow">CREATOR TOOLKIT</span><h1>PDF Signer</h1><p>Place your signature on an existing PDF and download a signed copy. Your file stays on this device.</p></div>
    <div className="workspace">
      <div className="editor" aria-label="PDF signing controls">
        <Section title="1. Open a PDF">
          <Field label="Choose a PDF"><input type="file" accept=".pdf,application/pdf" disabled={busy} onChange={event => {
            const selected = event.target.files?.[0]
            event.target.value = ''
            if (!selected) return
            setOpened(undefined); setStamps([]); setPage(1); setError(''); setStatus('')
            if (selected.size > 50 * 1024 * 1024 || !selected.size) {
              setFile(undefined)
              setLoadError('Choose a non-empty PDF no larger than 50 MB.')
              return
            }
            setLoadError('')
            setFile(selected)
          }} /></Field>
          {file && <p className="pdf-filename">{file.name}</p>}
          {file && !opened && !loadError && <p role="status">Opening PDF…</p>}
          {loadError && <p className="error" role="alert">{loadError}</p>}
        </Section>
        <Section title="2. Create your signature">
          <SignaturePad mode={mode} setMode={setMode} drawing={drawing} setDrawing={setDrawing}
            image={image} setImage={setImage} typedName={typedName} setTypedName={setTypedName}
            date={signatureDate} setDate={setSignatureDate} />
        </Section>
      </div>
      <section className="preview-panel" aria-label="PDF preview">
        <div className="preview-toolbar">
          <h2>3. Place and download</h2>
          <div className="export-actions">
            <button type="button" className="button secondary" disabled={!stamps.length || busy} onClick={() => {
              const last = stamps.at(-1)
              if (!last) return
              setPage(last.page); setStamps(stamps.slice(0, -1)); setError(''); setStatus(`Last signature removed from page ${last.page}.`)
            }}><Undo2 size={16} /> Undo last</button>
            <button type="button" className="button primary" disabled={!stamps.length || busy} onClick={() => void save()}><Download size={16} /> Download signed PDF</button>
          </div>
        </div>
        <p className="export-status">{opened ? signature ? 'Click or tap to place your signature. Drag it to move it, or drag its corner handle to resize.' : 'Create a signature before placing it on the page.' : 'Choose a PDF to see its pages here.'}</p>
        {error && <p className="export-status error" role="alert">{error}</p>}
        {status && <p className="export-status" role="status">{status}</p>}
        {opened && <>
          <div className="pdf-pagination">
            <button type="button" className="button secondary icon-button" aria-label="Previous page" disabled={page === 1 || busy} onClick={() => setPage(page - 1)}><ChevronLeft size={17} /></button>
            <span>Page {page} of {opened.pdf.numPages}</span>
            <button type="button" className="button secondary icon-button" aria-label="Next page" disabled={page === opened.pdf.numPages || busy} onClick={() => setPage(page + 1)}><ChevronRight size={17} /></button>
          </div>
          <div className="preview-stage"><PdfPage key={page} pdf={opened.pdf} page={page} stamps={stamps} busy={busy}
            canPlace={Boolean(signature) && !busy} place={(x, y, viewport) => void place(x, y, viewport)}
            update={(index, box, viewport) => {
              const pdf = toPdfStamp(box, (x, y) => viewport.convertToPdfPoint(x, y))
              setStamps(current => current.map((stamp, i) => i === index ? { ...stamp, box, pdf } : stamp))
            }} /></div>
        </>}
      </section>
    </div>
    <Guide title="Signing a PDF privately" entries={[
      { question: 'Can I sign more than one page?', answer: 'Yes. Choose any page and click or tap to place a signature. Drag the signature to move it, or drag its corner handle to resize it. You can also focus either control and use the arrow keys. Undo last removes the most recently placed signature.' },
      { question: 'Does this verify my identity or digitally certify the file?', answer: 'No. The signer adds a visible mark to a copy of the PDF. It does not create a certificate-based digital signature or an audit trail. Editing a PDF can invalidate existing digital signatures.' },
    ]} />
  </>
}
