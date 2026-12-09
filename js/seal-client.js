/* «مختوم» — the client vault card: an encrypted client package you can hand
   over, and a one-press erase that leaves an audit line. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc, nd = U.nd, toast = U.toast;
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
      '<div class="sc-danger"><p class="muted">' + esc(t('scEraseNote')) + '</p>' +
      '<button type="button" class="btn ghost" data-act="sc-erase" data-id="' + esc(id) + '">' + esc(t('scErase')) + '</button></div></div>';
    return h.indexOf('</div></main>') >= 0 ? h.replace('</div></main>', card + '</div></main>') : h + card;
  };
})();
