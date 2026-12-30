import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { getSeo, PUBLIC_PAGES, renderSeoHtml, SITE_URL } from '../src/lib/seo.js'

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')

test('sitemap lists exactly the public pages and robots.txt points to it', () => {
  const urls = [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url)
  assert.deepEqual(urls, Object.keys(PUBLIC_PAGES).map((path) => getSeo(path).url))
  assert.ok(read('public/robots.txt').includes(`Sitemap: ${SITE_URL}/sitemap.xml`))
})

test('each public page gets its own title, description, canonical and og tags', () => {
  const home = read('index.html')
  for (const path of Object.keys(PUBLIC_PAGES)) {
    const html = renderSeoHtml(home, path)
    const { title, description, url } = getSeo(path)
    for (const tag of [
      `<title>${title}</title>`,
      `<meta name="description" content="${description}" />`,
      `<link rel="canonical" href="${url}" />`,
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${description}" />`,
      `<meta property="og:url" content="${url}" />`,
    ]) assert.ok(html.includes(tag), `${path} is missing ${tag}`)
  }
})

test('private, demo and unknown pages are not indexable', () => {
  for (const path of ['/login', '/register', '/appointments', '/demo-accounts', '/me/profile', '/admin/patients', '/khong-ton-tai']) {
    assert.equal(getSeo(path), null, path)
  }
  assert.equal(getSeo('/specialties').url, `${SITE_URL}/doctors`)
})
