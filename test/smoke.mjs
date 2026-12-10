/* Smoke check: serve the repo, open every route in Chrome, and fail on any
   page error, console error, or empty screen. Catches a broken bundle.
   Usage: node test/smoke.mjs [--routes-only] */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = new URL('..', import.meta.url).pathname;
const PORT = 8099;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.jpg': 'image/jpeg' };

const ROUTES = ['home', 'dashboard', 'clients', 'projects', 'documents', 'time', 'money', 'reports', 'tasks', 'calendar', 'leads', 'agreements', 'proposals', 'briefs', 'portfolio', 'testimonials', 'samples', 'team', 'savings', 'tools', 'pricing', 'hours', 'aging', 'deadlines', 'focus', 'week', 'vacation', 'sources', 'about', 'settings', 'more', 'search', 'messages', 'formlib', 'lessons', 'client', 'doc', 'printreport'];

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/' || p === '') p = '/index.html';
    const file = join(ROOT, normalize(p));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    const buf = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(buf);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((r) => server.listen(PORT, r));

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage']
});
const page = await browser.newPage();
const problems = [];
let current = '';
page.on('pageerror', (e) => problems.push(`${current}: pageerror ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') problems.push(`${current}: console ${m.text()}`); });

// seed sample data so list screens have something to draw
await page.goto(`http://127.0.0.1:${PORT}/index.html?sample=en`, { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 600));

for (const route of ROUTES) {
  current = route;
  await page.evaluate((r) => { location.hash = '#/' + r; }, route);
  await new Promise((r) => setTimeout(r, 120));
  const size = await page.evaluate(() => (document.getElementById('app').innerHTML || '').length);
  if (size < 200) problems.push(`${route}: empty screen (${size} chars)`);
}

await browser.close();
server.close();
if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`smoke failed: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`smoke ok: ${ROUTES.length} routes rendered, no page or console errors`);
