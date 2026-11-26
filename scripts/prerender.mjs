// Crawls the built app and writes static HTML per route so search engines get real content (HTTP 200),
// then generates sitemap.xml and robots.txt. Run after `vite build` with the same BASE_PATH.
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { preview } from 'vite';
import { chromium } from '@playwright/test';

const dist = 'dist';
const base = process.env.BASE_PATH ?? '/';
const site = (process.env.VITE_SITE_URL ?? 'http://localhost').replace(/\/+$/, '');
const port = 4180;

// The untouched SPA shell becomes 404.html, so unknown URLs return a real 404 status but still render the app's not-found page.
await copyFile(join(dist, 'index.html'), join(dist, '404.html'));

const server = await preview({ base, preview: { port, strictPort: true, host: '127.0.0.1' } });
const origin = `http://127.0.0.1:${port}`;
const browser = await chromium.launch();
const context = await browser.newContext({ serviceWorkers: 'block' });
// Pages render in parallel; each worker takes the next discovered route until the queue drains.
const concurrency = Number(process.env.PRERENDER_CONCURRENCY ?? 6);

const routes = []; // indexable routes for the sitemap
let pages = 0;
const seen = new Set(['/']);
const queue = ['/'];
let active = 0;

async function render(page, route) {
  await page.goto(`${origin}${base}${route.slice(1)}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('main h1, main h2', { timeout: 15000 });
  const links = await page.$$eval('a[href]', (anchors) => anchors.map((a) => a.getAttribute('href')));
  for (const href of links) {
    if (!href?.startsWith(base)) continue;
    const path = `/${href.slice(base.length)}`.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
    if (/\.[a-z0-9]+$/i.test(path) || seen.has(path)) continue;
    seen.add(path);
    queue.push(path);
  }
  if (await page.locator('main').getByText('does not exist').count()) return;
  const noindex = await page.locator('meta[name="robots"][content*="noindex"]').count();
  // Emotion injects rules via CSSOM, so its <style> tags serialize empty; drop them and let the client re-inject.
  await page.evaluate(() => document.querySelectorAll('style[data-emotion]').forEach((node) => node.remove()));
  const html = `<!doctype html>\n${await page.evaluate(() => document.documentElement.outerHTML)}`;
  const file = route === '/' ? join(dist, 'index.html') : join(dist, route.slice(1), 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  pages++;
  if (!noindex) routes.push(route);
}

async function worker() {
  const page = await context.newPage();
  for (;;) {
    const route = queue.shift();
    if (route === undefined) {
      if (active === 0) break; // nothing queued and nobody can discover more
      await new Promise((resolve) => setTimeout(resolve, 50));
      continue;
    }
    active++;
    try { await render(page, route); } finally { active--; }
  }
  await page.close();
}

try {
  const started = Date.now();
  await Promise.all(Array.from({ length: concurrency }, worker));
  console.log(`Rendered in ${((Date.now() - started) / 1000).toFixed(1)}s with ${concurrency} workers`);
} finally {
  await browser.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
const today = new Date().toISOString().slice(0, 10);
const url = (route) => `${site}${route === '/' ? '/' : `${route}/`}`;
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.sort().map((route) => `  <url><loc>${url(route)}</loc><lastmod>${today}</lastmod><priority>${route === '/' ? '1.0' : /^\/(aws\/services|concepts|compare|tutorials)\/./.test(route) || /^\/certifications\/[^/]+$/.test(route) ? '0.8' : '0.6'}</priority></url>`).join('\n')}
</urlset>
`);
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`Prerendered ${pages} pages (${routes.length} indexable); sitemap at ${site}/sitemap.xml`);
