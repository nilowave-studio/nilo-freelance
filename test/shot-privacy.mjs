/* Screenshot of the privacy screen at desktop and phone width. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8096;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/' || p === '') p = '/index.html';
    const file = join(ROOT, normalize(p));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(await readFile(file));
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=en-US', '--force-device-scale-factor=1'] });
for (const [w, h] of [[1280, 1000], [390, 844]]) {
  const page = await browser.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${PORT}/index.html#/privacy`, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 900));
  const info = await page.evaluate(() => {
    const net = document.getElementById('pv-net'), size = document.getElementById('pv-size');
    return { net: net && net.textContent, size: size && size.textContent, cards: document.querySelectorAll('.card').length, rows: document.querySelectorAll('.pv-th').length, h1: (document.querySelector('h1') || {}).textContent };
  });
  console.log(w, JSON.stringify(info), 'errors:', errs.length ? errs : 'none');
  await page.screenshot({ path: `/downloads/privacy-${w}.png`, fullPage: true });
  await page.close();
}
await browser.close(); server.close();
console.log('privacy shots done');
