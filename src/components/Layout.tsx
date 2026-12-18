import { ArrowUpRight, ShieldCheck, Sparkles, Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useMatches } from 'react-router-dom'
import { clearLocalData, errorEvent } from '../utils/storage'
import { info, tools, type PageMeta } from '../utils/site'

export function PrivacyBadge() {
  return <span className="privacy-badge"><ShieldCheck size={16} aria-hidden="true" />100% Private — All data stays in your browser</span>
}

export function ClearAllData() {
  const [confirming, setConfirming] = useState(false)
  const [failed, setFailed] = useState(false)
  return <div className="clear-control">
    {!confirming ? <button className="text-button" onClick={() => { setFailed(false); setConfirming(true) }}>Clear All Local Data</button> :
      <div className="flex flex-wrap items-center gap-2"><span>Delete Creator Desk data on this device?</span>
        <button className="button danger" onClick={() => {
          if (clearLocalData()) window.location.reload()
          else setFailed(true)
        }}>Delete data</button>
        <button className="button secondary" onClick={() => { setConfirming(false); setFailed(false) }}>Cancel</button>
      </div>}
    {failed && <p className="error" role="alert">Could not clear local data. Try clearing site data in your browser settings.</p>}
  </div>
}

export function Layout() {
  const { pathname } = useLocation()
  const matches = useMatches()
  const metadata = matches.at(-1)?.handle as PageMeta | undefined
  const [open, setOpen] = useState(false)
  const [storageError, setStorageError] = useState(false)
  useEffect(() => {
    document.title = metadata ? `${metadata.title} | Creator Desk` : 'Creator Desk — Free business tools for creators'
    if (metadata) document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description)
    window.scrollTo(0, 0)
  }, [pathname, metadata])
  useEffect(() => {
    const onError = () => setStorageError(true)
    window.addEventListener(errorEvent, onError)
    return () => window.removeEventListener(errorEvent, onError)
  }, [])
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><div className="shell header-inner">
      <Link to="/" className="brand" onClick={() => setOpen(false)}><span><Sparkles size={20} /></span>Creator Desk</Link>
      <button className="mobile-nav button secondary" aria-label="Toggle tools menu" aria-expanded={open} aria-controls="tool-navigation" onClick={() => setOpen(!open)}><Menu size={19} /></button>
      <nav id="tool-navigation" className={open ? 'nav-open' : ''} aria-label="Tools">{tools.map(tool => <NavLink key={tool.path} to={tool.path} onClick={() => setOpen(false)}>{tool.short}</NavLink>)}</nav>
      <PrivacyBadge />
    </div></header>
    <main className="shell site-main" id="main">
      {storageError && <p className="storage-warning" role="alert">Browser storage is unavailable or full. Some changes could not be saved to this device.</p>}
      <Outlet />
    </main>
    <footer className="site-footer"><div className="shell footer-inner">
      <div><Link to="/" className="brand"><span><Sparkles size={18} /></span>Creator Desk</Link><p>Free business tools for independent creators.</p><PrivacyBadge /></div>
      <nav aria-label="Site information">{info.map(page => <Link key={page.path} to={page.path}>{page.label}<ArrowUpRight size={13} /></Link>)}</nav>
      <ClearAllData />
    </div></footer>
  </>
}
