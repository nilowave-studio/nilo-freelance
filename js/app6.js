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
    var pages = [['dashboard', 'dashboard', 'home'], ['documents', 'documents', 'doc'], ['agreements', 'agreements', 'sign'], ['time', 'time', 'clock'],
      ['money', 'money', 'coins'], ['clients', 'clients', 'users'], ['projects', 'projects', 'folder'], ['tasks', 'tasks', 'board'],
      ['calendar', 'calendar', 'cal'], ['leads', 'leads', 'target'], ['reports', 'reports', 'chart'], ['tools', 'tools', 'calc'],
      ['portfolio', 'portfolio', 'globe'], ['settings', 'settings', 'gear']].concat(EXTRA_PAGES);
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
