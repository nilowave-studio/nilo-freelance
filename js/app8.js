/* Nilo Freelance v8: branded proposals with self-contained share links, monthly retainers,
   a second business identity per client, dashboard trends, launcher quick actions.
   The 4 new languages (pt/it/ru/zh) live in their own full dictionaries (lang-pt/it/ru/zh.js);
   this file only carries their v8 keys. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc;
  var T = I.t;

  /* ---------- v8 strings (all 12 languages) ---------- */
  I.add('en', {
    proposals: 'Proposals', newProposal: 'New proposal', editProposal: 'Edit proposal', propTitle: 'Proposal',
    noProposals: 'No proposals yet. Win the job before you price it.', propNeedClient: 'Add a client first',
    propIntro: 'Opening', propScope: 'Scope', propTimeline: 'Timeline', propTiers: 'Price options',
    tierName: 'Option name', tierDesc: 'What they get', tierPrice: 'Price', propFrom: 'from',
    propLink: 'Proposal link', propBad: 'This link is invalid or damaged.',
    propLinkNote: 'A read-only page with this proposal. The link itself carries the data - no server, nothing uploaded. Anyone with the link can open it.',
    convertToQuote: 'Convert to quote', quoteCreated: 'Quote created', propCreated: 'Proposal saved',
    retainer: 'Retainer', retainerHours: 'Retainer hours / month', retainerFee: 'Retainer fee / month',
    retainerLeft: 'left this month', retainerLow: 'Retainers running low',
    bizIdentity: 'Business identity', profile2Title: 'Second business identity', profile2Enable: 'Enable second identity',
    profile2Note: 'Run two brands from one app: the second one gets its own name, logo and payment details, and you assign its clients to it. Their invoices, quotes, proposals and portal pages show the second identity.',
    trends: 'Trends', income6m: 'Income - last 6 months', topClients: 'Top clients this year', openQuotes: 'Open quotes', pipelineNow: 'Pipeline now'
  });
  I.add('ar', {
    proposals: 'العروض التقديمية', newProposal: 'عرض تقديمي جديد', editProposal: 'تعديل العرض التقديمي', propTitle: 'عرض تقديمي',
    noProposals: 'لا توجد عروض تقديمية بعد.', propNeedClient: 'أضف عميلاً أولاً',
    propIntro: 'مقدمة', propScope: 'نطاق العمل', propTimeline: 'الجدول الزمني', propTiers: 'خيارات الأسعار',
    tierName: 'اسم الخيار', tierDesc: 'ماذا يشمل', tierPrice: 'السعر', propFrom: 'ابتداءً من',
    propLink: 'رابط العرض التقديمي', propBad: 'هذا الرابط غير صالح أو تالف.',
    propLinkNote: 'صفحة للقراءة فقط تعرض هذا العرض التقديمي. الرابط نفسه يحمل البيانات - من دون خادم ولا رفع لأي شيء، وكل من معه الرابط يمكنه فتحها.',
    convertToQuote: 'تحويل إلى عرض سعر', quoteCreated: 'تم إنشاء عرض السعر', propCreated: 'تم حفظ العرض التقديمي',
    retainer: 'اتفاق شهري', retainerHours: 'ساعات الاتفاق الشهري', retainerFee: 'قيمة الاتفاق الشهري',
    retainerLeft: 'متبقية هذا الشهر', retainerLow: 'اتفاقات شهرية شارفت على الانتهاء',
    bizIdentity: 'هوية النشاط', profile2Title: 'هوية نشاط ثانية', profile2Enable: 'تفعيل الهوية الثانية',
    profile2Note: 'أدر علامتين من تطبيق واحد: للهوية الثانية اسمها وشعارها وبيانات دفعها، وأسند إليها عملاءها. تظهر فواتيرهم وعروضهم التقديمية وعروض أسعارهم وصفحات العملاء بالهوية الثانية.',
    trends: 'المؤشرات', income6m: 'الدخل - آخر 6 أشهر', topClients: 'أفضل العملاء هذه السنة', openQuotes: 'عروض أسعار مفتوحة', pipelineNow: 'قيمة الفرص الحالية'
  });
  I.add('fr', {
    proposals: 'Propositions', newProposal: 'Nouvelle proposition', editProposal: 'Modifier la proposition', propTitle: 'Proposition',
    noProposals: 'Aucune proposition pour le moment.', propNeedClient: 'Ajoutez un client d\'abord',
    propIntro: 'Introduction', propScope: 'Périmètre', propTimeline: 'Calendrier', propTiers: 'Options tarifaires',
    tierName: 'Nom de l\'option', tierDesc: 'Ce qui est inclus', tierPrice: 'Prix', propFrom: 'à partir de',
    propLink: 'Lien de la proposition', propBad: 'Ce lien est invalide ou endommagé.',
    propLinkNote: 'Une page en lecture seule avec cette proposition. Le lien contient les données - sans serveur, rien n\'est téléversé. Toute personne ayant le lien peut l\'ouvrir.',
    convertToQuote: 'Convertir en devis', quoteCreated: 'Devis créé', propCreated: 'Proposition enregistrée',
    retainer: 'Forfait mensuel', retainerHours: 'Heures du forfait / mois', retainerFee: 'Montant du forfait / mois',
    retainerLeft: 'restantes ce mois-ci', retainerLow: 'Forfaits mensuels presque épuisés',
    bizIdentity: 'Identité commerciale', profile2Title: 'Seconde identité commerciale', profile2Enable: 'Activer la seconde identité',
    profile2Note: 'Gérez deux marques dans une seule application : la seconde a son nom, son logo et ses coordonnées de paiement, et vous lui assignez ses clients. Leurs factures, devis, propositions et pages portail affichent la seconde identité.',
    trends: 'Tendances', income6m: 'Revenus - 6 derniers mois', topClients: 'Meilleurs clients cette année', openQuotes: 'Devis ouverts', pipelineNow: 'Pipeline actuel'
  });
  I.add('es', {
    proposals: 'Propuestas', newProposal: 'Nueva propuesta', editProposal: 'Editar propuesta', propTitle: 'Propuesta',
    noProposals: 'Aún no hay propuestas.', propNeedClient: 'Añade primero un cliente',
    propIntro: 'Introducción', propScope: 'Alcance', propTimeline: 'Calendario', propTiers: 'Opciones de precio',
    tierName: 'Nombre de la opción', tierDesc: 'Qué incluye', tierPrice: 'Precio', propFrom: 'desde',
    propLink: 'Enlace de la propuesta', propBad: 'Este enlace no es válido o está dañado.',
    propLinkNote: 'Una página de solo lectura con esta propuesta. El enlace lleva los datos - sin servidor, nada se sube. Cualquiera con el enlace puede abrirla.',
    convertToQuote: 'Convertir en presupuesto', quoteCreated: 'Presupuesto creado', propCreated: 'Propuesta guardada',
    retainer: 'Retén mensual', retainerHours: 'Horas del retén / mes', retainerFee: 'Importe del retén / mes',
    retainerLeft: 'restantes este mes', retainerLow: 'Retenes casi agotados',
    bizIdentity: 'Identidad comercial', profile2Title: 'Segunda identidad comercial', profile2Enable: 'Activar la segunda identidad',
    profile2Note: 'Gestiona dos marcas desde una app: la segunda tiene su nombre, logo y datos de pago, y le asignas sus clientes. Sus facturas, presupuestos, propuestas y portales muestran la segunda identidad.',
    trends: 'Tendencias', income6m: 'Ingresos - últimos 6 meses', topClients: 'Mejores clientes de este año', openQuotes: 'Presupuestos abiertos', pipelineNow: 'Pipeline actual'
  });
  I.add('de', {
    proposals: 'Projektvorschläge', newProposal: 'Neuer Projektvorschlag', editProposal: 'Projektvorschlag bearbeiten', propTitle: 'Projektvorschlag',
    noProposals: 'Noch keine Projektvorschläge.', propNeedClient: 'Fügen Sie zuerst einen Kunden hinzu',
    propIntro: 'Einleitung', propScope: 'Leistungsumfang', propTimeline: 'Zeitplan', propTiers: 'Preisoptionen',
    tierName: 'Name der Option', tierDesc: 'Enthaltene Leistungen', tierPrice: 'Preis', propFrom: 'ab',
    propLink: 'Link zum Projektvorschlag', propBad: 'Dieser Link ist ungültig oder beschädigt.',
    propLinkNote: 'Eine schreibgeschützte Seite mit diesem Projektvorschlag. Der Link trägt die Daten selbst - kein Server, nichts wird hochgeladen. Jeder mit dem Link kann sie öffnen.',
    convertToQuote: 'In Angebot umwandeln', quoteCreated: 'Angebot erstellt', propCreated: 'Projektvorschlag gespeichert',
    retainer: 'Monatspauschale', retainerHours: 'Stunden der Pauschale / Monat', retainerFee: 'Betrag der Pauschale / Monat',
    retainerLeft: 'übrig diesen Monat', retainerLow: 'Monatspauschalen fast aufgebraucht',
    bizIdentity: 'Geschäftsidentität', profile2Title: 'Zweite Geschäftsidentität', profile2Enable: 'Zweite Identität aktivieren',
    profile2Note: 'Führen Sie zwei Marken in einer App: Die zweite hat eigenen Namen, Logo und Zahlungsdaten, und Sie weisen ihr Kunden zu. Deren Rechnungen, Angebote, Projektvorschläge und Portalseiten zeigen die zweite Identität.',
    trends: 'Trends', income6m: 'Einnahmen - letzte 6 Monate', topClients: 'Top-Kunden dieses Jahr', openQuotes: 'Offene Angebote', pipelineNow: 'Aktuelle Pipeline'
  });
  I.add('tr', {
    proposals: 'Proje önerileri', newProposal: 'Yeni proje önerisi', editProposal: 'Öneriyi düzenle', propTitle: 'Proje önerisi',
    noProposals: 'Henüz proje önerisi yok.', propNeedClient: 'Önce bir müşteri ekleyin',
    propIntro: 'Giriş', propScope: 'Kapsam', propTimeline: 'Zaman çizelgesi', propTiers: 'Fiyat seçenekleri',
    tierName: 'Seçenek adı', tierDesc: 'Neler dahil', tierPrice: 'Fiyat', propFrom: 'başlayan',
    propLink: 'Öneri bağlantısı', propBad: 'Bu bağlantı geçersiz veya bozuk.',
    propLinkNote: 'Bu öneriyi içeren salt okunur bir sayfa. Bağlantı verileri kendisi taşır - sunucu yok, hiçbir şey yüklenmez. Bağlantıya sahip olan herkes açabilir.',
    convertToQuote: 'Teklife dönüştür', quoteCreated: 'Teklif oluşturuldu', propCreated: 'Öneri kaydedildi',
    retainer: 'Aylık anlaşma', retainerHours: 'Aylık anlaşma saati', retainerFee: 'Aylık anlaşma ücreti',
    retainerLeft: 'bu ay kaldı', retainerLow: 'Aylık anlaşmalar bitmek üzere',
    bizIdentity: 'İşletme kimliği', profile2Title: 'İkinci işletme kimliği', profile2Enable: 'İkinci kimliği etkinleştir',
    profile2Note: 'Tek uygulamadan iki marka yönetin: ikincisinin kendi adı, logosu ve ödeme bilgileri olsun, müşterilerini ona atayın. Faturaları, teklifleri, önerileri ve portal sayfaları ikinci kimliği gösterir.',
    trends: 'Eğilimler', income6m: 'Gelir - son 6 ay', topClients: 'Bu yılın en iyi müşterileri', openQuotes: 'Açık teklifler', pipelineNow: 'Güncel satış hattı'
  });
  I.add('hi', {
    proposals: 'प्रस्ताव', newProposal: 'नया प्रस्ताव', editProposal: 'प्रस्ताव संपादित करें', propTitle: 'प्रस्ताव',
    noProposals: 'अभी कोई प्रस्ताव नहीं।', propNeedClient: 'पहले कोई ग्राहक जोड़ें',
    propIntro: 'भूमिका', propScope: 'कार्य-क्षेत्र', propTimeline: 'समय-सीमा', propTiers: 'मूल्य विकल्प',
    tierName: 'विकल्प का नाम', tierDesc: 'क्या शामिल है', tierPrice: 'कीमत', propFrom: 'से शुरू',
    propLink: 'प्रस्ताव लिंक', propBad: 'यह लिंक अमान्य या क्षतिग्रस्त है।',
    propLinkNote: 'इस प्रस्ताव वाला केवल-पठन पृष्ठ। लिंक में ही डेटा है - कोई सर्वर नहीं, कुछ अपलोड नहीं। जिसके पास लिंक है वह खोल सकता है।',
    convertToQuote: 'कोट में बदलें', quoteCreated: 'कोट बन गया', propCreated: 'प्रस्ताव सहेजा गया',
    retainer: 'मासिक रिटेनर', retainerHours: 'रिटेनर घंटे / माह', retainerFee: 'रिटेनर राशि / माह',
    retainerLeft: 'इस माह शेष', retainerLow: 'रिटेनर समाप्ति के करीब',
    bizIdentity: 'व्यावसायिक पहचान', profile2Title: 'दूसरी व्यावसायिक पहचान', profile2Enable: 'दूसरी पहचान सक्रिय करें',
    profile2Note: 'एक ऐप से दो ब्रांड चलाएँ: दूसरे का अपना नाम, लोगो और भुगतान विवरण हो, और ग्राहक उसे सौंपें। उनके इनवॉइस, कोट, प्रस्ताव और पोर्टल पेज दूसरी पहचान दिखाते हैं।',
    trends: 'रुझान', income6m: 'आय - पिछले 6 माह', topClients: 'इस वर्ष के शीर्ष ग्राहक', openQuotes: 'खुले कोट', pipelineNow: 'मौजूदा पाइपलाइन'
  });
  I.add('ur', {
    proposals: 'تجاویز', newProposal: 'نئی تجویز', editProposal: 'تجویز میں ترمیم', propTitle: 'تجویز',
    noProposals: 'ابھی کوئی تجویز نہیں۔', propNeedClient: 'پہلے کوئی کلائنٹ شامل کریں',
    propIntro: 'تمہید', propScope: 'دائرہ کار', propTimeline: 'وقتی شیڈول', propTiers: 'قیمت کے اختیارات',
    tierName: 'اختیار کا نام', tierDesc: 'کیا شامل ہے', tierPrice: 'قیمت', propFrom: 'سے شروع',
    propLink: 'تجویز کا لنک', propBad: 'یہ لنک غلط یا خراب ہے۔',
    propLinkNote: 'اس تجویز کا صرف پڑھنے کا صفحہ۔ لنک خود ڈیٹا رکھتا ہے - کوئی سرور نہیں، کچھ اپلوڈ نہیں۔ جس کے پاس لنک ہے وہ کھول سکتا ہے۔',
    convertToQuote: 'کوٹ میں بدلیں', quoteCreated: 'کوٹ بن گئی', propCreated: 'تجویز محفوظ ہو گئی',
    retainer: 'ماہانہ ریٹینر', retainerHours: 'ریٹینر گھنٹے / ماہ', retainerFee: 'ریٹینر رقم / ماہ',
    retainerLeft: 'اس ماہ باقی', retainerLow: 'ریٹینر ختم ہونے کو',
    bizIdentity: 'کاروباری شناخت', profile2Title: 'دوسری کاروباری شناخت', profile2Enable: 'دوسری شناخت فعال کریں',
    profile2Note: 'ایک ایپ سے دو برانڈ چلائیں: دوسری کا اپنا نام، لوگو اور ادائیگی کی تفصیل ہو، اور کلائنٹس اسے دیں۔ ان کے انوائس، کوٹ، تجاویز اور پورٹل صفحات دوسری شناخت دکھاتے ہیں۔',
    trends: 'رجحانات', income6m: 'آمدنی - پچھلے 6 ماہ', topClients: 'اس سال کے بہترین کلائنٹس', openQuotes: 'کھلے کوٹس', pipelineNow: 'موجودہ پائپ لائن'
  });
  I.add('pt', {
    proposals: 'Propostas', newProposal: 'Nova proposta', editProposal: 'Editar proposta', propTitle: 'Proposta',
    noProposals: 'Nenhuma proposta ainda.', propNeedClient: 'Adicione um cliente primeiro',
    propIntro: 'Introdução', propScope: 'Escopo', propTimeline: 'Cronograma', propTiers: 'Opções de preço',
    tierName: 'Nome da opção', tierDesc: 'O que inclui', tierPrice: 'Preço', propFrom: 'a partir de',
    propLink: 'Link da proposta', propBad: 'Este link é inválido ou está danificado.',
    propLinkNote: 'Uma página somente leitura com esta proposta. O link carrega os dados - sem servidor, nada é enviado. Qualquer pessoa com o link pode abri-la.',
    convertToQuote: 'Converter em orçamento', quoteCreated: 'Orçamento criado', propCreated: 'Proposta salva',
    retainer: 'Contrato mensal', retainerHours: 'Horas do contrato / mês', retainerFee: 'Valor do contrato / mês',
    retainerLeft: 'restantes este mês', retainerLow: 'Contratos mensais quase esgotados',
    bizIdentity: 'Identidade comercial', profile2Title: 'Segunda identidade comercial', profile2Enable: 'Ativar segunda identidade',
    profile2Note: 'Gerencie duas marcas em um só app: a segunda tem nome, logo e dados de pagamento próprios, e você atribui clientes a ela. Faturas, orçamentos, propostas e portais desses clientes mostram a segunda identidade.',
    trends: 'Tendências', income6m: 'Receita - últimos 6 meses', topClients: 'Melhores clientes deste ano', openQuotes: 'Orçamentos abertos', pipelineNow: 'Pipeline atual'
  });
  I.add('it', {
    proposals: 'Proposte', newProposal: 'Nuova proposta', editProposal: 'Modifica proposta', propTitle: 'Proposta',
    noProposals: 'Nessuna proposta per ora.', propNeedClient: 'Aggiungi prima un cliente',
    propIntro: 'Introduzione', propScope: 'Ambito', propTimeline: 'Tempistiche', propTiers: 'Opzioni di prezzo',
    tierName: 'Nome opzione', tierDesc: 'Cosa include', tierPrice: 'Prezzo', propFrom: 'da',
    propLink: 'Link della proposta', propBad: 'Questo link non è valido o è danneggiato.',
    propLinkNote: 'Una pagina in sola lettura con questa proposta. Il link contiene i dati - nessun server, niente viene caricato. Chiunque abbia il link può aprirla.',
    convertToQuote: 'Converti in preventivo', quoteCreated: 'Preventivo creato', propCreated: 'Proposta salvata',
    retainer: 'Canone mensile', retainerHours: 'Ore del canone / mese', retainerFee: 'Importo del canone / mese',
    retainerLeft: 'rimanenti questo mese', retainerLow: 'Canoni quasi esauriti',
    bizIdentity: 'Identità aziendale', profile2Title: 'Seconda identità aziendale', profile2Enable: 'Attiva la seconda identità',
    profile2Note: 'Gestisci due marchi da una sola app: la seconda ha nome, logo e dati di pagamento propri, e le assegni i suoi clienti. Fatture, preventivi, proposte e portali mostrano la seconda identità.',
    trends: 'Tendenze', income6m: 'Entrate - ultimi 6 mesi', topClients: 'Migliori clienti di quest\'anno', openQuotes: 'Preventivi aperti', pipelineNow: 'Pipeline attuale'
  });
  I.add('ru', {
    proposals: 'Предложения', newProposal: 'Новое предложение', editProposal: 'Изменить предложение', propTitle: 'Предложение',
    noProposals: 'Предложений пока нет.', propNeedClient: 'Сначала добавьте клиента',
    propIntro: 'Вступление', propScope: 'Объём работ', propTimeline: 'Сроки', propTiers: 'Варианты цены',
    tierName: 'Название варианта', tierDesc: 'Что входит', tierPrice: 'Цена', propFrom: 'от',
    propLink: 'Ссылка на предложение', propBad: 'Ссылка недействительна или повреждена.',
    propLinkNote: 'Страница только для чтения с этим предложением. Ссылка сама несёт данные - без сервера, ничего не загружается. Любой, у кого есть ссылка, может её открыть.',
    convertToQuote: 'Превратить в расчёт', quoteCreated: 'Расчёт создан', propCreated: 'Предложение сохранено',
    retainer: 'Месячный ретейнер', retainerHours: 'Часов ретейнера / месяц', retainerFee: 'Сумма ретейнера / месяц',
    retainerLeft: 'осталось в этом месяце', retainerLow: 'Ретейнеры на исходе',
    bizIdentity: 'Деловой профиль', profile2Title: 'Второй деловой профиль', profile2Enable: 'Включить второй профиль',
    profile2Note: 'Ведите два бренда в одном приложении: у второго своё имя, логотип и платёжные данные, а клиенты привязываются к нему. Их счета, расчёты, предложения и порталы показывают второй профиль.',
    trends: 'Тенденции', income6m: 'Доход - последние 6 месяцев', topClients: 'Лучшие клиенты года', openQuotes: 'Открытые расчёты', pipelineNow: 'Текущая воронка'
  });
  I.add('zh', {
    proposals: '提案', newProposal: '新建提案', editProposal: '编辑提案', propTitle: '提案',
    noProposals: '还没有提案。', propNeedClient: '请先添加客户',
    propIntro: '引言', propScope: '工作范围', propTimeline: '时间安排', propTiers: '价格方案',
    tierName: '方案名称', tierDesc: '包含内容', tierPrice: '价格', propFrom: '起价',
    propLink: '提案链接', propBad: '此链接无效或已损坏。',
    propLinkNote: '包含此提案的只读页面。链接本身携带数据,无需服务器,不上传任何内容。任何持有链接的人都可以打开。',
    convertToQuote: '转为报价单', quoteCreated: '报价单已创建', propCreated: '提案已保存',
    retainer: '月度预聘', retainerHours: '预聘小时数 / 月', retainerFee: '预聘金额 / 月',
    retainerLeft: '本月剩余', retainerLow: '预聘即将用完',
    bizIdentity: '业务身份', profile2Title: '第二业务身份', profile2Enable: '启用第二身份',
    profile2Note: '在一个应用中运营两个品牌:第二个身份拥有独立的名称、标志和收款信息,并将客户分配给它。他们的发票、报价、提案和客户门户都显示第二身份。',
    trends: '趋势', income6m: '收入 - 最近6个月', topClients: '今年最佳客户', openQuotes: '待处理报价', pipelineNow: '当前商机'
  });

  /* ---------- Proposals ---------- */
  function st() { return S.state; }
  function L() { var l = st().settings.lang; return DT.LOCALES[l] ? l : 'ar'; }
  function propStatusChip(p) { return '<span class="chip st-' + esc(p.status || 'draft') + '">' + esc(t(p.status || 'draft')) + '</span>'; }
  function propRange(p) {
    var tt = C.proposalTotals(p);
    if (!tt.min) return '';
    return tt.min === tt.max ? U.money(tt.min, p.currency) : t('propFrom') + ' ' + U.money(tt.min, p.currency);
  }
  function newProp() {
    var s = st();
    return { id: '', type: 'proposal', number: C.nextNumber(s.proposals, 'proposal', 'PR', new Date().getFullYear()),
      clientId: s.clients.length ? s.clients[0].id : '', title: '', lang: s.settings.docLang || L(), currency: s.settings.baseCurrency,
      issueDate: C.todayISO(), validUntil: C.addDays(C.todayISO(), 30), intro: '', scope: '', timeline: '',
      tiers: [{ name: '', desc: '', price: 0 }], notes: '', status: 'draft' };
  }
  function propForm(p) {
    var s = st(), tiers = p.tiers || [];
    var tierFlds = '';
    for (var i = 0; i < 3; i++) {
      var tr = tiers[i] || { name: '', desc: '', price: '' };
      tierFlds += '<div class="three">' + U.f(t('tierName'), U.inp('tier_name_' + i, tr.name)) + U.f(t('tierPrice'), U.inp('tier_price_' + i, tr.price || '', 'number', 'min="0" step="any" inputmode="decimal"')) + U.f(t('tierDesc'), U.inp('tier_desc_' + i, tr.desc)) + '</div>';
    }
    return U.f(t('title'), U.inp('title', p.title)) +
      U.f(t('client'), U.sel('clientId', s.clients.map(function (c) { return [c.id, c.name]; }), p.clientId)) +
      '<div class="two">' + U.f(t('issueDate'), U.inp('issueDate', p.issueDate, 'date')) + U.f(t('validUntil'), U.inp('validUntil', p.validUntil, 'date')) + '</div>' +
      '<div class="two">' + U.f(t('currency'), U.sel('currency', U.curOpts(), p.currency)) + U.f(t('docLanguage'), U.sel('lang', DT.LANGS.map(function (l) { return [l[0], l[1]]; }), p.lang)) + '</div>' +
      U.f(t('propIntro'), '<textarea name="intro" rows="3">' + esc(p.intro || '') + '</textarea>') +
      U.f(t('propScope') + ' (' + t('onePerLine') + ')', '<textarea name="scope" rows="4">' + esc(p.scope || '') + '</textarea>') +
      U.f(t('propTimeline') + ' (' + t('onePerLine') + ')', '<textarea name="timeline" rows="3">' + esc(p.timeline || '') + '</textarea>') +
      '<div class="card-h"><h3>' + t('propTiers') + '</h3></div>' + tierFlds +
      U.f(t('terms'), '<textarea name="notes" rows="2">' + esc(p.notes || '') + '</textarea>');
  }
  function saveProp(existing) {
    return function (d) {
      if (!String(d.title).trim()) return t('titleRequired');
      var tiers = [];
      for (var i = 0; i < 3; i++) {
        var nm = String(d['tier_name_' + i] || '').trim(), pr = Number(d['tier_price_' + i]) || 0, ds = String(d['tier_desc_' + i] || '').trim();
        if (nm || pr) tiers.push({ name: nm, desc: ds, price: pr });
      }
      if (!tiers.length) tiers = [{ name: '', desc: '', price: 0 }];
      var p = S.upsert('proposals', Object.assign({}, existing || newProp(), {
        title: String(d.title).trim(), clientId: d.clientId, issueDate: d.issueDate, validUntil: d.validUntil,
        currency: d.currency, lang: d.lang, intro: d.intro, scope: d.scope, timeline: d.timeline, tiers: tiers, notes: d.notes
      }));
      U.render(); U.toast(t('propCreated'));
      location.hash = '#/proposal/' + p.id;
    };
  }
  views.proposals = function () {
    var s = st();
    var h = '<div class="page-h"><h1>' + t('proposals') + '</h1><button class="btn primary" data-act="v8-new-prop">' + U.icon('plus') + t('newProposal') + '</button></div>';
    if (!s.proposals.length) h += U.emptyBox(t('noProposals'));
    else h += '<div class="cards">' + s.proposals.slice().sort(function (a, b) { return a.issueDate < b.issueDate ? 1 : -1; }).map(function (p) {
      return '<a class="card click" href="#/proposal/' + p.id + '"><div class="card-h"><h3>' + esc(p.title) + '</h3>' + propStatusChip(p) + '</div>' +
        '<p class="muted">' + esc(U.clientName(p.clientId)) + ' · ' + esc(p.number) + '</p>' +
        '<div class="kv"><span>' + t('propTiers') + '</span><b>' + esc(propRange(p)) + '</b></div></a>';
    }).join('') + '</div>';
    return U.shell('proposals', h);
  };
  views.proposal = function () {
    var id = location.hash.split('/')[2] || '';
    var p = S.find('proposals', id);
    if (!p) return U.shell('proposals', U.emptyBox(t('noProposals')));
    var c = S.find('clients', p.clientId) || {};
    var h = '<div class="page-h"><h1>' + esc(p.title) + '</h1>' + propStatusChip(p) + '</div>';
    h += '<p class="muted">' + esc(p.number) + ' · ' + esc(c.name || '') + ' · ' + U.fmtDate(p.issueDate) + (p.validUntil ? ' → ' + U.fmtDate(p.validUntil) : '') + '</p>';
    h += '<div class="row wrap">' +
      '<button class="btn ghost" data-act="v8-edit-prop" data-id="' + p.id + '">' + t('edit') + '</button>' +
      '<a class="btn ghost" href="#/print/proposal/' + p.id + '">' + t('print') + ' / PDF</a>' +
      '<button class="btn ghost" data-act="v8-share-prop" data-id="' + p.id + '">' + t('propLink') + '</button>' +
      (p.status === 'draft' ? '<button class="btn ghost" data-act="v8-prop-status" data-id="' + p.id + '" data-v="sent">' + t('markSent') + '</button>' : '') +
      (p.status === 'sent' ? '<button class="btn ghost" data-act="v8-prop-status" data-id="' + p.id + '" data-v="accepted">' + t('accepted') + '</button><button class="btn ghost" data-act="v8-prop-status" data-id="' + p.id + '" data-v="rejected">' + t('rejected') + '</button>' : '') +
      '<button class="btn primary" data-act="v8-prop-quote" data-id="' + p.id + '">' + t('convertToQuote') + '</button>' +
      '<button class="btn danger" data-act="v8-del-prop" data-id="' + p.id + '">' + t('delete') + '</button></div>';
    if (p.intro) h += '<div class="card"><p>' + esc(p.intro).replace(/\n/g, '<br>') + '</p></div>';
    if (p.scope) h += '<div class="card"><div class="card-h"><h3>' + t('propScope') + '</h3></div><ul class="list">' + p.scope.split('\n').filter(Boolean).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    if (p.timeline) h += '<div class="card"><div class="card-h"><h3>' + t('propTimeline') + '</h3></div><ul class="list">' + p.timeline.split('\n').filter(Boolean).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('propTiers') + '</h3></div><ul class="list">' + (p.tiers || []).map(function (x) {
      return '<li><span class="grow"><b>' + esc(x.name || t('propTitle')) + '</b>' + (x.desc ? '<small>' + esc(x.desc) + '</small>' : '') + '</span><b>' + U.money(x.price, p.currency) + '</b></li>';
    }).join('') + '</ul></div>';
    return U.shell('proposals', h);
  };
  acts['v8-new-prop'] = function () {
    if (!st().clients.length) { U.toast(t('propNeedClient')); return; }
    U.modal(t('newProposal'), propForm(newProp()), saveProp(null));
  };
  acts['v8-edit-prop'] = function (el) {
    var p = S.find('proposals', el.dataset.id); if (!p) return;
    U.modal(t('editProposal'), propForm(p), saveProp(p), { onDelete: function () { S.remove('proposals', p.id); location.hash = '#/proposals'; U.render(); } });
  };
  acts['v8-prop-status'] = function (el) {
    var p = S.find('proposals', el.dataset.id); if (!p) return;
    p.status = el.dataset.v; S.upsert('proposals', p); U.render();
  };
  acts['v8-del-prop'] = function (el) {
    if (!confirm(t('confirmDelete'))) return;
    S.remove('proposals', el.dataset.id); location.hash = '#/proposals'; U.render();
  };

  /* Proposal print: branded one-pager with cover head, scope, timeline and price options. */
  function propPaper(p, lang, prof, client) {
    var rtl = I.isRTL(lang), E = rtl ? U.bi : esc, M = function (a) { return esc(C.formatMoney(a, p.currency, lang)); };
    var list = function (txt) { return String(txt || '').split('\n').filter(function (x) { return x.trim(); }).map(function (x) { return '<li>' + E(x) + '</li>'; }).join(''); };
    var tiers = (p.tiers || []).map(function (x) {
      return '<div class="p-tier"><b>' + E(x.name || T('propTitle', lang)) + '</b><div class="p-tier-p">' + M(x.price) + '</div>' + (x.desc ? '<p>' + E(x.desc) + '</p>' : '') + '</div>';
    }).join('');
    var from = '<b>' + E(prof.businessName) + '</b>' + [prof.address, prof.email, prof.phone, prof.website].filter(Boolean).map(function (x) { return '<br>' + E(x); }).join('');
    return '<div class="paper tpl-modern" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '">' +
      '<div class="p-head"><div class="p-id">' + (prof.logo ? '<img class="p-logo" src="' + esc(prof.logo) + '" alt="">' : '') + '<div class="p-from">' + from + '</div></div>' +
      '<div class="p-title"><h1>' + E(p.title) + '</h1><div class="p-num">' + esc(p.number) + '</div></div></div>' +
      '<div class="p-meta"><div><small>' + T('billTo', lang) + '</small><div><b>' + E(client.name || '') + '</b>' + (client.company ? '<br>' + E(client.company) : '') + '</div></div>' +
      '<div class="p-dates"><div><small>' + T('issueDate', lang) + '</small> ' + esc(U.fmtDate(p.issueDate, lang)) + '</div>' + (p.validUntil ? '<div><small>' + T('validUntil', lang) + '</small> ' + esc(U.fmtDate(p.validUntil, lang)) + '</div>' : '') + '</div></div>' +
      (p.intro ? '<div class="p-note"><div>' + E(p.intro).replace(/\n/g, '<br>') + '</div></div>' : '') +
      (p.scope ? '<h3 style="margin:14px 0 6px">' + T('propScope', lang) + '</h3><ul class="p-list">' + list(p.scope) + '</ul>' : '') +
      (p.timeline ? '<h3 style="margin:14px 0 6px">' + T('propTimeline', lang) + '</h3><ul class="p-list">' + list(p.timeline) + '</ul>' : '') +
      '<h3 style="margin:14px 0 6px">' + T('propTiers', lang) + '</h3><div class="p-tiers">' + tiers + '</div>' +
      (p.notes ? '<div class="p-note"><small>' + T('terms', lang) + '</small><div>' + E(p.notes).replace(/\n/g, '<br>') + '</div></div>' : '') +
      '<div class="p-foot">' + esc(prof.businessName) + ' · Nilo Freelance</div></div>';
  }
  views.printproposal = function (id) {
    var p = S.find('proposals', id);
    if (!p) return '<p>—</p>';
    var lang = DT.LOCALES[p.lang] ? p.lang : 'en';
    var html = propPaper(p, lang, C.profileOf(st(), p.clientId), S.find('clients', p.clientId) || {});
    return U.printShell(html, '#/proposal/' + p.id);
  };

  /* Self-contained share link (#/pview/<payload>): the link carries the proposal, no server. */
  function propUrl(p) {
    var prof = C.profileOf(st(), p.clientId), c = S.find('clients', p.clientId) || {};
    var payload = { v: 1, app: 'Nilo Freelance', kind: 'proposal', title: p.title, number: p.number,
      issueDate: p.issueDate, validUntil: p.validUntil, currency: p.currency, intro: p.intro, scope: p.scope,
      timeline: p.timeline, tiers: p.tiers, notes: p.notes, business: prof.businessName, email: prof.email,
      phone: prof.phone, website: prof.website, client: { name: c.name || '', company: c.company || '' },
      gen: C.todayISO(), lang: p.lang || 'en' };
    return location.origin + location.pathname + '#/pview/' + C.portalEncode(payload);
  }
  function pviewPage(payload) {
    var data = C.portalDecode(payload);
    if (!data || data.kind !== 'proposal') return '<div class="paper" style="margin:40px auto;padding:30px"><p>' + esc(t('propBad')) + '</p></div>';
    var lang = DT.LOCALES[data.lang] ? data.lang : 'en';
    var html = propPaper(data, lang, { businessName: data.business, email: data.email, phone: data.phone, website: data.website, logo: '' }, data.client || {});
    return html.replace('Nilo Freelance</div>', 'Nilo Freelance · Nilowave</div>');
  }
  acts['v8-share-prop'] = function (el) {
    var p = S.find('proposals', el.dataset.id); if (!p) return;
    var link = propUrl(p);
    U.modal(t('propLink'), '<p class="muted">' + t('propLinkNote') + '</p><div class="row wrap"><input readonly value="' + esc(link) + '" onclick="this.select()" style="flex:1;min-width:0"><button type="button" class="btn ghost" data-act="v4-copy-portal" data-link="' + esc(link) + '">' + t('copyLink') + '</button></div>', function () {}, { submitLabel: t('close'), noFocus: true });
  };

  /* Convert a price option into a quote draft for the same client. */
  function propToQuote(p, pick) {
    var s = st();
    var doc = { id: '', type: 'quote', number: C.nextNumber(s.documents, 'quote', s.settings.quotePrefix, new Date().getFullYear()),
      clientId: p.clientId, projectId: '', currency: p.currency, issueDate: C.todayISO(), dueDate: p.validUntil || C.addDays(C.todayISO(), s.settings.defaultDueDays),
      items: [{ desc: p.title + (pick.name ? ' - ' + pick.name : ''), qty: 1, price: pick.price }],
      discount: 0, discountType: 'fixed', taxRate: 0, taxName: '', withholdingRate: 0, payments: [], schedule: [],
      status: 'draft', lang: p.lang, notes: p.notes || s.settings.defaultNotes || '' };
    var saved = S.upsert('documents', doc);
    U.toast(t('quoteCreated'));
    location.hash = '#/doc/' + saved.id;
  }
  acts['v8-prop-quote'] = function (el) {
    var p = S.find('proposals', el.dataset.id); if (!p) return;
    var tiers = (p.tiers || []).filter(function (x) { return Number(x.price) > 0; });
    if (tiers.length <= 1) { propToQuote(p, tiers[0] || { name: '', price: 0 }); return; }
    U.modal(t('convertToQuote'), U.f(t('propTiers'), U.sel('tier', tiers.map(function (x, i) { return [String(i), (x.name || t('propTitle')) + ' - ' + U.money(x.price, p.currency)]; }), '0')),
      function (d) { propToQuote(p, tiers[Math.min(parseInt(d.tier, 10) || 0, tiers.length - 1)]); });
  };

  /* Router hook: #/pview/ renders read-only, without the app shell or local data. */
  var origRender8 = U.render;
  U.render = function () {
    if (location.hash.indexOf('#/pview/') === 0) {
      document.body.classList.add('is-print');
      document.getElementById('app').innerHTML = '<div class="print-stage">' + pviewPage(location.hash.slice('#/pview/'.length)) + '</div>';
      document.title = 'Nilo Freelance - ' + t('propTitle');
      return;
    }
    origRender8();
  };
  window.addEventListener('hashchange', function () {
    if (location.hash.indexOf('#/pview/') === 0) U.render();
  });

  /* ---------- Retainers: dashboard card + low-hours notification ---------- */
  U.dashHooks.push(function () {
    var s = st(), rows = [];
    s.clients.forEach(function (c) {
      var r = C.retainerStatus(s, c.id);
      if (!r) return;
      rows.push('<div style="margin-bottom:10px"><div class="kv"><span><a href="#/client/' + c.id + '">' + esc(c.name) + '</a></span><b>' + U.nd(C.formatHours(r.remaining)) + ' / ' + U.nd(C.formatHours(r.hours)) + ' ' + t('hrs') + ' ' + t('retainerLeft') + '</b></div><div class="bar"><i style="width:' + r.pct + '%' + (r.low ? ';background:var(--red,#d66)' : '') + '"></i></div></div>');
    });
    if (!rows.length) return '';
    return '<div class="card"><div class="card-h"><h3>' + t('retainer') + '</h3></div>' + rows.join('') + '</div>';
  });
  function retainerNotify() {
    var s = st(), set = s.settings;
    if (!set.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    var low = [];
    s.clients.forEach(function (c) { var r = C.retainerStatus(s, c.id); if (r && r.low) low.push(c.name); });
    if (low.length) try { new Notification('Nilo Freelance', { body: t('retainerLow') + ': ' + low.join(', ') }); } catch (e) {}
  }
  setInterval(retainerNotify, 3600000);
  setTimeout(retainerNotify, 12000);

  /* ---------- Trends: 6-month income, top clients, live pipeline ---------- */
  U.dashHooks.push(function () {
    var s = st(), base = s.settings.baseCurrency;
    if (!s.transactions.length && !s.documents.length && !s.leads.length) return '';
    var now = new Date(), bars = '', max = 0, rows = [];
    for (var i = 5; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      var r = C.monthlyReport(s, key);
      max = Math.max(max, r.incomeBase);
      rows.push({ key: key, label: U.monthName(key), val: r.incomeBase });
    }
    bars = rows.map(function (r) {
      var pct = max > 0 ? Math.round(r.val / max * 100) : 0;
      return '<div class="rb"><div class="rb-l"><span>' + esc(r.label) + '</span><b>' + U.money(r.val, base) + '</b></div><div class="bar"><i style="width:' + pct + '%"></i></div></div>';
    }).join('');
    var y0 = now.getFullYear() + '-01-01', y1 = now.getFullYear() + '-12-31';
    var top = C.clientProfit(s, y0, y1).sort(function (a, b) { return b.income - a.income; }).filter(function (x) { return x.income > 0; }).slice(0, 3);
    var topHtml = top.length ? '<ul class="list">' + top.map(function (x) { return '<li><span class="grow">' + esc(U.clientName(x.id)) + '</span><b>' + U.money(x.income, base) + '</b></li>'; }).join('') + '</ul>' : '<p class="muted">—</p>';
    var openQ = s.documents.filter(function (d) { return d.type === 'quote' && C.effectiveStatus(d) === 'sent'; });
    var openQSum = {}, openLeads = 0, leadSum = 0;
    openQ.forEach(function (d) { var tt = C.docTotals(d); openQSum[d.currency] = C.round2((openQSum[d.currency] || 0) + tt.total); });
    s.leads.forEach(function (l) { if (l.stage !== 'won' && l.stage !== 'lost') { openLeads++; leadSum += Number(l.dealValue) || 0; } });
    var pipeTxt = Object.keys(openQSum).map(function (c) { return U.money(openQSum[c], c); }).join(' + ');
    return '<div class="card"><div class="card-h"><h3>' + t('trends') + '</h3></div>' +
      '<p class="muted" style="margin:0 0 8px">' + t('income6m') + '</p>' + bars +
      '<div class="grid2"><div><div class="card-h"><h3 style="font-size:15px">' + t('topClients') + '</h3></div>' + topHtml + '</div>' +
      '<div><div class="card-h"><h3 style="font-size:15px">' + t('pipelineNow') + '</h3></div>' +
      '<div class="kv"><span>' + t('openQuotes') + '</span><b>' + U.nd(openQ.length) + (pipeTxt ? ' · ' + pipeTxt : '') + '</b></div>' +
      (openLeads ? '<div class="kv"><span>' + t('leads') + '</span><b>' + U.nd(openLeads) + (leadSum ? ' · ' + U.money(leadSum, base) : '') + '</b></div>' : '') + '</div></div></div>';
  });

  /* ---------- Second business profile: settings card ---------- */
  function profile2Card() {
    var p2 = st().settings.profile2 || {};
    return '<div class="card form" id="profile2-card"><div class="card-h"><h3>' + t('profile2Title') + '</h3></div>' +
      '<p class="muted">' + t('profile2Note') + '</p>' +
      '<form id="profile2-form">' +
      '<label class="fld check"><input type="checkbox" name="p2_enabled"' + (p2.enabled ? ' checked' : '') + '><span>' + t('profile2Enable') + '</span></label>' +
      U.f(t('businessName'), U.inp('p2_businessName', p2.businessName)) +
      '<div class="two">' + U.f(t('email'), U.inp('p2_email', p2.email, 'email')) + U.f(t('phone'), U.inp('p2_phone', p2.phone, 'tel')) + '</div>' +
      '<div class="two">' + U.f(t('website'), U.inp('p2_website', p2.website)) + U.f(t('taxId'), U.inp('p2_taxId', p2.taxId)) + '</div>' +
      U.f(t('address'), U.inp('p2_address', p2.address)) +
      '<div class="fld"><span>' + t('logo') + '</span><div class="row">' + (p2.logo ? '<img class="logo-prev" src="' + esc(p2.logo) + '" alt="">' : '') + '<label class="btn ghost small">' + t('chooseLogo') + '<input type="file" id="logo2-file" accept="image/*" hidden></label></div></div>' +
      U.f(t('paymentDetails') + ' (' + t('freeText') + ')', '<textarea name="p2_paymentDetails" rows="2">' + esc(p2.paymentDetails || '') + '</textarea>') +
      '<div class="row"><button class="btn primary" type="submit">' + t('save') + '</button></div></form></div>';
  }
  var origSettings = views.settings;
  views.settings = function () {
    var html = origSettings();
    var marker = '<div class="card"><div class="card-h"><h3>' + t('data') + '</h3></div>';
    return html.replace(marker, profile2Card() + marker);
  };
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'profile2-form') {
      e.preventDefault();
      var s = st().settings, p2 = s.profile2 || {}, els = e.target.elements;
      p2.enabled = !!els.p2_enabled.checked; p2.businessName = els.p2_businessName.value.trim(); p2.email = els.p2_email.value.trim();
      p2.phone = els.p2_phone.value.trim(); p2.website = els.p2_website.value.trim(); p2.taxId = els.p2_taxId.value.trim();
      p2.address = els.p2_address.value.trim(); p2.paymentDetails = els.p2_paymentDetails.value;
      s.profile2 = p2; S.save(); U.render(); U.toast(t('saved'));
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'logo2-file' && e.target.files[0]) {
      var _bad = U.checkFile(e.target.files[0], 'image');
      if (_bad) { U.toast(t(_bad === 'big' ? 'fileTooBig' : 'fileType')); return; }
      var img = new Image(), url = URL.createObjectURL(e.target.files[0]);
      img.onload = function () {
        var max = 400, r = Math.min(1, max / Math.max(img.width, img.height));
        var cv = document.createElement('canvas'); cv.width = Math.round(img.width * r); cv.height = Math.round(img.height * r);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        st().settings.profile2.logo = cv.toDataURL('image/png'); URL.revokeObjectURL(url); S.save(); U.render();
      };
      img.src = url;
    }
  });

  /* ---------- Quick actions (manifest shortcuts / ?go=) ---------- */
  var origStart = U.start;
  U.start = function () {
    var q = /[?&]go=(\w+)/.exec(location.search);
    origStart();
    /* A proposal link opened as the first page load: the boot render bypasses the hash hook, so re-render once the store is up. */
    var iv8 = setInterval(function () {
      if (NiloStore.state && NiloStore.state.version) {
        clearInterval(iv8);
        if (location.hash.indexOf('#/pview/') === 0) U.render();
      }
    }, 100);
    setTimeout(function () { clearInterval(iv8); }, 10000);
    if (!q) return;
    setTimeout(function () {
      var go = q[1];
      if (go === 'timer') location.hash = '#/time';
      else if (go === 'expense') { location.hash = '#/money'; setTimeout(function () { var b = document.querySelector('[data-act="new-tx"][data-kind="expense"]'); if (b) b.click(); }, 150); }
      else if (go === 'invoice') location.hash = '#/doc/new-invoice';
    }, 350);
  };

  /* Proposal print styles (paper reuses the doc template classes). */
  var css8 = '.p-tiers{display:grid;gap:8px;margin:8px 0}.p-tier{border:1px solid #e6e1d3;border-radius:10px;padding:10px 14px;break-inside:avoid}.p-tier-p{font-size:17px;font-weight:700;color:#8a6d2f;margin:2px 0}.p-list{margin:4px 0 4px 18px;padding:0}.p-list li{margin:3px 0}';
  var stEl = document.createElement('style'); stEl.textContent = css8; document.head.appendChild(stEl);
})();
