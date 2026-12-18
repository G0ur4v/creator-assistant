import type { RouteObject } from 'react-router-dom'
import { Layout } from './components/Layout'
import { homeMeta, tools } from './utils/site'
import Home from './pages/Home'
import Invoice from './pages/Invoice'
import Rates from './pages/Rates'
import MediaKit from './pages/MediaKit'
import Contract from './pages/Contract'
import PdfSigner from './pages/PdfSigner'
import { About, Contact, NotFound, Privacy } from './pages/Info'

const toolPages = [Invoice, Rates, MediaKit, Contract, PdfSigner]
export const pages = [
  { path: '/', Component: Home, handle: homeMeta },
  ...tools.map((tool, index) => ({ path: tool.path, Component: toolPages[index], handle: { title: tool.label, description: tool.description } })),
  { path: '/about', Component: About, handle: { title: 'About', description: 'Learn how Creator Desk helps independent creators run their businesses privately.' } },
  { path: '/privacy-policy', Component: Privacy, handle: { title: 'Privacy policy', description: 'See what Creator Desk stores on your device and how to clear it.' } },
  { path: '/contact', Component: Contact, handle: { title: 'Contact', description: 'Get help with Creator Desk exports and find out how to report a problem.' } },
]
export const missing = { path: '*', Component: NotFound, handle: { title: 'Page not found', description: 'This address does not match a Creator Desk tool.' } }
export const routes: RouteObject[] = [{ Component: Layout, children: [...pages, missing] }]
