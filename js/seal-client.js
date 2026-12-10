/* «مختوم» — the client vault card: an encrypted client package you can hand
   over, and a one-press erase that leaves an audit line. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc, nd = U.nd, toast = U.toast, fmtDate = U.fmtDate;
  function st() { return S.state; }

  I.add('ar', {
    scTitle: 'خزنة العميل',
    scSealed: 'مختوم',
    scNotSealed: 'مش مختوم',
    scNote: 'باقة العميل بتطلع ملف واحد مشفّر بكلمة سر منفصلة تبعتها للعميل أو لمحاميك. من غير الكلمة دي الملف مش بيتفتح.',
    scPassword: 'كلمة سر الباقة',
    scPasswordPh: 'كلمة سر جديدة للباقة (٨ حروف على الأقل)',
    scExport: 'صدّر باقة العميل',
    scExportNote: 'الملف فيه بيانات العميل ومستنداته ومدفوعاته ومشاريعه. مشفّر على جهازك قبل ما ينزل.',
    scNeedPw: 'اكتب كلمة سر من ٨ حروف على الأقل',
    scDone: 'الباقة نزلت',
    scErase: 'امسح بيانات العميل',
    scEraseArm: 'اضغط تاني للتأكيد',
    scErased: 'اتمسحت بيانات العميل',
    scEraseNote: 'بيمسح العميل وكل مستنداته ومدفوعاته ومشاريعه من الجهاز. مش بيترجع.',
    scParts: 'عناصر',
    scNoSeal: 'الخزنة مش مختومة، فالباقة هتتشفّر بكلمة السر اللي هتكتبها هنا.'
  });
  I.add('en', {
    scTitle: 'Client vault',
    scSealed: 'sealed',
    scNotSealed: 'not sealed',
    scNote: 'The client package is one file encrypted with its own password, for the client or your lawyer. Without that password the file does not open.',
    scPassword: 'Package password',
    scPasswordPh: 'A new password for this package (8 characters or more)',
    scExport: 'Export the client package',
    scExportNote: 'It holds the client, their documents, payments and projects, encrypted on your device before it downloads.',
    scNeedPw: 'Use a password of at least 8 characters',
    scDone: 'Package downloaded',
    scErase: 'Erase this client',
    scEraseArm: 'Press again to confirm',
    scErased: 'Client data erased',
    scEraseNote: 'Removes the client and all their documents, payments and projects from this device. It cannot be undone.',
    scParts: 'items',
    scNoSeal: 'The vault is not sealed, so this package is encrypted with the password you type here.'
  });

  function b64(buf) {
    var b = new Uint8Array(buf), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }
  function enc() { return new TextEncoder(); }

  function deriveKey(pw, salt) {
    return crypto.subtle.importKey('raw', enc().encode(pw), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 210000, hash: 'SHA-256' }, base,
        { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    });
  }

  function packageOf(id) {
    var s = st(), cl = S.find('clients', id);
    if (!cl) return null;
    var mine = function (arr) { return (s[arr] || []).filter(function (x) { return x.clientId === id; }); };
    var docs = mine('documents'), tx = mine('transactions'), projs = mine('projects'), time = mine('timeEntries');
    return {
      format: 'nilo-client-package', v: 1, exportedAt: new Date().toISOString(),
      business: s.settings.businessName || '', client: cl,
      documents: docs, transactions: tx, projects: projs, timeEntries: time,
      counts: { documents: docs.length, transactions: tx.length, projects: projs.length, timeEntries: time.length }
    };
  }

  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  acts['sc-export'] = function (el) {
    var id = el.dataset.id, box = document.getElementById('sc-pw-' + id);
    var pw = box ? box.value : '';
    if (pw.length < 8) { toast(t('scNeedPw')); if (box) box.focus(); return; }
    var pkg = packageOf(id); if (!pkg) return;
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var iv = crypto.getRandomValues(new Uint8Array(12));
    deriveKey(pw, salt).then(function (key) {
      return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc().encode(JSON.stringify(pkg)));
    }).then(function (ct) {
      var out = { format: 'nilo-client-package', v: 1, client: pkg.client.name || '',
        kdf: { alg: 'PBKDF2-SHA256', iterations: 210000, salt: b64(salt) },
        cipher: { alg: 'AES-GCM', iv: b64(iv) }, payload: b64(ct) };
      download('nilo-package-' + String(pkg.client.name || 'client').replace(/[^\w\u0600-\u06FF-]+/g, '-').slice(0, 40) + '.json', JSON.stringify(out, null, 2));
      if (window.NiloSeal && window.NiloSeal.auditAppend) {
        window.NiloSeal.auditAppend(st(), 'client_package', 'client', id, { docs: pkg.counts.documents }).then(function () { S.save(); }, function () {});
      }
      toast(t('scDone'));
    }, function () { toast(t('scNeedPw')); });
  };

  var armed = null;
  acts['sc-erase'] = function (el) {
    var id = el.dataset.id;
    if (armed !== id) {
      armed = id; el.textContent = t('scEraseArm'); el.classList.add('danger');
      setTimeout(function () { armed = null; if (el && el.isConnected) { el.textContent = t('scErase'); el.classList.remove('danger'); } }, 6000);
      return;
    }
    armed = null;
    ['documents', 'transactions', 'projects', 'timeEntries'].forEach(function (k) {
      st()[k] = (st()[k] || []).filter(function (x) { return x.clientId !== id; });
    });
    S.remove('clients', id);
    if (window.NiloSeal && window.NiloSeal.auditAppend) {
      window.NiloSeal.auditAppend(st(), 'delete_client', 'client', id, {}).then(function () { S.save(); }, function () { S.save(); });
    } else S.save();
    toast(t('scErased'));
    location.hash = '#/clients';
  };


  /* ---------- Data handling statement (#/print/dpa/:clientId) ---------- */
  I.add('ar', {
    dpaTitle: 'ورقة سياسة البيانات',
    dpaLead: 'دي ورقة بتوصف بالحرف إيه اللي بيتخزن فين وإيه اللي مش موجود. مش شهادة، ومفيش جهة بتشهد عليها.',
    dpaFreelancer: 'الفريلانسر', dpaClient: 'العميل',
    dpaStored: 'إيه البيانات المحفوظة',
    dpaStoredVal: 'بيانات العميل، المستندات والفواتير والعروض، المدفوعات، المشاريع، ساعات الشغل، والملاحظات اللي بتكتبها.',
    dpaWhere: 'فين متخزنة', dpaWhereVal: 'على جهاز الفريلانسر نفسه (IndexedDB في المتصفح). مفيش سيرفر، ومفيش نسخة عند أي مزوّد.',
    dpaProtect: 'الحماية', dpaProtectVal: 'تشفير AES-256-GCM بمفتاح مشتق من كلمة سر الخزنة (PBKDF2-SHA256). قفل تلقائي بعد فترة خمول.',
    dpaSub: 'مزوّدون من الباطن', dpaNone: 'لا شيء',
    dpaAI: 'ذكاء اصطناعي', dpaAINo: 'لا. مفيش أي بيانات بتتبعت لأي نموذج.',
    dpaRetention: 'مدة الاحتفاظ', dpaRetentionVal: 'مفيش حذف تلقائي. البيانات بتفضل لحد ما الفريلانسر يمسحها، أو العميل يطلب فيتمسح بضغطة.',
    dpaDelete: 'الحذف عند الطلب', dpaDeleteVal: 'بيتمسح من الجهاز بضغطة، ومفيش نسخة تانية تمسحها.',
    dpaContact: 'للتواصل',
    dpaVersion: 'إصدار التطبيق وبصمة البناء',
    dpaCsp: 'سطر الحماية (CSP)',
    dpaCspNote: 'المتصفح بيمنع التطبيق من أي اتصال شبكي بجهة تانية، بالسطر ده نفسه.',
    dpaDate: 'التاريخ', dpaSign: 'التوقيع',
    dpaAttach: 'أرفق ورقة البيانات'
  });
  I.add('en', {
    dpaTitle: 'Data handling statement',
    dpaLead: 'This sheet states, in plain words, what is stored, where, and what does not exist. It is not a certificate, and no authority certifies it.',
    dpaFreelancer: 'Freelancer', dpaClient: 'Client',
    dpaStored: 'What is stored',
    dpaStoredVal: 'Client details, documents and invoices and proposals, payments, projects, hours logged, and the notes you write.',
    dpaWhere: 'Where it is stored', dpaWhereVal: "On the freelancer's own device (IndexedDB in the browser). No server, and no copy with any provider.",
    dpaProtect: 'Protection', dpaProtectVal: 'AES-256-GCM with a key derived from the vault passphrase (PBKDF2-SHA256). Auto-lock after idle.',
    dpaSub: 'Sub-processors', dpaNone: 'None',
    dpaAI: 'Artificial intelligence', dpaAINo: 'No. No data is sent to any model.',
    dpaRetention: 'Retention', dpaRetentionVal: 'No automatic deletion. Data stays until the freelancer erases it, or the client asks and it is erased in one press.',
    dpaDelete: 'Deletion on request', dpaDeleteVal: 'Erased from the device in one press, and there is no other copy to erase.',
    dpaContact: 'Contact',
    dpaVersion: 'App version and build fingerprint',
    dpaCsp: 'Protection line (CSP)',
    dpaCspNote: 'The browser stops the app from making any network connection to another party, by this line itself.',
    dpaDate: 'Date', dpaSign: 'Signature',
    dpaAttach: 'Attach the data sheet'
  });

  views.printdpa = function (clientId) {
    var s = st(), set = s.settings, cl = S.find('clients', clientId);
    if (!cl) return '<p>—</p>';
    var lang = DT.LOCALES[set.docLang] ? set.docLang : 'en';
    var T = function (k) { return I.t(k, lang); };
    var rtl = I.isRTL(lang), E = rtl ? U.bi : esc;
    var cspMeta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    var csp = cspMeta ? cspMeta.getAttribute('content') : '';
    var sw = 'nilo-freelance-v9.9.17';
    var row = function (k, v) { return '<tr><th>' + esc(T(k)) + '</th><td>' + v + '</td></tr>'; };
    var html = '<div class="paper tpl-modern" style="--acc:' + esc(set.accent || '#C9A24B') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '">' +
      '<div class="p-head"><div class="p-id">' + (set.logo ? '<img class="p-logo" src="' + esc(set.logo) + '" alt="">' : '') +
      '<div class="p-from"><b>' + E(set.businessName || '') + '</b>' + (set.email ? '<br>' + esc(set.email) : '') + '</div></div>' +
      '<div class="p-title"><h1>' + esc(T('dpaTitle')) + '</h1><div class="p-num">' + fmtDate(C.todayISO(), lang) + '</div></div></div>' +
      '<p class="p-lead">' + esc(T('dpaLead')) + '</p>' +
      '<table class="p-tbl dpa-tbl"><tbody>' +
      row('dpaFreelancer', '<b>' + E(set.businessName || '—') + '</b>' + (set.address ? '<br>' + E(set.address) : '')) +
      row('dpaClient', '<b>' + E(cl.name || '—') + '</b>' + (cl.company ? '<br>' + E(cl.company) : '')) +
      row('dpaStored', esc(T('dpaStoredVal'))) +
      row('dpaWhere', esc(T('dpaWhereVal'))) +
      row('dpaProtect', esc(T('dpaProtectVal'))) +
      row('dpaSub', '<b>' + esc(T('dpaNone')) + '</b>') +
      row('dpaAI', '<b>' + esc(T('dpaAINo')) + '</b>') +
      row('dpaRetention', esc(T('dpaRetentionVal'))) +
      row('dpaDelete', esc(T('dpaDeleteVal'))) +
      row('dpaContact', esc(set.email || set.phone || '—')) +
      row('dpaVersion', '<bdi dir="ltr">' + esc('app v' + (DT.VERSION || '')) + ' · ' + esc(sw) + '</bdi>') +
      row('dpaCsp', '<code class="dpa-csp" dir="ltr">' + esc(csp) + '</code><br><small>' + esc(T('dpaCspNote')) + '</small>') +
      row('dpaDate', fmtDate(C.todayISO(), lang)) +
      row('dpaSign', '<span class="dpa-sign">' + E(set.businessName || '') + '</span>') +
      '</tbody></table></div>';
    return U.printShell(html, '#/client/' + clientId);
  };

  var prevClient = views.client;
  if (typeof prevClient === 'function') views.client = function () {
    var h = prevClient.apply(this, arguments);
    var id = location.hash.split('/')[2] || '';
    var cl = S.find('clients', id);
    if (!cl) return h;
    var sealed = !!(window.NiloSeal && window.NiloSeal.isSealed && window.NiloSeal.isSealed());
    var pkg = packageOf(id);
    var count = pkg ? (pkg.counts.documents + pkg.counts.transactions + pkg.counts.projects + pkg.counts.timeEntries) : 0;
    var card = '<div class="card sc-card"><div class="card-h"><h3>' + esc(t('scTitle')) + '</h3>' +
      '<span class="chip sc-chip">' + '<img class="seal-ic" src="img/seal-icon.webp" width="18" height="18" alt="">' +
      esc(sealed ? t('scSealed') : t('scNotSealed')) + '</span></div>' +
      '<p class="muted">' + esc(t('scNote')) + '</p>' +
      '<label class="fld"><span>' + esc(t('scPassword')) + '</span>' +
      '<input id="sc-pw-' + esc(id) + '" type="password" autocomplete="new-password" placeholder="' + esc(t('scPasswordPh')) + '"></label>' +
      '<div class="row wrap"><button type="button" class="btn primary" data-act="sc-export" data-id="' + esc(id) + '">' + esc(t('scExport')) + '</button>' +
      '<span class="muted">' + nd(count) + ' ' + esc(t('scParts')) + '</span></div>' +
      '<p class="muted">' + esc(t('scExportNote')) + '</p>' +
      '<div class="row wrap"><a class="btn ghost small" href="#/print/dpa/' + esc(id) + '">' + esc(t('dpaAttach')) + '</a></div>' +
      '<div class="sc-danger"><p class="muted">' + esc(t('scEraseNote')) + '</p>' +
      '<button type="button" class="btn ghost" data-act="sc-erase" data-id="' + esc(id) + '">' + esc(t('scErase')) + '</button></div></div>';
    return h.indexOf('</div></main>') >= 0 ? h.replace('</div></main>', card + '</div></main>') : h + card;
  };
})();

/* ---------- Export sheet: recipient + watermark before any print ---------- */
(function () {
  'use strict';
  var U = NiloUI, S = NiloStore, I = NiloI18n, DT = NiloData;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc;
  var KEY = 'nilo.export';

  I.add('ar', {
    exTitle: 'التصدير', exTo: 'إلى', exToPh: 'اسم المستلم',
    exWm: 'علامة مائية باسم المستلم', exPrices: 'إخفاء أسعارك', exClients: 'إخفاء أسماء العملاء التانيين', exInternal: 'إخفاء الملاحظات الداخلية',
    inTitle: 'ملاحظة داخلية', inNote: 'بتتشال تلقائيًا من أي طباعة أو PDF بيطلع للعميل، إلا لو شلت علامة «إخفاء الملاحظات الداخلية» بنفسك.', inPh: 'مثال: العميل ده بيتأخر في الدفع.', inPrintLabel: 'داخلي — متطلعش للعميل',
    exGo: 'طباعة / PDF', exNote: 'العلامة المائية مقفولة على الفواتير والعروض، ومفتوحة على التقارير والكشوف.',
    exCard: 'تصدير مع علامة مائية'
  });
  I.add('en', {
    exTitle: 'Export', exTo: 'To', exToPh: 'Recipient name',
    exWm: 'Watermark with the recipient name', exPrices: 'Hide your prices', exClients: 'Hide other clients names', exInternal: 'Hide internal notes',
    inTitle: 'Internal note', inNote: 'Removed from any print or PDF that goes to the client, unless you untick Hide internal notes yourself.', inPh: 'For example: this client pays late.', inPrintLabel: 'Internal — not for the client',
    exGo: 'Print / PDF', exNote: 'The watermark is on by default for invoices and quotes, off for reports and statements.',
    exCard: 'Export with a watermark'
  });

  function readOpts() {
    try { var v = sessionStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function writeOpts(o) { try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  function watermarkHtml(text) {
    var cell = '<span>' + esc(text) + '</span>';
    var rows = '';
    for (var i = 0; i < 6; i++) rows += '<div class="wm-row">' + cell + cell + cell + '</div>';
    return '<div class="wm-layer" aria-hidden="true">' + rows + '</div>';
  }

  var prevPrint = views.printdoc;
  if (typeof prevPrint === 'function') views.printdoc = function (id) {
    var h = prevPrint.apply(this, arguments);
    var o = readOpts();
    if (!o) return h;
    if (o.wm && o.to) {
      var wm = watermarkHtml(o.to);
      h = h.indexOf('</div></div>') >= 0 ? h.replace('</div></div>', wm + '</div></div>') : h + wm;
    }
    if (o.hidePrices) h = h.replace(/class="paper /, 'class="paper redact-prices ');
    var d = NiloStore.find('documents', id);
    if (d && d.internalNotes && o.hideInternal === false) {
      var dlang = (d.lang && DT.LOCALES[d.lang]) ? d.lang : 'en';
      var blk = '<div class="p-internal"><small>' + esc(I.t('inPrintLabel', dlang)) + '</small><div>' + esc(d.internalNotes).replace(/\n/g, '<br>') + '</div></div>';
      h = h.replace('<div class="p-foot">', blk + '<div class="p-foot">');
    }
    return h;
  };

  acts['ex-go'] = function (el) {
    var id = el.dataset.id;
    var to = (document.getElementById('ex-to') || {}).value || '';
    var wm = !!(document.getElementById('ex-wm') || {}).checked;
    var hp = !!(document.getElementById('ex-prices') || {}).checked;
    var hc = !!(document.getElementById('ex-clients') || {}).checked;
    var hi = !!(document.getElementById('ex-internal') || {}).checked;
    writeOpts({ to: to.trim(), wm: wm, hidePrices: hp, hideClients: hc, hideInternal: hi });
    location.hash = '#/print/doc/' + id;
  };

  var prevDoc = views.doc;
  if (typeof prevDoc === 'function') views.doc = function (id) {
    var h = prevDoc.apply(this, arguments);
    var d = S.find('documents', id);
    if (!d) return h;
    var cl = d.clientId ? S.find('clients', d.clientId) : null;
    var isInv = d.type === 'invoice' || d.type === 'quote';
    var card = '<div class="card ex-card"><div class="card-h"><h3>' + esc(t('exCard')) + '</h3></div>' +
      '<div class="two"><label class="fld"><span>' + esc(t('exTo')) + '</span>' +
      '<input id="ex-to" value="' + esc((cl && cl.name) || '') + '" placeholder="' + esc(t('exToPh')) + '"></label>' +
      '<label class="fld"><span>' + esc(t('exWm')) + '</span>' +
      '<input id="ex-wm" type="checkbox"' + (isInv ? ' checked' : '') + '></label></div>' +
      '<div class="two"><label class="fld"><span>' + esc(t('exPrices')) + '</span><input id="ex-prices" type="checkbox"></label>' +
      '<label class="fld"><span>' + esc(t('exClients')) + '</span><input id="ex-clients" type="checkbox"></label></div>' +
      '<label class="fld"><span>' + esc(t('exInternal')) + '</span><input id="ex-internal" type="checkbox" checked></label>' +
      '<p class="muted">' + esc(t('exNote')) + '</p>' +
      '<label class="fld"><span>' + esc(t('inTitle')) + '</span>' +
      '<textarea data-d="internalNotes" rows="2" placeholder="' + esc(t('inPh')) + '">' + esc(d.internalNotes || '') + '</textarea></label>' +
      '<p class="muted">' + esc(t('inNote')) + '</p>' +
      '<div class="row wrap"><button type="button" class="btn primary" data-act="ex-go" data-id="' + esc(id) + '">' + esc(t('exGo')) + '</button>' +
      (d.clientId ? '<a class="btn ghost small" href="#/print/dpa/' + esc(d.clientId) + '">' + esc(t('dpaAttach')) + '</a>' : '') + '</div></div>';
    return h.indexOf('</div></main>') >= 0 ? h.replace('</div></main>', card + '</div></main>') : h + card;
  };
})();

/* ---------- redact other client names in printed reports ---------- */
(function () {
  'use strict';
  var U = NiloUI, views = U.views;
  var KEY = 'nilo.export';
  function opts() { try { var v = sessionStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  ['printreport', 'printyear', 'printweek', 'printmonth'].forEach(function (name) {
    var prev = views[name];
    if (typeof prev !== 'function') return;
    views[name] = function () {
      var o = opts();
      if (!o || !o.hideClients) return prev.apply(this, arguments);
      U.setRedactClients(true);
      try { return prev.apply(this, arguments); } finally { U.setRedactClients(false); }
    };
  });
})();
