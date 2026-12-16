/* Data handling statement print page. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8092;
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
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=en-US'] });
const page = await browser.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.setViewport({ width: 1280, height: 1200, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${PORT}/index.html#/clients`, { waitUntil: 'networkidle0' });
await page.evaluate(() => {
  NiloStore.upsert('clients', { id: 'c-test', name: 'Acme Secret Client', company: 'Acme Ltd', currency: 'USD' });
  NiloStore.state.settings.businessName = 'Nile Studio';
  NiloStore.state.settings.email = 'hello@nilestudio.test';
  NiloStore.state.settings.address = '12 Corniche El Nil, Cairo';
  NiloStore.save();
});
await page.goto(`http://127.0.0.1:${PORT}/index.html#/print/dpa/c-test`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 700));
const info = await page.evaluate(() => {
  const p = document.querySelector('.paper');
  if (!p) return { paper: false };
  return { paper: true, rows: p.querySelectorAll('.dpa-tbl tr').length, title: p.querySelector('h1').textContent, hasCsp: !!p.querySelector('.dpa-csp'), cspLen: (p.querySelector('.dpa-csp') || {}).textContent.length };
});
console.log('dpa:', JSON.stringify(info), 'errors:', errs.length ? errs : 'none');
await page.screenshot({ path: '/downloads/dpa-1280.png', fullPage: true });
await browser.close(); server.close();
