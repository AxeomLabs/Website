import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import hosting from './vercel.json' with { type: 'json' }

function htmlPages() {
  return {
    name: 'axeom-pages',
    transformIndexHtml: {
      order: 'post',
      async handler(html, ctx) {
        if (!ctx.server) return html
        const { render } = await ctx.server.ssrLoadModule('/src/render.jsx')
        return render(html, ctx.originalUrl || ctx.path)
      },
    },
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', async (_req, res, next) => {
        try {
          const { sitemap } = await server.ssrLoadModule('/src/metadata.js')
          res.setHeader('Content-Type', 'application/xml')
          res.end(sitemap)
        } catch (error) {
          next(error)
        }
      })
    },
    configurePreviewServer(server) {
      const dir = server.config.build.outDir
      server.middlewares.use(async (req, res, next) => {
        for (const { key, value } of hosting.headers[0].headers) res.setHeader(key, value)
        const path = req.url.split('?')[0]
        if (
          path === '/' ||
          path.startsWith('/assets/') ||
          path.startsWith('/fonts/') ||
          (/\.[a-z0-9]+$/i.test(path) && !path.endsWith('.html'))
        )
          return next()
        try {
          const route = path.replace(/\/$/, '').replace(/\.html$/, '')
          const name = /^\/(?:news\/)?[a-z0-9-]+$/.test(route) ? route.slice(1) : '404'
          let content
          if (name !== '404')
            content = await readFile(join(dir, name + '.html')).catch((error) => {
              if (error.code !== 'ENOENT') throw error
            })
          if (!content) {
            res.statusCode = 404
            content = await readFile(join(dir, '404.html'))
          } else if (route !== path || name === 'index') {
            res.statusCode = 308
            res.setHeader('Location', name === 'index' ? '/' : route)
            return res.end()
          }
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(content)
        } catch (error) {
          next(error)
        }
      })
    },
    async writeBundle(options) {
      const { createServer } = await import('vite')
      const server = await createServer({
        configFile: false,
        cacheDir: 'node_modules/.vite-render',
        plugins: [react()],
        appType: 'custom',
        server: { middlewareMode: true, hmr: false, watch: null },
        optimizeDeps: { noDiscovery: true },
      })
      try {
        const { pages, render, sitemap } = await server.ssrLoadModule('/src/render.jsx')
        const template = await readFile(join(options.dir, 'index.html'), 'utf8')
        for (const path of pages) {
          const name = path === '/' ? 'index' : path.slice(1)
          await mkdir(dirname(join(options.dir, name + '.html')), { recursive: true })
          await writeFile(join(options.dir, name + '.html'), render(template, path))
        }
        await writeFile(join(options.dir, 'sitemap.xml'), sitemap)
      } finally {
        await server.close()
      }
    },
  }
}
export default defineConfig({
  plugins: [react(), htmlPages()],
  // One first-party application entry keeps the scene independent of optional module requests.
  build: { chunkSizeWarningLimit: 950 },
  server: { host: '127.0.0.1', port: 5198, strictPort: true },
  preview: { host: '127.0.0.1', port: 5199, strictPort: true },
})
