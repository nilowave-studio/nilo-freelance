/* Nilo Freelance v9.4.0 "Replies & retention": five new ready reply templates in the
   message helper (delivery-delay notice, out-of-scope change, review request, new-client
   welcome, dormant-client follow-up), a dormant-client radar with a follow-up message,
   and a savings plan that reserves a percentage of every payment toward a goal. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData, LIB = NiloLib;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc;
  function st() { return S.state; }

  I.add('en', {
    switchToFinishes: 'Switch to Nilo Finishes',
    switchToCourses: 'Free courses (Nilo Courses)',
    msg_delay: 'Delivery delay notice', msg_scope: 'Out-of-scope change', msg_review: 'Review request', msg_welcome: 'New-client welcome', msg_dormant: 'Dormant-client follow-up',
    dormant: 'Dormant clients', dormantNote: 'Clients with no new document or payment for longer than your threshold. A friendly follow-up often restarts the relationship.',
    dormantDays: 'Dormant after (days)', noDormant: 'No dormant clients - every client is active within your threshold.', lastActive: 'Last activity', never: 'Never', daysAgo: 'days ago', followUp: 'Follow up',
    savings: 'Savings plan', savingsNote: 'Reserve a fixed percentage of every payment toward a goal. An internal record - money moves only when you move it.',
    savingsSettings: 'Goal settings', goalName: 'Goal name', goalTarget: 'Target amount', savePct: 'Save % of each payment', saveSettings: 'Save settings',
    savedSoFar: 'Saved so far', ofTarget: 'of target', goalReached: 'Goal reached', addSaving: 'Record saving', noSavings: 'No savings recorded yet. Record your first allocation from a payment below.',
    recentIncome: 'Recent payments', suggested: 'suggested', recordSave: 'Record', savingAdded: 'Saving recorded', savingDeleted: 'Deleted', baseOnlyNote: 'The progress total sums entries in your base currency only.'
  });
  I.add('ar', {
    switchToFinishes: 'انتقل إلى Nilo Finishes',
    switchToCourses: 'دورات مجانية (Nilo Courses)',
    msg_delay: 'إخطار تأخير التسليم', msg_scope: 'تعديل خارج النطاق', msg_review: 'طلب تقييم', msg_welcome: 'ترحيب بعميل جديد', msg_dormant: 'متابعة عميل سابق',
    dormant: 'العملاء الخاملون', dormantNote: 'عملاء لم يصدر لهم مستند أو دفعة منذ مدة أطول من الحد الذي تضبطه. متابعة ودية كثيرًا ما تعيد العلاقة.',
    dormantDays: 'خامل بعد (يوم)', noDormant: 'لا عملاء خاملون - كل عملائك نشطون ضمن حدك.', lastActive: 'آخر نشاط', never: 'لا يوجد', daysAgo: 'يوم مضت', followUp: 'تابِع',
    savings: 'خطة الادخار', savingsNote: 'خصّص نسبة ثابتة من كل دفعة لهدف معين. سجل داخلي - المال لا يتحرك إلا بتحريكك له.',
    savingsSettings: 'إعدادات الهدف', goalName: 'اسم الهدف', goalTarget: 'المبلغ المستهدف', savePct: 'نسبة الادخار من كل دفعة %', saveSettings: 'احفظ الإعدادات',
    savedSoFar: 'ادخرت حتى الآن', ofTarget: 'من الهدف', goalReached: 'تحقق الهدف', addSaving: 'سجّل ادخارًا', noSavings: 'لا ادخارات مسجلة بعد. سجّل أول تخصيص من دفعة بالأسفل.',
    recentIncome: 'آخر الدفعات', suggested: 'المقترح', recordSave: 'سجّل', savingAdded: 'سُجل الادخار', savingDeleted: 'حُذف', baseOnlyNote: 'إجمالي التقدم يجمع السجلات بعملتك الأساسية فقط.'
  });
  I.add('fr', {
    msg_delay: 'Annonce de retard', msg_scope: 'Changement hors périmètre', msg_review: 'Demande d\'avis', msg_welcome: 'Bienvenue nouveau client', msg_dormant: 'Relance client inactif',
    dormant: 'Clients inactifs', dormantNote: 'Clients sans document ni paiement depuis plus longtemps que votre seuil. Une relance amicale relance souvent la relation.',
    dormantDays: 'Inactif après (jours)', noDormant: 'Aucun client inactif.', lastActive: 'Dernière activité', never: 'Jamais', daysAgo: 'jours', followUp: 'Relancer',
    savings: 'Plan d\'épargne', savingsNote: 'Réservez un pourcentage fixe de chaque paiement pour un objectif. Registre interne - l\'argent ne bouge que si vous le bougez.',
    savingsSettings: 'Paramètres de l\'objectif', goalName: 'Nom de l\'objectif', goalTarget: 'Montant cible', savePct: '% épargné par paiement', saveSettings: 'Enregistrer',
    savedSoFar: 'Épargné à ce jour', ofTarget: 'de l\'objectif', goalReached: 'Objectif atteint', addSaving: 'Enregistrer', noSavings: 'Aucune épargne enregistrée.',
    recentIncome: 'Paiements récents', suggested: 'suggéré', recordSave: 'Enregistrer', savingAdded: 'Épargne enregistrée', savingDeleted: 'Supprimé', baseOnlyNote: 'Le total ne somme que les entrées en devise de base.'
  });
  I.add('es', {
    msg_delay: 'Aviso de retraso', msg_scope: 'Cambio fuera de alcance', msg_review: 'Solicitud de reseña', msg_welcome: 'Bienvenida nuevo cliente', msg_dormant: 'Seguimiento cliente inactivo',
    dormant: 'Clientes inactivos', dormantNote: 'Clientes sin documento ni pago por más tiempo que tu umbral. Un seguimiento amable suele reactivar la relación.',
    dormantDays: 'Inactivo tras (días)', noDormant: 'Sin clientes inactivos.', lastActive: 'Última actividad', never: 'Nunca', daysAgo: 'días', followUp: 'Retomar',
    savings: 'Plan de ahorro', savingsNote: 'Reserva un porcentaje fijo de cada pago para una meta. Registro interno - el dinero solo se mueve si tú lo mueves.',
    savingsSettings: 'Ajustes de la meta', goalName: 'Nombre de la meta', goalTarget: 'Monto objetivo', savePct: '% a ahorrar por pago', saveSettings: 'Guardar',
    savedSoFar: 'Ahorrado hasta ahora', ofTarget: 'de la meta', goalReached: 'Meta alcanzada', addSaving: 'Registrar', noSavings: 'Sin ahorros registrados.',
    recentIncome: 'Pagos recientes', suggested: 'sugerido', recordSave: 'Registrar', savingAdded: 'Ahorro registrado', savingDeleted: 'Eliminado', baseOnlyNote: 'El total solo suma entradas en tu moneda base.'
  });
  I.add('de', {
    msg_delay: 'Lieferverzögerung', msg_scope: 'Änderung außerhalb des Umfangs', msg_review: 'Bewertungsanfrage', msg_welcome: 'Willkommensnachricht', msg_dormant: 'Nachfassen bei inaktivem Kunden',
    dormant: 'Inaktive Kunden', dormantNote: 'Kunden ohne neues Dokument oder Zahlung länger als Ihr Schwellenwert. Eine freundliche Nachfrage belebt die Beziehung oft neu.',
    dormantDays: 'Inaktiv nach (Tagen)', noDormant: 'Keine inaktiven Kunden.', lastActive: 'Letzte Aktivität', never: 'Nie', daysAgo: 'Tage her', followUp: 'Nachfassen',
    savings: 'Sparplan', savingsNote: 'Legen Sie einen festen Prozentsatz jeder Zahlung für ein Ziel zurück. Interner Eintrag - Geld bewegt sich nur, wenn Sie es bewegen.',
    savingsSettings: 'Zieleinstellungen', goalName: 'Zielname', goalTarget: 'Zielbetrag', savePct: 'Spar-% pro Zahlung', saveSettings: 'Speichern',
    savedSoFar: 'Bisher gespart', ofTarget: 'des Ziels', goalReached: 'Ziel erreicht', addSaving: 'Eintragen', noSavings: 'Noch keine Ersparnisse eingetragen.',
    recentIncome: 'Letzte Zahlungen', suggested: 'vorgeschlagen', recordSave: 'Eintragen', savingAdded: 'Ersparnis eingetragen', savingDeleted: 'Gelöscht', baseOnlyNote: 'Die Summe zählt nur Einträge in Basiswährung.'
  });
  I.add('tr', {
    msg_delay: 'Teslim gecikmesi bildirimi', msg_scope: 'Kapsam dışı değişiklik', msg_review: 'Değerlendirme isteği', msg_welcome: 'Yeni müşteri karşılama', msg_dormant: 'Pasif müşteri takibi',
    dormant: 'Pasif müşteriler', dormantNote: 'Eşiğinizden uzun süredir belge veya ödemesi olmayan müşteriler. Samimi bir takip ilişkiyi çoğu zaman yeniden başlatır.',
    dormantDays: 'Şu kadar gün sonra pasif', noDormant: 'Pasif müşteri yok.', lastActive: 'Son aktivite', never: 'Hiç', daysAgo: 'gün önce', followUp: 'Takip et',
    savings: 'Birikim planı', savingsNote: 'Her ödemeden sabit bir yüzdeyi hedef için ayırın. Dahili kayıt - para sadece siz taşırsanız hareket eder.',
    savingsSettings: 'Hedef ayarları', goalName: 'Hedef adı', goalTarget: 'Hedef tutar', savePct: 'Ödeme başına birikim %', saveSettings: 'Kaydet',
    savedSoFar: 'Şu ana kadar biriken', ofTarget: 'hedefin', goalReached: 'Hedefe ulaşıldı', addSaving: 'Kaydet', noSavings: 'Henüz birikim kaydı yok.',
    recentIncome: 'Son ödemeler', suggested: 'önerilen', recordSave: 'Kaydet', savingAdded: 'Birikim kaydedildi', savingDeleted: 'Silindi', baseOnlyNote: 'Toplam yalnızca ana para birimindeki kayıtları toplar.'
  });
  I.add('hi', {
    msg_delay: 'डिलीवरी विलंब सूचना', msg_scope: 'दायरे से बाहर बदलाव', msg_review: 'समीक्षा अनुरोध', msg_welcome: 'नए ग्राहक का स्वागत', msg_dormant: 'निष्क्रिय ग्राहक फॉलो-अप',
    dormant: 'निष्क्रिय ग्राहक', dormantNote: 'आपकी सीमा से अधिक समय से कोई दस्तावेज़ या भुगतान नहीं। एक विनम्र फॉलो-अप अक्सर रिश्ता फिर से शुरू करता है।',
    dormantDays: 'इतने दिनों बाद निष्क्रिय', noDormant: 'कोई निष्क्रिय ग्राहक नहीं।', lastActive: 'अंतिम गतिविधि', never: 'कभी नहीं', daysAgo: 'दिन पहले', followUp: 'फॉलो-अप',
    savings: 'बचत योजना', savingsNote: 'हर भुगतान का एक निश्चित प्रतिशत लक्ष्य के लिए अलग रखें। आंतरिक रिकॉर्ड - पैसा तभी चलता है जब आप चलाते हैं।',
    savingsSettings: 'लक्ष्य सेटिंग', goalName: 'लक्ष्य का नाम', goalTarget: 'लक्ष्य राशि', savePct: 'प्रति भुगतान बचत %', saveSettings: 'सहेजें',
    savedSoFar: 'अब तक की बचत', ofTarget: 'लक्ष्य का', goalReached: 'लक्ष्य पूरा', addSaving: 'दर्ज करें', noSavings: 'अभी कोई बचत दर्ज नहीं।',
    recentIncome: 'हाल के भुगतान', suggested: 'सुझाव', recordSave: 'दर्ज करें', savingAdded: 'बचत दर्ज हुई', savingDeleted: 'हटाया गया', baseOnlyNote: 'कुल योग केवल आधार मुद्रा की प्रविष्टियों का है।'
  });
  I.add('ur', {
    msg_delay: 'ترسیل میں تاخیر کی اطلاع', msg_scope: 'دائرے سے باہر تبدیلی', msg_review: 'جائزہ درخواست', msg_welcome: 'نئے گاہک کا خیرمقدم', msg_dormant: 'غیر فعال گاہک کی پیروی',
    dormant: 'غیر فعال گاہک', dormantNote: 'آپ کی حد سے زیادہ عرصے سے کوئی دستاویز یا ادائیگی نہیں۔ ایک شائستہ پیروی اکثر تعلق دوبارہ شروع کرتی ہے۔',
    dormantDays: 'اتنے دن بعد غیر فعال', noDormant: 'کوئی غیر فعال گاہک نہیں۔', lastActive: 'آخری سرگرمی', never: 'کبھی نہیں', daysAgo: 'دن قبل', followUp: 'پیروی کریں',
    savings: 'بچت منصوبہ', savingsNote: 'ہر ادائیگی کا مقررہ فیصد ہدف کے لیے الگ رکھیں۔ اندرونی ریکارڈ - رقم صرف تب منتقل ہوتی ہے جب آپ کریں۔',
    savingsSettings: 'ہدف کی ترتیبات', goalName: 'ہدف کا نام', goalTarget: 'ہدف رقم', savePct: 'فی ادائیگی بچت %', saveSettings: 'محفوظ کریں',
    savedSoFar: 'اب تک کی بچت', ofTarget: 'ہدف کا', goalReached: 'ہدف پورا', addSaving: 'درج کریں', noSavings: 'ابھی کوئی بچت درج نہیں۔',
    recentIncome: 'حالیہ ادائیگیاں', suggested: 'تجویز کردہ', recordSave: 'درج کریں', savingAdded: 'بچت درج ہوئی', savingDeleted: 'حذف ہوا', baseOnlyNote: 'کل رقم صرف بنیادی کرنسی کے اندراجات کی ہے۔'
  });
  I.add('pt', {
    msg_delay: 'Aviso de atraso', msg_scope: 'Alteração fora do escopo', msg_review: 'Pedido de avaliação', msg_welcome: 'Boas-vindas a novo cliente', msg_dormant: 'Retomada de cliente inativo',
    dormant: 'Clientes inativos', dormantNote: 'Clientes sem documento ou pagamento há mais tempo que seu limite. Um contato amigável costuma reativar a relação.',
    dormantDays: 'Inativo após (dias)', noDormant: 'Sem clientes inativos.', lastActive: 'Última atividade', never: 'Nunca', daysAgo: 'dias atrás', followUp: 'Retomar',
    savings: 'Plano de poupança', savingsNote: 'Reserve uma porcentagem fixa de cada pagamento para uma meta. Registro interno - o dinheiro só se move quando você o move.',
    savingsSettings: 'Configurações da meta', goalName: 'Nome da meta', goalTarget: 'Valor alvo', savePct: '% poupado por pagamento', saveSettings: 'Salvar',
    savedSoFar: 'Poupado até agora', ofTarget: 'da meta', goalReached: 'Meta alcançada', addSaving: 'Registrar', noSavings: 'Nenhuma poupança registrada.',
    recentIncome: 'Pagamentos recentes', suggested: 'sugerido', recordSave: 'Registrar', savingAdded: 'Poupança registrada', savingDeleted: 'Excluído', baseOnlyNote: 'O total soma apenas entradas na moeda base.'
  });
  I.add('it', {
    msg_delay: 'Avviso di ritardo', msg_scope: 'Modifica fuori ambito', msg_review: 'Richiesta recensione', msg_welcome: 'Benvenuto nuovo cliente', msg_dormant: 'Ricontatto cliente inattivo',
    dormant: 'Clienti inattivi', dormantNote: 'Clienti senza documenti o pagamenti oltre la soglia impostata. Un gentile follow-up spesso riavvia la relazione.',
    dormantDays: 'Inattivo dopo (giorni)', noDormant: 'Nessun cliente inattivo.', lastActive: 'Ultima attività', never: 'Mai', daysAgo: 'giorni fa', followUp: 'Ricontatta',
    savings: 'Piano di risparmio', savingsNote: 'Accantona una percentuale fissa di ogni pagamento per un obiettivo. Registro interno - i soldi si muovono solo se li muovi tu.',
    savingsSettings: 'Impostazioni obiettivo', goalName: 'Nome obiettivo', goalTarget: 'Importo obiettivo', savePct: '% risparmiata per pagamento', saveSettings: 'Salva',
    savedSoFar: 'Risparmiato finora', ofTarget: 'dell\'obiettivo', goalReached: 'Obiettivo raggiunto', addSaving: 'Registra', noSavings: 'Nessun risparmio registrato.',
    recentIncome: 'Pagamenti recenti', suggested: 'suggerito', recordSave: 'Registra', savingAdded: 'Risparmio registrato', savingDeleted: 'Eliminato', baseOnlyNote: 'Il totale somma solo le voci in valuta base.'
  });
  I.add('ru', {
    msg_delay: 'Уведомление о задержке', msg_scope: 'Изменение вне объёма', msg_review: 'Просьба об отзыве', msg_welcome: 'Приветствие новому клиенту', msg_dormant: 'Напоминание неактивному клиенту',
    dormant: 'Неактивные клиенты', dormantNote: 'Клиенты без новых документов и платежей дольше вашего порога. Дружеское напоминание часто возобновляет сотрудничество.',
    dormantDays: 'Неактивен после (дней)', noDormant: 'Нет неактивных клиентов.', lastActive: 'Последняя активность', never: 'Никогда', daysAgo: 'дн. назад', followUp: 'Напомнить',
    savings: 'План накоплений', savingsNote: 'Откладывайте фиксированный процент каждого платежа на цель. Внутренняя запись - деньги двигаются только вами.',
    savingsSettings: 'Настройки цели', goalName: 'Название цели', goalTarget: 'Целевая сумма', savePct: '% от каждого платежа', saveSettings: 'Сохранить',
    savedSoFar: 'Накоплено', ofTarget: 'от цели', goalReached: 'Цель достигнута', addSaving: 'Записать', noSavings: 'Накоплений пока нет.',
    recentIncome: 'Последние платежи', suggested: 'рекомендовано', recordSave: 'Записать', savingAdded: 'Накопление записано', savingDeleted: 'Удалено', baseOnlyNote: 'Итог суммирует только записи в базовой валюте.'
  });
  I.add('zh', {
    msg_delay: '交付延迟通知', msg_scope: '超出范围的修改', msg_review: '请求评价', msg_welcome: '新客户欢迎', msg_dormant: '沉睡客户跟进',
    dormant: '沉睡客户', dormantNote: '超过您设定的时间没有新单据或付款的客户。一次友好的跟通常能重新开启合作。',
    dormantDays: '多少天后算沉睡', noDormant: '没有沉睡客户。', lastActive: '最后活动', never: '从未', daysAgo: '天前', followUp: '跟进',
    savings: '储蓄计划', savingsNote: '从每笔付款中留出固定比例用于目标。内部记录 - 资金只有您操作才会变动。',
    savingsSettings: '目标设置', goalName: '目标名称', goalTarget: '目标金额', savePct: '每笔付款储蓄 %', saveSettings: '保存',
    savedSoFar: '已储蓄', ofTarget: '目标的', goalReached: '目标达成', addSaving: '记录', noSavings: '还没有储蓄记录。',
    recentIncome: '最近付款', suggested: '建议', recordSave: '记录', savingAdded: '已记录储蓄', savingDeleted: '已删除', baseOnlyNote: '进度总额仅合计基础货币的记录。'
  });

  /* ---------- dormant clients radar ---------- */
  function lastActivity() {
    var map = {};
    function bump(id, date) { if (id && date && (!map[id] || date > map[id])) map[id] = date; }
    st().documents.forEach(function (d) { bump(d.clientId, d.issueDate); });
    st().transactions.forEach(function (x) { bump(x.clientId, x.date); });
    return map;
  }
  function dormantRows() {
    var s = st(), days = Number(s.settings.dormantDays) || 30;
    var cutoff = C.addDays(C.todayISO(), -days);
    var map = lastActivity();
    return s.clients.map(function (c) {
      var last = map[c.id] || '';
      return { c: c, last: last, days: last ? C.daysBetween(last, C.todayISO()) : null, dormant: !last || last < cutoff };
    }).filter(function (r) { return r.dormant; }).sort(function (a, b) { return (a.last || '0000') < (b.last || '0000') ? -1 : 1; });
  }
  views.dormant = function () {
    var s = st(), days = Number(s.settings.dormantDays) || 30;
    var rows = dormantRows();
    var h = '<div class="page-h"><h1>' + t('dormant') + '</h1><span class="chip">' + U.nd(rows.length) + '</span></div>';
    h += '<p class="muted">' + t('dormantNote') + '</p>';
    h += '<form id="dormant-form" class="card form"><div class="two">' + U.f(t('dormantDays'), '<input name="days" type="text" inputmode="decimal" min="7" max="365" value="' + days + '">') + '</div><button class="btn ghost" type="submit">' + t('saveSettings') + '</button></form>';
    if (!rows.length) h += U.emptyBox(t('noDormant'));
    else h += '<div class="cards">' + rows.map(function (r) {
      var last = r.last ? U.fmtDate(r.last) : t('never');
      var ago = r.days != null ? ' · ' + U.nd(r.days) + ' ' + t('daysAgo') : '';
      return '<div class="card"><div class="card-h"><h3>' + esc(r.c.name) + '</h3><span class="chip warn">' + esc(last) + '</span></div>' +
        '<p class="muted">' + t('lastActive') + ': ' + esc(last) + esc(ago) + '</p>' +
        '<div class="row wrap"><button class="btn primary sm" data-act="v13-dormant-msg" data-id="' + r.c.id + '">' + esc(t('followUp')) + '</button></div></div>';
    }).join('') + '</div>';
    return U.shell('dormant', h);
  };
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'dormant-form') {
      e.preventDefault();
      var fd = new FormData(e.target);
      st().settings.dormantDays = Math.max(7, Math.min(365, Number(fd.get('days')) || 30));
      S.save(); U.render(); U.toast(t('saved'));
    } else if (e.target.id === 'savings-form') {
      e.preventDefault();
      var fd2 = new FormData(e.target), set = st().settings;
      set.saveGoalName = String(fd2.get('goalName') || '').trim();
      set.saveGoalTarget = Number(fd2.get('goalTarget')) || 0;
      set.savePct = Math.max(0, Math.min(100, Number(fd2.get('savePct')) || 0));
      S.save(); U.render(); U.toast(t('saved'));
    }
  });
  function dormantMsg(c) {
    var s = st(), lang = s.settings.docLang;
    return (LIB.canned('dormant', lang) || '').replace('{name}', c.name || '').replace('{business}', s.settings.businessName || '');
  }
  acts['v13-dormant-msg'] = function (el) {
    var c = S.find('clients', el.dataset.id);
    if (!c) return;
    var msg = dormantMsg(c);
    if (c.phone) window.open('https://wa.me/' + String(c.phone).replace(/\D/g, '') + '?text=' + encodeURIComponent(msg), '_blank');
    else if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { U.toast(t('copied')); }, function () { U.toast(t('copied')); });
  };

  /* ---------- savings plan ---------- */
  function savingsEntries() { return (st().savings || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }); }
  function savingsTotal() {
    var base = st().settings.baseCurrency;
    return savingsEntries().filter(function (x) { return (x.currency || base) === base; }).reduce(function (sum, x) { return sum + (Number(x.amount) || 0); }, 0);
  }
  views.savings = function () {
    var s = st(), set = s.settings, base = set.baseCurrency;
    var goal = { name: set.saveGoalName || '', target: Number(set.saveGoalTarget) || 0, pct: Number(set.savePct) || 0 };
    var total = savingsTotal();
    var done = goal.target > 0 && total >= goal.target;
    var pctDone = goal.target > 0 ? Math.min(100, Math.round(total / goal.target * 100)) : 0;
    var incomes = s.transactions.filter(function (x) { return x.kind === 'income'; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 12);
    var h = '<div class="page-h"><h1>' + t('savings') + '</h1>' + (done ? '<span class="chip">' + t('goalReached') + '</span>' : '') + '</div>';
    h += '<p class="muted">' + t('savingsNote') + '</p>';
    h += '<div class="stats">' + U.stat(t('savedSoFar'), U.money(total, base), 'in', goal.target > 0 ? U.nd(pctDone) + '% ' + t('ofTarget') : '') +
      (goal.target > 0 ? U.stat(t('goalTarget'), U.money(goal.target, base), '', esc(goal.name)) : '') + '</div>';
    h += '<form id="savings-form" class="card form"><div class="card-h"><h3>' + t('savingsSettings') + '</h3></div>' +
      '<div class="two">' + U.f(t('goalName'), '<input name="goalName" value="' + esc(goal.name) + '">') + U.f(t('goalTarget') + ' (' + base + ')', '<input name="goalTarget" type="text" inputmode="decimal" min="0" step="any" value="' + goal.target + '">') + '</div>' +
      '<div class="two">' + U.f(t('savePct'), '<input name="savePct" type="text" inputmode="decimal" min="0" max="100" step="any" value="' + goal.pct + '">') + '</div>' +
      '<button class="btn primary" type="submit">' + t('saveSettings') + '</button></form>';
    if (incomes.length && goal.pct > 0) {
      h += '<div class="card"><div class="card-h"><h3>' + t('recentIncome') + '</h3></div><ul class="list">' + incomes.map(function (x) {
        var sug = Math.round((Number(x.amount) || 0) * goal.pct / 100 * 100) / 100;
        var cl = x.clientId ? U.clientName(x.clientId) : (x.note || '');
        return '<li><span class="grow"><b>' + U.money(x.amount, x.currency) + '</b><small>' + esc(U.fmtDate(x.date)) + (cl ? ' · ' + esc(cl) : '') + '</small></span>' +
          '<span class="chip">' + esc(t('suggested')) + ' ' + U.money(sug, x.currency) + '</span>' +
          '<button class="btn small ghost" data-act="v13-save-tx" data-id="' + x.id + '">' + esc(t('recordSave')) + '</button></li>';
      }).join('') + '</ul></div>';
    }
    var entries = savingsEntries();
    h += (entries.length ? '<div class="card"><div class="card-h"><h3>' + t('savings') + '</h3><span class="chip">' + U.nd(entries.length) + '</span></div><ul class="list">' + entries.map(function (x) {
      return '<li><span class="grow"><b>' + U.money(x.amount, x.currency || base) + '</b><small>' + esc(U.fmtDate(x.date)) + (x.note ? ' · ' + esc(x.note) : '') + '</small></span>' +
        '<button class="btn small danger" data-act="v13-save-del" data-id="' + x.id + '">' + esc(t('delete')) + '</button></li>';
    }).join('') + '</ul><p class="muted">' + t('baseOnlyNote') + '</p></div>' : U.emptyBox(t('noSavings')));
    return U.shell('savings', h);
  };
  acts['v13-save-tx'] = function (el) {
    var s = st(), x = S.find('transactions', el.dataset.id);
    if (!x) return;
    var pct = Number(s.settings.savePct) || 0;
    if (!(pct > 0)) { U.toast(t('savePct')); return; }
    var sug = Math.round((Number(x.amount) || 0) * pct / 100 * 100) / 100;
    var note = x.clientId ? U.clientName(x.clientId) : (x.note || '');
    S.upsert('savings', { id: '', amount: sug, currency: x.currency, date: C.todayISO(), note: note });
    U.render(); U.toast(t('savingAdded'));
  };
  acts['v13-save-del'] = function (el) { S.remove('savings', el.dataset.id); U.render(); U.toast(t('savingDeleted')); };

  /* ---------- dashboard hooks ---------- */
  U.dashHooks.push(function () {
    var rows = dormantRows();
    if (!rows.length) return '';
    return '<div class="card"><div class="card-h"><h3>' + esc(t('dormant')) + '</h3><a class="chip" href="#/dormant">' + esc(U.nd(rows.length)) + '</a></div>' +
      rows.slice(0, 3).map(function (r) { return '<div class="kv"><span>' + esc(r.c.name) + '</span><b class="warn">' + esc(r.last ? U.fmtDate(r.last) : t('never')) + '</b></div>'; }).join('') + '</div>';
  });
  U.dashHooks.push(function () {
    var set = st().settings, total = savingsTotal();
    if (!(Number(set.saveGoalTarget) > 0) && !total) return '';
    return '<div class="card"><div class="card-h"><h3>' + esc(t('savings')) + (set.saveGoalName ? ' · ' + esc(set.saveGoalName) : '') + '</h3><a class="chip" href="#/savings">' + esc(t('savings')) + '</a></div>' +
      '<div class="kv"><span>' + esc(t('savedSoFar')) + '</span><b>' + U.money(total, set.baseCurrency) + '</b></div></div>';
  });
})();
