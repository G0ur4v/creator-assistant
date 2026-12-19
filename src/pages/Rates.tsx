import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Area, CurrencyField, Field, Guide, NumberField, Section, Text, Toggle, Workspace } from '../components/Workspace'
import type { Rates } from '../types'
import { customRateSummary, money, niches, rateRanges } from '../utils/math'

const initial: Rates = { platform: 'Instagram', followers: 25000, views: 12000, engagement: 4, niche: 'Lifestyle', currency: 'USD', paid: false, exclusive: false, raw: false, paidPercent: 30, exclusivePercent: 20, rawPercent: 15 }
const addons = [
  { key: 'paid', percent: 'paidPercent', text: 'Paid ad usage rights' },
  { key: 'exclusive', percent: 'exclusivePercent', text: 'Exclusivity' },
  { key: 'raw', percent: 'rawPercent', text: 'Raw footage' },
] as const
const columns = [{ key: 'low', label: 'Low' }, { key: 'market', label: 'Market' }, { key: 'high', label: 'High' }] as const
type PriceColumn = typeof columns[number]['key']
type CustomRow = { id: string; label: string; include: Record<PriceColumn, boolean> } & Record<PriceColumn, number>

export default function RatePage() {
  const [rates, setRates] = useState(initial)
  const [mode, setMode] = useState<'calculator' | 'custom'>('calculator')
  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [greeting, setGreeting] = useState('')
  const [customRows, setCustomRows] = useState<CustomRow[]>([{ id: 'initial', label: '', low: 0, market: 0, high: 0, include: { low: true, market: true, high: true } }])
  const update = <K extends keyof Rates>(key: K, value: Rates[K]) => setRates(current => ({ ...current, [key]: value }))
  const updateRow = (id: string, patch: Partial<CustomRow>) => setCustomRows(current => current.map(row => row.id === id ? { ...row, ...patch } : row))
  const selectedAddons = addons.filter(addon => rates[addon.key])
  return <>
    <Workspace title="Brand Deal Rate Card Calculator" description="Turn your audience and performance into a starting range for brand negotiations, or create your own rate card." filename="creator-rate-card" png singlePage editor={<>
      <Section title="Rate card type">
        <Field label="Choose a rate card"><select value={mode} onChange={event => setMode(event.target.value === 'custom' ? 'custom' : 'calculator')}><option value="calculator">Calculate my rates</option><option value="custom">Create my own</option></select></Field>
      </Section>
      {mode === 'calculator' ? <>
        <Section title="Audience and platform">
          <Field label="Platform"><select value={rates.platform} onChange={event => update('platform', event.target.value === 'YouTube' ? 'YouTube' : 'Instagram')}><option>Instagram</option><option>YouTube</option></select></Field>
          <NumberField label={rates.platform === 'Instagram' ? 'Followers' : 'Subscribers'} value={rates.followers} set={value => update('followers', value)} max={10000000} slider />
          <NumberField label="Average views" value={rates.views} set={value => update('views', value)} max={10000000} slider />
          <NumberField label="Engagement rate (%)" value={rates.engagement} set={value => update('engagement', value)} step={0.01} slider />
          <Field label="Niche multiplier"><select value={rates.niche} onChange={event => update('niche', event.target.value)}>{Object.entries(niches).map(([niche, multiplier]) => <option key={niche} value={niche}>{niche} (×{multiplier})</option>)}</select></Field>
          <CurrencyField value={rates.currency} set={value => update('currency', value)} />
        </Section>
        <Section title="Negotiable add-ons">{addons.map(addon => <div key={addon.key} className="rate-addon">
          <Toggle label={addon.text} checked={rates[addon.key]} set={value => update(addon.key, value)} />
          <NumberField label={`${addon.text} (%)`} value={rates[addon.percent]} set={value => update(addon.percent, value)} max={1000} step={0.01} />
        </div>)}</Section>
      </> : <>
        <Section title="Creator details">
          <Text label="Name" value={name} set={setName} placeholder="Your name" />
          <Text label="Instagram ID" value={handle} set={setHandle} placeholder="@yourhandle" />
          <Area label="Greeting message" value={greeting} set={setGreeting} placeholder="Introduce yourself to potential partners." max={360} />
          <CurrencyField value={rates.currency} set={value => update('currency', value)} />
        </Section>
        <Section title="Negotiable add-ons">{addons.map(addon => <div key={addon.key} className="rate-addon">
          <Toggle label={addon.text} checked={rates[addon.key]} set={value => update(addon.key, value)} />
          <NumberField label={`${addon.text} (%)`} value={rates[addon.percent]} set={value => update(addon.percent, value)} max={1000} step={0.01} />
        </div>)}</Section>
        <Section title="Your deliverables and prices">
          <p>Choose which prices appear in each deliverable’s Range. Calculator add-ons are not applied to custom rates.</p>
          {customRows.map((row, index) => <div key={row.id} className="line-editor">
            <Text label={`Deliverable ${index + 1}`} value={row.label} set={value => updateRow(row.id, { label: value })} placeholder="e.g. Instagram Reel" max={80} />
            <div className="custom-price-fields">{columns.map(column => <div className="custom-price-field" key={column.key}>
              <NumberField label={`${column.label} price`} value={row[column.key]} set={value => updateRow(row.id, { [column.key]: value })} max={999999999} step={0.01} />
              <label className="toggle"><input type="checkbox" checked={row.include[column.key]} onChange={event => updateRow(row.id, { include: { ...row.include, [column.key]: event.target.checked } })} />Show in Range</label>
            </div>)}</div>
            <button type="button" className="button secondary" onClick={() => setCustomRows(current => current.filter(item => item.id !== row.id))}><Trash2 size={16} /> Remove deliverable</button>
          </div>)}
          <button type="button" className="button secondary" onClick={() => setCustomRows(current => [...current, { id: crypto.randomUUID(), label: '', low: 0, market: 0, high: 0, include: { low: true, market: true, high: true } }])}><Plus size={16} /> Add deliverable</button>
        </Section>
      </>}
    </>}>
      <div className="doc-heading"><div><p className="doc-kicker">SPONSORED CONTENT{mode === 'calculator' ? ` / ${rates.platform.toUpperCase()}` : ''}</p><h2>Rate card</h2>{mode === 'calculator' ? <p>{rates.niche} · {rates.currency}</p> : <>{name.trim() && <p>{name.trim()}</p>}{handle.trim() && <p>{handle.trim()}</p>}<p>{rates.currency}</p></>}</div></div>
      {mode === 'calculator' ? <div className="doc-stats">{[[rates.followers.toLocaleString('en'), rates.platform === 'Instagram' ? 'Followers' : 'Subscribers'], [rates.views.toLocaleString('en'), 'Average views'], [`${rates.engagement}%`, 'Engagement']].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div> : greeting.trim() && <p className="rate-greeting">{greeting.trim()}</p>}
      {mode === 'calculator' ? <table className="doc-table"><thead><tr><th>Deliverable</th>{columns.map(column => <th key={column.key}>{column.label}</th>)}</tr></thead><tbody>
        {rateRanges(rates).map(row => <tr key={row.label}><td>{row.label}</td>{columns.map(column => <td key={column.key}>{money(row[column.key], rates.currency)}</td>)}</tr>)}
      </tbody></table> : <table className="doc-table"><thead><tr><th>Deliverable</th><th>Range</th></tr></thead><tbody>
        {customRows.map(row => <tr key={row.id}><td>{row.label.trim() || 'Untitled deliverable'}</td><td>{customRateSummary(row, rates.currency)}</td></tr>)}
        {!customRows.length && <tr><td colSpan={2}>No deliverables added.</td></tr>}
      </tbody></table>}
      {<p className="doc-note">{selectedAddons.length ? `Includes: ${selectedAddons.map(addon => `${addon.text} (+${rates[addon.percent]}%)`).join(', ')}.` : 'No add-ons included.'} {mode === 'calculator' ? 'Estimates are negotiation starting points, not market quotes.' : 'Custom prices are set directly; negotiable add-ons are shown separately.'}</p>}
    </Workspace>
    <Guide title="How to price a brand deal" entries={[
      { question: 'How are these ranges calculated?', answer: 'The base is (average views × 0.045 + followers × 0.005) × (1 + engagement percent ÷ 20) × niche multiplier. Each deliverable applies a factor: Reel 1, Story Set 0.4, Short 0.65, Integrated Video 1.25, Dedicated Video 2. Currency anchors are fixed (INR 80, USD 1, EUR 0.9, GBP 0.8), not live exchange rates. Low is 75% of the estimate and High is 135%, rounded to whole currency units.' },
      { question: 'How do add-ons change the estimate?', answer: 'The calculator adds selected premiums together, then applies them to the deliverable price. Defaults are paid ad usage +30%, exclusivity +20%, and raw footage +15%; you can edit each percentage. Add-ons do not change prices entered on a custom card.' },
      { question: 'What should I ask before quoting?', answer: 'Confirm scope, platforms, production costs, review rounds, posting dates, campaign territory, paid usage duration, exclusivity categories, and payment schedule. Quote rush and renewal fees separately where appropriate.' },
    ]} />
  </>
}
