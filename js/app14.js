/* Nilo Freelance v9.5.0 "Planning & growth": deadlines list, lead-source analysis, price-raise
   plan with client notice drafts, work-samples library, lessons-learned log, vacation mode. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc;
  function st() { return S.state; }

  I.add('en', {
    deadlines: 'Deadlines', deadlinesNote: 'Everything with a due date in one list: tasks, projects, invoices and lead follow-ups.',
    dlOverdue: 'Overdue', dlWeek: 'Next 7 days', dlMonth: 'Next 30 days', dlLater: 'Later', noDeadlines: 'No upcoming deadlines.',
    sources: 'Lead sources', sourcesNote: 'Where your leads come from and which sources actually turn into paid work. Based on the source field of each lead.',
    srcLeads: 'Leads', srcWon: 'Won', srcLost: 'Lost', srcRate: 'Win rate', srcValue: 'Won value', noSources: 'No leads yet. Add leads with a source to see which channel works best.', srcNone: 'No source', srcBest: 'Best win rate',
    raise: 'Price-raise plan', raiseNote: 'Plan a rate increase and send each client a polite notice with enough lead time. Rates here are planning figures; your projects change only when you edit them.',
    raisePct: 'Raise (%)', raiseDate: 'Effective date', raiseSave: 'Save plan', raiseRows: 'Active projects with an hourly rate', raiseOld: 'Now', raiseNew: 'New', raiseNotice: 'Send notice', noRaise: 'No active project has an hourly rate yet. Set a rate on a project first.', raiseShort: 'Tip: give clients at least 30 days notice.',
    raiseMsg: 'Hello {name}, thank you for working with me. From {date} my rate will move from {old} to {new} per hour to reflect rising costs and the quality we deliver together. Work already agreed stays at the current rate. Happy to talk it through. {business}',
    samples: 'Work samples', samplesNote: 'A private shelf of your best work with links and tags, so the right sample is one tap away when a client asks.',
    newSample: 'New sample', sampleTitle: 'Title', sampleUrl: 'Link', sampleTags: 'Tags (comma separated)', sampleNote: 'What to say about it', noSamples: 'No samples yet. Save links to your best work.', sampleCopy: 'Copy message', sampleOpen: 'Open', sampleMsg: 'Here is a relevant sample of my work: {title} {url}', titleRequired: 'Enter a title', filterTag: 'Filter by tag',
    lessons: 'Lessons learned', lessonsNote: 'After each project, note what worked and what to change. Re-read before pricing the next one.',
    newLesson: 'New lesson', lessonWell: 'What went well', lessonChange: 'What to change', lessonProject: 'Project or client', noLessons: 'No lessons yet. Close the loop after your next project.', lessonRequired: 'Write at least one note',
    vacation: 'Vacation mode', vacationNote: 'Set dates away. A banner shows on your home screen and you get a ready auto-reply to paste in your messages. Nothing is sent automatically.',
    vacOn: 'Vacation mode on', vacFrom: 'From', vacTo: 'Back on', vacBackup: 'Contact for urgent matters', vacSave: 'Save', vacActive: 'You are away', vacUntil: 'back on', vacCopy: 'Copy auto-reply', vacUpcoming: 'Upcoming break',
    vacMsg: 'Hello, I am away from {from} until {to} and will reply when I am back. {backup}Thank you for your patience. {business}', vacBackupLine: 'For urgent matters contact: {x}. '
  });
  I.add('ar', {
    deadlines: 'المواعيد النهائية', deadlinesNote: 'كل ما له موعد في قائمة واحدة: المهام والمشاريع والفواتير ومتابعات العملاء المحتملين.',
    dlOverdue: 'متأخر', dlWeek: 'الأيام السبعة القادمة', dlMonth: 'الثلاثون يومًا القادمة', dlLater: 'لاحقًا', noDeadlines: 'لا مواعيد قادمة.',
    sources: 'مصادر العملاء', sourcesNote: 'من أين يأتيك العملاء المحتملون وأي مصدر يتحول فعلًا إلى عمل مدفوع. يعتمد على حقل المصدر في كل عميل محتمل.',
    srcLeads: 'محتملون', srcWon: 'تم الفوز', srcLost: 'خسارة', srcRate: 'نسبة الفوز', srcValue: 'قيمة المكسوب', noSources: 'لا عملاء محتملون بعد. أضف عملاء محتملين مع المصدر لترى أي قناة أفضل.', srcNone: 'بلا مصدر', srcBest: 'أعلى نسبة فوز',
    raise: 'خطة رفع الأسعار', raiseNote: 'خطّط لزيادة سعرك وأرسل لكل عميل إشعارًا مهذبًا بمهلة كافية. الأرقام هنا تقديرية للتخطيط، ولا تتغير مشاريعك إلا إذا عدّلتها بنفسك.',
    raisePct: 'نسبة الزيادة %', raiseDate: 'تاريخ السريان', raiseSave: 'احفظ الخطة', raiseRows: 'المشاريع النشطة التي لها سعر ساعة', raiseOld: 'الحالي', raiseNew: 'الجديد', raiseNotice: 'أرسل إشعارًا', noRaise: 'لا مشروع نشط له سعر ساعة. حدد سعرًا لمشروع أولًا.', raiseShort: 'نصيحة: امنح العملاء مهلة 30 يومًا على الأقل.',
    raiseMsg: 'مرحبًا {name}، شكرًا لتعاملك معي. ابتداءً من {date} سيرتفع سعر ساعتي من {old} إلى {new} بما يعكس ارتفاع التكاليف وجودة ما ننجزه معًا. الأعمال المتفق عليها سابقًا تبقى بالسعر الحالي. يسعدني الحديث في الأمر. {business}',
    samples: 'نماذج الأعمال', samplesNote: 'رف خاص لأفضل أعمالك بروابط ووسوم، فيصير النموذج المناسب على بعد لمسة حين يطلبه عميل.',
    newSample: 'نموذج جديد', sampleTitle: 'العنوان', sampleUrl: 'الرابط', sampleTags: 'الوسوم (مفصولة بفاصلة)', sampleNote: 'ما تقوله عن العمل', noSamples: 'لا نماذج بعد. احفظ روابط أفضل أعمالك.', sampleCopy: 'انسخ الرسالة', sampleOpen: 'افتح', sampleMsg: 'هذا نموذج مناسب من أعمالي: {title} {url}', titleRequired: 'اكتب العنوان', filterTag: 'تصفية بالوسم',
    lessons: 'الدروس المستفادة', lessonsNote: 'بعد كل مشروع دوّن ما نجح وما يجب تغييره. أعد قراءتها قبل تسعير المشروع التالي.',
    newLesson: 'درس جديد', lessonWell: 'ما نجح', lessonChange: 'ما سأغيّره', lessonProject: 'المشروع أو العميل', noLessons: 'لا دروس بعد. أغلق الحلقة بعد مشروعك القادم.', lessonRequired: 'اكتب ملاحظة واحدة على الأقل',
    vacation: 'وضع الإجازة', vacationNote: 'حدد أيام غيابك. يظهر شريط على الشاشة الرئيسية وتحصل على رد تلقائي جاهز تنسخه في رسائلك. لا يُرسل شيء تلقائيًا.',
    vacOn: 'تفعيل وضع الإجازة', vacFrom: 'من', vacTo: 'أعود في', vacBackup: 'جهة اتصال للأمور العاجلة', vacSave: 'احفظ', vacActive: 'أنت في إجازة', vacUntil: 'تعود في', vacCopy: 'انسخ الرد التلقائي', vacUpcoming: 'إجازة قادمة',
    vacMsg: 'مرحبًا، أنا في إجازة من {from} حتى {to} وسأرد عند عودتي. {backup}شكرًا لصبرك. {business}', vacBackupLine: 'للأمور العاجلة تواصل مع: {x}. '
  });

  var NOW = function () { return C.todayISO(); };
  function toast(k) { U.toast(t(k)); }
  function copy(text, k) { if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast(k || 'copied'); }, function () { toast(k || 'copied'); }); else toast(k || 'copied'); }
  function fill(s, o) { Object.keys(o).forEach(function (k) { s = s.split('{' + k + '}').join(o[k]); }); return s; }
  function biz() { return st().settings.businessName || ''; }

  /* ---------- deadlines ---------- */
  function allDeadlines() {
    var s = st(), ev = [];
    function add(date, kind, title, href) { if (date) ev.push({ date: date, kind: kind, title: title, href: href }); }
    (s.tasks || []).forEach(function (x) { if (x.status !== 'done') add(x.due, 'task', x.title, '#/tasks'); });
    (s.projects || []).forEach(function (p) { if (p.status !== 'done') add(p.deadline, 'project', p.name, '#/projects'); });
    (s.documents || []).forEach(function (d) { if (d.type === 'invoice' && d.status !== 'draft' && C.effectiveStatus && C.effectiveStatus(d) !== 'paid') add(d.dueDate, 'invoice', d.number, '#/doc/' + d.id); });
    (s.leads || []).forEach(function (l) { if (l.stage !== 'won' && l.stage !== 'lost') add(l.followUp, 'followup', l.name, '#/leads'); });
    return ev.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  views.deadlines = function () {
    var today = NOW(), w = C.addDays(today, 7), m = C.addDays(today, 30), ev = allDeadlines();
    var groups = [['dlOverdue', function (x) { return x.date < today; }, 'warn'], ['dlWeek', function (x) { return x.date >= today && x.date <= w; }], ['dlMonth', function (x) { return x.date > w && x.date <= m; }], ['dlLater', function (x) { return x.date > m; }]];
    var h = '<div class="page-h"><h1>' + t('deadlines') + '</h1></div><p class="muted">' + t('deadlinesNote') + '</p>';
    if (!ev.length) return U.shell('deadlines', h + U.emptyBox(t('noDeadlines')));
    groups.forEach(function (g) {
      var rows = ev.filter(g[1]);
      if (!rows.length) return;
      h += '<div class="card"><div class="card-h"><h3>' + t(g[0]) + '</h3><span class="chip">' + U.nd(rows.length) + '</span></div><ul class="list">' + rows.map(function (x) {
        return '<li><span class="dot ev-' + x.kind + '"></span><a class="grow" href="' + x.href + '">' + esc(x.title) + '</a><small>' + t('ev_' + x.kind) + '</small><small' + (g[2] ? ' class="warn"' : '') + '>' + esc(U.fmtDate(x.date)) + '</small></li>';
      }).join('') + '</ul></div>';
    });
    return U.shell('deadlines', h);
  };

  /* ---------- lead sources ---------- */
  views.sources = function () {
    var s = st(), base = s.settings.baseCurrency, rates = C.ratesOf(s.settings), map = {};
    (s.leads || []).forEach(function (l) {
      var k = String(l.source || '').trim().toLowerCase() || '';
      var o = map[k] = map[k] || { name: String(l.source || '').trim(), n: 0, won: 0, lost: 0, val: 0 };
      o.n++; if (l.stage === 'won') { o.won++; o.val += C.convert(Number(l.value) || 0, l.currency, base, rates); } else if (l.stage === 'lost') o.lost++;
    });
    var rows = Object.keys(map).map(function (k) { var o = map[k]; o.closed = o.won + o.lost; o.rate = o.closed ? Math.round(o.won / o.closed * 100) : null; return o; }).sort(function (a, b) { return b.val - a.val || b.n - a.n; });
    var h = '<div class="page-h"><h1>' + t('sources') + '</h1></div><p class="muted">' + t('sourcesNote') + '</p>';
    if (!rows.length) return U.shell('sources', h + U.emptyBox(t('noSources')));
    var best = rows.filter(function (o) { return o.rate !== null && o.closed >= 2; }).sort(function (a, b) { return b.rate - a.rate; })[0];
    if (best) h += '<div class="stats">' + U.stat(t('srcBest'), U.nd(best.rate) + '%', 'in', best.name || t('srcNone')) + '</div>';
    h += '<div class="cards">' + rows.map(function (o) {
      return '<div class="card"><div class="card-h"><h3>' + esc(o.name || t('srcNone')) + '</h3><span class="chip">' + U.nd(o.n) + ' ' + t('srcLeads') + '</span></div>' +
        '<div class="kv"><span>' + t('srcWon') + '</span><b>' + U.nd(o.won) + '</b></div><div class="kv"><span>' + t('srcLost') + '</span><b>' + U.nd(o.lost) + '</b></div>' +
        '<div class="kv"><span>' + t('srcRate') + '</span><b>' + (o.rate === null ? '-' : U.nd(o.rate) + '%') + '</b></div><div class="kv"><span>' + t('srcValue') + '</span><b>' + U.money(o.val, base) + '</b></div></div>';
    }).join('') + '</div>';
    return U.shell('sources', h);
  };

  /* ---------- price-raise plan ---------- */
  function raiseRows() {
    var s = st(), pct = Number(s.settings.raisePct) || 0;
    return (s.projects || []).filter(function (p) { return p.status !== 'done' && Number(p.rate) > 0; }).map(function (p) {
      var nw = Math.round(Number(p.rate) * (1 + pct / 100) * 100) / 100, cl = p.clientId ? S.find('clients', p.clientId) : null;
      return { p: p, cl: cl, old: Number(p.rate), nw: nw };
    });
  }
  views.raise = function () {
    var s = st(), set = s.settings, pct = Number(set.raisePct) || 0, date = set.raiseDate || C.addDays(NOW(), 45), rows = raiseRows();
    var h = '<div class="page-h"><h1>' + t('raise') + '</h1></div><p class="muted">' + t('raiseNote') + '</p><p class="muted">' + t('raiseShort') + '</p>';
    h += '<form id="raise-form" class="card form"><div class="two">' + U.f(t('raisePct'), '<input name="pct" type="text" inputmode="decimal" min="0" max="300" step="any" value="' + pct + '">') + U.f(t('raiseDate'), '<input name="date" type="date" value="' + esc(date) + '">') + '</div><button class="btn primary" type="submit">' + t('raiseSave') + '</button></form>';
    if (!rows.length) return U.shell('raise', h + U.emptyBox(t('noRaise')));
    h += '<div class="card"><div class="card-h"><h3>' + t('raiseRows') + '</h3></div><ul class="list">' + rows.map(function (r) {
      return '<li><span class="grow"><b>' + esc(r.p.name) + '</b><small>' + esc(r.cl ? r.cl.name : '') + ' · ' + t('raiseOld') + ' ' + U.money(r.old, r.p.currency || s.settings.baseCurrency) + ' → ' + t('raiseNew') + ' ' + U.money(r.nw, r.p.currency || s.settings.baseCurrency) + '</small></span>' +
        (pct > 0 ? '<button class="btn small ghost" data-act="v14-raise-msg" data-id="' + r.p.id + '">' + esc(t('raiseNotice')) + '</button>' : '') + '</li>';
    }).join('') + '</ul></div>';
    return U.shell('raise', h);
  };
  acts['v14-raise-msg'] = function (el) {
    var s = st(), p = S.find('projects', el.dataset.id); if (!p) return;
    var cl = p.clientId ? S.find('clients', p.clientId) : null, cur = p.currency || s.settings.baseCurrency, pct = Number(s.settings.raisePct) || 0;
    var nw = Math.round(Number(p.rate) * (1 + pct / 100) * 100) / 100;
    var msg = fill(I.t('raiseMsg', s.settings.docLang), { name: cl ? cl.name : '', date: U.fmtDate(s.settings.raiseDate || C.addDays(NOW(), 45)), old: U.money(p.rate, cur), 'new': U.money(nw, cur), business: biz() }).replace(/\s+$/, '');
    if (cl && cl.phone) window.open('https://wa.me/' + String(cl.phone).replace(/\D/g, '') + '?text=' + encodeURIComponent(msg), '_blank'); else copy(msg);
  };

  /* ---------- work samples ---------- */
  function sampleForm(x) {
    x = x || {};
    return U.f(t('sampleTitle'), U.inp('title', x.title)) + U.f(t('sampleUrl'), U.inp('url', x.url, 'url')) + U.f(t('sampleTags'), U.inp('tags', (x.tags || []).join(', '))) + U.f(t('sampleNote'), '<textarea name="note" rows="2">' + esc(x.note || '') + '</textarea>');
  }
  function saveSample(ex) {
    return function (d) {
      if (!String(d.title || '').trim()) return t('titleRequired');
      var url = String(d.url || '').trim(); if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
      S.upsert('samples', Object.assign({}, ex || {}, { title: d.title.trim(), url: url, tags: String(d.tags || '').split(',').map(function (z) { return z.trim(); }).filter(Boolean), note: d.note || '' })); U.render();
    };
  }
  var ui14 = { tag: '' };
  views.samples = function () {
    var list = st().samples || [], tags = {};
    list.forEach(function (x) { (x.tags || []).forEach(function (g) { tags[g] = 1; }); });
    var shown = ui14.tag ? list.filter(function (x) { return (x.tags || []).indexOf(ui14.tag) >= 0; }) : list;
    var h = '<div class="page-h"><h1>' + t('samples') + '</h1><button class="btn primary" data-act="v14-sample-new">' + U.icon('plus') + t('newSample') + '</button></div><p class="muted">' + t('samplesNote') + '</p>';
    var tk = Object.keys(tags).sort();
    if (tk.length) h += '<div class="row wrap"><button class="chip" data-act="v14-sample-tag" data-tag="">' + t('all') + '</button>' + tk.map(function (g) { return '<button class="chip' + (g === ui14.tag ? ' on' : '') + '" data-act="v14-sample-tag" data-tag="' + esc(g) + '">' + esc(g) + '</button>'; }).join('') + '</div>';
    if (!shown.length) return U.shell('samples', h + U.emptyBox(t('noSamples')));
    h += '<div class="cards">' + shown.map(function (x) {
      return '<div class="card"><div class="card-h"><h3>' + esc(x.title) + '</h3></div>' + (x.note ? '<p class="muted">' + esc(x.note) + '</p>' : '') +
        ((x.tags || []).length ? '<p>' + x.tags.map(function (g) { return '<span class="chip">' + esc(g) + '</span>'; }).join(' ') + '</p>' : '') +
        '<div class="row wrap">' + (x.url ? '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + esc(x.url) + '">' + t('sampleOpen') + '</a>' : '') + '<button class="btn primary sm" data-act="v14-sample-copy" data-id="' + x.id + '">' + t('sampleCopy') + '</button><button class="btn ghost sm" data-act="v14-sample-edit" data-id="' + x.id + '">' + t('edit') + '</button></div></div>';
    }).join('') + '</div>';
    return U.shell('samples', h);
  };
  acts['v14-sample-new'] = function () { U.modal(t('newSample'), sampleForm(), saveSample()); };
  acts['v14-sample-edit'] = function (el) { var x = S.find('samples', el.dataset.id); if (x) U.modal(t('edit'), sampleForm(x), saveSample(x), { onDelete: function () { S.remove('samples', x.id); U.render(); } }); };
  acts['v14-sample-tag'] = function (el) { ui14.tag = el.dataset.tag || ''; U.render(); };
  acts['v14-sample-copy'] = function (el) { var x = S.find('samples', el.dataset.id); if (x) copy(fill(I.t('sampleMsg', st().settings.docLang), { title: x.title, url: x.url || '' }).trim()); };

  /* ---------- lessons learned ---------- */
  function lessonForm() { return U.f(t('lessonProject'), U.inp('project', '')) + U.f(t('lessonWell'), '<textarea name="well" rows="3"></textarea>') + U.f(t('lessonChange'), '<textarea name="change" rows="3"></textarea>'); }
  views.lessons = function () {
    var list = (st().lessons || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var h = '<div class="page-h"><h1>' + t('lessons') + '</h1><button class="btn primary" data-act="v14-lesson-new">' + U.icon('plus') + t('newLesson') + '</button></div><p class="muted">' + t('lessonsNote') + '</p>';
    if (!list.length) return U.shell('lessons', h + U.emptyBox(t('noLessons')));
    h += '<div class="cards">' + list.map(function (x) {
      return '<div class="card"><div class="card-h"><h3>' + esc(x.project || U.fmtDate(x.date)) + '</h3><small>' + esc(U.fmtDate(x.date)) + '</small></div>' +
        (x.well ? '<div class="kv"><span>' + t('lessonWell') + '</span></div><p>' + esc(x.well) + '</p>' : '') + (x.change ? '<div class="kv"><span>' + t('lessonChange') + '</span></div><p>' + esc(x.change) + '</p>' : '') +
        '<button class="btn small danger" data-act="v14-lesson-del" data-id="' + x.id + '">' + t('delete') + '</button></div>';
    }).join('') + '</div>';
    return U.shell('lessons', h);
  };
  acts['v14-lesson-new'] = function () {
    U.modal(t('newLesson'), lessonForm(), function (d) {
      if (!String(d.well || '').trim() && !String(d.change || '').trim()) return t('lessonRequired');
      S.upsert('lessons', { id: '', date: NOW(), project: String(d.project || '').trim(), well: String(d.well || '').trim(), change: String(d.change || '').trim() }); U.render();
    });
  };
  acts['v14-lesson-del'] = function (el) { if (confirm(t('confirmDelete'))) { S.remove('lessons', el.dataset.id); U.render(); } };

  /* ---------- vacation mode ---------- */
  function vac() { var v = st().settings.vacation; return v && typeof v === 'object' ? v : { on: false, from: '', to: '', backup: '' }; }
  function vacState() { var v = vac(), n = NOW(); if (!v.on || !v.from || !v.to) return ''; if (n > v.to) return ''; return n >= v.from ? 'active' : 'upcoming'; }
  function vacMessage() {
    var s = st(), v = vac(), lang = s.settings.docLang;
    var back = v.backup ? fill(I.t('vacBackupLine', lang), { x: v.backup }) : '';
    return fill(I.t('vacMsg', lang), { from: U.fmtDate(v.from), to: U.fmtDate(v.to), backup: back, business: biz() }).replace(/\s+$/, '');
  }
  views.vacation = function () {
    var v = vac();
    var h = '<div class="page-h"><h1>' + t('vacation') + '</h1>' + (vacState() === 'active' ? '<span class="chip">' + t('vacActive') + '</span>' : '') + '</div><p class="muted">' + t('vacationNote') + '</p>';
    h += '<form id="vac-form" class="card form"><label class="fld"><span>' + t('vacOn') + '</span><input type="checkbox" name="on"' + (v.on ? ' checked' : '') + '></label>' +
      '<div class="two">' + U.f(t('vacFrom'), '<input name="from" type="date" value="' + esc(v.from || '') + '">') + U.f(t('vacTo'), '<input name="to" type="date" value="' + esc(v.to || '') + '">') + '</div>' +
      U.f(t('vacBackup'), '<input name="backup" value="' + esc(v.backup || '') + '">') + '<button class="btn primary" type="submit">' + t('vacSave') + '</button></form>';
    if (v.from && v.to) h += '<div class="card"><p>' + esc(vacMessage()) + '</p><button class="btn primary sm" data-act="v14-vac-copy">' + t('vacCopy') + '</button></div>';
    return U.shell('vacation', h);
  };
  acts['v14-vac-copy'] = function () { copy(vacMessage()); };

  document.addEventListener('submit', function (e) {
    var id = e.target.id, fd, set = st().settings;
    if (id === 'raise-form') {
      e.preventDefault(); fd = new FormData(e.target);
      set.raisePct = Math.max(0, Math.min(300, Number(fd.get('pct')) || 0)); set.raiseDate = String(fd.get('date') || '');
      S.save(); U.render(); toast('saved');
    } else if (id === 'vac-form') {
      e.preventDefault(); fd = new FormData(e.target);
      var from = String(fd.get('from') || ''), to = String(fd.get('to') || '');
      if (from && to && to < from) { var x = from; from = to; to = x; }
      set.vacation = { on: !!fd.get('on'), from: from, to: to, backup: String(fd.get('backup') || '').trim() };
      S.save(); U.render(); toast('saved');
    }
  });

  /* ---------- dashboard hooks ---------- */
  U.dashHooks.push(function () {
    var vs = vacState(); if (!vs) return '';
    var v = vac();
    return '<div class="card"><div class="card-h"><h3>' + esc(t(vs === 'active' ? 'vacActive' : 'vacUpcoming')) + '</h3><a class="chip" href="#/vacation">' + esc(t('vacation')) + '</a></div><div class="kv"><span>' + esc(U.fmtDate(v.from)) + '</span><b>' + esc(t('vacUntil')) + ' ' + esc(U.fmtDate(v.to)) + '</b></div></div>';
  });
})();
