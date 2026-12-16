#!/usr/bin/env node
/* One version, written everywhere.
   ORDER MATTERS: commit the source change first, then run this, then commit the built files.
   The stamp is the commit that carries the change, so a version number on screen always names
   the commit a bug report should look at. Running it before the commit stamps the commit before
   it, and the number then points at code that does not have the change.
   Source of truth: package.json version + the short commit hash of the build.
   Writes it into: every ?v= query string, the visible footer, the app's own
   VERSION constant, and the service-worker cache name. Run before publishing. */
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
let hash = process.env.BUILD_HASH || '';
if (!hash) {
  try { hash = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); }
  catch { hash = 'nogit'; }
}
const V = `${pkg.version}+${hash}`;

const files = process.argv.slice(2);
if (!files.length) { console.error('usage: node tools/version.mjs <files...>'); process.exit(1); }

let total = 0;
for (const f of files) {
  const before = readFileSync(f, 'utf8');
  let s = before;
  s = s.replace(/(\?v=)[0-9A-Za-z.+-]+/g, `$1${V}`);                                  // asset query strings
  s = s.replace(/·\s*v[0-9][0-9A-Za-z.+-]*/g, `· v${V}`);                             // visible footer
  s = s.replace(/(Nilo Freelance\s)\d+(?:\.\d+)+(?:[0-9A-Za-z.+-]*)/g, `$1${V}`);     // "Nilo Freelance x.y.z"
  s = s.replace(/(NF_VERSION\s*=\s*')[^']*'/g, `$1${V}'`);
  s = s.replace(/(var VERSION\s*=\s*')[^']*'/g, `$1${V}'`);
  s = s.replace(/(VERSION\s*:\s*")[^"]*"/g, `$1${V}"`);   // bundled data object (minified)
  s = s.replace(/const CACHE = '[^']*'/g, `const CACHE = '${pkg.name}-v${V}'`);
  if (s !== before) { writeFileSync(f, s); const n = (before.match(/[0-9]+\.[0-9]+\.[0-9]+/g) || []).length; total++; console.log('patched', f); }
}
console.log('VERSION ' + V + ' (' + total + ' files)');
