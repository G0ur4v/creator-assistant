import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PDFDocument } from 'pdf-lib'
import { appendPdfPages, readPdfAttachment } from '../src/utils/pdfMerge.ts'

test('a selected insights PDF keeps its page order after the kit page', async () => {
  const kit = await PDFDocument.create()
  kit.addPage([595, 842])
  const attachment = await PDFDocument.create()
  attachment.addPage([300, 400])
  attachment.addPage([400, 300])
  const file = new File([new Uint8Array(await attachment.save())], 'insights.pdf', { type: 'application/pdf' })
  const report = await readPdfAttachment(file)

  assert.equal(report.pageCount, 2)
  const result = await appendPdfPages(await kit.save(), report.bytes)
  const merged = await PDFDocument.load(result)
  assert.deepEqual(merged.getPages().map(page => page.getSize()), [
    { width: 595, height: 842 },
    { width: 300, height: 400 },
    { width: 400, height: 300 },
  ])
})

test('attachments reject a non-PDF and a PDF with no pages', async () => {
  await assert.rejects(readPdfAttachment(new File(['not a PDF'], 'invalid.pdf', { type: 'application/pdf' })))
  const empty = await PDFDocument.create()
  const file = new File([new Uint8Array(await empty.save({ addDefaultPage: false }))], 'empty.pdf', { type: 'application/pdf' })
  await assert.rejects(readPdfAttachment(file), /PDF has no pages/)
})
