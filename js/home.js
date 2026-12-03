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
  /* Full-screen Nile waves: one fixed layer behind the whole screen (added to <body> on the home route only).
     Each layer is a repeating sine path twice the screen wide that slides by exactly half its width, so the loop is seamless. */
  function wavePath(y, amp, period) {
    var d = 'M0 ' + y, n = Math.round(2880 / period);
    for (var i = 0; i < n; i++) d += (i === 0 ? ' q' + period / 4 + ' ' + (-amp) + ' ' + period / 2 + ' 0' : ' t' + period / 2 + ' 0');
    return d;
  }
  var WLAYERS = [[120, 34, 480, '#3f7d8c', 'nb-a', 60, 1.6], [300, 46, 720, '#c9a24b', 'nb-b', 80, 1.4], [480, 30, 360, '#e8d5a3', 'nb-c', 52, 1.2], [640, 52, 960, '#3f7d8c', 'nb-a', 95, 1.6], [770, 36, 540, '#c9a24b', 'nb-b', 70, 1.4]];
  var BG_HTML = WLAYERS.map(function (w, i) {
    return '<svg class="nb-l ' + w[4] + '" style="--nb-dur:' + w[5] + 's;' + (i % 2 ? 'animation-direction:reverse;' : '') + '" viewBox="0 0 2880 800" preserveAspectRatio="none" aria-hidden="true"><path d="' + wavePath(w[0], w[1], w[2]) + '" fill="none" stroke="' + w[3] + '" stroke-width="' + w[6] + '" vector-effect="non-scaling-stroke"/></svg>';
  }).join('');
  function syncBg(on) {
    var el = document.getElementById('nh-bg');
    if (on && !el) { el = document.createElement('div'); el.id = 'nh-bg'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = BG_HTML; document.body.appendChild(el); }
    else if (!on && el) el.remove();
  }
  var MARK = '<svg class="nh-mark" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="10" fill="#C9A24B"/><path d="M6 40c6-6 12-6 18 0s12 6 18 0 12-6 16 0" fill="none" stroke="#C9A24B" stroke-width="3.5" stroke-linecap="round"/><path d="M6 50c6-6 12-6 18 0s12 6 18 0 12-6 16 0" fill="none" stroke="#C9A24B" stroke-width="3.5" stroke-linecap="round" opacity=".55"/></svg>';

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
      '</section>';
    h += '<div class="nh-stats"><div><b>' + U.nd(D.LANGS.length) + '</b><small>' + esc(t('homeStatLangs')) + '</small></div>' +
      '<div><b>' + U.nd(D.CURRENCIES.length) + '</b><small>' + esc(t('homeStatCur')) + '</small></div>' +
      '<div><b>' + U.nd(100) + '%</b><small>' + esc(t('homeStatOff')) + '</small></div></div>';
    h += '<p class="nh-kicker nh-k2">' + esc(t('homeDaily')) + '</p>' +
      '<div class="cards">' + TOOLS.map(function (c) {
        return '<a class="card click nh-card" href="' + c[0] + '"><div class="linkcard">' + U.icon(c[1]) + '<div><h3>' + esc(t(c[2])) + '</h3><small>' + esc(t(c[3])) + '</small></div></div></a>';
      }).join('') + '</div>';
    h += '<footer class="nh-end"><div class="nh-end-brand">' + MARK + '<b>Nilowave Studio</b></div>' +
      '<p class="nh-end-tag">' + esc(t('homeKicker')) + '</p>' +
      '<p class="nh-end-txt">' + esc(t('homeEnd')) + '</p>' +
      '<div class="nh-links">' +
      '<a class="nh-link" href="https://nilowave.pages.dev" target="_blank" rel="noopener">' + U.icon('globe') + '<span><b>' + esc(t('homeVisit')) + '</b><small>nilowave.pages.dev</small></span><i class="nh-arr" aria-hidden="true">\u2197</i></a>' +
      '<a class="nh-link" href="#/about">' + U.icon('info') + '<span><b>' + esc(t('homeAbout')) + '</b><small>Nilo Freelance ' + esc(D.VERSION) + '</small></span><i class="nh-arr" aria-hidden="true">\u203A</i></a>' +
      '</div></footer>';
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
    syncBg(name === 'home');
    if (name !== lastRoute && !reducedMotion()) {
      var c = document.querySelector('#app .content');
      if (c) { c.classList.remove('route-in'); void c.offsetWidth; c.classList.add('route-in'); }
    }
    lastRoute = name;
  };
})();
