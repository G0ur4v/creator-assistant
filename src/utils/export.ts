import { debug } from './debug'
import { appendPdfPages } from './pdfMerge'

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

export async function exportDocument(node: HTMLElement, filename: string, format: 'pdf' | 'png', singlePage: boolean, pdfAttachment?: Uint8Array) {
  debug(`Starting ${format} export`)
  const { default: html2canvas } = await import('html2canvas')
  const canvas = await html2canvas(node, {
    scale: 3, logging: false, backgroundColor: null,
    windowWidth: Math.max(window.innerWidth, 1000),
    onclone: (_, clonedNode) => {
      clonedNode.style.width = '700px'
      clonedNode.style.maxWidth = 'none'
    },
  })
  if (!canvas.width || !canvas.height) throw new Error('Empty export')
  if (format === 'png') {
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve))
    if (!blob) throw new Error('PNG encoding failed')
    download(blob, `${filename}.png`)
  } else {
    const { jsPDF } = await import('jspdf')
    const pdf = new jsPDF({ format: 'a4', unit: 'mm', compress: true })
    const width = 186
    const height = 273
    const rows = Math.floor(height * canvas.width / width)
    if (singlePage || canvas.height <= rows) {
      const ratio = Math.min(width / canvas.width, height / canvas.height)
      const w = canvas.width * ratio
      pdf.addImage(canvas, 'PNG', (210 - w) / 2, 12, w, canvas.height * ratio, undefined, 'FAST')
    } else {
      const slice = document.createElement('canvas')
      slice.width = canvas.width
      const ctx = slice.getContext('2d')
      if (!ctx) throw new Error('PDF canvas unavailable')
      // Prefer blank horizontal gutters near page boundaries to avoid cutting text rows.
      const source = canvas.getContext('2d')
      for (let y = 0; y < canvas.height;) {
        let count = Math.min(rows, canvas.height - y)
        if (source && y + count < canvas.height) {
          const scan = Math.min(180, count)
          const pixels = source.getImageData(0, y + count - scan, canvas.width, scan).data
          for (let line = scan - 1; line >= 0; line--) {
            const start = line * canvas.width * 4
            let blank = true
            for (let x = start; x < start + canvas.width * 4; x += 4) {
              if (pixels[x + 3] && (pixels[x] < 250 || pixels[x + 1] < 250 || pixels[x + 2] < 250)) { blank = false; break }
            }
            if (blank) { count -= scan - line; break }
          }
        }
        slice.height = count
        ctx.drawImage(canvas, 0, y, canvas.width, count, 0, 0, canvas.width, count)
        if (y) pdf.addPage()
        pdf.addImage(slice, 'PNG', 12, 12, width, count * width / canvas.width, undefined, 'FAST')
        y += count
      }
    }
    if (pdfAttachment) {
      const merged = await appendPdfPages(new Uint8Array(pdf.output('arraybuffer')), pdfAttachment)
      download(new Blob([merged], { type: 'application/pdf' }), `${filename}.pdf`)
    } else {
      download(pdf.output('blob'), `${filename}.pdf`)
    }
  }
  debug(`${format} download prepared`)
}

export async function readLocalImage(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error('Choose a PNG, JPEG or WebP under 10 MB.')
  }
  const bitmap = await createImageBitmap(file)
  try {
    const ratio = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio))
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Image processing is unavailable.')
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.85)
  } finally {
    bitmap.close()
  }
}
