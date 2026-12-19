/* Nilo Freelance UI. Vanilla JS, no build step, works offline. */
(function () {
  'use strict';
  var C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData;
  var $app = document.getElementById('app');
  var timerTick = null;

  function st() { return S.state; }
  function L() { var l = st().settings.lang; return DT.LOCALES[l] ? l : 'ar'; }
  function isRtl(l) { return I.isRTL(l || L()); }
  function dl(l, s) { return isRtl(l) ? C.localizeDigits(s, st().settings.digits) : s; }
  function t(k) { return I.t(k, L()); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* Wrap Latin/number runs in an LTR isolate so phones, emails and IBANs keep their order inside Arabic text. */
  function bi(s) {
    s = String(s == null ? '' : s);
    var re = /[A-Za-z0-9+@._\-\/&'#%]+(?:[ ,;:]+[A-Za-z0-9+@._\-\/&'#%]+)*/g, out = '', last = 0, m;
    while ((m = re.exec(s))) { out += esc(s.slice(last, m.index)) + '<bdi dir="ltr">' + esc(m[0]) + '</bdi>'; last = m.index + m[0].length; }
    return out + esc(s.slice(last));
  }
  function nd(str) { return C.localizeDigits(String(str), st().settings.digits); }
  function money(a, cur, lang) { return C.formatMoney(a, cur, lang || L(), st().settings.digits); }

  /* ---------- Panic: blind the screen, or lock the vault ---------- */
  var veiled = false;
  var savedTitle = '';
  function panic() {
    var seal = window.NiloSeal;
    if (seal && seal.isSealed && seal.isSealed() && !seal.isLocked()) { if (seal.lock) seal.lock(); return; }
    veiled = !veiled;
    /* The tab title names the section, and a tab bar or a screen share shows it even when the
       screen itself is blind. Keep the exact string and put it back when the veil lifts. */
    if (veiled) savedTitle = document.title;
    C.setVeil(veiled);
    document.documentElement.classList.toggle('veiled', veiled);
    render();
    if (veiled) document.title = 'Nilo Freelance';
    else if (savedTitle) { document.title = savedTitle; savedTitle = ''; }
  }
  function fmtDate(iso, lang) {
    if (!iso) return '';
    var p = String(iso).split('-');
    if (p.length !== 3) return String(iso);
    var lg = lang || L();
    var s;
    try {
      var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
      /* English says 19 Dec 2026: no number order to misread across markets.
         Every other language keeps its own numeric order. The PDF uses this
         same function, so the screen and the document can never disagree. */
      s = (lg === 'en')
        ? d.toLocaleDateString('en-GB-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' })
        : d.toLocaleDateString((DT.LOCALES[lg] || 'en-US') + '-u-nu-latn', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) { s = p[2] + '/' + p[1] + '/' + p[0]; }
    return dl(lg, s);
  }
  function monthName(key, lang) {
    var p = key.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, 1);
    var s = d.toLocaleDateString((DT.LOCALES[lang || L()] || 'en-US') + '-u-nu-latn', { month: 'long', year: 'numeric' });
    return dl(lang || L(), s);
  }
  var REDACT_CLIENTS = false;
  function clientName(id) { var c = S.find('clients', id); if (REDACT_CLIENTS) return c ? '•••' : '—'; return c ? c.name : '—'; }
  function projectName(id) { var p = S.find('projects', id); return p ? p.name : '—'; }
  function catLabel(k) { return I.S['cat_' + k] ? t('cat_' + k) : k; }
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }
  function icon(name) {
    var p = {
      car: '<path d="M3.5 16.5v-3.2c0-.8.3-1.5.8-2.1L6.3 8c.5-1 1.4-1.6 2.5-1.6h6.4c1.1 0 2 .6 2.5 1.6l2 3.2c.5.6.8 1.3.8 2.1v3.2"/><path d="M3.5 16.5h17v2h-3v-1.2H6.5v1.2h-3z"/><path d="M7 11h10"/>',
      home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
      users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c2 .6 3.2 2.4 3.5 5.2"/>',
      folder: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2.5h8a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
      doc: '<path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
      coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
      chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
      more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
      menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5L16 16"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h0M12 11v5"/>',
      plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
      play: '<path d="M7 4l13 8-13 8z"/>',
      sign: '<path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 17c1.5-3 2.5-3 3-1s1.5 1 3-1"/>',
      board: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/>',
      cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
      calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2M16 16h0"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
      share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 11l7.6-3.8M8.2 13l7.6 3.8"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
      lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
      eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
      sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19"/>'
    }[name] || '';
    return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }
  function niloMini(kind, size) {
  var S = 'stroke="#C9A24B" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"', F = ' fill="rgba(201,162,75,.2)"', N = ' fill="none"';
  var g = {
    book: '<path d="M32 14C26 9 17 9 10 11V38C17 36 26 36 32 41C38 36 47 36 54 38V11C47 9 38 9 32 14Z" ' + S + F + '/><path d="M32 14V41" ' + S + N + '/>',
    brief: '<rect x="11" y="18" width="42" height="26" rx="5" ' + S + F + '/><path d="M24 18v-3a4 4 0 014-4h8a4 4 0 014 4v3M11 30h42" ' + S + N + '/>',
    house: '<path d="M8 28L32 9L56 28" ' + S + N + '/><path d="M15 25V44H49V25" ' + S + F + '/><path d="M27 44V33h10v11" ' + S + N + '/>',
    car: '<path d="M4 38C3 38 2.5 36 3 34L5 30C6 28 8 28 10 27L24 25C28 21 33 19 38 19H44C49 19 53 22 57 25L60 26C62 27 62 30 62 33V36C62 37 61 38 60 38" ' + S + F + '/><circle cx="17" cy="38" r="5" fill="#0B1220" ' + S + N + '/><circle cx="49" cy="38" r="5" fill="#0B1220" ' + S + N + '/>'
  };
  return '<svg class="mini-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="' + size + '" height="' + size + '" style="width:' + size + 'px;height:' + size + 'px;min-width:' + size + 'px;display:block" aria-hidden="true">' + g[kind] + '<path d="M5 54c6-5 12-5 18 0s12 5 18 0 12-5 18 0" ' + S + N + ' opacity=".9"/></svg>';
}

var NILO_MARK = function (s) { return '<svg class="mini-logo" viewBox="0 0 48 48" width="' + s + '" height="' + s + '" aria-hidden="true"><circle cx="24" cy="20" r="9" fill="#c9a24b"/><path d="M4 34c5-6 9-6 14 0s9 6 14 0 9-6 12 0" fill="none" stroke="#3f7d8c" stroke-width="3" stroke-linecap="round"/><path d="M4 41c5-6 9-6 14 0s9 6 14 0 9-6 12 0" fill="none" stroke="#c9a24b" stroke-width="3" stroke-linecap="round" opacity=".65"/></svg>'; };
var LOGO = NILO_MARK(30);

  /* ---------- Layout ---------- */
  var NAV = [
    ['home', 'sun'], ['dashboard', 'home'], ['documents', 'doc'], ['proposals', 'doc'], ['agreements', 'sign'], ['time', 'clock'], ['money', 'coins'],
    ['clients', 'users'], ['projects', 'folder'], ['tasks', 'board'], ['calendar', 'cal'], ['leads', 'target'], ['briefs', 'sign'], ['dormant', 'clock'],
    ['subs', 'coins'], ['savings', 'coins'],
    ['focus', 'clock'], ['deadlines', 'cal'], ['sources', 'target'], ['raise', 'coins'], ['samples', 'globe'], ['lessons', 'doc'], ['vacation', 'sun'],
    ['team', 'users'],
    ['reports', 'chart'], ['tools', 'calc'], ['portfolio', 'globe'], ['howto', 'info'], ['settings', 'gear'], ['about', 'info']
  ];
  var MOBILE_NAV = ['documents', 'time', 'home', 'money']; /* v7.1: Home sits in the middle of the 5-tab bar */
  /* v5: sections of the app, used by the sidebar, the mobile drawer and search pages. */
  var NAV_GROUPS = [
    ['', ['home', 'dashboard']],
    ['grpWork', ['documents', 'proposals', 'agreements', 'time', 'focus', 'tasks', 'calendar', 'deadlines']],
    ['grpMoney', ['money', 'subs', 'savings', 'raise', 'reports']],
    ['clients', ['clients', 'projects', 'leads', 'briefs', 'dormant', 'sources']],
    ['more', ['tools', 'team', 'portfolio', 'samples', 'lessons', 'vacation']],
    ['', ['howto', 'settings', 'about']]
  ];
  function navGrouped(route, cls) {
    return NAV_GROUPS.map(function (g) {
      return (g[0] ? '<div class="nav-grp">' + esc(t(g[0])) + '</div>' : '') + g[1].map(function (k) {
        var n = NAV.filter(function (x) { return x[0] === k; })[0];
        return '<a class="' + cls + (route === k ? ' active' : '') + '" href="#/' + k + '">' + icon(n[1]) + '<span>' + t(k) + '</span></a>';
      }).join('');
    }).join('');
  }

  function applyLang() {
    var s = st().settings;
    /* Remembered outside IndexedDB so the next cold start can pick the language
       before the app state exists (boot.js reads this key synchronously). */
    try { localStorage.setItem('nilo-freelance-lang', s.lang || 'ar'); } catch (e) {}
    document.documentElement.lang = s.lang;
    document.documentElement.dir = isRtl(s.lang) ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('data-lang', s.lang);
    document.documentElement.setAttribute('data-theme', s.theme === 'light' ? 'light' : 'dark');
    document.title = C.isVeil() ? 'Nilo Freelance' : t('pageTitle');
    if (NiloUI.refreshInstallBanner) NiloUI.refreshInstallBanner();
  }

  function niloFooterRows(ar) {
    var T = function (a, e) { return ar ? a : e; };
    var ico = {
      ig: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>',
      tt: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M16.5 3h-2.7v11.2a2.6 2.6 0 1 1-2.2-2.6V9a5.2 5.2 0 1 0 4.9 5.2V8.6a6 6 0 0 0 3.5 1.1V7.1a3.4 3.4 0 0 1-3.5-3.4z"/></svg>',
      yt: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M21.6 7.6a2.5 2.5 0 0 0-1.8-1.8C18.2 5.4 12 5.4 12 5.4s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.6 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.4 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.4zM10 15.1V8.9l5.2 3.1z"/></svg>',
      pin: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M12.2 2C7 2 4.3 5.4 4.3 8.8c0 1.7 1 3.8 2.5 4.4.3.1.4 0 .5-.2l.3-1.2c0-.1 0-.2-.1-.3a3.6 3.6 0 0 1-.8-2.3c0-2.3 1.7-4.4 4.7-4.4 2.6 0 4.4 1.7 4.4 4.1 0 2.8-1.4 4.9-3.3 4.9-1 0-1.8-.9-1.6-1.9l.5-2.1c.2-.7.2-1.3 0-1.7-.2-.4-.6-.7-1.1-.7-.9 0-1.7 1-1.7 2.2 0 .8.3 1.4.3 1.4l-1.1 4.8c-.2 1-.1 2.3 0 3.2h.1c.1 0 1.3-1.6 1.7-2.6l.6-2.1c.4.7 1.4 1.2 2.5 1.2 3 0 5-2.7 5-6.3C18.8 4.5 16.2 2 12.2 2z"/></svg>'
    };
    var soc = [['ig', 'https://www.instagram.com/nilowave.studio/', 'Instagram'], ['tt', 'https://www.tiktok.com/@nilowave.studio', 'TikTok'], ['yt', 'https://www.youtube.com/@Nilowave', 'YouTube'], ['pin', 'https://www.pinterest.com/nilowave/', 'Pinterest']]
      .map(function (s) { return '<a href="' + s[1] + '" target="_blank" rel="noopener" aria-label="Nilowave on ' + s[2] + '" title="' + s[2] + '">' + ico[s[0]] + '</a>'; }).join('');
    var stores = [['https://nilowave.gumroad.com/', 'Gumroad'], ['https://payhip.com/Nilowave', 'Payhip'], ['https://ko-fi.com/nilowave', 'Ko-fi']]
      .map(function (s) { return '<a href="' + s[0] + '" target="_blank" rel="noopener">' + s[1] + '</a>'; }).join('');
    var legal = [['https://nilowave.pages.dev/privacy/', T('الخصوصية', 'Privacy')], ['https://nilowave.pages.dev/terms/', T('الشروط', 'Terms')], ['https://nilowave.pages.dev/refunds/', T('الاسترداد', 'Refunds')], ['https://nilowave.pages.dev/cookies/', T('الكوكيز', 'Cookies')]]
      .map(function (s) { return '<a href="' + s[0] + '" target="_blank" rel="noopener">' + s[1] + '</a>'; }).join('');
    return '<div class="af-social" aria-label="Nilowave on social media">' + soc + '</div>'
      + '<div class="af-stores" aria-label="Nilowave stores">' + stores + '</div>'
      + '<p class="af-copy">' + T('© 2026 نايلو ويف · استوديو منتجات رقمية', '© 2026 Nilowave · A digital products studio') + '</p>'
      + '<p class="af-operator">' + T('نايلو ويف استوديو مستقل يديره محمد عبد الرحيم، القاهرة، مصر', 'Nilowave is an independent studio operated by Mohamed AbdelRaheem, Cairo, Egypt') + ' · <a href="mailto:nilowave.studio@outlook.com">nilowave.studio@outlook.com</a></p>'
      + '<nav class="af-policy" aria-label="' + T('قانوني', 'Legal') + '">' + legal + '</nav>';
  }
  function footHtml() {
    var ar = document.documentElement.lang === 'ar';
    return '<footer class="afoot"><div class="af-art" aria-hidden="true"><svg viewBox="0 0 1440 160" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="af-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#e8c876" stop-opacity=".8"/><stop offset=".45" stop-color="#c9a24b" stop-opacity=".3"/><stop offset="1" stop-color="#c9a24b" stop-opacity="0"/></radialGradient></defs><circle cx="720" cy="96" r="70" fill="url(#af-glow)"/><circle cx="720" cy="96" r="24" fill="#c9a24b"/><path d="M0 104C180 78 300 128 480 106S780 80 960 104S1260 130 1440 100V160H0Z" fill="#3f7d8c" opacity=".26"/><path d="M0 122C160 100 320 140 500 122S820 98 1000 120S1300 142 1440 118V160H0Z" fill="#3f7d8c" opacity=".45"/><path d="M0 138C200 118 360 152 560 138S900 116 1100 136S1340 152 1440 134V160H0Z" fill="#c9a24b" opacity=".32"/><path d="M0 150C220 134 420 162 640 152S1000 132 1200 150S1380 160 1440 148V160H0Z" fill="var(--af-base,#0b1220)"/></svg></div><div class="af-body"><span class="af-brand">' + niloMini('brief', 26) + '<b>Nilo Freelance</b></span><p class="af-tag">' + esc(t('tagline')) + '</p><p class="af-by">' + (ar ? 'من' : 'by') + ' <a href="https://nilowave.pages.dev/" target="_blank" rel="noopener">Nilowave Studio</a> · v' + (NiloData.VERSION || '') + '</p></div>' + niloFooterRows(document.documentElement.lang === 'ar') + '</footer>';
  }
  function shell(route, inner) {
    var searchLink = '<a class="nav-item' + (route === 'search' ? ' active' : '') + '" href="#/search">' + icon('search') + '<span>' + t('search') + '</span></a>';
    var side = searchLink + navGrouped(route, 'nav-item');
    var bottom = MOBILE_NAV.map(function (k) {
      var n = NAV.filter(function (x) { return x[0] === k; })[0];
      return '<a class="tab' + (k === 'home' ? ' tab-home' : '') + (route === k ? ' active' : '') + '" href="#/' + k + '">' + icon(n[1]) + '<span>' + t(I.S[k + '_s'] ? k + '_s' : k) + '</span></a>';
    }).join('') + '<a class="tab' + (MOBILE_NAV.indexOf(route) < 0 ? ' active' : '') + '" href="#/more">' + icon('more') + '<span>' + t('more') + '</span></a>';
    return '<div class="layout"><aside class="side"><div class="brand">' + LOGO + '<div><b>Nilo Freelance</b><small>Nilowave</small></div><button type="button" class="iconbtn panic-btn side-panic" data-act="panic" aria-label="' + esc(t('panicLabel')) + '" title="' + esc(t('panicLabel')) + '">' + icon(veiled ? 'eye' : 'lock') + '</button></div><nav>' + side + '</nav>' +
      '<div class="side-foot"><div class="sf-label">' + esc(t('sfApps')) + '</div>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/nilo-finishes/" target="_blank" rel="noopener">' + icon('calc') + '<span><b>Nilo Finishes</b><small>' + esc(t('sfFinishesSub')) + '</small></span></a>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/nilo-courses/" target="_blank" rel="noopener">' + icon('play') + '<span><b>Nilo Courses</b><small>' + esc(t('sfCoursesSub')) + '</small></span></a>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/tools/hieroglyph-name" target="_blank" rel="noopener">' + icon('sun') + '<span><b>' + (document.documentElement.lang === 'ar' ? 'اكتب اسمك بالهيروغليفي' : 'Write your name in hieroglyphs') + '</b><small>' + (document.documentElement.lang === 'ar' ? 'أداة مجانية' : 'Free tool') + '</small></span></a>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/ar/tools/egypt-map/" target="_blank" rel="noopener">' + icon('sun') + '<span><b>' + (document.documentElement.lang === 'ar' ? 'مصر عبر العصور' : 'Egypt Through the Ages') + '</b><small>' + (document.documentElement.lang === 'ar' ? 'خريطة تفاعلية مجانية' : 'Free interactive map') + '</small></span></a>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/nilo-cars/" target="_blank" rel="noopener">' + icon('car') + '<span><b>Nilo Cars</b><small>' + (document.documentElement.lang === 'ar' ? 'تطبيق شامل لصاحب السيارة' : 'All-in-one car owner app') + '</small></span></a>' +
        '<div class="sf-brand">Nilowave Studio<span class="sf-tag">' + esc(t('tagline')) + '</span></div></div></aside>' +
      '<main class="main"><header class="top"><div class="brand-m">' + LOGO + '<b>Nilo Freelance</b></div><span class="grow"></span>' +
      '<a class="iconbtn" href="#/search" aria-label="' + esc(t('search')) + '">' + icon('search') + '</a>' +
      '<button type="button" class="iconbtn panic-btn" data-act="panic" aria-label="' + esc(t('panicLabel')) + '">' + icon(veiled ? 'eye' : 'lock') + '</button>' +
      '<button type="button" class="iconbtn" data-act="v5-menu" aria-label="' + esc(t('menu')) + '">' + icon('menu') + '</button></header>' +
      (veiled ? '<div class="veil-note">' + esc(t('panicVeiled')) + '</div>' : '') + '<div class="content">' + inner + footHtml() + '</div></main>' +
      '<nav class="tabbar">' + bottom + '</nav>' +
      '<div class="drawer-wrap" id="v5-drawer"><div class="drawer-bg" data-act="v5-menu-close"></div><aside class="drawer">' +
      '<div class="drawer-h"><div class="brand-m">' + LOGO + '<b>Nilo Freelance</b></div><span class="grow"></span>' +
      '<button type="button" class="iconbtn" data-act="v5-menu-close" aria-label="' + esc(t('close')) + '">×</button></div>' +
      '<a class="dsearch" href="#/search">' + icon('search') + '<span>' + esc(t('searchAll')) + '</span></a>' +
      '<nav>' + navGrouped(route, 'd-item') + '</nav>' +
      '<div class="side-foot"><div class="sf-label">' + esc(t('sfApps')) + '</div>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/nilo-finishes/" target="_blank" rel="noopener">' + icon('calc') + '<span><b>Nilo Finishes</b><small>' + esc(t('sfFinishesSub')) + '</small></span></a>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/nilo-courses/" target="_blank" rel="noopener">' + icon('play') + '<span><b>Nilo Courses</b><small>' + esc(t('sfCoursesSub')) + '</small></span></a>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/tools/hieroglyph-name" target="_blank" rel="noopener">' + icon('sun') + '<span><b>' + (document.documentElement.lang === 'ar' ? 'اكتب اسمك بالهيروغليفي' : 'Write your name in hieroglyphs') + '</b><small>' + (document.documentElement.lang === 'ar' ? 'أداة مجانية' : 'Free tool') + '</small></span></a>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/ar/tools/egypt-map/" target="_blank" rel="noopener">' + icon('sun') + '<span><b>' + (document.documentElement.lang === 'ar' ? 'مصر عبر العصور' : 'Egypt Through the Ages') + '</b><small>' + (document.documentElement.lang === 'ar' ? 'خريطة تفاعلية مجانية' : 'Free interactive map') + '</small></span></a>' +
        '<a class="sf-link" href="https://nilowave.pages.dev/nilo-cars/" target="_blank" rel="noopener">' + icon('car') + '<span><b>Nilo Cars</b><small>' + (document.documentElement.lang === 'ar' ? 'تطبيق شامل لصاحب السيارة' : 'All-in-one car owner app') + '</small></span></a>' +
        '<div class="sf-brand">Nilowave Studio<span class="sf-tag">' + esc(t('tagline')) + '</span></div></div></aside></div></div>';
  }

  /* ---------- Modal ---------- */
  function modal(title, bodyHtml, onSubmit, opts) {
    opts = opts || {};
    var host = document.getElementById('modal');
    host.innerHTML = '<div class="backdrop"></div><form class="sheet" novalidate><div class="sheet-h"><h3>' + esc(title) + '</h3><button type="button" class="x" data-close aria-label="' + esc(t('close')) + '">×</button></div>' +
      '<div class="sheet-b">' + bodyHtml + '</div><div class="sheet-f">' +
      (opts.onDelete ? '<button type="button" class="btn danger" data-del>' + t('delete') + '</button>' : '') +
      '<span class="grow"></span><button type="button" class="btn ghost" data-close>' + t('cancel') + '</button><button type="submit" class="btn primary">' + (opts.submitLabel || t('save')) + '</button></div></form>';
    host.classList.add('open');
    if (window.NiloSound) NiloSound.play('open');
    var form = host.querySelector('form');
    var okClose = false;
    function close() { host.classList.remove('open'); host.innerHTML = ''; if (window.NiloSound && !okClose) NiloSound.play('close'); }
    host.querySelector('.backdrop').onclick = close;
    Array.prototype.forEach.call(host.querySelectorAll('[data-close]'), function (b) { b.onclick = close; });
    if (opts.onDelete) host.querySelector('[data-del]').onclick = function () { if (confirm(t('confirmDelete'))) { opts.onDelete(); close(); } };
    form.onsubmit = function (e) {
      e.preventDefault();
      var fd = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) return;
        fd[el.name] = el.type === 'checkbox' ? el.checked : el.value;
      });
      var err = onSubmit(fd, form);
      if (err) { toast(err); if (window.NiloSound) NiloSound.play('error'); return; }
      okClose = true;
      if (window.NiloSound) NiloSound.play('success');
      close();
    };
    var first = form.querySelector('input:not([type=hidden]),select,textarea');
    if (first && !opts.noFocus) setTimeout(function () { try { first.focus(); } catch (e) {} }, 50);
    return close;
  }
  function f(label, html, cls) { return '<label class="fld ' + (cls || '') + '"><span>' + label + '</span>' + html + '</label>'; }
  function inp(name, val, type, extra) {
    var x = extra || '';
    if (type === 'number') { type = 'text'; if (!/inputmode=/.test(x)) x += ' inputmode="decimal"'; }
    return '<input name="' + name + '" type="' + (type || 'text') + '" value="' + esc(val == null ? '' : val) + '" ' + x + '>';
  }
  function sel(name, opts, val) {
    return '<select name="' + name + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function curOpts() { var b = st().settings.baseCurrency; return [b].concat(C.CURRENCIES.filter(function (c) { return c !== b; })).map(function (c) { return [c, c]; }); }

  /* ---------- Views ---------- */
  var views = {};
  var dashHooks = []; /* v8: modules add dashboard cards here (retainers, trends). */

  function emptyBox(msg) { return '<div class="empty"><p>' + esc(msg) + '</p></div>'; }
  function stat(label, val, cls, sub) { return '<div class="stat ' + (cls || '') + '"><small>' + esc(label) + '</small><b>' + esc(val) + '</b><em>' + esc(sub || '') + '</em></div>'; }

  views.dashboard = function () {
    var s = st(), month = C.todayISO().slice(0, 7);
    var rep = C.monthlyReport(s, month);
    var base = s.settings.baseCurrency;
    var unpaid = {}, unpaidCount = 0, overdue = 0;
    s.documents.forEach(function (d) {
      if (d.type !== 'invoice') return;
      var tt = C.docTotals(d), es = C.effectiveStatus(d);
      if (es === 'draft' || tt.due <= 0) return;
      unpaid[d.currency] = C.round2((unpaid[d.currency] || 0) + tt.due); unpaidCount++;
      if (es === 'overdue') overdue++;
    });
    var unpaidTxt = Object.keys(unpaid).map(function (c) { return money(unpaid[c], c); }).join(' + ') || money(0, base);
    var empty = !s.clients.length && !s.documents.length && !s.transactions.length;
    var run = runningEntry();
    var recent = s.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var h = '<h1>' + t('dashboard') + '</h1>';
    if (empty) h += '<div class="card welcome"><h3>' + t('welcomeTitle') + '</h3><p>' + t('welcomeText') + '</p><div class="row"><a class="btn primary" href="#/settings">' + t('goSettings') + '</a><button class="btn ghost" data-act="sample">' + t('sampleData') + '</button></div></div>';
    h += '<div class="stats">' +
      stat(t('totalIn'), money(rep.incomeBase, base), 'in', t('thisMonth')) +
      stat(t('totalOut'), money(rep.expenseBase, base), 'out', t('thisMonth')) +
      stat(t('net'), money(rep.net, base), rep.net >= 0 ? 'in' : 'out', t('thisMonth')) +
      stat(t('unpaidInvoices'), unpaidTxt, overdue ? 'warn' : '', unpaidCount ? nd(unpaidCount) + (overdue ? ' · ' + t('overdue') + ' ' + nd(overdue) : '') : '') + '</div>';
    h += dashExtras(rep);
    dashHooks.forEach(function (fn) { try { h += fn(); } catch (e) {} });
    h += '<div class="grid2"><div class="card"><div class="card-h"><h3>' + t('timer') + '</h3></div>' + timerCard(run) + '<p class="muted">' + t('hoursThisMonth') + ': <b>' + nd(C.formatHours(rep.totalHours)) + '</b></p></div>' +
      '<div class="card"><div class="card-h"><h3>' + t('recent') + '</h3></div>' +
      (recent.length ? '<ul class="list">' + recent.slice(0, 6).map(function (x) {
        return '<li><span class="dot ' + x.kind + '"></span><span class="grow">' + esc(x.note || (x.kind === 'income' ? t('income') : catLabel(x.category))) + '</span><b class="' + x.kind + '">' + (x.kind === 'income' ? '+' : '−') + money(x.amount, x.currency) + '</b><small>' + fmtDate(x.date) + '</small></li>';
      }).join('') + '</ul>' : '<p class="muted">' + t('noTx') + '</p>') + '</div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('yearOverview') + '</h3></div>' + yearChart(new Date().getFullYear()) + '</div>';
    return shell('dashboard', h);
  };

  function dashExtras(rep) {
    var s = st(), today = C.todayISO(), h = '', goal = Number(s.settings.goalMonthly) || 0;
    if (goal > 0) {
      var pct = Math.min(100, Math.round(rep.incomeBase / goal * 100));
      h += '<div class="card"><div class="card-h"><h3>' + t('goal') + '</h3><b>' + nd(pct) + '%</b></div><div class="bar"><i style="width:' + pct + '%"></i></div><p class="muted">' + money(rep.incomeBase, s.settings.baseCurrency) + ' / ' + money(goal, s.settings.baseCurrency) + '</p></div>';
    }
    var late = s.documents.filter(function (d) { return d.type === 'invoice' && C.effectiveStatus(d) === 'overdue'; }).sort(function (a, b) { return a.dueDate < b.dueDate ? -1 : 1; });
    var fu = (s.leads || []).filter(function (l) { return l.stage !== 'won' && l.stage !== 'lost' && l.followUp && l.followUp <= today; });
    var soon = C.addDays(today, 7);
    var tasks = (s.tasks || []).filter(function (x) { return x.status !== 'done' && x.due && x.due <= soon; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    var cards = '';
    if (late.length) cards += '<div class="card"><div class="card-h"><h3>' + t('needsReminder') + '</h3><span class="chip s-overdue">' + nd(late.length) + '</span></div><ul class="list">' + late.slice(0, 5).map(function (d) {
      return '<li><span class="grow"><b>' + nd(esc(d.number)) + '</b> · ' + esc(clientName(d.clientId)) + '<small>' + nd(C.daysBetween(d.dueDate, today)) + ' ' + t('daysLate') + '</small></span><b>' + money(C.docTotals(d).due, d.currency) + '</b><button class="btn small ghost" data-act="share-doc" data-id="' + d.id + '" data-mode="reminder">' + t('remind') + '</button></li>';
    }).join('') + '</ul></div>';
    if (fu.length) cards += '<div class="card"><div class="card-h"><h3>' + t('followUpsDue') + '</h3><a href="#/leads">' + t('view') + '</a></div><ul class="list">' + fu.slice(0, 5).map(function (l) { return '<li><span class="grow">' + esc(l.name) + '</span><small>' + fmtDate(l.followUp) + '</small></li>'; }).join('') + '</ul></div>';
    if (tasks.length) cards += '<div class="card"><div class="card-h"><h3>' + t('tasksSoon') + '</h3><a href="#/tasks">' + t('view') + '</a></div><ul class="list">' + tasks.slice(0, 5).map(function (x) { return '<li><span class="grow">' + esc(x.title) + '<small>' + esc(projectName(x.projectId)) + '</small></span><small class="' + (x.due < today ? 'late' : '') + '">' + fmtDate(x.due) + '</small></li>'; }).join('') + '</ul></div>';
    return h + (cards ? '<div class="grid2">' + cards + '</div>' : '');
  }

  function yearChart(year) {
    var ser = C.yearSeries(st(), year);
    var max = Math.max.apply(null, ser.map(function (m) { return Math.max(m.income, m.expense); }).concat([1]));
    var W = 600, H = 150, bw = 14, gap = (W - 12 * bw * 2) / 13, out = '';
    ser.forEach(function (m, i) {
      var x = gap + i * (bw * 2 + gap);
      var hi = Math.round(m.income / max * (H - 24)), he = Math.round(m.expense / max * (H - 24));
      out += '<rect class="b-in" x="' + x + '" y="' + (H - 18 - hi) + '" width="' + bw + '" height="' + hi + '" rx="2"/>' +
        '<rect class="b-out" x="' + (x + bw) + '" y="' + (H - 18 - he) + '" width="' + bw + '" height="' + he + '" rx="2"/>' +
        '<text x="' + (x + bw) + '" y="' + (H - 4) + '" text-anchor="middle">' + (i + 1) + '</text>';
    });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img">' + out + '</svg>' +
      '<div class="legend"><span><i class="sw in"></i>' + t('income') + '</span><span><i class="sw out"></i>' + t('expense') + '</span><span class="muted">' + nd(year) + ' · ' + st().settings.baseCurrency + '</span></div>';
  }

  /* Clients */
  views.clients = function () {
    var s = st(), q = (views._q || '').toLowerCase();
    var list = s.clients.filter(function (c) { return !q || (c.name + ' ' + (c.company || '') + ' ' + (c.email || '')).toLowerCase().indexOf(q) >= 0; });
    var h = '<div class="page-h"><h1>' + t('clients') + '</h1><button class="btn primary" data-act="new-client">' + icon('plus') + t('newClient') + '</button></div>';
    h += '<input class="search" placeholder="' + esc(t('search')) + '" value="' + esc(views._q || '') + '" data-search>';
    if (!list.length) h += emptyBox(t('noClients'));
    else h += '<div class="cards">' + list.map(function (c) {
      var billed = 0, due = 0;
      s.documents.forEach(function (d) { if (d.type === 'invoice' && d.clientId === c.id) { var tt = C.docTotals(d); billed += C.convert(tt.total, d.currency, s.settings.baseCurrency, s.settings.usdRate); due += C.convert(tt.due, d.currency, s.settings.baseCurrency, s.settings.usdRate); } });
      var ret = C.retainerStatus ? C.retainerStatus(s, c.id) : null;
      var retHtml = ret ? '<div class="kv"><span>' + t('retainer') + '</span><b>' + nd(C.formatHours(ret.remaining)) + ' / ' + nd(C.formatHours(ret.hours)) + ' ' + t('hrs') + '</b></div><div class="bar"><i style="width:' + ret.pct + '%"></i></div>' : '';
      var profChip = (Number(c.profileId) === 1 && (s.settings.profile2 || {}).enabled) ? ' <span class="chip">' + esc(s.settings.profile2.businessName || '') + '</span>' : '';
      return '<div class="card click" data-act="edit-client" data-id="' + c.id + '"><div class="card-h"><h3>' + esc(c.name) + profChip + '</h3><span class="chip">' + esc(c.currency) + '</span></div>' +
        (c.company ? '<p class="muted">' + esc(c.company) + '</p>' : '') +
        (c.source ? '<p class="muted">' + t('source') + ': ' + t('src' + c.source.charAt(0).toUpperCase() + c.source.slice(1)) + '</p>' : '') +
        '<div class="kv"><span>' + t('billedTotal') + '</span><b>' + money(billed, s.settings.baseCurrency) + '</b></div>' +
        '<div class="kv"><span>' + t('balance') + '</span><b class="' + (due > 0 ? 'warn' : '') + '">' + money(due, s.settings.baseCurrency) + '</b></div>' + retHtml + '</div>';
    }).join('') + '</div>';
    return shell('clients', h);
  };
  function clientForm(c) {
    c = c || { currency: st().settings.baseCurrency };
    var set = st().settings, p2 = set.profile2 || {};
    var profFld = (p2.enabled && String(p2.businessName || '').trim()) ? f(t('bizIdentity'), sel('profileId', [[0, set.businessName || t('business')], [1, p2.businessName]], Number(c.profileId) || 0)) : '';
    return f(t('name'), inp('name', c.name)) + f(t('company'), inp('company', c.company)) +
      '<div class="two">' + f(t('email'), inp('email', c.email, 'email')) + f(t('phone'), inp('phone', c.phone, 'tel')) + '</div>' +
      f(t('address'), inp('address', c.address)) + '<div class="two">' + f(t('currency'), sel('currency', curOpts(), c.currency)) + f(t('taxId'), inp('taxId', c.taxId)) + '</div>' +
      f(t('source'), sel('source', [['', t('srcUnknown')], ['referral', t('srcReferral')], ['social', t('srcSocial')], ['platform', t('srcPlatform')], ['outreach', t('srcOutreach')], ['returning', t('srcReturning')], ['other', t('srcOther')]], c.source || '')) +
      profFld +
      '<div class="two">' + f(t('retainerHours'), inp('retainerHours', c.retainerHours || '', 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('retainerFee'), inp('retainerFee', c.retainerFee || '', 'number', 'min="0" step="any" inputmode="decimal"')) + '</div>' +
      f(t('notes'), '<textarea name="notes" rows="3">' + esc(c.notes || '') + '</textarea>');
  }
  function saveClient(existing) {
    return function (d) {
      if (!d.name.trim()) return t('clientRequired');
      S.upsert('clients', Object.assign({}, existing || {}, { name: d.name.trim(), company: d.company, email: d.email, phone: d.phone, address: d.address, currency: d.currency, taxId: d.taxId, source: d.source || '', notes: d.notes, profileId: Number(d.profileId) || 0, retainerHours: Number(d.retainerHours) || 0, retainerFee: Number(d.retainerFee) || 0 }));
      render();
    };
  }

  /* Projects */
  views.projects = function () {
    var s = st();
    var h = '<div class="page-h"><h1>' + t('projects') + '</h1><button class="btn primary" data-act="new-project">' + icon('plus') + t('newProject') + '</button></div>';
    if (!s.projects.length) h += emptyBox(t('noProjects'));
    else h += '<div class="cards">' + s.projects.map(function (p) {
      var hrs = 0, unb = 0;
      s.timeEntries.forEach(function (e) { if (e.projectId === p.id && e.end) { var x = C.entryHours(e); hrs += x; if (e.billable && !e.billed) unb += x; } });
      var income = 0;
      s.documents.forEach(function (d) { if (d.type === 'invoice' && d.projectId === p.id) income += C.convert(C.docTotals(d).total, d.currency, p.currency, s.settings.usdRate); });
      var pct = p.budget ? Math.min(100, Math.round(income / p.budget * 100)) : 0;
      return '<div class="card click" data-act="edit-project" data-id="' + p.id + '"><div class="card-h"><h3>' + esc(p.name) + '</h3><span class="chip st-' + p.status + '">' + t(p.status) + '</span></div>' +
        '<p class="muted">' + esc(clientName(p.clientId)) + '</p>' +
        '<div class="kv"><span>' + t('hours') + '</span><b>' + nd(C.formatHours(hrs)) + '</b></div>' +
        '<div class="kv"><span>' + t('unbilled') + '</span><b>' + nd(C.formatHours(unb)) + '</b></div>' +
        (p.budget ? '<div class="bar"><i style="width:' + pct + '%"></i></div><small class="muted">' + money(income, p.currency) + ' / ' + money(p.budget, p.currency) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
    return shell('projects', h);
  };
  function projectForm(p) {
    var s = st();
    p = p || { status: 'active', currency: s.settings.baseCurrency, clientId: s.clients.length ? s.clients[0].id : '' };
    return f(t('name'), inp('name', p.name)) +
      f(t('client'), sel('clientId', [['', t('noClientOpt')]].concat(s.clients.map(function (c) { return [c.id, c.name]; })), p.clientId)) +
      '<div class="two">' + f(t('status'), sel('status', [['active', t('active')], ['paused', t('paused')], ['done', t('done')]], p.status)) + f(t('currency'), sel('currency', curOpts(), p.currency)) + '</div>' +
      '<div class="two">' + f(t('hourlyRate'), inp('rate', p.rate, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('budget'), inp('budget', p.budget, 'number', 'min="0" step="any" inputmode="decimal"')) + '</div>' +
      f(t('deadline'), inp('deadline', p.deadline, 'date'));
  }
  function saveProject(existing) {
    return function (d) {
      if (!d.name.trim()) return t('projectRequired');
      S.upsert('projects', Object.assign({}, existing || {}, { name: d.name.trim(), clientId: d.clientId, status: d.status, currency: d.currency, rate: Number(d.rate) || 0, budget: Number(d.budget) || 0, deadline: d.deadline }));
      render();
    };
  }

  /* Documents list */
  function typeLabel(type, lang) { return I.t(type === 'quote' ? 'quote' : type === 'credit' ? 'creditNote' : 'invoice', lang || L()); }
  function statusLabel(es) { return es === 'paid' ? t('paidStatus') : t(es); }
  views.documents = function () {
    var s = st(), flt = views._docFilter || 'all';
    var list = s.documents.slice().sort(function (a, b) { return a.issueDate < b.issueDate ? 1 : -1; })
      .filter(function (d) { return flt === 'all' || d.type === flt; });
    var h = '<div class="page-h"><h1>' + t('documents') + '</h1><div class="row"><button class="btn ghost" data-act="new-doc" data-type="quote">' + icon('plus') + t('quote') + '</button><button class="btn primary" data-act="new-doc" data-type="invoice">' + icon('plus') + t('invoice') + '</button></div></div>';
    h += '<div class="seg">' + [['all', t('all')], ['invoice', t('invoice')], ['quote', t('quote')], ['credit', t('creditNote')]].map(function (x) { return '<button class="' + (flt === x[0] ? 'on' : '') + '" data-act="doc-filter" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (!list.length) h += emptyBox(t('noDocs'));
    else h += '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('number') + '</th><th>' + t('client') + '</th><th class="hide-m">' + t('issueDate') + '</th><th>' + t('status') + '</th><th class="num">' + t('total') + '</th></tr></thead><tbody>' +
      list.map(function (d) {
        var es = C.effectiveStatus(d), tt = C.docTotals(d);
        return '<tr class="click" data-go="#/doc/' + d.id + '"><td><b>' + nd(esc(d.number)) + '</b><small>' + typeLabel(d.type) + '</small></td><td>' + esc(clientName(d.clientId)) + '</td><td class="hide-m">' + fmtDate(d.issueDate) + '</td><td><span class="chip s-' + es + '">' + statusLabel(es) + '</span></td><td class="num">' + money(tt.total, d.currency) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    return shell('documents', h);
  };

  /* Document editor */
  var draftDoc = null;
  function newDoc(type) {
    var s = st().settings, today = C.todayISO(), y = new Date().getFullYear();
    var prefix = type === 'invoice' ? s.invoicePrefix : s.quotePrefix;
    return { id: '', type: type, number: C.nextNumber(st().documents, type, prefix, y), clientId: '', projectId: '', currency: s.baseCurrency,
      items: [{ id: C.uid(), desc: '', qty: 1, price: 0 }], discountType: 'percent', discountValue: 0, taxRate: s.defaultTax,
      issueDate: today, dueDate: C.addDays(today, type === 'invoice' ? s.defaultDueDays : 30), payments: [], status: 'draft', notes: s.defaultNotes, lang: s.docLang, isNew: true,
      taxName: s.defaultTaxName || '', withholdingRate: s.defaultWithholding || 0, lateFeeType: s.lateFeeType, lateFeeValue: type === 'invoice' ? s.lateFeeValue : 0, schedule: [], recurring: null };
  }
  views.doc = function (id) {
    var d;
    if (id.indexOf('new-') === 0) { if (!draftDoc || draftDoc.type !== id.slice(4) || !draftDoc.isNew) draftDoc = newDoc(id.slice(4)); d = draftDoc; }
    else {
      if (!draftDoc || draftDoc.id !== id) { var ex = S.find('documents', id); if (!ex) { location.hash = '#/documents'; return ''; } draftDoc = JSON.parse(JSON.stringify(ex)); }
      d = draftDoc;
    }
    var s = st(), tt = C.docTotals(d), es = C.effectiveStatus(d);
    var projects = s.projects.filter(function (p) { return !d.clientId || p.clientId === d.clientId; });
    var unb = d.type === 'invoice' ? unbilledFor(d) : [];
    var h = '<div class="page-h"><a class="btn ghost" href="#/documents">' + (L() === 'ar' ? '→' : '←') + ' ' + t('back') + '</a><div class="row">' +
      (!d.isNew ? '<button class="btn ghost" data-act="doc-print">' + t('exportPdf') + '</button>' : '') + '<button class="btn primary" data-act="doc-save">' + t('save') + '</button></div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + typeLabel(d.type) + ' ' + nd(esc(d.number)) + '</h3><span class="chip s-' + es + '">' + statusLabel(es) + '</span></div>' +
      '<div class="form">' +
      '<div class="two">' + f(t('number'), '<input data-d="number" value="' + esc(d.number) + '">') + f(t('docLanguage'), '<select data-d="lang">' + langOpts(d.lang) + '</select>') + '</div>' +
      '<div class="two">' + f(t('client'), '<select data-d="clientId" data-rerender><option value="">—</option>' + s.clients.map(function (c) { return '<option value="' + c.id + '"' + (c.id === d.clientId ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select><button type="button" class="btn ghost small" data-act="doc-new-client">' + icon('plus') + t('newClient') + '</button>') +
      f(t('project'), '<select data-d="projectId" data-rerender><option value="">—</option>' + projects.map(function (p) { return '<option value="' + p.id + '"' + (p.id === d.projectId ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>') + '</div>' +
      '<div class="three">' + f(t('currency'), '<select data-d="currency" data-rerender>' + curOpts().map(function (c) { return '<option' + (c[0] === d.currency ? ' selected' : '') + '>' + c[0] + '</option>'; }).join('') + '</select>') +
      f(t('issueDate'), '<input type="date" data-d="issueDate" value="' + esc(d.issueDate) + '">') +
      f(d.type === 'quote' ? t('validUntil') : t('dueDate'), '<input type="date" data-d="dueDate" value="' + esc(d.dueDate) + '">') + '</div></div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('items') + '</h3>' + (unb.length ? '<button class="btn small ghost" data-act="add-unbilled">' + t('addUnbilled') + ' (' + nd(C.formatHours(unb.reduce(function (a, e) { return a + C.entryHours(e); }, 0))) + ')</button>' : '') + '</div>' +
      '<div class="items">' + d.items.map(function (it, i) {
        return '<div class="item"><input class="i-desc" data-i="' + i + '" data-k="desc" placeholder="' + esc(t('description')) + '" value="' + esc(it.desc) + '">' +
          '<div class="item-n"><label><span>' + t('qty') + '</span><input data-i="' + i + '" data-k="qty" type="text" min="0" step="any" inputmode="decimal" value="' + esc(it.qty) + '"></label>' +
          '<label><span>' + t('price') + '</span><input data-i="' + i + '" data-k="price" type="text" min="0" step="any" inputmode="decimal" value="' + esc(it.price) + '"></label>' +
          '<b class="line-total">' + money((Number(it.qty) || 0) * (Number(it.price) || 0), d.currency) + '</b>' +
          '<button class="icon-btn" data-act="del-item" data-i="' + i + '" aria-label="' + esc(t('delete')) + '">' + icon('trash') + '</button></div></div>';
      }).join('') + '</div><button class="btn ghost small" data-act="add-item">' + icon('plus') + t('addItem') + '</button></div>';
    h += '<div class="grid2"><div class="card"><div class="form">' +
      '<div class="two">' + f(t('discount'), '<input data-d="discountValue" type="text" min="0" step="any" inputmode="decimal" value="' + esc(d.discountValue) + '">') +
      f('&nbsp;', '<select data-d="discountType"><option value="percent"' + (d.discountType === 'percent' ? ' selected' : '') + '>' + t('percent') + '</option><option value="fixed"' + (d.discountType === 'fixed' ? ' selected' : '') + '>' + t('fixed') + '</option></select>') + '</div>' +
      '<div class="three">' + f(t('taxName'), '<input data-d="taxName" value="' + esc(d.taxName || '') + '" placeholder="VAT">') + f(t('taxRate'), '<input data-d="taxRate" type="text" min="0" step="any" inputmode="decimal" value="' + esc(d.taxRate) + '">') +
      f(t('withholding'), '<input data-d="withholdingRate" type="text" min="0" step="any" inputmode="decimal" value="' + esc(d.withholdingRate || 0) + '">') + '</div>' +
      f(t('terms'), '<textarea data-d="notes" rows="3">' + esc(d.notes) + '</textarea>') + docExtras(d) + '</div></div>' +
      '<div class="card totals" id="totals">' + totalsHtml(d, tt) + '</div></div>';
    if (!d.isNew) {
      h += '<div class="card"><div class="row wrap">';
      if (d.type === 'invoice') {
        if (d.status === 'draft') h += '<button class="btn ghost" data-act="mark-sent">' + t('markSent') + '</button>';
        if (tt.due > 0) h += '<button class="btn primary" data-act="add-payment">' + t('recordPayment') + '</button><button class="btn ghost" data-act="credit-note">' + t('creditNote') + '</button>';
        if (d.status !== 'draft' && tt.due > 0 && es === 'overdue') h += '<button class="btn ghost" data-act="share-doc" data-id="' + d.id + '" data-mode="reminder">' + t('remind') + '</button>';
      } else if (d.type === 'quote') h += '<button class="btn primary" data-act="to-invoice">' + t('convertToInvoice') + '</button>' +
        '<select class="inline-sel" data-qstatus>' + ['draft', 'sent', 'accepted', 'rejected'].map(function (x) { return '<option value="' + x + '"' + (d.status === x ? ' selected' : '') + '>' + t(x) + '</option>'; }).join('') + '</select>';
      h += '<button class="btn ghost" data-act="share-doc" data-id="' + d.id + '" data-mode="doc">' + icon('share') + t('share') + '</button>';
      h += '<button class="btn ghost" data-act="dup-doc">' + t('duplicate') + '</button><span class="grow"></span><button class="btn danger" data-act="del-doc">' + t('delete') + '</button></div>';
      if (d.refId) { var ref = S.find('documents', d.refId); h += '<p class="muted">' + t('forInvoice') + ': ' + (ref ? '<a href="#/doc/' + ref.id + '">' + nd(esc(ref.number)) + '</a>' : esc(d.refNumber || '')) + '</p>'; }
      if (d.payments.length) h += '<ul class="list pays">' + d.payments.map(function (p) { return '<li><span class="grow">' + (p.kind === 'credit' ? t('creditNote') : t('paymentDate')) + ' ' + fmtDate(p.date) + '</span><b>' + money(p.amount, d.currency) + '</b></li>'; }).join('') + '</ul>';
      h += '</div>';
    }
    return shell('documents', h);
  };
  function langOpts(cur) { return DT.LANGS.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === cur ? ' selected' : '') + '>' + esc(l[1]) + '</option>'; }).join(''); }
  function docExtras(d) {
    var h = '';
    if (d.type === 'invoice') {
      h += '<div class="two">' + f(t('lateFee'), '<select data-d="lateFeeType"><option value="percent"' + (d.lateFeeType !== 'fixed' ? ' selected' : '') + '>' + t('percent') + '</option><option value="fixed"' + (d.lateFeeType === 'fixed' ? ' selected' : '') + '>' + t('fixed') + '</option></select>') +
        f(t('lateFeeValue'), '<input data-d="lateFeeValue" type="text" min="0" step="any" inputmode="decimal" value="' + esc(d.lateFeeValue || 0) + '">') + '</div>';
      var r = d.recurring || { active: false, every: 'month', next: '' };
      h += '<label class="chk"><input type="checkbox" data-rec="active"' + (r.active ? ' checked' : '') + '> ' + t('recurring') + '</label>';
      if (r.active) h += '<div class="two">' + f(t('repeatEvery'), '<select data-rec="every">' + ['week', 'biweekly', 'month', 'quarter', 'year'].map(function (x) { return '<option value="' + x + '"' + (r.every === x ? ' selected' : '') + '>' + t('every_' + x) + '</option>'; }).join('') + '</select>') +
        f(t('nextIssue'), '<input type="date" data-rec="next" value="' + esc(r.next || '') + '">') + '</div><p class="muted">' + t('recurringNote') + '</p>';
    }
    if (d.type === 'invoice' || d.type === 'quote') {
      h += '<div class="fld"><span>' + t('paySchedule') + '</span>' + (d.schedule || []).map(function (m, i) {
        return '<div class="sch-row"><input data-sch="' + i + '" data-k="label" placeholder="' + esc(t('milestoneName')) + '" value="' + esc(m.label || '') + '"><input data-sch="' + i + '" data-k="percent" type="text" min="0" max="100" step="any" inputmode="decimal" value="' + esc(m.percent || '') + '"><span>%</span>' +
          (d.type === 'quote' && !d.isNew && !m.invoiceId ? '<button type="button" class="btn small ghost" data-act="milestone-invoice" data-i="' + i + '">' + t('invoiceThis') + '</button>' : m.invoiceId ? '<span class="chip">' + t('invoiced') + '</span>' : '') +
          '<button type="button" class="icon-btn" data-act="del-milestone" data-i="' + i + '" aria-label="' + esc(t('delete')) + '">' + icon('trash') + '</button></div>';
      }).join('') + '<button type="button" class="btn ghost small" data-act="add-milestone">' + icon('plus') + t('addMilestone') + '</button></div>';
    }
    return h;
  }
  function totalsHtml(d, tt) {
    var tn = d.taxName || t('tax');
    return '<div class="kv"><span>' + t('subtotal') + '</span><b>' + money(tt.subtotal, d.currency) + '</b></div>' +
      (tt.discount ? '<div class="kv"><span>' + t('discount') + '</span><b>−' + money(tt.discount, d.currency) + '</b></div>' : '') +
      (tt.tax ? '<div class="kv"><span>' + esc(tn) + ' ' + nd(d.taxRate) + '%</span><b>' + money(tt.tax, d.currency) + '</b></div>' : '') +
      '<div class="kv big"><span>' + t('total') + '</span><b>' + money(tt.total, d.currency) + '</b></div>' +
      (tt.withholding ? '<div class="kv"><span>' + t('withholding') + ' ' + nd(d.withholdingRate) + '%</span><b>−' + money(tt.withholding, d.currency) + '</b></div><div class="kv"><span>' + t('amountPayable') + '</span><b>' + money(tt.payable, d.currency) + '</b></div>' : '') +
      (tt.lateFee ? '<div class="kv"><span>' + t('lateFee') + '</span><b>+' + money(tt.lateFee, d.currency) + '</b></div>' : '') +
      (tt.paid ? '<div class="kv"><span>' + t('paid') + '</span><b>' + money(tt.paid, d.currency) + '</b></div><div class="kv big"><span>' + t('balanceDue') + '</span><b>' + money(tt.due, d.currency) + '</b></div>' : '');
  }
  function unbilledFor(d) {
    return st().timeEntries.filter(function (e) {
      if (!e.end || !e.billable || e.billed) return false;
      if (d.projectId) return e.projectId === d.projectId;
      if (d.clientId) { var p = S.find('projects', e.projectId); return p && p.clientId === d.clientId; }
      return false;
    });
  }
  function saveDoc() {
    var d = draftDoc;
    if (!d.clientId || !d.items.some(function (i) { return Number(i.price) > 0 || (i.desc || '').trim(); })) { toast(t('docRequired')); return false; }
    d.items = d.items.filter(function (i) { return (i.desc || '').trim() || Number(i.price); });
    d.items.forEach(function (i) { i.qty = Number(i.qty) || 0; i.price = Number(i.price) || 0; });
    d.discountValue = Number(d.discountValue) || 0; d.taxRate = Number(d.taxRate) || 0; d.withholdingRate = Number(d.withholdingRate) || 0; d.lateFeeValue = Number(d.lateFeeValue) || 0;
    d.schedule = (d.schedule || []).filter(function (m) { return (m.label || '').trim() || Number(m.percent); }).map(function (m) { m.percent = Number(m.percent) || 0; return m; });
    if (d.recurring && d.recurring.active && !d.recurring.next) d.recurring.next = C.advanceDate(d.issueDate, d.recurring.every || 'month');
    var wasNew = d.isNew; delete d.isNew;
    var bill = d._billIds; delete d._billIds;
    var saved = S.upsert('documents', JSON.parse(JSON.stringify(d)));
    d.id = saved.id;
    if (bill) { bill.forEach(function (tid) { var te = S.find('timeEntries', tid); if (te) te.billed = true; }); S.save(); }
    draftDoc = JSON.parse(JSON.stringify(d));
    toast(t('saved'));
    if (wasNew) location.hash = '#/doc/' + draftDoc.id; else render();
    return true;
  }

  /* Print views */
  function printShell(inner, back) {
    return '<div class="print-bar"><a class="btn ghost" href="' + back + '">' + t('back') + '</a><span class="muted">' + t('pdfHint') + '</span><button class="btn primary" data-act="do-print">' + t('print') + ' / PDF</button></div><div class="print-stage">' + inner + '</div>';
  }
  function payBlock(lang, clientId) {
    var set = st().settings, prof = clientId ? C.profileOf(st(), clientId) : null, T = function (k) { return I.t(k, lang); }, out = '';
    (set.payMethods || []).forEach(function (m) {
      if (!(m.value || '').trim()) return;
      out += '<div><b>' + (m.type === 'bank' ? esc(T('pm_bank')) : (DT.PAY_NAMES[m.type] ? '<bdi dir="ltr">' + esc(DT.PAY_NAMES[m.type]) + '</bdi>' : esc(T('pm_other')))) + ':</b> ' + bi(m.value) + '</div>';
    });
    var freePay = prof ? prof.paymentDetails : set.paymentDetails;
    if ((freePay || '').trim()) out += '<div>' + (isRtl(lang) ? bi : esc)(freePay).replace(/\n/g, '<br>') + '</div>';
    return out;
  }
  views.printdoc = function (id) {
    var d = S.find('documents', id);
    if (!d) return '<p>—</p>';
    var lang = DT.LOCALES[d.lang] ? d.lang : 'ar', T = function (k) { return I.t(k, lang); };
    var s = st().settings, c = S.find('clients', d.clientId) || {}, p = S.find('projects', d.projectId);
    var tt = C.docTotals(d), E = isRtl(lang) ? bi : esc;
    var M = function (a) { return money(a, d.currency, lang); }, D = function (x) { return fmtDate(x, lang); };
    var num = function (x) { return dl(lang, String(x)); };
    var prof = C.profileOf(st(), d.clientId);
    var logo = prof.logo ? '<img class="p-logo" src="' + esc(prof.logo) + '" alt="">' : '';
    var from = '<b>' + E(prof.businessName) + '</b>' + [prof.address, prof.email, prof.phone, prof.website, prof.taxId ? T('taxId') + ': ' + prof.taxId : ''].filter(Boolean).map(function (x) { return '<br>' + E(x); }).join('');
    var to = '<b>' + E(c.name) + '</b>' + [c.company, c.address, c.email, c.taxId ? T('taxId') + ': ' + c.taxId : ''].filter(Boolean).map(function (x) { return '<br>' + E(x); }).join('');
    var rows = d.items.map(function (it, i) {
      return '<tr><td class="c">' + num(i + 1) + '</td><td>' + E(it.desc) + '</td><td class="c">' + num(it.qty) + '</td><td class="n">' + M(it.price) + '</td><td class="n">' + M((Number(it.qty) || 0) * (Number(it.price) || 0)) + '</td></tr>';
    }).join('');
    var es = C.effectiveStatus(d), tn = d.taxName || T('tax');
    var title = d.type === 'quote' ? T('quoteTitle') : d.type === 'credit' ? T('creditTitle') : T('invoiceTitle');
    var sched = (d.schedule || []).length ? '<div class="p-note"><small>' + T('paySchedule') + '</small>' + d.schedule.map(function (m) { return '<div class="p-sch"><span>' + E(m.label) + ' (' + num(m.percent) + '%)</span><b>' + M(C.round2(tt.total * (Number(m.percent) || 0) / 100)) + '</b></div>'; }).join('') + '</div>' : '';
    var pay = d.type === 'invoice' ? payBlock(lang, d.clientId) : '';
    var html = '<div class="paper tpl-' + esc(s.template || 'modern') + '" style="--acc:' + esc(s.accent || '#C9A24B') + '" dir="' + (isRtl(lang) ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '"><div class="p-head"><div class="p-id">' + logo + '<div class="p-from">' + from + '</div></div>' +
      '<div class="p-title"><h1>' + title + '</h1><div class="p-num">' + bi(d.number) + '</div>' + (es === 'paid' && d.type === 'invoice' ? '<span class="p-stamp">' + T('paidStatus') + '</span>' : '') + '</div></div>' +
      '<div class="p-meta"><div><small>' + T('billTo') + '</small><div>' + to + '</div></div><div class="p-dates"><div><small>' + T('issueDate') + '</small> ' + D(d.issueDate) + '</div>' + (d.type === 'credit' ? '' : '<div><small>' + (d.type === 'quote' ? T('validUntil') : T('dueDate')) + '</small> ' + D(d.dueDate) + '</div>') + (d.refNumber ? '<div><small>' + T('forInvoice') + '</small> ' + bi(d.refNumber) + '</div>' : '') + (p ? '<div><small>' + T('project') + '</small> ' + E(p.name) + '</div>' : '') + '</div></div>' +
      '<table class="p-tbl"><thead><tr><th class="c">#</th><th>' + T('description') + '</th><th class="c">' + T('qty') + '</th><th class="n">' + T('price') + '</th><th class="n">' + T('amount') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="p-tot"><div><span>' + T('subtotal') + '</span><b>' + M(tt.subtotal) + '</b></div>' +
      (tt.discount ? '<div><span>' + T('discount') + '</span><b>−' + M(tt.discount) + '</b></div>' : '') +
      (tt.tax ? '<div><span>' + E(tn) + ' ' + num(d.taxRate) + '%</span><b>' + M(tt.tax) + '</b></div>' : '') +
      '<div class="' + (tt.withholding || tt.paid || tt.lateFee ? '' : 'g') + '"><span>' + T('total') + '</span><b>' + M(tt.total) + '</b></div>' +
      (tt.withholding ? '<div><span>' + T('withholding') + ' ' + num(d.withholdingRate) + '%</span><b>−' + M(tt.withholding) + '</b></div><div class="' + (tt.paid || tt.lateFee ? '' : 'g') + '"><span>' + T('amountPayable') + '</span><b>' + M(tt.payable) + '</b></div>' : '') +
      (tt.lateFee ? '<div><span>' + T('lateFee') + '</span><b>+' + M(tt.lateFee) + '</b></div>' : '') +
      (tt.paid ? '<div><span>' + T('paid') + '</span><b>' + M(tt.paid) + '</b></div><div class="g"><span>' + T('balanceDue') + '</span><b>' + M(tt.due) + '</b></div>' : (tt.lateFee ? '<div class="g"><span>' + T('balanceDue') + '</span><b>' + M(tt.due) + '</b></div>' : '')) + '</div>' +
      sched +
      (pay ? '<div class="p-note"><small>' + T('paymentDetails') + '</small>' + pay + '</div>' : '') +
      (d.notes ? '<div class="p-note"><small>' + T('terms') + '</small><div>' + E(d.notes).replace(/\n/g, '<br>') + '</div></div>' : '') +
      '<div class="p-foot">' + T('thankYou') + '</div></div>';
    return printShell(html, '#/doc/' + d.id);
  };

  /* Time */
  function runningEntry() { return st().timeEntries.filter(function (e) { return !e.end; })[0] || null; }
  function elapsed(e) {
    var sec = Math.max(0, Math.floor((Date.now() - e.start) / 1000));
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return nd(h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  }
  function timerCard(run) {
    var s = st();
    if (run) {
      return '<div class="timer run"><div class="t-clock" id="tclock">' + elapsed(run) + '</div><p>' + esc(run.projectId ? projectName(run.projectId) : t('noProject')) + (run.desc ? ' · ' + esc(run.desc) : '') + '</p><button class="btn danger big" data-act="stop-timer">' + icon('stop') + t('stop') + '</button></div>';
    }
    var projs = s.projects.filter(function (p) { return p.status !== 'done'; });
    return '<div class="timer"><div class="t-clock">' + nd('0:00:00') + '</div>' +
      '<select id="t-proj">' + projs.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + (p.clientId ? ' · ' + esc(clientName(p.clientId)) : '') + '</option>'; }).join('') + '<option value="">' + t('noProject') + '</option></select>' +
      '<input id="t-desc" placeholder="' + esc(t('whatWorking')) + '"><button class="btn primary big" data-act="start-timer">' + icon('play') + t('start') + '</button>' +
      '<button class="btn ghost" data-act="quick-project">' + icon('plus') + t('newProject') + '</button></div>';
  }
  views.time = function () {
    var s = st(), run = runningEntry();
    var list = s.timeEntries.filter(function (e) { return e.end; }).sort(function (a, b) { return b.start - a.start; });
    var h = '<div class="page-h"><h1>' + t('time') + '</h1><button class="btn ghost" data-act="manual-time">' + icon('plus') + t('manualEntry') + '</button></div>';
    h += '<div class="card">' + timerCard(run) + '</div>';
    if (!list.length) h += emptyBox(t('noEntries'));
    else h += '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('date') + '</th><th>' + t('project') + '</th><th class="hide-m">' + t('description') + '</th><th class="num">' + t('hours') + '</th></tr></thead><tbody>' +
      list.slice(0, 60).map(function (e) {
        return '<tr class="click" data-act="edit-time" data-id="' + e.id + '"><td>' + fmtDate(C.todayISO(new Date(e.start))) + '</td><td>' + esc(projectName(e.projectId)) + (e.billed ? ' <span class="chip">' + t('billed') + '</span>' : '') + '</td><td class="hide-m">' + esc(e.desc) + '</td><td class="num">' + nd(C.formatHours(C.entryHours(e))) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    return shell('time', h);
  };
  function timeForm(e) {
    var s = st(), hrs = e ? C.entryHours(e) : 1;
    var hh = Math.floor(hrs), mm = Math.round((hrs - hh) * 60);
    var d = new Date(e ? e.start : Date.now());
    e = e || { billable: true };
    if (e.projectId === undefined && s.projects.length) e.projectId = s.projects[0].id;
    return f(t('project'), sel('projectId', [['', t('noProject')]].concat(s.projects.map(function (p) { return [p.id, p.name + (p.clientId ? ' · ' + clientName(p.clientId) : '')]; })), e.projectId)) +
      f(t('description'), inp('desc', e.desc)) + '<div class="three">' + f(t('date'), inp('date', C.todayISO(d), 'date')) + f(t('hours'), inp('hh', hh, 'number', 'min="0" step="1" inputmode="numeric"')) + f(t('minutes'), inp('mm', mm, 'number', 'min="0" max="59" step="1" inputmode="numeric"')) + '</div>' +
      '<label class="chk"><input type="checkbox" name="billable"' + (e.billable ? ' checked' : '') + '> ' + t('billable') + '</label>';
  }
  function saveTime(existing) {
    return function (d) {
      var ms = ((Number(d.hh) || 0) * 60 + (Number(d.mm) || 0)) * 60000;
      if (ms <= 0) return t('amountRequired');
      var p = d.date.split('-').map(Number);
      var start = new Date(p[0], p[1] - 1, p[2], 9, 0).getTime();
      S.upsert('timeEntries', Object.assign({}, existing || {}, { projectId: d.projectId, desc: d.desc, start: start, end: start + ms, billable: !!d.billable, billed: existing ? !!existing.billed : false }));
      render();
    };
  }

  /* Money */
  var CATS = ['software', 'equipment', 'internet', 'marketing', 'fees', 'taxes', 'transport', 'office', 'learning', 'other'];
  views.money = function () {
    var s = st(), flt = views._txFilter || 'all';
    var list = s.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).filter(function (x) { return flt === 'all' || x.kind === flt; });
    var h = '<div class="page-h"><h1>' + t('money') + '</h1><div class="row"><button class="btn ghost" data-act="new-tx" data-kind="expense">' + icon('plus') + t('expense') + '</button><button class="btn primary" data-act="new-tx" data-kind="income">' + icon('plus') + t('income') + '</button></div></div>';
    h += '<div class="seg">' + [['all', t('all')], ['income', t('income')], ['expense', t('expense')]].map(function (x) { return '<button class="' + (flt === x[0] ? 'on' : '') + '" data-act="tx-filter" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (!list.length) h += emptyBox(t('noTx'));
    else h += '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + t('date') + '</th><th class="hide-m">' + t('description') + '</th><th>' + t('category') + '</th><th class="num">' + t('amount') + '</th></tr></thead><tbody>' +
      list.map(function (x) {
        return '<tr class="click" data-act="edit-tx" data-id="' + x.id + '"><td>' + fmtDate(x.date) + '</td><td class="hide-m">' + esc(x.note || '') + '</td><td>' + (x.kind === 'income' ? esc(x.clientId ? clientName(x.clientId) : t('income')) : esc(catLabel(x.category || 'other'))) + '</td><td class="num"><b class="' + x.kind + '">' + (x.kind === 'income' ? '+' : '−') + money(x.amount, x.currency) + '</b>' + (x.receipt ? ' <button class="btn sm ghost" data-act="view-receipt" data-id="' + x.id + '">📎</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    return shell('money', h);
  };
  function txForm(x) {
    var s = st();
    return '<input type="hidden" name="kind" value="' + x.kind + '">' +
      '<div class="two">' + f(t('amount'), inp('amount', x.amount, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('currency'), sel('currency', curOpts(), x.currency || s.settings.baseCurrency)) + '</div>' +
      f(t('date'), inp('date', x.date || C.todayISO(), 'date')) +
      (x.kind === 'income' ? f(t('client'), sel('clientId', [['', '—']].concat(s.clients.map(function (c) { return [c.id, c.name]; })), x.clientId)) +
        f(t('srcTitle'), sel('source', ['direct', 'upwork', 'fiverr', 'freelancer', 'khamsat', 'mostaql', 'other'].map(function (k) { return [k, t('src_' + k)]; }), x.source || 'direct')) +
        f(t('project'), sel('projectId', [['', '—']].concat(s.projects.map(function (p) { return [p.id, p.name]; })), x.projectId)) +
        f(t('feePreset'), '<select data-feepreset>' + DT.FEE_PRESETS.map(function (p) { return '<option value="' + p.id + '">' + esc(p.id === 'none' ? t('noTax') : p.id) + '</option>'; }).join('') + '</select>') +
        '<div class="two">' + f(t('feePct'), inp('feePct', x.feePct || '', 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('feeFixed'), inp('feeFixed', x.feeFixed || '', 'number', 'min="0" step="any" inputmode="decimal"')) + '</div>' +
        '<p class="muted">' + t('feeNote') + (Number(x.feePct) || Number(x.feeFixed) ? ' · ' + t('netAfterFees') + ': ' + money(C.txNet(x), x.currency || s.settings.baseCurrency) : '') + '</p>' :
        f(t('category'), sel('category', CATS.map(function (c) { return [c, catLabel(c)]; }), x.category || 'other')) +
        f(t('client'), sel('clientId', [['', '—']].concat(s.clients.map(function (c) { return [c.id, c.name]; })), x.clientId)) +
        '<label class="chip-check"><input type="checkbox" name="deductible"' + (x.deductible ? ' checked' : '') + '> ' + t('deductible') + '</label>') +
      f(t('description'), inp('note', x.note)) +
      (x.kind === 'income' ? '' : f(t('receipt'), '<input type="file" id="receipt-file" accept="image/*">' + (x.receipt ? '<small class="muted">✓</small>' : '')));
  }
  function saveTx(existing) {
    return function (d) {
      var amt = Number(d.amount);
      if (!(amt > 0)) return t('amountRequired');
      var rec = (existing && existing.receipt) || '';
      if (NiloUI.pendingReceipt) rec = NiloUI.pendingReceipt;
      NiloUI.pendingReceipt = undefined;
      S.upsert('transactions', Object.assign({}, existing || {}, { kind: d.kind, amount: amt, currency: d.currency, date: d.date, category: d.category || '', clientId: d.clientId || '', projectId: d.projectId || '', note: d.note, receipt: rec, feePct: Number(d.feePct) || 0, feeFixed: Number(d.feeFixed) || 0, source: d.source || (existing && existing.source) || '', deductible: d.kind === 'expense' ? !!d.deductible : !!(existing && existing.deductible) }));
      render();
    };
  }

  /* Reports */
  function reportBody(r, lang) {
    var s = st(), base = r.base, T = function (k) { return I.t(k, lang); }, M = function (a, c) { return money(a, c || base, lang); };
    var H = function (v) { return dl(lang, C.formatHours(v)); };
    var split = function (o) { var ks = Object.keys(o).filter(function (c) { return o[c]; }); return ks.length > 1 || (ks.length === 1 && ks[0] !== base) ? ks.map(function (c) { return M(o[c], c); }).join(' + ') : ''; };
    var h = '<div class="stats">' + stat(T('totalIn'), M(r.incomeBase), 'in', split(r.income)) +
      stat(T('totalOut'), M(r.expenseBase), 'out', split(r.expense)) +
      stat(T('net'), M(r.net), r.net >= 0 ? 'in' : 'out', '') + stat(T('hours'), H(r.totalHours), '', T('billableHours') + ': ' + H(r.billableHours)) + '</div>';
    if (!r.count && !r.totalHours) return h + '<p class="muted">' + T('noData') + '</p>';
    function block(title, obj, fmt, labeler) {
      var keys = Object.keys(obj).sort(function (a, b) { return obj[b] - obj[a]; });
      if (!keys.length) return '';
      var max = Math.max.apply(null, keys.map(function (k) { return obj[k]; })) || 1;
      return '<div class="card"><div class="card-h"><h3>' + title + '</h3></div>' + keys.map(function (k) {
        return '<div class="rb"><div class="rb-l"><span>' + esc(labeler(k)) + '</span><b>' + fmt(obj[k]) + '</b></div><div class="bar"><i style="width:' + Math.round(obj[k] / max * 100) + '%"></i></div></div>';
      }).join('') + '</div>';
    }
    h += block(T('incomeBy'), r.byClient, function (v) { return M(v); }, function (k) { return k ? clientName(k) : '—'; });
    var bySource = {};
    (s.clients || []).forEach(function (c) { var v = r.byClient[c.id]; if (v) { var k = c.source || ''; bySource[k] = (bySource[k] || 0) + v; } });
    h += block(T('byChannel'), bySource, function (v) { return M(v); }, function (k) { return k ? T('src' + k.charAt(0).toUpperCase() + k.slice(1)) : T('srcUnknown'); });
    h += block(T('expenseBy'), r.byCategory, function (v) { return M(v); }, function (k) { return I.S['cat_' + k] ? I.t('cat_' + k, lang) : k; });
    h += block(T('hoursBy'), r.hoursByProject, H, function (k) { return k ? projectName(k) : '—'; });
    h += '<p class="muted note">' + T('rateNote') + ' <bdi dir="ltr">1 USD = ' + dl(lang, String(C.ratesOf(s.settings)[base] || 1)) + ' ' + base + '</bdi></p>';
    return h;
  }
  views.reports = function () {
    var month = views._month || C.todayISO().slice(0, 7);
    var r = C.monthlyReport(st(), month);
    var h = '<div class="page-h"><h1>' + t('reports') + '</h1><div class="row wrap"><button class="btn ghost" data-act="csv">' + t('exportCsv') + '</button><button class="btn ghost" data-act="xlsx">' + t('exportExcel') + '</button><button class="btn ghost" data-act="print-year">' + t('yearSummary') + '</button><button class="btn primary" data-act="print-report">' + t('printReport') + '</button></div></div>';
    h += '<div class="card"><div class="row"><label class="fld grow"><span>' + t('month') + '</span><input type="month" id="rep-month" value="' + month + '"></label></div></div>';
    h += reportBody(r, L());
    h += '<div class="card"><div class="card-h"><h3>' + t('yearOverview') + '</h3></div>' + yearChart(Number(month.slice(0, 4))) + '</div>';
    if (NiloUI.reportExtras) h += NiloUI.reportExtras(month);
    return shell('reports', h);
  };
  views.printreport = function (month) {
    var r = C.monthlyReport(st(), month), s = st().settings, lang = DT.LOCALES[s.docLang] ? s.docLang : 'ar';
    var html = '<div class="paper report tpl-modern" style="--acc:' + esc(s.accent || '#C9A24B') + '" dir="' + (isRtl(lang) ? 'rtl' : 'ltr') + '" lang="' + lang + '" data-lang="' + lang + '"><div class="p-head"><div class="p-id">' + (s.logo ? '<img class="p-logo" src="' + esc(s.logo) + '" alt="">' : '') + '<div class="p-from"><b>' + esc(s.businessName) + '</b></div></div><div class="p-title"><h1>' + I.t('reportTitle', lang) + '</h1><div class="p-num">' + monthName(month, lang) + '</div></div></div>' + reportBody(r, lang) + '<div class="p-foot">Nilo Freelance · Nilowave</div></div>';
    return printShell(html, '#/reports');
  };

  /* How-to page: a short silent demo per language, captions burned in, chapters seek the video */
  views.howto = function () {
    var code = L() === 'ar' ? 'ar' : 'en';
    var times = code === 'ar' ? [1, 7, 13, 26] : [1, 7, 13, 25];
    var chs = [t('htCh1'), t('htCh2'), t('htCh3'), t('htCh4')];
    var chHtml = chs.map(function (x, i) {
      var m = Math.floor(times[i] / 60), sec = times[i] % 60;
      var lbl = (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
      return '<li><button class="ht-ch" type="button" data-t="' + times[i] + '"><span class="ht-t">' + lbl + '</span><span>' + esc(x) + '</span></button></li>';
    }).join('');
    var steps = [t('howtoS1'), t('howtoS2'), t('howtoS3'), t('howtoS4')].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    var h = '<div class="page-h"><h1>' + esc(t('howto')) + '</h1></div>' +
      '<div class="card ht-card"><div class="ht-vid"><video id="ht-v" controls playsinline preload="none" poster="media/howto-' + code + '.jpg" width="540" height="1168">' +
      '<source src="media/howto-' + code + '.mp4" type="video/mp4">' + esc(t('vidNoSupport')) + '</video>' +
      '</div>' +
      '<p class="ht-cap">' + esc(t('htCap')) + '</p></div>' +
      '<div class="card"><h3>' + esc(t('htChH')) + '</h3><ol class="ht-chapters">' + chHtml + '</ol></div>' +
      '<div class="card"><h3>' + esc(t('howtoStepsH')) + '</h3><ol class="ht-steps">' + steps + '</ol></div>';
    return shell('howto', h);
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ht-ch');
    if (!b) return;
    var v = document.getElementById('ht-v');
    if (!v) return;
    v.currentTime = Number(b.getAttribute('data-t')) || 0;
    if (v.play) { try { v.play(); } catch (err) {} }
  });

  /* More + Settings */
  views.more = function () {
    var h = '<h1>' + t('more') + '</h1><div class="cards">' +
      '<a class="card click linkcard" href="#/seal"><img class="seal-ic" src="img/seal-icon.webp" width="24" height="24" alt="">' + '<h3>' + t('sealInMore') + '</h3></a>' +
      '<a class="card click linkcard" href="#/privacy">' + icon('info') + '<h3>' + t('pvTitle') + '</h3></a>' +
      NAV.map(function (n) { return n[0]; }).filter(function (k) { return MOBILE_NAV.indexOf(k) < 0; }).map(function (k) {
      var n = NAV.filter(function (x) { return x[0] === k; })[0];
      return '<a class="card click linkcard" href="#/' + k + '">' + icon(n[1]) + '<h3>' + t(k) + '</h3></a>';
    }).join('') + '</div>';
    return shell('more', h);
  };
  var S_TEXT = ['businessName', 'email', 'phone', 'website', 'address', 'taxId', 'paymentDetails', 'invoicePrefix', 'quotePrefix', 'defaultNotes', 'lang', 'docLang', 'digits', 'theme', 'baseCurrency', 'defaultTaxName', 'taxPreset', 'lateFeeType', 'template', 'accent', 'bio', 'services'];
  var S_NUM = ['defaultTax', 'defaultWithholding', 'defaultDueDays', 'lateFeeValue', 'goalMonthly', 'taxEstRate', 'mileageRate'];
  function collectSettings(form) {
    var s = st().settings, fd = new FormData(form);
    S_TEXT.forEach(function (k) { if (fd.has(k)) s[k] = fd.get(k); });
    S_NUM.forEach(function (k) { if (fd.has(k)) s[k] = Number(fd.get(k)) || 0; });
    DT.CURRENCIES.forEach(function (c) { if (fd.has('rate_' + c)) { var v = Number(fd.get('rate_' + c)); if (v > 0) s.rates[c] = v; } });
    s.rates.USD = 1; s.usdRate = s.rates.EGP || s.usdRate;
    try { localStorage.setItem('nilo-freelance-lang', s.lang || 'ar'); } catch (e) {}
    if (fd.has('pm_count')) { var pm = []; for (var i = 0; i < Number(fd.get('pm_count')); i++) if (fd.has('pm_type_' + i)) pm.push({ type: fd.get('pm_type_' + i), value: fd.get('pm_value_' + i) || '', link: fd.get('pm_link_' + i) || '' }); s.payMethods = pm; }
    S.save();
  }
  function taxOpts(cur) {
    var reg = typeof Intl !== 'undefined' && Intl.DisplayNames ? new Intl.DisplayNames([DT.LOCALES[L()] || 'en'], { type: 'region' }) : null;
    return DT.TAX.map(function (x) {
      var label = x.id === 'none' ? t('noTax') : ((reg ? reg.of(x.region) : x.region) + ' · ' + x.name + ' ' + x.rate + '%');
      return '<option value="' + x.id + '"' + (x.id === cur ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
  }
  function curSel(name, val, withName) {
    var dn = typeof Intl !== 'undefined' && Intl.DisplayNames ? new Intl.DisplayNames([DT.LOCALES[L()] || 'en'], { type: 'currency' }) : null;
    return '<select name="' + name + '">' + DT.CURRENCIES.map(function (c) { var nm = ''; try { nm = dn ? dn.of(c) : ''; } catch (e) {} return '<option value="' + c + '"' + (c === val ? ' selected' : '') + '>' + c + (withName && nm ? ' — ' + esc(nm) : '') + '</option>'; }).join('') + '</select>';
  }
  views.settings = function () {
    var s = st().settings, base = s.baseCurrency;
    var h = '<h1>' + t('settings') + '</h1>';
    h += '<form id="settings-form" class="card form"><div class="card-h"><h3>' + t('business') + '</h3></div>' +
      f(t('businessName'), inp('businessName', s.businessName)) +
      '<div class="two">' + f(t('email'), inp('email', s.email, 'email')) + f(t('phone'), inp('phone', s.phone, 'tel')) + '</div>' +
      '<div class="two">' + f(t('website'), inp('website', s.website)) + f(t('taxId'), inp('taxId', s.taxId)) + '</div>' + f(t('address'), inp('address', s.address)) +
      '<div class="fld"><span>' + t('logo') + '</span><div class="row">' + (s.logo ? '<img class="logo-prev" src="' + esc(s.logo) + '" alt="">' : '') + '<label class="btn ghost small">' + t('chooseLogo') + '<input type="file" id="logo-file" accept="image/*" hidden></label>' + (s.logo ? '<button type="button" class="btn ghost small" data-act="rm-logo">' + t('removeLogo') + '</button>' : '') + '</div></div>' +
      '<div class="card-h"><h3>' + t('paymentDetails') + '</h3></div>' +
      (s.payMethods || []).map(function (m, i) {
        return '<div class="pm-row"><select name="pm_type_' + i + '">' + DT.PAY_TYPES.map(function (x) { return '<option value="' + x + '"' + (m.type === x ? ' selected' : '') + '>' + esc(x === 'bank' ? t('pm_bank') : x === 'other' ? t('pm_other') : DT.PAY_NAMES[x]) + '</option>'; }).join('') + '</select><input name="pm_value_' + i + '" value="' + esc(m.value) + '" placeholder="' + esc(t('pmDetails')) + '"><input name="pm_link_' + i + '" value="' + esc(m.link || '') + '" placeholder="' + esc(t('payLink')) + '"><button type="button" class="icon-btn" data-act="pm-del" data-i="' + i + '" aria-label="' + esc(t('delete')) + '">' + icon('trash') + '</button></div>';
      }).join('') + '<input type="hidden" name="pm_count" value="' + (s.payMethods || []).length + '"><div><button type="button" class="btn ghost small" data-act="pm-add">' + icon('plus') + t('addPayMethod') + '</button></div>' +
      f(t('paymentDetails') + ' (' + t('freeText') + ')', '<textarea name="paymentDetails" rows="2">' + esc(s.paymentDetails) + '</textarea>') +
      '<div class="card-h"><h3>' + t('defaults') + '</h3></div>' +
      '<div class="two">' + f(t('taxCountry'), '<select name="taxPreset">' + taxOpts(s.taxPreset) + '</select>') + f(t('taxName'), inp('defaultTaxName', s.defaultTaxName)) + '</div>' +
      '<div class="three">' + f(t('defaultTax'), inp('defaultTax', s.defaultTax, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('withholding'), inp('defaultWithholding', s.defaultWithholding, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('defaultDue'), inp('defaultDueDays', s.defaultDueDays, 'number', 'min="0" inputmode="numeric"')) + '</div>' +
      '<p class="muted">' + t('taxPresetNote') + '</p>' +
      '<div class="two">' + f(t('lateFee'), sel('lateFeeType', [['percent', t('percent')], ['fixed', t('fixed')]], s.lateFeeType)) + f(t('lateFeeValue'), inp('lateFeeValue', s.lateFeeValue, 'number', 'min="0" step="any" inputmode="decimal"')) + '</div>' +
      '<div class="two">' + f(t('invoicePrefix'), inp('invoicePrefix', s.invoicePrefix)) + f(t('quotePrefix'), inp('quotePrefix', s.quotePrefix)) + '</div>' +
      f(t('defaultNotes'), '<textarea name="defaultNotes" rows="2">' + esc(s.defaultNotes) + '</textarea>') +
      '<div class="two">' + f(t('template'), sel('template', [['modern', t('tpl_modern')], ['classic', t('tpl_classic')], ['minimal', t('tpl_minimal')]], s.template)) + f(t('accent'), '<input type="color" name="accent" value="' + esc(s.accent || '#C9A24B') + '">') + '</div>' +
      '<div class="card-h"><h3>' + t('currencies') + '</h3></div>' +
      f(t('baseCurrency'), curSel('baseCurrency', base, true)) +
      '<details class="rates"><summary>' + t('exchangeRates') + '</summary><p class="muted">' + t('ratesNote') + (s.ratesDate ? ' ' + t('ratesUpdated') + ': ' + esc(s.ratesDate) : '') + '</p><div class="rate-grid">' + DT.CURRENCIES.filter(function (c) { return c !== 'USD'; }).map(function (c) {
        return '<label class="rate"><span><bdi dir="ltr">1 USD =</bdi> ' + c + '</span><input name="rate_' + c + '" type="text" min="0" step="any" inputmode="decimal" value="' + esc(s.rates[c] || '') + '"></label>';
      }).join('') + '</div><button type="button" class="btn ghost small" data-act="rates-paste">' + t('ratesPaste') + '</button></details>' +
      '<div class="card-h"><h3>' + t('goalsTax') + '</h3></div>' +
      '<div class="three">' + f(t('goalMonthly') + ' (' + base + ')', inp('goalMonthly', s.goalMonthly || '', 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('taxEstRate'), inp('taxEstRate', s.taxEstRate, 'number', 'min="0" max="90" step="any" inputmode="decimal"')) + f(t('mileageRate') + ' (' + base + '/km)', inp('mileageRate', s.mileageRate || '', 'number', 'min="0" step="any" inputmode="decimal"')) + '</div>' +
      '<div class="card-h"><h3>' + t('language') + '</h3></div>' +
      '<div class="two">' + f(t('appLanguage'), '<select name="lang">' + langOpts(s.lang) + '</select>') + f(t('docLanguage'), '<select name="docLang">' + langOpts(s.docLang) + '</select>') + '</div>' +
      '<div class="two">' + f(t('digits'), sel('digits', [['latin', '1 2 3'], ['arabic', '١ ٢ ٣']], s.digits)) + f(t('theme'), sel('theme', [['dark', t('dark')], ['light', t('light')]], s.theme)) + '</div>' +
      '<div class="fld"><span>' + t('sound') + '</span><div class="row"><button type="button" class="btn ghost small" data-act="sound-toggle" aria-pressed="' + (window.NiloSound && !NiloSound.muted() ? 'true' : 'false') + '">' + (window.NiloSound && !NiloSound.muted() ? t('soundOn') : t('soundOff')) + '</button></div><p class="muted">' + t('soundNote') + '</p></div>' +
      '<p class="muted">' + t('digitsNote') + '</p>' +
      '<div class="row"><button class="btn primary" type="submit">' + t('save') + '</button></div></form>';
    h += '<div class="card"><div class="card-h"><h3>' + t('data') + '</h3></div><p class="muted">' + t('dataNote') + '</p><div class="row wrap"><button class="btn ghost" data-act="backup">' + t('backup') + '</button><label class="btn ghost">' + t('restore') + '<input type="file" id="restore-file" accept="application/json,.json" hidden></label><label class="btn ghost">' + t('importClients') + '<input type="file" id="import-clients" accept=".csv,text/csv" hidden></label><label class="btn ghost">' + t('importTx') + '<input type="file" id="import-tx" accept=".csv,text/csv" hidden></label><button class="btn ghost" data-act="sample">' + t('sampleData') + '</button><button class="btn danger" data-act="wipe">' + t('wipe') + '</button></div></div>';
    if (NiloUI.syncCard) h += NiloUI.syncCard();
    h += '<div class="card"><div class="card-h"><h3>' + t('about') + '</h3></div><p class="muted">' + t('aboutText') + '</p><p class="muted">' + t('installHint') + '</p><p class="muted">v' + (NiloData.VERSION || '4.0.0') + ' · Nilowave Studio Licence · <a href="https://github.com/nilowave-studio/nilo-freelance" target="_blank" rel="noopener">github.com/nilowave-studio/nilo-freelance</a></p></div>';
    return shell('settings', h);
  };

  /* ---------- Privacy screen (#/privacy) ---------- */
  views.privacy = function () {
    var seal = window.NiloSeal || null;
    var sealed = !!(seal && seal.isSealed && seal.isSealed());
    var locked = !!(seal && seal.isLocked && seal.isLocked());
    var net = (seal && seal.netAttempts) ? seal.netAttempts().count : 0;
    var h = '<h1>' + t('pvTitle') + '</h1>';
    h += '<div class="card"><div class="card-h"><h3>' + t('pvStateTitle') + '</h3></div><div class="row wrap">' +
      (sealed ? '<span class="pill">' + (locked ? t('sealLockedShort') : t('sealOpen')) + '</span><a class="btn ghost small" href="#/seal">' + t('sealLockNow') + '</a>'
              : '<a class="btn ghost small" href="#/seal">' + t('sealInMore') + '</a>') +
      '</div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('pvNetTitle') + '</h3></div>' +
      '<p class="pv-zero"><b id="pv-net">' + net + '</b> <span>' + esc(t('pvNetCount')) + '</span></p>' +
      '<p class="muted">' + esc(t('pvNetNote')) + '</p><p class="muted">' + esc(t('pvNetTwo')) + '</p>' +
      '<div class="pv-verify"><b>' + esc(t('pvVerifyTitle')) + '</b><p class="muted">' + esc(t('pvVerifySteps')) + '</p></div>' +
      '<div class="row wrap"><button type="button" class="btn ghost small" data-act="pv-csp">' + esc(t('pvCopyCsp')) + '</button></div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + t('pvDataTitle') + '</h3></div>' +
      '<p class="muted">' + esc(t(sealed ? 'pvDataNoteSealed' : 'pvDataNote')) + '</p>' +
      '<p class="muted">' + esc(t('pvSize')) + ': <b id="pv-size">' + esc(t('pvDash')) + '</b></p>' +
      '<div class="row wrap"><button type="button" class="btn ghost small" data-act="v3-backup-enc">' + esc(t('backupEncrypted')) + '</button></div></div>';
    var pairs = [['pvT1', 'pvN1'], ['pvT2', 'pvN2'], ['pvT3', 'pvN3'], ['pvT4', 'pvN4'], ['pvT5', 'pvN5']];
    h += '<div class="card"><div class="card-h"><h3>' + t('pvThreatsTitle') + '</h3></div><div class="pv-threats">' +
      '<div class="pv-th-h">' + esc(t('pvProtects')) + '</div><div class="pv-th-h">' + esc(t('pvNoProtect')) + '</div>' +
      pairs.map(function (r) { return '<div class="pv-th ok">' + esc(t(r[0])) + '</div><div class="pv-th no">' + esc(t(r[1])) + '</div>'; }).join('') +
      '</div></div>';
    h += '<div class="card"><div class="card-h"><h3>' + esc(t('pvDanger')) + '</h3></div><div class="row wrap">' +
      '<button type="button" class="btn danger" data-act="wipe">' + esc(t('pvWipeAll')) + '</button></div></div>';
    return shell('privacy', h);
  };

  /* ---------- Router ---------- */
  var __booted = false;
  function render() {
    if (!__booted) { __booted = true; try { if (window.__niloBootDone) window.__niloBootDone(true); } catch (e) {} }
    /* Sealed and locked: the lock screen owns the window, and the app content
       is destroyed rather than hidden behind it. */
    if (window.NiloSeal && window.NiloSeal.gate()) return;
    applyLang();
    var h = location.hash || '#/home';
    var parts = h.replace(/^#\//, '').split('/'), name = parts[0] || 'home', html;
    if (name === 'doc') html = views.doc(parts[1] || '');
    else if (name === 'print') { var pv = views['print' + (parts[1] === 'doc' ? 'doc' : parts[1])]; html = pv ? pv(parts[2]) : '<p>—</p>'; }
    else if (typeof views[name] === 'function' && name.indexOf('print') !== 0) html = views[name](parts[1]);
    else html = views.home ? views.home() : views.dashboard();
    document.body.classList.toggle('is-print', name === 'print');
    $app.innerHTML = html;
    clearInterval(timerTick);
    if (document.getElementById('tclock')) {
      timerTick = setInterval(function () { var r = runningEntry(), el = document.getElementById('tclock'); if (r && el) el.textContent = elapsed(r); }, 1000);
    }
    if (name !== 'doc' && name !== 'print') draftDoc = null;
    if (NiloUI.afterRender) NiloUI.afterRender(name, parts);
    if (name === 'privacy') {
      var sizeEl = document.getElementById('pv-size');
      if (sizeEl && navigator.storage && navigator.storage.estimate) {
        navigator.storage.estimate().then(function (e) {
          var b = e.usage || 0;
          sizeEl.textContent = b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
        }, function () {});
      }
    }
  }

  function refreshDocTotals() {
    var el = document.getElementById('totals'); if (!el || !draftDoc) return;
    el.innerHTML = totalsHtml(draftDoc, C.docTotals(draftDoc));
    Array.prototype.forEach.call(document.querySelectorAll('.item'), function (row, i) {
      var it = draftDoc.items[i]; if (it) row.querySelector('.line-total').textContent = money((Number(it.qty) || 0) * (Number(it.price) || 0), draftDoc.currency);
    });
  }

  /* ---------- Events ---------- */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (NiloUI.onInput) NiloUI.onInput(el);
    if (draftDoc && el.dataset) {
      if (el.dataset.i !== undefined) { draftDoc.items[Number(el.dataset.i)][el.dataset.k] = el.value; refreshDocTotals(); }
      else if (el.dataset.d && el.dataset.rerender === undefined && el.tagName !== 'SELECT') { draftDoc[el.dataset.d] = el.value; if (['discountValue', 'taxRate'].indexOf(el.dataset.d) >= 0) refreshDocTotals(); }
    }
    if (draftDoc && el.dataset && el.dataset.sch !== undefined) { var row = draftDoc.schedule[Number(el.dataset.sch)]; if (row) row[el.dataset.k] = el.value; }
    if (draftDoc && el.dataset && el.dataset.rec === 'next') { draftDoc.recurring = draftDoc.recurring || { active: true, every: 'month' }; draftDoc.recurring.next = el.value; }
    if (el.dataset && el.dataset.search !== undefined) { views._q = el.value; var pos = el.selectionStart; render(); var n = document.querySelector('[data-search]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (draftDoc && el.dataset && el.dataset.d) {
      draftDoc[el.dataset.d] = el.value;
      if (el.dataset.d === 'clientId') { draftDoc.projectId = ''; var c = S.find('clients', el.value); if (c && draftDoc.isNew) draftDoc.currency = c.currency; }
      if (el.dataset.d === 'projectId') { var p = S.find('projects', el.value); if (p && draftDoc.isNew) draftDoc.currency = p.currency; }
      if (el.dataset.rerender !== undefined) render(); else refreshDocTotals();
    }
    if (draftDoc && el.dataset && el.dataset.rec) {
      var rc = draftDoc.recurring = draftDoc.recurring || { active: false, every: 'month', next: '' };
      if (el.dataset.rec === 'active') { rc.active = el.checked; if (rc.active && !rc.next) rc.next = C.advanceDate(draftDoc.issueDate || C.todayISO(), rc.every || 'month'); render(); }
      else if (el.dataset.rec === 'every') { rc.every = el.value; rc.next = C.advanceDate(draftDoc.issueDate || C.todayISO(), rc.every); render(); }
      else rc.next = el.value;
    }
    if (el.name === 'taxPreset' && el.form) {
      var pr = DT.TAX.filter(function (x) { return x.id === el.value; })[0];
      if (pr) { el.form.elements.defaultTax.value = pr.rate; el.form.elements.defaultTaxName.value = pr.name; }
    }
    if (el.id === 'import-clients' && el.files[0]) importFile(el.files[0], 'clients');
    if (el.id === 'import-tx' && el.files[0]) importFile(el.files[0], 'tx');
    if (el.id === 'rep-month') { views._month = el.value || views._month; render(); }
    if (el.dataset && el.dataset.qstatus !== undefined && draftDoc) { draftDoc.status = el.value; S.upsert('documents', JSON.parse(JSON.stringify(draftDoc))); render(); }
    if (el.id === 'logo-file' && el.files[0]) readLogo(el.files[0]);
    if (el.id === 'restore-file' && el.files[0]) restoreFile(el.files[0]);
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'settings-form') {
      e.preventDefault();
      collectSettings(e.target);
      render(); toast(t('saved'));
    }
  });

  function importFile(file, kind) {
  var _bad = window.NiloUI.checkFile(file, 'csv');
  if (_bad) { toast(t(_bad === 'big' ? 'fileTooBig' : 'fileType')); return; }
    var rd = new FileReader();
    rd.onload = function () {
      var rows = C.parseCSV(rd.result), n = 0;
      if (C.parseCSV.truncated) toast(t('tooManyRows'));
      if (kind === 'clients') {
        C.importClients(rows).forEach(function (c) { if (!c.currency) c.currency = st().settings.baseCurrency; S.upsert('clients', c); n++; });
      } else {
        C.importTransactions(rows, st().settings.baseCurrency).forEach(function (x) { S.upsert('transactions', x); n++; });
      }
      S.flush(); render(); toast(n ? t('imported') + ': ' + nd(n) : t('importNone'));
    };
    rd.readAsText(file);
  }

  function readLogo(file) {
  var _bad = window.NiloUI.checkFile(file, 'image');
  if (_bad) { toast(t(_bad === 'big' ? 'fileTooBig' : 'fileType')); return; }
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 400, r = Math.min(1, max / Math.max(img.width, img.height));
      var cv = document.createElement('canvas'); cv.width = Math.round(img.width * r); cv.height = Math.round(img.height * r);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      st().settings.logo = cv.toDataURL('image/png'); URL.revokeObjectURL(url); S.save(); render();
    };
    img.src = url;
  }
  function download(name, text, mime) {
    var a = document.createElement('a'), b = new Blob([text], { type: mime });
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function restoreFile(file) {
  var _bad = window.NiloUI.checkFile(file, 'json');
  if (_bad) { toast(t(_bad === 'big' ? 'fileTooBig' : 'fileType')); return; }
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var v = JSON.parse(rd.result);
        if (!C.validateState(v)) throw new Error('bad');
        if (!confirm(t('restoreConfirm'))) return;
        v = S.migrate(v); S.replace(v); render(); toast(t('restoreOk'));
      } catch (e) { toast(t('restoreBad')); }
    };
    rd.readAsText(file);
  }
  function csvReport() {
    var month = views._month || C.todayISO().slice(0, 7), rows = [['date', 'type', 'amount', 'currency', 'category', 'client', 'note']];
    st().transactions.filter(function (x) { return x.date.slice(0, 7) === month; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (x) {
      rows.push([x.date, x.kind, x.amount, x.currency, x.category, x.clientId ? clientName(x.clientId) : '', x.note]);
    });
    download('nilo-freelance-' + month + '.csv', C.toCSV(rows), 'text/csv;charset=utf-8');
  }

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && String(e.key).toLowerCase() === 'l') { e.preventDefault(); panic(); }
  });
  (function () {
    var n = 0, t0 = 0;
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('.brand, .brand-m')) return;
      var now = Date.now();
      n = now - t0 < 700 ? n + 1 : 1; t0 = now;
      if (n >= 3) { n = 0; panic(); }
    });
  })();

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) { var go = e.target.closest('[data-go]'); if (go) location.hash = go.dataset.go; return; }
    var act = el.dataset.act, id = el.dataset.id, s = st();
    switch (act) {
      case 'panic': panic(); break;
      case 'pv-csp': (function () {
        var m = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
        var txt = m ? m.getAttribute('content') : '';
        var done = function () { toast(t('pvCopied')); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, done);
        else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); done(); }
      })(); break;
      case 'new-client': modal(t('newClient'), clientForm(), saveClient()); break;
      case 'edit-client': var c = S.find('clients', id); modal(t('editClient'), clientForm(c), saveClient(c), { onDelete: function () { S.remove('clients', id); render(); } }); break;
      case 'new-project': modal(t('newProject'), projectForm(), saveProject()); break;
      case 'edit-project': var p = S.find('projects', id); modal(t('editProject'), projectForm(p), saveProject(p), { onDelete: function () { S.remove('projects', id); render(); } }); break;
      case 'new-doc': location.hash = '#/doc/new-' + el.dataset.type; break;
      case 'quick-project': modal(t('newProject'), projectForm(), saveProject()); break;
      case 'doc-new-client':
        modal(t('newClient'), clientForm(), function (d) {
          if (!d.name.trim()) return t('clientRequired');
          var savedC = S.upsert('clients', { id: '', name: d.name.trim(), company: d.company, email: d.email, phone: d.phone, address: d.address, currency: d.currency, taxId: d.taxId, notes: d.notes });
          if (draftDoc) { draftDoc.clientId = savedC.id; if (draftDoc.isNew) draftDoc.currency = savedC.currency; }
          render();
        }); break;
      case 'doc-filter': views._docFilter = el.dataset.v; render(); break;
      case 'tx-filter': views._txFilter = el.dataset.v; render(); break;
      case 'add-item': draftDoc.items.push({ id: C.uid(), desc: '', qty: 1, price: 0 }); render(); break;
      case 'del-item': if (draftDoc.items.length > 1) { draftDoc.items.splice(Number(el.dataset.i), 1); render(); } break;
      case 'add-unbilled':
        var ents = unbilledFor(draftDoc), byP = {};
        ents.forEach(function (x) { byP[x.projectId] = (byP[x.projectId] || 0) + C.entryHours(x); });
        draftDoc.items = draftDoc.items.filter(function (i) { return (i.desc || '').trim() || Number(i.price); });
        Object.keys(byP).forEach(function (pid) { var pr = S.find('projects', pid); draftDoc.items.push({ id: C.uid(), desc: (pr ? pr.name : '') + ' · ' + t('hours'), qty: C.round2(byP[pid]), price: pr ? C.convert(pr.rate, pr.currency, draftDoc.currency, s.settings.usdRate) : 0 }); });
        draftDoc._billIds = (draftDoc._billIds || []).concat(ents.map(function (x) { return x.id; }));
        render(); toast(t('unbilledAdded')); break;
      case 'doc-save': saveDoc(); break;
      case 'doc-print': if (saveDoc()) location.hash = '#/print/doc/' + draftDoc.id; break;
      case 'do-print': window.print(); break;
      case 'mark-sent': draftDoc.status = 'sent'; S.upsert('documents', JSON.parse(JSON.stringify(draftDoc))); render(); break;
      case 'add-payment':
        var tt = C.docTotals(draftDoc);
        modal(t('recordPayment'), f(t('amount'), inp('amount', tt.due, 'number', 'min="0" step="any" inputmode="decimal"')) + f(t('paymentDate'), inp('date', C.todayISO(), 'date')), function (d) {
          var a = Number(d.amount); if (!(a > 0)) return t('amountRequired');
          if (a > tt.due) a = tt.due;
          draftDoc.payments.push({ id: C.uid(), date: d.date, amount: a }); if (draftDoc.status === 'draft') draftDoc.status = 'sent';
          S.upsert('documents', JSON.parse(JSON.stringify(draftDoc)));
          S.upsert('transactions', { id: '', kind: 'income', amount: a, currency: draftDoc.currency, date: d.date, category: '', clientId: draftDoc.clientId, note: draftDoc.number, docId: draftDoc.id });
          render();
        }); break;
      case 'to-invoice':
        var inv = JSON.parse(JSON.stringify(draftDoc)); inv.id = ''; inv.type = 'invoice'; inv.status = 'draft'; inv.payments = [];
        inv.number = C.nextNumber(s.documents, 'invoice', s.settings.invoicePrefix, new Date().getFullYear()); inv.issueDate = C.todayISO(); inv.dueDate = C.addDays(inv.issueDate, s.settings.defaultDueDays); delete inv.isNew;
        draftDoc.status = 'accepted'; S.upsert('documents', JSON.parse(JSON.stringify(draftDoc)));
        var saved = S.upsert('documents', inv); location.hash = '#/doc/' + saved.id; break;
      case 'dup-doc':
        var cp = JSON.parse(JSON.stringify(draftDoc)); cp.id = ''; cp.status = 'draft'; cp.payments = []; cp.issueDate = C.todayISO();
        cp.number = C.nextNumber(s.documents, cp.type, cp.type === 'invoice' ? s.settings.invoicePrefix : s.settings.quotePrefix, new Date().getFullYear());
        cp.dueDate = C.addDays(cp.issueDate, cp.type === 'invoice' ? s.settings.defaultDueDays : 30);
        var sv = S.upsert('documents', cp); location.hash = '#/doc/' + sv.id; break;
      case 'del-doc':
        if (confirm(t('confirmDelete'))) { var did = draftDoc.id; S.remove('documents', did); s.transactions = s.transactions.filter(function (x) { return x.docId !== did; }); S.save(); draftDoc = null; location.hash = '#/documents'; } break;
      case 'start-timer':
        var pid = document.getElementById('t-proj').value;
        if (runningEntry()) { toast(t('timerAlready')); break; }
        S.upsert('timeEntries', { id: '', projectId: pid, desc: document.getElementById('t-desc').value, start: Date.now(), end: 0, billable: true, billed: false }); S.flush(); render(); break;
      case 'stop-timer': var r = runningEntry(); if (r) { r.end = Date.now(); S.save(); S.flush(); render(); } break;
      case 'manual-time': modal(t('manualEntry'), timeForm(), saveTime()); break;
      case 'edit-time': var te = S.find('timeEntries', id); modal(t('edit'), timeForm(te), saveTime(te), { onDelete: function () { S.remove('timeEntries', id); render(); } }); break;
      case 'new-tx': modal(el.dataset.kind === 'income' ? t('income') : t('expense'), txForm({ kind: el.dataset.kind }), saveTx()); break;
      case 'edit-tx': var x = S.find('transactions', id); modal(t('edit'), txForm(x), saveTx(x), { onDelete: function () { S.remove('transactions', id); render(); } }); break;
      case 'csv': csvReport(); break;
      case 'print-report': location.hash = '#/print/report/' + (views._month || C.todayISO().slice(0, 7)); break;
      case 'rm-logo': s.settings.logo = ''; S.save(); render(); break;
      case 'backup':
        var sealedNow = !!(window.NiloSeal && window.NiloSeal.isSealed && window.NiloSeal.isSealed());
        modal(t('backupWarnTitle'), '<p class="muted">' + esc(t('backupWarn') + (sealedNow ? ' ' + t('backupWarnSealed') : '')) + '</p>',
          function () { download('nilo-freelance-backup-' + C.todayISO() + '.json', JSON.stringify(s, null, 2), 'application/json'); },
          { submitLabel: t('backupDownload') });
        break;
      case 'sample': if ((!s.clients.length && !s.documents.length) || confirm(t('sampleConfirm'))) { var smp = NiloSample.build(L()); smp.settings.theme = s.settings.theme; S.replace(smp); render(); } break;
      case 'pm-add': var fm = document.getElementById('settings-form'); if (fm) collectSettings(fm); s.settings.payMethods.push({ type: 'bank', value: '' }); S.save(); render(); break;
      case 'pm-del': var fm2 = document.getElementById('settings-form'); if (fm2) collectSettings(fm2); s.settings.payMethods.splice(Number(el.dataset.i), 1); S.save(); render(); break;
      case 'rates-paste':
        var fm3 = document.getElementById('settings-form'); if (fm3) collectSettings(fm3);
        modal(t('ratesPasteTitle'), '<p class="muted">' + esc(t('ratesPasteLead')) + '</p>' +
          '<div class="fld"><span>' + esc(t('ratesPasteLabel')) + '</span><textarea name="rates" rows="7" dir="ltr" spellcheck="false" placeholder="' + esc(t('ratesPastePh')) + '"></textarea></div>', function (v) {
          var got = C.parseRates(v.rates), n = 0;
          Object.keys(got).forEach(function (c) {
            if (DT.CURRENCIES.indexOf(c) >= 0 && got[c] > 0) { s.settings.rates[c] = Number(got[c].toPrecision(6)); n++; }
          });
          if (!n) return t('ratesPasteBad');
          s.settings.rates.USD = 1;
          if (s.settings.rates.EGP) s.settings.usdRate = s.settings.rates.EGP;
          s.settings.ratesDate = C.todayISO(); S.save(); render(); toast(t('ratesPasteOk') + ': ' + nd(n));
        }); break;
      case 'add-milestone': draftDoc.schedule = draftDoc.schedule || []; draftDoc.schedule.push({ label: '', percent: draftDoc.schedule.length ? 0 : 30 }); render(); break;
      case 'del-milestone': draftDoc.schedule.splice(Number(el.dataset.i), 1); render(); break;
      case 'wipe': if (confirm(t('wipeConfirm'))) { var e0 = S.emptyState(); e0.settings.lang = s.settings.lang; S.replace(e0); render(); } break;
      default: if (NiloUI.acts[act]) NiloUI.acts[act](el, id, s);
    }
  });
  window.addEventListener('hashchange', render);
  window.addEventListener('beforeunload', function () { S.flush(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) S.flush(); });

  window.NiloUI = NiloUI_ref();
  function NiloUI_ref() {
    return { views: views, acts: {}, shell: shell, modal: modal, f: f, inp: inp, sel: sel, esc: esc, bi: bi, t: t, L: L, isRtl: isRtl, dl: dl, money: money, nd: nd, fmtDate: fmtDate, monthName: monthName,
      toast: toast, icon: icon, render: render, st: st, setRedactClients: function (v) { REDACT_CLIENTS = !!v; }, emptyBox: emptyBox, stat: stat, clientName: clientName, projectName: projectName, download: download, curOpts: curOpts, printShell: printShell, dashHooks: dashHooks,
      langOpts: langOpts, typeLabel: typeLabel, catLabel: catLabel, CATS: function () { return CATS; }, yearChart: yearChart, reportBody: reportBody, clientForm: clientForm, saveClient: saveClient, getDraft: function () { return draftDoc; }, setDraft: function (d) { draftDoc = d; } };
  }
  NiloUI.start = function () {
    S.load().then(function () {
      if (S.locked && window.NiloSeal && window.NiloSeal.bootGate()) return;
      var q = /[?&]sample=(\w\w)/.exec(location.search);
      if (q) { var sm = NiloSample.build(q[1]); if (/theme=light/.test(location.search)) sm.settings.theme = 'light'; S.replace(sm); }
      var made = C.generateRecurring(S.state, C.todayISO());
      var madeX = C.generateRecurringExpenses ? C.generateRecurringExpenses(S.state, C.todayISO()) : [];
      if (made.length || madeX.length) { S.save(); setTimeout(function () { toast((made.length ? t('recurringMade') + ': ' + nd(made.length) + ' ' : '') + (madeX.length ? t('recMadeX') + ': ' + nd(madeX.length) : '')); }, 400); }
      render();
      if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  };
})();
