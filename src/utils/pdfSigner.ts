import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { signatureBox, toPdfStamp } from './pdfPlacement'

export async function openPdf(bytes: Uint8Array) {
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist')
  GlobalWorkerOptions.workerSrc = workerUrl
  return getDocument({ data: bytes.slice(), useSystemFonts: true, useWasm: false, stopAtErrors: true })
}

export type SignatureStamp = {
  page: number
  image: string
  box: ReturnType<typeof signatureBox>
  pdf: ReturnType<typeof toPdfStamp>
}

const scriptFont = '"Segoe Script", "Bradley Hand", cursive'

export async function makeStamp(value: string, typed: boolean, date = '') {
  let canvas = document.createElement('canvas')
  let ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Signature canvas unavailable')
  if (typed) {
    const font = `italic 90px ${scriptFont}`
    ctx.font = font
    canvas.width = Math.ceil(ctx.measureText(value).width) + 32
    canvas.height = 144
    ctx.font = font
    ctx.fillStyle = '#171a28'
    ctx.textBaseline = 'middle'
    ctx.fillText(value, 16, 72)
  } else {
    const image = new Image()
    image.src = value
    await image.decode()
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    ctx.drawImage(image, 0, 0)
  }

  if (date) {
    ctx.font = '28px Arial'
    const dateWidth = Math.ceil(ctx.measureText(date).width) + 32
    const signature = document.createElement('canvas')
    signature.width = canvas.width
    signature.height = canvas.height
    const signatureContext = signature.getContext('2d')
    if (!signatureContext) throw new Error('Signature canvas unavailable')
    signatureContext.drawImage(canvas, 0, 0)
    canvas = document.createElement('canvas')
    canvas.width = Math.max(signature.width, dateWidth)
    canvas.height = signature.height + 48
    const combinedContext = canvas.getContext('2d', { willReadFrequently: true })
    if (!combinedContext) throw new Error('Signature canvas unavailable')
    ctx = combinedContext
    combinedContext.drawImage(signature, (canvas.width - signature.width) / 2, 0)
    combinedContext.font = '28px Arial'
    combinedContext.fillStyle = '#171a28'
    combinedContext.textAlign = 'center'
    combinedContext.textBaseline = 'middle'
    combinedContext.fillText(date, canvas.width / 2, signature.height + 24)
  }

  // Trim transparent space so clicking places the visible signature, not the drawing pad.
  const { width, height } = canvas
  const { data } = ctx.getImageData(0, 0, width, height)
  let left = width, top = height, right = -1, bottom = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!data[(y * width + x) * 4 + 3]) continue
      left = Math.min(left, x); right = Math.max(right, x)
      top = Math.min(top, y); bottom = Math.max(bottom, y)
    }
  }
  if (right < 0) throw new Error('Signature is blank')
  const cropped = document.createElement('canvas')
  cropped.width = right - left + 1
  cropped.height = bottom - top + 1
  const output = cropped.getContext('2d')
  if (!output) throw new Error('Signature canvas unavailable')
  output.drawImage(canvas, left, top, cropped.width, cropped.height, 0, 0, cropped.width, cropped.height)
  return { image: cropped.toDataURL('image/png'), width: cropped.width, height: cropped.height }
}

export async function signPdf(bytes: Uint8Array, stamps: SignatureStamp[]) {
  const { PDFDocument, degrees } = await import('pdf-lib')
  const document = await PDFDocument.load(bytes, { updateMetadata: false })
  const pages = document.getPages()
  const images = new Map<string, Awaited<ReturnType<typeof document.embedPng>>>()
  for (const { page, image, pdf: { angle, ...box } } of stamps) {
    let embedded = images.get(image)
    if (!embedded) {
      embedded = await document.embedPng(image)
      images.set(image, embedded)
    }
    pages[page - 1].drawImage(embedded, { ...box, rotate: degrees(angle) })
  }
  const signed = await document.save({ updateFieldAppearances: false })
  return new Blob([new Uint8Array(signed)], { type: 'application/pdf' })
}
