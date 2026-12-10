import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8091;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/' || p === '') p = '/index.html';
    const f = join(ROOT, normalize(p));
    if (!f.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }).end(await readFile(f));
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
async function shot(w, h, lang, name, id) {
  const page = await browser.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${PORT}/index.html#/clients`, { waitUntil: 'networkidle0' });
  await page.evaluate((lang) => {
    NiloStore.upsert('clients', { id: 'c-test', name: 'Acme Secret Client', company: 'Acme Ltd', currency: 'USD' });
    NiloStore.state.settings.businessName = 'Nile Studio';
    NiloStore.state.settings.email = 'hello@nilestudio.test';
    NiloStore.state.settings.docLang = lang;
    NiloStore.save();
  }, lang);
  await page.goto(`http://127.0.0.1:${PORT}/index.html#/print/dpa/${id}`, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 600));
  const info = await page.evaluate(() => ({ paper: !!document.querySelector('.paper'), rows: document.querySelectorAll('.dpa-tbl tr').length, overflow: document.documentElement.scrollWidth > window.innerWidth + 1 }));
  await page.screenshot({ path: `/downloads/${name}.png`, fullPage: true });
  console.log(name, JSON.stringify(info), 'errors:', errs.length ? errs : 'none');
  await page.close();
}
await shot(390, 844, 'ar', 'dpa-390-ar', 'c-test');
await shot(1280, 1200, 'en', 'dpa-1280-en', 'c-test');
await shot(1280, 900, 'ar', 'dpa-missing-client', 'nope');
await browser.close(); server.close();
