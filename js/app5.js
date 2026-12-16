/* Nilo Freelance v4: WhatsApp invoice send with portal link, InstaPay QR fallback, recurring expenses,
   self-contained client portal link, in-app updates. No server: the portal link carries its own data. */
(function () {
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc;
  var T = I.t;

  /* ---------- v4 strings (all 8 languages) ---------- */
  I.add('en', {
    recMadeX: 'Recurring expenses recorded',
    portalLink: 'Client portal link', portalNote: 'A read-only page with this client\'s invoices and your payment details. The link itself carries the data, and nothing is uploaded anywhere. Anyone with the link can open it.',
    copyLink: 'Copy link', portalTitle: 'Client portal', portalSharedBy: 'Shared by', portalInvoices: 'Invoices', portalPay: 'Payment details',
    portalNone: 'No invoices shared yet.', portalBad: 'This link is invalid or damaged.', portalMade: 'Made with',
    recTitle: 'Recurring expenses', recAdd: 'Recurring expense', recNone: 'No recurring expenses yet. Add fixed costs like internet or software and they will be recorded automatically.',
    recName: 'Name (internet, software...)', recEvery: 'Repeats', recWeek: 'Weekly', recMonth: 'Monthly', recQuarter: 'Every 3 months', recYear: 'Yearly', recNext: 'Next date',
    payDetailsCopy: 'Copy payment details', copiedLink: 'Link copied',
    updates: 'Updates', currentVersion: 'Current version', checkUpdates: 'Check for updates', updateChecking: 'Checking for updates...',
    updateLatest: 'You have the latest version', updateAvailable: 'Update available', updateNow: 'Update now', updateError: 'Could not check for updates', updateWorking: 'Updating...', updLog: "What's new",
    updateNote: 'The app checks for updates by itself. Your data stays on this device through every update.', deleted: 'Deleted'
  });
  I.add('ar', {
    recMadeX: 'مصروفات متكررة سُجلت',
    portalLink: 'رابط صفحة العميل', portalNote: 'صفحة للقراءة فقط فيها فواتير هذا العميل وبيانات الدفع الخاصة بك. الرابط نفسه يحمل البيانات، ومفيش أي حاجة بتترفع. أي شخص معه الرابط يمكنه فتحها.',
    copyLink: 'نسخ الرابط', portalTitle: 'صفحة العميل', portalSharedBy: 'من طرف', portalInvoices: 'الفواتير', portalPay: 'بيانات الدفع',
    portalNone: 'لا توجد فواتير بعد.', portalBad: 'هذا الرابط غير صالح أو تالف.', portalMade: 'صُنع بواسطة',
    recTitle: 'مصروفات متكررة', recAdd: 'مصروف متكرر', recNone: 'لا توجد مصروفات متكررة بعد. أضف التكاليف الثابتة مثل الإنترنت أو البرامج وستُسجَّل تلقائياً.',
    recName: 'الاسم (إنترنت، برامج...)', recEvery: 'يتكرر', recWeek: 'أسبوعياً', recMonth: 'شهرياً', recQuarter: 'كل ٣ شهور', recYear: 'سنوياً', recNext: 'التاريخ القادم',
    payDetailsCopy: 'نسخ بيانات الدفع', copiedLink: 'تم نسخ الرابط',
    updates: 'التحديثات', currentVersion: 'الإصدار الحالي', checkUpdates: 'التحقق من التحديثات', updateChecking: 'جارٍ التحقق من التحديثات...',
    updateLatest: 'لديك أحدث إصدار', updateAvailable: 'تحديث متاح', updateNow: 'حدّث الآن', updateError: 'تعذّر التحقق من التحديثات', updateWorking: 'جارٍ التحديث...', updLog: 'ما الجديد',
    updateNote: 'التطبيق يتحقق من التحديثات بنفسه. بياناتك تبقى على هذا الجهاز مع كل تحديث.', deleted: 'تم الحذف'
  });
  I.add('fr', {
    recMadeX: 'Dépenses récurrentes enregistrées',
    portalLink: 'Lien portail client', portalNote: 'Une page en lecture seule avec les factures de ce client et vos coordonnées de paiement. Le lien contient les données - sans serveur, rien n\'est téléversé. Toute personne ayant le lien peut l\'ouvrir.',
    copyLink: 'Copier le lien', portalTitle: 'Portail client', portalSharedBy: 'Partagé par', portalInvoices: 'Factures', portalPay: 'Coordonnées de paiement',
    portalNone: 'Aucune facture partagée.', portalBad: 'Ce lien est invalide ou endommagé.', portalMade: 'Créé avec',
    recTitle: 'Dépenses récurrentes', recAdd: 'Dépense récurrente', recNone: 'Aucune dépense récurrente. Ajoutez des coûts fixes comme internet ou les logiciels, ils seront enregistrés automatiquement.',
    recName: 'Nom (internet, logiciels...)', recEvery: 'Répétition', recWeek: 'Hebdomadaire', recMonth: 'Mensuel', recQuarter: 'Tous les 3 mois', recYear: 'Annuel', recNext: 'Prochaine date',
    payDetailsCopy: 'Copier les coordonnées', copiedLink: 'Lien copié',
    updates: 'Mises à jour', currentVersion: 'Version actuelle', checkUpdates: 'Vérifier les mises à jour', updateChecking: 'Vérification...',
    updateLatest: 'Vous avez la dernière version', updateAvailable: 'Mise à jour disponible', updateNow: 'Mettre à jour', updateError: 'Impossible de vérifier les mises à jour', updateWorking: 'Mise à jour...', updLog: 'Nouveautés',
    updateNote: 'L\'application vérifie elle-même les mises à jour. Vos données restent sur cet appareil à chaque mise à jour.', deleted: 'Supprimé'
  });
  I.add('es', {
    recMadeX: 'Gastos recurrentes registrados',
    portalLink: 'Enlace del portal del cliente', portalNote: 'Una página de solo lectura con las facturas de este cliente y tus datos de pago. El enlace lleva los datos - sin servidor, nada se sube. Cualquiera con el enlace puede abrirla.',
    copyLink: 'Copiar enlace', portalTitle: 'Portal del cliente', portalSharedBy: 'Compartido por', portalInvoices: 'Facturas', portalPay: 'Datos de pago',
    portalNone: 'Aún no hay facturas.', portalBad: 'Este enlace no es válido o está dañado.', portalMade: 'Hecho con',
    recTitle: 'Gastos recurrentes', recAdd: 'Gasto recurrente', recNone: 'Aún no hay gastos recurrentes. Añade costes fijos como internet o software y se registrarán automáticamente.',
    recName: 'Nombre (internet, software...)', recEvery: 'Se repite', recWeek: 'Semanal', recMonth: 'Mensual', recQuarter: 'Cada 3 meses', recYear: 'Anual', recNext: 'Próxima fecha',
    payDetailsCopy: 'Copiar datos de pago', copiedLink: 'Enlace copiado',
    updates: 'Actualizaciones', currentVersion: 'Versión actual', checkUpdates: 'Buscar actualizaciones', updateChecking: 'Buscando actualizaciones...',
    updateLatest: 'Tienes la última versión', updateAvailable: 'Actualización disponible', updateNow: 'Actualizar', updateError: 'No se pudo buscar actualizaciones', updateWorking: 'Actualizando...', updLog: 'Novedades',
    updateNote: 'La app busca actualizaciones por sí misma. Tus datos permanecen en este dispositivo en cada actualización.', deleted: 'Eliminado'
  });
  I.add('de', {
    recMadeX: 'Wiederkehrende Ausgaben erfasst',
    portalLink: 'Kundenportal-Link', portalNote: 'Eine schreibgeschützte Seite mit den Rechnungen dieses Kunden und Ihren Zahlungsdaten. Der Link trägt die Daten selbst - kein Server, nichts wird hochgeladen. Jeder mit dem Link kann sie öffnen.',
    copyLink: 'Link kopieren', portalTitle: 'Kundenportal', portalSharedBy: 'Geteilt von', portalInvoices: 'Rechnungen', portalPay: 'Zahlungsdaten',
    portalNone: 'Noch keine Rechnungen.', portalBad: 'Dieser Link ist ungültig oder beschädigt.', portalMade: 'Erstellt mit',
    recTitle: 'Wiederkehrende Ausgaben', recAdd: 'Wiederkehrende Ausgabe', recNone: 'Noch keine wiederkehrenden Ausgaben. Fügen Sie Fixkosten wie Internet oder Software hinzu, sie werden automatisch erfasst.',
    recName: 'Name (Internet, Software...)', recEvery: 'Wiederholung', recWeek: 'Wöchentlich', recMonth: 'Monatlich', recQuarter: 'Alle 3 Monate', recYear: 'Jährlich', recNext: 'Nächstes Datum',
    payDetailsCopy: 'Zahlungsdaten kopieren', copiedLink: 'Link kopiert',
    updates: 'Updates', currentVersion: 'Aktuelle Version', checkUpdates: 'Nach Updates suchen', updateChecking: 'Suche nach Updates...',
    updateLatest: 'Sie haben die neueste Version', updateAvailable: 'Update verfügbar', updateNow: 'Jetzt aktualisieren', updateError: 'Update-Suche fehlgeschlagen', updateWorking: 'Aktualisiere...', updLog: 'Neuigkeiten',
    updateNote: 'Die App sucht selbst nach Updates. Ihre Daten bleiben bei jedem Update auf diesem Gerät.', deleted: 'Gelöscht'
  });
  I.add('tr', {
    recMadeX: 'Yinelenen giderler kaydedildi',
    portalLink: 'Müşteri portalı bağlantısı', portalNote: 'Bu müşterinin faturalarını ve ödeme bilgilerinizi içeren salt okunur bir sayfa. Bağlantı verileri kendisi taşır - sunucu yok, hiçbir şey yüklenmez. Bağlantıya sahip olan herkes açabilir.',
    copyLink: 'Bağlantıyı kopyala', portalTitle: 'Müşteri portalı', portalSharedBy: 'Paylaşan', portalInvoices: 'Faturalar', portalPay: 'Ödeme bilgileri',
    portalNone: 'Henüz fatura yok.', portalBad: 'Bu bağlantı geçersiz veya bozuk.', portalMade: 'İle yapıldı',
    recTitle: 'Yinelenen giderler', recAdd: 'Yinelenen gider', recNone: 'Henüz yinelenen gider yok. İnternet veya yazılım gibi sabit giderleri ekleyin, otomatik kaydedilir.',
    recName: 'Ad (internet, yazılım...)', recEvery: 'Tekrar', recWeek: 'Haftalık', recMonth: 'Aylık', recQuarter: '3 ayda bir', recYear: 'Yıllık', recNext: 'Sonraki tarih',
    payDetailsCopy: 'Ödeme bilgilerini kopyala', copiedLink: 'Bağlantı kopyalandı',
    updates: 'Güncellemeler', currentVersion: 'Mevcut sürüm', checkUpdates: 'Güncellemeleri denetle', updateChecking: 'Güncellemeler denetleniyor...',
    updateLatest: 'En son sürüme sahipsiniz', updateAvailable: 'Güncelleme mevcut', updateNow: 'Şimdi güncelle', updateError: 'Güncellemeler denetlenemedi', updateWorking: 'Güncelleniyor...', updLog: 'Yenilikler',
    updateNote: 'Uygulama güncellemeleri kendisi denetler. Verileriniz her güncellemede bu cihazda kalır.', deleted: 'Silindi'
  });
  I.add('hi', {
    recMadeX: 'आवर्ती खर्च दर्ज',
    portalLink: 'क्लाइंट पोर्टल लिंक', portalNote: 'इस क्लाइंट के इनवॉइस और आपके भुगतान विवरण वाला रीड-ओनली पेज। लिंक में ही डेटा होता है - कोई सर्वर नहीं, कुछ अपलोड नहीं। जिसके पास लिंक है वह खोल सकता है।',
    copyLink: 'लिंक कॉपी करें', portalTitle: 'क्लाइंट पोर्टल', portalSharedBy: 'साझा किया', portalInvoices: 'इनवॉइस', portalPay: 'भुगतान विवरण',
    portalNone: 'अभी कोई इनवॉइस नहीं।', portalBad: 'यह लिंक अमान्य या क्षतिग्रस्त है।', portalMade: 'बनाया गया',
    recTitle: 'आवर्ती खर्च', recAdd: 'आवर्ती खर्च', recNone: 'अभी कोई आवर्ती खर्च नहीं। इंटरनेट या सॉफ़्टवेयर जैसी स्थिर लागतें जोड़ें, वे अपने आप दर्ज होंगी।',
    recName: 'नाम (इंटरनेट, सॉफ़्टवेयर...)', recEvery: 'दोहराव', recWeek: 'साप्ताहिक', recMonth: 'मासिक', recQuarter: 'हर 3 महीने', recYear: 'वार्षिक', recNext: 'अगली तारीख',
    payDetailsCopy: 'भुगतान विवरण कॉपी करें', copiedLink: 'लिंक कॉपी हुआ',
    updates: 'अपडेट', currentVersion: 'वर्तमान संस्करण', checkUpdates: 'अपडेट जाँचें', updateChecking: 'अपडेट जाँचे जा रहे हैं...',
    updateLatest: 'आपके पास नवीनतम संस्करण है', updateAvailable: 'अपडेट उपलब्ध', updateNow: 'अभी अपडेट करें', updateError: 'अपडेट जाँच नहीं हो सकी', updateWorking: 'अपडेट हो रहा है...', updLog: 'क्या नया है',
    updateNote: 'ऐप स्वयं अपडेट जाँचता है। हर अपडेट में आपका डेटा इसी डिवाइस पर रहता है।', deleted: 'हटाया गया'
  });
  I.add('ur', {
    recMadeX: 'بار بار کے اخراجات درج',
    portalLink: 'کلائنٹ پورٹل لنک', portalNote: 'اس کلائنٹ کی انوائسز اور آپ کی ادائیگی کی تفصیلات پر مشتمل صرف پڑھنے کا صفحہ۔ لنک خود ڈیٹا لے کر چلتا ہے - کوئی سرور نہیں، کچھ اپلوڈ نہیں۔ جس کے پاس لنک ہے وہ کھول سکتا ہے۔',
    copyLink: 'لنک کاپی کریں', portalTitle: 'کلائنٹ پورٹل', portalSharedBy: 'شیئر کردہ', portalInvoices: 'انوائسز', portalPay: 'ادائیگی کی تفصیلات',
    portalNone: 'ابھی کوئی انوائس نہیں۔', portalBad: 'یہ لنک غلط یا خراب ہے۔', portalMade: 'بنایا گیا',
    recTitle: 'بار بار کے اخراجات', recAdd: 'بار بار کا خرچ', recNone: 'ابھی کوئی بار بار کا خرچ نہیں۔ انٹرنیٹ یا سافٹ ویئر جیسے مقررہ اخراجات شامل کریں، وہ خودکار طور پر درج ہوں گے۔',
    recName: 'نام (انٹرنیٹ، سافٹ ویئر...)', recEvery: 'تکرار', recWeek: 'ہفتہ وار', recMonth: 'ماہانہ', recQuarter: 'ہر 3 ماہ', recYear: 'سالانہ', recNext: 'اگلی تاریخ',
    payDetailsCopy: 'ادائیگی کی تفصیلات کاپی کریں', copiedLink: 'لنک کاپی ہو گیا',
    updates: 'اپڈیٹس', currentVersion: 'موجودہ ورژن', checkUpdates: 'اپڈیٹس چیک کریں', updateChecking: 'اپڈیٹس چیک ہو رہی ہیں...',
    updateLatest: 'آپ کے پاس تازہ ترین ورژن ہے', updateAvailable: 'اپڈیٹ دستیاب ہے', updateNow: 'ابھی اپڈیٹ کریں', updateError: 'اپڈیٹس چیک نہیں ہو سکیں', updateWorking: 'اپڈیٹ ہو رہا ہے...', updLog: 'نیا کیا ہے',
    updateNote: 'ایپ خود اپڈیٹس چیک کرتی ہے۔ ہر اپڈیٹ میں آپ کا ڈیٹا اسی ڈیوائس پر رہتا ہے۔', deleted: 'حذف ہو گیا'
  });

  /* ---------- Client portal link (self-contained, no server) ---------- */
  function portalUrl(clientId) {
    var payload = C.portalBuild(S.state, clientId);
    if (!payload) return '';
    return location.origin + location.pathname + '#/portal/' + C.portalEncode(payload);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); return Promise.resolve();
  }
  function payDetailsText() {
    var set = S.state.settings;
    return (set.payMethods || []).filter(function (m) { return m.value && String(m.value).trim(); }).map(function (m) {
      var name = DT.PAY_NAMES[m.type] || m.type;
      return name + ': ' + m.value + (m.link ? ' (' + m.link + ')' : '');
    }).join('\n');
  }

  /* Share modal v4: adds portal link + richer WhatsApp message on top of v2 share. */
  var origShare = acts['share-doc'];
  acts['share-doc'] = function (el) {
    var d = S.find('documents', el.dataset.id) || U.getDraft(); if (!d) return;
    var msg = U.docMessage(d, el.dataset.mode);
    var link = d.clientId ? portalUrl(d.clientId) : '';
    U.modal(el.dataset.mode === 'reminder' ? t('remind') : t('share'),
      '<p class="muted">' + t('shareNote') + '</p><textarea name="msg" rows="7" dir="auto">' + esc(msg) + '</textarea>' +
      '<div class="row wrap"><button type="button" class="btn ghost" data-act="msg-copy">' + t('copy') + '</button><button type="button" class="btn ghost" data-act="msg-wa" data-id="' + d.id + '">WhatsApp</button><button type="button" class="btn ghost" data-act="msg-mail" data-id="' + d.id + '">' + t('email') + '</button><button type="button" class="btn ghost" data-act="doc-print-from-share" data-id="' + d.id + '">' + t('exportPdf') + '</button></div>' +
      (link ? '<div style="border-top:1px solid var(--line);margin:12px 0"></div><div class="kv"><span>' + t('portalLink') + '</span></div><p class="muted">' + t('portalNote') + '</p><div class="row wrap"><input readonly value="' + esc(link) + '" onclick="this.select()" style="flex:1;min-width:0"><button type="button" class="btn ghost" data-act="v4-copy-portal" data-link="' + esc(link) + '">' + t('copyLink') + '</button><button type="button" class="btn ghost" data-act="v4-copy-pay">' + t('payDetailsCopy') + '</button></div>' : ''),
      function () {}, { submitLabel: t('close'), noFocus: true });
  };
  acts['v4-copy-portal'] = function (el) { copyText(el.dataset.link).then(function () { U.toast(t('copiedLink')); }); };
  acts['v4-copy-pay'] = function () { copyText(payDetailsText()).then(function () { U.toast(t('copied')); }); };
  /* WhatsApp: prepared message + payment details + portal link, to the client's saved number when present. */
  acts['msg-wa'] = function (el) {
    var d = S.find('documents', el.dataset.id), c = d && S.find('clients', d.clientId), ph = c && c.phone ? String(c.phone).replace(/[^0-9]/g, '') : '';
    var msgEl = document.querySelector('.sheet [name=msg]');
    var msg = msgEl ? msgEl.value : '';
    var pay = payDetailsText();
    if (pay) msg += '\n\n' + pay;
    if (d && d.clientId) { var link = portalUrl(d.clientId); if (link) msg += '\n\n' + link; }
    window.open('https://wa.me/' + ph + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  };

  /* Portal button on the client profile. */
  var origClient = views.client;
  views.client = function () {
    var h = origClient();
    var id = (location.hash.split('/')[2] || '');
    var btn = '<button class="btn ghost" data-act="v4-portal-client" data-id="' + esc(id) + '">' + esc(t('portalLink')) + '</button>';
    return h.replace('<button class="btn ghost" data-act="edit-client"', btn + '<button class="btn ghost" data-act="edit-client"');
  };
  acts['v4-portal-client'] = function (el) {
    var link = portalUrl(el.dataset.id);
    U.modal(t('portalLink'), '<p class="muted">' + t('portalNote') + '</p><div class="row wrap"><input readonly value="' + esc(link) + '" onclick="this.select()" style="flex:1;min-width:0"><button type="button" class="btn ghost" data-act="v4-copy-portal" data-link="' + esc(link) + '">' + t('copyLink') + '</button></div>', function () {}, { submitLabel: t('close'), noFocus: true });
  };

  /* ---------- Portal read-only view (#/portal/<payload>) ---------- */
  function portalView(payload) {
    var data = C.portalDecode(payload);
    if (!data) return '<div class="paper" style="margin:40px auto;padding:30px"><p>' + esc(t('portalBad')) + '</p></div>';
    var lang = DT.LOCALES[data.lang] ? data.lang : 'en', rtl = I.isRTL(lang), M = function (a, cur) { return esc(C.formatMoney(a, cur, lang)); };
    var statusLabel = function (s) { return esc(T(s, lang) || s); };
    var rows = (data.docs || []).map(function (d) {
      return '<tr><td>' + esc(d.number) + '</td><td>' + esc(d.issueDate || '') + '</td><td>' + esc(d.dueDate || '') + '</td><td class="n">' + M(d.total, d.currency) + '</td><td class="n">' + M(d.paid, d.currency) + '</td><td class="n"><b>' + M(d.due, d.currency) + '</b></td><td>' + statusLabel(d.status) + '</td></tr>';
    }).join('');
    var pay = (data.pay || []).map(function (m) {
      var name = esc(DT.PAY_NAMES[m.type] || m.type);
      return '<div class="kv"><span>' + name + '</span><b>' + esc(m.value) + '</b></div>' + (m.link ? '<div class="kv"><span></span><a href="' + esc(m.link) + '" target="_blank" rel="noopener">' + esc(m.link) + '</a></div>' : '');
    }).join('');
    var html = '<div class="paper tpl-modern" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '">' +
      '<div class="p-head"><div class="p-id"><div class="p-from"><b>' + esc(data.business) + '</b>' + (data.email ? '<br><small>' + esc(data.email) + '</small>' : '') + (data.phone ? '<br><small>' + esc(data.phone) + '</small>' : '') + '</div></div>' +
      '<div class="p-title"><h1>' + esc(T('portalTitle', lang)) + '</h1><div class="p-num">' + esc(data.client.name) + (data.client.company ? ' · ' + esc(data.client.company) : '') + '</div></div></div>' +
      '<div class="p-meta"><div><small>' + esc(T('portalSharedBy', lang)) + '</small><div><b>' + esc(data.business) + '</b></div></div><div class="p-dates"><div><small>' + esc(T('date', lang)) + '</small> ' + esc(data.gen) + '</div></div></div>' +
      '<h3 style="margin:14px 0 6px">' + esc(T('portalInvoices', lang)) + '</h3>' +
      (rows ? '<table class="p-tbl"><thead><tr><th>#</th><th>' + esc(T('issueDate', lang)) + '</th><th>' + esc(T('dueDate', lang)) + '</th><th class="n">' + esc(T('total', lang)) + '</th><th class="n">' + esc(T('paid', lang)) + '</th><th class="n">' + esc(T('balanceDue', lang)) + '</th><th>' + esc(T('status', lang)) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p class="muted">' + esc(T('portalNone', lang)) + '</p>') +
      (pay ? '<h3 style="margin:14px 0 6px">' + esc(T('portalPay', lang)) + '</h3><div class="p-pay">' + pay + '</div>' : '') +
      '<div class="p-foot">' + esc(T('portalMade', lang)) + ' Nilo Freelance · Nilowave</div></div>';
    return html;
  }

  /* Router hook: portal route renders read-only, without the app shell or local data. */
  var origRender = U.render;
  U.render = function () {
    if (location.hash.indexOf('#/portal/') === 0) {
      var payload = location.hash.slice('#/portal/'.length);
      document.body.classList.add('is-print');
      var root = document.getElementById('app');
      root.innerHTML = '<div class="print-stage">' + portalView(payload) + '</div>';
      document.title = 'Nilo Freelance - ' + t('portalTitle');
      return;
    }
    document.body.classList.remove('is-print');
    origRender();
  };
  window.addEventListener('hashchange', function () {
    if (location.hash.indexOf('#/portal/') === 0) U.render();
  });

  /* ---------- Recurring expenses ---------- */
  var FREQS = [['week', 'recWeek'], ['month', 'recMonth'], ['quarter', 'recQuarter'], ['year', 'recYear']];
  function recCard() {
    var s = S.state, list = s.recurring || [];
    var h = '<div class="card"><div class="card-h"><h3>' + t('recTitle') + '</h3><button class="btn ghost sm" data-act="v4-rec-add">' + U.icon('plus') + t('recAdd') + '</button></div>';
    if (!list.length) h += '<p class="muted">' + t('recNone') + '</p>';
    else h += '<ul class="list">' + list.map(function (r) {
      var fk = (FREQS.filter(function (f) { return f[0] === (r.every || 'month'); })[0] || FREQS[1])[1];
      return '<li><span class="grow"><b>' + esc(r.name || '') + '</b><br><small class="muted">' + U.money(r.amount, r.currency) + ' · ' + t(fk) + ' · ' + t('recNext') + ': ' + esc(r.next || '') + (r.active ? '' : ' · ' + t('paused')) + '</small></span>' +
        '<button class="btn sm ghost" data-act="v4-rec-edit" data-id="' + r.id + '">' + t('edit') + '</button><button class="btn sm ghost" data-act="v4-rec-del" data-id="' + r.id + '">' + t('delete') + '</button></li>';
    }).join('') + '</ul>';
    return h + '</div>';
  }
  var origMoney = views.money;
  views.money = function () {
    var h = origMoney();
    var m = h.match(/<div class="seg">.*?<\/div>/);
    if (m) h = h.replace(m[0], m[0] + recCard());
    return h;
  };
  function recForm(r) {
    var s = S.state;
    var catOpts = U.CATS().map(function (c) { return [c, U.catLabel(c)]; });
    return U.f(t('recName'), U.inp('name', r.name || '')) +
      '<div class="two">' + U.f(t('amount'), U.inp('amount', r.amount || '', 'number', 'min="0" step="any" inputmode="decimal"')) + U.f(t('currency'), U.sel('currency', U.curOpts(), r.currency || s.settings.baseCurrency)) + '</div>' +
      '<div class="two">' + U.f(t('category'), U.sel('category', catOpts, r.category || 'software')) + U.f(t('recEvery'), U.sel('every', FREQS.map(function (x) { return [x[0], t(x[1])]; }), r.every || 'month')) + '</div>' +
      U.f(t('recNext'), U.inp('next', r.next || C.todayISO(), 'date')) +
      '<label class="chk"><input type="checkbox" name="active"' + (r.active === false ? '' : ' checked') + '> ' + t('active') + '</label>';
  }
  acts['v4-rec-add'] = function () {
    U.modal(t('recAdd'), recForm({}), function (v) {
      if (!v.name || !String(v.name).trim()) return t('name');
      if (!(Number(v.amount) > 0)) return t('amount');
      if (!v.next) return t('recNext');
      S.upsert('recurring', { id: '', name: String(v.name).trim(), amount: Number(v.amount), currency: v.currency, category: v.category, every: v.every, next: v.next, active: !!v.active });
      U.render(); U.toast(t('saved'));
    });
  };
  acts['v4-rec-edit'] = function (el) {
    var r = S.find('recurring', el.dataset.id); if (!r) return;
    U.modal(t('recAdd'), recForm(r), function (v) {
      if (!v.name || !String(v.name).trim()) return t('name');
      if (!(Number(v.amount) > 0)) return t('amount');
      r.name = String(v.name).trim(); r.amount = Number(v.amount); r.currency = v.currency; r.category = v.category; r.every = v.every; r.next = v.next; r.active = !!v.active;
      S.save(); U.render(); U.toast(t('saved'));
    });
  };
  acts['v4-rec-del'] = function (el) {
    U.modal(t('delete'), '<p>' + t('confirmDelete') + '</p>', function () {
      var s = S.state, i = (s.recurring || []).findIndex(function (r) { return r.id === el.dataset.id; });
      if (i >= 0) s.recurring.splice(i, 1); S.save(); U.render(); U.toast(t('deleted'));
    }, { submitLabel: t('delete') });
  };

  /* ---------- In-app updates ---------- */
  var refreshing = false;
  var UPDATES_LOG = [
    { v: '9.10.0', date: '2026-12-16',
      en: ['The vault: set a passphrase and the app keeps its entries behind it, on this device. There is no sync, and nothing is sent anywhere', 'A recovery key is shown once when you set it up, with a printable card, and the app asks you to type part of it back so it is not skipped', 'The app locks by itself after a while without use, or when you leave the tab, and the lock screen takes the app off the page until you unlock it', 'A vault record lists every seal, unlock, lock, export and delete, and you can check that the list has not been altered', 'Turn the vault off whenever you want; while it is on, the plain copy of the data is removed from the device'],
      ar: ['الخزنة: ضع عبارة مرور، والتطبيق يحفظ كل ما تدخله خلفها على هذا الجهاز. لا مزامنة، ولا شيء يُرسل إلى أي مكان', 'مفتاح الاسترجاع يظهر مرة واحدة عند الإعداد، مع بطاقة قابلة للطباعة، والتطبيق يطلب كتابة جزء منه حتى لا يُتجاوز', 'التطبيق يقفل نفسه بعد فترة من عدم الاستخدام أو عند مغادرة التبويب، وشاشة القفل تُخرج التطبيق من الصفحة حتى تفتحه', 'سجل للخزنة يضم كل تفعيل وفتح وقفل وتصدير وحذف، ويمكنك التأكد أن السجل لم يُعدّل', 'يمكنك إيقاف الخزنة وقتما تشاء؛ وأثناء عملها تُزال النسخة غير المحمية من البيانات على الجهاز'] },
    { v: '9.9.22', date: '2026-12-10',
      en: ['How to use: a silent demo with on-screen captions and chapters, plus the four steps in order', 'The tab title follows the app language instead of staying Arabic', 'The app names its real licence, the Nilowave Studio Licence, instead of MIT', 'Print: smaller watermark marks on phone-width screens'],
      ar: ['كيف تستخدم: عرض صامت بترجمة على الشاشة وفصول، مع الخطوات الأربع بالترتيب', 'عنوان التبويب يتبع لغة التطبيق بدل أن يبقى عربيًا', 'التطبيق يذكر ترخيصه الحقيقي، Nilowave Studio Licence، بدل MIT', 'الطباعة: علامات مائية أصغر على شاشات الموبايل'] },
    { v: '9.9.19-9.9.21', date: '2026-12-10',
      en: ['Arabic-Indic digits are accepted in every numeric field', 'Checkboxes: one gold box everywhere, still readable when disabled', 'Print: the watermark sits behind the text instead of over it', 'Home: a four-fact strip, three feature cards, a privacy block and three install steps; the install banner waits for a tap or fifteen seconds'],
      ar: ['الأرقام العربية مقبولة في كل حقل رقمي', 'مربعات الاختيار: شكل ذهبي واحد في كل التطبيق، ويبقى مقروءًا عند التعطيل', 'الطباعة: العلامة المائية خلف النص بدل أن تكون فوقه', 'الرئيسية: شريط أربع حقائق وثلاث بطاقات ميزات وبلوك خصوصية وثلاث خطوات تثبيت؛ وشريط التثبيت ينتظر ضغطة أو خمس عشرة ثانية'] },
    { v: '9.9.18', date: '2026-12-10',
      en: ['The vault, the privacy screen, the panic button and the client vault in one release: seal the app with a passphrase, see what the app does with each kind of data, blind the screen in one press, and export one client as a package locked with its own password', 'Data handling sheet for clients, printed from the client page with the app version and the retention wording', 'Internal notes on documents, kept out of every client-facing print unless you show them'],
      ar: ['الخزنة وشاشة الخصوصية وزر الطوارئ وخزنة العميل في إصدار واحد: اقفل التطبيق بعبارة مرور، واعرف ماذا يفعل التطبيق بكل نوع بيانات، وأخفِ الشاشة بضغطة، وصدّر عميلًا واحدًا كحزمة مقفولة بكلمة مرور خاصة بها', 'ورقة التعامل مع البيانات للعملاء، تُطبع من صفحة العميل مع إصدار التطبيق وصياغة مدة الاحتفاظ', 'ملاحظات داخلية على المستندات، لا تظهر في أي طباعة للعميل إلا لو أظهرتها أنت'] },
    { v: '9.9.9-9.9.17', date: '2026-12-09',
      en: ['One version, generated at build: the footer, every asset link and the cache name all read the same version', 'Every link and share preview points at nilowave.pages.dev instead of the old mirror', 'A check runs on every build and stops a bad build: a retired link or a missing file fails it', 'Fixes: the tab title, and the service worker that had stopped installing for people who already had the app installed'],
      ar: ['إصدار واحد يُولَّد وقت البناء: التذييل وكل روابط الملفات واسم الكاش كلهم يقرأون نفس الرقم', 'كل رابط ومعاينة مشاركة تشير إلى nilowave.pages.dev بدل المرآة القديمة', 'فحص يعمل مع كل بناء ويمنع البناء السيئ: رابط قديم أو ملف ناقص يوقفه', 'إصلاحات: عنوان التبويب، وعامل الخدمة الذي توقف عن التثبيت عند من كان التطبيق مثبتًا عنده'] },
    { v: '9.9.1-9.9.8', date: '2026-12-05',
      en: ['Faster start: scripts deferred, the language files load after the first paint, and the app ships as one minified bundle instead of 27 requests', 'Nilowave Studio Licence 1.0 replaces MIT', 'Uploads are checked before they are read: image types, size caps and a CSV row cap', 'New: a gold coin trail, a unified header lockup, and links to the Egypt map and the studio page', 'Fixes: the bottom padding clears the tab bar, and a version guard catches a mismatched build'],
      ar: ['بداية أسرع: تحميل السكربتات مؤجل، وملفات اللغات تُحمَّل بعد أول رسم، والتطبيق ينزل كحزمة مصغرة واحدة بدل ٢٧ طلبًا', 'ترخيص Nilowave Studio Licence 1.0 بدل MIT', 'الملفات المرفوعة تُفحص قبل قراءتها: أنواع الصور والحد الأقصى للحجم وحد صفوف CSV', 'جديد: أثر عملات ذهبية، وشعار موحد في الشريط العلوي، وروابط خريطة مصر وصفحة الاستوديو', 'إصلاحات: الحشو السفلي يتجاوز شريط التبويبات، وحارس إصدار يكتشف بناءً غير متطابق'] },
    { v: '9.8.6-9.8.9', date: '2026-12-04',
      en: ['Sun-over-waves footer in the app, in both languages and both themes', 'A themed loading animation at start'],
      ar: ['تذييل الشمس فوق الأمواج في التطبيق، بالعربي والإنجليزي وفي الوضعين', 'شاشة تحميل بهوية التطبيق عند البدء'] },
    { v: '9.8.5', date: '2026-12-03', en: ['App icon now shows a briefcase, the same mark as the app header, on the navy and gold background'], ar: ['أيقونة التطبيق أصبحت حقيبة عمل، نفس شعار الشريط العلوي، على خلفية الكحلي والذهبي'] },
    { v: '9.8.4', date: '2026-12-03',
      en: ['Header logo rebuilt with explicit size so it always shows'],
      ar: ['إعادة بناء شعار الشريط العلوي بحجم صريح ليظهر دائمًا'] },
    { v: '9.8.3', date: '2026-12-03',
      en: ['Fix for logos and emblems disappearing: removed opacity and blur effects'],
      ar: ['إصلاح اختفاء الشعارات: إزالة حركات الشفافية والضبابية'] },
    { v: '9.8.2', date: '2026-12-03',
      en: ['Header logo is now a small briefcase over the gold wave'],
      ar: ['شعار الشريط العلوي: حقيبة صغيرة مع الموجة الذهبية'] },
    { v: '9.8.1', date: '2026-12-03',
      en: ['New home emblem: an animated gold briefcase with a rising coin replaces the sun'],
      ar: ['شعار جديد في الرئيسية: حقيبة عمل ذهبية متحركة مع عملة صاعدة بدل الشمس'] },
    { v: '9.8.0', date: '2026-12-03',
      en: ['Nilo Cars added to the Nilo apps links in the sidebar'],
      ar: ['إضافة Nilo Cars إلى روابط تطبيقات نيلو في القائمة الجانبية'] },
    { v: '9.7.2', date: '2026-12-03',
      en: ['Fix: the payment-commitment score on the client page now shows one clean decimal (3.3/5 instead of a long fraction)'],
      ar: ['إصلاح: تقييم الالتزام بالدفع في صفحة العميل يظهر الآن بخانة عشرية واحدة واضحة (3.3/5 بدلًا من كسر طويل)'] },
    { v: '9.7.1', date: '2026-12-03',
      en: ['Sidebar footer redesign: Nilo app links now show as proper cards with icons, and the brand line is tidier'],
      ar: ['تصميم جديد لتذييل القائمة الجانبية: روابط تطبيقات نيلو كبطاقات واضحة بأيقونات، وسطر الهوية أجمل'] },
    { v: '9.7.0', date: '2026-12-03',
      en: ['Invoice aging report: unpaid invoices grouped by how long they have been waiting, so you know who to chase first', 'Payment-speed score on each client page: average days from invoice to full payment, with fast/slow payer flag', 'Time budgets: planned hours per project against logged time, with what is left or overrun', 'Weekly digest: your last 7 days of income, expenses, payments and invoices, with a printable version'],
      ar: ['تقرير أعمار المستحقات: الفواتير غير المدفوعة مجمعة حسب مدة الانتظار لتعرف من تطالب أولًا', 'مؤشر سرعة السداد في صفحة كل عميل: متوسط الأيام من الفاتورة حتى السداد الكامل مع وسم سريع/بطيء', 'ميزانيات الوقت: الساعات المخططة لكل مشروع مقابل الوقت المسجل مع المتبقي أو التجاوز', 'موجز الأسبوع: آخر 7 أيام من الدخل والمصروفات والدفعات والفواتير مع نسخة قابلة للطباعة'] },
    { v: '9.6.2', date: '2026-12-03',
      en: ['Real brand icons for Gumroad, Payhip and Ko-fi in the About page links'],
      ar: ['أيقونات حقيقية لـ Gumroad وPayhip وKo-fi في روابط صفحة عن التطبيق'] },
    { v: '9.6.1', date: '2026-12-03',
      en: ['About page: Nilowave social links now list only verified Nilowave accounts (YouTube, Instagram, TikTok, Gumroad, Payhip, Ko-fi)'],
      ar: ['صفحة عن التطبيق: روابط Nilowave تعرض الآن الحسابات الرسمية المؤكدة فقط (يوتيوب وإنستجرام وتيك توك والمتاجر)'] },
    { v: '9.6.0', date: '2026-12-03',
      en: ['Acquisition channel per client: record how each client found you, and a new report shows income by channel'],
      ar: ['قناة الاكتساب لكل عميل: سجّل كيف وصل إليك كل عميل، وتقرير جديد يعرض الدخل حسب القناة'] },
    { v: '9.5.3', date: '2026-12-03',
      en: ['Fix: separate app identity so Nilo Freelance installs alongside the Nilowave site app without conflicts'],
      ar: ['إصلاح: هوية مستقلة للتطبيق حتى يعمل جنبًا إلى جنب مع تطبيق موقع Nilowave دون تعارض'] },
    { v: '9.5.2', date: '2026-12-03',
      en: ['Home-screen name now reads Nilo Freelance', 'Menu link to the new free Nilo Courses app'],
      ar: ['اسم التطبيق على الشاشة الرئيسية أصبح Nilo Freelance', 'رابط في القائمة إلى تطبيق الدورات المجانية Nilo Courses'] },
    { v: '9.5.0', date: '2026-12-03',
      en: ['Deadlines: tasks, projects, invoices and lead follow-ups in one list grouped by urgency', 'Lead sources: leads, wins, win rate and won value per source', 'Price-raise plan: set a percentage and date, see new rates per project and send each client a notice', 'Work samples library with tags and a ready message to send', 'Lessons learned log for after each project', 'Vacation mode with home banner and a ready auto-reply'],
      ar: ['المواعيد النهائية: المهام والمشاريع والفواتير ومتابعات العملاء المحتملين في قائمة واحدة مرتبة حسب الاستعجال', 'مصادر العملاء: المحتملون والفوز ونسبته وقيمة المكسوب لكل مصدر', 'خطة رفع الأسعار: حدد نسبة وتاريخًا، وشاهد الأسعار الجديدة لكل مشروع وأرسل لكل عميل إشعارًا', 'مكتبة نماذج الأعمال بوسوم ورسالة جاهزة للإرسال', 'سجل الدروس المستفادة بعد كل مشروع', 'وضع الإجازة بشريط في الرئيسية ورد تلقائي جاهز'] },
    { v: '9.4.0', date: '2026-12-03',
      en: ['Five new ready replies in the message helper: delivery-delay notice, out-of-scope change, review request, new-client welcome, dormant-client follow-up', 'Dormant clients: clients quiet past your threshold, with a ready follow-up message', 'Savings plan: reserve a percentage of every payment toward a goal with a progress tracker', 'App switcher: jump to Nilo Finishes from the menu footer'],
      ar: ['خمسة ردود جاهزة جديدة في مساعد الرسائل: إخطار تأخير التسليم وتعديل خارج النطاق وطلب تقييم وترحيب بعميل جديد ومتابعة عميل سابق', 'العملاء الخاملون: عملاء توقفوا عن التعامل بعد الحد الذي تضبطه، مع رسالة متابعة جاهزة', 'خطة الادخار: خصص نسبة من كل دفعة لهدف معين مع متابعة التقدم', 'مبدل التطبيقات: انتقل إلى Nilo Finishes من أسفل القائمة'] },
    { v: '9.3.0', date: '2026-12-03',
      en: ["Team: add assistants and partners with profit shares, and see the split of this year's profit on the team page and in reports (internal record, nothing is paid automatically)", 'Bilingual agreement PDF: print any agreement in Arabic and English, each language on its own page', 'Message helper on the tools page: pick a situation, fill the blanks, and open the ready message in WhatsApp or email - you always review before sending'],
      ar: ['الفريق: أضف المساعدين والشركاء بحصص من الربح وشاهد تقسيم ربح السنة في صفحة الفريق والتقارير (سجل داخلي، لا يُدفع شيء تلقائيًا)', 'PDF ثنائي اللغة للاتفاقيات: اطبع أي اتفاقية بالعربية والإنجليزية، كل لغة في صفحة', 'مساعد الرسائل في صفحة الأدوات: اختر الموقف واملأ الفراغات وافتح الرسالة الجاهزة في واتساب أو البريد - أنت تراجع دائمًا قبل الإرسال'] },
    { v: '9.2.0', date: '2026-12-03',
      en: ['Focus timer: 25-minute sprints with 5-minute breaks and a daily sprint count', 'Yearly income goal with a progress bar, plus a month-end forecast at your current pace', 'Tax summary for Egypt, Saudi Arabia and the UAE with your yearly numbers and a suggested set-aside (planning figures, not tax advice)', 'Project templates: start a website, brand identity or monthly retainer project with starter tasks in one tap'],
      ar: ['مؤقت التركيز: جولات 25 دقيقة مع راحات 5 دقائق وعدّاد جولات يومي', 'هدف دخل سنوي مع شريط تقدم، وتوقع لنهاية الشهر بإيقاعك الحالي', 'ملخص ضريبي لمصر والسعودية والإمارات بأرقامك السنوية واقتراح تخصيص (أرقام استرشادية وليست نصيحة ضريبية)', 'قوالب مشاريع: ابدأ مشروع موقع أو هوية بصرية أو عقدًا شهريًا بمهام جاهزة بضغطة واحدة'] },
    { v: '9.1.0', date: '2026-12-03',
      en: ['Subscriptions and renewals: track retainers, hosting and any service you renew, with a WhatsApp reminder to the client', 'Income source on every payment and a by-source comparison in reports', 'Tax-deductible flag on expenses with a yearly total in reports', 'Dashboard alert when recurring invoices are drafted and waiting', 'Shared client pages (proposal, brief, portal) no longer show the install banner'],
      ar: ['الاشتراكات والتجديدات: تتبع الخدمات الشهرية والاستضافة وأي خدمة تجددها مع تذكير العميل واتساب', 'مصدر الدخل في كل عملية ومقارنة حسب المصدر في التقارير', 'علامة قابل للخصم الضريبي على المصروفات مع إجمالي سنوي في التقارير', 'تنبيه في الرئيسية عندما تجهز فواتير متكررة كمسودات', 'صفحات العميل المشتركة (العرض والبريف والبوابة) لم تعد تظهر شريط تثبيت التطبيق'] },
    { v: '9.0.0', date: '2026-12-03',
      en: ['Proposal links now let the client accept with their name and a drawn signature, then send the acceptance back on WhatsApp or email', 'Client intake: build a quick brief form and send it as a self-contained link - the answers come back ready to paste', 'Client reviews: ask for a review after delivery, record stars and words, and push the best ones to your portfolio', 'Communication log per client: calls, emails, meetings and notes in one timeline'],
      ar: ['رابط العرض أصبح يتيح للعميل القبول باسمه وتوقيعه ثم يرسل القبول واتساب أو بريدًا', 'استقبال العملاء: أنشئ استمارة بريف سريعة وأرسلها برابط مكتفٍ ذاتيًا - والإجابات ترجع جاهزة', 'تقييمات العملاء: اطلب تقييمًا بعد التسليم وسجّل النجوم والكلمات وأضف أفضلها للبورتفوليو', 'سجل تواصل لكل عميل: مكالمات ورسائل واجتماعات وملاحظات في خط زمني واحد'] },
    { v: '8.0.3', date: '2026-12-03',
      en: ['Fix: the Update now button only appears when an update is actually waiting'],
      ar: ['إصلاح: زر "حدّث الآن" يظهر فقط عند توفر تحديث فعلًا'] },
    { v: '8.0.2', date: '2026-12-03',
      en: ['The updates section was rebuilt: a clear check button with checking, up-to-date, update-available and updating states shown right inside the card', 'A gold dot on the More tab tells you when an update is waiting', "What's new: the highlights of every version with its date", 'Update now installs the latest version immediately; your data stays on your device'],
      ar: ['قسم التحديثات أصبح أوضح: حالة التحقق والنتيجة تظهران داخل البطاقة مباشرة', 'إشارة ذهبية على تبويب "المزيد" عند توفر تحديث جديد', 'قائمة "ما الجديد" بأهم مزايا كل إصدار وتاريخه', 'زر "حدّث الآن" يجلب أحدث نسخة فورًا وتبقى بياناتك على جهازك'] },
    { v: '8.0.1', date: '2026-12-03',
      en: ['Fix: headings on printed and shared documents stayed readable in the dark theme'],
      ar: ['إصلاح وضوح عناوين المستندات المطبوعة والمشارَكة في الوضع الداكن'] },
    { v: '8.0.0', date: '2026-12-03',
      en: ['Proposals: branded proposals with intro, scope, timeline and up to three price options - prints as PDF, shares as a read-only link and converts to a quote', 'Retainers: monthly hours retainer with a drawdown bar and a low-balance alert', 'Second business identity: run two brands from one app', 'Dashboard trends: 6-month income chart, top clients and live pipeline', 'App shortcuts for the timer, expenses and new invoices', 'Four new languages: Portuguese, Italian, Russian and Chinese - 12 in total'],
      ar: ['العروض: عروض مُصممة بمقدمة ونطاق وجدول وحتى ثلاثة خيارات سعر، تُطبع PDF وتُشارك برابط قراءة وتتحول لعرض سعر', 'التعاقدات الشهرية: ساعات شهرية مع شريط استهلاك وتنبيه عند اقتراب الانتهاء', 'هوية ثانية: أدر علامتين تجاريتين من نفس التطبيق', 'مؤشرات لوحة التحكم: رسم دخل 6 أشهر وأفضل العملاء والصفقات المفتوحة', 'اختصارات التطبيق للمؤقت والمصروفات والفواتير الجديدة', 'أربع لغات جديدة: البرتغالية والإيطالية والروسية والصينية - 12 لغة'] },
    { v: '7.2.0', date: '2026-12-03',
      en: ['About page: link buttons now carry their official brand icons', 'About page footer with the studio mark, version and license chips'],
      ar: ['صفحة "حول": أزرار الروابط تحمل أيقوناتها الرسمية', 'تذييل صفحة "حول" بشعار الاستوديو ورقم الإصدار والترخيص'] },
    { v: '7.1.0', date: '2026-12-03',
      en: ['Home is now the middle button of the mobile tab bar, shown as a raised gold sun', 'The Nile waves flow across the whole home screen', 'Nilowave brand footer on the home screen'],
      ar: ['الرئيسية أصبحت الزر الأوسط في الشريط السفلي على شكل شمس ذهبية', 'أمواج النيل تمتد على كامل الشاشة الرئيسية', 'تذييل بهوية Nilowave في الرئيسية'] },
    { v: '7.0.0', date: '2026-12-03',
      en: ['New home screen styled after the Nilowave website with the gold sun and Nile waves', 'Richer motion everywhere, skipped when the device asks for reduced motion'],
      ar: ['شاشة رئيسية جديدة بروح موقع Nilowave بالشمس الذهبية وأمواج النيل', 'حركات أغنى في كل التطبيق مع احترام طلب تقليل الحركة'] }
  ];
  function updLogHtml() {
    var lang = (S.state && S.state.settings && S.state.settings.lang) || 'en';
    var key = lang === 'ar' ? 'ar' : 'en';
    return UPDATES_LOG.map(function (e) {
      return '<div class="upd-v"><b>v' + e.v + '</b> <small class="muted">' + e.date + '</small><ul>' +
        e[key].map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
  }
  function setUpd(state) {
    var el = document.getElementById('upd-status'); if (!el) return;
    var now = document.getElementById('upd-now');
    el.hidden = false;
    if (now) now.hidden = state !== 'available';
    var chk = document.querySelector('[data-act="v4-check-updates"]');
    if (chk) chk.disabled = state === 'checking' || state === 'updating';
    if (state === 'checking') { el.className = 'upd-status info'; el.innerHTML = '<span class="upd-spin"></span><span>' + esc(t('updateChecking')) + '</span>'; }
    else if (state === 'latest') { el.className = 'upd-status ok'; el.innerHTML = '<span class="upd-mark">✓</span><span>' + esc(t('updateLatest')) + '</span>'; }
    else if (state === 'available') { el.className = 'upd-status info'; el.innerHTML = '<span class="upd-dot"></span><span>' + esc(t('updateAvailable')) + '</span>'; }
    else if (state === 'updating') { el.className = 'upd-status info'; el.innerHTML = '<span class="upd-spin"></span><span>' + esc(t('updateWorking')) + '</span><span class="upd-bar"><i></i></span>'; }
    else { el.className = 'upd-status err'; el.innerHTML = '<span class="upd-mark">!</span><span>' + esc(t('updateError')) + '</span>'; }
  }
  function applyUpdate() {
    setUpd('updating');
    if (!('serviceWorker' in navigator)) { location.reload(); return; }
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (reg && reg.waiting) { refreshing = true; reg.waiting.postMessage('SKIP_WAITING'); setTimeout(function () { location.reload(); }, 6000); }
      else location.reload();
    }).catch(function () { location.reload(); });
  }
  function showBanner() {
    document.body.classList.add('has-update');
    setUpd('available');
    if (document.getElementById('upd-banner')) return;
    var b = document.createElement('div');
    b.id = 'upd-banner'; b.className = 'upd-banner';
    b.innerHTML = '<span>' + esc(t('updateAvailable')) + '</span><button class="btn primary sm" id="upd-go">' + esc(t('updateNow')) + '</button>';
    document.body.appendChild(b);
    document.getElementById('upd-go').addEventListener('click', applyUpdate);
  }
  U.showUpdateBanner = showBanner;
  function watchReg(reg) {
    if (!reg) return;
    if (reg.waiting) showBanner();
    reg.addEventListener('updatefound', function () {
      var w = reg.installing; if (!w) return;
      w.addEventListener('statechange', function () {
        if (w.state === 'installed' && navigator.serviceWorker.controller) showBanner();
      });
    });
  }
  /* Updates are manual on purpose: the app asks the browser for a new version
     only when the button in Settings is pressed. Everything else the browser
     does on its own when it loads the app. */
  function initUpdater() {
    if (!('serviceWorker' in navigator) || location.protocol.indexOf('http') !== 0) return;
    navigator.serviceWorker.getRegistration().then(function (reg) { watchReg(reg); }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (refreshing) location.reload(); });
  }
  var origStart = U.start;
  U.start = function () {
    origStart(); setTimeout(initUpdater, 1200);
    /* A portal link opened as the first page load: the boot render bypasses the hash hook, so re-render once the store is up. */
    var iv = setInterval(function () {
      if (NiloStore.state && NiloStore.state.version) {
        clearInterval(iv);
        if (location.hash.indexOf('#/portal/') === 0) U.render();
      }
    }, 100);
    setTimeout(function () { clearInterval(iv); }, 10000);
  };

  /* Settings: updates card with current version, inline check states and what's new. */
  var origSettings = views.settings;
  views.settings = function () {
    var h = origSettings();
    var card = '<div class="card" id="upd-card"><div class="card-h"><h3>' + t('updates') + '</h3></div>' +
      '<div class="kv"><span>' + t('currentVersion') + '</span><b>v' + esc(DT.VERSION || '4.0.0') + '</b></div>' +
      '<p class="muted">' + t('updateNote') + '</p>' +
      '<div class="upd-status" id="upd-status" hidden></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="btn ghost" data-act="v4-check-updates">' + t('checkUpdates') + '</button>' +
      '<button class="btn primary" data-act="v4-update-now" id="upd-now" hidden>' + t('updateNow') + '</button></div>' +
      '<details class="upd-log"><summary>' + esc(t('updLog')) + '</summary>' + updLogHtml() + '</details></div>';
    var anchor = '<div class="card"><div class="card-h"><h3>' + t('about') + '</h3></div>';
    return h.indexOf(anchor) >= 0 ? h.replace(anchor, card + anchor) : h + card;
  };
  acts['v4-check-updates'] = function () {
    if (!('serviceWorker' in navigator)) { setUpd('error'); return; }
    setUpd('checking');
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) { setUpd('error'); return; }
      var had = !!reg.waiting;
      reg.update().then(function () {
        setTimeout(function () {
          if (reg.waiting || had) showBanner(); else setUpd('latest');
        }, 1500);
      }).catch(function () { setUpd('error'); });
    }).catch(function () { setUpd('error'); });
  };
  acts['v4-update-now'] = function () { applyUpdate(); };
})();
