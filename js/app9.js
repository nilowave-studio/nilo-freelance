/* Nilo Freelance v9.0.0 "Client journey": proposal acceptance with client signature on the
   shared link, client intake briefs via self-contained links, post-delivery reviews,
   and a per-client communication log. No server: links carry the data. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData, LIB = NiloLib;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc;
  var T = I.t;
  function st() { return S.state; }
  function today() { return C.todayISO(); }

  /* ---------- v9 strings (all 12 languages) ---------- */
  I.add('en', {
    briefs: 'Client intake', newBrief: 'New intake form', briefCreated: 'Intake form created',
    briefNone: 'No intake forms yet. Create one and send its link to a new client.',
    briefLink: 'Form link', briefFields: 'Fields', briefBad: 'This link is invalid or damaged.',
    briefLinkNote: 'A self-contained form page - the link itself carries the questions, no server, nothing uploaded. The client fills it and sends the answers back to you on WhatsApp or email.',
    briefFill: 'Fill this quick form and send it back - it takes a minute.', briefSend: 'Prepare answers',
    briefThanks: 'Your answers are ready', briefVia: 'Send them with one tap:', briefCopy: 'Copy',
    bf_name: 'Your name', bf_contact: 'Phone or email', bf_type: 'Project type', bf_budget: 'Budget',
    bf_deadline: 'Deadline', bf_desc: 'Describe what you need', bf_links: 'Links or references', bf_referral: 'How did you hear about me?',
    propAcceptTitle: 'Accept this proposal', propAcceptName: 'Your name', propAcceptSign: 'Your signature',
    propAcceptNote: 'Write your name and sign, then send the acceptance back - everything stays on this page, nothing is uploaded.',
    propAcceptBtn: 'Accept proposal', propAcceptDone: 'Proposal accepted', propAcceptPrint: 'Print / PDF',
    accMsg: 'Proposal accepted: {title} ({number})\nClient: {name}\nDate: {date}',
    reviews: 'Client reviews', reviewAsk: 'Ask for a review', reviewRecord: 'Record a review',
    reviewAskNote: 'A ready message to send after delivery. Edit it, then copy it or send it on WhatsApp.',
    noReviews: 'No reviews yet. Ask for one after your next delivery.', avgRating: 'Average',
    reviewStars: 'Stars', reviewComment: 'Their words', reviewSaved: 'Review saved',
    reviewToTesti: 'Add as a portfolio testimonial', msg_review: 'Review request',
    commLog: 'Communication log', logAdd: 'Add entry', logType: 'Type',
    log_call: 'Call', log_email: 'Email', log_meeting: 'Meeting', log_note: 'Note',
    logText: 'What happened', logLink: 'Link (optional)', logEmpty: 'No entries yet. Log calls, emails and meetings here.'
  });
  I.add('ar', {
    briefs: 'استقبال العملاء', newBrief: 'استمارة جديدة', briefCreated: 'تم إنشاء الاستمارة',
    briefNone: 'لا توجد استمارات بعد. أنشئ واحدة وأرسل رابطها للعميل الجديد.',
    briefLink: 'رابط الاستمارة', briefFields: 'الحقول', briefBad: 'هذا الرابط غير صالح أو تالف.',
    briefLinkNote: 'صفحة استمارة مكتفية ذاتيًا - الرابط نفسه يحمل الأسئلة بدون خادم ولا يُرفع شيء. العميل يملؤها ويرسل لك الإجابات واتساب أو بريدًا.',
    briefFill: 'املأ هذه الاستمارة السريعة وأرسلها - تستغرق دقيقة واحدة.', briefSend: 'تجهيز الإجابات',
    briefThanks: 'إجاباتك جاهزة', briefVia: 'أرسلها بضغطة واحدة:', briefCopy: 'نسخ',
    bf_name: 'اسمك', bf_contact: 'هاتف أو بريد', bf_type: 'نوع المشروع', bf_budget: 'الميزانية',
    bf_deadline: 'موعد التسليم', bf_desc: 'صف ما تحتاجه', bf_links: 'روابط أو مراجع', bf_referral: 'كيف سمعت عني؟',
    propAcceptTitle: 'قبول هذا العرض', propAcceptName: 'اسمك', propAcceptSign: 'توقيعك',
    propAcceptNote: 'اكتب اسمك ووقّع، ثم أرسل القبول - كل شيء يبقى على هذه الصفحة ولا يُرفع أي شيء.',
    propAcceptBtn: 'أوافق على العرض', propAcceptDone: 'تم قبول العرض', propAcceptPrint: 'طباعة / PDF',
    accMsg: 'تم قبول العرض: {title} ({number})\nالعميل: {name}\nالتاريخ: {date}',
    reviews: 'تقييمات العملاء', reviewAsk: 'اطلب تقييمًا', reviewRecord: 'سجّل تقييمًا',
    reviewAskNote: 'رسالة جاهزة ترسلها بعد التسليم. عدّلها ثم انسخها أو أرسلها واتساب.',
    noReviews: 'لا تقييمات بعد. اطلب واحدًا بعد التسليم القادم.', avgRating: 'المتوسط',
    reviewStars: 'النجوم', reviewComment: 'كلمات العميل', reviewSaved: 'تم حفظ التقييم',
    reviewToTesti: 'إضافة كشهادة في البورتفوليو', msg_review: 'طلب تقييم',
    commLog: 'سجل التواصل', logAdd: 'إضافة سجل', logType: 'النوع',
    log_call: 'مكالمة', log_email: 'بريد', log_meeting: 'اجتماع', log_note: 'ملاحظة',
    logText: 'ماذا حدث', logLink: 'رابط (اختياري)', logEmpty: 'لا سجلات بعد. دوّن المكالمات والرسائل والاجتماعات هنا.'
  });
  I.add('fr', {
    briefs: 'Accueil clients', newBrief: 'Nouveau formulaire', briefCreated: 'Formulaire créé',
    briefNone: 'Aucun formulaire. Créez-en un et envoyez le lien au nouveau client.',
    briefLink: 'Lien du formulaire', briefFields: 'Champs', briefBad: 'Lien invalide ou endommagé.',
    briefLinkNote: 'Un formulaire autonome - le lien porte les questions, sans serveur. Le client le remplit et vous renvoie ses réponses par WhatsApp ou e-mail.',
    briefFill: 'Remplissez ce formulaire rapide et renvoyez-le - une minute suffit.', briefSend: 'Préparer les réponses',
    briefThanks: 'Vos réponses sont prêtes', briefVia: 'Envoyez-les en un geste :', briefCopy: 'Copier',
    bf_name: 'Votre nom', bf_contact: 'Téléphone ou e-mail', bf_type: 'Type de projet', bf_budget: 'Budget',
    bf_deadline: 'Échéance', bf_desc: 'Décrivez votre besoin', bf_links: 'Liens ou références', bf_referral: 'Comment m’avez-vous connu ?',
    propAcceptTitle: 'Accepter cette proposition', propAcceptName: 'Votre nom', propAcceptSign: 'Votre signature',
    propAcceptNote: 'Écrivez votre nom et signez, puis renvoyez l’acceptation - tout reste sur cette page, rien n’est téléversé.',
    propAcceptBtn: 'Accepter la proposition', propAcceptDone: 'Proposition acceptée', propAcceptPrint: 'Imprimer / PDF',
    accMsg: 'Proposition acceptée : {title} ({number})\nClient : {name}\nDate : {date}',
    reviews: 'Avis clients', reviewAsk: 'Demander un avis', reviewRecord: 'Enregistrer un avis',
    reviewAskNote: 'Un message prêt à envoyer après livraison. Modifiez-le, puis copiez-le ou envoyez-le sur WhatsApp.',
    noReviews: 'Aucun avis. Demandez-en un après la prochaine livraison.', avgRating: 'Moyenne',
    reviewStars: 'Étoiles', reviewComment: 'Ses mots', reviewSaved: 'Avis enregistré',
    reviewToTesti: 'Ajouter comme témoignage du portfolio', msg_review: 'Demande d’avis',
    commLog: 'Journal des échanges', logAdd: 'Ajouter', logType: 'Type',
    log_call: 'Appel', log_email: 'E-mail', log_meeting: 'Réunion', log_note: 'Note',
    logText: 'Que s’est-il passé', logLink: 'Lien (optionnel)', logEmpty: 'Aucune entrée. Notez appels, e-mails et réunions ici.'
  });
  I.add('es', {
    briefs: 'Recepción de clientes', newBrief: 'Nuevo formulario', briefCreated: 'Formulario creado',
    briefNone: 'Aún no hay formularios. Crea uno y envía el enlace al cliente nuevo.',
    briefLink: 'Enlace del formulario', briefFields: 'Campos', briefBad: 'Este enlace no es válido o está dañado.',
    briefLinkNote: 'Un formulario autónomo: el enlace lleva las preguntas, sin servidor. El cliente lo rellena y te devuelve las respuestas por WhatsApp o correo.',
    briefFill: 'Rellena este formulario rápido y devuélvelo: toma un minuto.', briefSend: 'Preparar respuestas',
    briefThanks: 'Tus respuestas están listas', briefVia: 'Envíalas con un toque:', briefCopy: 'Copiar',
    bf_name: 'Tu nombre', bf_contact: 'Teléfono o correo', bf_type: 'Tipo de proyecto', bf_budget: 'Presupuesto',
    bf_deadline: 'Fecha límite', bf_desc: 'Describe lo que necesitas', bf_links: 'Enlaces o referencias', bf_referral: '¿Cómo me conociste?',
    propAcceptTitle: 'Aceptar esta propuesta', propAcceptName: 'Tu nombre', propAcceptSign: 'Tu firma',
    propAcceptNote: 'Escribe tu nombre y firma, luego devuelve la aceptación: todo queda en esta página, nada se sube.',
    propAcceptBtn: 'Aceptar la propuesta', propAcceptDone: 'Propuesta aceptada', propAcceptPrint: 'Imprimir / PDF',
    accMsg: 'Propuesta aceptada: {title} ({number})\nCliente: {name}\nFecha: {date}',
    reviews: 'Reseñas de clientes', reviewAsk: 'Pedir una reseña', reviewRecord: 'Registrar una reseña',
    reviewAskNote: 'Un mensaje listo para enviar tras la entrega. Edítalo y cópialo o envíalo por WhatsApp.',
    noReviews: 'Aún no hay reseñas. Pide una tras la próxima entrega.', avgRating: 'Promedio',
    reviewStars: 'Estrellas', reviewComment: 'Sus palabras', reviewSaved: 'Reseña guardada',
    reviewToTesti: 'Añadir como testimonio del portafolio', msg_review: 'Solicitud de reseña',
    commLog: 'Registro de contactos', logAdd: 'Añadir', logType: 'Tipo',
    log_call: 'Llamada', log_email: 'Correo', log_meeting: 'Reunión', log_note: 'Nota',
    logText: 'Qué pasó', logLink: 'Enlace (opcional)', logEmpty: 'Sin registros. Anota llamadas, correos y reuniones aquí.'
  });
  I.add('de', {
    briefs: 'Kundenaufnahme', newBrief: 'Neues Formular', briefCreated: 'Formular erstellt',
    briefNone: 'Noch keine Formulare. Erstellen Sie eines und senden Sie den Link an den neuen Kunden.',
    briefLink: 'Formular-Link', briefFields: 'Felder', briefBad: 'Dieser Link ist ungültig oder beschädigt.',
    briefLinkNote: 'Ein eigenständiges Formular - der Link trägt die Fragen, ganz ohne Server. Der Kunde füllt es aus und schickt Ihnen die Antworten per WhatsApp oder E-Mail.',
    briefFill: 'Füllen Sie dieses kurze Formular aus und senden Sie es zurück - dauert eine Minute.', briefSend: 'Antworten vorbereiten',
    briefThanks: 'Ihre Antworten sind bereit', briefVia: 'Mit einem Tippen senden:', briefCopy: 'Kopieren',
    bf_name: 'Ihr Name', bf_contact: 'Telefon oder E-Mail', bf_type: 'Projektart', bf_budget: 'Budget',
    bf_deadline: 'Termin', bf_desc: 'Beschreiben Sie Ihren Bedarf', bf_links: 'Links oder Referenzen', bf_referral: 'Wie haben Sie von mir erfahren?',
    propAcceptTitle: 'Dieses Angebot annehmen', propAcceptName: 'Ihr Name', propAcceptSign: 'Ihre Unterschrift',
    propAcceptNote: 'Namen eintragen und unterschreiben, dann die Annahme zurücksenden - alles bleibt auf dieser Seite, nichts wird hochgeladen.',
    propAcceptBtn: 'Angebot annehmen', propAcceptDone: 'Angebot angenommen', propAcceptPrint: 'Drucken / PDF',
    accMsg: 'Angebot angenommen: {title} ({number})\nKunde: {name}\nDatum: {date}',
    reviews: 'Kundenbewertungen', reviewAsk: 'Um Bewertung bitten', reviewRecord: 'Bewertung erfassen',
    reviewAskNote: 'Eine fertige Nachricht für nach der Lieferung. Anpassen, dann kopieren oder per WhatsApp senden.',
    noReviews: 'Noch keine Bewertungen. Fragen Sie nach der nächsten Lieferung.', avgRating: 'Durchschnitt',
    reviewStars: 'Sterne', reviewComment: 'In ihren Worten', reviewSaved: 'Bewertung gespeichert',
    reviewToTesti: 'Als Portfolio-Referenz übernehmen', msg_review: 'Bewertungsanfrage',
    commLog: 'Kommunikationsprotokoll', logAdd: 'Eintrag hinzufügen', logType: 'Typ',
    log_call: 'Anruf', log_email: 'E-Mail', log_meeting: 'Meeting', log_note: 'Notiz',
    logText: 'Was war', logLink: 'Link (optional)', logEmpty: 'Noch keine Einträge. Anrufe, E-Mails und Meetings hier festhalten.'
  });
  I.add('tr', {
    briefs: 'Müşteri kabul', newBrief: 'Yeni form', briefCreated: 'Form oluşturuldu',
    briefNone: 'Henüz form yok. Bir tane oluşturun ve bağlantısını yeni müşteriye gönderin.',
    briefLink: 'Form bağlantısı', briefFields: 'Alanlar', briefBad: 'Bu bağlantı geçersiz veya bozuk.',
    briefLinkNote: 'Kendi kendine yeten bir form - sorular bağlantının içinde, sunucu yok. Müşteri doldurur ve yanıtları size WhatsApp veya e-posta ile gönderir.',
    briefFill: 'Bu kısa formu doldurup geri gönderin - bir dakika sürer.', briefSend: 'Yanıtları hazırla',
    briefThanks: 'Yanıtlarınız hazır', briefVia: 'Tek dokunuşla gönderin:', briefCopy: 'Kopyala',
    bf_name: 'Adınız', bf_contact: 'Telefon veya e-posta', bf_type: 'Proje türü', bf_budget: 'Bütçe',
    bf_deadline: 'Teslim tarihi', bf_desc: 'İhtiyacınızı anlatın', bf_links: 'Bağlantılar veya referanslar', bf_referral: 'Benden nasıl haberdar oldunuz?',
    propAcceptTitle: 'Bu teklifi kabul et', propAcceptName: 'Adınız', propAcceptSign: 'İmzanız',
    propAcceptNote: 'Adınızı yazıp imzalayın, sonra kabulü geri gönderin - her şey bu sayfada kalır, hiçbir şey yüklenmez.',
    propAcceptBtn: 'Teklifi kabul et', propAcceptDone: 'Teklif kabul edildi', propAcceptPrint: 'Yazdır / PDF',
    accMsg: 'Teklif kabul edildi: {title} ({number})\nMüşteri: {name}\nTarih: {date}',
    reviews: 'Müşteri değerlendirmeleri', reviewAsk: 'Değerlendirme iste', reviewRecord: 'Değerlendirme kaydet',
    reviewAskNote: 'Teslimden sonra gönderilecek hazır mesaj. Düzenleyin, sonra kopyalayın veya WhatsApp ile gönderin.',
    noReviews: 'Henüz değerlendirme yok. Bir sonraki teslimden sonra isteyin.', avgRating: 'Ortalama',
    reviewStars: 'Yıldız', reviewComment: 'Kendi sözleriyle', reviewSaved: 'Değerlendirme kaydedildi',
    reviewToTesti: 'Portföy referansı olarak ekle', msg_review: 'Değerlendirme isteği',
    commLog: 'İletişim kaydı', logAdd: 'Kayıt ekle', logType: 'Tür',
    log_call: 'Arama', log_email: 'E-posta', log_meeting: 'Toplantı', log_note: 'Not',
    logText: 'Ne oldu', logLink: 'Bağlantı (isteğe bağlı)', logEmpty: 'Henüz kayıt yok. Aramaları, e-postaları ve toplantıları buraya not edin.'
  });
  I.add('hi', {
    briefs: 'क्लाइंट इनटेक', newBrief: 'नया फ़ॉर्म', briefCreated: 'फ़ॉर्म बन गया',
    briefNone: 'अभी कोई फ़ॉर्म नहीं। एक बनाएं और लिंक नए क्लाइंट को भेजें।',
    briefLink: 'फ़ॉर्म लिंक', briefFields: 'फ़ील्ड', briefBad: 'यह लिंक अमान्य या क्षतिग्रस्त है।',
    briefLinkNote: 'एक स्वयं-पूर्ण फ़ॉर्म - सवाल लिंक में ही हैं, कोई सर्वर नहीं। क्लाइंट इसे भरकर जवाब WhatsApp या ईमेल से आपको भेज देता है।',
    briefFill: 'यह छोटा फ़ॉर्म भरकर वापस भेजें - बस एक मिनट।', briefSend: 'जवाब तैयार करें',
    briefThanks: 'आपके जवाब तैयार हैं', briefVia: 'एक टैप में भेजें:', briefCopy: 'कॉपी',
    bf_name: 'आपका नाम', bf_contact: 'फ़ोन या ईमेल', bf_type: 'प्रोजेक्ट का प्रकार', bf_budget: 'बजट',
    bf_deadline: 'समय-सीमा', bf_desc: 'अपनी ज़रूरत बताएं', bf_links: 'लिंक या संदर्भ', bf_referral: 'मेरे बारे में कैसे पता चला?',
    propAcceptTitle: 'यह प्रस्ताव स्वीकार करें', propAcceptName: 'आपका नाम', propAcceptSign: 'आपके हस्ताक्षर',
    propAcceptNote: 'अपना नाम लिखें और हस्ताक्षर करें, फिर स्वीकृति वापस भेजें - सब कुछ इसी पेज पर रहता है, कुछ भी अपलोड नहीं होता।',
    propAcceptBtn: 'प्रस्ताव स्वीकार करें', propAcceptDone: 'प्रस्ताव स्वीकृत', propAcceptPrint: 'प्रिंट / PDF',
    accMsg: 'प्रस्ताव स्वीकृत: {title} ({number})\nक्लाइंट: {name}\nतारीख: {date}',
    reviews: 'क्लाइंट समीक्षाएं', reviewAsk: 'समीक्षा मांगें', reviewRecord: 'समीक्षा दर्ज करें',
    reviewAskNote: 'डिलीवरी के बाद भेजने के लिए तैयार संदेश। इसे बदलें, फिर कॉपी करें या WhatsApp से भेजें।',
    noReviews: 'अभी कोई समीक्षा नहीं। अगली डिलीवरी के बाद मांगें।', avgRating: 'औसत',
    reviewStars: 'सितारे', reviewComment: 'उनके शब्द', reviewSaved: 'समीक्षा सहेजी गई',
    reviewToTesti: 'पोर्टफोलियो प्रशंसापत्र में जोड़ें', msg_review: 'समीक्षा अनुरोध',
    commLog: 'संचार लॉग', logAdd: 'प्रविष्टि जोड़ें', logType: 'प्रकार',
    log_call: 'कॉल', log_email: 'ईमेल', log_meeting: 'मीटिंग', log_note: 'नोट',
    logText: 'क्या हुआ', logLink: 'लिंक (वैकल्पिक)', logEmpty: 'अभी कोई प्रविष्टि नहीं। कॉल, ईमेल और मीटिंग यहां दर्ज करें।'
  });
  I.add('ur', {
    briefs: 'کلائنٹ انٹیک', newBrief: 'نیا فارم', briefCreated: 'فارم بن گیا',
    briefNone: 'ابھی کوئی فارم نہیں۔ ایک بنائیں اور لنک نئے کلائنٹ کو بھیجیں۔',
    briefLink: 'فارم لنک', briefFields: 'فیلڈز', briefBad: 'یہ لنک غلط یا خراب ہے۔',
    briefLinkNote: 'ایک خود کفیل فارم - سوالات خود لنک میں ہیں، کوئی سرور نہیں۔ کلائنٹ اسے بھرتا ہے اور جوابات واٹس ایپ یا ای میل سے واپس بھیج دیتا ہے۔',
    briefFill: 'یہ مختصر فارم بھر کر واپس بھیجیں - صرف ایک منٹ۔', briefSend: 'جوابات تیار کریں',
    briefThanks: 'آپ کے جوابات تیار ہیں', briefVia: 'ایک ٹیپ میں بھیجیں:', briefCopy: 'کاپی',
    bf_name: 'آپ کا نام', bf_contact: 'فون یا ای میل', bf_type: 'پراجیکٹ کی قسم', bf_budget: 'بجٹ',
    bf_deadline: 'ڈیڈ لائن', bf_desc: 'اپنی ضرورت بیان کریں', bf_links: 'لنکس یا حوالے', bf_referral: 'میرے بارے میں کیسے پتا چلا؟',
    propAcceptTitle: 'یہ تجویز قبول کریں', propAcceptName: 'آپ کا نام', propAcceptSign: 'آپ کے دستخط',
    propAcceptNote: 'اپنا نام لکھیں اور دستخط کریں، پھر منظوری واپس بھیجیں - سب کچھ اسی صفحے پر رہتا ہے، کچھ بھی اپلوڈ نہیں ہوتا۔',
    propAcceptBtn: 'تجویز قبول کریں', propAcceptDone: 'تجویز قبول کر لی گئی', propAcceptPrint: 'پرنٹ / PDF',
    accMsg: 'تجویز قبول کر لی گئی: {title} ({number})\nکلائنٹ: {name}\nتاریخ: {date}',
    reviews: 'کلائنٹ جائزے', reviewAsk: 'جائزہ مانگیں', reviewRecord: 'جائزہ محفوظ کریں',
    reviewAskNote: 'ڈیلیوری کے بعد بھیجنے کا تیار پیغام۔ اس میں ترمیم کریں، پھر کاپی کریں یا واٹس ایپ سے بھیجیں۔',
    noReviews: 'ابھی کوئی جائزہ نہیں۔ اگلی ڈیلیوری کے بعد مانگیں۔', avgRating: 'اوسط',
    reviewStars: 'ستارے', reviewComment: 'ان کے الفاظ', reviewSaved: 'جائزہ محفوظ ہو گیا',
    reviewToTesti: 'پورٹ فولیو تعریف میں شامل کریں', msg_review: 'جائزے کی درخواست',
    commLog: 'رابطے کا ریکارڈ', logAdd: 'اندراج شامل کریں', logType: 'قسم',
    log_call: 'کال', log_email: 'ای میل', log_meeting: 'ملاقات', log_note: 'نوٹ',
    logText: 'کیا ہوا', logLink: 'لنک (اختیاری)', logEmpty: 'ابھی کوئی اندراج نہیں۔ کالیں، ای میلز اور ملاقاتیں یہاں لکھیں۔'
  });
  I.add('pt', {
    briefs: 'Recepção de clientes', newBrief: 'Novo formulário', briefCreated: 'Formulário criado',
    briefNone: 'Ainda não há formulários. Crie um e envie o link ao novo cliente.',
    briefLink: 'Link do formulário', briefFields: 'Campos', briefBad: 'Este link é inválido ou está danificado.',
    briefLinkNote: 'Um formulário autossuficiente - o link carrega as perguntas, sem servidor. O cliente preenche e devolve as respostas por WhatsApp ou e-mail.',
    briefFill: 'Preencha este formulário rápido e devolva - leva um minuto.', briefSend: 'Preparar respostas',
    briefThanks: 'Suas respostas estão prontas', briefVia: 'Envie com um toque:', briefCopy: 'Copiar',
    bf_name: 'Seu nome', bf_contact: 'Telefone ou e-mail', bf_type: 'Tipo de projeto', bf_budget: 'Orçamento',
    bf_deadline: 'Prazo', bf_desc: 'Descreva o que precisa', bf_links: 'Links ou referências', bf_referral: 'Como soube de mim?',
    propAcceptTitle: 'Aceitar esta proposta', propAcceptName: 'Seu nome', propAcceptSign: 'Sua assinatura',
    propAcceptNote: 'Escreva seu nome e assine, depois devolva a aceitação - tudo fica nesta página, nada é enviado.',
    propAcceptBtn: 'Aceitar a proposta', propAcceptDone: 'Proposta aceita', propAcceptPrint: 'Imprimir / PDF',
    accMsg: 'Proposta aceita: {title} ({number})\nCliente: {name}\nData: {date}',
    reviews: 'Avaliações de clientes', reviewAsk: 'Pedir avaliação', reviewRecord: 'Registrar avaliação',
    reviewAskNote: 'Uma mensagem pronta para enviar após a entrega. Edite, copie ou envie pelo WhatsApp.',
    noReviews: 'Ainda sem avaliações. Peça uma após a próxima entrega.', avgRating: 'Média',
    reviewStars: 'Estrelas', reviewComment: 'Palavras do cliente', reviewSaved: 'Avaliação salva',
    reviewToTesti: 'Adicionar como depoimento no portfólio', msg_review: 'Pedido de avaliação',
    commLog: 'Registro de contatos', logAdd: 'Adicionar', logType: 'Tipo',
    log_call: 'Ligação', log_email: 'E-mail', log_meeting: 'Reunião', log_note: 'Nota',
    logText: 'O que aconteceu', logLink: 'Link (opcional)', logEmpty: 'Sem registros. Anote ligações, e-mails e reuniões aqui.'
  });
  I.add('it', {
    briefs: 'Accoglienza clienti', newBrief: 'Nuovo modulo', briefCreated: 'Modulo creato',
    briefNone: 'Ancora nessun modulo. Creane uno e invia il link al nuovo cliente.',
    briefLink: 'Link del modulo', briefFields: 'Campi', briefBad: 'Questo link non è valido o è danneggiato.',
    briefLinkNote: 'Un modulo autonomo - il link contiene le domande, nessun server. Il cliente lo compila e ti rimanda le risposte su WhatsApp o e-mail.',
    briefFill: 'Compila questo modulo veloce e rispediscilo - ci vuole un minuto.', briefSend: 'Prepara risposte',
    briefThanks: 'Le tue risposte sono pronte', briefVia: 'Inviale con un tocco:', briefCopy: 'Copia',
    bf_name: 'Il tuo nome', bf_contact: 'Telefono o e-mail', bf_type: 'Tipo di progetto', bf_budget: 'Budget',
    bf_deadline: 'Scadenza', bf_desc: 'Descrivi cosa ti serve', bf_links: 'Link o riferimenti', bf_referral: 'Come mi hai conosciuto?',
    propAcceptTitle: 'Accetta questa proposta', propAcceptName: 'Il tuo nome', propAcceptSign: 'La tua firma',
    propAcceptNote: 'Scrivi il tuo nome e firma, poi rimanda l’accettazione - tutto resta su questa pagina, niente viene caricato.',
    propAcceptBtn: 'Accetta la proposta', propAcceptDone: 'Proposta accettata', propAcceptPrint: 'Stampa / PDF',
    accMsg: 'Proposta accettata: {title} ({number})\nCliente: {name}\nData: {date}',
    reviews: 'Recensioni dei clienti', reviewAsk: 'Chiedi una recensione', reviewRecord: 'Registra recensione',
    reviewAskNote: 'Un messaggio pronto da inviare dopo la consegna. Modificalo, poi copialo o invialo su WhatsApp.',
    noReviews: 'Ancora nessuna recensione. Chiedine una dopo la prossima consegna.', avgRating: 'Media',
    reviewStars: 'Stelle', reviewComment: 'Le sue parole', reviewSaved: 'Recensione salvata',
    reviewToTesti: 'Aggiungi come testimonianza nel portfolio', msg_review: 'Richiesta di recensione',
    commLog: 'Registro comunicazioni', logAdd: 'Aggiungi voce', logType: 'Tipo',
    log_call: 'Chiamata', log_email: 'E-mail', log_meeting: 'Riunione', log_note: 'Nota',
    logText: 'Cosa è successo', logLink: 'Link (opzionale)', logEmpty: 'Nessuna voce. Annota qui chiamate, e-mail e riunioni.'
  });
  I.add('ru', {
    briefs: 'Анкета клиента', newBrief: 'Новая анкета', briefCreated: 'Анкета создана',
    briefNone: 'Пока нет анкет. Создайте и отправьте ссылку новому клиенту.',
    briefLink: 'Ссылка на анкету', briefFields: 'Поля', briefBad: 'Ссылка недействительна или повреждена.',
    briefLinkNote: 'Автономная анкета - вопросы внутри ссылки, без сервера. Клиент заполняет её и отправляет ответы вам в WhatsApp или по почте.',
    briefFill: 'Заполните короткую анкету и отправьте обратно - это займёт минуту.', briefSend: 'Подготовить ответы',
    briefThanks: 'Ваши ответы готовы', briefVia: 'Отправьте одним нажатием:', briefCopy: 'Копировать',
    bf_name: 'Ваше имя', bf_contact: 'Телефон или e-mail', bf_type: 'Тип проекта', bf_budget: 'Бюджет',
    bf_deadline: 'Срок', bf_desc: 'Опишите, что нужно', bf_links: 'Ссылки или референсы', bf_referral: 'Откуда вы обо мне узнали?',
    propAcceptTitle: 'Принять это предложение', propAcceptName: 'Ваше имя', propAcceptSign: 'Ваша подпись',
    propAcceptNote: 'Впишите имя и подпишите, затем отправьте согласие обратно - всё остаётся на этой странице, ничего не загружается.',
    propAcceptBtn: 'Принять предложение', propAcceptDone: 'Предложение принято', propAcceptPrint: 'Печать / PDF',
    accMsg: 'Предложение принято: {title} ({number})\nКлиент: {name}\nДата: {date}',
    reviews: 'Отзывы клиентов', reviewAsk: 'Попросить отзыв', reviewRecord: 'Записать отзыв',
    reviewAskNote: 'Готовое сообщение после сдачи работы. Измените, затем скопируйте или отправьте в WhatsApp.',
    noReviews: 'Пока нет отзывов. Попросите после следующей сдачи.', avgRating: 'Средняя',
    reviewStars: 'Звёзды', reviewComment: 'Слова клиента', reviewSaved: 'Отзыв сохранён',
    reviewToTesti: 'Добавить как отзыв в портфолио', msg_review: 'Запрос отзыва',
    commLog: 'Журнал общения', logAdd: 'Добавить запись', logType: 'Тип',
    log_call: 'Звонок', log_email: 'Письмо', log_meeting: 'Встреча', log_note: 'Заметка',
    logText: 'Что произошло', logLink: 'Ссылка (необязательно)', logEmpty: 'Пока нет записей. Записывайте звонки, письма и встречи здесь.'
  });
  I.add('zh', {
    briefs: '客户接收表', newBrief: '新建表单', briefCreated: '表单已创建',
    briefNone: '还没有表单。创建一个并把链接发给新客户。',
    briefLink: '表单链接', briefFields: '字段', briefBad: '此链接无效或已损坏。',
    briefLinkNote: '一个自包含的表单页 - 问题就在链接里，无需服务器。客户填写后通过 WhatsApp 或邮件把答案发回给您。',
    briefFill: '填写这份快速表单并发回 - 只需一分钟。', briefSend: '生成回答',
    briefThanks: '您的回答已准备好', briefVia: '一键发送：', briefCopy: '复制',
    bf_name: '您的姓名', bf_contact: '电话或邮箱', bf_type: '项目类型', bf_budget: '预算',
    bf_deadline: '截止日期', bf_desc: '描述您的需求', bf_links: '链接或参考', bf_referral: '您怎么知道我的？',
    propAcceptTitle: '接受此提案', propAcceptName: '您的姓名', propAcceptSign: '您的签名',
    propAcceptNote: '填写姓名并签名，然后把接受结果发回 - 一切都留在此页面，不会上传任何内容。',
    propAcceptBtn: '接受提案', propAcceptDone: '提案已接受', propAcceptPrint: '打印 / PDF',
    accMsg: '提案已接受: {title} ({number})\n客户: {name}\n日期: {date}',
    reviews: '客户评价', reviewAsk: '请求评价', reviewRecord: '记录评价',
    reviewAskNote: '交付后可发送的现成消息。编辑后复制或通过 WhatsApp 发送。',
    noReviews: '暂无评价。下次交付后请求一条。', avgRating: '平均',
    reviewStars: '星级', reviewComment: '客户的原话', reviewSaved: '评价已保存',
    reviewToTesti: '添加为作品集推荐语', msg_review: '评价请求',
    commLog: '沟通记录', logAdd: '添加记录', logType: '类型',
    log_call: '电话', log_email: '邮件', log_meeting: '会议', log_note: '备注',
    logText: '发生了什么', logLink: '链接（可选）', logEmpty: '暂无记录。在此记录电话、邮件和会议。'
  });

  /* ---------- Review-request message in the library (8 library languages) ---------- */
  LIB.CANNED.review = {
    ar: 'مرحباً {name}، سعدت بالعمل معك على {project}. لو التجربة عجبتك، كلمة تقييم من سطرين تصنع فرقاً كبيراً عندي وتساعد عملاء جدد يثقون بعملي. شكراً لك. {business}',
    en: 'Hello {name}, it was a pleasure working with you on {project}. If you were happy with it, a two-line review means a lot to me and helps new clients trust my work. Thank you. {business}',
    fr: 'Bonjour {name}, ce fut un plaisir de travailler avec vous sur {project}. Si vous en êtes satisfait, un avis de deux lignes compte beaucoup pour moi et aide de nouveaux clients à faire confiance à mon travail. Merci. {business}',
    es: 'Hola {name}, fue un gusto trabajar contigo en {project}. Si quedaste contento, una reseña de dos líneas significa mucho para mí y ayuda a que nuevos clientes confíen en mi trabajo. Gracias. {business}',
    de: 'Hallo {name}, es war mir eine Freude, mit Ihnen an {project} zu arbeiten. Wenn Sie zufrieden waren, bedeutet mir eine kurze Bewertung sehr viel und hilft neuen Kunden, meiner Arbeit zu vertrauen. Danke. {business}',
    tr: 'Merhaba {name}, {project} üzerinde sizinle çalışmak bir zevkti. Memnun kaldıysanız, iki satırlık bir değerlendirme benim için çok değerli ve yeni müşterilerin işime güvenmesine yardımcı oluyor. Teşekkürler. {business}',
    hi: 'नमस्ते {name}, {project} पर आपके साथ काम करके बहुत अच्छा लगा। अगर आप संतुष्ट हैं, तो दो पंक्तियों की समीक्षा मेरे लिए बहुत मायने रखती है और नए ग्राहकों का भरोसा बनाने में मदद करती है। धन्यवाद। {business}',
    ur: 'ہیلو {name}، {project} پر آپ کے ساتھ کام کر کے خوشی ہوئی۔ اگر آپ مطمئن ہیں تو دو سطروں کا جائزہ میرے لیے بہت اہم ہے اور نئے کلائنٹس کے اعتماد میں مدد دیتا ہے۔ شکریہ۔ {business}'
  };
  if (LIB.cannedKinds.indexOf('review') < 0) LIB.cannedKinds.push('review');

  /* ---------- Shared helpers ---------- */
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(function () { U.toast(t('copied')); }, function () { U.toast(t('copied')); }); return; }
    var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {} ta.remove(); U.toast(t('copied'));
  }
  function waLink(phone, msg) { return 'https://wa.me/' + String(phone || '').replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(msg); }
  function wirePad(cv) {
    if (!cv) return;
    var ctx = cv.getContext('2d'), down = false;
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0B1220';
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    cv.addEventListener('pointerdown', function (e) { down = true; cv.setPointerCapture(e.pointerId); var p = pos(e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 0.1, p[1] + 0.1); ctx.stroke(); cv._ink = true; e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!down) return; var p = pos(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { down = false; }); });
  }
  function starsStr(n) { var s = ''; for (var i = 1; i <= 5; i++) s += i <= n ? '★' : '☆'; return s; }

  /* ---------- A. Proposal acceptance + client signature on the shared link ---------- */
  function injectAccept() {
    if (document.getElementById('v9-acc')) return;
    var data = C.portalDecode(location.hash.slice('#/pview/'.length));
    if (!data || data.kind !== 'proposal') return;
    var stage = document.querySelector('.print-stage'); if (!stage) return;
    var lang = DT.LOCALES[data.lang] ? data.lang : 'en', rtl = I.isRTL(lang);
    var card = document.createElement('div');
    card.className = 'paper v9-acc-card'; card.id = 'v9-acc';
    card.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    card.innerHTML = '<h3 class="v9-acc-h">' + esc(T('propAcceptTitle', lang)) + '</h3>' +
      '<p class="v9-muted">' + esc(T('propAcceptNote', lang)) + '</p>' +
      '<div class="fld"><span>' + esc(T('propAcceptName', lang)) + '</span><input id="v9-acc-name" type="text"></div>' +
      '<div class="fld"><span>' + esc(T('propAcceptSign', lang)) + '</span><canvas class="sig-pad" id="v9-acc-pad" width="640" height="240"></canvas></div>' +
      '<div class="row wrap no-print"><button type="button" class="btn primary" id="v9-acc-go">' + esc(T('propAcceptBtn', lang)) + '</button>' +
      '<button type="button" class="btn ghost" id="v9-acc-clear">' + esc(T('clear', lang)) + '</button></div>' +
      '<div id="v9-acc-done" hidden></div>';
    stage.appendChild(card);
    var pad = document.getElementById('v9-acc-pad'); wirePad(pad);
    document.getElementById('v9-acc-clear').onclick = function () { pad.getContext('2d').clearRect(0, 0, pad.width, pad.height); pad._ink = false; };
    document.getElementById('v9-acc-go').onclick = function () {
      var name = document.getElementById('v9-acc-name').value.trim();
      if (!name) { document.getElementById('v9-acc-name').focus(); return; }
      if (!pad._ink) { pad.style.outline = '2px solid #C9A24B'; setTimeout(function () { pad.style.outline = ''; }, 900); return; }
      var msg = T('accMsg', lang).replace('{title}', data.title || '').replace('{number}', data.number || '').replace('{name}', name).replace('{date}', today());
      var sig = pad.toDataURL('image/png');
      var done = document.getElementById('v9-acc-done');
      done.hidden = false;
      done.innerHTML = '<div class="v9-acc-ok"><b>' + esc(T('propAcceptDone', lang)) + '</b>' +
        '<div class="v9-acc-rec"><img src="' + sig + '" alt=""><div><b>' + esc(name) + '</b><br><small>' + esc(today()) + '</small></div></div>' +
        '<div class="row wrap no-print">' +
        (data.phone ? '<a class="btn primary" target="_blank" rel="noopener" href="' + waLink(data.phone, msg) + '">WhatsApp</a>' : '') +
        (data.email ? '<a class="btn ghost" href="mailto:' + encodeURIComponent(data.email) + '?subject=' + encodeURIComponent((data.title || '') + ' ' + (data.number || '')) + '&body=' + encodeURIComponent(msg) + '">' + esc(T('email', lang)) + '</a>' : '') +
        '<button type="button" class="btn ghost" id="v9-acc-copy">' + esc(T('briefCopy', lang)) + '</button>' +
        '<button type="button" class="btn ghost" onclick="window.print()">' + esc(T('propAcceptPrint', lang)) + '</button></div></div>';
      document.getElementById('v9-acc-copy').onclick = function () { copyText(msg); };
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
  }

  /* ---------- B. Client intake briefs via self-contained links ---------- */
  var BFIELDS = ['name', 'contact', 'type', 'budget', 'deadline', 'desc', 'links', 'referral'];
  function briefUrl(b) {
    var set = st().settings;
    var payload = { v: 1, app: 'Nilo Freelance', kind: 'brief', title: b.title, fields: b.fields, lang: b.lang,
      business: set.businessName || '', email: set.email || '', phone: set.phone || '', gen: today() };
    return location.origin + location.pathname + '#/brief/' + C.portalEncode(payload);
  }
  views.briefs = function () {
    var s = st();
    var h = '<div class="page-h"><h1>' + t('briefs') + '</h1><button class="btn primary" data-act="v9-brief-new">' + U.icon('plus') + t('newBrief') + '</button></div>';
    h += '<p class="muted">' + t('briefLinkNote') + '</p>';
    if (!s.briefs.length) h += U.emptyBox(t('briefNone'));
    else h += '<div class="cards">' + s.briefs.slice().sort(function (a, b) { return a.created < b.created ? 1 : -1; }).map(function (b) {
      var lng = DT.LANGS.filter(function (l) { return l[0] === b.lang; })[0];
      return '<div class="card"><div class="card-h"><h3>' + esc(b.title) + '</h3><span class="chip">' + esc(lng ? lng[1] : b.lang) + '</span></div>' +
        '<p class="muted">' + esc(t('briefFields')) + ': ' + b.fields.map(function (f) { return t('bf_' + f); }).join(' · ') + '</p>' +
        '<div class="row wrap"><button class="btn ghost sm" data-act="v9-brief-link" data-id="' + b.id + '">' + t('briefLink') + '</button>' +
        '<button class="btn danger sm" data-act="v9-brief-del" data-id="' + b.id + '">' + t('delete') + '</button></div></div>';
    }).join('') + '</div>';
    return U.shell('briefs', h);
  };
  acts['v9-brief-new'] = function () {
    U.modal(t('newBrief'),
      U.f(t('title'), U.inp('title', '')) +
      U.f(t('docLanguage'), '<select name="lang">' + U.langOpts(st().settings.docLang) + '</select>') +
      '<div class="fld"><span>' + t('briefFields') + '</span><div class="row wrap">' +
      BFIELDS.map(function (f) { return '<label class="chip-check"><input type="checkbox" name="f_' + f + '"' + (f !== 'referral' ? ' checked' : '') + '> ' + t('bf_' + f) + '</label>'; }).join('') + '</div></div>',
      function (d) {
        if (!String(d.title).trim()) return t('titleRequired');
        var fields = BFIELDS.filter(function (f) { return d['f_' + f]; });
        if (fields.indexOf('name') < 0) fields.unshift('name');
        S.upsert('briefs', { id: '', title: String(d.title).trim(), lang: d.lang, fields: fields, created: today() });
        U.render(); U.toast(t('briefCreated'));
      });
  };
  acts['v9-brief-del'] = function (el) { if (confirm(t('confirmDelete'))) { S.remove('briefs', el.dataset.id); U.render(); } };
  acts['v9-brief-link'] = function (el) {
    var b = S.find('briefs', el.dataset.id); if (!b) return;
    var link = briefUrl(b);
    U.modal(t('briefLink'), '<p class="muted">' + t('briefLinkNote') + '</p><div class="row wrap"><input readonly value="' + esc(link) + '" onclick="this.select()" style="flex:1;min-width:0"><button type="button" class="btn ghost" data-act="v4-copy-portal" data-link="' + esc(link) + '">' + t('copyLink') + '</button></div>', function () {}, { submitLabel: t('close'), noFocus: true });
  };

  function renderBriefStandalone() {
    var data = C.portalDecode(location.hash.slice('#/brief/'.length));
    document.body.classList.add('is-print');
    var root = document.getElementById('app');
    if (!data || data.kind !== 'brief') {
      root.innerHTML = '<div class="print-stage"><div class="paper" style="margin:40px auto;padding:30px"><p>' + esc(t('briefBad')) + '</p></div></div>';
      return;
    }
    var lang = DT.LOCALES[data.lang] ? data.lang : 'en', rtl = I.isRTL(lang);
    var fld = function (f) {
      var lab = esc(T('bf_' + f, lang));
      if (f === 'desc') return '<div class="fld"><span>' + lab + '</span><textarea name="' + f + '" rows="4"></textarea></div>';
      if (f === 'deadline') return '<div class="fld"><span>' + lab + '</span><input name="' + f + '" type="date"></div>';
      return '<div class="fld"><span>' + lab + '</span><input name="' + f + '" type="text"></div>';
    };
    root.innerHTML = '<div class="print-stage"><div class="paper v9-brief" dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + lang + '">' +
      '<div class="p-head"><div class="p-id"><div class="p-from"><b>' + esc(data.business || '') + '</b></div></div>' +
      '<div class="p-title"><h1 class="small-h">' + esc(data.title || T('briefs', lang)) + '</h1></div></div>' +
      '<p class="v9-muted">' + esc(T('briefFill', lang)) + '</p>' +
      '<form id="v9-brief-form">' + (data.fields || []).map(fld).join('') +
      '<div class="row wrap no-print"><button class="btn primary" type="submit">' + esc(T('briefSend', lang)) + '</button></div></form>' +
      '<div id="v9-brief-done" hidden></div>' +
      '<div class="p-foot">' + esc(T('portalMade', lang)) + ' Nilo Freelance · Nilowave</div></div></div>';
    document.title = 'Nilo Freelance - ' + (data.title || 'Brief');
    document.getElementById('v9-brief-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var els = e.target.elements;
      var name = (els.name && els.name.value || '').trim();
      if ((data.fields || []).indexOf('name') >= 0 && !name) { els.name.focus(); return; }
      var lines = [];
      (data.fields || []).forEach(function (f) { var v = (els[f] && els[f].value || '').trim(); if (v) lines.push(T('bf_' + f, lang) + ': ' + v); });
      var msg = (data.title || T('briefs', lang)) + '\n' + lines.join('\n') + '\n- ' + (data.business || '');
      var done = document.getElementById('v9-brief-done');
      done.hidden = false;
      done.innerHTML = '<div class="v9-acc-ok"><b>' + esc(T('briefThanks', lang)) + '</b><p class="v9-muted">' + esc(T('briefVia', lang)) + '</p>' +
        '<div class="row wrap no-print">' +
        (data.phone ? '<a class="btn primary" target="_blank" rel="noopener" href="' + waLink(data.phone, msg) + '">WhatsApp</a>' : '') +
        (data.email ? '<a class="btn ghost" href="mailto:' + encodeURIComponent(data.email) + '?subject=' + encodeURIComponent(data.title || '') + '&body=' + encodeURIComponent(msg) + '">' + esc(T('email', lang)) + '</a>' : '') +
        '<button type="button" class="btn ghost" id="v9-brief-copy">' + esc(T('briefCopy', lang)) + '</button></div></div>';
      document.getElementById('v9-brief-copy').onclick = function () { copyText(msg); };
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* ---------- C. Post-delivery reviews on the client page ---------- */
  function reviewCard(id) {
    var c = S.find('clients', id); if (!c) return '';
    var revs = c.reviews || [];
    var h = '<div class="card"><div class="card-h"><h3>' + t('reviews') + '</h3><div class="row">' +
      '<button class="btn ghost sm" data-act="v9-rev-ask" data-id="' + id + '">' + t('reviewAsk') + '</button>' +
      '<button class="btn ghost sm" data-act="v9-rev-add" data-id="' + id + '">' + t('reviewRecord') + '</button></div></div>';
    if (!revs.length) h += '<p class="muted">' + t('noReviews') + '</p>';
    else {
      var avg = revs.reduce(function (a, r) { return a + (Number(r.stars) || 0); }, 0) / revs.length;
      h += '<div class="kv"><span>' + t('avgRating') + '</span><b class="v9-stars">' + starsStr(Math.round(avg)) + '</b> <b>' + (Math.round(avg * 10) / 10) + '/5</b></div>';
      h += '<ul class="list">' + revs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).map(function (r) {
        return '<li><span class="grow"><b class="v9-stars">' + starsStr(Number(r.stars) || 0) + '</b> ' + esc(r.comment || '') + '<br><small class="muted">' + esc(r.date || '') + (r.project ? ' · ' + esc(r.project) : '') + '</small></span>' +
          '<button class="btn sm ghost" data-act="v9-rev-del" data-id="' + id + '" data-v="' + r.id + '">' + t('delete') + '</button></li>';
      }).join('') + '</ul>';
    }
    return h + '</div>';
  }
  acts['v9-rev-add'] = function (el) {
    var c = S.find('clients', el.dataset.id); if (!c) return;
    var s = st();
    var projs = s.projects.filter(function (p) { return p.clientId === c.id; });
    U.modal(t('reviewRecord'),
      U.f(t('reviewStars'), U.sel('stars', [[5, '★★★★★'], [4, '★★★★'], [3, '★★★'], [2, '★★'], [1, '★']], '5')) +
      U.f(t('reviewComment'), '<textarea name="comment" rows="3"></textarea>') +
      (projs.length ? U.f(t('project'), U.sel('project', [['', '—']].concat(projs.map(function (p) { return [p.name, p.name]; })), '')) : '') +
      '<label class="chip-check"><input type="checkbox" name="toTesti"> ' + t('reviewToTesti') + '</label>',
      function (d) {
        c.reviews = c.reviews || [];
        c.reviews.push({ id: C.uid(), stars: Number(d.stars) || 5, comment: String(d.comment || '').trim(), project: d.project || '', date: today() });
        if (d.toTesti && String(d.comment || '').trim()) { s.testimonials.push({ id: '', name: c.name, role: c.company || '', text: String(d.comment).trim(), rating: Number(d.stars) || 5 }); S.upsert('testimonials', s.testimonials[s.testimonials.length - 1]); }
        S.upsert('clients', c); U.render(); U.toast(t('reviewSaved'));
      });
  };
  acts['v9-rev-del'] = function (el) { var c = S.find('clients', el.dataset.id); if (!c || !c.reviews) return; c.reviews = c.reviews.filter(function (x) { return x.id !== el.dataset.v; }); S.upsert('clients', c); U.render(); };
  acts['v9-rev-ask'] = function (el) {
    var c = S.find('clients', el.dataset.id); if (!c) return;
    var set = st().settings, lang = set.docLang;
    var msg = (LIB.canned('review', lang) || '').replace('{name}', c.name || '').replace('{project}', '[' + t('project') + ']').replace('{business}', set.businessName || '');
    U.modal(t('reviewAsk'), '<p class="muted">' + t('reviewAskNote') + '</p><textarea name="msg" rows="7" dir="auto">' + esc(msg) + '</textarea>' +
      '<div class="row wrap"><button type="button" class="btn ghost" data-act="v9-rev-copy">' + t('copy') + '</button><button type="button" class="btn ghost" data-act="v9-rev-wa" data-id="' + c.id + '">WhatsApp</button></div>',
      function () {}, { submitLabel: t('close'), noFocus: true });
  };
  acts['v9-rev-copy'] = function () { var m = document.querySelector('.sheet [name=msg]'); if (m) copyText(m.value); };
  acts['v9-rev-wa'] = function (el) {
    var c = S.find('clients', el.dataset.id), m = document.querySelector('.sheet [name=msg]');
    window.open(waLink((c && c.phone) || '', m ? m.value : ''), '_blank', 'noopener');
  };

  /* ---------- D. Per-client communication log ---------- */
  var LOGTYPES = ['call', 'email', 'meeting', 'note'];
  function logCard(id) {
    var c = S.find('clients', id); if (!c) return '';
    var log = c.log || [];
    var h = '<div class="card"><div class="card-h"><h3>' + t('commLog') + '</h3><button class="btn ghost sm" data-act="v9-log-add" data-id="' + id + '">' + U.icon('plus') + t('logAdd') + '</button></div>';
    if (!log.length) h += '<p class="muted">' + t('logEmpty') + '</p>';
    else h += '<ul class="list">' + log.slice().sort(function (a, b) { return String(a.date) < String(b.date) ? 1 : -1; }).map(function (e) {
      return '<li><span class="chip">' + t('log_' + (LOGTYPES.indexOf(e.type) >= 0 ? e.type : 'note')) + '</span><span class="grow">' + esc(e.text || '') +
        (e.link ? '<br><a href="' + esc(e.link) + '" target="_blank" rel="noopener"><small>' + esc(e.link) + '</small></a>' : '') +
        '<br><small class="muted">' + esc(e.date || '') + '</small></span>' +
        '<button class="btn sm ghost" data-act="v9-log-del" data-id="' + id + '" data-v="' + e.id + '">' + t('delete') + '</button></li>';
    }).join('') + '</ul>';
    return h + '</div>';
  }
  acts['v9-log-add'] = function (el) {
    var c = S.find('clients', el.dataset.id); if (!c) return;
    U.modal(t('logAdd'),
      U.f(t('logType'), U.sel('type', LOGTYPES.map(function (x) { return [x, t('log_' + x)]; }), 'note')) +
      U.f(t('date'), U.inp('date', today(), 'date')) +
      U.f(t('logText'), '<textarea name="text" rows="3"></textarea>') +
      U.f(t('logLink'), U.inp('link', '')),
      function (d) {
        if (!String(d.text).trim()) return t('logText');
        c.log = c.log || [];
        c.log.push({ id: C.uid(), type: d.type, date: d.date || today(), text: String(d.text).trim(), link: String(d.link || '').trim() });
        S.upsert('clients', c); U.render(); U.toast(t('saved'));
      });
  };
  acts['v9-log-del'] = function (el) { var c = S.find('clients', el.dataset.id); if (!c || !c.log) return; c.log = c.log.filter(function (x) { return x.id !== el.dataset.v; }); S.upsert('clients', c); U.render(); };

  /* Client page: append reviews + log cards inside the main column. */
  var origClient9 = views.client;
  views.client = function () {
    var h = origClient9();
    var id = location.hash.split('/')[2] || '';
    if (!S.find('clients', id)) return h;
    return h.replace('</div></main>', reviewCard(id) + logCard(id) + '</div></main>');
  };

  /* ---------- Router: standalone brief page + acceptance card on the proposal link ---------- */
  var origRender9 = U.render;
  U.render = function () {
    if (location.hash.indexOf('#/brief/') === 0) { renderBriefStandalone(); return; }
    origRender9();
    if (location.hash.indexOf('#/pview/') === 0) injectAccept();
  };
  window.addEventListener('hashchange', function () {
    var h = location.hash;
    if (h.indexOf('#/brief/') === 0 || h.indexOf('#/pview/') === 0) U.render();
  });
  /* A brief/acceptance link opened as the first page load: the boot render bypasses the
     wrapped U.render (app.js calls its closure render), so re-render once the store is up. */
  var origStart9 = U.start;
  U.start = function () {
    origStart9();
    var iv9 = setInterval(function () {
      if (NiloStore.state && NiloStore.state.version) {
        clearInterval(iv9);
        var h = location.hash;
        if (h.indexOf('#/brief/') === 0 || h.indexOf('#/pview/') === 0) U.render();
      }
    }, 100);
    setTimeout(function () { clearInterval(iv9); }, 10000);
  };

  /* ---------- v9 styles ---------- */
  var css9 = '.v9-stars{color:var(--gold);letter-spacing:2px}' +
    '.v9-acc-card{margin:14px auto;min-height:0;width:210mm;max-width:100%}' +
    '.v9-acc-h{margin:0 0 6px;color:#14213d}' +
    '.v9-muted{color:#6b7488;font-size:10pt}' +
    '.v9-acc-card .fld span,.v9-brief .fld span{color:#5b5340}' +
    '.v9-acc-card input,.v9-brief input,.v9-brief textarea{background:#fff;color:#14213d;border:1px solid #d8d2c0;border-radius:8px;padding:10px 12px;width:100%}' +
    '.v9-acc-ok{margin-top:12px;border-top:1px solid #e6e1d3;padding-top:12px}' +
    '.v9-acc-rec{display:flex;gap:10px;align-items:center;margin:10px 0;border:1px solid #e6e1d3;border-radius:10px;padding:8px}' +
    '.v9-acc-rec img{max-height:56px;background:#fff;border-radius:6px}' +
    '.chip-check{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:6px 12px;cursor:pointer;font-size:13px}' +
    '@media print{.no-print{display:none!important}}';
  var st9 = document.createElement('style'); st9.textContent = css9; document.head.appendChild(st9);
})();
