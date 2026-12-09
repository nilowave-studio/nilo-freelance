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
    isSealed: function () { return V.sealed; },
    isLocked: function () { return V.sealed && !V.unlocked; },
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

  /* ---------- lock overlay ---------- */
  function paintLock() {
    if (V.lockEl && document.body.contains(V.lockEl)) return;
    var app = document.getElementById('app');
    if (app) app.innerHTML = '';
    var d = document.createElement('div');
    d.id = 'seal-lock'; d.className = 'seal-ov';
    d.innerHTML =
      '<div class="seal-card seal-lock">' +
        '<div class="seal-mark">' + icon('sign') + '</div>' +
        '<h2>' + esc(tl('sealLockedTitle')) + '</h2>' +
        '<p class="muted">' + esc(tl('sealNoteNoSync')) + '</p>' +
        '<div class="fld"><span>' + esc(tl('sealPass')) + '</span>' +
          '<input id="seal-unlock-pass" type="password" autocomplete="current-password" spellcheck="false"></div>' +
        '<p class="seal-err" id="seal-unlock-err"></p>' +
        '<button type="button" class="btn primary" id="seal-unlock-go">' + esc(tl('sealUnlock')) + '</button>' +
        '<button type="button" class="btn ghost small" id="seal-forgot">' + esc(tl('sealForgot')) + '</button>' +
        '<div class="seal-rec" id="seal-rec" hidden>' +
          '<div class="fld"><span>' + esc(tl('sealRecoveryTitle')) + '</span>' +
            '<input id="seal-unlock-rec" dir="ltr" autocomplete="off" spellcheck="false" placeholder="' + esc(tl('sealRecoveryPh')) + '"></div>' +
          '<button type="button" class="btn primary" id="seal-unlock-rec-go">' + esc(tl('sealUseRecovery')) + '</button>' +
        '</div>' +
        '<button type="button" class="seal-wipe-link" id="seal-wipe-link">' + esc(tl('sealWipeLink')) + '</button>' +
      '</div>';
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
    var card = d.querySelector('.seal-lock');
    if (card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
  }
  function submitUnlock(secret, which, d) {
    if (!supported()) { lockError(d, t('sealUnsupported')); return; }
    var now = Date.now();
    if (V.waitUntil > now) {
      lockError(d, tl('sealWait').replace('{n}', Math.ceil((V.waitUntil - now) / 1000)));
      return;
    }
    if (!String(secret || '').trim()) { lockError(d, which === 'r' ? tl('sealRecoveryWrong') : tl('sealWrong')); return; }
    var rec = S.lockedRecord;
    if (!rec) { lockError(d, t('sealWrong')); return; }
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
          hideLock();
          armIdle();
          U.render();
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

  function lockNow() {
    if (!V.sealed || !V.unlocked) return;
    var key = V.key, header = V.header;
    try { S.flush(); } catch (e) {}
    /* Keep the newest sealed record: reopening needs its iv and ciphertext, and
       the next unlock happens without a reload. */
    S.lockedRecord = S.lastRecord || S.lockedRecord;
    V.key = null; V.unlocked = false;
    S.locked = true; S.seal = null;
    S.state = S.emptyState();
    clearTimeout(V.timer);
    paintLock();
    if (V.lockEl) {
      var el = V.lockEl.querySelector('#seal-unlock-pass');
      if (el) el.value = '';
    }
    void key; void header;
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

  /* ---------- setup screen ---------- */
  function strengthBar(pass) {
    var s = api.strength(pass), labels = [t('sealWeak'), t('sealFair'), t('sealGood'), t('sealStrong')];
    var on = s + 1;
    return '<div class="seal-strength" data-score="' + s + '"><i></i><i></i><i></i><i></i></div>' +
      '<span class="seal-strength-label">' + esc(t('sealStrength')) + ': ' + esc(labels[s]) + '</span>';
  }

  function stepPass() {
    return '<div class="seal-card">' +
      '<div class="seal-mark">' + icon('sign') + '</div>' +
      '<h2>' + esc(t('sealTitle')) + '</h2>' +
      '<p class="seal-lead">' + esc(t('sealLead')) + '</p>' +
      '<div class="fld"><span>' + esc(tl('sealPass')) + '</span>' +
        '<div class="seal-pass"><input id="seal-pass" type="password" autocomplete="new-password" spellcheck="false">' +
        '<button type="button" class="btn ghost small" id="seal-show">' + esc(t('sealShow')) + '</button></div></div>' +
      '<div id="seal-meter">' + strengthBar('') + '</div>' +
      '<p class="muted">' + esc(t('sealPassHint')) + '</p>' +
      '<p class="seal-err" id="seal-wiz-err">' + esc(wiz.err) + '</p>' +
      '<button type="button" class="btn primary" data-act="seal-next">' + esc(t('sealNext')) + '</button>' +
      '</div>';
  }

  function stepRecovery() {
    var groups = formatRecovery(wiz.recovery).split('-');
    var cells = groups.map(function (g) { return '<b>' + esc(g) + '</b>'; }).join('');
    var inputs = wiz.positions.map(function (p, i) {
      return '<label class="seal-char"><span>' + (p + 1) + '</span><input maxlength="1" data-i="' + i + '" dir="ltr" autocomplete="off"></label>';
    }).join('');
    return '<div class="seal-card">' +
      '<div class="seal-mark">' + icon('sign') + '</div>' +
      '<h2>' + esc(tl('sealRecoveryTitle')) + '</h2>' +
      '<p class="seal-lead">' + esc(t('sealRecoveryLead')) + '</p>' +
      '<div class="seal-key" id="seal-key">' + cells + '</div>' +
      '<div class="row wrap">' +
        '<button type="button" class="btn ghost small" data-act="seal-copy">' + esc(t('sealCopy')) + '</button>' +
        '<button type="button" class="btn ghost small" data-act="seal-card">' + esc(t('sealCard')) + '</button>' +
      '</div>' +
      '<p class="seal-warn">' + esc(t('sealRecoveryWarn')) + '</p>' +
      '<div class="seal-confirm"><h3>' + esc(t('sealConfirmTitle')) + '</h3>' +
        '<p class="muted">' + esc(t('sealConfirmLead')) + '</p><div class="seal-chars">' + inputs + '</div></div>' +
      '<p class="seal-err" id="seal-wiz-err">' + esc(wiz.err) + '</p>' +
      '<div class="row wrap"><button type="button" class="btn ghost" data-act="seal-back">' + esc(t('sealBack')) + '</button>' +
      '<button type="button" class="btn primary" data-act="seal-do">' + esc(t('sealSealBtn')) + '</button></div>' +
      '</div>';
  }

  function stepDone() {
    return '<div class="seal-card">' +
      '<div class="seal-mark ok">' + icon('sign') + '</div>' +
      '<h2>' + esc(t('sealSealed')) + '</h2>' +
      '<p class="seal-lead">' + esc(t('sealSealedNote')) + '</p>' +
      '<p class="muted">' + esc(t('sealOldBackups')) + '</p>' +
      '<a class="btn primary" href="#/home">' + esc(t('sealOpenApp')) + '</a>' +
      '</div>';
  }

  function statusCard() {
    var set = S.state.settings.seal || {};
    var mins = [1, 5, 15, 0], labels = { 1: t('sealMin1'), 5: t('sealMin5'), 15: t('sealMin15'), 0: t('sealOff') };
    var cur = Number(set.autoLockMin); if (isNaN(cur)) cur = 5;
    return '<div class="seal-card">' +
      '<div class="seal-mark ok">' + icon('sign') + '</div>' +
      '<h2>' + esc(t('sealTitle')) + '</h2>' +
      '<p class="seal-lead">' + esc(t('sealAlready')) + '</p>' +
      '<div class="kv"><span>' + esc(t('sealStatus')) + '</span><b>' + esc(V.unlocked ? t('sealOpen') : t('sealLockedShort')) + '</b></div>' +
      '<div class="kv"><span>' + esc(t('sealLastUnlock')) + '</span><b dir="ltr">' + esc(set.lastUnlock ? set.lastUnlock.replace('T', ' ').slice(0, 16) : '—') + '</b></div>' +
      '<div class="fld"><span>' + esc(t('sealAutoLock')) + '</span><select id="seal-autolock">' +
        mins.map(function (m) { return '<option value="' + m + '"' + (m === cur ? ' selected' : '') + '>' + esc(labels[m]) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="row wrap"><button type="button" class="btn primary" data-act="seal-locknow">' + esc(t('sealLockNow')) + '</button>' +
      '<button type="button" class="btn ghost" data-act="seal-card2">' + esc(t('sealCard')) + '</button></div>' +
      '<p class="muted">' + esc(tl('sealNoteNoSync')) + '</p>' +
      '</div>';
  }

  views.seal = function () {
    var body;
    if (!api.supported()) body = '<div class="seal-card"><h2>' + esc(t('sealTitle')) + '</h2><p class="muted">' + esc(t('sealUnsupported')) + '</p></div>';
    else if (V.sealed && wiz.step !== 3) body = statusCard();
    else if (wiz.step === 1) body = stepPass();
    else if (wiz.step === 2) body = stepRecovery();
    else body = stepDone();
    return U.shell('seal', '<div class="seal-wrap">' + body + '</div>');
  };

  views.printsealcard = function () {
    var key = wiz.recovery || '';
    if (!key) return U.printShell('<div class="paper"><p>—</p></div>', '#/seal');
    var groups = formatRecovery(key).split('-');
    var biz = (S.state.settings.businessName || '');
    var html = '<div class="paper seal-print" dir="ltr">' +
      '<div class="p-head"><div class="p-id"><b>Nilo Freelance</b><small>Nilowave</small></div>' +
      '<div class="p-title"><h1>' + esc(t('sealCardTitle')) + '</h1><div class="p-num">' + esc(C.todayISO()) + '</div></div></div>' +
      '<p>' + esc(t('sealRecoveryLead')) + '</p>' +
      '<div class="seal-key print">' + groups.map(function (g) { return '<b>' + esc(g) + '</b>'; }).join('') + '</div>' +
      '<p><b>' + esc(t('sealRecoveryWarn')) + '</b></p>' +
      '<p class="muted">' + esc(t('sealCardNote')) + '</p>' +
      (biz ? '<p class="muted">' + esc(biz) + '</p>' : '') +
      '<div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return U.printShell(html, '#/seal');
  };

  /* ---------- acts ---------- */
  acts['seal-show'] = function () {
    var el = document.getElementById('seal-pass'), b = document.getElementById('seal-show');
    if (!el) return;
    var showing = el.type === 'text';
    el.type = showing ? 'password' : 'text';
    if (b) b.textContent = showing ? t('sealShow') : t('sealHide');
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
    function done() { U.toast(t('sealCopied')); }
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done).catch(done); return; }
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove(); done();
  };

  acts['seal-card'] = function () { location.hash = '#/print/sealcard'; };
  acts['seal-card2'] = function () { U.toast(t('sealCardGone')); };

  acts['seal-do'] = function () {
    if (wiz.busy) return;
    var typed = [], ok = true;
    wiz.positions.forEach(function (p, i) {
      var el = document.querySelector('.seal-chars input[data-i="' + i + '"]');
      var v = el ? String(el.value || '').toUpperCase() : '';
      if (!v || v !== wiz.recovery.charAt(p)) ok = false;
      typed.push(v);
    });
    if (!ok) { wiz.err = t('sealConfirmWrong'); U.render(); return; }
    wiz.err = ''; wiz.busy = true;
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
    U.toast(t('saved'));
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

  /* Boot: if the stored record is sealed, paint the lock instead of the app. */
  api.bootGate = function () {
    if (!S.locked || !S.lockedRecord) return false;
    V.sealed = true; V.unlocked = false;
    /* The passphrase is not available yet, but the record says which language
       the lock screen should speak. */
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
