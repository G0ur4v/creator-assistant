export const pdfAttachmentMaxMb = 20

export async function readPdfAttachment(file: File) {
  const { PDFDocument } = await import('pdf-lib')
  const bytes = new Uint8Array(await file.arrayBuffer())
  const document = await PDFDocument.load(bytes, { updateMetadata: false })
  const pageCount = document.getPageCount()
  if (!pageCount) throw new Error('PDF has no pages')
  return { name: file.name, bytes, pageCount }
}

export async function appendPdfPages(base: Uint8Array, attachment: Uint8Array) {
  const { PDFDocument } = await import('pdf-lib')
  const document = await PDFDocument.load(base, { updateMetadata: false })
  const source = await PDFDocument.load(attachment, { updateMetadata: false })
  const pages = await document.copyPages(source, source.getPageIndices())
  pages.forEach(page => document.addPage(page))
  return new Uint8Array(await document.save())
}
