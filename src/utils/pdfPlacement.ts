type Point = { x: number; y: number }
type Size = { width: number; height: number }
export type SignatureBox = Point & Size

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

export function moveSignature(box: SignatureBox, page: Size, delta: Point): SignatureBox {
  return { ...box, x: clamp(box.x + delta.x, 0, page.width - box.width), y: clamp(box.y + delta.y, 0, page.height - box.height) }
}

export function resizeSignature(box: SignatureBox, page: Size, delta: Point): SignatureBox {
  const { x, y, width, height } = box
  const maxScale = Math.min((page.width - x) / width, (page.height - y) / height)
  const minScale = Math.min(maxScale, 0.04 * Math.min(page.width, page.height) / Math.max(width, height))
  const scale = clamp(1 + (delta.x * width + delta.y * height) / (width ** 2 + height ** 2), minScale, maxScale)
  return { x, y, width: width * scale, height: height * scale }
}

export function signatureBox(point: Point, page: Size, image: Size) {
  const scale = Math.min(page.width * 0.25 / image.width, page.height * 0.16 / image.height)
  const width = image.width * scale
  const height = image.height * scale
  return moveSignature({ x: point.x * page.width - width / 2, y: point.y * page.height - height / 2, width, height }, page, { x: 0, y: 0 })
}

export function toPdfStamp(box: SignatureBox, convert: (x: number, y: number) => number[]) {
  const [x, y] = convert(box.x, box.y + box.height)
  const [rightX, rightY] = convert(box.x + box.width, box.y + box.height)
  const [topX, topY] = convert(box.x, box.y)
  return {
    x, y,
    width: Math.hypot(rightX - x, rightY - y),
    height: Math.hypot(topX - x, topY - y),
    angle: Math.atan2(rightY - y, rightX - x) * 180 / Math.PI,
  }
}
