/* Nilo Freelance v7: home/landing screen styled after the Nilowave website homepage
   (gold sun with rotating rays, "From the land of the Nile to the world", Nile waves),
   consistent with the Nilo Finishes v1.2 home screen, in all 8 languages with RTL.
   Also owns the richer route-transition motion (skipped under prefers-reduced-motion). */
(function () {
  'use strict';
  var U = NiloUI, I = NiloI18n, D = NiloData;
  var views = U.views, t = U.t, esc = U.esc;

  /* ---------- v7 strings (all 8 languages) ---------- */
  I.add('en', {
    home: 'Home',
    homeKicker: 'FROM THE LAND OF THE NILE TO THE WORLD',
    homeTitleA: 'Your freelance work,', homeTitleB: 'in full flow.',
    homeTag: 'Clients, quotes, invoices, time tracking and money in one calm place. Free, works offline, and everything stays on your device.',
    homeSearch: 'Search clients, invoices, tasks...',
    homeStatLangs: 'languages', homeStatCur: 'currencies', homeStatOff: 'offline, on your device',
    homeDaily: 'Use it every day',
    homeNewInvoiceD: 'Bill a client in minutes', homeTimeD: 'Live timer and manual entries',
    homeClientsD: 'People and companies you work with', homeMoneyD: 'Income, expenses and real profit',
    homeTasksD: 'Boards, priorities, deadlines', homeReportsD: 'The monthly picture, print-ready',
    homeEnd: 'From Nilowave Studio. Practical tools, made well, that work offline with no sign-up.',
    homeVisit: 'Visit Nilowave', homeAbout: 'About the studio'
  });
  I.add('ar', {
    home: 'البداية',
    homeKicker: 'من أرض النيل إلى العالم',
    homeTitleA: 'عملك الحر،', homeTitleB: 'يتدفق كالنيل.',
    homeTag: 'عملاء وعروض أسعار وفواتير وتتبع وقت ومال في مكان واحد هادئ. مجاني، يعمل دون إنترنت، وكل شيء يبقى على جهازك.',
    homeSearch: 'ابحث: عميل، فاتورة، مهمة...',
    homeStatLangs: 'لغات', homeStatCur: 'عملة', homeStatOff: 'أوفلاين، على جهازك',
    homeDaily: 'تستخدمها كل يوم',
    homeNewInvoiceD: 'فتّر عميلك في دقائق', homeTimeD: 'مؤقت مباشر وإدخال يدوي',
    homeClientsD: 'الأشخاص والشركات التي تعمل معها', homeMoneyD: 'الدخل والمصروفات والربح الحقيقي',
    homeTasksD: 'لوحات وأولويات ومواعيد', homeReportsD: 'الصورة الشهرية جاهزة للطباعة',
    homeEnd: 'من Nilowave Studio. أدوات عملية بإتقان، تعمل دون إنترنت ودون تسجيل.',
    homeVisit: 'زيارة Nilowave', homeAbout: 'عن الستوديو'
  });
  I.add('fr', {
    home: 'Accueil',
    homeKicker: 'DE LA TERRE DU NIL AU MONDE',
    homeTitleA: 'Votre travail indépendant,', homeTitleB: 'coule comme le Nil.',
    homeTag: 'Clients, devis, factures, suivi du temps et argent dans un seul endroit calme. Gratuit, hors ligne, et tout reste sur votre appareil.',
    homeSearch: 'Rechercher clients, factures, tâches...',
    homeStatLangs: 'langues', homeStatCur: 'devises', homeStatOff: 'hors ligne, sur votre appareil',
    homeDaily: 'À utiliser chaque jour',
    homeNewInvoiceD: 'Facturez un client en quelques minutes', homeTimeD: 'Minuteur en direct et saisie manuelle',
    homeClientsD: 'Les personnes et entreprises avec qui vous travaillez', homeMoneyD: 'Revenus, dépenses et bénéfice réel',
    homeTasksD: 'Tableaux, priorités, échéances', homeReportsD: 'La vue du mois, prête à imprimer',
    homeEnd: 'Par Nilowave Studio. Des outils pratiques, bien faits, qui marchent hors ligne sans inscription.',
    homeVisit: 'Visiter Nilowave', homeAbout: 'À propos du studio'
  });
  I.add('es', {
    home: 'Inicio',
    homeKicker: 'DE LA TIERRA DEL NILO AL MUNDO',
    homeTitleA: 'Tu trabajo freelance,', homeTitleB: 'fluye como el Nilo.',
    homeTag: 'Clientes, presupuestos, facturas, control del tiempo y dinero en un solo lugar tranquilo. Gratis, sin conexión, y todo queda en tu dispositivo.',
    homeSearch: 'Buscar clientes, facturas, tareas...',
    homeStatLangs: 'idiomas', homeStatCur: 'monedas', homeStatOff: 'sin conexión, en tu dispositivo',
    homeDaily: 'Para usar cada día',
    homeNewInvoiceD: 'Factura a un cliente en minutos', homeTimeD: 'Temporizador en vivo y entradas manuales',
    homeClientsD: 'Las personas y empresas con las que trabajas', homeMoneyD: 'Ingresos, gastos y beneficio real',
    homeTasksD: 'Tableros, prioridades, plazos', homeReportsD: 'La imagen del mes, lista para imprimir',
    homeEnd: 'De Nilowave Studio. Herramientas prácticas, bien hechas, que funcionan sin conexión y sin registro.',
    homeVisit: 'Visitar Nilowave', homeAbout: 'Sobre el estudio'
  });
  I.add('de', {
    home: 'Start',
    homeKicker: 'VOM LAND DES NILS IN DIE WELT',
    homeTitleA: 'Ihre freiberufliche Arbeit,', homeTitleB: 'fließt wie der Nil.',
    homeTag: 'Kunden, Angebote, Rechnungen, Zeiterfassung und Geld an einem ruhigen Ort. Kostenlos, offline nutzbar, und alles bleibt auf Ihrem Gerät.',
    homeSearch: 'Kunden, Rechnungen, Aufgaben suchen...',
    homeStatLangs: 'Sprachen', homeStatCur: 'Währungen', homeStatOff: 'offline, auf Ihrem Gerät',
    homeDaily: 'Jeden Tag im Einsatz',
    homeNewInvoiceD: 'Kunden in Minuten abrechnen', homeTimeD: 'Live-Timer und manuelle Einträge',
    homeClientsD: 'Menschen und Firmen, mit denen Sie arbeiten', homeMoneyD: 'Einnahmen, Ausgaben und echter Gewinn',
    homeTasksD: 'Boards, Prioritäten, Fristen', homeReportsD: 'Das Monatsbild, druckfertig',
    homeEnd: 'Von Nilowave Studio. Praktische Werkzeuge, gut gemacht, offline und ohne Anmeldung.',
    homeVisit: 'Nilowave besuchen', homeAbout: 'Über das Studio'
  });
  I.add('tr', {
    home: 'Başlangıç',
    homeKicker: 'NİL TOPRAKLARINDAN DÜNYAYA',
    homeTitleA: 'Serbest işiniz,', homeTitleB: 'Nil gibi akıyor.',
    homeTag: 'Müşteriler, teklifler, faturalar, zaman takibi ve para tek bir sakin yerde. Ücretsiz, çevrimdışı çalışır ve her şey cihazınızda kalır.',
    homeSearch: 'Müşteri, fatura, görev ara...',
    homeStatLangs: 'dil', homeStatCur: 'para birimi', homeStatOff: 'çevrimdışı, cihazınızda',
    homeDaily: 'Her gün kullanın',
    homeNewInvoiceD: 'Bir müşteriyi dakikalar içinde faturalandırın', homeTimeD: 'Canlı sayaç ve manuel girişler',
    homeClientsD: 'Birlikte çalıştığınız kişi ve şirketler', homeMoneyD: 'Gelir, gider ve gerçek kâr',
    homeTasksD: 'Panolar, öncelikler, teslim tarihleri', homeReportsD: 'Aylık görünüm, baskıya hazır',
    homeEnd: 'Nilowave Studio’dan. Kayıt gerektirmeden çevrimdışı çalışan, özenle yapılmış pratik araçlar.',
    homeVisit: 'Nilowave’i ziyaret et', homeAbout: 'Stüdyo hakkında'
  });
  I.add('hi', {
    home: 'होम',
    homeKicker: 'नील की भूमि से दुनिया तक',
    homeTitleA: 'आपका फ्रीलांस काम,', homeTitleB: 'नील की तरह बहता है।',
    homeTag: 'क्लाइंट, कोटेशन, इनवॉइस, समय-ट्रैकिंग और पैसा एक शांत जगह पर। मुफ़्त, ऑफ़लाइन काम करता है, और सब कुछ आपके डिवाइस पर रहता है।',
    homeSearch: 'ग्राहक, चालान, कार्य खोजें...',
    homeStatLangs: 'भाषाएँ', homeStatCur: 'मुद्राएँ', homeStatOff: 'ऑफ़लाइन, आपके डिवाइस पर',
    homeDaily: 'रोज़ इस्तेमाल करें',
    homeNewInvoiceD: 'मिनटों में क्लाइंट को बिल करें', homeTimeD: 'लाइव टाइमर और मैनुअल एंट्री',
    homeClientsD: 'जिन लोगों और कंपनियों के साथ आप काम करते हैं', homeMoneyD: 'आय, खर्च और असली मुनाफ़ा',
    homeTasksD: 'बोर्ड, प्राथमिकताएँ, डेडलाइन', homeReportsD: 'महीने की तस्वीर, प्रिंट के लिए तैयार',
    homeEnd: 'Nilowave Studio से। व्यावहारिक टूल, अच्छे से बने, बिना साइन-अप के ऑफ़लाइन काम करते हैं।',
    homeVisit: 'Nilowave देखें', homeAbout: 'स्टूडियो के बारे में'
  });
  I.add('ur', {
    home: 'ہوم',
    homeKicker: 'سرزمینِ نیل سے دنیا تک',
    homeTitleA: 'آپ کا فری لانس کام،', homeTitleB: 'نیل کی طرح بہتا ہے۔',
    homeTag: 'کلائنٹس، کوٹس، انوائسیں، ٹائم ٹریکنگ اور رقم ایک پرسکون جگہ پر۔ مفت، آف لائن کام کرتا ہے، اور سب کچھ آپ کے آلے پر رہتا ہے۔',
    homeSearch: 'کلائنٹ، انوائس، ٹاسک تلاش کریں...',
    homeStatLangs: 'زبانیں', homeStatCur: 'کرنسیاں', homeStatOff: 'آف لائن، آپ کے آلے پر',
    homeDaily: 'روز استعمال کریں',
    homeNewInvoiceD: 'چند منٹ میں کلائنٹ کو بل کریں', homeTimeD: 'لائیو ٹائمر اور دستی اندراجات',
    homeClientsD: 'جن لوگوں اور کمپنیوں کے ساتھ آپ کام کرتے ہیں', homeMoneyD: 'آمدنی، اخراجات اور اصل منافع',
    homeTasksD: 'بورڈ، ترجیحات، ڈیڈ لائنیں', homeReportsD: 'مہینے کی تصویر، پرنٹ کے لیے تیار',
    homeEnd: 'Nilowave Studio کی طرف سے۔ عملی ٹولز، بامہارت بنے ہوئے، بغیر سائن اَپ کے آف لائن کام کرتے ہیں۔',
    homeVisit: 'Nilowave دیکھیں', homeAbout: 'اسٹوڈیو کے بارے میں'
  });

  /* ---------- Home view ---------- */
  var WAVES = '<svg class="nh-waves" viewBox="0 0 720 60" fill="none" aria-hidden="true">' +
    '<path class="nw1" d="M0 30c60-24 120-24 180 0s120 24 180 0 120-24 180 0 120 24 180 0" stroke="#3f7d8c" stroke-width="2" opacity=".55"/>' +
    '<path class="nw2" d="M0 42c60-24 120-24 180 0s120 24 180 0 120-24 180 0 120 24 180 0" stroke="#c9a24b" stroke-width="2" opacity=".4"/>' +
    '<path class="nw3" d="M0 18c60-24 120-24 180 0s120 24 180 0 120-24 180 0 120 24 180 0" stroke="#e8d5a3" stroke-width="1.5" opacity=".28"/></svg>';

  var TOOLS = [
    ['#/doc/new-invoice', 'doc', 'newInvoice', 'homeNewInvoiceD'],
    ['#/time', 'clock', 'time', 'homeTimeD'],
    ['#/clients', 'users', 'clients', 'homeClientsD'],
    ['#/money', 'coins', 'money_s', 'homeMoneyD'],
    ['#/tasks', 'board', 'tasks', 'homeTasksD'],
    ['#/reports', 'chart', 'reports', 'homeReportsD']
  ];

  views.home = function () {
    var h = '<section class="nh-hero">' +
      '<div class="nh-sun-wrap"><div class="nh-rays"></div><div class="nh-sun"></div></div>' +
      '<p class="nh-kicker">' + esc(t('homeKicker')) + '</p>' +
      '<h1 class="nh-title">' + esc(t('homeTitleA')) + '<br><span class="nh-w">' + esc(t('homeTitleB')) + '</span></h1>' +
      '<p class="nh-tag">' + esc(t('homeTag')) + '</p>' +
      '<div class="nh-actions"><a class="nh-btn nh-gold" href="#/doc/new-invoice">' + esc(t('newInvoice')) + '</a>' +
      '<a class="nh-btn nh-ghost" href="#/dashboard">' + esc(t('dashboard')) + '</a></div>' +
      '<a class="dsearch nh-search" href="#/search">' + U.icon('search') + '<span>' + esc(t('homeSearch')) + '</span></a>' +
      WAVES + '</section>';
    h += '<div class="nh-stats"><div><b>' + U.nd(D.LANGS.length) + '</b><small>' + esc(t('homeStatLangs')) + '</small></div>' +
      '<div><b>' + U.nd(D.CURRENCIES.length) + '</b><small>' + esc(t('homeStatCur')) + '</small></div>' +
      '<div><b>' + U.nd(100) + '%</b><small>' + esc(t('homeStatOff')) + '</small></div></div>';
    h += '<p class="nh-kicker nh-k2">' + esc(t('homeDaily')) + '</p>' +
      '<div class="cards">' + TOOLS.map(function (c) {
        return '<a class="card click nh-card" href="' + c[0] + '"><div class="linkcard">' + U.icon(c[1]) + '<div><h3>' + esc(t(c[2])) + '</h3><small>' + esc(t(c[3])) + '</small></div></div></a>';
      }).join('') + '</div>';
    h += '<div class="nh-end"><p>' + esc(t('homeEnd')) + '</p><div class="row wrap" style="justify-content:center">' +
      '<a class="nh-btn nh-ghost" href="https://nilowave.pages.dev" target="_blank" rel="noopener">' + esc(t('homeVisit')) + '</a>' +
      '<a class="nh-btn nh-ghost" href="#/about">' + esc(t('homeAbout')) + '</a></div></div>';
    return U.shell('home', h);
  };

  /* ---------- Richer route transitions: animate the content pane on route change only,
     so same-route re-renders (typing in search, live timer) never flicker. ---------- */
  function reducedMotion() {
    try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  var lastRoute = null, prevAfter = U.afterRender;
  U.afterRender = function (name, parts) {
    if (prevAfter) prevAfter(name, parts);
    document.body.classList.toggle('route-home', name === 'home');
    if (name !== lastRoute && !reducedMotion()) {
      var c = document.querySelector('#app .content');
      if (c) { c.classList.remove('route-in'); void c.offsetWidth; c.classList.add('route-in'); }
    }
    lastRoute = name;
  };
})();
