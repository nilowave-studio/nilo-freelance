/* Rebuilds js/bundle.min.js from the source files, in load order.
   index.html loads only the bundle (plus js/fx-coins.js), so a change in js/
   does not reach the browser until this runs. Order matters: a file may read
   another module's global at load time (store.js reads NiloCore, every app*.js
   reads NiloUI), so keep the list below in dependency order.
   Usage: npm run build:bundle  (then npm run build for the preflight check). */
import { readFileSync, writeFileSync } from 'node:fs';
import { minify } from 'terser';

// Load order. Add a new module where it belongs, never at the end by default.
const ORDER = [
  'js/data.js',
  'js/core.js',
  'js/i18n.js',
  // The shipped bundle has always carried ar + en only; the other lang-*.js files
  // exist in the repo but are not loaded by index.html. Adding them here would
  // switch ten dormant languages on in production, so that is a separate decision.
  'js/lang-ar.js', 'js/lang-en.js',
  'js/templates.js',
  'js/store.js',
  'js/sample.js',
  'js/app.js',
  'js/app2.js',
  // library.js and home.js must load after app.js: their IIFEs read NiloUI and
  // register views and strings at load time. Everything that reads NiloLib at
  // load time has to come after library.js too.
  'js/seal.js',
  'js/library.js',
  'js/home.js',
  'js/vendor-qrcode.js',
  'js/app3.js', 'js/app4.js', 'js/app5.js', 'js/app6.js', 'js/app7.js', 'js/app8.js',
  'js/app9.js', 'js/app10.js', 'js/app11.js', 'js/app12.js', 'js/app13.js', 'js/app14.js', 'js/app15.js', 'js/seal-client.js',
  'js/sound.js',
  'js/main.js'
];

const parts = ORDER.map((file) => {
  const code = readFileSync(file, 'utf8');
  // a stray missing semicolon at a file boundary would join two IIFEs
  return `/* ${file} */\n${code}\n;\n`;
});

const out = await minify(parts.join(''), {
  compress: true,
  mangle: true,
  format: { comments: false }
});
if (out.error) throw out.error;
writeFileSync('js/bundle.min.js', out.code);
console.log(`bundle: ${ORDER.length} files, ${out.code.length} bytes`);
