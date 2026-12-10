/* Panic button: hidden state and back. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8095;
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
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${PORT}/index.html#/money`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 800));
const before = await page.evaluate(() => ({ veiled: document.documentElement.classList.contains('veiled'), txt: (document.querySelector('.content') || {}).innerText.slice(0, 80) }));
await page.click('.panic-btn');
await new Promise((r) => setTimeout(r, 400));
const mid = await page.evaluate(() => ({ veiled: document.documentElement.classList.contains('veiled'), note: (document.querySelector('.veil-note') || {}).textContent, blur: getComputedStyle(document.querySelector('.content')).filter, hasDots: document.body.innerHTML.indexOf('•••') > -1 }));
await page.screenshot({ path: '/downloads/panic-veiled-1280.png' });
await page.keyboard.down('Control'); await page.keyboard.down('Shift'); await page.keyboard.press('KeyL');
await page.keyboard.up('Shift'); await page.keyboard.up('Control');
await new Promise((r) => setTimeout(r, 400));
const after = await page.evaluate(() => ({ veiled: document.documentElement.classList.contains('veiled'), hasDots: document.body.innerHTML.indexOf('•••') > -1 }));
console.log('before', JSON.stringify(before));
console.log('veiled', JSON.stringify(mid));
console.log('restored', JSON.stringify(after));
console.log('errors:', errs.length ? errs : 'none');
await browser.close(); server.close();
