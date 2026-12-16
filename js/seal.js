/* «مختوم» (Sealed): the vault.
   One passphrase, plus a printed recovery key, wrap a random data key; the data
   key encrypts the whole app state. The passphrase is never stored, the data key
   lives in memory only, and nothing in this file talks to a network: no fetch,
   no XHR, no beacon, no worker.
   Storage shape (see store.js): { app, seal:1, kdf:{iter,saltP,saltR},
   wrapped:{p:{iv,data}, r:{iv,data}}, iv, data, createdAt, savedAt }.
   The wrapped keys sit outside the encrypted body on purpose: they are needed to
   open it, and they are useless without the passphrase or the recovery key. */
(function (root) {
  'use strict';
  var C = root.NiloCore;
  var ITER = 600000;
  var ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 symbols, no I/O/0/1
  var GROUPS = 6, GROUP_LEN = 4, RECOVERY_LEN = GROUPS * GROUP_LEN;

  var V = {
    header: null, key: null, sealed: false, unlocked: false,
    fails: 0, waitUntil: 0, lastUnlock: '', idleMin: 5, timer: null, hiddenAt: 0, lockEl: null
  };

  /* ---------- crypto ---------- */
  function cryptoObj() { return root.crypto || (typeof globalThis !== 'undefined' ? globalThis.crypto : null); }
  function subtle() { var c = cryptoObj(); return c && c.subtle; }
  function supported() { return !!(subtle() && cryptoObj().getRandomValues && root.TextEncoder && root.TextDecoder && root.btoa && root.atob); }
  function rnd(n) { var u = new Uint8Array(n); cryptoObj().getRandomValues(u); return u; }
  function toB64(u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return root.btoa(s); }
  function fromB64(b) { var s = root.atob(String(b || '')), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function utf8(s) { return new root.TextEncoder().encode(String(s)); }
  function sha256Hex(u8) {
    return subtle().digest('SHA-256', u8).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }

  function deriveKEK(secret, saltB64, iter) {
    return subtle().importKey('raw', utf8(secret), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return subtle().deriveKey(
        { name: 'PBKDF2', salt: fromB64(saltB64), iterations: iter || ITER, hash: 'SHA-256' },
        k, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']
      );
    });
  }

  /* ---------- recovery key ---------- */
  function newRecoveryKey() {
    var out = '';
    var bytes = rnd(RECOVERY_LEN);
    for (var i = 0; i < RECOVERY_LEN; i++) out += ALPHA.charAt(bytes[i] % ALPHA.length);
    return out;
  }
  function normalizeRecovery(str) {
    return String(str || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  }
  function formatRecovery(str) {
    var s = normalizeRecovery(str), parts = [];
    for (var i = 0; i < s.length; i += GROUP_LEN) parts.push(s.slice(i, i + GROUP_LEN));
    return parts.join('-');
  }

  /* ---------- set up: wrap a fresh data key with both keys ---------- */
  /* recovery: pass the key the screen already showed, so the printed card and
     the wrapped key are the same string. Without one, a fresh key is made. */
  function setup(passphrase, recovery) {
    if (!supported()) return Promise.reject(new Error('unsupported'));
    var saltP = toB64(rnd(16)), saltR = toB64(rnd(16));
    recovery = normalizeRecovery(recovery || newRecoveryKey());
    if (recovery.length !== RECOVERY_LEN) return Promise.reject(new Error('bad recovery key'));
    return subtle().generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']).then(function (dataKey) {
      return Promise.all([deriveKEK(passphrase, saltP), deriveKEK(normalizeRecovery(recovery), saltR)]).then(function (kek) {
        var ivP = rnd(12), ivR = rnd(12);
        return Promise.all([
          subtle().wrapKey('raw', dataKey, kek[0], { name: 'AES-GCM', iv: ivP }),
          subtle().wrapKey('raw', dataKey, kek[1], { name: 'AES-GCM', iv: ivR })
        ]).then(function (wrapped) {
          var header = {
            app: 'nilo-freelance', seal: 1,
            kdf: { iter: ITER, saltP: saltP, saltR: saltR },
            wrapped: {
              p: { iv: toB64(ivP), data: toB64(new Uint8Array(wrapped[0])) },
              r: { iv: toB64(ivR), data: toB64(new Uint8Array(wrapped[1])) }
            },
            createdAt: new Date().toISOString(),
            lang: (root.NiloStore && root.NiloStore.state && root.NiloStore.state.settings && root.NiloStore.state.settings.lang) || 'en'
          };
          return { header: header, key: dataKey, recovery: formatRecovery(recovery) };
        });
      });
    });
  }

  function unwrapDataKey(secret, record, which) {
    var w = record && record.wrapped && record.wrapped[which];
    if (!w || !record.kdf) return Promise.reject(new Error('no wrapped key'));
    var salt = which === 'r' ? record.kdf.saltR : record.kdf.saltP;
    return deriveKEK(which === 'r' ? normalizeRecovery(secret) : String(secret), salt, record.kdf.iter).then(function (kek) {
      return subtle().unwrapKey('raw', fromB64(w.data), kek, { name: 'AES-GCM', iv: fromB64(w.iv) },
        { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
    });
  }

  function headerOf(record) {
    return { app: 'nilo-freelance', seal: 1, kdf: record.kdf, wrapped: record.wrapped, createdAt: record.createdAt || '', lang: record.lang || '' };
  }

  /* ---------- state in and out ---------- */
  function encryptState(state, key, header) {
    var iv = rnd(12);
    return subtle().encrypt({ name: 'AES-GCM', iv: iv }, key, utf8(JSON.stringify(state))).then(function (ct) {
      var rec = headerOf(header);
      rec.iv = toB64(iv);
      rec.data = toB64(new Uint8Array(ct));
      rec.savedAt = new Date().toISOString();
      return rec;
    });
  }
  function decryptState(record, key) {
    return subtle().decrypt({ name: 'AES-GCM', iv: fromB64(record.iv) }, key, fromB64(record.data)).then(function (pt) {
      return JSON.parse(new root.TextDecoder().decode(pt));
    });
  }

  /* ---------- passphrase strength (length and variety, nothing clever) ---------- */
  function strength(pass) {
    var s = String(pass || '');
    if (s.length < 12) return 0;
    if (/^(.)\1+$/.test(s) || /^(?:0123|1234|abcd|qwerty|password)/i.test(s)) return 0;
    var variety = 0;
    if (/[a-z]/.test(s)) variety++;
    if (/[A-Z]/.test(s)) variety++;
    if (/[0-9]/.test(s)) variety++;
    if (/[^A-Za-z0-9]/.test(s)) variety++;
    var score = 1;
    if (s.length >= 16) score++;
    if (variety >= 3) score++;
    if (s.length >= 20 && variety >= 3) score = 3;
    return Math.min(3, score);
  }

  /* ---------- network attempts ----------
     The app is built to make none after the shell has loaded. Counting the
     calls the page can make turns that claim into something a user can see, and
     says so out loud if a library ever tries. */
  var net = { attempts: [], installed: false };
  function countNet(kind, url) { net.attempts.push({ kind: kind, url: String(url || ''), ts: Date.now() }); }
  function installNetCounter() {
    if (net.installed || !root.fetch) return;
    net.installed = true;
    var origFetch = root.fetch;
    root.fetch = function (input) {
      countNet('fetch', input && input.url ? input.url : input);
      return origFetch.apply(root, arguments);
    };
    if (root.XMLHttpRequest && root.XMLHttpRequest.prototype) {
      var open = root.XMLHttpRequest.prototype.open;
      root.XMLHttpRequest.prototype.open = function (m, u) { countNet('xhr', u); return open.apply(this, arguments); };
    }
    if (root.navigator && root.navigator.sendBeacon) {
      var beacon = root.navigator.sendBeacon.bind(root.navigator);
      root.navigator.sendBeacon = function (u) { countNet('beacon', u); return beacon.apply(null, arguments); };
    }
    if (root.EventSource) {
      var ES = root.EventSource;
      var ESWrap = function (u) { countNet('eventsource', u); return new ES(u); };
      ESWrap.prototype = ES.prototype;
      root.EventSource = ESWrap;
    }
    if (root.WebSocket) {
      var WS = root.WebSocket;
      var WSWrap = function (u) { countNet('websocket', u); return new WS(u); };
      WSWrap.prototype = WS.prototype;
      WSWrap.OPEN = WS.OPEN; WSWrap.CLOSED = WS.CLOSED; WSWrap.CLOSING = WS.CLOSING; WSWrap.CONNECTING = WS.CONNECTING;
      root.WebSocket = WSWrap;
    }
  }
  installNetCounter();

  /* ---------- audit log: append-only hash chain ---------- */
  function auditAppend(state, action, entity, entityId, meta) {
    if (!state.audit) state.audit = [];
    var prev = state.audit.length ? state.audit[state.audit.length - 1].hash : 'genesis';
    var ts = new Date().toISOString();
    var body = [prev, ts, action, entity || '', entityId || '', JSON.stringify(meta || {})].join('|');
    return sha256Hex(utf8(body)).then(function (hash) {
      var entry = { id: C && C.uid ? C.uid() : String(Date.now()), ts: ts, action: action, entity: entity || '', entityId: entityId || '', meta: meta || {}, prevHash: prev, hash: hash };
      state.audit.push(entry);
      return entry;
    });
  }
  function auditVerify(state) {
    var list = (state && state.audit) || [];
    var i = 0;
    function step() {
      if (i >= list.length) return Promise.resolve({ ok: true, count: list.length });
      var e = list[i], prev = i === 0 ? 'genesis' : list[i - 1].hash;
      var body = [prev, e.ts, e.action, e.entity || '', e.entityId || '', JSON.stringify(e.meta || {})].join('|');
      return sha256Hex(utf8(body)).then(function (hash) {
        if (e.prevHash !== prev || e.hash !== hash) return { ok: false, at: i, count: list.length };
        i++; return step();
      });
    }
    return step();
  }

  var api = {
    ITER: ITER, supported: supported, strength: strength,
    newRecoveryKey: newRecoveryKey, normalizeRecovery: normalizeRecovery, formatRecovery: formatRecovery,
    setup: setup, unwrapDataKey: unwrapDataKey, headerOf: headerOf,
    encryptState: encryptState, decryptState: decryptState,
    auditAppend: auditAppend, auditVerify: auditVerify,
    netAttempts: function () { return { count: net.attempts.length, list: net.attempts.slice() }; },
    purgeTemp: purgeTemp,
    trackUrl: trackUrl,
    isSealed: function () { return V.sealed; },
    isLocked: function () { return V.sealed && !V.unlocked; },
    lock: function () { lockNow(); },
    key: function () { return V.key; },
    header: function () { return V.header; }
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = api; root.NiloSeal = api; }

  /* ---------- browser only from here ---------- */
  if (typeof document === 'undefined' || !root.NiloUI) return;
  root.NiloSeal = api;

  var U = root.NiloUI, S = root.NiloStore, I = root.NiloI18n;
  var t = U.t, esc = U.esc, icon = U.icon;
  var views = U.views, acts = U.acts;

  var wiz = { step: 1, pass: '', recovery: '', header: null, key: null, positions: [], busy: false, err: '' };

  /* The lock screen must speak the language the vault was sealed in: the app
     state (which holds the setting) is not readable until it is open. */
  function lockLang() {
    var rec = S.lockedRecord;
    if (rec && rec.lang) return rec.lang;
    return (S.state && S.state.settings && S.state.settings.lang) || 'en';
  }
  function tl(k) { return I.t(k, lockLang()); }

  function pickPositions() {
    var pool = [], i;
    for (i = 0; i < RECOVERY_LEN; i++) pool.push(i);
    var out = [];
    while (out.length < 3) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out.sort(function (a, b) { return a - b; });
  }

  /* ---------- the mark ----------
     Sun over the Nile inside a seal ring: the studio mark, stamped. Drawn here
     rather than reused from the icon set so the vault has one heavier mark. */
  function sealMark(cls) {
    return '<img class="seal-sigil ' + (cls || '') + '" src="img/seal-mark.webp" width="512" height="512"' +
      ' alt="" decoding="async" draggable="false">';
  }

  /* The mark split in two halves, so it can come apart when the vault opens. */
  function sealSplit() {
    return '<div class="seal-hero seal-split"><span class="ha">' + sealMark('big') + '</span>' +
      '<span class="hb">' + sealMark('big') + '</span></div>';
  }

  function waveArt(cls) {
    function rows(o) {
      return '<path d="M' + o + ' 62C' + (o + 180) + ' 40 ' + (o + 300) + ' 84 ' + (o + 480) + ' 66S' + (o + 780) + ' 42 ' + (o + 960) + ' 64S' + (o + 1260) + ' 88 ' + (o + 1440) + ' 58V120H' + o + 'Z" fill="#3f7d8c" opacity=".18"/>' +
        '<path d="M' + o + ' 80C' + (o + 160) + ' 60 ' + (o + 320) + ' 96 ' + (o + 500) + ' 80S' + (o + 820) + ' 58 ' + (o + 1000) + ' 78S' + (o + 1300) + ' 98 ' + (o + 1440) + ' 74V120H' + o + 'Z" fill="#3f7d8c" opacity=".3"/>' +
        '<path d="M' + o + ' 96C' + (o + 200) + ' 80 ' + (o + 360) + ' 108 ' + (o + 560) + ' 96S' + (o + 900) + ' 78 ' + (o + 1100) + ' 94S' + (o + 1340) + ' 108 ' + (o + 1440) + ' 92V120H' + o + 'Z" fill="#c9a24b" opacity=".22"/>';
    }
    /* Two copies side by side inside a double-width viewBox; the group drifts by
       one copy and repeats, so the Nile moves without a visible seam. */
    return '<svg class="seal-waves ' + (cls || '') + '" viewBox="0 0 2880 120" preserveAspectRatio="none" aria-hidden="true">' +
      '<g class="wv">' + rows(0) + rows(1440) + '</g></svg>';
  }

  function eyeIcon(open) {
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (open
        ? '<path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 002.8 2.8"/><path d="M9.9 5.2A9.7 9.7 0 0112 5c5 0 8.5 4 9.5 7-.4 1.3-1.2 2.7-2.4 3.9M6.2 6.4C4.3 7.7 3.1 9.4 2.5 12c1 3 4.5 7 9.5 7 1.5 0 2.9-.4 4.1-1"/>'
        : '<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/>') +
      '</svg>';
  }

  function stepsHtml(step) {
    var out = '<div class="seal-steps" aria-hidden="true">';
    for (var i = 1; i <= 3; i++) out += '<i class="' + (i < step ? 'done' : i === step ? 'on' : '') + '"></i>';
    return out + '</div>';
  }

  /* One full-bleed page: brand line, optional step rail, the stage, the Nile. */
  function sealPage(inner, step) {
    return '<div class="seal-page">' +
      '<div class="seal-top"><span class="seal-brand">Nilowave</span></div>' +
      (step ? stepsHtml(step) : '') +
      '<div class="seal-stage">' + inner + '</div>' +
      waveArt() +
      '</div>';
  }

  function field(id, label, opts) {
    opts = opts || {};
    return '<label class="seal-field" for="' + id + '">' +
      '<span class="seal-label">' + esc(label) + '</span>' +
      '<span class="seal-input">' +
        '<input id="' + id + '" type="' + (opts.type || 'password') + '" autocomplete="' + (opts.autocomplete || 'off') + '" spellcheck="false"' +
          (opts.dir ? ' dir="' + opts.dir + '"' : '') + (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : '') + '>' +
        (opts.eye ? '<button type="button" class="seal-eye" id="' + id + '-eye" data-act="seal-show" aria-label="' + esc(t('sealShow')) + '">' + esc(t('sealShow')) + '</button>' : '') +
      '</span></label>';
  }

  function strengthBar(pass) {
    var sc = api.strength(pass), pct = ((sc + 1) / 4) * 100;
    var labels = [t('sealWeak'), t('sealFair'), t('sealGood'), t('sealStrong')];
    return '<div class="seal-meter" data-score="' + sc + '"><i style="width:' + pct + '%"></i></div>' +
      '<span class="seal-meter-word" id="seal-meter-word">' + esc(labels[sc]) + '</span>';
  }

  /* ---------- lock ---------- */
  function paintLock() {
    if (V.lockEl && document.body.contains(V.lockEl)) return;
    var app = document.getElementById('app');
    if (app) app.innerHTML = '';
    var d = document.createElement('div');
    d.id = 'seal-lock'; d.className = 'seal-ov';
    d.innerHTML = sealPage(
      '<div class="reveal">' + sealSplit() + '</div>' +
      '<h1 class="seal-h1">' + esc(tl('sealLockedTitle')) + '</h1>' +
      '<i class="seal-diamond"></i>' +
      '<p class="seal-sub">' + esc(tl('sealNoteNoSync')) + '</p>' +
      field('seal-unlock-pass', tl('sealPass'), { autocomplete: 'current-password' }) +
      '<p class="seal-err" id="seal-unlock-err"></p>' +
      '<button type="button" class="seal-btn" id="seal-unlock-go">' + esc(tl('sealUnlock')) + '</button>' +
      '<div class="seal-quiet">' +
        '<button type="button" class="seal-link" id="seal-forgot">' + esc(tl('sealForgot')) + '</button>' +
        '<div class="seal-rec" id="seal-rec" hidden>' +
          field('seal-unlock-rec', tl('sealRecoveryTitle'), { dir: 'ltr', placeholder: tl('sealRecoveryPh') }) +
          '<button type="button" class="seal-btn ghost" id="seal-unlock-rec-go">' + esc(tl('sealUseRecovery')) + '</button>' +
        '</div>' +
        '<button type="button" class="seal-link faint" id="seal-wipe-link">' + esc(tl('sealWipeLink')) + '</button>' +
      '</div>'
    );
    document.body.appendChild(d);
    V.lockEl = d;
    var passEl = d.querySelector('#seal-unlock-pass');
    if (passEl) { try { passEl.focus(); } catch (e) {} }
    d.querySelector('#seal-unlock-go').onclick = function () { submitUnlock(passEl.value, 'p', d); };
    passEl.onkeydown = function (e) { if (e.key === 'Enter') submitUnlock(passEl.value, 'p', d); };
    d.querySelector('#seal-forgot').onclick = function () {
      var box = d.querySelector('#seal-rec'); box.hidden = !box.hidden;
      var r = d.querySelector('#seal-unlock-rec'); if (r && !box.hidden) r.focus();
    };
    var recEl = d.querySelector('#seal-unlock-rec');
    d.querySelector('#seal-unlock-rec-go').onclick = function () { submitUnlock(recEl.value, 'r', d); };
    recEl.onkeydown = function (e) { if (e.key === 'Enter') submitUnlock(recEl.value, 'r', d); };
    d.querySelector('#seal-wipe-link').onclick = wipePrompt;
  }
  function hideLock() {
    if (V.lockEl && V.lockEl.parentNode) V.lockEl.parentNode.removeChild(V.lockEl);
    V.lockEl = null;
  }
  function lockError(d, msg) {
    var el = d.querySelector('#seal-unlock-err');
    if (el) el.textContent = msg;
    var stage = d.querySelector('.seal-stage');
    if (stage) { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); }
  }
  function submitUnlock(secret, which, d) {
    if (!supported()) { lockError(d, tl('sealUnsupported')); return; }
    var now = Date.now();
    if (V.waitUntil > now) {
      lockError(d, tl('sealWait').replace('{n}', Math.ceil((V.waitUntil - now) / 1000)));
      return;
    }
    if (!String(secret || '').trim()) { lockError(d, which === 'r' ? tl('sealRecoveryWrong') : tl('sealWrong')); return; }
    var rec = S.lockedRecord;
    if (!rec) { lockError(d, tl('sealWrong')); return; }
    var btn = d.querySelector(which === 'r' ? '#seal-unlock-rec-go' : '#seal-unlock-go');
    if (btn) btn.disabled = true;
    api.unwrapDataKey(secret, rec, which).then(function (key) {
      return api.decryptState(rec, key).then(function (state) {
        if (!C.validateState(state)) throw new Error('bad state');
        V.key = key; V.header = api.headerOf(rec); V.sealed = true; V.unlocked = true;
        V.fails = 0; V.waitUntil = 0; V.lastUnlock = new Date().toISOString();
        S.lockedRecord = null; S.lastRecord = rec; S.locked = false; S.seal = { header: V.header, key: key };
        S.state = S.migrate(state);
        if (!S.state.settings.seal) S.state.settings.seal = {};
        S.state.settings.seal.lastUnlock = V.lastUnlock;
        V.idleMin = Number(S.state.settings.seal.autoLockMin);
        if (isNaN(V.idleMin)) V.idleMin = 5;
        return api.auditAppend(S.state, 'unlock', 'vault', '', { via: which === 'r' ? 'recovery' : 'passphrase' }).then(function () {
          S.save();
          unlockFx(d, function () {
            hideLock();
            armIdle();
            U.render();
          });
        });
      });
    }).catch(function () {
      V.fails++;
      if (V.fails >= 6) V.waitUntil = Date.now() + 10000;
      else if (V.fails >= 3) V.waitUntil = Date.now() + 2000;
      if (btn) btn.disabled = false;
      var el = d.querySelector(which === 'r' ? '#seal-unlock-rec' : '#seal-unlock-pass');
      if (el) el.value = '';
      lockError(d, which === 'r' ? tl('sealRecoveryWrong') : tl('sealWrong'));
    });
  }

  /* Opening: the seal comes apart, one gold line crosses the screen, then the
     app returns. Reduced motion gets the app back straight away. */
  function unlockFx(d, done) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !d) { done(); return; }
    d.classList.add('seal-unlocking');
    var sweep = document.createElement('div');
    sweep.className = 'seal-sweep';
    d.appendChild(sweep);
    setTimeout(done, 620);
  }

  /* The page going away is the last moment the app can drop what it made. */
  try { window.addEventListener('pagehide', function () { try { purgeTemp(); } catch (e) {} }); } catch (e) {}

  /* ---------- temporary plaintext the app itself created ---------- */
  var temp = { urls: [], secret: '' };
  function trackUrl(u) { if (u) temp.urls.push(u); }
  function clearClipboardIf(sec) {
    if (!sec || !navigator.clipboard || !navigator.clipboard.readText) return;
    navigator.clipboard.readText().then(function (cur) {
      if (cur === sec) navigator.clipboard.writeText('').catch(function () {});
    }).catch(function () {});
  }
  function purgeTemp() {
    temp.urls.splice(0).forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
    var sec = temp.secret; temp.secret = '';
    clearClipboardIf(sec);
    try {
      Array.prototype.forEach.call(document.querySelectorAll('input, textarea'), function (el) {
        if (el.type !== 'hidden') el.value = '';
      });
    } catch (e) {}
  }

  function lockNow() {
    if (!V.sealed || !V.unlocked) return;
    try { S.flush(); } catch (e) {}
    S.lockedRecord = S.lastRecord || S.lockedRecord;
    V.key = null; V.unlocked = false;
    S.locked = true; S.seal = null;
    S.state = S.emptyState();
    purgeTemp();
    clearTimeout(V.timer);
    paintLock();
  }

  function wipePrompt() {
    U.modal(t('sealWipeTitle'), '<p class="muted">' + esc(t('sealWipeLead')) + '</p>' +
      '<div class="fld"><span>' + esc(t('sealWipeWord')) + '</span><input name="word" dir="ltr" autocomplete="off"></div>', function (v) {
      if (String(v.word || '').trim() !== t('sealWipeWord')) return t('sealWrong');
      S.erase().then(function () { location.hash = '#/home'; location.reload(); });
    });
  }

  /* ---------- idle + tab-hide auto-lock ---------- */
  function armIdle() {
    clearTimeout(V.timer);
    if (!V.sealed || !V.unlocked || !V.idleMin) return;
    V.timer = setTimeout(lockNow, V.idleMin * 60000);
  }
  document.addEventListener('pointerdown', function () { armIdle(); }, true);
  document.addEventListener('keydown', function () { armIdle(); }, true);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { V.hiddenAt = Date.now(); return; }
    if (V.hiddenAt && Date.now() - V.hiddenAt > 30000) lockNow();
  });

  /* ---------- setup: three full-screen steps ---------- */
  function stepPass() {
    return sealPage(
      '<div class="seal-hero">' + sealMark('big') + '</div>' +
      '<h1 class="seal-h1">' + esc(t('sealTitle')) + '</h1>' +
      '<p class="seal-sub">' + esc(t('sealLead')) + '</p>' +
      field('seal-pass', t('sealPass'), { eye: true, autocomplete: 'new-password' }) +
      '<div class="seal-meter-row"><div id="seal-meter">' + strengthBar('') + '</div></div>' +
      '<p class="seal-hint">' + esc(t('sealPassHint')) + '</p>' +
      '<p class="seal-err" id="seal-wiz-err">' + esc(wiz.err) + '</p>' +
      '<button type="button" class="seal-btn" data-act="seal-next">' + esc(t('sealNext')) + '</button>',
      1
    );
  }

  function certHtml(key, cls) {
    var groups = formatRecovery(key).split('-');
    return '<div class="seal-cert ' + (cls || '') + '">' +
      '<div class="seal-cert-top">' + sealMark('small') + '</div>' +
      '<div class="seal-cert-title">' + esc(t('sealRecoveryTitle')) + '</div>' +
      '<div class="seal-cert-key">' + groups.map(function (g, gi) {
        return '<b>' + g.split('').map(function (ch, ci) {
          return '<i style="--i:' + (gi * 5 + ci) + '">' + esc(ch) + '</i>';
        }).join('') + '</b>';
      }).join('') + '</div>' +
      '<div class="seal-cert-rule"></div>' +
      '<div class="seal-cert-foot"><span>NILOWAVE</span><span dir="ltr">' + esc(C.todayISO()) + '</span></div>' +
      '</div>';
  }

  function stepRecovery() {
    var inputs = wiz.positions.map(function (p, i) {
      return '<label class="seal-char"><span>' + (p + 1) + '</span><input maxlength="1" data-i="' + i + '" dir="ltr" autocomplete="off" aria-label="' + (p + 1) + '"></label>';
    }).join('');
    return sealPage(
      '<h1 class="seal-h1 sm">' + esc(t('sealRecoveryTitle')) + '</h1>' +
      '<p class="seal-sub">' + esc(t('sealRecoveryLead')) + '</p>' +
      certHtml(wiz.recovery) +
      '<div class="seal-cert-actions">' +
        '<button type="button" class="seal-link" data-act="seal-copy" id="seal-copy">' + esc(t('sealCopy')) + '</button>' +
        '<button type="button" class="seal-link" data-act="seal-card">' + esc(t('sealCard')) + '</button>' +
      '</div>' +
      '<p class="seal-warn">' + esc(t('sealRecoveryWarn')) + '</p>' +
      '<div class="seal-confirm"><span class="seal-label">' + esc(t('sealConfirmTitle')) + '</span>' +
        '<p class="seal-hint">' + esc(t('sealConfirmLead')) + '</p><div class="seal-chars">' + inputs + '</div></div>' +
      '<p class="seal-err" id="seal-wiz-err">' + esc(wiz.err) + '</p>' +
      '<div class="seal-row"><button type="button" class="seal-btn ghost" data-act="seal-back">' + esc(t('sealBack')) + '</button>' +
      '<button type="button" class="seal-btn" data-act="seal-do">' + esc(t('sealSealBtn')) + '</button></div>',
      2
    );
  }

  function stepDone() {
    return sealPage(
      '<div class="seal-hero stamp"><span class="seal-ripple"></span><span class="seal-ripple d2"></span>' +
        '<span class="seal-glow"></span>' + sealMark('big ok') + '</div>' +
      '<h1 class="seal-h1 rise">' + esc(t('sealSealed')) + '</h1>' +
      '<p class="seal-sub">' + esc(t('sealSealedNote')) + '</p>' +
      '<a class="seal-btn" href="#/home">' + esc(t('sealOpenApp')) + '</a>',
      3
    );
  }

  function statusScreen() {
    var set = S.state.settings.seal || {};
    var mins = [1, 5, 15, 0], labels = { 1: t('sealMin1'), 5: t('sealMin5'), 15: t('sealMin15'), 0: t('sealOff') };
    var cur = Number(set.autoLockMin); if (isNaN(cur)) cur = 5;
    return sealPage(
      '<div class="seal-hero">' + sealMark('big ok') + '</div>' +
      '<h1 class="seal-h1">' + esc(t('sealTitle')) + '</h1>' +
      '<p class="seal-sub">' + esc(t('sealAlready')) + '</p>' +
      '<div class="seal-facts">' +
        '<div><span>' + esc(t('sealStatus')) + '</span><b>' + esc(V.unlocked ? t('sealOpen') : t('sealLockedShort')) + '</b></div>' +
        '<div><span>' + esc(t('sealLastUnlock')) + '</span><b dir="ltr">' + esc(set.lastUnlock ? set.lastUnlock.replace('T', ' ').slice(0, 16) : '—') + '</b></div>' +
      '</div>' +
      '<label class="seal-field"><span class="seal-label">' + esc(t('sealAutoLock')) + '</span>' +
        '<span class="seal-input"><select id="seal-autolock">' +
          mins.map(function (m) { return '<option value="' + m + '"' + (m === cur ? ' selected' : '') + '>' + esc(labels[m]) + '</option>'; }).join('') +
        '</select></span></label>' +
      '<div class="seal-row"><button type="button" class="seal-btn" data-act="seal-locknow">' + esc(t('sealLockNow')) + '</button></div>' +
      '<p class="seal-hint">' + esc(t('sealNoteNoSync')) + '</p>'
    );
  }

  views.seal = function () {
    var body;
    if (!api.supported()) {
      body = sealPage('<h1 class="seal-h1 sm">' + esc(t('sealTitle')) + '</h1><p class="seal-sub">' + esc(t('sealUnsupported')) + '</p>');
    } else if (V.sealed && wiz.step !== 3) body = statusScreen();
    else if (wiz.step === 1) body = stepPass();
    else if (wiz.step === 2) body = stepRecovery();
    else body = stepDone();
    /* No sidebar, no footer, no install banner: the vault takes the screen. */
    var banner = document.getElementById('install-banner');
    if (banner) banner.remove();
    document.body.classList.add('seal-route');
    return body;
  };

  views.printsealcard = function () {
    var key = wiz.recovery || '';
    if (!key) return U.printShell('<div class="paper"><p>—</p></div>', '#/seal');
    var biz = (S.state.settings.businessName || '');
    var html = '<div class="paper seal-print" dir="ltr">' +
      certHtml(key, 'print') +
      '<p class="muted" style="margin-top:18px">' + esc(t('sealCardNote')) + '</p>' +
      '<p class="muted">' + esc(t('sealRecoveryWarn')) + '</p>' +
      (biz ? '<p class="muted">' + esc(biz) + '</p>' : '') +
      '</div>';
    return U.printShell(html, '#/seal');
  };

  /* ---------- acts ---------- */
  acts['seal-show'] = function () {
    var el = document.getElementById('seal-pass');
    var b = document.getElementById('seal-pass-eye');
    if (!el) return;
    var showing = el.type === 'text';
    el.type = showing ? 'password' : 'text';
    if (b) { b.textContent = showing ? t('sealShow') : t('sealHide'); b.setAttribute('aria-label', showing ? t('sealShow') : t('sealHide')); }
  };

  acts['seal-next'] = function () {
    var el = document.getElementById('seal-pass');
    var pass = el ? el.value : '';
    if (pass.length < 12) { wiz.err = t('sealTooShort'); U.render(); return; }
    wiz.pass = pass; wiz.err = ''; wiz.positions = pickPositions();
    wiz.recovery = api.newRecoveryKey();
    wiz.step = 2;
    U.render();
  };

  acts['seal-back'] = function () { wiz.step = 1; wiz.err = ''; U.render(); };

  acts['seal-copy'] = function () {
    var text = formatRecovery(wiz.recovery);
    var btn = document.getElementById('seal-copy');
    function done() {
      if (!btn) return;
      var was = btn.textContent;
      btn.textContent = t('sealCopied');
      setTimeout(function () { btn.textContent = was; }, 1600);
    }
    temp.secret = text;
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done).catch(done); return; }
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove(); done();
  };

  acts['seal-card'] = function () { location.hash = '#/print/sealcard'; };

  /* Strings the user typed that must never sit in storage in the clear. */
  function plainMarkers(st) {
    var out = [];
    try {
      (st.clients || []).slice(0, 3).forEach(function (c) { if (c && c.name) out.push(String(c.name)); });
      (st.invoices || []).slice(0, 2).forEach(function (i) { if (i && i.number) out.push(String(i.number)); });
      if (st.settings && st.settings.businessName) out.push(String(st.settings.businessName));
    } catch (e) {}
    return out;
  }

  acts['seal-do'] = function () {
    if (wiz.busy) return;
    var ok = true;
    wiz.positions.forEach(function (p, i) {
      var el = document.querySelector('.seal-chars input[data-i="' + i + '"]');
      var v = el ? String(el.value || '').toUpperCase() : '';
      if (!v || v !== wiz.recovery.charAt(p)) ok = false;
    });
    if (!ok) { wiz.err = t('sealConfirmWrong'); U.render(); return; }
    wiz.err = ''; wiz.busy = true;
    var markers = plainMarkers(S.state);
    var btn = document.querySelector('[data-act="seal-do"]');
    if (btn) { btn.disabled = true; btn.textContent = t('sealSealing'); }
    api.setup(wiz.pass, wiz.recovery).then(function (res) {
      V.header = res.header; V.key = res.key; V.sealed = true; V.unlocked = true; V.idleMin = 5;
      S.seal = { header: res.header, key: res.key };
      S.locked = false; S.lockedRecord = null;
      var st = S.state;
      if (!st.settings.seal) st.settings.seal = {};
      var set = st.settings.seal;
      set.enabled = true; set.kdf = { iter: res.header.kdf.iter, saltP: res.header.kdf.saltP, saltR: res.header.kdf.saltR };
      set.createdAt = res.header.createdAt; set.lastUnlock = new Date().toISOString();
      set.autoLockMin = 5; set.recoveryConfirmed = true; set.recoveryCreatedAt = res.header.createdAt;
      return api.auditAppend(st, 'seal.on', 'vault', '', { kdf: res.header.kdf.iter }).then(function () {
        return S.sealNow();
      }).then(function () {
        /* No plaintext copy may survive the seal. Delete every one this app can
           reach, then read the storage back and prove it before saying "sealed". */
        return S.purgePlaintext().then(function () { return S.findPlaintext(markers); });
      }).then(function (hits) {
        if (hits && hits.length) throw new Error(t('sealSealedVerifyFailed'));
        wiz.busy = false; wiz.step = 3; wiz.pass = '';
        U.render();
      });
    }).catch(function (e) {
      wiz.busy = false; wiz.err = String(e && e.message || e);
      U.render();
    });
  };

  acts['seal-locknow'] = function () { lockNow(); };

  document.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'seal-autolock') return;
    var v = Number(e.target.value);
    if (!S.state.settings.seal) S.state.settings.seal = {};
    S.state.settings.seal.autoLockMin = v;
    V.idleMin = v; armIdle(); S.save();
  });

  document.addEventListener('input', function (e) {
    if (!e.target) return;
    if (e.target.id === 'seal-pass') {
      var meter = document.getElementById('seal-meter');
      if (meter) meter.innerHTML = strengthBar(e.target.value);
      var err = document.getElementById('seal-wiz-err'); if (err) err.textContent = '';
    }
    if (e.target.matches && e.target.matches('.seal-chars input') && e.target.value) {
      var idx = Number(e.target.getAttribute('data-i'));
      var next = document.querySelector('.seal-chars input[data-i="' + (idx + 1) + '"]');
      if (next) next.focus();
    }
  });

  /* The vault route is full-bleed: drop the class as soon as the route changes. */
  window.addEventListener('hashchange', function () {
    if ((location.hash || '').indexOf('#/seal') !== 0) document.body.classList.remove('seal-route');
  });

  /* Boot: if the stored record is sealed, paint the lock instead of the app. */
  api.bootGate = function () {
    if (!S.locked || !S.lockedRecord) return false;
    V.sealed = true; V.unlocked = false;
    var lang = S.lockedRecord.lang;
    if (lang && I && I.t) {
      document.documentElement.lang = lang;
      document.documentElement.dir = I.isRTL(lang) ? 'rtl' : 'ltr';
    }
    var set = (S.state && S.state.settings && S.state.settings.seal) || {};
    V.idleMin = Number(set.autoLockMin); if (isNaN(V.idleMin)) V.idleMin = 5;
    paintLock();
    return true;
  };

  /* The lock state the router asks about before drawing a screen. */
  api.gate = function () {
    if (!api.isLocked()) return false;
    paintLock();
    return true;
  };

  api.lockNow = lockNow;
  api.wiz = wiz;
})(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this));
