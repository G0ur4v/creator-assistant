import { Link } from 'react-router-dom'
import { ClearAllData, PrivacyBadge } from '../components/Layout'

const contact = import.meta.env.VITE_CONTACT_EMAIL?.trim()

export function About() {
  return <article className="info-page"><span className="eyebrow">ABOUT THE PROJECT</span><h1>About Creator Desk</h1>
    <p>Creator Desk is a free set of browser tools for independent creators who handle their own business admin. Build an invoice, estimate rates, assemble a media kit, or draft a sponsorship agreement without creating an account.</p>
    <h2>Built to work without a backend</h2><p>The tools run on your device. Documents are assembled in your browser and downloaded directly. We do not run payment processing or require cloud storage.</p>
    <h2>Use your judgment</h2><p>Pricing ranges are estimates, and the invoice and contract tools do not replace accounting, tax, or legal advice. Review your exports before sharing them.</p>
    <Link className="button primary" to="/">Explore the tools</Link>
  </article>
}

export function Privacy() {
  return <article className="info-page"><span className="eyebrow">PRIVACY BY DESIGN</span><h1>Privacy policy</h1><PrivacyBadge />
    <h2>What stays on this device</h2><p>Creator Desk saves your invoice profile, logo and invoice sequence in this browser’s local storage. All other tool inputs, photos and signatures are held in memory while you use the relevant tool. Exported files remain wherever you save or share them.</p>
    <h2>No uploads or tracking</h2><p>Creator Desk has no application backend, accounts, analytics, tracking scripts, or live ads. The static host delivers the app and may log ordinary requests for pages and assets. Tool inputs are not sent to the host.</p>
    <h2>Payments, sharing, and contact</h2><p>Payment codes encode the information you enter. Scanning them, sharing downloaded files, or choosing to send email through your own mail client is a separate action you control. Creator Desk processes uploaded images locally for previews and exports.</p>
    <h2>Delete your saved data</h2><p>This clears only Creator Desk data in this browser and resets the current session. It does not delete downloaded files or copies on other devices.</p><ClearAllData />
  </article>
}

export function Contact() {
  return <article className="info-page"><span className="eyebrow">GET IN TOUCH</span><h1>Contact</h1>
    <p>To report a problem, note the tool name, your browser version, and how to reproduce it. Please don’t include invoices, signatures, or payment details.</p>
    {contact ? <a className="button primary" href={`mailto:${contact}`}>Email Creator Desk</a> : <p>This deployment does not list a support email.</p>}
    <h2>Need help with an export?</h2><p>Try a current version of Chrome, Edge, Firefox or Safari. If the download does not start, check whether your browser is blocking downloads, or use Print → Save as PDF.</p>
    <Link to="/privacy-policy">Read the privacy policy</Link>
  </article>
}

export function NotFound() {
  return <article className="info-page"><span className="eyebrow">404</span><h1>Page not found</h1><p>This address doesn’t match a Creator Desk tool or page.</p><Link className="button primary" to="/">Back to Creator Desk</Link></article>
}
