import { FilePenLine, FileText, LayoutGrid, ScrollText, TrendingUp } from 'lucide-react'

export const tools = [
  { path: '/invoice-generator', label: 'Invoice Generator', short: 'Invoices', description: 'Send professional invoices with tax, discounts, and a scannable payment QR.', icon: FileText, color: 'violet' },
  { path: '/rate-card-calculator', label: 'Rate Card Calculator', short: 'Rate cards', description: 'Estimate what to charge for sponsored content, usage rights, and exclusivity.', icon: TrendingUp, color: 'green' },
  { path: '/media-kit-builder', label: 'Media Kit Builder', short: 'Media kits', description: 'Turn your audience stats and past collaborations into a polished one-page kit.', icon: LayoutGrid, color: 'amber' },
  { path: '/contract-generator', label: 'Contract Generator', short: 'Contracts', description: 'Put deliverables, payment, and usage rights in writing, then add your signature.', icon: ScrollText, color: 'blue' },
  { path: '/pdf-signer', label: 'PDF Signer', short: 'PDF Signer', description: 'Draw, upload, or type a signature and place it on an existing PDF.', icon: FilePenLine, color: 'violet' },
]
export const info = [
  { path: '/about', label: 'About' },
  { path: '/privacy-policy', label: 'Privacy policy' },
  { path: '/contact', label: 'Contact' },
]
export const homeMeta = { title: 'Free business tools for creators', description: 'Free, private business tools for content creators: invoices, rate cards, media kits and sponsorship agreements.' }
export type PageMeta = typeof homeMeta
