import { useRef, useState, type PointerEvent } from 'react'
import { Eraser, ImagePlus, PenLine, Type } from 'lucide-react'
import { debug } from '../utils/debug'
import { ImageField, Text } from './Workspace'

export type SignatureMode = 'draw' | 'upload' | 'type'
type SignaturePadProps = {
  mode: SignatureMode
  setMode: (mode: SignatureMode) => void
  drawing: string
  setDrawing: (value: string) => void
  image: string
  setImage: (value: string) => void
  typedName: string
  setTypedName: (value: string) => void
  date: string
  setDate: (value: string) => void
}

export default function SignaturePad({ mode, setMode, drawing, setDrawing, image, setImage, typedName, setTypedName, date, setDate }: SignaturePadProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const active = useRef<number | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const node = event.currentTarget
    const rect = node.getBoundingClientRect()
    return { x: (event.clientX - rect.left) * node.width / rect.width, y: (event.clientY - rect.top) * node.height / rect.height }
  }
  function finish(event: PointerEvent<HTMLCanvasElement>) {
    if (active.current !== event.pointerId) return
    active.current = null
    setDrawing(event.currentTarget.toDataURL('image/png'))
    debug('Signature updated')
  }
  return <div className="signature-control">
    <p id="signature-instructions">Choose how to create your signature.</p>
    <div className="signature-modes" role="group" aria-label="Choose a signature method">
      <button type="button" className={`button ${mode === 'draw' ? 'primary' : 'secondary'}`} aria-pressed={mode === 'draw'} onClick={() => setMode('draw')}><PenLine size={16} /> Draw</button>
      <button type="button" className={`button ${mode === 'upload' ? 'primary' : 'secondary'}`} aria-pressed={mode === 'upload'} onClick={() => setMode('upload')}><ImagePlus size={16} /> Upload</button>
      <button type="button" className={`button ${mode === 'type' ? 'primary' : 'secondary'}`} aria-pressed={mode === 'type'} onClick={() => setMode('type')}><Type size={16} /> Type name</button>
    </div>
    <p className="signature-method-help" hidden={mode !== 'draw'}>Draw with a mouse, pen, or touch.</p>
    <div hidden={mode !== 'draw'}>
    <canvas ref={canvas} width={900} height={300} aria-label="Creator signature drawing pad" aria-describedby="signature-instructions"
      onPointerDown={event => {
        if (event.button !== 0 || active.current !== null) return
        const ctx = event.currentTarget.getContext('2d')
        if (!ctx) {
          debug('Signature canvas unavailable', 'error')
          setUnavailable(true)
          return
        }
        event.currentTarget.setPointerCapture(event.pointerId)
        active.current = event.pointerId
        const { x, y } = point(event)
        ctx.strokeStyle = '#171a28'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(x, y)
      }}
      onPointerMove={event => {
        if (active.current !== event.pointerId) return
        const ctx = event.currentTarget.getContext('2d')
        if (!ctx) return
        const { x, y } = point(event)
        ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y)
      }}
      onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>Drawing is not supported in this browser.</canvas>
    <button type="button" className="button secondary" disabled={!drawing} onClick={() => {
      const node = canvas.current
      if (node) node.getContext('2d')?.clearRect(0, 0, node.width, node.height)
      setDrawing('')
      debug('Signature cleared')
    }}><Eraser size={16} /> Clear signature</button>
    </div>
    <div hidden={mode !== 'upload'}>
      <ImageField label="Upload signature image" value={image} set={setImage} />
      <p className="signature-method-help">Choose a PNG, JPEG or WebP under 10 MB. The image is processed on this device.</p>
    </div>
    <div hidden={mode !== 'type'}>
      <Text label="Type your signature name" value={typedName} set={setTypedName} max={80} placeholder="Enter your name" />
      <p className="signature-method-help">Your name is shown in a script style.</p>
    </div>
    <Text label="Signature date" type="date" value={date} set={setDate} />
    {unavailable && <p className="error" role="alert">Drawing is unavailable. You can sign the exported PDF separately.</p>}
  </div>
}
