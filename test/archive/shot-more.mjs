/* Screenshot of the "more" page where the vault entry card lives. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8097;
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
for (const [w, h] of [[1280, 900], [390, 844]]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${PORT}/index.html#/more`, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 900));
  const box = await page.evaluate(() => {
    const a = document.querySelector('a.linkcard[href="#/seal"]');
    if (!a) return null;
    const r = a.getBoundingClientRect();
    const img = a.querySelector('img.seal-ic');
    return { x: r.x, y: r.y, w: r.width, h: r.height, hasImg: !!img, natural: img ? [img.naturalWidth, img.naturalHeight] : null, complete: img ? img.complete : null };
  });
  console.log(w, JSON.stringify(box));
  if (box) {
    await page.screenshot({ path: `/downloads/more-${w}-card.png`, clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: Math.min(w, box.w + 16), height: box.h + 16 } });
  }
  await page.screenshot({ path: `/downloads/more-${w}.png` });
  await page.close();
}
await browser.close(); server.close();
console.log('shots done');
