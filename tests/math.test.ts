import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Invoice, Profile, Rates } from '../src/types/index.ts'
import { customRateSummary, invoiceTotals, paymentUrl, rateRanges } from '../src/utils/math.ts'

const invoice: Invoice = {
  brand: '', contact: '', email: '', address: '', taxId: '', issue: '', due: '', currency: 'INR',
  lines: [{ id: 'a', label: 'Reel', quantity: 3, rate: 325.17 }, { id: 'b', label: 'Rights', quantity: 1, rate: 125 }],
  tax: 18, discount: 10, deduct: true, tds: 10,
}
const profile: Profile = { name: 'Film & Co', email: '', address: '', logo: '', pan: '', bank: '', ifsc: '', upi: 'studio@upi', paymentLink: 'https://example.com/pay?reference=a%20b' }

test('invoice applies discount before independently rounded tax and TDS', () => {
  assert.deepEqual(invoiceTotals(invoice), { amounts: [975.51, 125], subtotal: 1100.51, discount: 110.05, taxable: 990.46, tax: 178.28, tds: 99.05, total: 1069.69 })
  assert.equal(invoiceTotals({ ...invoice, deduct: false }).total, 1168.74)
  assert.equal(invoiceTotals({ ...invoice, discount: 100 }).total, 0)
})

test('payment codes preserve special characters and reject unsafe links or zero amounts', () => {
  const upi = new URL(paymentUrl(profile, 'INR', 1069.69))
  assert.equal(upi.protocol, 'upi:')
  assert.deepEqual(Object.fromEntries(upi.searchParams), { pa: 'studio@upi', pn: 'Film & Co', am: '1069.69', cu: 'INR' })
  assert.equal(paymentUrl(profile, 'USD', 1), profile.paymentLink)
  assert.equal(paymentUrl(profile, 'INR', 0), '')
  assert.equal(paymentUrl({ ...profile, upi: 'invalid' }, 'INR', 1), '')
  assert.equal(paymentUrl({ ...profile, paymentLink: 'javascript:alert(1)' }, 'USD', 1), '')
})

test('rates apply platform factors, engagement and additive usage premiums', () => {
  const rates: Rates = { platform: 'Instagram', followers: 20000, views: 10000, engagement: 4, niche: 'Tech', currency: 'USD', paid: true, raw: true, exclusive: false, paidPercent: 30, exclusivePercent: 20, rawPercent: 15 }
  assert.deepEqual(rateRanges(rates), [
    { label: 'Instagram Reel', low: 897, market: 1196, high: 1615 },
    { label: 'Story Set', low: 359, market: 479, high: 646 },
  ])
  assert.equal(rateRanges({ ...rates, platform: 'YouTube' })[2].market, 2393)
  assert.equal(rateRanges({ ...rates, paidPercent: 50, rawPercent: 0, exclusivePercent: 75 })[0].market, 1238)
  assert.equal(rateRanges({ ...rates, paid: false, raw: false, paidPercent: 50 })[0].market, 825)
})

test('custom rates summarize selected endpoints as a range and label market separately', () => {
  const prices = { low: 100, market: 150, high: 200, include: { low: true, market: true, high: true } }
  assert.equal(customRateSummary(prices, 'USD'), 'Range $100.00–$200.00 · Market $150.00')
  assert.equal(customRateSummary({ ...prices, include: { ...prices.include, market: false } }, 'USD'), 'Range $100.00–$200.00')
  assert.equal(customRateSummary({ ...prices, include: { ...prices.include, low: false } }, 'USD'), 'Up to $200.00 · Market $150.00')
  assert.equal(customRateSummary({ ...prices, include: { ...prices.include, high: false } }, 'USD'), 'From $100.00 · Market $150.00')
  assert.equal(customRateSummary({ ...prices, include: { low: false, market: false, high: false } }, 'USD'), '—')
})
