/* Nilo Freelance v9.2.0 "Workflow": focus (pomodoro) timer, yearly income goal with pace
   forecast, EG/SA/AE tax summary (planning estimates only), and project templates that
   create a project with starter tasks in one tap. */
(function () {
  'use strict';
  var U = NiloUI, C = NiloCore, S = NiloStore, I = NiloI18n, DT = NiloData;
  var views = U.views, acts = U.acts, t = U.t, esc = U.esc;
  function st() { return S.state; }

  I.add('en', {
    focus: 'Focus', focusNote: 'Work in 25-minute sprints with 5-minute breaks. Completed sprints today are counted on this device only.',
    focusWork: 'Focus', focusBreak: 'Break', focusSprint: 'Sprint', focusDoneToday: 'Sprints today', pause: 'Pause',
    goalYearly: 'Yearly income goal', forecast: 'Forecast at this pace', forecastNote: 'Month-to-date income extended to the whole month. A rough guide, not a promise.',
    yearProgress: 'Year goal progress', taxSummary: 'Tax summary', taxSumNote: 'Planning figures for a freelancer. Not tax advice - rules change and your situation matters.',
    yrIncome: 'Income this year', yrDeductible: 'Deductible expenses', estSetAside: 'Suggested set-aside',
    taxRefEG: 'Egypt: income tax is progressive; VAT 14% can apply once you register. Set aside a monthly percentage.',
    taxRefSA: 'Saudi Arabia: no personal income tax for residents; VAT 15% registration is required above SAR 375,000 yearly revenue.',
    taxRefAE: 'UAE: no personal income tax; corporate tax 9% above AED 375,000 profit and VAT 5% registration above AED 375,000 revenue.',
    tmplBtn: 'From template', tmplCreated: 'Project created from template', tmplPick: 'Pick a template',
    tmpl_web: 'Website project', tmpl_web_t1: 'Discovery call and brief', tmpl_web_t2: 'Design and build', tmpl_web_t3: 'Review, launch and handover',
    tmpl_brand: 'Brand identity', tmpl_brand_t1: 'Research and moodboard', tmpl_brand_t2: 'Logo and identity design', tmpl_brand_t3: 'Guidelines and final files',
    tmpl_retainer: 'Monthly retainer', tmpl_retainer_t1: 'Agree scope and hours', tmpl_retainer_t2: 'First month deliverables', tmpl_retainer_t3: 'Month-end report and invoice'
  });
  I.add('ar', {
    focus: 'التركيز', focusNote: 'اعمل في جولات 25 دقيقة مع راحات 5 دقائق. الجولات المكتملة اليوم تُحسب على هذا الجهاز فقط.',
    focusWork: 'تركيز', focusBreak: 'راحة', focusSprint: 'جولة', focusDoneToday: 'جولات اليوم', pause: 'إيقاف مؤقت',
    goalYearly: 'هدف الدخل السنوي', forecast: 'التوقع بهذا الإيقاع', forecastNote: 'دخل الشهر حتى اليوم ممددًا على الشهر كله. مؤشر تقريبي وليس وعدًا.',
    yearProgress: 'تقدم هدف السنة', taxSummary: 'الملخص الضريبي', taxSumNote: 'أرقام استرشادية للمستقل. ليست نصيحة ضريبية - القواعد تتغير وظروفك مهمة.',
    yrIncome: 'دخل هذا العام', yrDeductible: 'المصروفات القابلة للخصم', estSetAside: 'المقترح تخصيصه',
    taxRefEG: 'مصر: ضريبة الدخل تصاعدية، وضريبة القيمة المضافة 14% قد تسري عند التسجيل. خصص نسبة شهرية.',
    taxRefSA: 'السعودية: لا ضريبة دخل شخصية للمقيمين، والتسجيل في ضريبة القيمة المضافة 15% إلزامي فوق 375,000 ريال إيرادًا سنويًا.',
    taxRefAE: 'الإمارات: لا ضريبة دخل شخصية، وضريبة الشركات 9% فوق 375,000 درهم ربحًا وضريبة القيمة المضافة 5% فوق 375,000 درهم إيرادًا.',
    tmplBtn: 'من قالب', tmplCreated: 'أُنشئ المشروع من القالب', tmplPick: 'اختر قالبًا',
    tmpl_web: 'مشروع موقع إلكتروني', tmpl_web_t1: 'مكالمة اكتشاف وبريف', tmpl_web_t2: 'التصميم والتنفيذ', tmpl_web_t3: 'المراجعة والإطلاق والتسليم',
    tmpl_brand: 'هوية بصرية', tmpl_brand_t1: 'البحث ولوحة الإلهام', tmpl_brand_t2: 'تصميم الشعار والهوية', tmpl_brand_t3: 'الإرشادات والملفات النهائية',
    tmpl_retainer: 'عقد شهري', tmpl_retainer_t1: 'الاتفاق على النطاق والساعات', tmpl_retainer_t2: 'تسليمات الشهر الأول', tmpl_retainer_t3: 'تقرير نهاية الشهر والفاتورة'
  });
  I.add('fr', {
    focus: 'Focus', focusNote: 'Travaillez en sprints de 25 minutes avec des pauses de 5 minutes. Les sprints du jour sont comptés sur cet appareil.',
    focusWork: 'Focus', focusBreak: 'Pause', focusSprint: 'Sprint', focusDoneToday: 'Sprints aujourd\'hui', pause: 'Pause',
    goalYearly: 'Objectif de revenu annuel', forecast: 'Projection à ce rythme', forecastNote: 'Revenu du mois prolongé sur le mois entier. Indication approximative.',
    yearProgress: 'Progression annuelle', taxSummary: 'Résumé fiscal', taxSumNote: 'Chiffres de planification pour indépendant. Pas un conseil fiscal.',
    yrIncome: 'Revenus cette année', yrDeductible: 'Dépenses déductibles', estSetAside: 'À mettre de côté',
    taxRefEG: 'Égypte : impôt progressif ; TVA 14% possible après enregistrement. Mettez un pourcentage de côté chaque mois.',
    taxRefSA: 'Arabie saoudite : pas d\'impôt sur le revenu ; enregistrement TVA 15% obligatoire au-delà de 375 000 SAR de revenus annuels.',
    taxRefAE: 'EAU : pas d\'impôt personnel ; impôt sociétés 9% au-delà de 375 000 AED de bénéfice, TVA 5% au-delà de 375 000 AED de revenus.',
    tmplBtn: 'Depuis un modèle', tmplCreated: 'Projet créé depuis le modèle', tmplPick: 'Choisir un modèle',
    tmpl_web: 'Projet site web', tmpl_web_t1: 'Appel découverte et brief', tmpl_web_t2: 'Design et développement', tmpl_web_t3: 'Revue, lancement et livraison',
    tmpl_brand: 'Identité de marque', tmpl_brand_t1: 'Recherche et moodboard', tmpl_brand_t2: 'Logo et identité', tmpl_brand_t3: 'Charte et fichiers finaux',
    tmpl_retainer: 'Forfait mensuel', tmpl_retainer_t1: 'Cadrer périmètre et heures', tmpl_retainer_t2: 'Livrables du premier mois', tmpl_retainer_t3: 'Rapport de fin de mois et facture'
  });
  I.add('es', {
    focus: 'Enfoque', focusNote: 'Trabaja en sprints de 25 minutos con pausas de 5. Los sprints de hoy se cuentan solo en este dispositivo.',
    focusWork: 'Enfoque', focusBreak: 'Descanso', focusSprint: 'Sprint', focusDoneToday: 'Sprints de hoy', pause: 'Pausa',
    goalYearly: 'Meta de ingresos anual', forecast: 'Proyección a este ritmo', forecastNote: 'Ingresos del mes extendidos al mes completo. Guía aproximada.',
    yearProgress: 'Progreso anual', taxSummary: 'Resumen fiscal', taxSumNote: 'Cifras de planificación para autónomos. No es asesoría fiscal.',
    yrIncome: 'Ingresos de este año', yrDeductible: 'Gastos deducibles', estSetAside: 'Reserva sugerida',
    taxRefEG: 'Egipto: impuesto progresivo; IVA 14% posible tras registrarte. Reserva un porcentaje mensual.',
    taxRefSA: 'Arabia Saudita: sin impuesto personal; registro de IVA 15% obligatorio sobre 375.000 SAR de ingresos anuales.',
    taxRefAE: 'EAU: sin impuesto personal; impuesto corporativo 9% sobre 375.000 AED de beneficio e IVA 5% sobre 375.000 AED de ingresos.',
    tmplBtn: 'Desde plantilla', tmplCreated: 'Proyecto creado desde plantilla', tmplPick: 'Elige una plantilla',
    tmpl_web: 'Proyecto web', tmpl_web_t1: 'Llamada inicial y brief', tmpl_web_t2: 'Diseño y desarrollo', tmpl_web_t3: 'Revisión, lanzamiento y entrega',
    tmpl_brand: 'Identidad de marca', tmpl_brand_t1: 'Investigación y moodboard', tmpl_brand_t2: 'Diseño de logo e identidad', tmpl_brand_t3: 'Guías y archivos finales',
    tmpl_retainer: 'Retén mensual', tmpl_retainer_t1: 'Acordar alcance y horas', tmpl_retainer_t2: 'Entregables del primer mes', tmpl_retainer_t3: 'Informe de fin de mes y factura'
  });
  I.add('de', {
    focus: 'Fokus', focusNote: 'Arbeite in 25-Minuten-Sprints mit 5-Minuten-Pausen. Die heutigen Sprints zählen nur auf diesem Gerät.',
    focusWork: 'Fokus', focusBreak: 'Pause', focusSprint: 'Sprint', focusDoneToday: 'Sprints heute', pause: 'Pause',
    goalYearly: 'Jahresziel Einkommen', forecast: 'Prognose bei diesem Tempo', forecastNote: 'Monatseinkommen bisher, hochgerechnet auf den ganzen Monat. Grober Anhaltspunkt.',
    yearProgress: 'Jahresfortschritt', taxSummary: 'Steuerübersicht', taxSumNote: 'Planungszahlen für Freelancer. Keine Steuerberatung.',
    yrIncome: 'Einkommen dieses Jahr', yrDeductible: 'Absetzbare Ausgaben', estSetAside: 'Empfohlene Rücklage',
    taxRefEG: 'Ägypten: progressiver Einkommensteuersatz; 14% MwSt nach Registrierung möglich. Lege monatlich einen Prozentsatz zurück.',
    taxRefSA: 'Saudi-Arabien: keine Einkommensteuer; MwSt-Registrierung (15%) ab 375.000 SAR Jahresumsatz Pflicht.',
    taxRefAE: 'VAE: keine Einkommensteuer; 9% Körperschaftsteuer ab 375.000 AED Gewinn, 5% MwSt ab 375.000 AED Umsatz.',
    tmplBtn: 'Aus Vorlage', tmplCreated: 'Projekt aus Vorlage erstellt', tmplPick: 'Vorlage wählen',
    tmpl_web: 'Website-Projekt', tmpl_web_t1: 'Erstgespräch und Briefing', tmpl_web_t2: 'Design und Umsetzung', tmpl_web_t3: 'Review, Launch und Übergabe',
    tmpl_brand: 'Markenidentität', tmpl_brand_t1: 'Recherche und Moodboard', tmpl_brand_t2: 'Logo und Identity', tmpl_brand_t3: 'Guidelines und Finaldateien',
    tmpl_retainer: 'Monatlicher Retainer', tmpl_retainer_t1: 'Umfang und Stunden klären', tmpl_retainer_t2: 'Erste Monatslieferungen', tmpl_retainer_t3: 'Monatsbericht und Rechnung'
  });
  I.add('tr', {
    focus: 'Odak', focusNote: '25 dakikalık sprintler ve 5 dakikalık molalarla çalış. Bugünkü sprintler yalnızca bu cihazda sayılır.',
    focusWork: 'Odak', focusBreak: 'Mola', focusSprint: 'Sprint', focusDoneToday: 'Bugünkü sprintler', pause: 'Duraklat',
    goalYearly: 'Yıllık gelir hedefi', forecast: 'Bu tempoyla tahmin', forecastNote: 'Ay başından bugüne gelirin aya tamamlanması. Kabaca bir gösterge.',
    yearProgress: 'Yıl hedefi ilerlemesi', taxSummary: 'Vergi özeti', taxSumNote: 'Serbest çalışan için planlama rakamları. Vergi tavsiyesi değil.',
    yrIncome: 'Bu yılki gelir', yrDeductible: 'Düşülebilir giderler', estSetAside: 'Önerilen ayırma',
    taxRefEG: 'Mısır: gelir vergisi artan oranlı; kayıt sonrası %14 KDV uygulanabilir. Aylık bir yüzde ayır.',
    taxRefSA: 'Suudi Arabistan: kişisel gelir vergisi yok; yıllık 375.000 SAR üzeri ciroda %15 KDV kaydı zorunlu.',
    taxRefAE: 'BAE: kişisel gelir vergisi yok; 375.000 AED üzeri kârda %9 kurumlar vergisi, 375.000 AED üzeri ciroda %5 KDV kaydı.',
    tmplBtn: 'Şablondan', tmplCreated: 'Proje şablondan oluşturuldu', tmplPick: 'Şablon seç',
    tmpl_web: 'Web sitesi projesi', tmpl_web_t1: 'Tanıışma görüşmesi ve brief', tmpl_web_t2: 'Tasarım ve geliştirme', tmpl_web_t3: 'İnceleme, yayın ve teslim',
    tmpl_brand: 'Marka kimliği', tmpl_brand_t1: 'Araştırma ve moodboard', tmpl_brand_t2: 'Logo ve kimlik tasarımı', tmpl_brand_t3: 'Kılavuzlar ve final dosyalar',
    tmpl_retainer: 'Aylık anlaşma', tmpl_retainer_t1: 'Kapsam ve saatleri netleştir', tmpl_retainer_t2: 'İlk ay teslimatları', tmpl_retainer_t3: 'Ay sonu raporu ve fatura'
  });
  I.add('hi', {
    focus: 'फ़ोकस', focusNote: '25 मिनट के स्प्रिंट और 5 मिनट के ब्रेक में काम करें। आज के स्प्रिंट सिर्फ़ इसी डिवाइस पर गिने जाते हैं।',
    focusWork: 'फ़ोकस', focusBreak: 'ब्रेक', focusSprint: 'स्प्रिंट', focusDoneToday: 'आज के स्प्रिंट', pause: 'रोकें',
    goalYearly: 'वार्षिक आय लक्ष्य', forecast: 'इस रफ़्तार पर अनुमान', forecastNote: 'माह-दर-माह आय को पूरे महीने तक बढ़ाया गया। मोटा अनुमान।',
    yearProgress: 'वार्षिक लक्ष्य प्रगति', taxSummary: 'कर सारांश', taxSumNote: 'फ़्रीलांसर के लिए योजना के आंकड़े। कर सलाह नहीं।',
    yrIncome: 'इस वर्ष की आय', yrDeductible: 'कटौती योग्य खर्च', estSetAside: 'सुझाई गई बचत',
    taxRefEG: 'मिस्र: आयकर प्रगतिशील; पंजीकरण पर 14% VAT लागू हो सकता है। हर महीने एक प्रतिशत अलग रखें।',
    taxRefSA: 'सऊदी अरब: निवासियों पर व्यक्तिगत आयकर नहीं; 375,000 SAR वार्षिक आय पर 15% VAT पंजीकरण अनिवार्य।',
    taxRefAE: 'UAE: व्यक्तिगत आयकर नहीं; 375,000 AED लाभ पर 9% कॉर्पोरेट कर, 375,000 AED आय पर 5% VAT पंजीकरण।',
    tmplBtn: 'टेम्पलेट से', tmplCreated: 'टेम्पलेट से प्रोजेक्ट बनाया गया', tmplPick: 'टेम्पलेट चुनें',
    tmpl_web: 'वेबसाइट प्रोजेक्ट', tmpl_web_t1: 'डिस्कवरी कॉल और ब्रीफ़', tmpl_web_t2: 'डिज़ाइन और डेवलपमेंट', tmpl_web_t3: 'समीक्षा, लॉन्च और हैंडओवर',
    tmpl_brand: 'ब्रांड पहचान', tmpl_brand_t1: 'रिसर्च और मूडबोर्ड', tmpl_brand_t2: 'लोगो और पहचान डिज़ाइन', tmpl_brand_t3: 'दिशानिर्देश और अंतिम फ़ाइलें',
    tmpl_retainer: 'मासिक रिटेनर', tmpl_retainer_t1: 'दायरा और घंटे तय करें', tmpl_retainer_t2: 'पहले महीने के डिलीवरेबल', tmpl_retainer_t3: 'माहांत रिपोर्ट और चालान'
  });
  I.add('ur', {
    focus: 'توجہ', focusNote: '25 منٹ کے اسپرنٹس اور 5 منٹ کے وقفوں میں کام کریں۔ آج کے اسپرنٹس صرف اسی ڈیوائس پر گنے جاتے ہیں۔',
    focusWork: 'توجہ', focusBreak: 'وقفہ', focusSprint: 'اسپرنٹ', focusDoneToday: 'آج کے اسپرنٹس', pause: 'روکیں',
    goalYearly: 'سالانہ آمدنی کا ہدف', forecast: 'اسی رفتار سے تخمینہ', forecastNote: 'مہینے کی اب تک کی آمدنی پورے مہینے پر۔ اندازاً اشارہ۔',
    yearProgress: 'سالانہ ہدف کی پیش رفت', taxSummary: 'ٹیکس خلاصہ', taxSumNote: 'فری لانسر کے لیے منصوبہ بندی کے اعداد۔ ٹیکس مشورہ نہیں۔',
    yrIncome: 'اس سال کی آمدنی', yrDeductible: 'کٹوتی کے قابل اخراجات', estSetAside: 'تجویز کردہ الگ رقم',
    taxRefEG: 'مصر: انکم ٹیکس بڑھتا ہوا؛ رجسٹریشن پر 14% VAT لاگو ہو سکتا ہے۔ ماہانہ فیصد الگ رکھیں۔',
    taxRefSA: 'سعودی عرب: رہائشیوں پر ذاتی انکم ٹیکس نہیں؛ سالانہ 375,000 SAR آمدنی پر 15% VAT رجسٹریشن لازم۔',
    taxRefAE: 'UAE: ذاتی انکم ٹیکس نہیں؛ 375,000 AED منافع پر 9% کارپوریٹ ٹیکس، 375,000 AED آمدنی پر 5% VAT رجسٹریشن۔',
    tmplBtn: 'ٹیمپلیٹ سے', tmplCreated: 'ٹیمپلیٹ سے پروجیکٹ بن گیا', tmplPick: 'ٹیمپلیٹ منتخب کریں',
    tmpl_web: 'ویب سائٹ پروجیکٹ', tmpl_web_t1: 'ڈسکوری کال اور بریف', tmpl_web_t2: 'ڈیزائن اور تعمیر', tmpl_web_t3: 'جائزہ، لانچ اور حوالگی',
    tmpl_brand: 'برانڈ شناخت', tmpl_brand_t1: 'تحقیق اور موڈ بورڈ', tmpl_brand_t2: 'لوگو اور شناخت ڈیزائن', tmpl_brand_t3: 'ہدایات اور حتمی فائلیں',
    tmpl_retainer: 'ماہانہ ریٹینر', tmpl_retainer_t1: 'دائرہ اور گھنٹے طے کریں', tmpl_retainer_t2: 'پہلے مہینے کی ڈیلیوریاں', tmpl_retainer_t3: 'ماہانہ رپورٹ اور انوائس'
  });
  I.add('pt', {
    focus: 'Foco', focusNote: 'Trabalhe em sprints de 25 minutos com pausas de 5. Os sprints de hoje contam apenas neste dispositivo.',
    focusWork: 'Foco', focusBreak: 'Pausa', focusSprint: 'Sprint', focusDoneToday: 'Sprints hoje', pause: 'Pausar',
    goalYearly: 'Meta de renda anual', forecast: 'Projeção neste ritmo', forecastNote: 'Renda do mês até hoje estendida ao mês inteiro. Guia aproximado.',
    yearProgress: 'Progresso anual', taxSummary: 'Resumo fiscal', taxSumNote: 'Números de planejamento para freelancer. Não é conselho fiscal.',
    yrIncome: 'Renda deste ano', yrDeductible: 'Despesas dedutíveis', estSetAside: 'Reserva sugerida',
    taxRefEG: 'Egito: imposto progressivo; IVA 14% pode se aplicar após registro. Reserve uma porcentagem mensal.',
    taxRefSA: 'Arábia Saudita: sem imposto pessoal; registro de IVA 15% obrigatório acima de 375.000 SAR de receita anual.',
    taxRefAE: 'EAU: sem imposto pessoal; imposto corporativo 9% acima de 375.000 AED de lucro e IVA 5% acima de 375.000 AED de receita.',
    tmplBtn: 'De modelo', tmplCreated: 'Projeto criado do modelo', tmplPick: 'Escolha um modelo',
    tmpl_web: 'Projeto de site', tmpl_web_t1: 'Chamada inicial e brief', tmpl_web_t2: 'Design e construção', tmpl_web_t3: 'Revisão, lançamento e entrega',
    tmpl_brand: 'Identidade de marca', tmpl_brand_t1: 'Pesquisa e moodboard', tmpl_brand_t2: 'Design de logo e identidade', tmpl_brand_t3: 'Guias e arquivos finais',
    tmpl_retainer: 'Contrato mensal', tmpl_retainer_t1: 'Definir escopo e horas', tmpl_retainer_t2: 'Entregas do primeiro mês', tmpl_retainer_t3: 'Relatório mensal e fatura'
  });
  I.add('it', {
    focus: 'Focus', focusNote: 'Lavora in sprint da 25 minuti con pause da 5. Gli sprint di oggi contano solo su questo dispositivo.',
    focusWork: 'Focus', focusBreak: 'Pausa', focusSprint: 'Sprint', focusDoneToday: 'Sprint di oggi', pause: 'Pausa',
    goalYearly: 'Obiettivo di reddito annuale', forecast: 'Previsione a questo ritmo', forecastNote: 'Reddito del mese esteso al mese intero. Indicazione approssimativa.',
    yearProgress: 'Progresso annuale', taxSummary: 'Riepilogo fiscale', taxSumNote: 'Cifre di pianificazione per freelance. Non è consulenza fiscale.',
    yrIncome: 'Reddito di quest\'anno', yrDeductible: 'Spese deducibili', estSetAside: 'Accantonamento suggerito',
    taxRefEG: 'Egitto: imposta progressiva; IVA 14% possibile dopo registrazione. Accantona una percentuale mensile.',
    taxRefSA: 'Arabia Saudita: nessuna imposta personale; registrazione IVA 15% obbligatoria oltre 375.000 SAR di ricavi annui.',
    taxRefAE: 'EAU: nessuna imposta personale; imposta societaria 9% oltre 375.000 AED di utile, IVA 5% oltre 375.000 AED di ricavi.',
    tmplBtn: 'Da modello', tmplCreated: 'Progetto creato dal modello', tmplPick: 'Scegli un modello',
    tmpl_web: 'Progetto sito web', tmpl_web_t1: 'Chiamata iniziale e brief', tmpl_web_t2: 'Design e sviluppo', tmpl_web_t3: 'Revisione, lancio e consegna',
    tmpl_brand: 'Identità di marca', tmpl_brand_t1: 'Ricerca e moodboard', tmpl_brand_t2: 'Logo e identità', tmpl_brand_t3: 'Linee guida e file finali',
    tmpl_retainer: 'Contratto mensile', tmpl_retainer_t1: 'Definire ambito e ore', tmpl_retainer_t2: 'Consegne del primo mese', tmpl_retainer_t3: 'Report di fine mese e fattura'
  });
  I.add('ru', {
    focus: 'Фокус', focusNote: 'Работайте спринтами по 25 минут с перерывами по 5. Спринты за сегодня считаются только на этом устройстве.',
    focusWork: 'Фокус', focusBreak: 'Перерыв', focusSprint: 'Спринт', focusDoneToday: 'Спринтов сегодня', pause: 'Пауза',
    goalYearly: 'Годовая цель дохода', forecast: 'Прогноз при таком темпе', forecastNote: 'Доход за месяц, продлённый на весь месяц. Приблизительный ориентир.',
    yearProgress: 'Прогресс за год', taxSummary: 'Налоговая сводка', taxSumNote: 'Плановые цифры для фрилансера. Не налоговая консультация.',
    yrIncome: 'Доход за год', yrDeductible: 'Вычитаемые расходы', estSetAside: 'Рекомендуемый резерв',
    taxRefEG: 'Египет: прогрессивный налог; НДС 14% возможен после регистрации. Откладывайте процент ежемесячно.',
    taxRefSA: 'Саудовская Аравия: нет подоходного налога; регистрация НДС 15% обязательна свыше 375 000 SAR годовой выручки.',
    taxRefAE: 'ОАЭ: нет подоходного налога; корпоративный налог 9% свыше 375 000 AED прибыли, НДС 5% свыше 375 000 AED выручки.',
    tmplBtn: 'Из шаблона', tmplCreated: 'Проект создан из шаблона', tmplPick: 'Выберите шаблон',
    tmpl_web: 'Проект сайта', tmpl_web_t1: 'Созвон и бриф', tmpl_web_t2: 'Дизайн и разработка', tmpl_web_t3: 'Проверка, запуск и передача',
    tmpl_brand: 'Фирменный стиль', tmpl_brand_t1: 'Исследование и мудборд', tmpl_brand_t2: 'Логотип и стиль', tmpl_brand_t3: 'Гайдлайны и финальные файлы',
    tmpl_retainer: 'Месячный ретейнер', tmpl_retainer_t1: 'Согласовать объём и часы', tmpl_retainer_t2: 'Результаты первого месяца', tmpl_retainer_t3: 'Отчёт за месяц и счёт'
  });
  I.add('zh', {
    focus: '专注', focusNote: '以 25 分钟冲刺 + 5 分钟休息的节奏工作。今日冲刺次数仅保存在本设备。',
    focusWork: '专注', focusBreak: '休息', focusSprint: '冲刺', focusDoneToday: '今日冲刺', pause: '暂停',
    goalYearly: '年度收入目标', forecast: '按当前节奏预测', forecastNote: '将本月至今的收入推算到整月。粗略参考。',
    yearProgress: '年度目标进度', taxSummary: '税务摘要', taxSumNote: '自由职业者的规划数字。非税务建议。',
    yrIncome: '今年收入', yrDeductible: '可抵税支出', estSetAside: '建议预留',
    taxRefEG: '埃及：累进所得税；登记后可能适用 14% 增值税。每月预留一定比例。',
    taxRefSA: '沙特阿拉伯：无个人所得税；年收入超过 375,000 SAR 须登记 15% 增值税。',
    taxRefAE: '阿联酋：无个人所得税；利润超过 375,000 AED 征 9% 企业税，收入超过 375,000 AED 须登记 5% 增值税。',
    tmplBtn: '从模板创建', tmplCreated: '已从模板创建项目', tmplPick: '选择模板',
    tmpl_web: '网站项目', tmpl_web_t1: '需求沟通与简报', tmpl_web_t2: '设计与开发', tmpl_web_t3: '验收、上线与交付',
    tmpl_brand: '品牌识别', tmpl_brand_t1: '调研与情绪板', tmpl_brand_t2: '标志与识别设计', tmpl_brand_t3: '规范与最终文件',
    tmpl_retainer: '月度顾问', tmpl_retainer_t1: '确定范围与工时', tmpl_retainer_t2: '首月交付物', tmpl_retainer_t3: '月末报告与发票'
  });

  /* ---------- focus (pomodoro) timer ---------- */
  var WORK = 25 * 60, BRK = 5 * 60;
  var pom = { mode: 'work', left: WORK, running: false, tick: null };
  function pomoToday() { var p = st().pomos || {}; return Number(p[C.todayISO()]) || 0; }
  function pomoBump() { var s = st(); if (!s.pomos) s.pomos = {}; s.pomos[C.todayISO()] = pomoToday() + 1; S.save(); }
  function fmtPom(sec) { var m = Math.floor(sec / 60), x = sec % 60; return String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0'); }
  function pomoPaint() {
    var el = document.getElementById('pomo-time'); if (!el) return;
    el.textContent = fmtPom(pom.left);
    var ml = document.getElementById('pomo-mode'); if (ml) ml.textContent = t(pom.mode === 'work' ? 'focusWork' : 'focusBreak');
    var cl = document.getElementById('pomo-count'); if (cl) cl.textContent = U.nd(pomoToday());
    var bb = document.getElementById('pomo-btn'); if (bb) bb.textContent = pom.running ? t('pause') : t('start');
  }
  function pomoDone() {
    if (pom.mode === 'work') { pomoBump(); pom.mode = 'break'; pom.left = BRK; }
    else { pom.mode = 'work'; pom.left = WORK; }
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification('Nilo', { body: t(pom.mode === 'work' ? 'focusWork' : 'focusBreak') }); } catch (e) {}
  }
  function pomoTick() {
    if (!pom.running) return;
    pom.left--;
    if (pom.left <= 0) pomoDone();
    pomoPaint();
  }
  setInterval(pomoTick, 1000);
  views.focus = function () {
    var h = '<div class="page-h"><h1>' + t('focus') + '</h1></div>' +
      '<p class="muted">' + t('focusNote') + '</p>' +
      '<div class="card" style="text-align:center;padding:28px 16px">' +
      '<span class="chip" id="pomo-mode">' + esc(t('focusWork')) + '</span>' +
      '<div id="pomo-time" style="font-size:64px;font-weight:700;letter-spacing:2px;margin:14px 0">' + fmtPom(pom.left) + '</div>' +
      '<div class="row" style="justify-content:center;gap:10px">' +
      '<button class="btn primary" id="pomo-btn" data-act="v11-pomo-toggle">' + esc(pom.running ? t('pause') : t('start')) + '</button>' +
      '<button class="btn ghost" data-act="v11-pomo-reset">' + esc(t('reset')) + '</button></div>' +
      '<div class="kv" style="margin-top:16px"><span>' + esc(t('focusDoneToday')) + '</span><b id="pomo-count">' + U.nd(pomoToday()) + '</b></div></div>';
    return U.shell('focus', h);
  };
  acts['v11-pomo-toggle'] = function () { pom.running = !pom.running; pomoPaint(); };
  acts['v11-pomo-reset'] = function () { pom.running = false; pom.mode = 'work'; pom.left = WORK; pomoPaint(); };

  /* ---------- project templates ---------- */
  var TMPLS = ['web', 'brand', 'retainer'];
  var prevProjects11 = views.projects;
  views.projects = function () {
    var h = prevProjects11();
    return h.replace('<button class="btn primary" data-act="new-project">',
      '<button class="btn ghost" data-act="v11-tmpl">' + esc(t('tmplBtn')) + '</button><button class="btn primary" data-act="new-project">');
  };
  acts['v11-tmpl'] = function () {
    U.modal(t('tmplPick'),
      U.f(t('tmplPick'), U.sel('tmpl', TMPLS.map(function (k) { return [k, t('tmpl_' + k)]; }), 'web')) +
      U.f(t('client'), U.sel('clientId', [['', '—']].concat(st().clients.map(function (c) { return [c.id, c.name]; })), '')),
      function (d) {
        var pid = C.uid();
        S.upsert('projects', { id: pid, name: t('tmpl_' + d.tmpl), clientId: d.clientId || '', status: 'active', currency: st().settings.baseCurrency, rate: 0, budget: 0, deadline: '' });
        [1, 2, 3].forEach(function (i) {
          S.upsert('tasks', { id: '', title: t('tmpl_' + d.tmpl + '_t' + i), projectId: pid, due: '', priority: 'med', status: 'todo', notes: '' });
        });
        U.render(); U.toast(t('tmplCreated'));
      });
  };

  /* ---------- reports: forecast, yearly goal, tax summary ---------- */
  var prevExtras11 = U.reportExtras;
  U.reportExtras = function (month) {
    var h = prevExtras11 ? prevExtras11(month) : '';
    var s = st(), base = s.settings.baseCurrency;
    month = month || C.todayISO().slice(0, 7);
    var year = month.slice(0, 4);
    var rep = C.monthlyReport(s, month);
    /* forecast + yearly goal */
    var dim = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
    var elapsed = month === C.todayISO().slice(0, 7) ? new Date().getDate() : dim;
    var fc = elapsed > 0 ? Math.round(rep.incomeBase / elapsed * dim) : 0;
    var goalY = Number(s.settings.goalYearly) || 0;
    var yrInc = 0, yrExp = 0, yrDed = 0;
    s.transactions.forEach(function (x) {
      if (String(x.date || '').slice(0, 4) !== year) return;
      var a = C.convert(Number(x.amount) || 0, x.currency || base, base, s.settings.rates);
      if (x.kind === 'income') yrInc += a; else { yrExp += a; if (x.deductible) yrDed += a; }
    });
    h += '<div class="card"><div class="card-h"><h3>' + esc(t('forecast')) + '</h3><span class="chip">' + esc(base) + '</span></div>' +
      '<div class="kv"><span>' + esc(t('forecast')) + ' (' + esc(U.monthName(month)) + ')</span><b>' + U.money(fc, base) + '</b></div>' +
      '<p class="muted">' + esc(t('forecastNote')) + '</p>' +
      (goalY > 0 ? '<div class="kv"><span>' + esc(t('yearProgress')) + '</span><b>' + U.nd(Math.min(999, Math.round(yrInc / goalY * 100))) + '%</b></div><div class="bar"><i style="width:' + Math.min(100, Math.round(yrInc / goalY * 100)) + '%"></i></div><p class="muted">' + U.money(yrInc, base) + ' / ' + U.money(goalY, base) + '</p>'
        : '<button class="btn ghost sm" data-act="v11-goal-edit">' + esc(t('goalYearly')) + '</button>') + '</div>';
    /* tax summary EG/SA/AE */
    var profit = Math.max(0, yrInc - yrExp);
    var rate = Number(s.settings.taxEstRate) || 0;
    h += '<div class="card"><div class="card-h"><h3>' + esc(t('taxSummary')) + '</h3><span class="chip">' + esc(year) + '</span></div>' +
      '<div class="kv"><span>' + esc(t('yrIncome')) + '</span><b>' + U.money(yrInc, base) + '</b></div>' +
      '<div class="kv"><span>' + esc(t('yrDeductible')) + '</span><b>' + U.money(yrDed, base) + '</b></div>' +
      (rate > 0 ? '<div class="kv"><span>' + esc(t('estSetAside')) + ' (' + U.nd(rate) + '%)</span><b>' + U.money(profit * rate / 100, base) + '</b></div>' : '') +
      '<p class="muted">' + esc(t('taxRefEG')) + '</p><p class="muted">' + esc(t('taxRefSA')) + '</p><p class="muted">' + esc(t('taxRefAE')) + '</p>' +
      '<p class="muted">' + esc(t('taxSumNote')) + '</p></div>';
    return h;
  };
  acts['v11-goal-edit'] = function () {
    U.modal(t('goalYearly'), U.f(t('goalYearly') + ' (' + st().settings.baseCurrency + ')', U.inp('goalYearly', st().settings.goalYearly || '', 'number', 'min="0" step="any" inputmode="decimal"')), function (d) {
      st().settings.goalYearly = Number(d.goalYearly) || 0; S.save(); U.render();
    });
  };
})();
