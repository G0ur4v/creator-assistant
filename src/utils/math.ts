import type { Currency, Invoice, Profile, Rates } from '../types/index.ts'

export const currencies: Currency[] = ['INR', 'USD', 'EUR', 'GBP']
export const money = (value: number, currency: Currency) =>
  new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).format(value)

const cents = (value: number) => Math.round((value + Number.EPSILON) * 100)

export function invoiceTotals(invoice: Invoice) {
  const amounts = invoice.lines.map(line => line.quantity * cents(line.rate))
  const subtotal = amounts.reduce((sum, amount) => sum + amount, 0)
  const discount = Math.round(subtotal * invoice.discount / 100)
  const taxable = subtotal - discount
  const tax = Math.round(taxable * invoice.tax / 100)
  const tds = invoice.deduct ? Math.round(taxable * invoice.tds / 100) : 0
  return { amounts: amounts.map(amount => amount / 100), subtotal: subtotal / 100,
    discount: discount / 100, taxable: taxable / 100, tax: tax / 100, tds: tds / 100,
    total: (taxable + tax - tds) / 100 }
}

export function paymentUrl(profile: Profile, currency: Currency, total: number) {
  if (total <= 0) return ''
  if (currency === 'INR' && /^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(profile.upi.trim())) {
    const params = new URLSearchParams({ pa: profile.upi.trim(), pn: profile.name.trim() || 'Creator', am: total.toFixed(2), cu: 'INR' })
    return `upi://pay?${params}`
  }
  if (currency === 'INR') return ''
  try {
    const url = new URL(profile.paymentLink.trim())
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}

export const niches = { Lifestyle: 1, Tech: 1.25, Finance: 1.4, Beauty: 1.15, Gaming: 1.05, Fitness: 1.1, Food: 1.05, Education: 1.15 }
const anchors: Record<Currency, number> = { INR: 80, USD: 1, EUR: 0.9, GBP: 0.8 }
export function rateRanges(rates: Rates) {
  const base = (rates.views * 0.045 + rates.followers * 0.005) * (1 + rates.engagement / 20) *
    (niches[rates.niche as keyof typeof niches] ?? 1) * anchors[rates.currency]
  const addons = 1 + ((rates.paid ? rates.paidPercent : 0) + (rates.exclusive ? rates.exclusivePercent : 0) + (rates.raw ? rates.rawPercent : 0)) / 100
  const entries = rates.platform === 'Instagram'
    ? [{ label: 'Instagram Reel', factor: 1 }, { label: 'Story Set', factor: 0.4 }]
    : [{ label: 'YouTube Short', factor: 0.65 }, { label: 'Integrated Video', factor: 1.25 }, { label: 'Dedicated Video', factor: 2 }]
  return entries.map(({ label, factor }) => {
    const market = base * factor * addons
    return { label, low: Math.round(market * 0.75), market: Math.round(market), high: Math.round(market * 1.35) }
  })
}

export function customRateSummary(prices: {
  low: number; market: number; high: number
  include: { low: boolean; market: boolean; high: boolean }
}, currency: Currency) {
  const parts: string[] = []
  if (prices.include.low && prices.include.high) {
    parts.push(`Range ${money(prices.low, currency)}–${money(prices.high, currency)}`)
  } else if (prices.include.low) {
    parts.push(`From ${money(prices.low, currency)}`)
  } else if (prices.include.high) {
    parts.push(`Up to ${money(prices.high, currency)}`)
  }
  if (prices.include.market) parts.push(`Market ${money(prices.market, currency)}`)
  return parts.join(' · ') || '—'
}
