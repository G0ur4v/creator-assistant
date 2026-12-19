import { useState } from 'react'
import SignaturePad, { type SignatureMode } from '../components/SignaturePad'
import { Area, Guide, NumberField, Section, Text, Toggle, Workspace } from '../components/Workspace'
import type { Contract } from '../types'

const initial: Contract = { creator: '', brand: '', campaign: '', deliverables: '', deadline: '', revisions: 2, usage: 30, payment: '50% advance; remaining 50% due 15 days after final invoice.', kill: false }

export default function ContractPage() {
  const [contract, setContract] = useState(initial)
  const [signatureMode, setSignatureMode] = useState<SignatureMode>('draw')
  const [drawnSignature, setDrawnSignature] = useState('')
  const [uploadedSignature, setUploadedSignature] = useState('')
  const [typedSignature, setTypedSignature] = useState('')
  const [signatureDate, setSignatureDate] = useState('')
  const update = <K extends keyof Contract>(key: K, value: Contract[K]) => setContract(current => ({ ...current, [key]: value }))
  const creator = contract.creator.trim() || '[Creator name]'
  const brand = contract.brand.trim() || '[Brand name]'
  const deliverables = contract.deliverables.split('\n').map(item => item.trim()).filter(Boolean)
  const signatureImage = signatureMode === 'upload' ? uploadedSignature : signatureMode === 'draw' ? drawnSignature : ''
  const signatureAlt = signatureMode === 'upload' ? 'Uploaded creator signature' : 'Drawn creator signature'
  const showTypedSignature = signatureMode === 'type' && Boolean(typedSignature.trim())
  return <>
    <Workspace title="Sponsorship Contract Generator" description="Draft a plain-English scope of work and sign it on your device. This template is not legal advice." filename="creator-sponsorship-agreement" editor={<>
      <Section title="Campaign details">
        <div className="field-grid"><Text label="Creator name" value={contract.creator} set={value => update('creator', value)} /><Text label="Brand name" value={contract.brand} set={value => update('brand', value)} /></div>
        <Text label="Campaign name" value={contract.campaign} set={value => update('campaign', value)} />
        <Area label="Deliverables (one per line)" placeholder="1 Instagram Reel with product demonstration" max={1800} value={contract.deliverables} set={value => update('deliverables', value)} />
        <Text label="Posting deadline" type="date" value={contract.deadline} set={value => update('deadline', value)} />
      </Section>
      <Section title="Terms">
        <div className="field-grid"><NumberField label="Revision limit" max={50} value={contract.revisions} set={value => update('revisions', value)} /><NumberField label="Usage rights (days)" max={3650} value={contract.usage} set={value => update('usage', value)} /></div>
        <Area label="Payment terms (include amount and currency)" value={contract.payment} set={value => update('payment', value)} />
        <Toggle label="Include cancellation / kill fee clause" checked={contract.kill} set={value => update('kill', value)} />
      </Section>
      <Section title="Digital signature"><SignaturePad
        mode={signatureMode} setMode={setSignatureMode}
        drawing={drawnSignature} setDrawing={setDrawnSignature}
        image={uploadedSignature} setImage={setUploadedSignature}
        typedName={typedSignature} setTypedName={setTypedSignature}
        date={signatureDate} setDate={setSignatureDate}
      /></Section>
    </>}>
      <div className="doc-heading"><div><p className="doc-kicker">SCOPE OF WORK</p><h2>Sponsorship agreement</h2><p>{contract.campaign.trim() || '[Campaign name]'}</p></div></div>
      <div className="doc-grid"><section><h3>Creator</h3><p>{creator}</p></section><section><h3>Brand</h3><p>{brand}</p></section></div>
      <div className="contract-clauses">
        <section><h3>1. Deliverables &amp; schedule</h3><p>{creator} will produce the following for {brand}:</p>
          {deliverables.length ? <ul>{deliverables.map((item, index) => <li key={index}>{item}</li>)}</ul> : <p>[Add agreed deliverables.]</p>}
          <p>Posting deadline: {contract.deadline || '[Agreed posting date]'}. Changes to the schedule or scope require written approval from both parties.</p></section>
        <section><h3>2. Review &amp; revisions</h3><p>The scope includes up to {contract.revisions} revision {contract.revisions === 1 ? 'round' : 'rounds'}. The brand will consolidate feedback in writing. Extra work requires written agreement on fees and timing.</p></section>
        <section><h3>3. Content usage</h3><p>The creator retains ownership. {contract.usage > 0 ? `The brand may repost the final approved content without edits on its own organic social channels for ${contract.usage} ${contract.usage === 1 ? 'day' : 'days'} from first publication.` : 'No brand reuse rights are granted under this scope.'} Paid amplification, sublicensing, and exclusivity are not included unless separately agreed in writing.</p></section>
        <section><h3>4. Payment</h3><p>{contract.payment.trim() || '[Add agreed amount, currency and payment schedule.]'}</p></section>
        {contract.kill && <section><h3>5. Cancellation</h3><p>If the brand cancels after work begins without a material breach by the creator, it will pay for completed work and approved, non-refundable expenses, up to the agreed campaign fee. Any advance is credited against this amount.</p></section>}
      </div>
      <div className="doc-grid signature-block"><section>
        <div className="signature-mark">{showTypedSignature ? <p className="typed-signature">{typedSignature.trim()}</p> : signatureImage && <img src={signatureImage} alt={signatureAlt} />}</div>
        <h3>Creator signature</h3><p>{creator}</p>{signatureDate && <p>Signed on {signatureDate}</p>}
      </section><section><div className="signature-mark" aria-hidden="true"></div><h3>Brand signature</h3><p>{brand}</p></section></div>
      <p className="doc-note">Template only, not legal advice. Review and adapt the terms before signing. Drawn, uploaded, and typed signatures are not verified and do not provide an identity check or audit trail.</p>
    </Workspace>
    <Guide title="Before you sign a sponsorship deal" entries={[
      { question: 'What should both parties confirm?', answer: 'Confirm legal names, deliverable formats, posting dates, approvals, revision rounds, required disclosures, fees, currency, due dates, and cancellation costs. Record any changes in writing before doing extra work.' },
      { question: 'Is organic usage the same as paid usage?', answer: 'No. Organic reposting is distinct from paid ads, whitelisting, sublicensing, and substantially editing the original content. Define channels, term, territory, and any separate approval or renewal fee.' },
      { question: 'Does the signature pad verify signatures?', answer: 'No. The tool embeds a signature you draw or upload, or the name you type, into the download. It does not authenticate the signer, capture consent from the brand, or provide an audit trail. Choose a signing method appropriate for your agreement and jurisdiction.' },
    ]} />
  </>
}
