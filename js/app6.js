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
    searchHint: 'Tapez pour tout rechercher: pages, clients, factures, tâches et argent. Rien ne quitte votre appareil.',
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
    studioAbout: "Nilowave started with one question: why do the most useful tools look the worst? We make digital products we'd want to buy: each one is described honestly, including what it will not do, and priced to be an easy yes. New products every month. From the land of the Nile to the world.",
    founderBio: "I am the founder of Nilowave, an independent digital studio that develops practical tools and structured courses for freelancers. My approach rests on clear project briefs, a single organised record of each client's context, and systematic verification of every deliverable before release. My courses present that workflow as it unfolds in real working sessions, including the instances in which the output requires correction. All Nilowave materials aim to be rigorous and candid about both the capabilities and the limitations of the tools they teach.",
    followNilowave: 'Nilowave on social media',
    advisorName: 'Mohamed Rafaat', advisorRole: 'Legal & Financial Advisor and Tester',
    advisorDesc: "Advises on and tests the legal and financial content of Nilowave's calculators and tools."
  });
  I.add('ar', {
    theStudio: 'الستوديو', theFounder: 'المؤسس', contact: 'تواصل',
    studioQuote: '"مميزون بما يكفي ليختارنا الناس، وصادقون بما يكفي ليعودوا."',
    studioAbout: 'بدأت Nilowave بسؤال واحد: لماذا تبدو أكثر الأدوات فائدة بأسوأ شكل؟ نصنع منتجات رقمية نود أن نشتريها بأنفسنا: كل منتج موصوف بصدق، بما في ذلك ما لا يفعله، وبسعر يجعل الموافقة سهلة. منتجات جديدة كل شهر. من أرض النيل إلى العالم.',
    founderBio: 'أنا مؤسس Nilowave، ستوديو رقمي مستقل يطوّر أدوات عملية ودورات منظمة للمستقلين. يقوم أسلوبي على وصف واضح لكل مشروع، وسجل واحد منظم لسياق كل عميل، ومراجعة منهجية لكل عمل قبل إطلاقه. وتعرض دوراتي هذا الأسلوب كما يجري في جلسات عمل حقيقية، بما في ذلك الحالات التي يحتاج فيها الناتج إلى تصحيح. وتهدف كل مواد Nilowave إلى أن تكون دقيقة وصريحة حول قدرات الأدوات التي تعلّمها وحدودها معاً.',
    followNilowave: 'Nilowave على وسائل التواصل',
    advisorName: 'محمد رأفت', advisorRole: 'مستشار قانوني ومالي ومُختبِر',
    advisorDesc: 'يقدّم المشورة ويختبر المحتوى القانوني والمالي لحاسبات وأدوات Nilowave.'
  });
  I.add('fr', {
    followNilowave: 'Nilowave sur les réseaux', theStudio: 'Le studio', theFounder: 'Le fondateur', contact: 'Contact',
    studioQuote: '"Assez distinctifs pour que les gens nous choisissent, assez honnêtes pour qu\'ils reviennent."',
    studioAbout: "Nilowave est né d'une question: pourquoi les outils les plus utiles sont-ils les plus laids ? Nous créons des produits numériques que nous voudrions acheter: chacun est décrit honnêtement, y compris ce qu'il ne fait pas, et proposé à un prix facile à accepter. Nouveaux produits chaque mois. De la terre du Nil au monde.",
    founderBio: "Je suis le fondateur de Nilowave, un studio numérique indépendant qui développe des outils pratiques et des cours structurés pour les freelances. Ma méthode repose sur des briefs de projet clairs, un registre unique et organisé du contexte de chaque client, et une vérification systématique de chaque livrable avant sa publication. Mes cours présentent ce flux de travail tel qu'il se déroule dans de vraies sessions de travail, y compris lorsque le résultat doit être corrigé. Tous les contenus Nilowave visent à être rigoureux et sincères sur les capacités comme sur les limites des outils qu'ils enseignent.",
    advisorName: 'Mohamed Rafaat', advisorRole: 'Conseiller juridique et financier, et testeur',
    advisorDesc: 'Il conseille et teste le contenu juridique et financier des calculateurs et outils Nilowave.'
  });
  I.add('es', {
    followNilowave: 'Nilowave en redes sociales', theStudio: 'El estudio', theFounder: 'El fundador', contact: 'Contacto',
    studioQuote: '"Lo bastante distintos para que la gente nos elija, lo bastante honestos para que vuelva."',
    studioAbout: 'Nilowave empezó con una pregunta: ¿por qué las herramientas más útiles son las que peor se ven? Hacemos productos digitales que querríamos comprar: cada uno está descrito con honestidad, incluido lo que no hace, y a un precio fácil de aceptar. Productos nuevos cada mes. De la tierra del Nilo al mundo.',
    founderBio: 'Soy el fundador de Nilowave, un estudio digital independiente que desarrolla herramientas prácticas y cursos estructurados para freelancers. Mi método se basa en briefs claros, un registro único y ordenado del contexto de cada cliente y una verificación sistemática de cada entrega antes de publicarla. Mis cursos muestran ese flujo tal como ocurre en sesiones de trabajo reales, incluidos los casos en que el resultado necesita corrección. Todos los materiales de Nilowave buscan ser rigurosos y sinceros sobre las capacidades y los límites de las herramientas que enseñan.',
    advisorName: 'Mohamed Rafaat', advisorRole: 'Asesor legal y financiero, y probador',
    advisorDesc: 'Asesora y prueba el contenido legal y financiero de las calculadoras y herramientas de Nilowave.'
  });
  I.add('de', {
    followNilowave: 'Nilowave in den sozialen Medien', theStudio: 'Das Studio', theFounder: 'Der Gründer', contact: 'Kontakt',
    studioQuote: '"Besonders genug, dass man uns wählt, ehrlich genug, dass man zurückkommt."',
    studioAbout: 'Nilowave begann mit einer Frage: Warum sehen die nützlichsten Werkzeuge am schlechtesten aus? Wir machen digitale Produkte, die wir selbst kaufen würden: jedes wird ehrlich beschrieben, auch was es nicht kann, und so bepreist, dass man leicht ja sagt. Jeden Monat neue Produkte. Vom Land des Nils in die Welt.',
    founderBio: 'Ich bin der Gründer von Nilowave, einem unabhängigen Digitalstudio, das praktische Werkzeuge und strukturierte Kurse für Freiberufler entwickelt. Meine Arbeit beruht auf klaren Projektbriefings, einer einzigen geordneten Akte für jeden Kundenkontext und der systematischen Prüfung jedes Ergebnisses vor der Veröffentlichung. Meine Kurse zeigen diesen Ablauf in echten Arbeitssitzungen, einschließlich der Fälle, in denen das Ergebnis korrigiert werden muss. Alle Nilowave-Materialien wollen präzise und offen über Fähigkeiten und Grenzen der Werkzeuge sein, die sie lehren.',
    advisorName: 'Mohamed Rafaat', advisorRole: 'Rechts- und Finanzberater und Tester',
    advisorDesc: 'Berät und testet die rechtlichen und finanziellen Inhalte der Nilowave-Rechner und -Werkzeuge.'
  });
  I.add('tr', {
    followNilowave: "Nilowave sosyal medyada", theStudio: 'Stüdyo', theFounder: 'Kurucu', contact: 'İletişim',
    studioQuote: '"İnsanların bizi seçeceği kadar farklı, geri dönecekleri kadar dürüst."',
    studioAbout: 'Nilowave tek bir soruyla başladı: en kullanışlı araçlar neden en kötü görünenler? Kendimiz almak isteyeceğimiz dijital ürünler yapıyoruz: her biri, yapmadıkları dahil, dürüstçe tanımlanır ve kolayca evet denecek fiyatlarla sunulur. Her ay yeni ürünler. Nil topraklarından dünyaya.',
    founderBio: "Ben Nilowave'in kurucusuyum; serbest çalışanlar için pratik araçlar ve yapılandırılmış kurslar geliştiren bağımsız bir dijital stüdyo. Yaklaşımım net proje briflerine, her müşterinin bağlamı için tek düzenli bir kayda ve her çıktının yayından önce sistematik olarak doğrulanmasına dayanır. Kurslarım bu iş akışını gerçek çalışma oturumlarında olduğu gibi, çıktının düzeltme gerektirdiği durumlar da dahil olmak üzere gösterir. Tüm Nilowave materyalleri, öğrettikleri araçların yetenekleri ve sınırları konusunda titiz ve açık olmayı amaçlar.",
    advisorName: 'Mohamed Rafaat', advisorRole: 'Hukuk ve Finans Danışmanı ve Test Uzmanı',
    advisorDesc: 'Nilowave hesaplayıcılarının ve araçlarının hukuki ve finansal içeriğine danışmanlık yapar ve test eder.'
  });
  I.add('hi', {
    theStudio: 'स्टूडियो', theFounder: 'संस्थापक', contact: 'संपर्क',
    studioQuote: '"इतने अलग कि लोग हमें चुनें, इतने ईमानदार कि वे लौटें।"',
    studioAbout: 'Nilowave एक सवाल से शुरू हुआ: सबसे उपयोगी टूल सबसे बुरे क्यों दिखते हैं? हम वे डिजिटल प्रोडक्ट बनाते हैं जो हम खुद खरीदना चाहें: हर प्रोडक्ट ईमानदारी से बताया जाता है, जिसमें यह भी शामिल है कि वह क्या नहीं करता, और आसान कीमत पर। हर महीने नए प्रोडक्ट। नील की भूमि से दुनिया तक।',
    founderBio: 'मैं Nilowave का संस्थापक हूँ, एक स्वतंत्र डिजिटल स्टूडियो जो फ्रीलांसरों के लिए व्यावहारिक टूल और संरचित कोर्स बनाता है। मेरा तरीका स्पष्ट प्रोजेक्ट ब्रीफ, हर क्लाइंट के संदर्भ का एक व्यवस्थित रिकॉर्ड, और रिलीज से पहले हर डिलीवरेबल की व्यवस्थित जाँच पर टिका है। मेरे कोर्स यह वर्कफ़्लो वास्तविक कार्य सत्रों में जैसा होता है वैसा दिखाते हैं, जिन मामलों में आउटपुट को सुधार की ज़रूरत होती है वे भी शामिल हैं। सभी Nilowave सामग्री अपने सिखाए गए टूल की क्षमताओं और सीमाओं दोनों के बारे में सटीक और स्पष्ट रहने का लक्ष्य रखती है।',
    followNilowave: 'Nilowave सोशल मीडिया पर',
    advisorName: 'मोहम्मद रफ़ात', advisorRole: 'कानूनी और वित्तीय सलाहकार और परीक्षक',
    advisorDesc: 'Nilowave के कैलकुलेटर और टूल की कानूनी और वित्तीय सामग्री की सलाह और जाँच करते हैं।'
  });
  I.add('ur', {
    followNilowave: 'سوشل میڈیا پر Nilowave', theStudio: 'اسٹوڈیو', theFounder: 'بانی', contact: 'رابطہ',
    studioQuote: '"اتنے منفرد کہ لوگ ہمیں چنیں، اتنے دیانت دار کہ وہ لوٹیں۔"',
    studioAbout: 'Nilowave ایک سوال سے شروع ہوا: سب سے مفید ٹولز سب سے بُرے کیوں لگتے ہیں؟ ہم وہ ڈیجیٹل پروڈکٹس بناتے ہیں جو ہم خود خریدنا چاہیں: ہر پروڈکٹ ایمانداری سے بیان کیا جاتا ہے، بشمول یہ کہ وہ کیا نہیں کرتا، اور آسان قیمت پر۔ ہر مہینے نئی پروڈکٹس۔ سرزمینِ نیل سے دنیا تک۔',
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
    s = String(s == null ? '': s).toLowerCase();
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


  /* ---------- v7.2: official brand marks (Simple Icons, CC0 paths) for link buttons ---------- */
  var BRAND = {
    whatsapp: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
    instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
    linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
    youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
    tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
    pinterest: 'M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z',
    gumroad: 'M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0Zm-.007 5.12c4.48 0 5.995 3.025 6.064 4.744h-3.239c-.069-.962-.897-2.406-2.896-2.406-2.136 0-3.514 1.857-3.514 4.126 0 2.27 1.378 4.125 3.514 4.125 1.93 0 2.758-1.512 3.103-3.025h-3.103v-1.238h6.509v6.327h-2.855v-3.989c-.207 1.444-1.102 4.264-4.617 4.264-3.516 0-5.584-2.82-5.584-6.326 0-3.645 2.276-6.602 6.618-6.602z',
    payhip: 'M3.695 0A3.696 3.696 0 0 0 0 3.695v12.92A7.384 7.384 0 0 0 7.385 24h12.92A3.696 3.696 0 0 0 24 20.305V0H3.695zm11.653 5.604a3.88 3.88 0 0 1 .166 0 3.88 3.88 0 0 1 2.677 1.132 3.88 3.88 0 0 1 0 5.48l-.36.356c-1.826-1.825-3.648-3.656-5.476-5.482l.358-.354a3.88 3.88 0 0 1 2.635-1.132zm-6.627.125a3.88 3.88 0 0 1 2.566 1c2.068 2.062 4.127 4.133 6.192 6.199l-5.481 5.482-6.19-6.203C3.549 9.7 5.346 5.702 8.722 5.729zm-1.744 1.71a.464.464 0 0 0-.465.465v1.817c0 .256.208.463.465.463h1.816a.464.464 0 0 0 .463-.463l.008-1.817A.464.464 0 0 0 8.8 7.44H6.977z',
    kofi: 'M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208m0 1.947c4.208 0 5.09.052 6.571.182 2.624.311 4.13 1.584 4.13 4v.39c0 2.156-1.792 3.844-3.87 3.844h-.935l-.156.649c-.208 1.013-.597 1.818-1.039 2.546-.909 1.428-2.545 3.064-5.922 3.064h-.805c-2.571 0-4.831-.883-6.078-3.195-1.09-2-1.298-4.155-1.298-7.506 0-2.181.857-3.402 3.012-3.714 1.533-.233 3.559-.26 6.39-.26m6.547 2.287c-.416 0-.65.234-.65.546v2.935c0 .311.234.545.65.545 1.324 0 2.051-.754 2.051-2s-.727-2.026-2.052-2.026m-10.39.182c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298',
    shop: 'M6.5 7h11l1.3 13.2a1.8 1.8 0 01-1.8 1.8H7a1.8 1.8 0 01-1.8-1.8L6.5 7zm3-1.5V5a2.5 2.5 0 015 0v.5h1.6V5a4.1 4.1 0 00-8.2 0v.5h1.6z',
    github: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'
  };
  function brandIc(k) { return '<svg class="bic bic-' + k + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="' + BRAND[k] + '"/></svg>'; }
  function brandLink(k, label, href) { return '<a class="btn ghost blink" href="' + href + '" target="_blank" rel="noopener">' + brandIc(k) + '<span>' + label + '</span></a>'; }
  var STROKE = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var IC_TAG = '<svg class="fi" ' + STROKE + '><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.3"/></svg>';
  var IC_SCALE = '<svg class="fi" ' + STROKE + '><path d="M12 3v18M7 21h10M5 7h14"/><path d="M5 7l-3 7a3.2 3.2 0 0 0 6 0zM19 7l-3 7a3.2 3.2 0 0 0 6 0z"/></svg>';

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
      brandLink('whatsapp', 'WhatsApp', 'https://wa.me/201098905760') +
      brandLink('instagram', 'Instagram', 'https://www.instagram.com/raheem_universe/') +
      brandLink('linkedin', 'LinkedIn', 'https://www.linkedin.com/in/mohamed-abdel-raheem-6b4094292/') + '</div>' +
      '<div class="advisor"><b>' + esc(t('advisorName')) + '</b><span class="a-role">' + esc(t('advisorRole')) + '</span>' +
      '<p class="muted">' + esc(t('advisorDesc')) + '</p></div></div>';
    h += '<div class="card about-card"><div class="kicker">' + esc(t('followNilowave')) + '</div><div class="row wrap">' +
      brandLink('youtube', 'YouTube', 'https://www.youtube.com/@Nilowave') +
      brandLink('instagram', 'Instagram', 'https://www.instagram.com/nilowave.studio/') +
      brandLink('tiktok', 'TikTok', 'https://www.tiktok.com/@nilowave.studio') +
      brandLink('gumroad', 'Gumroad', 'https://nilowave.gumroad.com/') +
      brandLink('payhip', 'Payhip', 'https://payhip.com/Nilowave') +
      brandLink('kofi', 'Ko-fi', 'https://ko-fi.com/nilowave') + '</div></div>';
    h += '<footer class="ab-foot"><div class="ab-foot-brand"><svg class="ab-mark" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="10" fill="#C9A24B"/><path d="M6 40c6-6 12-6 18 0s12 6 18 0 12-6 16 0" fill="none" stroke="#C9A24B" stroke-width="3.5" stroke-linecap="round"/></svg><div><b>Nilo Freelance</b><small>by Nilowave Studio</small></div></div>' +
      '<div class="ab-meta"><span class="ab-chip">' + IC_TAG + '<span dir="ltr">v' + esc(NiloData.VERSION) + '</span></span>' +
      '<span class="ab-chip">' + IC_SCALE + '<span dir="ltr">Nilowave Licence</span></span>' +
      '<a class="ab-chip ab-src" href="https://github.com/nilowave-studio/nilo-freelance" target="_blank" rel="noopener">' + brandIc('github') + '<span dir="ltr">nilowave-studio/nilo-freelance</span></a></div>' +
      '<p class="ab-sign">' + esc(t('homeKicker')) + '</p></footer>';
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
