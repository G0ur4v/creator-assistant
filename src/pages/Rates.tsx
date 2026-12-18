import { useState } from 'react'
import { CurrencyField, Field, Guide, NumberField, Section, Toggle, Workspace } from '../components/Workspace'
import type { Rates } from '../types'
import { money, niches, rateRanges } from '../utils/math'

const initial: Rates = { platform: 'Instagram', followers: 25000, views: 12000, engagement: 4, niche: 'Lifestyle', currency: 'USD', paid: false, exclusive: false, raw: false }
const addons = [{ key: 'paid', text: 'Paid ad usage rights (+30%)' }, { key: 'exclusive', text: 'Exclusivity (+20%)' }, { key: 'raw', text: 'Raw footage (+15%)' }] as const

export default function RatePage() {
  const [rates, setRates] = useState(initial)
  const update = <K extends keyof Rates>(key: K, value: Rates[K]) => setRates(current => ({ ...current, [key]: value }))
  const ranges = rateRanges(rates)
  return <>
    <Workspace title="Brand Deal Rate Card Calculator" description="Turn your audience and performance into a starting range for brand negotiations." filename="creator-rate-card" png singlePage editor={<>
      <Section title="Audience and platform">
        <Field label="Platform"><select value={rates.platform} onChange={event => update('platform', event.target.value === 'YouTube' ? 'YouTube' : 'Instagram')}><option>Instagram</option><option>YouTube</option></select></Field>
        <NumberField label={rates.platform === 'Instagram' ? 'Followers' : 'Subscribers'} value={rates.followers} set={value => update('followers', value)} max={10000000} slider />
        <NumberField label="Average views" value={rates.views} set={value => update('views', value)} max={10000000} slider />
        <NumberField label="Engagement rate (%)" value={rates.engagement} set={value => update('engagement', value)} step={0.01} slider />
        <Field label="Niche multiplier"><select value={rates.niche} onChange={event => update('niche', event.target.value)}>{Object.entries(niches).map(([name, multiplier]) => <option key={name} value={name}>{name} (×{multiplier})</option>)}</select></Field>
        <CurrencyField value={rates.currency} set={value => update('currency', value)} />
      </Section>
      <Section title="Negotiable add-ons">{addons.map(addon => <Toggle key={addon.key} label={addon.text} checked={rates[addon.key]} set={value => update(addon.key, value)} />)}</Section>
    </>}>
      <div className="doc-heading"><div><p className="doc-kicker">SPONSORED CONTENT / {rates.platform.toUpperCase()}</p><h2>Rate card</h2><p>{rates.niche} · {rates.currency}</p></div></div>
      <div className="doc-stats">{[[rates.followers.toLocaleString('en'), rates.platform === 'Instagram' ? 'Followers' : 'Subscribers'], [rates.views.toLocaleString('en'), 'Average views'], [`${rates.engagement}%`, 'Engagement']].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
      <table className="doc-table"><thead><tr><th>Deliverable</th><th>Low</th><th>Market</th><th>High</th></tr></thead><tbody>{ranges.map(row => <tr key={row.label}><td>{row.label}</td>{[row.low, row.market, row.high].map((value, index) => <td key={index}>{money(value, rates.currency)}</td>)}</tr>)}</tbody></table>
      <p className="doc-note">{addons.some(addon => rates[addon.key]) ? `Includes: ${addons.filter(addon => rates[addon.key]).map(addon => addon.text).join(', ')}.` : 'No add-ons included.'} Estimates are negotiation starting points, not market quotes.</p>
    </Workspace>
    <Guide title="How to price a brand deal" entries={[
      { question: 'How are these ranges calculated?', answer: 'The base is (average views × 0.045 + followers × 0.005) × (1 + engagement percent ÷ 20) × niche multiplier. Each deliverable applies a factor: Reel 1, Story Set 0.4, Short 0.65, Integrated Video 1.25, Dedicated Video 2. Currency anchors are fixed (INR 80, USD 1, EUR 0.9, GBP 0.8), not live exchange rates. Low is 75% of the estimate and High is 135%, rounded to whole currency units.' },
      { question: 'How do add-ons change the estimate?', answer: 'The calculator adds selected premiums together, then applies them to the deliverable price: paid ad usage +30%, exclusivity +20%, raw footage +15%. Negotiate the actual fee based on duration, market, brand, and rights.' },
      { question: 'What should I ask before quoting?', answer: 'Confirm scope, platforms, production costs, review rounds, posting dates, campaign territory, paid usage duration, exclusivity categories, and payment schedule. Quote rush and renewal fees separately where appropriate.' },
    ]} />
  </>
}
