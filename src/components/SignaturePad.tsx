import { useRef, useState, type PointerEvent } from 'react'
import { Eraser } from 'lucide-react'
import { debug } from '../utils/debug'

export default function SignaturePad({ value, set }: { value: string; set: (value: string) => void }) {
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
    set(event.currentTarget.toDataURL('image/png'))
    debug('Signature updated')
  }
  return <div className="signature-control">
    <p id="signature-instructions">Draw with a mouse, pen, or touch. You can also sign the downloaded PDF separately.</p>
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
    <button className="button secondary" disabled={!value} onClick={() => {
      const node = canvas.current
      if (node) node.getContext('2d')?.clearRect(0, 0, node.width, node.height)
      set('')
      debug('Signature cleared')
    }}><Eraser size={16} /> Clear signature</button>
    {unavailable && <p className="error" role="alert">Drawing is unavailable. You can sign the exported PDF separately.</p>}
  </div>
}
