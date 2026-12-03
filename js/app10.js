/* Nilo Freelance v9.1.0 "Money & growth": client subscriptions and service renewals with
   WhatsApp reminders, tax-deductible expense tracking, income-source comparison, and a
   dashboard alert for recurring invoices drafted and waiting to be sent. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc;
  function st() { return S.state; }
  function today() { return C.todayISO(); }

  /* ---------- v9.1 strings (all 12 languages) ---------- */
  I.add('en', {
    subs: 'Subscriptions', newSub: 'New subscription', noSubs: 'No subscriptions yet. Track client retainers, hosting, domains and any service you renew.',
    subsNote: 'Services you renew for clients or yourself. Renewals due within 14 days appear on the dashboard.',
    subDueSoon: 'Renewals due soon', subEvery: 'Repeats', subNext: 'Next renewal', subRemind: 'Remind the client',
    subMsg: 'Hello {name}, a quick reminder: {service} renews on {date} ({amount}). Shall I go ahead with the renewal? {business}',
    srcTitle: 'Income source', src_direct: 'Direct client', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'Other',
    srcCmpTitle: 'Income by source', srcCmpNote: 'This year so far, in your reporting currency.',
    deductible: 'Tax-deductible', dedTitle: 'Tax-deductible expenses', dedNote: 'This year so far. A planning figure, not tax advice.',
    recDrafts: '{n} recurring invoices are drafted and waiting to be sent'
  });
  I.add('ar', {
    subs: 'الاشتراكات والتجديدات', newSub: 'اشتراك جديد', noSubs: 'لا اشتراكات بعد. تتبع خدمات العملاء والاستضافة والدومينات وأي خدمة تجددها.',
    subsNote: 'خدمات تجددها للعملاء أو لنفسك. التجديدات القادمة خلال 14 يومًا تظهر في الرئيسية.',
    subDueSoon: 'تجديدات قريبة', subEvery: 'تتكرر', subNext: 'التجديد القادم', subRemind: 'تذكير العميل',
    subMsg: 'مرحباً {name}، تذكير سريع: {service} يتجدد في {date} ({amount}). هل أتمم التجديد؟ {business}',
    srcTitle: 'مصدر الدخل', src_direct: 'عميل مباشر', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'خمسات', src_mostaql: 'مستقل', src_other: 'أخرى',
    srcCmpTitle: 'الدخل حسب المصدر', srcCmpNote: 'منذ بداية السنة بعملة التقارير.',
    deductible: 'قابل للخصم الضريبي', dedTitle: 'المصروفات القابلة للخصم', dedNote: 'منذ بداية السنة. رقم استرشادي وليس نصيحة ضريبية.',
    recDrafts: '{n} فواتير متكررة جاهزة كمسودات بانتظار الإرسال'
  });
  I.add('fr', {
    subs: 'Abonnements', newSub: 'Nouvel abonnement', noSubs: 'Aucun abonnement. Suivez forfaits clients, hébergement, domaines et services à renouveler.',
    subsNote: 'Services renouvelés pour vos clients ou vous-même. Les échéances sous 14 jours apparaissent au tableau de bord.',
    subDueSoon: 'Renouvellements proches', subEvery: 'Répétition', subNext: 'Prochain renouvellement', subRemind: 'Rappeler le client',
    subMsg: 'Bonjour {name}, petit rappel : {service} se renouvelle le {date} ({amount}). Je procède au renouvellement ? {business}',
    srcTitle: 'Source de revenu', src_direct: 'Client direct', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'Autre',
    srcCmpTitle: 'Revenus par source', srcCmpNote: 'Depuis le début de l\'année, dans votre devise de reporting.',
    deductible: 'Déductible d\'impôt', dedTitle: 'Dépenses déductibles', dedNote: 'Depuis le début de l\'année. Estimation, pas un conseil fiscal.',
    recDrafts: '{n} factures récurrentes en brouillon, prêtes à envoyer'
  });
  I.add('es', {
    subs: 'Suscripciones', newSub: 'Nueva suscripción', noSubs: 'Sin suscripciones. Controla retenciones, hosting, dominios y servicios que renuevas.',
    subsNote: 'Servicios que renuevas para clientes o para ti. Los vencimientos a 14 días aparecen en el panel.',
    subDueSoon: 'Renovaciones próximas', subEvery: 'Se repite', subNext: 'Próxima renovación', subRemind: 'Recordar al cliente',
    subMsg: 'Hola {name}, un recordatorio: {service} se renueva el {date} ({amount}). ¿Procedo con la renovación? {business}',
    srcTitle: 'Fuente de ingreso', src_direct: 'Cliente directo', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'Otra',
    srcCmpTitle: 'Ingresos por fuente', srcCmpNote: 'Lo que va del año, en tu moneda de informes.',
    deductible: 'Deducible de impuestos', dedTitle: 'Gastos deducibles', dedNote: 'Lo que va del año. Cifra orientativa, no asesoría fiscal.',
    recDrafts: '{n} facturas recurrentes en borrador, listas para enviar'
  });
  I.add('de', {
    subs: 'Abonnements', newSub: 'Neues Abo', noSubs: 'Noch keine Abos. Verfolge Retainer, Hosting, Domains und alles, was du verlängerst.',
    subsNote: 'Leistungen, die du für Kunden oder dich verlängerst. Fälligkeiten in 14 Tagen erscheinen im Dashboard.',
    subDueSoon: 'Bald fällig', subEvery: 'Wiederholt', subNext: 'Nächste Verlängerung', subRemind: 'Kunde erinnern',
    subMsg: 'Hallo {name}, kurze Erinnerung: {service} verlängert sich am {date} ({amount}). Soll ich die Verlängerung vornehmen? {business}',
    srcTitle: 'Einnahmequelle', src_direct: 'Direkter Kunde', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'Andere',
    srcCmpTitle: 'Einnahmen nach Quelle', srcCmpNote: 'Seit Jahresbeginn, in deiner Berichtswährung.',
    deductible: 'Steuerlich absetzbar', dedTitle: 'Absetzbare Ausgaben', dedNote: 'Seit Jahresbeginn. Richtwert, keine Steuerberatung.',
    recDrafts: '{n} wiederkehrende Rechnungen als Entwurf bereit'
  });
  I.add('tr', {
    subs: 'Abonelikler', newSub: 'Yeni abonelik', noSubs: 'Henüz abonelik yok. Müşteri bakım paketleri, hosting, domain ve yenilediğin hizmetleri takip et.',
    subsNote: 'Müşteriler veya kendin için yenilediğin hizmetler. 14 gün içindeki yenilemeler panelde görünür.',
    subDueSoon: 'Yaklaşan yenilemeler', subEvery: 'Tekrar', subNext: 'Sonraki yenileme', subRemind: 'Müşteriye hatırlat',
    subMsg: 'Merhaba {name}, kısa bir hatırlatma: {service} {date} tarihinde yenileniyor ({amount}). Yenilemeyi yapayım mı? {business}',
    srcTitle: 'Gelir kaynağı', src_direct: 'Doğrudan müşteri', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'Diğer',
    srcCmpTitle: 'Kaynağa göre gelir', srcCmpNote: 'Yılbaşından beri, rapor para biriminde.',
    deductible: 'Vergiden düşülebilir', dedTitle: 'Vergiden düşülebilir giderler', dedNote: 'Yılbaşından beri. Tahmini rakam, vergi tavsiyesi değil.',
    recDrafts: '{n} yinelenen fatura taslak olarak gönderilmeyi bekliyor'
  });
  I.add('hi', {
    subs: 'सदस्यताएँ', newSub: 'नई सदस्यता', noSubs: 'अभी कोई सदस्यता नहीं। क्लाइंट रिटेनर, होस्टिंग, डोमेन और रिन्यू होने वाली सेवाएँ ट्रैक करें।',
    subsNote: 'क्लाइंट या खुद के लिए रिन्यू की जाने वाली सेवाएँ। 14 दिनों में देय रिन्यूअल डैशबोर्ड पर दिखते हैं।',
    subDueSoon: 'जल्द देय रिन्यूअल', subEvery: 'दोहराव', subNext: 'अगला रिन्यूअल', subRemind: 'क्लाइंट को याद दिलाएँ',
    subMsg: 'नमस्ते {name}, एक छोटा रिमाइंडर: {service} {date} को रिन्यू होता है ({amount})। क्या मैं रिन्यूअल कर दूँ? {business}',
    srcTitle: 'आय का स्रोत', src_direct: 'सीधा क्लाइंट', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'अन्य',
    srcCmpTitle: 'स्रोत के अनुसार आय', srcCmpNote: 'इस साल अब तक, आपकी रिपोर्टिंग करेंसी में।',
    deductible: 'कर-कटौती योग्य', dedTitle: 'कर-कटौती योग्य खर्च', dedNote: 'इस साल अब तक। योजना का अनुमान, कर सलाह नहीं।',
    recDrafts: '{n} आवर्ती चालान ड्राफ़्ट में भेजने के लिए तैयार'
  });
  I.add('ur', {
    subs: 'سبسکرپشنز', newSub: 'نئی سبسکرپشن', noSubs: 'ابھی کوئی سبسکرپشن نہیں۔ کلائنٹ ریٹینر، ہوسٹنگ، ڈومین اور ہر تجدید شدہ سروس ٹریک کریں۔',
    subsNote: 'وہ خدمات جو آپ کلائنٹس یا خود کے لیے تجدید کرتے ہیں۔ 14 دنوں کی تجدیدیں ڈیش بورڈ پر دکھتی ہیں۔',
    subDueSoon: 'قریب آنے والی تجدیدیں', subEvery: 'دہرائیں', subNext: 'اگلی تجدید', subRemind: 'کلائنٹ کو یاد دلائیں',
    subMsg: 'سلام {name}، ایک چھوٹی سی یاد دہانی: {service} {date} کو تجدید ہوتی ہے ({amount})۔ کیا میں تجدید کر دوں؟ {business}',
    srcTitle: 'آمدنی کا ذریعہ', src_direct: 'براہ راست کلائنٹ', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'دیگر',
    srcCmpTitle: 'ذریعے کے مطابق آمدنی', srcCmpNote: 'اس سال اب تک، آپ کی رپورٹنگ کرنسی میں۔',
    deductible: 'ٹیکس میں کٹوتی کے قابل', dedTitle: 'ٹیکس میں کٹوتی کے قابل اخراجات', dedNote: 'اس سال اب تک۔ منصوبہ بندی کا تخمینہ، ٹیکس مشورہ نہیں۔',
    recDrafts: '{n} بار بار والے انوائس ڈرافٹ میں بھیجنے کے لیے تیار'
  });
  I.add('pt', {
    subs: 'Assinaturas', newSub: 'Nova assinatura', noSubs: 'Sem assinaturas. Acompanhe pacotes de clientes, hospedagem, domínios e serviços renovados.',
    subsNote: 'Serviços renovados para clientes ou para você. Renovações em 14 dias aparecem no painel.',
    subDueSoon: 'Renovações próximas', subEvery: 'Repete', subNext: 'Próxima renovação', subRemind: 'Lembrar o cliente',
    subMsg: 'Olá {name}, um lembrete rápido: {service} renova em {date} ({amount}). Posso prosseguir com a renovação? {business}',
    srcTitle: 'Fonte de renda', src_direct: 'Cliente direto', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'Outra',
    srcCmpTitle: 'Renda por fonte', srcCmpNote: 'Desde o início do ano, na sua moeda de relatórios.',
    deductible: 'Dedutível de imposto', dedTitle: 'Despesas dedutíveis', dedNote: 'Desde o início do ano. Estimativa, não é conselho fiscal.',
    recDrafts: '{n} faturas recorrentes em rascunho, prontas para enviar'
  });
  I.add('it', {
    subs: 'Abbonamenti', newSub: 'Nuovo abbonamento', noSubs: 'Nessun abbonamento. Tieni traccia di retainer, hosting, domini e servizi da rinnovare.',
    subsNote: 'Servizi rinnovati per i clienti o per te. Le scadenze entro 14 giorni appaiono nella dashboard.',
    subDueSoon: 'Rinnovi in scadenza', subEvery: 'Si ripete', subNext: 'Prossimo rinnovo', subRemind: 'Ricorda al cliente',
    subMsg: 'Ciao {name}, un promemoria: {service} si rinnova il {date} ({amount}). Procedo con il rinnovo? {business}',
    srcTitle: 'Fonte di reddito', src_direct: 'Cliente diretto', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'Altro',
    srcCmpTitle: 'Entrate per fonte', srcCmpNote: 'Da inizio anno, nella tua valuta di rendicontazione.',
    deductible: 'Deducibile fiscalmente', dedTitle: 'Spese deducibili', dedNote: 'Da inizio anno. Stima, non consulenza fiscale.',
    recDrafts: '{n} fatture ricorrenti in bozza, pronte da inviare'
  });
  I.add('ru', {
    subs: 'Подписки', newSub: 'Новая подписка', noSubs: 'Подписок пока нет. Отслеживайте ретейнеры, хостинг, домены и всё, что продлеваете.',
    subsNote: 'Услуги, которые вы продлеваете клиентам или себе. Продления в течение 14 дней видны на дашборде.',
    subDueSoon: 'Скоро продление', subEvery: 'Повтор', subNext: 'Следующее продление', subRemind: 'Напомнить клиенту',
    subMsg: 'Здравствуйте, {name}! Напоминание: {service} продлевается {date} ({amount}). Продлить? {business}',
    srcTitle: 'Источник дохода', src_direct: 'Прямой клиент', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: 'Другое',
    srcCmpTitle: 'Доход по источникам', srcCmpNote: 'С начала года, в валюте отчётов.',
    deductible: 'Вычитается из налога', dedTitle: 'Вычитаемые расходы', dedNote: 'С начала года. Оценка, не налоговая консультация.',
    recDrafts: '{n} повторяющихся счетов в черновиках ждут отправки'
  });
  I.add('zh', {
    subs: '订阅服务', newSub: '新建订阅', noSubs: '暂无订阅。跟踪客户包月、主机、域名等需要续费的服务。',
    subsNote: '为客户或自己续费的服务。14 天内到期的续费会显示在仪表板。',
    subDueSoon: '即将到期的续费', subEvery: '周期', subNext: '下次续费', subRemind: '提醒客户',
    subMsg: '您好 {name}，温馨提醒：{service} 将于 {date} 续费（{amount}）。需要我办理续费吗？{business}',
    srcTitle: '收入来源', src_direct: '直接客户', src_upwork: 'Upwork', src_fiverr: 'Fiverr', src_freelancer: 'Freelancer.com', src_khamsat: 'Khamsat', src_mostaql: 'Mostaql', src_other: '其他',
    srcCmpTitle: '按来源的收入', srcCmpNote: '今年迄今，以报告货币计。',
    deductible: '可抵税', dedTitle: '可抵税支出', dedNote: '今年迄今。估算值，非税务建议。',
    recDrafts: '{n} 张定期发票已生成草稿，待发送'
  });

  /* ---------- small extra strings ---------- */
  I.add('en', { subRenew: 'Mark renewed', phoneNeeded: 'Add a phone number for the client first' });
  I.add('ar', { subRenew: 'تم التجديد', phoneNeeded: 'أضف رقم هاتف العميل أولاً' });
  I.add('fr', { subRenew: 'Marquer renouvelé', phoneNeeded: 'Ajoutez le téléphone du client avant.' });
  I.add('es', { subRenew: 'Marcar renovado', phoneNeeded: 'Añade primero el teléfono del cliente.' });
  I.add('de', { subRenew: 'Als verlängert markieren', phoneNeeded: 'Füge zuerst die Telefonnummer des Kunden hinzu.' });
  I.add('tr', { subRenew: 'Yenilendi işaretle', phoneNeeded: 'Önce müşterinin telefon numarasını ekleyin.' });
  I.add('hi', { subRenew: 'रिन्यू हुआ चिह्नित करें', phoneNeeded: 'पहले क्लाइंट का फ़ोन नंबर जोड़ें।' });
  I.add('ur', { subRenew: 'تجدید شدہ نشان لگائیں', phoneNeeded: 'پہلے کلائنٹ کا فون نمبر شامل کریں۔' });
  I.add('pt', { subRenew: 'Marcar renovado', phoneNeeded: 'Adicione primeiro o telefone do cliente.' });
  I.add('it', { subRenew: 'Segna rinnovato', phoneNeeded: 'Aggiungi prima il telefono del cliente.' });
  I.add('ru', { subRenew: 'Отметить продлённым', phoneNeeded: 'Сначала добавьте телефон клиента.' });
  I.add('zh', { subRenew: '标记已续费', phoneNeeded: '请先添加客户的电话号码。' });

  /* ---------- helpers ---------- */
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function nextDate(iso, every) {
    var d = new Date(iso + 'T00:00:00');
    if (every === 'week') d.setDate(d.getDate() + 7);
    else if (every === 'month') d.setMonth(d.getMonth() + 1);
    else if (every === 'quarter') d.setMonth(d.getMonth() + 3);
    else d.setFullYear(d.getFullYear() + 1);
    return ymd(d);
  }
  function everyLabel(k) { return t(k === 'week' ? 'every_week' : k === 'month' ? 'every_month' : k === 'quarter' ? 'every_quarter' : 'every_year'); }
  function toBase(a, cur, s) { return C.convert(Number(a) || 0, cur || s.settings.baseCurrency, s.settings.baseCurrency, s.settings.rates); }

  /* ---------- subscriptions view ---------- */
  function subForm(x) {
    x = x || { currency: st().settings.baseCurrency, every: 'month', next: addDays(C.todayISO(), 30), active: true };
    return U.f(t('name'), U.inp('name', x.name || '')) +
      U.f(t('client'), U.sel('clientId', [['', '—']].concat(st().clients.map(function (c) { return [c.id, c.name]; })), x.clientId || '')) +
      '<div class="two">' + U.f(t('amount'), U.inp('amount', x.amount || '', 'number', 'min="0" step="any" inputmode="decimal"')) + U.f(t('currency'), U.sel('currency', U.curOpts(), x.currency)) + '</div>' +
      U.f(t('subEvery'), U.sel('every', ['week', 'month', 'quarter', 'year'].map(function (k) { return [k, everyLabel(k)]; }), x.every)) +
      U.f(t('subNext'), U.inp('next', x.next, 'date')) +
      '<label class="chip-check"><input type="checkbox" name="active"' + (x.active ? ' checked' : '') + '> ' + t('active') + '</label>';
  }
  function saveSub(d, x) {
    if (!String(d.name).trim()) return t('titleRequired');
    if (!d.next) return t('amountRequired');
    S.upsert('subs', Object.assign({}, x || {}, {
      name: String(d.name).trim(), clientId: d.clientId || '', amount: Number(d.amount) || 0,
      currency: d.currency, every: d.every, next: d.next, active: !!d.active
    }));
    U.render();
  }
  views.subs = function () {
    var s = st();
    var rows = s.subs.slice().sort(function (a, b) { return (a.next || '').localeCompare(b.next || ''); });
    var h = '<div class="page-h"><h1>' + t('subs') + '</h1><button class="btn primary" data-act="v10-sub-new">' + U.icon('plus') + t('newSub') + '</button></div>';
    h += '<p class="muted">' + t('subsNote') + '</p>';
    if (!rows.length) h += U.emptyBox(t('noSubs'));
    else h += '<div class="cards">' + rows.map(function (x) {
      var cl = x.clientId ? S.find('clients', x.clientId) : null;
      var due = x.active && x.next <= C.todayISO();
      return '<div class="card"><div class="card-h"><h3>' + esc(x.name) + '</h3><span class="chip">' + esc(t(x.active ? 'active' : 'paused')) + '</span></div>' +
        (cl ? '<p class="muted">' + esc(cl.name) + '</p>' : '') +
        '<div class="kv"><span>' + t('subEvery') + '</span><b>' + esc(everyLabel(x.every)) + '</b></div>' +
        '<div class="kv"><span>' + t('subNext') + '</span><b' + (due ? ' class="warn"' : '') + '>' + U.fmtDate(x.next) + '</b></div>' +
        (Number(x.amount) ? '<div class="kv"><span>' + t('amount') + '</span><b>' + U.money(x.amount, x.currency) + '</b></div>' : '') +
        '<div class="row wrap">' +
        (cl && cl.phone ? '<button class="btn ghost sm" data-act="v10-sub-remind" data-id="' + x.id + '">' + esc(t('subRemind')) + '</button>' : '') +
        (x.active ? '<button class="btn ghost sm" data-act="v10-sub-renew" data-id="' + x.id + '">' + esc(t('subRenew')) + '</button>' : '') +
        '<button class="btn ghost sm" data-act="v10-sub-edit" data-id="' + x.id + '">' + esc(t('edit')) + '</button>' +
        '<button class="btn danger sm" data-act="v10-sub-del" data-id="' + x.id + '">' + esc(t('delete')) + '</button></div></div>';
    }).join('') + '</div>';
    return U.shell('subs', h);
  };
  acts['v10-sub-new'] = function () { U.modal(t('newSub'), subForm(), function (d) { return saveSub(d); }); };
  acts['v10-sub-edit'] = function (el) { var x = S.find('subs', el.dataset.id); if (!x) return; U.modal(t('edit'), subForm(x), function (d) { return saveSub(d, x); }); };
  acts['v10-sub-del'] = function (el) { if (confirm(t('confirmDelete'))) { S.remove('subs', el.dataset.id); U.render(); } };
  acts['v10-sub-renew'] = function (el) { var x = S.find('subs', el.dataset.id); if (!x) return; x.next = nextDate(x.next, x.every); S.upsert('subs', x); U.render(); U.toast(t('subRenew')); };
  acts['v10-sub-remind'] = function (el) {
    var x = S.find('subs', el.dataset.id); if (!x) return;
    var cl = S.find('clients', x.clientId);
    if (!cl || !cl.phone) { U.toast(t('phoneNeeded')); return; }
    var msg = t('subMsg').replace('{name}', cl.name).replace('{service}', x.name).replace('{date}', U.fmtDate(x.next)).replace('{amount}', U.money(x.amount, x.currency)).replace('{business}', st().settings.businessName || '');
    window.open('https://wa.me/' + String(cl.phone).replace(/\D/g, '') + '?text=' + encodeURIComponent(msg), '_blank');
  };

  /* ---------- dashboard hooks ---------- */
  U.dashHooks.push(function () {
    var s = st(), soon = addDays(C.todayISO(), 14);
    var due = s.subs.filter(function (x) { return x.active && x.next <= soon; });
    if (!due.length) return '';
    return '<div class="card"><div class="card-h"><h3>' + esc(t('subDueSoon')) + '</h3><a class="chip" href="#/subs">' + esc(t('subs')) + '</a></div>' +
      due.map(function (x) {
        var cl = x.clientId ? S.find('clients', x.clientId) : null;
        return '<div class="kv"><span>' + esc(x.name) + (cl ? ' · ' + esc(cl.name) : '') + '</span><b class="' + (x.next <= C.todayISO() ? 'warn' : '') + '">' + U.fmtDate(x.next) + '</b></div>';
      }).join('') + '</div>';
  });
  U.dashHooks.push(function () {
    var drafts = st().documents.filter(function (d) { return d.type === 'invoice' && d.status === 'draft' && d.fromRecurring; });
    if (!drafts.length) return '';
    return '<div class="card"><div class="card-h"><h3>' + esc(t('recurring')) + '</h3><a class="chip" href="#/documents">' + esc(t('documents')) + '</a></div>' +
      '<p class="muted">' + esc(t('recDrafts').replace('{n}', drafts.length)) + '</p></div>';
  });

  /* ---------- reports: deductible expenses + income by source ---------- */
  var prevExtras10 = U.reportExtras;
  U.reportExtras = function (month) {
    var h = prevExtras10 ? prevExtras10(month) : '';
    var s = st(), base = s.settings.baseCurrency;
    var year = (month || C.todayISO().slice(0, 7)).slice(0, 4);
    var ded = 0;
    s.transactions.forEach(function (x) { if (x.kind === 'expense' && x.deductible && String(x.date || '').slice(0, 4) === year) ded += toBase(x.amount, x.currency, s); });
    if (ded > 0) h += '<div class="card"><div class="card-h"><h3>' + esc(t('dedTitle')) + '</h3><span class="chip">' + esc(base) + '</span></div>' +
      '<div class="kv"><span>' + esc(t('dedTitle')) + ' (' + esc(year) + ')</span><b>' + U.money(ded, base) + '</b></div><p class="muted">' + esc(t('dedNote')) + '</p></div>';
    var bySrc = {};
    s.transactions.forEach(function (x) { if (x.kind === 'income' && String(x.date || '').slice(0, 4) === year) { var k = x.source || 'direct'; bySrc[k] = (bySrc[k] || 0) + toBase(x.amount, x.currency, s); } });
    var keys = Object.keys(bySrc);
    if (keys.length > 1) {
      var total = keys.reduce(function (a, k) { return a + bySrc[k]; }, 0) || 1;
      keys.sort(function (a, b) { return bySrc[b] - bySrc[a]; });
      h += '<div class="card"><div class="card-h"><h3>' + esc(t('srcCmpTitle')) + '</h3><span class="chip">' + esc(base) + '</span></div><p class="muted">' + esc(t('srcCmpNote')) + '</p>' +
        keys.map(function (k) {
          var pct = Math.max(2, Math.round(bySrc[k] / total * 100));
          return '<div class="kv"><span>' + esc(t('src_' + k)) + '</span><b>' + U.money(bySrc[k], base) + ' · ' + pct + '%</b></div><div class="bar"><i style="width:' + pct + '%"></i></div>';
        }).join('') + '</div>';
    }
    return h;
  };
})();
