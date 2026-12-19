import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.DEPLOY_BASE ?? '/creator-assistant/',
  plugins: [react(), tailwindcss(), {
    name: 'creator-desk-preview-indexes',
    configurePreviewServer(server) {
      const output = resolve(server.config.root, server.config.build.outDir)
      const { base } = server.config
      server.middlewares.use((request, _response, next) => {
        const [path = '', query] = (request.url ?? '').split(/\?(.*)/s, 2)
        const directory = path.startsWith(base)
          ? /^([a-z]+(?:-[a-z]+)*)\/?$/.exec(path.slice(base.length))?.[1]
          : undefined
        if (directory && existsSync(resolve(output, directory, 'index.html'))) {
          request.url = `${base}${directory}/index.html${query ? `?${query}` : ''}`
        }
        next()
      })
    },
  }],
  build: { modulePreload: { polyfill: false } },
})
