import assert from 'node:assert/strict'
import { test } from 'node:test'
import { moveSignature, resizeSignature, signatureBox, toPdfStamp } from '../src/utils/pdfPlacement.ts'

test('placement centers the stamp and keeps its aspect ratio at page edges', () => {
  const page = { width: 600, height: 800 }
  const image = { width: 300, height: 100 }
  assert.deepEqual(signatureBox({ x: 0.5, y: 0.5 }, page, image), { x: 225, y: 375, width: 150, height: 50 })
  assert.deepEqual(signatureBox({ x: 1, y: 0 }, page, image), { x: 450, y: 0, width: 150, height: 50 })
})

test('maps a rotated and offset PDF viewport back to PDF coordinates', () => {
  const stamp = toPdfStamp({ x: 50, y: 75, width: 100, height: 25 }, (x, y) => [y / 2 + 20, x / 2 + 10])
  assert.deepEqual(stamp, { x: 70, y: 35, width: 50, height: 12.5, angle: 90 })
})

test('dragging clamps the entire stamp to the page without resizing it', () => {
  const box = { x: 200, y: 120, width: 150, height: 50 }
  assert.deepEqual(moveSignature(box, { width: 600, height: 800 }, { x: 800, y: -300 }),
    { x: 450, y: 0, width: 150, height: 50 })
})

test('resizing keeps the anchor and aspect ratio and stops at page edges', () => {
  const box = { x: 300, y: 730, width: 150, height: 50 }
  const page = { width: 600, height: 800 }
  assert.deepEqual(resizeSignature(box, page, { x: 60, y: 20 }), { x: 300, y: 730, width: 210, height: 70 })
  assert.deepEqual(resizeSignature(box, page, { x: 300, y: 100 }), { x: 300, y: 730, width: 210, height: 70 })
  assert.deepEqual(resizeSignature(box, page, { x: -300, y: -100 }), { x: 300, y: 730, width: 24, height: 8 })
})
