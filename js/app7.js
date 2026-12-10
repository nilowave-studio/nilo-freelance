/* Nilo Freelance v6: reliable in-app install prompt (native beforeinstallprompt on Android/Chrome,
   guided steps on iOS Safari and everywhere the native prompt is unavailable, hidden once installed)
   and the "under development" badge (top bar + About page). Nilowave theme lives in css/theme.css. */
(function () {
  var U = NiloUI, I = NiloI18n, acts = U.acts, t = U.t, esc = U.esc;

  /* ---------- v6 strings (all 8 languages) ---------- */
  I.add('en', {
    installApp: 'Install Nilo Freelance', installFast: 'Free, works offline, no account needed.',
    installNow: 'Install', installHow: 'How to install', gotIt: 'Got it',
    iosStep1: 'In Safari, tap the Share button (the square with an arrow pointing up).',
    iosStep2: 'Scroll down and tap "Add to Home Screen".',
    iosStep3: 'Tap "Add" at the top - the app appears on your home screen.',
    genStep1: 'Open your browser menu (the three dots).',
    genStep2: 'Tap "Install app" or "Add to Home screen".',
    genStep3: 'Confirm - the app appears on your home screen.',
    devBadge: 'Under development'
  });
  I.add('ar', {
    installApp: 'ثبّت Nilo Freelance', installFast: 'مجاني، يعمل أوفلاين، ومن غير حساب.',
    installNow: 'تثبيت', installHow: 'كيفية التثبيت', gotIt: 'فهمت',
    iosStep1: 'في سفاري، اضغط زر المشاركة (مربع بداخله سهم لأعلى).',
    iosStep2: 'مرّر لأسفل واختر «إضافة إلى الشاشة الرئيسية».',
    iosStep3: 'اضغط «إضافة» في الأعلى - سيظهر التطبيق على شاشتك الرئيسية.',
    genStep1: 'افتح قائمة المتصفح (النقاط الثلاث).',
    genStep2: 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
    genStep3: 'أكّد - سيظهر التطبيق على شاشتك الرئيسية.',
    devBadge: 'قيد التطوير'
  });
  I.add('fr', {
    installApp: 'Installer Nilo Freelance', installFast: 'Gratuit, hors ligne, sans compte.',
    installNow: 'Installer', installHow: 'Comment installer', gotIt: 'Compris',
    iosStep1: 'Dans Safari, touchez le bouton Partager (le carré avec une flèche vers le haut).',
    iosStep2: 'Faites défiler et touchez « Sur l\u2019écran d\u2019accueil ».',
    iosStep3: 'Touchez « Ajouter » en haut - l\u2019app apparaît sur votre écran d\u2019accueil.',
    genStep1: 'Ouvrez le menu du navigateur (les trois points).',
    genStep2: 'Touchez « Installer l\u2019application » ou « Ajouter à l\u2019écran d\u2019accueil ».',
    genStep3: 'Confirmez - l\u2019app apparaît sur votre écran d\u2019accueil.',
    devBadge: 'En développement'
  });
  I.add('es', {
    installApp: 'Instalar Nilo Freelance', installFast: 'Gratis, funciona sin conexión, sin cuenta.',
    installNow: 'Instalar', installHow: 'Cómo instalar', gotIt: 'Entendido',
    iosStep1: 'En Safari, toca el botón Compartir (el cuadrado con una flecha hacia arriba).',
    iosStep2: 'Baja y toca "Añadir a pantalla de inicio".',
    iosStep3: 'Toca "Añadir" arriba - la app aparece en tu pantalla de inicio.',
    genStep1: 'Abre el menú del navegador (los tres puntos).',
    genStep2: 'Toca "Instalar app" o "Añadir a pantalla de inicio".',
    genStep3: 'Confirma - la app aparece en tu pantalla de inicio.',
    devBadge: 'En desarrollo'
  });
  I.add('de', {
    installApp: 'Nilo Freelance installieren', installFast: 'Kostenlos, offline nutzbar, ohne Konto.',
    installNow: 'Installieren', installHow: 'So installieren Sie', gotIt: 'Verstanden',
    iosStep1: 'Tippen Sie in Safari auf die Teilen-Taste (Quadrat mit Pfeil nach oben).',
    iosStep2: 'Scrollen Sie nach unten und tippen Sie auf "Zum Home-Bildschirm".',
    iosStep3: 'Tippen Sie oben auf "Hinzufügen" - die App erscheint auf Ihrem Home-Bildschirm.',
    genStep1: 'Öffnen Sie das Browser-Menü (die drei Punkte).',
    genStep2: 'Tippen Sie auf "App installieren" oder "Zum Startbildschirm hinzufügen".',
    genStep3: 'Bestätigen - die App erscheint auf Ihrem Startbildschirm.',
    devBadge: 'In Entwicklung'
  });
  I.add('tr', {
    installApp: 'Nilo Freelance\u2019ı yükle', installFast: 'Ücretsiz, çevrimdışı çalışır, hesap gerekmez.',
    installNow: 'Yükle', installHow: 'Nasıl yüklenir', gotIt: 'Anladım',
    iosStep1: 'Safari\u2019de Paylaş düğmesine (yukarı ok çıkan kare) dokunun.',
    iosStep2: 'Aşağı kaydırın ve "Ana Ekrana Ekle"ye dokunun.',
    iosStep3: 'Üstte "Ekle"ye dokunun - uygulama ana ekranınızda görünür.',
    genStep1: 'Tarayıcı menüsünü açın (üç nokta).',
    genStep2: '"Uygulamayı yükle" veya "Ana ekrana ekle"ye dokunun.',
    genStep3: 'Onaylayın - uygulama ana ekranınızda görünür.',
    devBadge: 'Geliştiriliyor'
  });
  I.add('hi', {
    installApp: 'Nilo Freelance इंस्टॉल करें', installFast: 'मुफ़्त, ऑफ़लाइन काम करता है, कोई अकाउंट नहीं।',
    installNow: 'इंस्टॉल करें', installHow: 'कैसे इंस्टॉल करें', gotIt: 'समझ गया',
    iosStep1: 'Safari में शेयर बटन (ऊपर तीर वाला चौकोर) दबाएं।',
    iosStep2: 'नीचे स्क्रॉल करें और "होम स्क्रीन पर जोड़ें" दबाएं।',
    iosStep3: 'ऊपर "जोड़ें" दबाएं - ऐप आपकी होम स्क्रीन पर दिखेगा।',
    genStep1: 'ब्राउज़र मेनू (तीन बिंदु) खोलें।',
    genStep2: '"ऐप इंस्टॉल करें" या "होम स्क्रीन पर जोड़ें" दबाएं।',
    genStep3: 'पुष्टि करें - ऐप आपकी होम स्क्रीन पर दिखेगा।',
    devBadge: 'विकास के तहत'
  });
  I.add('ur', {
    installApp: 'Nilo Freelance انسٹال کریں', installFast: 'مفت، آف لائن کام کرتا ہے، کوئی اکاؤنٹ نہیں۔',
    installNow: 'انسٹال کریں', installHow: 'انسٹال کرنے کا طریقہ', gotIt: 'سمجھ گیا',
    iosStep1: 'Safari میں شیئر بٹن (اوپر تیر والا خانہ) دبائیں۔',
    iosStep2: 'نیچے سکرول کریں اور "ہوم اسکرین پر شامل کریں" دبائیں۔',
    iosStep3: 'اوپر "شامل کریں" دبائیں - ایپ آپ کی ہوم اسکرین پر ظاہر ہوگی۔',
    genStep1: 'براؤزر مینیو (تین نقطے) کھولیں۔',
    genStep2: '"ایپ انسٹال کریں" یا "ہوم اسکرین پر شامل کریں" دبائیں۔',
    genStep3: 'تصدیق کریں - ایپ آپ کی ہوم اسکرین پر ظاہر ہوگی۔',
    devBadge: 'زیرِ ترقی'
  });

  /* ---------- Install prompt ---------- */
  var DISMISS_KEY = 'nilo-install-dismissed', INSTALLED_KEY = 'nilo-installed';
  var deferred = null, nativeSeen = false;

  function isInstalled() {
    try {
      if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return true;
      if (window.navigator.standalone === true) return true;
      if (localStorage.getItem(INSTALLED_KEY) === '1') return true;
    } catch (e) {}
    return false;
  }
  var DISMISS_DAYS = 60;
  function isDismissed() {
    try {
      var v = localStorage.getItem(DISMISS_KEY);
      if (!v) return false;
      if (v === '1') return true;
      var ts = parseInt(v, 10);
      if (!isFinite(ts)) return false;
      return (Date.now() - ts) < DISMISS_DAYS * 864e5;
    } catch (e) { return false; }
  }
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (ua.indexOf('Macintosh') > 0 && 'ontouchend' in document);
  }

  function hideBanner() {
    var b = document.getElementById('install-banner'); if (b) b.remove();
    document.body.classList.remove('has-install');
  }

  function showBanner() {
    if (!installArmed) { installWanted = true; return false; } /* nothing before the first tap or 15s */
    if (/^#\/(pview|portal|brief|print)\//.test(location.hash)) return false; /* v9.1: never on shared/print pages */
    if (isInstalled() || isDismissed()) return false;
    var m = document.getElementById('modal');
    if (m && m.classList.contains('open')) return false;
    if (document.getElementById('install-banner')) return true;
    var b = document.createElement('div');
    b.id = 'install-banner'; b.className = 'install-banner'; b.setAttribute('role', 'dialog');
    b.innerHTML =
      '<div class="ib-text"><b>' + esc(t('installApp')) + '</b><small>' + esc(t('installFast')) + '</small></div>' +
      '<button type="button" class="btn primary small" data-act="install-now">' + esc(t('installNow')) + '</button>' +
      '<button type="button" class="ib-x" data-act="install-dismiss" aria-label="close">×</button>';
    document.body.appendChild(b);
    document.body.classList.add('has-install');
    return true;
  }

  /* The banner is created when the browser offers an install prompt, which can
     happen before the saved language is loaded. Redraw it when the app language
     is applied. */
  U.refreshInstallBanner = function () {
    var b = document.getElementById('install-banner');
    if (!b) return;
    var txt = b.querySelector('.ib-text');
    if (txt) txt.innerHTML = '<b>' + esc(t('installApp')) + '</b><small>' + esc(t('installFast')) + '</small>';
    var now = b.querySelector('[data-act="install-now"]');
    if (now) now.textContent = t('installNow');
  };

  acts['install-dismiss'] = function () {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {}
    hideBanner();
  };

  acts['install-now'] = function () {
    if (deferred) {
      var d = deferred; deferred = null;
      d.prompt();
      if (d.userChoice && d.userChoice.then) d.userChoice.then(function (r) { if (r && r.outcome === 'accepted') hideBanner(); });
      return;
    }
    var steps = (isIOS() ? ['iosStep1', 'iosStep2', 'iosStep3'] : ['genStep1', 'genStep2', 'genStep3'])
      .map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('');
    hideBanner();
    U.modal(t('installHow'), '<ol class="ib-steps">' + steps + '</ol>', function () {}, { submitLabel: t('gotIt'), noFocus: true });
  };

  window.addEventListener('hashchange', function () { if (/^#\/(pview|portal|brief|print)\//.test(location.hash)) hideBanner(); });
  /* A banner on the first paint reads as an ad. Wait for one real interaction
     (a tap or a key) or fifteen seconds, whichever
     comes first, and only then put it up. */
  var installArmed = false, installWanted = false;
  function armInstall() {
    if (installArmed) return;
    installArmed = true;
    if (installWanted) showBanner();
  }
  ['pointerdown', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, armInstall, { once: true, passive: true });
  });
  setTimeout(armInstall, 15000);
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e; nativeSeen = true; installWanted = true;
    if (installArmed) showBanner();
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    try { localStorage.setItem(INSTALLED_KEY, '1'); } catch (e) {}
    hideBanner();
  });


  /* ---------- v6 motion: count-up stats, goal-bar fill (skipped under reduced motion) ---------- */
  function reducedMotion() {
    try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function animateStats() {
    if (reducedMotion()) return;
    document.querySelectorAll('.content .stat b').forEach(function (el) {
      if (el.dataset.anim) return; el.dataset.anim = '1';
      var text = el.textContent, finals = [], orig = [];
      text.replace(/[\d,]+(\.\d+)?/g, function (m) { orig.push(m); finals.push(parseFloat(m.replace(/,/g, ''))); });
      if (!finals.length) return;
      var start = null, dur = 850;
      function fmt(v, o) { var d = (o.split('.')[1] || '').length; return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
      function frame(ts) {
        if (!start) start = ts;
        var k = Math.min(1, (ts - start) / dur), e = 1 - Math.pow(1 - k, 3), i = 0;
        el.textContent = text.replace(/[\d,]+(\.\d+)?/g, function () { var v = finals[i] * e; return fmt(v, orig[i++]); });
        if (k < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    document.querySelectorAll('.content .bar i').forEach(function (el) {
      if (el.dataset.anim) return; el.dataset.anim = '1';
      var w = el.style.width || '0%';
      el.style.transition = 'none'; el.style.width = '0';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.style.transition = 'width .9s cubic-bezier(.2,.7,.2,1)';
          el.style.width = w;
        });
      });
    });
  }

  /* Hook renders: banner shortly after first load so the app opens first. */
  var prevAfter = U.afterRender;
  U.afterRender = function (name, parts) {
    if (prevAfter) prevAfter(name, parts);
    animateStats();
  };
  setTimeout(showBanner, 1800);

  window.NiloInstall = { show: showBanner, hide: hideBanner, isInstalled: isInstalled, isIOS: isIOS, reducedMotion: reducedMotion, native: function () { return nativeSeen; } };
})();
