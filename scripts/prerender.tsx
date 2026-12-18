import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { renderToString } from 'react-dom/server'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { missing, pages, routes } from '../src/routes'

const template = await readFile(join('dist', 'index.html'), 'utf8')
const basename = import.meta.env.BASE_URL
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
for (const page of [...pages, missing]) {
  const notFound = page === missing
  const path = notFound ? '/404' : page.path
  const router = createMemoryRouter(routes, { basename, initialEntries: [`${basename}${path.slice(1)}`] })
  const html = renderToString(<RouterProvider router={router} />)
  router.dispose()
  const target = notFound ? join('dist', '404.html') : join('dist', path.slice(1), 'index.html')
  const content = template
    .replace(/<title>.*?<\/title>/, `<title>${escape(page.handle.title)} | Creator Desk</title>`)
    .replace(/<meta name="description" content="[^"]*" ?\/?>/, `<meta name="description" content="${escape(page.handle.description)}" />`)
    .replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'" />${notFound ? '\n    <meta name="robots" content="noindex" />' : ''}`)
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, content)
}
console.log(`Prerendered ${pages.length} routes and a 404 page.`)
