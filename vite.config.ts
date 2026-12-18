import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'creator-desk-preview-indexes',
    configurePreviewServer(server) {
      const output = resolve(server.config.root, server.config.build.outDir)
      server.middlewares.use((request, _response, next) => {
        const [path = '', query] = (request.url ?? '').split(/\?(.*)/s, 2)
        const directory = /^\/([a-z]+(?:-[a-z]+)*)\/?$/.exec(path)?.[1]
        if (directory && existsSync(resolve(output, directory, 'index.html'))) {
          request.url = `/${directory}/index.html${query ? `?${query}` : ''}`
        }
        next()
      })
    },
  }],
  build: { modulePreload: { polyfill: false } },
})
