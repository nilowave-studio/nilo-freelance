/* Nilo Freelance v9.3.0 "Team & polish": team members with profit shares (internal split),
   bilingual (AR/EN) agreement print, and a message helper on the tools page that fills
   every placeholder of the canned library and hands off to WhatsApp or email. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData, LIB = NiloLib;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc;
  function st() { return S.state; }

  I.add('en', {
    team: 'Team', newMember: 'New member', noTeam: 'No team members yet. Add an assistant or partner to see their share of profit.',
    teamNote: 'People you split profit with. Shares are an internal record - nothing is paid automatically.',
    memberRole: 'Role', sharePct: 'Share %', teamSplit: 'Profit split', teamSplitNote: 'This year so far, from recorded income minus expenses. An internal record, not a payslip.',
    ownerShare: 'You (the rest)', agrBi: 'Bilingual PDF', agrBiNote: 'Prints the agreement in Arabic and English, each on its own page. The second language is regenerated from the template - review it before sending.',
    writer: 'Message helper', writerNote: 'Pick a situation, fill the blanks, send. A template helper - you always read and edit before anything goes out.',
    wrOpenWa: 'Open in WhatsApp', wrOpenMail: 'Open in email', wrSubject: 'Message from {business}', pickClientFirst: 'Pick a client with a phone or email first'
  });
  I.add('ar', {
    team: 'الفريق', newMember: 'عضو جديد', noTeam: 'لا أعضاء فريق بعد. أضف مساعدًا أو شريكًا لترى نصيبه من الربح.',
    teamNote: 'الأشخاص الذين تقسم الربح معهم. الحصص سجل داخلي - لا يُدفع شيء تلقائيًا.',
    memberRole: 'الدور', sharePct: 'الحصة %', teamSplit: 'تقسيم الربح', teamSplitNote: 'منذ بداية السنة، من الدخل المسجل ناقص المصروفات. سجل داخلي وليس قسيمة راتب.',
    ownerShare: 'أنت (الباقي)', agrBi: 'PDF ثنائي اللغة', agrBiNote: 'يطبع الاتفاقية بالعربية والإنجليزية، كل لغة في صفحة. اللغة الثانية تُولّد من القالب - راجعها قبل الإرسال.',
    writer: 'مساعد الرسائل', writerNote: 'اختر الموقف واملأ الفراغات وأرسل. مساعد قوالب - أنت تقرأ وتعدّل دائمًا قبل أن يخرج أي شيء.',
    wrOpenWa: 'فتح في واتساب', wrOpenMail: 'فتح في البريد', wrSubject: 'رسالة من {business}', pickClientFirst: 'اختر عميلاً له هاتف أو بريد أولاً'
  });
  I.add('fr', {
    team: 'Équipe', newMember: 'Nouveau membre', noTeam: 'Aucun membre. Ajoutez un assistant ou un associé pour voir sa part du profit.',
    teamNote: 'Les personnes avec qui vous partagez le profit. Parts internes - rien n\'est payé automatiquement.',
    memberRole: 'Rôle', sharePct: 'Part %', teamSplit: 'Partage du profit', teamSplitNote: 'Depuis le début de l\'année, revenus moins dépenses. Un registre interne, pas une fiche de paie.',
    ownerShare: 'Vous (le reste)', agrBi: 'PDF bilingue', agrBiNote: 'Imprime l\'accord en arabe et en anglais, une langue par page. La seconde langue est régénérée depuis le modèle - relisez avant envoi.',
    writer: 'Assistant de message', writerNote: 'Choisissez la situation, remplissez les blancs, envoyez. Un assistant à base de modèles - vous relisez toujours avant envoi.',
    wrOpenWa: 'Ouvrir dans WhatsApp', wrOpenMail: 'Ouvrir dans l\'email', wrSubject: 'Message de {business}', pickClientFirst: 'Choisissez d\'abord un client avec téléphone ou email'
  });
  I.add('es', {
    team: 'Equipo', newMember: 'Nuevo miembro', noTeam: 'Sin miembros. Añade un asistente o socio para ver su parte del beneficio.',
    teamNote: 'Personas con las que repartes el beneficio. Partes internas - nada se paga automáticamente.',
    memberRole: 'Rol', sharePct: 'Parte %', teamSplit: 'Reparto del beneficio', teamSplitNote: 'Lo que va del año, ingresos menos gastos. Registro interno, no una nómina.',
    ownerShare: 'Tú (el resto)', agrBi: 'PDF bilingüe', agrBiNote: 'Imprime el acuerdo en árabe e inglés, un idioma por página. El segundo idioma se regenera de la plantilla - revísalo antes de enviar.',
    writer: 'Asistente de mensajes', writerNote: 'Elige la situación, rellena los huecos y envía. Un asistente de plantillas - siempre revisas antes de enviar.',
    wrOpenWa: 'Abrir en WhatsApp', wrOpenMail: 'Abrir en email', wrSubject: 'Mensaje de {business}', pickClientFirst: 'Elige primero un cliente con teléfono o email'
  });
  I.add('de', {
    team: 'Team', newMember: 'Neues Mitglied', noTeam: 'Noch keine Mitglieder. Füge eine Assistenz oder einen Partner hinzu, um den Gewinnanteil zu sehen.',
    teamNote: 'Menschen, mit denen du den Gewinn teilst. Anteile sind interne Aufzeichnung - nichts wird automatisch ausgezahlt.',
    memberRole: 'Rolle', sharePct: 'Anteil %', teamSplit: 'Gewinnaufteilung', teamSplitNote: 'Seit Jahresbeginn, Einnahmen minus Ausgaben. Interne Aufzeichnung, keine Lohnabrechnung.',
    ownerShare: 'Du (der Rest)', agrBi: 'Zweisprachiges PDF', agrBiNote: 'Druckt die Vereinbarung auf Arabisch und Englisch, je eine Seite. Die zweite Sprache wird aus der Vorlage neu erzeugt - vor dem Versenden prüfen.',
    writer: 'Nachrichten-Helfer', writerNote: 'Situation wählen, Lücken füllen, senden. Ein Vorlagenhelfer - du liest und bearbeitest immer vor dem Versand.',
    wrOpenWa: 'In WhatsApp öffnen', wrOpenMail: 'In E-Mail öffnen', wrSubject: 'Nachricht von {business}', pickClientFirst: 'Wähle zuerst einen Kunden mit Telefon oder E-Mail'
  });
  I.add('tr', {
    team: 'Ekip', newMember: 'Yeni üye', noTeam: 'Henüz ekip üyesi yok. Kârdan payını görmek için bir asistan veya ortak ekle.',
    teamNote: 'Kârı paylaştığın kişiler. Paylar dahili kayıttır - otomatik ödeme yapılmaz.',
    memberRole: 'Rol', sharePct: 'Pay %', teamSplit: 'Kâr paylaşımı', teamSplitNote: 'Yılbaşından beri, gelir eksi gider. Dahili kayıt, bordro değil.',
    ownerShare: 'Sen (kalan)', agrBi: 'İki dilli PDF', agrBiNote: 'Sözleşmeyi Arapça ve İngilizce, her dil bir sayfa olacak şekilde yazdırır. İkinci dil şablondan yeniden üretilir - göndermeden önce gözden geçir.',
    writer: 'Mesaj yardımcısı', writerNote: 'Durumu seç, boşlukları doldur, gönder. Şablon yardımcısı - göndermeden önce her zaman okur ve düzenlersin.',
    wrOpenWa: 'WhatsApp\'ta aç', wrOpenMail: 'E-postada aç', wrSubject: '{business} tarafından mesaj', pickClientFirst: 'Önce telefonu veya e-postası olan bir müşteri seç'
  });
  I.add('hi', {
    team: 'टीम', newMember: 'नया सदस्य', noTeam: 'अभी कोई टीम सदस्य नहीं। लाभ में हिस्सा देखने के लिए सहायक या भागीदार जोड़ें।',
    teamNote: 'जिनके साथ आप लाभ बाँटते हैं। हिस्से आंतरिक रिकॉर्ड हैं - कोई भुगतान अपने आप नहीं होता।',
    memberRole: 'भूमिका', sharePct: 'हिस्सा %', teamSplit: 'लाभ बँटवारा', teamSplitNote: 'इस साल अब तक, आय घटा खर्च। आंतरिक रिकॉर्ड, वेतन-पर्ची नहीं।',
    ownerShare: 'आप (शेष)', agrBi: 'द्विभाषी PDF', agrBiNote: 'अनुबंध को अरबी और अंग्रेज़ी में, हर भाषा एक पृष्ठ पर प्रिंट करता है। दूसरी भाषा टेम्पलेट से दोबारा बनती है - भेजने से पहले जाँचें।',
    writer: 'संदेश सहायक', writerNote: 'स्थिति चुनें, रिक्तियाँ भरें, भेजें। टेम्पलेट सहायक - भेजने से पहले आप हमेशा पढ़ते और सुधारते हैं।',
    wrOpenWa: 'WhatsApp में खोलें', wrOpenMail: 'ईमेल में खोलें', wrSubject: '{business} की ओर से संदेश', pickClientFirst: 'पहले फ़ोन या ईमेल वाला क्लाइंट चुनें'
  });
  I.add('ur', {
    team: 'ٹیم', newMember: 'نیا رکن', noTeam: 'ابھی کوئی ٹیم رکن نہیں۔ منافع میں حصہ دیکھنے کے لیے معاون یا پارٹنر شامل کریں۔',
    teamNote: 'جن کے ساتھ آپ منافع بانٹتے ہیں۔ حصے اندرونی ریکارڈ ہیں - خودکار ادائیگی نہیں ہوتی۔',
    memberRole: 'کردار', sharePct: 'حصہ %', teamSplit: 'منافع کی تقسیم', teamSplitNote: 'اس سال اب تک، آمدنی منفی اخراجات۔ اندرونی ریکارڈ، تنخواہ کی پڑچی نہیں۔',
    ownerShare: 'آپ (باقی)', agrBi: 'دو لسانی PDF', agrBiNote: 'معاہدہ عربی اور انگریزی میں، ہر زبان ایک صفحے پر پرنٹ کرتا ہے۔ دوسری زبان ٹیمپلیٹ سے دوبارہ بنتی ہے - بھیجنے سے پہلے جائزہ لیں۔',
    writer: 'پیغام معاون', writerNote: 'صورتحال منتخب کریں، خالی جگہیں بھریں، بھیجیں۔ ٹیمپلیٹ معاون - بھیجنے سے پہلے آپ ہمیشہ پڑھتے اور درست کرتے ہیں۔',
    wrOpenWa: 'WhatsApp میں کھولیں', wrOpenMail: 'ای میل میں کھولیں', wrSubject: '{business} کی طرف سے پیغام', pickClientFirst: 'پہلے فون یا ای میل والا کلائنٹ منتخب کریں'
  });
  I.add('pt', {
    team: 'Equipe', newMember: 'Novo membro', noTeam: 'Sem membros. Adicione um assistente ou sócio para ver a parte dele no lucro.',
    teamNote: 'Pessoas com quem você divide o lucro. Cotas são registro interno - nada é pago automaticamente.',
    memberRole: 'Função', sharePct: 'Cota %', teamSplit: 'Divisão do lucro', teamSplitNote: 'Desde o início do ano, receitas menos despesas. Registro interno, não um holerite.',
    ownerShare: 'Você (o restante)', agrBi: 'PDF bilíngue', agrBiNote: 'Imprime o contrato em árabe e inglês, um idioma por página. O segundo idioma é regerado do modelo - revise antes de enviar.',
    writer: 'Assistente de mensagem', writerNote: 'Escolha a situação, preencha os espaços, envie. Um assistente de modelos - você sempre lê e edita antes de enviar.',
    wrOpenWa: 'Abrir no WhatsApp', wrOpenMail: 'Abrir no email', wrSubject: 'Mensagem de {business}', pickClientFirst: 'Escolha primeiro um cliente com telefone ou email'
  });
  I.add('it', {
    team: 'Team', newMember: 'Nuovo membro', noTeam: 'Nessun membro. Aggiungi un assistente o un socio per vedere la sua quota di profitto.',
    teamNote: 'Le persone con cui dividi il profitto. Le quote sono un registro interno - niente viene pagato automaticamente.',
    memberRole: 'Ruolo', sharePct: 'Quota %', teamSplit: 'Divisione del profitto', teamSplitNote: 'Da inizio anno, entrate meno uscite. Registro interno, non una busta paga.',
    ownerShare: 'Tu (il resto)', agrBi: 'PDF bilingue', agrBiNote: 'Stampa il contratto in arabo e inglese, una lingua per pagina. La seconda lingua è rigenerata dal modello - ricontrollala prima dell\'invio.',
    writer: 'Assistente messaggi', writerNote: 'Scegli la situazione, compila i vuoti, invia. Un assistente a modelli - rileggi sempre prima dell\'invio.',
    wrOpenWa: 'Apri in WhatsApp', wrOpenMail: 'Apri in email', wrSubject: 'Messaggio da {business}', pickClientFirst: 'Scegli prima un cliente con telefono o email'
  });
  I.add('ru', {
    team: 'Команда', newMember: 'Новый участник', noTeam: 'Участников пока нет. Добавьте помощника или партнёра, чтобы видеть его долю прибыли.',
    teamNote: 'Люди, с которыми вы делите прибыль. Доли - внутренний учёт, автоматических выплат нет.',
    memberRole: 'Роль', sharePct: 'Доля %', teamSplit: 'Делёж прибыли', teamSplitNote: 'С начала года, доходы минус расходы. Внутренний учёт, не расчётный лист.',
    ownerShare: 'Вы (остальное)', agrBi: 'Двуязычный PDF', agrBiNote: 'Печатает договор на арабском и английском, по странице на язык. Второй язык генерируется из шаблона - проверьте перед отправкой.',
    writer: 'Помощник сообщений', writerNote: 'Выберите ситуацию, заполните поля, отправьте. Шаблонный помощник - вы всегда читаете и правите перед отправкой.',
    wrOpenWa: 'Открыть в WhatsApp', wrOpenMail: 'Открыть в почте', wrSubject: 'Сообщение от {business}', pickClientFirst: 'Сначала выберите клиента с телефоном или почтой'
  });
  I.add('zh', {
    team: '团队', newMember: '新成员', noTeam: '暂无团队成员。添加助手或合伙人即可查看其利润分成。',
    teamNote: '与您分享利润的人。份额仅为内部记录 - 不会自动付款。',
    memberRole: '角色', sharePct: '份额 %', teamSplit: '利润分配', teamSplitNote: '今年迄今，收入减去支出。内部记录，非工资单。',
    ownerShare: '您（剩余）', agrBi: '双语 PDF', agrBiNote: '以阿拉伯语和英语打印协议，每种语言一页。第二语言由模板重新生成 - 发送前请核对。',
    writer: '消息助手', writerNote: '选择场景，填写空白，发送。模板助手 - 发送前始终由您阅读和编辑。',
    wrOpenWa: '在 WhatsApp 中打开', wrOpenMail: '在邮件中打开', wrSubject: '来自 {business} 的消息', pickClientFirst: '请先选择有电话或邮箱的客户'
  });

  /* ---------- team & profit shares ---------- */
  function teamForm(x) {
    x = x || {};
    return U.f(t('name'), U.inp('name', x.name || '')) +
      U.f(t('memberRole'), U.inp('role', x.role || '')) +
      U.f(t('sharePct'), U.inp('pct', x.pct || '', 'number', 'min="0" max="100" step="any" inputmode="decimal"'));
  }
  function yearProfit(s) {
    var base = s.settings.baseCurrency, year = C.todayISO().slice(0, 4), inc = 0, exp = 0;
    s.transactions.forEach(function (x) {
      if (String(x.date || '').slice(0, 4) !== year) return;
      var a = C.convert(Number(x.amount) || 0, x.currency || base, base, s.settings.rates);
      if (x.kind === 'income') inc += a; else exp += a;
    });
    return Math.max(0, inc - exp);
  }
  views.team = function () {
    var s = st(), base = s.settings.baseCurrency, profit = yearProfit(s);
    var h = '<div class="page-h"><h1>' + t('team') + '</h1><button class="btn primary" data-act="v12-mem-new">' + U.icon('plus') + t('newMember') + '</button></div>';
    h += '<p class="muted">' + t('teamNote') + '</p>';
    if (!s.team.length) h += U.emptyBox(t('noTeam'));
    else h += '<div class="cards">' + s.team.map(function (m) {
      return '<div class="card"><div class="card-h"><h3>' + esc(m.name) + '</h3><span class="chip">' + U.nd(m.pct) + '%</span></div>' +
        (m.role ? '<p class="muted">' + esc(m.role) + '</p>' : '') +
        '<div class="kv"><span>' + esc(t('teamSplit')) + '</span><b>' + U.money(profit * m.pct / 100, base) + '</b></div>' +
        '<div class="row wrap"><button class="btn ghost sm" data-act="v12-mem-edit" data-id="' + m.id + '">' + esc(t('edit')) + '</button>' +
        '<button class="btn danger sm" data-act="v12-mem-del" data-id="' + m.id + '">' + esc(t('delete')) + '</button></div></div>';
    }).join('') + '</div>';
    return U.shell('team', h);
  };
  acts['v12-mem-new'] = function () { U.modal(t('newMember'), teamForm(), function (d) {
    if (!String(d.name).trim()) return t('titleRequired');
    S.upsert('team', { id: '', name: d.name.trim(), role: String(d.role || '').trim(), pct: Number(d.pct) || 0 }); U.render();
  }); };
  acts['v12-mem-edit'] = function (el) { var m = S.find('team', el.dataset.id); if (!m) return; U.modal(t('edit'), teamForm(m), function (d) {
    if (!String(d.name).trim()) return t('titleRequired');
    S.upsert('team', Object.assign({}, m, { name: d.name.trim(), role: String(d.role || '').trim(), pct: Number(d.pct) || 0 })); U.render();
  }); };
  acts['v12-mem-del'] = function (el) { if (confirm(t('confirmDelete'))) { S.remove('team', el.dataset.id); U.render(); } };

  var prevExtras12 = U.reportExtras;
  U.reportExtras = function (month) {
    var h = prevExtras12 ? prevExtras12(month) : '';
    var s = st();
    if (!s.team.length) return h;
    var base = s.settings.baseCurrency, profit = yearProfit(s);
    var sum = s.team.reduce(function (a, m) { return a + (Number(m.pct) || 0); }, 0);
    h += '<div class="card"><div class="card-h"><h3>' + esc(t('teamSplit')) + '</h3><span class="chip">' + esc(base) + '</span></div>' +
      s.team.map(function (m) {
        return '<div class="kv"><span>' + esc(m.name) + (m.role ? ' · ' + esc(m.role) : '') + '</span><b>' + U.nd(m.pct) + '% · ' + U.money(profit * m.pct / 100, base) + '</b></div><div class="bar"><i style="width:' + Math.min(100, m.pct) + '%"></i></div>';
      }).join('') +
      '<div class="kv"><span>' + esc(t('ownerShare')) + '</span><b>' + U.nd(Math.max(0, 100 - sum)) + '% · ' + U.money(profit * Math.max(0, 100 - sum) / 100, base) + '</b></div>' +
      '<p class="muted">' + esc(t('teamSplitNote')) + '</p></div>';
    return h;
  };

  /* ---------- bilingual agreement print ---------- */
  var prevAgreement12 = views.agreement;
  views.agreement = function (id) {
    var h = prevAgreement12(id);
    var m = h.match(/data-act="agr-print" data-id="([^"]+)"/);
    if (m) h = h.replace(/<button class="btn primary" data-act="agr-save"/,
      '<button class="btn ghost" data-act="agr-print-bi" data-id="' + m[1] + '">' + esc(t('agrBi')) + '</button><button class="btn primary" data-act="agr-save"');
    return h;
  };
  acts['agr-print-bi'] = function (el) {
    var a = S.find('agreements', el.dataset.id); if (!a) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-a]'), function (n) { a[n.dataset.a] = n.value; });
    S.upsert('agreements', a);
    location.hash = '#/print/agrbi/' + a.id;
  };
  function agrPaper(a, lang, bodyText, titleOverride) {
    var set = st().settings, T = function (k) { return I.t(k, lang); }, rtl = U.isRtl(lang), E = rtl ? U.bi : esc;
    var c = S.find('clients', a.clientId) || {};
    var paras = String(bodyText).split(/\n/).map(function (l) { return l.trim() ? '<p>' + E(l) + '</p>' : '<br>'; }).join('');
    var sig = function (who, name, img, dt) { return '<div class="p-sig"><div class="p-sigbox">' + (img ? '<img src="' + esc(img) + '" alt="">' : '') + '</div><b>' + E(name) + '</b><small>' + (dt ? U.fmtDate(dt, lang) : '') + '</small><small>' + who + '</small></div>'; };
    return '<div class="paper tpl-' + esc(set.template || 'modern') + '" style="--acc:' + esc(set.accent || '#C9A24B') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '"><div class="p-head"><div class="p-id">' + (set.logo ? '<img class="p-logo" src="' + esc(set.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + E(set.businessName) + '</b></div></div><div class="p-title"><h1 class="small-h">' + E(titleOverride || a.title) + '</h1></div></div><div class="agr-body">' + paras + '</div>' +
      '<div class="p-sigs">' + sig(T('yourSignature'), set.businessName, a.sigMine, a.signedMine) + sig(T('clientSignature'), c.name || '', a.sigClient, a.signedClient) + '</div><div class="p-foot">Nilo Freelance · Nilowave</div></div>';
  }
  views.printagrbi = function (id) {
    var a = S.find('agreements', id); if (!a) return '<p>—</p>';
    var lang1 = DT.LOCALES[a.lang] ? a.lang : 'en';
    var lang2 = lang1 === 'ar' ? 'en' : 'ar';
    var set = st().settings, fl = a._fill || {};
    var tpl = NiloTemplates.get(fl.kind || a.kind, lang2);
    var c = S.find('clients', a.clientId) || {}, p = S.find('projects', a.projectId);
    var l2 = lang2 === 'ar' ? 'ar' : 'en';
    var amt = Number(fl.amount) > 0 ? C.formatMoney(Number(fl.amount), fl.currency || set.baseCurrency, l2, set.digits) : '';
    var ctry = ''; if (fl.country && typeof Intl !== 'undefined' && Intl.DisplayNames) { try { ctry = new Intl.DisplayNames([DT.LOCALES[lang2] || 'en'], { type: 'region' }).of(fl.country); } catch (e) {} }
    var body2 = C.fillTemplate(tpl[1], { freelancer: set.businessName, client: c.name, project: p ? p.name : '', amount: amt, date: U.fmtDate(a.date, lang2), days: set.defaultDueDays, lawClause: NiloTemplates.lawClause(lang2, ctry) });
    var html = agrPaper(a, lang1, a.body) + '<div style="page-break-before:always"></div>' + agrPaper(a, lang2, body2, tpl[0] + (c.name ? ' · ' + c.name : ''));
    return U.printShell(html, '#/agreement/' + a.id);
  };

  /* ---------- message helper (guided writer) ---------- */
  var wr = { kind: 'negotiate', clientId: '', projectId: '', amount: '', number: '', date: '' };
  function wrMsg() {
    var s = st(), lang = s.settings.docLang;
    var c = S.find('clients', wr.clientId) || {}, p = S.find('projects', wr.projectId);
    return (LIB.canned(wr.kind, lang) || '').replace('{name}', c.name || '[' + t('name') + ']')
      .replace('{project}', (p && p.name) || wr.project || '[' + t('project') + ']')
      .replace('{amount}', wr.amount ? C.formatMoney(Number(wr.amount), s.settings.baseCurrency, DT.LOCALES[lang] ? lang : 'en', s.settings.digits) : '[' + t('amount') + ']')
      .replace('{number}', wr.number || '[#]').replace('{date}', wr.date || '[' + t('date') + ']')
      .replace('{business}', s.settings.businessName || '');
  }
  U.writerCard = function () {
    var s = st(), lang = s.settings.docLang;
    return '<div class="card form"><div class="card-h"><h3>' + esc(t('writer')) + '</h3></div><p class="muted">' + esc(t('writerNote')) + '</p>' +
      '<div class="seg">' + LIB.cannedKinds.map(function (k) { return '<button class="' + (wr.kind === k ? 'on' : '') + '" data-act="v12-wr-kind" data-v="' + k + '">' + esc(t('msg_' + k)) + '</button>'; }).join('') + '</div>' +
      '<div class="two">' + U.f(t('client'), '<select data-wr="clientId"><option value="">—</option>' + s.clients.map(function (c) { return '<option value="' + c.id + '"' + (c.id === wr.clientId ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>') +
      U.f(t('project'), '<select data-wr="projectId"><option value="">—</option>' + s.projects.map(function (p) { return '<option value="' + p.id + '"' + (p.id === wr.projectId ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>') + '</div>' +
      '<div class="three">' + U.f(t('amount'), '<input data-wr="amount" type="text" inputmode="decimal" min="0" step="any" value="' + esc(wr.amount) + '">') + U.f(t('number'), '<input data-wr="number" value="' + esc(wr.number) + '">') + U.f(t('date'), '<input data-wr="date" value="' + esc(wr.date) + '">') + '</div>' +
      '<textarea id="v12-wr-out" rows="6" dir="' + (U.isRtl(lang) ? 'rtl' : 'ltr') + '">' + esc(wrMsg()) + '</textarea>' +
      '<div class="row wrap"><button class="btn ghost" data-act="v12-wr-copy">' + esc(t('copy')) + '</button>' +
      '<button class="btn ghost" data-act="v12-wr-wa">' + esc(t('wrOpenWa')) + '</button>' +
      '<button class="btn ghost" data-act="v12-wr-mail">' + esc(t('wrOpenMail')) + '</button></div></div>';
  };
  acts['v12-wr-kind'] = function (el) { wr.kind = el.dataset.v; U.render(); };
  document.addEventListener('change', function (e) {
    if (!e.target.dataset || e.target.dataset.wr === undefined) return;
    wr[e.target.dataset.wr] = e.target.value;
    var out = document.getElementById('v12-wr-out'); if (out) out.value = wrMsg();
  });
  document.addEventListener('input', function (e) {
    if (!e.target.dataset || e.target.dataset.wr === undefined) return;
    wr[e.target.dataset.wr] = e.target.value;
    var out = document.getElementById('v12-wr-out'); if (out) out.value = wrMsg();
  });
  function wrOut() { var el = document.getElementById('v12-wr-out'); return el ? el.value : wrMsg(); }
  acts['v12-wr-copy'] = function () {
    (navigator.clipboard ? navigator.clipboard.writeText(wrOut()) : Promise.reject()).then(function () { U.toast(t('copied')); }, function () { U.toast(t('copied')); });
  };
  acts['v12-wr-wa'] = function () {
    var c = S.find('clients', wr.clientId);
    if (!c || !c.phone) { U.toast(t('pickClientFirst')); return; }
    window.open('https://wa.me/' + String(c.phone).replace(/\D/g, '') + '?text=' + encodeURIComponent(wrOut()), '_blank');
  };
  acts['v12-wr-mail'] = function () {
    var c = S.find('clients', wr.clientId);
    if (!c || !c.email) { U.toast(t('pickClientFirst')); return; }
    var sub = t('wrSubject').replace('{business}', st().settings.businessName || '');
    location.href = 'mailto:' + c.email + '?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(wrOut());
  };
})();
