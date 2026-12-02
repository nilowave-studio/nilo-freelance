/* Sample data for trying the app and for screenshots. All names are fictional. */
(function (root) {
  var C = root.NiloCore;
  function ymd(y, m, d) { return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  function shiftMonth(base, delta, day) {
    var d = new Date(base.getFullYear(), base.getMonth() + delta, 1);
    return ymd(d.getFullYear(), d.getMonth() + 1, day);
  }
  function build(lang) {
    var now = new Date();
    var S = root.NiloStore.emptyState();
    S.settings.lang = lang || 'ar';
    S.settings.businessName = lang === 'en' ? 'Omar Hassan, Freelance Designer' : 'عمر حسن، مصمم مستقل';
    S.settings.email = 'omar@example.com';
    S.settings.phone = '+20 100 000 0000';
    S.settings.address = lang === 'en' ? 'Cairo, Egypt' : 'القاهرة، مصر';
    S.settings.paymentDetails = lang === 'en' ? 'Bank transfer: Example Bank, IBAN EG00 0000 0000 0000 0000 0000 000\nInstaPay: omar@instapay' : 'تحويل بنكي: بنك المثال، آيبان EG00 0000 0000 0000 0000 0000 000\nإنستاباي: omar@instapay';
    S.settings.defaultNotes = lang === 'en' ? 'Payment is due within 14 days of the issue date.' : 'الدفع خلال 14 يوماً من تاريخ الإصدار.';
    S.settings.docLang = lang === 'en' ? 'en' : 'ar';

    var c1 = { id: 'c1', name: lang === 'en' ? 'Layla Mansour' : 'ليلى منصور', company: lang === 'en' ? 'Nour Studio' : 'استوديو نور', email: 'layla@example.com', phone: '+20 111 000 0001', address: lang === 'en' ? 'Alexandria, Egypt' : 'الإسكندرية، مصر', currency: 'EGP', notes: '' };
    var c2 = { id: 'c2', name: 'Daniel Brooks', company: 'Brooks & Co', email: 'daniel@example.com', phone: '', address: 'Austin, TX, USA', currency: 'USD', notes: '' };
    var c3 = { id: 'c3', name: lang === 'en' ? 'Khaled Farouk' : 'خالد فاروق', company: lang === 'en' ? 'Delta Foods' : 'دلتا للأغذية', email: 'khaled@example.com', phone: '+20 122 000 0003', address: lang === 'en' ? 'Mansoura, Egypt' : 'المنصورة، مصر', currency: 'EGP', notes: '' };
    S.clients = [c1, c2, c3];
    var p1 = { id: 'p1', clientId: 'c1', name: lang === 'en' ? 'Brand identity' : 'هوية بصرية', status: 'active', rate: 400, currency: 'EGP', budget: 12000, deadline: '' };
    var p2 = { id: 'p2', clientId: 'c2', name: 'Landing page redesign', status: 'active', rate: 30, currency: 'USD', budget: 1500, deadline: '' };
    var p3 = { id: 'p3', clientId: 'c3', name: lang === 'en' ? 'Packaging design' : 'تصميم عبوات', status: 'done', rate: 350, currency: 'EGP', budget: 8000, deadline: '' };
    S.projects = [p1, p2, p3];

    var m0 = shiftMonth(now, 0, 1).slice(0, 7);
    function inv(id, n, cid, pid, cur, items, issue, due, payments, status, type) {
      return { id: id, type: type || 'invoice', number: n, clientId: cid, projectId: pid, currency: cur, items: items,
        discountType: 'percent', discountValue: 0, taxRate: 0, issueDate: issue, dueDate: due, payments: payments || [],
        status: status, notes: S.settings.defaultNotes, lang: S.settings.docLang };
    }
    var y = now.getFullYear();
    var it = function (d, q, p) { return { id: C.uid(), desc: d, qty: q, price: p }; };
    var d1 = inv('d1', 'INV-' + y + '-001', 'c1', 'p1', 'EGP', [it(lang === 'en' ? 'Logo design (3 concepts)' : 'تصميم شعار (3 مقترحات)', 1, 6000), it(lang === 'en' ? 'Brand guidelines' : 'دليل الهوية', 1, 3500)], shiftMonth(now, -2, 5), shiftMonth(now, -2, 19), [{ id: 'pay1', date: shiftMonth(now, -2, 12), amount: 9500 }], 'sent');
    var d2 = inv('d2', 'INV-' + y + '-002', 'c2', 'p2', 'USD', [it('Landing page design (Figma)', 1, 900), it('Revisions', 6, 30)], shiftMonth(now, -1, 3), shiftMonth(now, -1, 17), [{ id: 'pay2', date: shiftMonth(now, -1, 14), amount: 1080 }], 'sent');
    var d3 = inv('d3', 'INV-' + y + '-003', 'c3', 'p3', 'EGP', [it(lang === 'en' ? 'Packaging design, 4 products' : 'تصميم عبوات لـ 4 منتجات', 4, 1800), it(lang === 'en' ? 'Print-ready files' : 'ملفات جاهزة للطباعة', 1, 800)], shiftMonth(now, -1, 20), shiftMonth(now, -1, 27), [{ id: 'pay3', date: shiftMonth(now, 0, 2), amount: 4000 }], 'sent');
    d3.taxRate = 0;
    var d4 = inv('d4', 'INV-' + y + '-004', 'c1', 'p1', 'EGP', [it(lang === 'en' ? 'Social media templates' : 'قوالب سوشيال ميديا', 12, 450)], shiftMonth(now, 0, 1), shiftMonth(now, 0, 28), [], 'sent');
    var q1 = inv('q1', 'QT-' + y + '-001', 'c2', 'p2', 'USD', [it('Mobile app UI kit', 1, 1400)], shiftMonth(now, 0, 1), shiftMonth(now, 0, 15), [], 'sent', 'quote');
    S.documents = [d1, d2, d3, d4, q1];

    var tx = [];
    function add(kind, amt, cur, date, cat, cid, note, did) { tx.push({ id: C.uid(), kind: kind, amount: amt, currency: cur, date: date, category: cat || '', clientId: cid || '', note: note || '', docId: did || '' }); }
    add('income', 9500, 'EGP', shiftMonth(now, -2, 12), '', 'c1', d1.number, 'd1');
    add('income', 1080, 'USD', shiftMonth(now, -1, 14), '', 'c2', d2.number, 'd2');
    add('income', 4000, 'EGP', shiftMonth(now, 0, 2), '', 'c3', d3.number, 'd3');
    add('income', 3500, 'EGP', shiftMonth(now, -3, 22), '', 'c3', lang === 'en' ? 'Flyer design' : 'تصميم فلاير');
    add('expense', 450, 'EGP', shiftMonth(now, -2, 3), 'software', '', lang === 'en' ? 'Design software' : 'اشتراك برامج التصميم');
    add('expense', 300, 'EGP', shiftMonth(now, -2, 8), 'internet', '', '');
    add('expense', 12, 'USD', shiftMonth(now, -1, 6), 'software', '', 'Stock photos');
    add('expense', 300, 'EGP', shiftMonth(now, -1, 8), 'internet', '', '');
    add('expense', 1800, 'EGP', shiftMonth(now, -1, 19), 'equipment', '', lang === 'en' ? 'Drawing tablet pen' : 'قلم رسم');
    add('expense', 450, 'EGP', shiftMonth(now, 0, 3), 'software', '', lang === 'en' ? 'Design software' : 'اشتراك برامج التصميم');
    add('expense', 300, 'EGP', shiftMonth(now, 0, 4), 'internet', '', '');
    add('expense', 120, 'EGP', shiftMonth(now, 0, 5), 'fees', '', lang === 'en' ? 'Transfer fees' : 'رسوم تحويل');
    S.transactions = tx;

    function te(pid, dm, day, h1, m1, h2, m2, desc, billable, billed) {
      var d = new Date(now.getFullYear(), now.getMonth() + dm, day);
      return { id: C.uid(), projectId: pid, desc: desc, start: new Date(d.getFullYear(), d.getMonth(), d.getDate(), h1, m1).getTime(), end: new Date(d.getFullYear(), d.getMonth(), d.getDate(), h2, m2).getTime(), billable: billable, billed: billed };
    }
    S.timeEntries = [
      te('p1', -2, 6, 10, 0, 13, 30, lang === 'en' ? 'Logo sketches' : 'رسومات الشعار', true, true),
      te('p2', -1, 4, 9, 0, 12, 0, 'Wireframes', true, true),
      te('p2', -1, 10, 14, 0, 18, 15, 'Visual design', true, true),
      te('p3', -1, 21, 11, 0, 15, 0, lang === 'en' ? 'Packaging layouts' : 'تخطيط العبوات', true, true),
      te('p1', 0, 2, 10, 0, 12, 45, lang === 'en' ? 'Brand guidelines draft' : 'مسودة دليل الهوية', true, false),
      te('p1', 0, 3, 13, 0, 16, 0, lang === 'en' ? 'Social templates' : 'قوالب السوشيال', true, false),
      te('p2', 0, 4, 9, 30, 11, 0, 'Client call and notes', false, false)
    ];
    // keep only entries that are not in the future
    var nowMs = Date.now();
    S.timeEntries = S.timeEntries.filter(function (e) { return e.end <= nowMs; });
    var today = C.todayISO();
    ['transactions'].forEach(function (k) { S[k].forEach(function (x) { if (x.date > today) x.date = today; }); });
    S.documents.forEach(function (d) {
      if (d.issueDate > today) d.issueDate = today;
      d.payments.forEach(function (p) { if (p.date > today) p.date = today; });
    });
    return S;
  }
  root.NiloSample = { build: build };
})(self);
