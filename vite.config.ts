import { defineConfig, type Plugin } from 'vite'
import { privacyPath, render, renderPrivacy, type Site } from './seo.ts'
import { codes, folder, kinds } from './src/i18n/langs.ts'

const env = process.env
// GitHub Actions sets GITHUB_REPOSITORY, the workflow can override the other two.
const site: Site = {
  // URL lowercases the host, GitHub keeps the case of the account name.
  url: new URL(env.SITE_URL ?? 'http://localhost/').href.replace(/\/*$/, '/'),
  repo: `https://github.com/${env.GITHUB_REPOSITORY || 'OpalkoTree/flickport'}`,
  tribute: env.TRIBUTE_URL || 'https://web.tribute.tg/d/XhX',
}

const all = codes.flatMap((lang) => kinds.map((kind) => ({ lang, kind, path: folder(lang, kind) })))
const policy = (url = '') => codes.find((lang) => url.split('?')[0] === '/' + privacyPath(lang))
const find = (url = '') => all.find(({ path }) => url.split('?')[0] === '/' + path)

function pages(): Plugin {
  let dev = false
  return {
    name: 'flickport-pages',
    enforce: 'post',
    configResolved(config) {
      dev = config.command === 'serve'
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const query = req.url?.split('?')[1]
        if (find(req.url)?.path || policy(req.url)) req.url = '/index.html' + (query ? '?' + query : '')
        next()
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        // A build keeps the placeholders until file names are known.
        if (!dev) return html
        const page = policy(ctx.originalUrl)
        // Styles normally come with the script, which this page does not have.
        if (page)
          return renderPrivacy(html, page, site).replace(
            '</head>',
            '<link rel="stylesheet" href="/src/style.css" /></head>',
          )
        const { lang, kind } = find(ctx.originalUrl) ?? all[0]
        return render(html, lang, kind, site)
      },
    },
    generateBundle(_options, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') throw new Error('index.html is missing from the bundle')
      const template = String(index.source)
      for (const { lang, kind, path } of all) {
        const source = render(template, lang, kind, site)
        if (path) this.emitFile({ type: 'asset', fileName: `${path}index.html`, source })
        else index.source = source
      }
      for (const lang of codes)
        this.emitFile({
          type: 'asset',
          fileName: privacyPath(lang) + 'index.html',
          source: renderPrivacy(template, lang, site),
        })
      // GitHub Pages serves this file at any depth, so its links are absolute.
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: `<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Flickport</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;text-align:center;font:16px/1.5 system-ui,sans-serif;color:#f2f3f5;background:#0e0f11}h1{margin:0;font-size:28px}a{color:#baff38}</style><h1>Page not found</h1><a href="${site.url}">Open the sensitivity converter</a></html>`,
      })
      const date = new Date().toISOString().slice(0, 10)
      const urls = [...all.map(({ path }) => path), ...codes.map(privacyPath)].map(
        (path) => `<url><loc>${site.url + path}</loc><lastmod>${date}</lastmod></url>`,
      )
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nSitemap: ${site.url}sitemap.xml\n`,
      })
    },
  }
}

export default defineConfig({
  // Relative paths work both in a repository subfolder and on a custom domain.
  base: './',
  plugins: [pages()],
  build: {
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three-core', test: /three[\\/]build[\\/]three\.core\.js/ }],
        },
      },
    },
  },
})
