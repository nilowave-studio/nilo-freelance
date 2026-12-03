/* Nilo Freelance v5: app-wide navigation bar (top bar with search + menu, organized drawer,
   grouped desktop sidebar) and global offline search across pages and every record. */
(function () {
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc, bi = U.bi;

  /* ---------- v5 strings (all 8 languages) ---------- */
  I.add('en', {
    menu: 'Menu', searchAll: 'Search clients, invoices, tasks...',
    searchHint: 'Type to search everything: pages, clients, invoices, tasks and money. Nothing leaves your device.',
    noMatches: 'No matches.', pages: 'Pages', grpWork: 'Work', grpMoney: 'Money'
  });
  I.add('ar', {
    menu: 'القائمة', searchAll: 'ابحث: عميل، فاتورة، مهمة...',
    searchHint: 'اكتب للبحث في كل شيء: الصفحات والعملاء والفواتير والمهام والمال. كل شيء يبقى على جهازك.',
    noMatches: 'لا توجد نتائج مطابقة.', pages: 'الصفحات', grpWork: 'العمل', grpMoney: 'المال'
  });
  I.add('fr', {
    menu: 'Menu', searchAll: 'Rechercher clients, factures, tâches...',
    searchHint: 'Tapez pour tout rechercher : pages, clients, factures, tâches et argent. Rien ne quitte votre appareil.',
    noMatches: 'Aucun résultat.', pages: 'Pages', grpWork: 'Travail', grpMoney: 'Argent'
  });
  I.add('es', {
    menu: 'Menú', searchAll: 'Buscar clientes, facturas, tareas...',
    searchHint: 'Escribe para buscarlo todo: páginas, clientes, facturas, tareas y dinero. Nada sale de tu dispositivo.',
    noMatches: 'Sin resultados.', pages: 'Páginas', grpWork: 'Trabajo', grpMoney: 'Dinero'
  });
  I.add('de', {
    menu: 'Menü', searchAll: 'Kunden, Rechnungen, Aufgaben suchen...',
    searchHint: 'Tippen, um alles zu durchsuchen: Seiten, Kunden, Rechnungen, Aufgaben und Geld. Nichts verlässt Ihr Gerät.',
    noMatches: 'Keine Treffer.', pages: 'Seiten', grpWork: 'Arbeit', grpMoney: 'Geld'
  });
  I.add('tr', {
    menu: 'Menü', searchAll: 'Müşteri, fatura, görev ara...',
    searchHint: 'Her şeyde aramak için yazın: sayfalar, müşteriler, faturalar, görevler ve para. Hiçbir şey cihazınızdan çıkmaz.',
    noMatches: 'Sonuç yok.', pages: 'Sayfalar', grpWork: 'İş', grpMoney: 'Para'
  });
  I.add('hi', {
    menu: 'मेनू', searchAll: 'ग्राहक, चालान, कार्य खोजें...',
    searchHint: 'कुछ भी खोजने के लिए टाइप करें: पेज, ग्राहक, चालान, कार्य और पैसा। कुछ भी आपका डिवाइस नहीं छोड़ता।',
    noMatches: 'कोई परिणाम नहीं.', pages: 'पेज', grpWork: 'काम', grpMoney: 'पैसा'
  });
  I.add('ur', {
    menu: 'مینو', searchAll: 'کلائنٹ، انوائس، ٹاسک تلاش کریں...',
    searchHint: 'کچھ بھی تلاش کرنے کے لیے لکھیں: صفحات، کلائنٹس، انوائسیں، ٹاسک اور رقم۔ کچھ بھی آپ کا آلہ نہیں چھوڑتا۔',
    noMatches: 'کوئی نتیجہ نہیں.', pages: 'صفحات', grpWork: 'کام', grpMoney: 'رقم'
  });


  /* ---------- About / Founder strings (site wording, all 8 languages) ---------- */
  I.add('en', {
    theStudio: 'The Studio', theFounder: 'The Founder', contact: 'Contact',
    studioQuote: '"Distinctive enough that people choose us - honest enough that they come back."',
    studioAbout: "Nilowave started with one question: why do the most useful tools look the worst? We make digital products we'd want to buy - tested before they're sold, described honestly, and priced to be an easy yes. New products every month. From the land of the Nile to the world.",
    founderBio: "I am the founder of Nilowave, an independent digital studio that develops practical tools and structured courses for freelancers. My approach rests on clear project briefs, a single organised record of each client's context, and systematic verification of every deliverable before release. My courses present that workflow as it unfolds in real working sessions, including the instances in which the output requires correction. All Nilowave materials aim to be rigorous and candid about both the capabilities and the limitations of the tools they teach.",
    followNilowave: 'Nilowave on social media',
    advisorName: 'Mohamed Rafaat', advisorRole: 'Legal & Financial Advisor and Tester',
    advisorDesc: "Advises on and tests the legal and financial content of Nilowave's calculators and tools."
  });
  I.add('ar', {
    theStudio: 'الستوديو', theFounder: 'المؤسس', contact: 'تواصل',
    studioQuote: '"مميزون بما يكفي ليختارنا الناس، وصادقون بما يكفي ليعودوا."',
    studioAbout: 'بدأت Nilowave بسؤال واحد: لماذا تبدو أكثر الأدوات فائدة بأسوأ شكل؟ نصنع منتجات رقمية نود أن نشتريها بأنفسنا - مُختبَرة قبل بيعها، وموصوفة بصدق، ومُسعَّرة لتكون موافقة سهلة. منتجات جديدة كل شهر. من أرض النيل إلى العالم.',
    founderBio: 'أنا مؤسس Nilowave، ستوديو رقمي مستقل يطوّر أدوات عملية ودورات منظمة للمستقلين. يقوم أسلوبي على وصف واضح لكل مشروع، وسجل واحد منظم لسياق كل عميل، ومراجعة منهجية لكل عمل قبل إطلاقه. وتعرض دوراتي هذا الأسلوب كما يجري في جلسات عمل حقيقية، بما في ذلك الحالات التي يحتاج فيها الناتج إلى تصحيح. وتهدف كل مواد Nilowave إلى أن تكون دقيقة وصريحة حول قدرات الأدوات التي تعلّمها وحدودها معاً.',
    followNilowave: 'Nilowave على وسائل التواصل',
    advisorName: 'محمد رأفت', advisorRole: 'مستشار قانوني ومالي ومُختبِر',
    advisorDesc: 'يقدّم المشورة ويختبر المحتوى القانوني والمالي لحاسبات وأدوات Nilowave.'
  });
  I.add('fr', {
    followNilowave: 'Nilowave sur les réseaux', theStudio: 'Le studio', theFounder: 'Le fondateur', contact: 'Contact',
    studioQuote: '"Assez distinctifs pour que les gens nous choisissent, assez honnêtes pour qu\'ils reviennent."',
    studioAbout: "Nilowave est né d'une question : pourquoi les outils les plus utiles sont-ils les plus laids ? Nous créons des produits numériques que nous voudrions acheter - testés avant d'être vendus, décrits honnêtement et proposés à un prix facile à accepter. Nouveaux produits chaque mois. De la terre du Nil au monde.",
    founderBio: "Je suis le fondateur de Nilowave, un studio numérique indépendant qui développe des outils pratiques et des cours structurés pour les freelances. Ma méthode repose sur des briefs de projet clairs, un registre unique et organisé du contexte de chaque client, et une vérification systématique de chaque livrable avant sa publication. Mes cours présentent ce flux de travail tel qu'il se déroule dans de vraies sessions de travail, y compris lorsque le résultat doit être corrigé. Tous les contenus Nilowave visent à être rigoureux et sincères sur les capacités comme sur les limites des outils qu'ils enseignent.",
    advisorName: 'Mohamed Rafaat', advisorRole: 'Conseiller juridique et financier, et testeur',
    advisorDesc: 'Il conseille et teste le contenu juridique et financier des calculateurs et outils Nilowave.'
  });
  I.add('es', {
    followNilowave: 'Nilowave en redes sociales', theStudio: 'El estudio', theFounder: 'El fundador', contact: 'Contacto',
    studioQuote: '"Lo bastante distintos para que la gente nos elija, lo bastante honestos para que vuelva."',
    studioAbout: 'Nilowave empezó con una pregunta: ¿por qué las herramientas más útiles son las que peor se ven? Hacemos productos digitales que querríamos comprar - probados antes de venderse, descritos con honestidad y a un precio fácil de aceptar. Productos nuevos cada mes. De la tierra del Nilo al mundo.',
    founderBio: 'Soy el fundador de Nilowave, un estudio digital independiente que desarrolla herramientas prácticas y cursos estructurados para freelancers. Mi método se basa en briefs claros, un registro único y ordenado del contexto de cada cliente y una verificación sistemática de cada entrega antes de publicarla. Mis cursos muestran ese flujo tal como ocurre en sesiones de trabajo reales, incluidos los casos en que el resultado necesita corrección. Todos los materiales de Nilowave buscan ser rigurosos y sinceros sobre las capacidades y los límites de las herramientas que enseñan.',
    advisorName: 'Mohamed Rafaat', advisorRole: 'Asesor legal y financiero, y probador',
    advisorDesc: 'Asesora y prueba el contenido legal y financiero de las calculadoras y herramientas de Nilowave.'
  });
  I.add('de', {
    followNilowave: 'Nilowave in den sozialen Medien', theStudio: 'Das Studio', theFounder: 'Der Gründer', contact: 'Kontakt',
    studioQuote: '"Besonders genug, dass man uns wählt, ehrlich genug, dass man zurückkommt."',
    studioAbout: 'Nilowave begann mit einer Frage: Warum sehen die nützlichsten Werkzeuge am schlechtesten aus? Wir machen digitale Produkte, die wir selbst kaufen würden - getestet vor dem Verkauf, ehrlich beschrieben und so bepreist, dass man leicht ja sagt. Jeden Monat neue Produkte. Vom Land des Nils in die Welt.',
    founderBio: 'Ich bin der Gründer von Nilowave, einem unabhängigen Digitalstudio, das praktische Werkzeuge und strukturierte Kurse für Freiberufler entwickelt. Meine Arbeit beruht auf klaren Projektbriefings, einer einzigen geordneten Akte für jeden Kundenkontext und der systematischen Prüfung jedes Ergebnisses vor der Veröffentlichung. Meine Kurse zeigen diesen Ablauf in echten Arbeitssitzungen, einschließlich der Fälle, in denen das Ergebnis korrigiert werden muss. Alle Nilowave-Materialien wollen präzise und offen über Fähigkeiten und Grenzen der Werkzeuge sein, die sie lehren.',
    advisorName: 'Mohamed Rafaat', advisorRole: 'Rechts- und Finanzberater und Tester',
    advisorDesc: 'Berät und testet die rechtlichen und finanziellen Inhalte der Nilowave-Rechner und -Werkzeuge.'
  });
  I.add('tr', {
    followNilowave: "Nilowave sosyal medyada", theStudio: 'Stüdyo', theFounder: 'Kurucu', contact: 'İletişim',
    studioQuote: '"İnsanların bizi seçeceği kadar farklı, geri dönecekleri kadar dürüst."',
    studioAbout: 'Nilowave tek bir soruyla başladı: en kullanışlı araçlar neden en kötü görünenler? Kendimiz almak isteyeceğimiz dijital ürünler yapıyoruz - satılmadan önce test edilen, dürüstçe tanımlanan ve kolayca evet denecek fiyatlarla sunulan ürünler. Her ay yeni ürünler. Nil topraklarından dünyaya.',
    founderBio: "Ben Nilowave'in kurucusuyum; serbest çalışanlar için pratik araçlar ve yapılandırılmış kurslar geliştiren bağımsız bir dijital stüdyo. Yaklaşımım net proje briflerine, her müşterinin bağlamı için tek düzenli bir kayda ve her çıktının yayından önce sistematik olarak doğrulanmasına dayanır. Kurslarım bu iş akışını gerçek çalışma oturumlarında olduğu gibi, çıktının düzeltme gerektirdiği durumlar da dahil olmak üzere gösterir. Tüm Nilowave materyalleri, öğrettikleri araçların yetenekleri ve sınırları konusunda titiz ve açık olmayı amaçlar.",
    advisorName: 'Mohamed Rafaat', advisorRole: 'Hukuk ve Finans Danışmanı ve Test Uzmanı',
    advisorDesc: 'Nilowave hesaplayıcılarının ve araçlarının hukuki ve finansal içeriğine danışmanlık yapar ve test eder.'
  });
  I.add('hi', {
    theStudio: 'स्टूडियो', theFounder: 'संस्थापक', contact: 'संपर्क',
    studioQuote: '"इतने अलग कि लोग हमें चुनें, इतने ईमानदार कि वे लौटें।"',
    studioAbout: 'Nilowave एक सवाल से शुरू हुआ: सबसे उपयोगी टूल सबसे बुरे क्यों दिखते हैं? हम वे डिजिटल प्रोडक्ट बनाते हैं जो हम खुद खरीदना चाहें - बेचने से पहले परखे गए, ईमानदारी से बताए गए और आसानी से स्वीकार किए जा सकने वाली कीमत पर। हर महीने नए प्रोडक्ट। नील की भूमि से दुनिया तक।',
    founderBio: 'मैं Nilowave का संस्थापक हूँ, एक स्वतंत्र डिजिटल स्टूडियो जो फ्रीलांसरों के लिए व्यावहारिक टूल और संरचित कोर्स बनाता है। मेरा तरीका स्पष्ट प्रोजेक्ट ब्रीफ, हर क्लाइंट के संदर्भ का एक व्यवस्थित रिकॉर्ड, और रिलीज से पहले हर डिलीवरेबल की व्यवस्थित जाँच पर टिका है। मेरे कोर्स यह वर्कफ़्लो वास्तविक कार्य सत्रों में जैसा होता है वैसा दिखाते हैं, जिन मामलों में आउटपुट को सुधार की ज़रूरत होती है वे भी शामिल हैं। सभी Nilowave सामग्री अपने सिखाए गए टूल की क्षमताओं और सीमाओं दोनों के बारे में सटीक और स्पष्ट रहने का लक्ष्य रखती है।',
    followNilowave: 'Nilowave सोशल मीडिया पर',
    advisorName: 'मोहम्मद रफ़ात', advisorRole: 'कानूनी और वित्तीय सलाहकार और परीक्षक',
    advisorDesc: 'Nilowave के कैलकुलेटर और टूल की कानूनी और वित्तीय सामग्री की सलाह और जाँच करते हैं।'
  });
  I.add('ur', {
    followNilowave: 'سوشل میڈیا پر Nilowave', theStudio: 'اسٹوڈیو', theFounder: 'بانی', contact: 'رابطہ',
    studioQuote: '"اتنے منفرد کہ لوگ ہمیں چنیں، اتنے دیانت دار کہ وہ لوٹیں۔"',
    studioAbout: 'Nilowave ایک سوال سے شروع ہوا: سب سے مفید ٹولز سب سے بُرے کیوں لگتے ہیں؟ ہم وہ ڈیجیٹل پروڈکٹس بناتے ہیں جو ہم خود خریدنا چاہیں - فروخت سے پہلے آزمائے ہوئے، ایمانداری سے بیان شدہ، اور آسان قیمت پر۔ ہر مہینے نئی پروڈکٹس۔ سرزمینِ نیل سے دنیا تک۔',
    founderBio: 'میں Nilowave کا بانی ہوں، ایک آزاد ڈیجیٹل اسٹوڈیو جو فری لانسرز کے لیے عملی ٹولز اور منظم کورسز بناتا ہے۔ میرا طریقہ کار واضح پروجیکٹ بریف، ہر کلائنٹ کے سیاق کا ایک منظم ریکارڈ، اور ریلیز سے پہلے ہر ڈیلیوریبل کی منظم جانچ پر قائم ہے۔ میرے کورسز یہی ورک فلو حقیقی کام کے سیشنز میں جیسا ہوتا ہے دکھاتے ہیں، بشمول وہ صورتیں جن میں آؤٹ پٹ کو اصلاح درکار ہوتی ہے۔ Nilowave کا تمام مواد اپنے سکھائے گئے ٹولز کی صلاحیتوں اور حدود دونوں کے بارے میں سخت اور صاف گو رہنے کا ہدف رکھتا ہے۔',
    advisorName: 'محمد رأفت', advisorRole: 'قانونی و مالی مشیر اور ٹیسٹر',
    advisorDesc: 'Nilowave کے کیلکولیٹرز اور ٹولز کے قانونی و مالی مواد کی مشاورت اور جانچ کرتے ہیں۔'
  });

  /* ---------- Drawer ---------- */
  acts['v5-menu'] = function () { var d = document.getElementById('v5-drawer'); if (d) d.classList.add('open'); };
  acts['v5-menu-close'] = function () { var d = document.getElementById('v5-drawer'); if (d) d.classList.remove('open'); };

  /* ---------- Global search ---------- */
  /* Normalize for forgiving matching: case, Arabic diacritics/tatweel, alef/yaa/taa-marbuta forms, Eastern digits. */
  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    s = s.replace(/[ً-ٰٟـ]/g, '');
    s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    s = s.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
    return s;
  }
  function hit(q, fields) {
    for (var i = 0; i < fields.length; i++) if (norm(fields[i]).indexOf(q) >= 0) return true;
    return false;
  }
  function cname(id) { return id ? U.clientName(id) : ''; }

  var EXTRA_PAGES = [['hours', 'hoursReport', 'clock'], ['messages', 'msgLib', 'doc'], ['formlib', 'forms', 'doc'], ['pricing', 'pricingTool', 'calc']];

  function searchGroups(q) {
    var s = S.state, groups = [];
    function add(key, ic, items) {
      if (items.length) groups.push({ key: key, ic: ic, items: items.slice(0, 6), total: items.length });
    }
    var pages = [['home', 'home', 'sun'], ['dashboard', 'dashboard', 'home'], ['documents', 'documents', 'doc'], ['agreements', 'agreements', 'sign'], ['time', 'time', 'clock'],
      ['money', 'money', 'coins'], ['clients', 'clients', 'users'], ['projects', 'projects', 'folder'], ['tasks', 'tasks', 'board'],
      ['calendar', 'calendar', 'cal'], ['leads', 'leads', 'target'], ['reports', 'reports', 'chart'], ['tools', 'tools', 'calc'],
      ['portfolio', 'portfolio', 'globe'], ['settings', 'settings', 'gear'], ['about', 'about', 'info']].concat(EXTRA_PAGES);
    add('pages', '', pages.filter(function (p) { return hit(q, [t(p[1])]); }).map(function (p) {
      return { t: t(p[1]), s: '', go: '#/' + p[0], ic: p[2] };
    }));
    add('clients', 'users', s.clients.filter(function (c) { return hit(q, [c.name, c.company, c.email, c.phone]); }).map(function (c) {
      return { t: c.name, s: c.company || c.email || c.phone || '', go: '#/client/' + c.id };
    }));
    add('projects', 'folder', s.projects.filter(function (p) { return hit(q, [p.name, cname(p.clientId)]); }).map(function (p) {
      return { t: p.name, s: cname(p.clientId), go: '#/projects/' + p.id };
    }));
    add('documents', 'doc', s.documents.filter(function (d) { return hit(q, [d.number, d.notes, cname(d.clientId), U.typeLabel(d.type)]); }).map(function (d) {
      return { t: d.number, s: U.typeLabel(d.type) + ' · ' + cname(d.clientId) + (d.issueDate ? ' · ' + U.fmtDate(d.issueDate) : ''), go: '#/doc/' + d.id };
    }));
    add('agreements', 'sign', (s.agreements || []).filter(function (a) { return hit(q, [a.title, cname(a.clientId)]); }).map(function (a) {
      return { t: a.title, s: cname(a.clientId), go: '#/agreement/' + a.id };
    }));
    add('tasks', 'board', (s.tasks || []).filter(function (x) { return hit(q, [x.title, x.notes, U.projectName(x.projectId)]); }).map(function (x) {
      return { t: x.title, s: U.projectName(x.projectId), go: '#/tasks/' + x.id };
    }));
    add('leads', 'target', (s.leads || []).filter(function (l) { return hit(q, [l.name, l.company, l.email, l.phone, l.source]); }).map(function (l) {
      return { t: l.name, s: l.company || l.email || l.phone || '', go: '#/leads/' + l.id };
    }));
    add('money', 'coins', (s.transactions || []).filter(function (x) { return hit(q, [x.note, U.catLabel(x.category || 'other'), cname(x.clientId)]); }).map(function (x) {
      return { t: x.note || U.catLabel(x.category || 'other'), s: (x.kind === 'income' ? '+' : '−') + U.money(x.amount, x.currency) + ' · ' + U.fmtDate(x.date), go: '#/money/' + x.id };
    }));
    add('time', 'clock', (s.timeEntries || []).filter(function (e) { return hit(q, [e.desc, U.projectName(e.projectId)]); }).map(function (e) {
      return { t: e.desc || U.projectName(e.projectId), s: U.projectName(e.projectId), go: '#/time/' + e.id };
    }));
    return groups;
  }

  function resultsHtml(q) {
    if (!q) return '<p class="muted">' + esc(t('searchHint')) + '</p>';
    var groups = searchGroups(q);
    if (!groups.length) return '<div class="empty"><p>' + esc(t('noMatches')) + '</p></div>';
    return groups.map(function (g) {
      return '<div class="card"><div class="card-h"><h3>' + esc(t(g.key)) + '</h3><span class="chip">' + U.nd(g.total) + '</span></div>' +
        g.items.map(function (r) {
          return '<a class="s-row" href="' + esc(r.go) + '">' + U.icon(r.ic || 'doc') + '<span class="grow"><b>' + bi(r.t) + '</b>' + (r.s ? '<small>' + bi(r.s) + '</small>' : '') + '</span></a>';
        }).join('') + '</div>';
    }).join('');
  }

  views.search = function () {
    var h = '<h1>' + t('search') + '</h1>';
    h += '<div class="s-bar">' + U.icon('search') + '<input id="v5-q" type="search" placeholder="' + esc(t('searchAll')) + '" autocomplete="off" enterkeyhint="search"></div>';
    h += '<div id="v5-res">' + resultsHtml('') + '</div>';
    return U.shell('search', h);
  };


  /* ---------- About / Founder view (mirrors the Nilowave website) ---------- */
  views.about = function () {
    var h = '<h1>' + t('about') + '</h1>';
    h += '<div class="card about-card"><div class="kicker">' + esc(t('theStudio')) + '</div>' +
      '<p class="quote">' + esc(t('studioQuote')) + '</p>' +
      '<p class="muted">' + esc(t('studioAbout')) + '</p></div>';
    h += '<div class="card about-card"><div class="kicker">' + esc(t('theFounder')) + '</div>' +
      '<h3 class="f-name">Mohamed AbdelRaheem</h3>' +
      '<p class="muted">' + esc(t('founderBio')) + '</p>' +
      '<div class="kicker">' + esc(t('contact')) + '</div><div class="row wrap">' +
      '<a class="btn ghost" href="https://wa.me/201098905760" target="_blank" rel="noopener">WhatsApp</a>' +
      '<a class="btn ghost" href="https://www.instagram.com/raheem_universe/" target="_blank" rel="noopener">Instagram</a>' +
      '<a class="btn ghost" href="https://www.linkedin.com/in/mohamed-abdel-raheem-6b4094292/" target="_blank" rel="noopener">LinkedIn</a></div>' +
      '<div class="advisor"><b>' + esc(t('advisorName')) + '</b><span class="a-role">' + esc(t('advisorRole')) + '</span>' +
      '<p class="muted">' + esc(t('advisorDesc')) + '</p></div></div>';
    h += '<div class="card about-card"><div class="kicker">' + esc(t('followNilowave')) + '</div><div class="row wrap">' +
      '<a class="btn ghost" href="https://www.youtube.com/@Nilowave" target="_blank" rel="noopener">YouTube</a>' +
      '<a class="btn ghost" href="https://www.tiktok.com/@nilowave.studio" target="_blank" rel="noopener">TikTok</a>' +
      '<a class="btn ghost" href="https://www.instagram.com/nilowave.studio/" target="_blank" rel="noopener">Instagram</a>' +
      '<a class="btn ghost" href="https://www.linkedin.com/company/nilowave" target="_blank" rel="noopener">LinkedIn</a>' +
      '<a class="btn ghost" href="https://www.pinterest.com/nilowave/" target="_blank" rel="noopener">Pinterest</a></div></div>';
    h += '<div class="card"><div class="card-h"><h3>Nilo Freelance</h3></div><p class="muted">v' + esc(NiloData.VERSION) + ' · MIT · <a href="https://github.com/nilowave-studio/nilo-freelance" target="_blank" rel="noopener">github.com/nilowave-studio/nilo-freelance</a></p></div>';
    return U.shell('about', h);
  };

  /* Live results without a full re-render, so the keyboard stays open. */
  var prevInput = U.onInput;
  U.onInput = function (el) {
    if (el.id === 'v5-q') {
      var host = document.getElementById('v5-res');
      if (host) host.innerHTML = resultsHtml(norm(el.value).trim());
      return;
    }
    if (prevInput) prevInput(el);
  };

  /* Focus the search box on entering the page; highlight a record opened from search on a list view. */
  var LIST_HIGHLIGHT = ['projects', 'tasks', 'leads', 'money', 'time'];
  var prevAfter = U.afterRender;
  U.afterRender = function (name, parts) {
    if (prevAfter) prevAfter(name, parts);
    if (name === 'search') {
      var inp = document.getElementById('v5-q');
      if (inp && !inp.value) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
    }
    if (parts[1] && LIST_HIGHLIGHT.indexOf(name) >= 0) {
      var el = null;
      try { el = document.querySelector('[data-id="' + parts[1] + '"]'); } catch (e) {}
      if (el) {
        var row = el.closest('tr,li,.card') || el;
        row.classList.add('flash');
        setTimeout(function () { try { row.scrollIntoView({ block: 'center' }); } catch (e) {} }, 80);
      }
    }
  };
})();
