import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import SignaturePad, { type SignatureMode } from '../components/SignaturePad'
import { Area, CurrencyField, Field, Guide, ImageField, NumberField, Section, Text, Toggle, Workspace } from '../components/Workspace'
import type { Invoice, Line, Profile } from '../types'
import { invoiceTotals, money, paymentUrl } from '../utils/math'
import { pdfAttachmentMaxMb, readPdfAttachment } from '../utils/pdfMerge'
import { nextInvoiceNumber, useLocalStorage } from '../utils/storage'
import { debug } from '../utils/debug'

const presets = ['Instagram Reel', 'Instagram Story Set', 'YouTube Integration', 'Dedicated YouTube Video', 'Usage Rights (30 Days)', 'Usage Rights (90 Days)', 'Whitelisting Fee']
const emptyProfile: Profile = { name: '', email: '', address: '', logo: '', pan: '', upi: '', bank: '', ifsc: '', paymentLink: '' }
const date = (offset: number) => {
  const now = new Date()
  now.setDate(now.getDate() + offset)
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
const newLine = (label = ''): Line => ({ id: crypto.randomUUID(), label, quantity: 1, rate: 0 })
const emptyInvoice = (): Invoice => ({ brand: '', contact: '', email: '', address: '', taxId: '', issue: date(0), due: '', currency: 'INR', lines: [newLine()], tax: 0, discount: 0, deduct: false, tds: 10 })

export default function InvoicePage() {
  const [profile, saveProfile, profileUnavailable] = useLocalStorage<Profile>('profile', emptyProfile)
  const [storedNumber, , sequenceUnavailable] = useLocalStorage('invoice-number', 1)
  const [sequence, setSequence] = useState(storedNumber)
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${String(storedNumber).padStart(4, '0')}`)
  const [invoice, setInvoice] = useState(emptyInvoice)
  const [confirming, setConfirming] = useState(false)
  const [signatureMode, setSignatureMode] = useState<SignatureMode>('draw')
  const [drawnSignature, setDrawnSignature] = useState('')
  const [uploadedSignature, setUploadedSignature] = useState('')
  const [typedSignature, setTypedSignature] = useState('')
  const [signatureDate, setSignatureDate] = useState('')
  const [panDocument, setPanDocument] = useState<Uint8Array>()
  const [panDocumentName, setPanDocumentName] = useState('')
  const [panDocumentError, setPanDocumentError] = useState('')
  const update = <K extends keyof Invoice>(key: K, value: Invoice[K]) => setInvoice(current => ({ ...current, [key]: value }))
  const profileField = (key: keyof Profile) => (value: string) => saveProfile({ ...profile, [key]: value })
  const updateLine = (id: string, patch: Partial<Line>) => setInvoice(current => ({
    ...current, lines: current.lines.map(line => line.id === id ? { ...line, ...patch } : line),
  }))
  const add = (label = '') => setInvoice(current => ({
    ...current, lines: label && current.lines.length === 1 && !current.lines[0].label && !current.lines[0].rate && current.lines[0].quantity === 1
      ? [{ ...current.lines[0], label }] : [...current.lines, newLine(label)],
  }))
  const totals = invoiceTotals(invoice)
  const format = (value: number) => money(value, invoice.currency)
  const safeFilename = invoiceNumber.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'invoice'
  const signatureImage = signatureMode === 'upload' ? uploadedSignature : signatureMode === 'draw' ? drawnSignature : ''
  const showTypedSignature = signatureMode === 'type' && Boolean(typedSignature.trim())
  const qr = paymentUrl(profile, invoice.currency, totals.total)
  return <>
    <Workspace title="Creator Invoice Generator" description="Bill brands for your work and give them a clear way to pay." filename={safeFilename}
      pdfAttachment={panDocument} editor={<>
        <Section title="Invoice details">
          <div className="invoice-sequence"><Text label="Invoice number" value={invoiceNumber} set={setInvoiceNumber} max={60} /><button className="button secondary" onClick={() => setConfirming(true)}>New invoice</button></div>
          {sequenceUnavailable && <p className="error" role="alert">Invoice numbering could not be saved.</p>}
          {confirming && <div className="inline-notice"><p>Start a new invoice? The current client details and line items will be discarded. Download a copy first.</p><div className="flex flex-wrap gap-2">
            <button className="button primary" onClick={() => {
              const next = nextInvoiceNumber(sequence)
              if (next === null) return
              setSequence(next); setInvoiceNumber(`INV-${String(next).padStart(4, '0')}`); setInvoice(emptyInvoice()); setConfirming(false)
              setSignatureMode('draw'); setDrawnSignature(''); setUploadedSignature(''); setTypedSignature(''); setSignatureDate('')
            }}>Start new invoice</button>
            <button className="button secondary" onClick={() => setConfirming(false)}>Cancel</button>
          </div></div>}
          <div className="field-grid"><Text label="Issue date" type="date" value={invoice.issue} set={value => update('issue', value)} /><div><Text label="Due date (optional)" type="date" value={invoice.due} set={value => update('due', value)} />{invoice.due && <button type="button" className="text-button" onClick={() => update('due', '')}>Clear due date</button>}</div></div>
          {invoice.issue && invoice.due && invoice.due < invoice.issue && <p className="error" role="status">The due date is before the issue date.</p>}
          <CurrencyField value={invoice.currency} set={value => update('currency', value)} />
        </Section>
        <Section title="Your saved creator profile">
          {profileUnavailable && <p className="error" role="alert">Your profile could not be loaded or saved to this browser.</p>}
          <ImageField label="Upload logo" value={profile.logo} set={profileField('logo')} />
          <div className="field-grid"><Text label="Creator / studio name" value={profile.name} set={profileField('name')} /><Text label="Creator email" type="email" value={profile.email} set={profileField('email')} /></div>
          <Area label="Creator address" value={profile.address} set={profileField('address')} />
          <Text label="PAN number" value={profile.pan || ''} set={profileField('pan')} max={20} />
          <Field label={`Attach PAN document (PDF, up to ${pdfAttachmentMaxMb} MB)`}><input type="file" accept=".pdf,application/pdf" onChange={event => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            setPanDocumentError('')
            if (!file.size || file.size > pdfAttachmentMaxMb * 1024 * 1024 || (file.type && file.type !== 'application/pdf') || !file.name.toLowerCase().endsWith('.pdf')) {
              setPanDocumentError(`Choose a non-empty PDF no larger than ${pdfAttachmentMaxMb} MB.`)
              return
            }
            void (async () => {
              try {
                const { bytes, name } = await readPdfAttachment(file)
                setPanDocument(bytes)
                setPanDocumentName(name)
                debug('PAN document loaded locally')
              } catch {
                debug('PAN document could not be opened', 'warn')
                setPanDocumentError('Could not open this file. Choose a valid, unlocked PDF.')
              }
            })()
          }} /></Field>
          {panDocumentName && <div className="flex flex-wrap items-center gap-2"><span>{panDocumentName} (will be appended to the invoice PDF)</span><button type="button" className="text-button" onClick={() => { setPanDocument(undefined); setPanDocumentName(''); setPanDocumentError('') }}>Remove document</button></div>}
          {panDocumentError && <p className="error" role="alert">{panDocumentError}</p>}
          <Text label="UPI ID" value={profile.upi} set={profileField('upi')} placeholder="studio@bank" />
          {invoice.currency === 'INR' && profile.upi.trim() && !/^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(profile.upi.trim()) && <p className="error">Enter a valid UPI ID to generate a QR code.</p>}
          <div className="field-grid"><Text label="Bank / account details" value={profile.bank} set={profileField('bank')} /><Text label="IFSC" value={profile.ifsc} set={profileField('ifsc')} /></div>
          <Text label="PayPal or HTTPS payment link" type="url" max={400} value={profile.paymentLink} set={profileField('paymentLink')} />
          {invoice.currency !== 'INR' && profile.paymentLink.trim() && !paymentUrl(profile, invoice.currency, 1) && <p className="error">Enter an HTTPS payment link to generate a QR code.</p>}
        </Section>
        <Section title="Bill to">
          <div className="field-grid"><Text label="Brand name" value={invoice.brand} set={value => update('brand', value)} /><Text label="Contact person" value={invoice.contact} set={value => update('contact', value)} /></div>
          <div className="field-grid"><Text label="Client email" type="email" value={invoice.email} set={value => update('email', value)} /><Text label="Client GST / tax ID" value={invoice.taxId} set={value => update('taxId', value)} /></div>
          <Area label="Client address" value={invoice.address} set={value => update('address', value)} />
        </Section>
        <Section title="Deliverables">
          <div className="preset-list">{presets.map(preset => <button className="chip" key={preset} onClick={() => add(preset)}><Plus size={13} />{preset}</button>)}</div>
          {invoice.lines.map((line, index) => <div key={line.id} className="line-editor">
            <Text label={`Deliverable ${index + 1}`} value={line.label} set={label => updateLine(line.id, { label })} />
            <div className="line-fields"><NumberField label="Quantity" max={9999} value={line.quantity} set={quantity => updateLine(line.id, { quantity })} />
              <NumberField label="Unit rate" max={999999999} step={0.01} value={line.rate} set={rate => updateLine(line.id, { rate })} />
              <button className="button secondary icon-button" aria-label={`Remove deliverable ${index + 1}`} onClick={() => update('lines', invoice.lines.filter(item => item.id !== line.id))}><Trash2 size={16} /></button></div>
          </div>)}
          <button className="button secondary" onClick={() => add()}><Plus size={16} /> Add deliverable</button>
        </Section>
        <Section title="Taxes and adjustments">
          <div className="field-grid"><NumberField label="Tax / GST (%)" step={0.01} value={invoice.tax} set={value => update('tax', value)} /><NumberField label="Discount (%)" step={0.01} value={invoice.discount} set={value => update('discount', value)} /></div>
          <Toggle label="Deduct TDS from amount payable" checked={invoice.deduct} set={value => update('deduct', value)} />
          {invoice.deduct && <NumberField label="TDS (%)" step={0.01} value={invoice.tds} set={value => update('tds', value)} />}
        </Section>
        <Section title="Signature"><SignaturePad
          mode={signatureMode} setMode={setSignatureMode}
          drawing={drawnSignature} setDrawing={setDrawnSignature}
          image={uploadedSignature} setImage={setUploadedSignature}
          typedName={typedSignature} setTypedName={setTypedSignature}
          date={signatureDate} setDate={setSignatureDate}
        /></Section>
      </>}>
      <div className="doc-heading"><div><p className="doc-kicker">CREATOR SERVICES</p><h2>Invoice</h2><p>{invoiceNumber || 'INV-0001'}</p></div>{profile.logo && <img className="invoice-logo" src={profile.logo} alt="Creator logo" />}</div>
      <div className="doc-grid">
        <section><h3>From</h3><strong>{profile.name || 'Creator / studio'}</strong><p>{profile.email}</p><p>{profile.address}</p>{profile.pan && <p>PAN: {profile.pan}</p>}</section>
        <section><h3>Bill to</h3><strong>{invoice.brand || 'Brand / client'}</strong><p>{invoice.contact}</p><p>{invoice.email}</p><p>{invoice.address}</p>{invoice.taxId && <p>Tax ID: {invoice.taxId}</p>}</section>
      </div>
      <div className="doc-dates"><span>Issued <b>{invoice.issue || '—'}</b></span>{invoice.due && <span>Due <b>{invoice.due}</b></span>}<span>Currency <b>{invoice.currency}</b></span></div>
      <table className="doc-table"><thead><tr><th>Deliverable</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>
        {invoice.lines.map((line, index) => <tr key={line.id}><td>{line.label || 'Untitled deliverable'}</td><td>{line.quantity}</td><td>{format(line.rate)}</td><td>{format(totals.amounts[index])}</td></tr>)}
        {!invoice.lines.length && <tr><td colSpan={4}>No deliverables added.</td></tr>}
      </tbody></table>
      <dl className="doc-totals"><div><dt>Subtotal</dt><dd>{format(totals.subtotal)}</dd></div>
        {invoice.discount > 0 && <div><dt>Discount ({invoice.discount}%)</dt><dd>−{format(totals.discount)}</dd></div>}
        <div><dt>Tax / GST ({invoice.tax}%)</dt><dd>{format(totals.tax)}</dd></div>
        {invoice.deduct && <div><dt>TDS ({invoice.tds}%)</dt><dd>−{format(totals.tds)}</dd></div>}
        <div className="grand-total"><dt>Grand total</dt><dd>{format(totals.total)}</dd></div>
      </dl>
      {(qr || profile.bank || profile.ifsc || (invoice.currency === 'INR' && profile.upi)) && <section className="doc-payment">
        <div><h3>Payment details</h3>{invoice.currency === 'INR' && profile.upi && <p>UPI: {profile.upi}</p>}{profile.bank && <p>{profile.bank}</p>}{profile.ifsc && <p>IFSC: {profile.ifsc}</p>}
          {qr && invoice.currency !== 'INR' && <p>{qr}</p>}</div>
        {qr && <figure><QRCodeCanvas value={qr} size={120} marginSize={4} title={invoice.currency === 'INR' ? 'Scan to pay with UPI' : 'Scan to open payment link'} /><figcaption>Scan to pay</figcaption></figure>}
      </section>}
      <section className="invoice-signature">
        {showTypedSignature ? <p className="typed-signature">{typedSignature.trim()}</p> : signatureImage && <img src={signatureImage} alt={signatureMode === 'upload' ? 'Uploaded creator signature' : 'Drawn creator signature'} />}
        <h3>Creator signature</h3><p>{profile.name || 'Creator / studio'}</p>{signatureDate && <p>Signed on {signatureDate}</p>}
      </section>
    </Workspace>
    <Guide title="A creator’s guide to getting paid" entries={[
      { question: 'What should a creator invoice include?', answer: 'Use a unique sequential number, issue and due dates, both parties’ details, currency, specific deliverables with rates, and payment instructions. Match the names and terms on the signed agreement. Download a copy before starting a new invoice.' },
      { question: 'How are GST, discounts, and TDS calculated?', answer: 'The subtotal is the sum of rounded line amounts. A percentage discount reduces the taxable subtotal. GST and optional TDS are calculated independently on that discounted subtotal; amount payable equals discounted subtotal plus GST minus TDS. Check your jurisdiction, registration, and applicable withholding base with a tax professional before sending.' },
      { question: 'Does the payment QR collect my payment?', answer: 'No. The INR QR encodes the UPI ID, creator name and balance due. For other currencies it encodes your HTTPS payment link as supplied, without setting an amount. Test the QR and verify the destination before sending; payment is handled by the recipient’s payment app, not Creator Desk.' },
      { question: 'What is saved after closing the tab?', answer: 'Your creator profile and invoice sequence are saved in this browser. Client details and line items are not saved. Download the invoice before leaving this tool.' },
    ]} />
  </>
}
