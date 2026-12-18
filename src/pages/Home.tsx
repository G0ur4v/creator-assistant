import { ArrowDown, ArrowRight, ArrowUpRight, Download, ShieldCheck, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { tools } from '../utils/site'

export default function Home() {
  return <>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow"><span className="dot" /> THE INDEPENDENT CREATOR TOOLKIT</span>
        <h1>Make the work.<br /> <em>We’ll help with<br className="hero-break" /> the paperwork.</em></h1>
        <p>Invoices, rate cards, media kits, sponsorship contracts, and PDF signing. Five free tools to run your creator business without giving up your data.</p>
        <div className="flex flex-wrap gap-3"><a className="button primary" href="#tools">Explore the tools <ArrowDown size={17} /></a><Link className="button secondary" to="/privacy-policy">How privacy works <ArrowUpRight size={16} /></Link></div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" />
        <div className="art-note"><span>STUDIO / 01</span><b>Built for<br />the business<br />of creating.</b><div className="art-rule" /><small>CREATOR DESK GOODS</small></div>
        <div className="art-paper"><span>CREATOR DESK</span><b>Deal desk.</b><i /><i /><i /><div className="art-total"><div /><ArrowUpRight size={24} /></div></div>
        <div className="art-stamp"><ShieldCheck size={20} /> Private by design</div>
      </div>
    </section>
    <section id="tools" className="tool-directory"><span className="eyebrow">01 / THE TOOLKIT</span><h2>Get down to business.</h2><p>Pick a tool and start working. No sign-up, no paywall.</p>
      <div className="tool-grid">{tools.map((tool, index) => <Link className="tool-card" key={tool.path} to={tool.path}>
        <div className="card-top"><span className={`tool-icon ${tool.color}`}><tool.icon size={22} /></span><span>0{index + 1}</span></div>
        <h3>{tool.label}</h3><p>{tool.description}</p><span className="card-cta">Open tool <ArrowRight size={16} /></span>
      </Link>)}</div>
    </section>
    <section className="benefits" aria-label="Why Creator Desk">
      <div><ShieldCheck /><h3>Your data stays yours</h3><p>No accounts, uploads, analytics, or trackers.</p></div>
      <div><Zap /><h3>See edits as you make them</h3><p>Each tool updates its preview as you work.</p></div>
      <div><Download /><h3>Take the finished work with you</h3><p>Download PDFs and, where available, high-resolution PNGs.</p></div>
    </section>
  </>
}
