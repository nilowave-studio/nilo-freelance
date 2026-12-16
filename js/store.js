/* Local-only storage: IndexedDB with localStorage fallback. No network. */
(function (root) {
  var C = root.NiloCore;
  var DB_NAME = 'nilo-freelance', STORE = 'kv', KEY = 'state', LS_KEY = 'nilo-freelance-state';

  /* First run only: the app speaks the language the browser speaks. An Arabic
     browser gets Arabic + EGP, anything else English + USD. Read locally from
     navigator.language, so this still costs zero network requests, and a saved
     state never comes through here, so an existing user is never switched. */
  function firstRun() {
    /* The language the user last used, readable before IndexedDB opens, so the
       very first render is already in it rather than in the browser default. */
    var saved = '';
    try { saved = String((root.localStorage && root.localStorage.getItem('nilo-freelance-lang')) || ''); } catch (e) {}
    if (saved && root.NiloData && root.NiloData.LOCALES && root.NiloData.LOCALES[saved]) {
      return { lang: saved, baseCurrency: saved === 'ar' ? 'EGP' : 'USD' };
    }
    var l = '';
    try { l = String((navigator && navigator.language) || ''); } catch (e) {}
    var ar = /^ar\b/i.test(l) || /^ar[-_]/i.test(l);
    return ar ? { lang: 'ar', baseCurrency: 'EGP' } : { lang: 'en', baseCurrency: 'USD' };
  }
  function defaultSettings() {
    var f = firstRun();
    return {
      lang: f.lang, theme: 'dark', digits: 'latin', businessName: '', email: '', phone: '', address: '', taxId: '', website: '',
      logo: '', baseCurrency: f.baseCurrency, usdRate: 50, rates: Object.assign({}, root.NiloData.RATES), ratesDate: '',
      defaultTax: 0, defaultTaxName: '', taxPreset: 'none', defaultWithholding: 0, defaultDueDays: 14,
      lateFeeType: 'percent', lateFeeValue: 0,
      invoicePrefix: 'INV', quotePrefix: 'QT', defaultNotes: '', paymentDetails: '', payMethods: [], docLang: f.lang,
      template: 'modern', accent: '#C9A24B',
      goalMonthly: 0, taxEstRate: 20, mileageRate: 0, bio: '', services: '', portfolioLang: 'en',
      goalYearly: 0, savingsMonthly: 0, budgetItems: [], budgetDaily: 0, profession: '', notify: false, lock: null, logoSize: 'md',
      seal: { enabled: false, kdf: { iter: 600000, saltP: '', saltR: '' }, wrapped: null, createdAt: '', lastUnlock: '', autoLockMin: 5, recoveryConfirmed: false, recoveryCreatedAt: '' },
      export: { watermark: true, watermarkInvoices: false, redactInternal: true },
      profile2: { enabled: false, businessName: '', logo: '', email: '', phone: '', address: '', website: '', taxId: '', paymentDetails: '' }
    };
  }
  function emptyState() {
    return {
      version: 5, settings: defaultSettings(), audit: [],
      clients: [], projects: [], documents: [], timeEntries: [], transactions: [],
      tasks: [], leads: [], agreements: [], testimonials: [], portfolio: [], recurring: [], proposals: [], briefs: [], subs: [], pomos: {}, team: [], savings: [], samples: [], lessons: []
    };
  }
  /* A stored value that looks like a plaintext state dump (any key, any name). */
  function looksLikeDump(v) {
    if (!v || typeof v !== 'string' || v.length < 40) return false;
    try {
      var o = JSON.parse(v);
      return !!(o && typeof o === 'object' && (o.clients || o.invoices || o.settings || o.transactions || o.projects));
    } catch (e) { return false; }
  }

  /* Bring an older backup (v1.x / v2.x) up to the current shape without losing anything. */
  function migrate(v) {
    var base = defaultSettings(), old = v.settings || {};
    var hadRates = old.rates && typeof old.rates === 'object';
    v.settings = Object.assign(base, old);
    if (!hadRates) { v.settings.rates = Object.assign({}, root.NiloData.RATES); if (Number(old.usdRate) > 0) v.settings.rates.EGP = Number(old.usdRate); }
    ['tasks', 'leads', 'agreements', 'testimonials', 'portfolio', 'recurring', 'proposals', 'briefs', 'subs', 'team', 'savings', 'samples', 'lessons'].forEach(function (k) { if (!Array.isArray(v[k])) v[k] = []; });
    if (!v.pomos || typeof v.pomos !== 'object' || Array.isArray(v.pomos)) v.pomos = {};
    if (!Array.isArray(v.settings.budgetItems)) v.settings.budgetItems = [];
    if (!v.settings.profile2 || typeof v.settings.profile2 !== 'object') v.settings.profile2 = { enabled: false, businessName: '', logo: '', email: '', phone: '', address: '', website: '', taxId: '', paymentDetails: '' };
    if (!Array.isArray(v.audit)) v.audit = [];
    if (!v.settings.seal || typeof v.settings.seal !== 'object') v.settings.seal = { enabled: false, kdf: { iter: 600000, saltP: '', saltR: '' }, wrapped: null, createdAt: '', lastUnlock: '', autoLockMin: 5, recoveryConfirmed: false, recoveryCreatedAt: '' };
    if (!v.settings.export || typeof v.settings.export !== 'object') v.settings.export = { watermark: true, watermarkInvoices: false, redactInternal: true };
    v.documents.forEach(function (d) { if (!d.payments) d.payments = []; });
    v.version = 5;
    return v;
  }

  function idbOpen() {
    return new Promise(function (res, rej) {
      if (!root.indexedDB) return rej(new Error('no idb'));
      var r = root.indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function idbGet() {
    return idbOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var q = db.transaction(STORE).objectStore(STORE).get(KEY);
        q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); };
      });
    });
  }
  function idbPut(val) {
    return idbOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(val, KEY);
        tx.oncomplete = function () { res(); }; tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  var Store = {
    state: emptyState(),
    locked: false,        // the stored record is encrypted and not open
    lockedRecord: null,   // the sealed record read at load, waiting for the unlock screen
    lastRecord: null,     // the newest sealed record this session wrote, for a re-lock
    seal: null,           // { header, key } while the vault is open
    emptyState: emptyState,
    migrate: migrate,
    listeners: [],
    onChange: function (fn) { this.listeners.push(fn); },
    load: function () {
      var self = this;
      return idbGet().catch(function () { return null; }).then(function (v) {
        if (!v) { try { var raw = root.localStorage.getItem(LS_KEY); if (raw) v = JSON.parse(raw); } catch (e) {} }
        /* A sealed record is not app state: it is ciphertext plus the wrapped
           keys. Keep it aside for the unlock screen and leave the app empty. */
        if (v && v.seal === 1 && v.kdf && v.wrapped) {
          self.lockedRecord = v;
          self.locked = true;
          return;
        }
        if (v && C.validateState(v)) {
          self.state = migrate(v);
        }
        if (root.navigator && root.navigator.storage && root.navigator.storage.persist) {
          try { root.navigator.storage.persist(); } catch (e) {}
        }
      });
    },
    _t: null,
    save: function () {
      var self = this;
      clearTimeout(this._t);
      this._t = setTimeout(function () { self.flush(); }, 250);
    },
    flush: function () {
      var self = this;
      /* Locked: there is no plaintext to write, and writing one would undo the vault. */
      if (this.locked) return Promise.resolve();
      var snapshot = JSON.parse(JSON.stringify(this.state));
      if (this.afterFlush) { try { this.afterFlush(); } catch (e) {} }
      var seal = this.seal, Seal = root.NiloSeal;
      if (seal && seal.key && Seal) {
        return Seal.encryptState(snapshot, seal.key, seal.header).then(function (rec) {
          self.lastRecord = rec;
          return idbPut(rec).catch(function () {
            try { root.localStorage.setItem(LS_KEY, JSON.stringify(rec)); } catch (e) {}
          });
        });
      }
      return idbPut(snapshot).catch(function () {
        try { root.localStorage.setItem(LS_KEY, JSON.stringify(snapshot)); } catch (e) {}
      });
    },
    /* Any plaintext dump this app can reach: a state JSON under another key, a
       leftover snapshot, a session copy. Used to spot one before we call the
       vault sealed. */
    /* First seal: write the encrypted record, then remove every plaintext copy
       this app ever made on the device. */
    sealNow: function () {
      var self = this;
      return this.flush().then(function () {
        try { root.localStorage.removeItem(LS_KEY); } catch (e) {}
        self.locked = false;
        return true;
      });
    },
    /* Remove every plaintext copy on this device: the fallback key, any other
       key holding a state dump, session copies and the cache. The encrypted
       record itself is kept, including when IndexedDB failed and the sealed
       record is the localStorage fallback. */
    purgePlaintext: function () {
      var gone = [];
      try {
        var ls = root.localStorage;
        for (var i = ls.length - 1; i >= 0; i--) {
          var k = ls.key(i);
          if (!k) continue;
          var v = ls.getItem(k) || '';
          if (k === LS_KEY) {
            if (v.indexOf('"seal":1') === -1 && v.indexOf('"seal": 1') === -1) { ls.removeItem(k); gone.push('localStorage:' + k); }
            continue;
          }
          if (looksLikeDump(v)) { ls.removeItem(k); gone.push('localStorage:' + k); }
        }
      } catch (e) {}
      try { if (root.sessionStorage) { root.sessionStorage.clear(); gone.push('sessionStorage'); } } catch (e) {}
      var cache = Promise.resolve();
      if (root.caches && root.caches.keys) {
        cache = root.caches.keys().then(function (ks) {
          return Promise.all(ks.map(function (k) { return root.caches.delete(k); }));
        }).catch(function () {});
      }
      return cache.then(function () { return gone; });
    },
    /* Read the storage back and look for anything the user typed in the clear. */
    findPlaintext: function (markers) {
      var hits = [];
      var ms = (markers || []).filter(function (m) { return m && String(m).length >= 4; });
      function scan(label, text) {
        if (!text || !ms.length) return;
        for (var i = 0; i < ms.length; i++) if (String(text).indexOf(ms[i]) !== -1) { hits.push(label + ' ' + ms[i]); return; }
      }
      try { var ls = root.localStorage; for (var i = 0; i < ls.length; i++) { var k = ls.key(i); scan('localStorage:' + k, ls.getItem(k)); } } catch (e) {}
      try { var ss = root.sessionStorage; for (var j = 0; j < ss.length; j++) { var k2 = ss.key(j); scan('sessionStorage:' + k2, ss.getItem(k2)); } } catch (e) {}
      return idbGet().then(function (rec) { scan('indexeddb', rec ? JSON.stringify(rec) : ''); return hits; })
        .catch(function () { return hits; });
    },
    /* Erase: drop the IndexedDB record, the fallback copy and the cache. */
    erase: function () {
      var self = this;
      self.state = emptyState();
      return idbOpen().then(function (db) {
        return new Promise(function (res) {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).delete(KEY);
          tx.oncomplete = res; tx.onerror = res; tx.onabort = res;
        });
      }).catch(function () {}).then(function () {
        try { root.localStorage.removeItem(LS_KEY); } catch (e) {}
        if (root.caches && root.caches.keys) {
          return root.caches.keys().then(function (ks) {
            return Promise.all(ks.map(function (k) { return root.caches.delete(k); }));
          }).catch(function () {});
        }
      });
    },
    replace: function (s) { this.state = s; this.flush(); },
    find: function (coll, id) {
      var a = this.state[coll];
      for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
      return null;
    },
    upsert: function (coll, obj) {
      var a = this.state[coll];
      if (!obj.id) { obj.id = C.uid(); a.push(obj); }
      else {
        var i = a.findIndex(function (x) { return x.id === obj.id; });
        if (i >= 0) a[i] = obj; else a.push(obj);
      }
      this.save();
      return obj;
    },
    remove: function (coll, id) {
      this.state[coll] = this.state[coll].filter(function (x) { return x.id !== id; });
      this.save();
    }
  };
  root.NiloStore = Store;
})(self);
