/* Strings: Arabic (default) and English. */
(function (root) {
  var S = {
    appName: ['Nilo Freelance', 'Nilo Freelance'],
    tagline: ['من أرض النيل إلى العالم', 'From the land of the Nile to the world'],
    dashboard: ['الرئيسية', 'Dashboard'], clients: ['العملاء', 'Clients'], projects: ['المشاريع', 'Projects'],
    documents: ['الفواتير والعروض', 'Quotes & Invoices'], time: ['الوقت', 'Time'], money: ['الدخل والمصروفات', 'Income & Expenses'],
    reports: ['التقارير', 'Reports'], settings: ['الإعدادات', 'Settings'],
    more: ['المزيد', 'More'], documents_s: ['الفواتير', 'Invoices'], money_s: ['المالية', 'Money'],
    add: ['إضافة', 'Add'], save: ['حفظ', 'Save'], cancel: ['إلغاء', 'Cancel'], delete: ['حذف', 'Delete'], edit: ['تعديل', 'Edit'],
    close: ['إغلاق', 'Close'], search: ['بحث', 'Search'], none: ['لا يوجد', 'None'], all: ['الكل', 'All'],
    confirmDelete: ['هل أنت متأكد من الحذف؟ لا يمكن التراجع.', 'Delete this? This cannot be undone.'],
    name: ['الاسم', 'Name'], email: ['البريد الإلكتروني', 'Email'], phone: ['الهاتف', 'Phone'], address: ['العنوان', 'Address'],
    company: ['الشركة', 'Company'], notes: ['ملاحظات', 'Notes'], taxId: ['الرقم الضريبي', 'Tax ID'], currency: ['العملة', 'Currency'],
    newClient: ['عميل جديد', 'New client'], editClient: ['تعديل العميل', 'Edit client'],
    noClients: ['لا يوجد عملاء بعد. أضف أول عميل لتبدأ.', 'No clients yet. Add your first client to start.'],
    clientRequired: ['اكتب اسم العميل', 'Enter a client name'],
    client: ['العميل', 'Client'], project: ['المشروع', 'Project'],
    newProject: ['مشروع جديد', 'New project'], editProject: ['تعديل المشروع', 'Edit project'],
    noProjects: ['لا توجد مشاريع بعد.', 'No projects yet.'],
    status: ['الحالة', 'Status'], active: ['نشط', 'Active'], paused: ['متوقف', 'Paused'], done: ['مكتمل', 'Done'],
    hourlyRate: ['سعر الساعة', 'Hourly rate'], budget: ['الميزانية', 'Budget'], deadline: ['الموعد النهائي', 'Deadline'],
    projectRequired: ['اكتب اسم المشروع واختر العميل', 'Enter a project name and pick a client'],
    quote: ['عرض سعر', 'Quote'], invoice: ['فاتورة', 'Invoice'], newInvoice: ['فاتورة جديدة', 'New invoice'], newQuote: ['عرض سعر جديد', 'New quote'],
    number: ['الرقم', 'Number'], issueDate: ['تاريخ الإصدار', 'Issue date'], dueDate: ['تاريخ الاستحقاق', 'Due date'], validUntil: ['صالح حتى', 'Valid until'],
    items: ['البنود', 'Items'], description: ['الوصف', 'Description'], qty: ['الكمية', 'Qty'], price: ['السعر', 'Price'], amount: ['المبلغ', 'Amount'],
    addItem: ['إضافة بند', 'Add item'], subtotal: ['المجموع الفرعي', 'Subtotal'], discount: ['الخصم', 'Discount'], tax: ['الضريبة', 'Tax'], taxRate: ['نسبة الضريبة %', 'Tax rate %'],
    total: ['الإجمالي', 'Total'], paid: ['المدفوع', 'Paid'], balanceDue: ['المتبقي', 'Balance due'], percent: ['نسبة %', 'Percent %'], fixed: ['مبلغ ثابت', 'Fixed amount'],
    draft: ['مسودة', 'Draft'], sent: ['مرسلة', 'Sent'], partial: ['مدفوعة جزئياً', 'Partly paid'], overdue: ['متأخرة', 'Overdue'],
    accepted: ['مقبول', 'Accepted'], rejected: ['مرفوض', 'Rejected'], converted: ['تم تحويله لفاتورة', 'Converted'],
    paidStatus: ['مدفوعة', 'Paid'],
    docLanguage: ['لغة المستند', 'Document language'], arabic: ['العربية', 'Arabic'], english: ['English', 'English'],
    exportPdf: ['تصدير PDF', 'Export PDF'], pdfHint: ['في نافذة الطباعة اختر «حفظ كملف PDF».', 'In the print window choose "Save as PDF".'],
    convertToInvoice: ['تحويل إلى فاتورة', 'Convert to invoice'], recordPayment: ['تسجيل دفعة', 'Record payment'],
    paymentDate: ['تاريخ الدفع', 'Payment date'], markSent: ['تعليم كمرسلة', 'Mark as sent'],
    paymentDetails: ['بيانات الدفع', 'Payment details'], terms: ['الشروط والملاحظات', 'Terms & notes'],
    from: ['من', 'From'], billTo: ['إلى', 'Bill to'], thankYou: ['شكراً لتعاملكم معنا', 'Thank you for your business'],
    noDocs: ['لا توجد مستندات بعد.', 'No documents yet.'], docRequired: ['اختر العميل وأضف بنداً واحداً على الأقل', 'Pick a client and add at least one item'],
    unbilled: ['ساعات غير مفوترة', 'Unbilled hours'], addUnbilled: ['إضافة الساعات غير المفوترة', 'Add unbilled hours'],
    unbilledAdded: ['تمت إضافة الساعات كبنود', 'Hours added as line items'],
    timer: ['المؤقت', 'Timer'], start: ['ابدأ', 'Start'], stop: ['إيقاف', 'Stop'], running: ['يعمل الآن', 'Running now'],
    whatWorking: ['على ماذا تعمل؟', 'What are you working on?'], billable: ['قابل للفوترة', 'Billable'], billed: ['تمت فوترته', 'Billed'],
    manualEntry: ['إدخال يدوي', 'Manual entry'], date: ['التاريخ', 'Date'], hours: ['الساعات', 'Hours'], minutes: ['الدقائق', 'Minutes'],
    noEntries: ['لا توجد سجلات وقت بعد.', 'No time entries yet.'], pickProject: ['اختر مشروعاً أولاً', 'Pick a project first'],
    timerAlready: ['يوجد مؤقت يعمل بالفعل', 'A timer is already running'],
    income: ['دخل', 'Income'], expense: ['مصروف', 'Expense'], category: ['الفئة', 'Category'], newEntry: ['حركة جديدة', 'New entry'],
    noTx: ['لا توجد حركات بعد.', 'No entries yet.'], amountRequired: ['اكتب مبلغاً أكبر من صفر', 'Enter an amount above zero'],
    net: ['الصافي', 'Net'], thisMonth: ['هذا الشهر', 'This month'], unpaidInvoices: ['فواتير غير مدفوعة', 'Unpaid invoices'],
    recent: ['آخر النشاط', 'Recent activity'], hoursThisMonth: ['ساعات هذا الشهر', 'Hours this month'],
    cat_software: ['برامج واشتراكات', 'Software & subscriptions'], cat_equipment: ['معدات', 'Equipment'], cat_internet: ['إنترنت واتصالات', 'Internet & phone'],
    cat_marketing: ['تسويق', 'Marketing'], cat_fees: ['رسوم المنصات والبنوك', 'Platform & bank fees'], cat_taxes: ['ضرائب', 'Taxes'],
    cat_transport: ['مواصلات', 'Transport'], cat_office: ['مكتب وأدوات', 'Office & supplies'], cat_learning: ['تعلّم وتدريب', 'Learning'], cat_other: ['أخرى', 'Other'],
    monthlyReport: ['التقرير الشهري', 'Monthly report'], month: ['الشهر', 'Month'], incomeBy: ['الدخل حسب العميل', 'Income by client'],
    expenseBy: ['المصروفات حسب الفئة', 'Expenses by category'], hoursBy: ['الساعات حسب المشروع', 'Hours by project'],
    totalIn: ['إجمالي الدخل', 'Total income'], totalOut: ['إجمالي المصروفات', 'Total expenses'], billableHours: ['ساعات قابلة للفوترة', 'Billable hours'],
    yearOverview: ['نظرة على السنة', 'Year overview'], exportCsv: ['تصدير CSV', 'Export CSV'], printReport: ['طباعة / PDF', 'Print / PDF'],
    inBase: ['بما يعادل', 'In'], rateNote: ['محسوب بسعر الصرف الذي حددته في الإعدادات.', 'Converted at the exchange rate you set in Settings.'],
    noData: ['لا توجد بيانات لهذا الشهر.', 'No data for this month.'],
    business: ['بيانات النشاط', 'Business profile'], businessName: ['اسم النشاط / الاسم', 'Business / your name'], logo: ['الشعار', 'Logo'],
    chooseLogo: ['اختر صورة', 'Choose image'], removeLogo: ['إزالة', 'Remove'], language: ['اللغة', 'Language'], appLanguage: ['لغة التطبيق', 'App language'],
    digits: ['الأرقام', 'Digits'], digitsLatin: ['1 2 3', '1 2 3'], digitsArabic: ['١ ٢ ٣', '١ ٢ ٣'],
    usdRate: ['سعر الدولار (جنيه لكل 1 دولار)', 'USD rate (EGP per 1 USD)'], baseCurrency: ['عملة التقارير', 'Reporting currency'],
    defaults: ['الإعدادات الافتراضية', 'Defaults'], defaultTax: ['الضريبة الافتراضية %', 'Default tax %'], defaultDue: ['أيام الاستحقاق', 'Payment terms (days)'],
    invoicePrefix: ['بادئة الفاتورة', 'Invoice prefix'], quotePrefix: ['بادئة العرض', 'Quote prefix'],
    defaultNotes: ['ملاحظات افتراضية', 'Default notes'], theme: ['المظهر', 'Theme'], dark: ['داكن', 'Dark'], light: ['فاتح', 'Light'],
    data: ['بياناتك', 'Your data'], dataNote: ['كل بياناتك محفوظة على هذا الجهاز فقط. لا يوجد خادم ولا حساب. خذ نسخة احتياطية بانتظام.', 'All your data is stored on this device only. No server, no account. Back up regularly.'],
    backup: ['نسخة احتياطية (JSON)', 'Backup (JSON)'], restore: ['استعادة نسخة', 'Restore backup'], restoreOk: ['تمت الاستعادة', 'Backup restored'],
    restoreBad: ['الملف غير صالح', 'Invalid file'], restoreConfirm: ['سيتم استبدال كل البيانات الحالية. متابعة؟', 'This replaces all current data. Continue?'],
    sampleData: ['تحميل بيانات تجريبية', 'Load sample data'], sampleConfirm: ['سيتم استبدال بياناتك الحالية ببيانات تجريبية. متابعة؟', 'This replaces your current data with sample data. Continue?'],
    wipe: ['مسح كل البيانات', 'Erase all data'], wipeConfirm: ['سيتم مسح كل شيء نهائياً. متابعة؟', 'This erases everything permanently. Continue?'],
    saved: ['تم الحفظ', 'Saved'], about: ['عن التطبيق', 'About'],
    aboutText: ['تطبيق من Nilowave Studio للمستقلين الناطقين بالعربية، مجاني للاستخدام بموجب رخصة نايلو ويف ستوديو. يعمل بدون إنترنت ولا يرسل أي بيانات.', 'App by Nilowave Studio for Arabic-speaking freelancers, free to use under the Nilowave Studio Licence. Works offline and sends no data anywhere.'],
    installHint: ['يمكنك تثبيته من قائمة المتصفح (إضافة إلى الشاشة الرئيسية).', 'Install it from your browser menu (Add to Home Screen).'],
    offlineReady: ['جاهز للعمل بدون إنترنت', 'Ready to work offline'],
    welcomeTitle: ['أهلاً بك في Nilo Freelance', 'Welcome to Nilo Freelance'],
    welcomeText: ['ابدأ بإدخال بيانات نشاطك في الإعدادات، ثم أضف عميلاً. أو جرّب البيانات التجريبية.', 'Start with your business details in Settings, then add a client. Or try the sample data.'],
    goSettings: ['افتح الإعدادات', 'Open Settings'],
    duplicate: ['نسخ', 'Duplicate'], print: ['طباعة', 'Print'], back: ['رجوع', 'Back'], view: ['عرض', 'View'],
    invoiceTitle: ['فاتورة', 'INVOICE'], quoteTitle: ['عرض سعر', 'QUOTATION'], reportTitle: ['تقرير شهري', 'Monthly report'],
    balance: ['الرصيد المستحق', 'Outstanding'], billedTotal: ['إجمالي الفواتير', 'Total invoiced'], hrs: ['س', 'h'],
    linkedInvoice: ['مرتبط بفاتورة', 'Linked invoice'], fromInvoice: ['من فاتورة', 'From invoice']
  };
  /* Extra dictionaries (v2 keys for every language, plus fr/es/de/tr/hi/ur for the older keys). */
  var X = {};
  function add(lang, obj) { X[lang] = Object.assign(X[lang] || {}, obj); }
  function t(key, lang) {
    lang = lang || 'ar';
    if (X[lang] && X[lang][key] !== undefined) return X[lang][key];
    var v = S[key];
    if (v && (lang === 'ar' || lang === 'en')) return v[lang === 'en' ? 1 : 0];
    if (X.en && X.en[key] !== undefined) return X.en[key];
    if (v) return v[1];
    return key;
  }
  function has(key, lang) { return !!((X[lang] && X[lang][key] !== undefined) || (S[key] && (lang === 'ar' || lang === 'en'))); }
  function allKeys() { var o = {}; Object.keys(S).forEach(function (k) { o[k] = 1; }); Object.keys(X).forEach(function (l) { Object.keys(X[l]).forEach(function (k) { o[k] = 1; }); }); return Object.keys(o); }
  var RTL = { ar: 1, ur: 1 };
  function isRTL(lang) { return !!RTL[lang]; }
  var api = { S: S, X: X, add: add, t: t, has: has, allKeys: allKeys, isRTL: isRTL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NiloI18n = api;
})(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this));
