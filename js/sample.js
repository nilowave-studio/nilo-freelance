/* Sample data for trying the app and for screenshots. All names are fictional. */
(function (root) {
  var C = root.NiloCore;
  function ymd(y, m, d) { return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  function shiftMonth(base, delta, day) {
    var d = new Date(base.getFullYear(), base.getMonth() + delta, 1);
    return ymd(d.getFullYear(), d.getMonth() + 1, day);
  }
  function today0() { return root.NiloCore.todayISO(); }
  function build(lang) {
    var now = new Date();
    var S = root.NiloStore.emptyState();
    var en = lang !== 'ar';
    lang = lang || 'ar'; S.settings.lang = lang;
    S.settings.businessName = lang !== 'ar' ? 'Omar Hassan, Freelance Designer' : 'عمر حسن، مصمم مستقل';
    S.settings.email = 'omar@example.com';
    S.settings.phone = '+20 100 000 0000';
    S.settings.address = lang !== 'ar' ? 'Cairo, Egypt' : 'القاهرة، مصر';
    S.settings.paymentDetails = lang !== 'ar' ? 'Bank transfer: Example Bank, IBAN EG00 0000 0000 0000 0000 0000 000\nInstaPay: omar@instapay' : 'تحويل بنكي: بنك المثال، آيبان EG00 0000 0000 0000 0000 0000 000\nإنستاباي: omar@instapay';
    /* Sample content follows the app language, so a French demo does not
       open on an English sentence. */
    var NOTE = {
      ar: 'الدفع خلال 14 يوماً من تاريخ الإصدار.',
      en: 'Payment is due within 14 days of the issue date.',
      fr: 'Paiement dû sous 14 jours à compter de la date d\'émission.',
      es: 'Pago debido en 14 días desde la fecha de emisión.',
      de: 'Zahlung innerhalb von 14 Tagen nach Rechnungsdatum fällig.',
      pt: 'Pagamento devido em 14 dias a partir da data de emissão.',
      it: 'Pagamento dovuto entro 14 giorni dalla data di emissione.',
      tr: 'Ödeme, düzenlenme tarihinden itibaren 14 gün içinde yapılmalıdır.'
    };
    S.settings.defaultNotes = NOTE[lang] || NOTE.en;
    S.settings.docLang = (root.NiloData.LOCALES[lang] ? lang : 'en');

    var c1 = { id: 'c1', name: lang !== 'ar' ? 'Layla Mansour' : 'ليلى منصور', company: lang !== 'ar' ? 'Nour Studio' : 'استوديو نور', email: 'layla@example.com', phone: '+20 111 000 0001', address: lang !== 'ar' ? 'Alexandria, Egypt' : 'الإسكندرية، مصر', currency: 'EGP', notes: '' };
    var c2 = { id: 'c2', name: 'Daniel Brooks', company: 'Brooks & Co', email: 'daniel@example.com', phone: '', address: 'Austin, TX, USA', currency: 'USD', notes: '' };
    var c3 = { id: 'c3', name: lang !== 'ar' ? 'Khaled Farouk' : 'خالد فاروق', company: lang !== 'ar' ? 'Delta Foods' : 'دلتا للأغذية', email: 'khaled@example.com', phone: '+20 122 000 0003', address: lang !== 'ar' ? 'Mansoura, Egypt' : 'المنصورة، مصر', currency: 'EGP', notes: '' };
    S.clients = [c1, c2, c3];
    var p1 = { id: 'p1', clientId: 'c1', name: lang !== 'ar' ? 'Brand identity' : 'هوية بصرية', status: 'active', rate: 400, currency: 'EGP', budget: 12000, deadline: '' };
    var p2 = { id: 'p2', clientId: 'c2', name: 'Landing page redesign', status: 'active', rate: 30, currency: 'USD', budget: 1500, deadline: '' };
    var p3 = { id: 'p3', clientId: 'c3', name: lang !== 'ar' ? 'Packaging design' : 'تصميم عبوات', status: 'done', rate: 350, currency: 'EGP', budget: 8000, deadline: '' };
    S.projects = [p1, p2, p3];

    var m0 = shiftMonth(now, 0, 1).slice(0, 7);
    function inv(id, n, cid, pid, cur, items, issue, due, payments, status, type) {
      return { id: id, type: type || 'invoice', number: n, clientId: cid, projectId: pid, currency: cur, items: items,
        discountType: 'percent', discountValue: 0, taxRate: 0, issueDate: issue, dueDate: due, payments: payments || [],
        status: status, notes: S.settings.defaultNotes, lang: S.settings.docLang };
    }
    var y = now.getFullYear();
    var it = function (d, q, p) { return { id: C.uid(), desc: d, qty: q, price: p }; };
    var d1 = inv('d1', 'INV-' + y + '-001', 'c1', 'p1', 'EGP', [it(lang !== 'ar' ? 'Logo design (3 concepts)' : 'تصميم شعار (3 مقترحات)', 1, 6000), it(lang !== 'ar' ? 'Brand guidelines' : 'دليل الهوية', 1, 3500)], shiftMonth(now, -2, 5), shiftMonth(now, -2, 19), [{ id: 'pay1', date: shiftMonth(now, -2, 12), amount: 9500 }], 'sent');
    var d2 = inv('d2', 'INV-' + y + '-002', 'c2', 'p2', 'USD', [it('Landing page design (Figma)', 1, 900), it('Revisions', 6, 30)], shiftMonth(now, -1, 3), shiftMonth(now, -1, 17), [{ id: 'pay2', date: shiftMonth(now, -1, 14), amount: 1080 }], 'sent');
    var d3 = inv('d3', 'INV-' + y + '-003', 'c3', 'p3', 'EGP', [it(lang !== 'ar' ? 'Packaging design, 4 products' : 'تصميم عبوات لـ 4 منتجات', 4, 1800), it(lang !== 'ar' ? 'Print-ready files' : 'ملفات جاهزة للطباعة', 1, 800)], shiftMonth(now, -1, 20), shiftMonth(now, -1, 27), [{ id: 'pay3', date: shiftMonth(now, 0, 2), amount: 4000 }], 'sent');
    d3.taxRate = 0;
    var d4 = inv('d4', 'INV-' + y + '-004', 'c1', 'p1', 'EGP', [it(lang !== 'ar' ? 'Social media templates' : 'قوالب سوشيال ميديا', 12, 450)], shiftMonth(now, 0, 1), shiftMonth(now, 0, 28), [], 'sent');
    var q1 = inv('q1', 'QT-' + y + '-001', 'c2', 'p2', 'USD', [it('Mobile app UI kit', 1, 1400)], shiftMonth(now, 0, 1), shiftMonth(now, 0, 15), [], 'sent', 'quote');
    S.documents = [d1, d2, d3, d4, q1];

    var tx = [];
    function add(kind, amt, cur, date, cat, cid, note, did) { tx.push({ id: C.uid(), kind: kind, amount: amt, currency: cur, date: date, category: cat || '', clientId: cid || '', note: note || '', docId: did || '' }); }
    add('income', 9500, 'EGP', shiftMonth(now, -2, 12), '', 'c1', d1.number, 'd1');
    add('income', 1080, 'USD', shiftMonth(now, -1, 14), '', 'c2', d2.number, 'd2');
    add('income', 4000, 'EGP', shiftMonth(now, 0, 2), '', 'c3', d3.number, 'd3');
    add('income', 3500, 'EGP', shiftMonth(now, -3, 22), '', 'c3', lang !== 'ar' ? 'Flyer design' : 'تصميم فلاير');
    add('expense', 450, 'EGP', shiftMonth(now, -2, 3), 'software', '', lang !== 'ar' ? 'Design software' : 'اشتراك برامج التصميم');
    add('expense', 300, 'EGP', shiftMonth(now, -2, 8), 'internet', '', '');
    add('expense', 12, 'USD', shiftMonth(now, -1, 6), 'software', '', 'Stock photos');
    add('expense', 300, 'EGP', shiftMonth(now, -1, 8), 'internet', '', '');
    add('expense', 1800, 'EGP', shiftMonth(now, -1, 19), 'equipment', '', lang !== 'ar' ? 'Drawing tablet pen' : 'قلم رسم');
    add('expense', 450, 'EGP', shiftMonth(now, 0, 3), 'software', '', lang !== 'ar' ? 'Design software' : 'اشتراك برامج التصميم');
    add('expense', 300, 'EGP', shiftMonth(now, 0, 4), 'internet', '', '');
    add('expense', 120, 'EGP', shiftMonth(now, 0, 5), 'fees', '', lang !== 'ar' ? 'Transfer fees' : 'رسوم تحويل');
    S.transactions = tx;

    function te(pid, dm, day, h1, m1, h2, m2, desc, billable, billed) {
      var d = new Date(now.getFullYear(), now.getMonth() + dm, day);
      return { id: C.uid(), projectId: pid, desc: desc, start: new Date(d.getFullYear(), d.getMonth(), d.getDate(), h1, m1).getTime(), end: new Date(d.getFullYear(), d.getMonth(), d.getDate(), h2, m2).getTime(), billable: billable, billed: billed };
    }
    S.timeEntries = [
      te('p1', -2, 6, 10, 0, 13, 30, lang !== 'ar' ? 'Logo sketches' : 'رسومات الشعار', true, true),
      te('p2', -1, 4, 9, 0, 12, 0, 'Wireframes', true, true),
      te('p2', -1, 10, 14, 0, 18, 15, 'Visual design', true, true),
      te('p3', -1, 21, 11, 0, 15, 0, lang !== 'ar' ? 'Packaging layouts' : 'تخطيط العبوات', true, true),
      te('p1', 0, 2, 10, 0, 12, 45, lang !== 'ar' ? 'Brand guidelines draft' : 'مسودة دليل الهوية', true, false),
      te('p1', 0, 3, 13, 0, 16, 0, lang !== 'ar' ? 'Social templates' : 'قوالب السوشيال', true, false),
      te('p2', 0, 4, 9, 30, 11, 0, 'Client call and notes', false, false)
    ];

    /* v2 sample data */
    S.settings.paymentDetails = '';
    S.settings.baseCurrency = 'EGP'; S.settings.goalMonthly = 20000; S.settings.taxEstRate = 15; S.settings.mileageRate = 4;
    S.settings.bio = en ? 'Brand and web designer from Cairo. I help small studios look sharp and sell more.' : 'مصمم هوية وويب من القاهرة. أساعد الاستوديوهات الصغيرة على الظهور باحتراف وزيادة المبيعات.';
    S.settings.services = en ? 'Logo and brand identity\nLanding pages\nSocial media templates' : 'شعارات وهوية بصرية\nصفحات هبوط\nقوالب سوشيال ميديا';
    S.settings.payMethods = [{ type: 'bank', value: 'Example Bank, IBAN EG00 0000 0000 0000 0000 0000 000', link: '' }, { type: 'paypal', value: 'omar@example.com', link: 'https://paypal.me/omarexample' }, { type: 'instapay', value: 'omar@instapay', link: 'omar@instapay' }];
    var c4 = { id: 'c4', name: 'Marie Laurent', company: 'Atelier Laurent', email: 'marie@example.com', phone: '', address: 'Lyon, France', currency: 'EUR', notes: '' };
    S.clients.push(c4);
    S.projects.push({ id: 'p4', clientId: 'c4', name: 'Website refresh', status: 'active', rate: 45, currency: 'EUR', budget: 2400, deadline: shiftMonth(now, 0, 28) });
    var d5 = inv('d5', 'INV-' + y + '-005', 'c4', 'p4', 'EUR', [it('Website refresh, phase 1', 1, 1200)], shiftMonth(now, -1, 5), shiftMonth(now, -1, 19), [], 'sent');
    d5.taxRate = 20; d5.taxName = 'TVA';
    var d6 = inv('d6', 'INV-' + y + '-006', 'c1', 'p1', 'EGP', [it(en ? 'Monthly social media pack' : 'باقة السوشيال ميديا الشهرية', 1, 2500)], shiftMonth(now, 0, 1), shiftMonth(now, 0, 15), [], 'draft');
    d6.recurring = { active: true, every: 'month', next: shiftMonth(now, 1, 1) };
    S.documents.push(d5, d6);
    var dd = function (n) { var x = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n); return ymd(x.getFullYear(), x.getMonth() + 1, x.getDate()); };
    S.tasks = [
      { id: 't1', projectId: 'p1', title: en ? 'Send brand guideline draft' : 'إرسال مسودة دليل الهوية', status: 'doing', priority: 'high', due: dd(2), notes: '' },
      { id: 't2', projectId: 'p2', title: en ? 'Wireframes for pricing page' : 'هيكل صفحة الأسعار', status: 'todo', priority: 'med', due: dd(5), notes: '' },
      { id: 't3', projectId: 'p4', title: en ? 'Collect photos from client' : 'جمع الصور من العميل', status: 'todo', priority: 'low', due: dd(9), notes: '' },
      { id: 't4', projectId: 'p3', title: en ? 'Deliver print files' : 'تسليم ملفات الطباعة', status: 'done', priority: 'med', due: dd(-4), notes: '' }
    ];
    S.leads = [
      { id: 'l1', name: 'Sara Ahmed', company: 'Green Cafe', stage: 'proposal', value: 8000, currency: 'EGP', followUp: dd(1), source: 'Instagram', notes: '' },
      { id: 'l2', name: 'Tom Becker', company: 'Becker GmbH', stage: 'contacted', value: 1200, currency: 'EUR', followUp: dd(4), source: 'LinkedIn', notes: '' },
      { id: 'l3', name: 'Nadia Khan', company: '', stage: 'new', value: 500, currency: 'USD', followUp: '', source: 'Referral', notes: '' }
    ];
    var tpl = NiloTemplates.get('service', S.settings.docLang === 'ar' ? 'ar' : 'en');
    S.agreements = [{ id: 'a1', kind: 'service', title: tpl[0] + ' · ' + c1.name, clientId: 'c1', projectId: 'p1', lang: S.settings.docLang === 'ar' ? 'ar' : 'en', body: root.NiloCore.fillTemplate(tpl[1], { freelancer: S.settings.businessName, client: c1.name, project: p1.name, amount: '', date: today0(), days: 14, lawClause: NiloTemplates.lawClause(S.settings.docLang === 'ar' ? 'ar' : 'en', en ? 'Egypt' : 'مصر') }), date: today0(), status: 'draft', sigMine: '', sigClient: '', signedMine: '', signedClient: '' }];
    S.testimonials = [{ id: 'w1', name: 'Layla Mansour', role: 'Nour Studio', text: en ? 'Fast, clear and a pleasure to work with.' : 'سريع وواضح والتعامل معه ممتع.', rating: 5 }];
    S.portfolio = [{ id: 'f1', title: en ? 'Nour Studio brand identity' : 'هوية استوديو نور', desc: en ? 'Logo, colours and social templates.' : 'شعار وألوان وقوالب سوشيال.', url: '', image: '' }];
    S.transactions.push({ id: root.NiloCore.uid(), kind: 'expense', amount: 120, currency: 'EGP', date: shiftMonth(now, 0, 6), category: 'transport', clientId: 'c1', note: en ? 'Client meeting taxi' : 'مواصلات اجتماع عميل', docId: '' });
    // keep only entries that are not in the future
    var nowMs = Date.now();
    S.timeEntries = S.timeEntries.filter(function (e) { return e.end <= nowMs; });
    var today = C.todayISO();
    S.tasks.forEach(function (x) {}); ['transactions'].forEach(function (k) { S[k].forEach(function (x) { if (x.date > today) x.date = today; }); });
    S.documents.forEach(function (d) {
      if (d.issueDate > today) d.issueDate = today;
      d.payments.forEach(function (p) { if (p.date > today) p.date = today; });
    });
    /* v3 sample extras: fees, ratings, budget, yearly goal, streak */
    var inc = S.transactions.filter(function (x) { return x.kind === 'income'; });
    if (inc[0]) { inc[0].feePct = 4.4; inc[0].feeFixed = 0.3; }
    if (inc[1]) { inc[1].feePct = 2; }
    var c1r = S.clients.filter(function (c) { return c.id === 'c1'; })[0];
    if (c1r) { c1r.rating = 5; c1r.revisions = 2; }
    var c2r = S.clients.filter(function (c) { return c.id === 'c2'; })[0];
    if (c2r) { c2r.rating = 3; c2r.revisions = 6; }
    S.settings.profession = 'designer';
    S.settings.savingsMonthly = 3000;
    S.settings.goalYearly = 300000;
    S.settings.budgetItems = [
      { name: en ? 'Software subscriptions' : 'اشتراكات البرامج', amount: 900 },
      { name: en ? 'Internet and phone' : 'إنترنت وموبايل', amount: 600 },
      { name: en ? 'Coworking desk' : 'مكتب عمل مشترك', amount: 1500 }
    ];
    var nm = new Date(nowMs + 5 * 864e5), nm2 = new Date(nowMs + 9 * 864e5);
    S.recurring = [
      { id: 'r1', name: en ? 'Software subscription' : 'اشتراك البرامج', amount: 900, currency: 'EGP', category: 'software', every: 'month', next: nm.toISOString().slice(0, 10), active: true },
      { id: 'r2', name: en ? 'Internet and phone' : 'إنترنت وموبايل', amount: 600, currency: 'EGP', category: 'internet', every: 'month', next: nm2.toISOString().slice(0, 10), active: true }
    ];
    var y1 = new Date(nowMs - 864e5), y2 = new Date(nowMs - 2 * 864e5);
    function teDay(d, h1, h2, desc) { return { id: C.uid(), projectId: 'p1', desc: desc, start: new Date(d.getFullYear(), d.getMonth(), d.getDate(), h1, 0).getTime(), end: new Date(d.getFullYear(), d.getMonth(), d.getDate(), h2, 0).getTime(), billable: true, billed: false }; }
    S.timeEntries.push(teDay(y1, 10, 13, en ? 'Revisions round' : 'جولة تعديلات'), teDay(y2, 9, 12, en ? 'Client call notes' : 'ملاحظات مكالمة العميل'));
    return S;
  }
  root.NiloSample = { build: build };
})(self);
