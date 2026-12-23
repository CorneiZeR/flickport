import { defineConfig, type Plugin } from 'vite'
import { render, type Site } from './seo.ts'
import { codes, folder, type Lang } from './src/i18n/langs.ts'

const env = process.env
// GitHub Actions sets GITHUB_REPOSITORY, the workflow sets the other two.
const site: Site = {
  url: (env.SITE_URL ?? 'http://localhost/').replace(/\/*$/, '/'),
  repo: `https://github.com/${env.GITHUB_REPOSITORY || 'OpalkoTree/flickport'}`,
  // The link is hidden until the TRIBUTE_URL repository variable is set.
  tribute: env.TRIBUTE_URL ?? '',
}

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
        const [path, query] = (req.url ?? '').split('?')
        if (codes.some((c) => c !== 'en' && path === `/${c}/`))
          req.url = '/index.html' + (query ? '?' + query : '')
        next()
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        // A build keeps the placeholders until file names are known.
        if (!dev) return html
        const code = (ctx.originalUrl ?? '').split(/[/?]/)[1] as Lang
        return render(html, codes.includes(code) ? code : 'en', site)
      },
    },
    generateBundle(_options, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') throw new Error('index.html is missing from the bundle')
      const template = String(index.source)
      for (const code of codes) {
        const source = render(template, code, site)
        if (code === 'en') index.source = source
        else this.emitFile({ type: 'asset', fileName: `${folder(code)}index.html`, source })
      }
      const date = new Date().toISOString().slice(0, 10)
      const urls = codes.map(
        (c) => `<url><loc>${site.url + folder(c)}</loc><lastmod>${date}</lastmod></url>`,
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
