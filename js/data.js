/* Static data: currencies, default exchange rates, tax presets, languages. No network. */
(function (root) {
  var VERSION = '9.9.21+8035640';
  'use strict';
  var LANGS = [
    ['ar', 'العربية', 'rtl'], ['en', 'English', 'ltr'], ['fr', 'Français', 'ltr'], ['es', 'Español', 'ltr'],
    ['de', 'Deutsch', 'ltr'], ['tr', 'Türkçe', 'ltr'], ['hi', 'हिन्दी', 'ltr'], ['ur', 'اردو', 'rtl'],
    ['pt', 'Português', 'ltr'], ['it', 'Italiano', 'ltr'], ['ru', 'Русский', 'ltr'], ['zh', '中文', 'ltr']
  ];
  var LOCALES = { ar: 'ar-EG', en: 'en-US', fr: 'fr-FR', es: 'es-ES', de: 'de-DE', tr: 'tr-TR', hi: 'hi-IN', ur: 'ur-PK', pt: 'pt-BR', it: 'it-IT', ru: 'ru-RU', zh: 'zh-CN' };
  /* Approximate rates, units of currency per 1 USD. Users set their own or update them online. */
  var RATES = {
    USD: 1, EUR: 0.92, GBP: 0.79, EGP: 50, SAR: 3.75, AED: 3.6725, QAR: 3.64, KWD: 0.307, BHD: 0.376, OMR: 0.385, JOD: 0.709,
    MAD: 10, TND: 3.1, DZD: 135, TRY: 42, ILS: 3.7, INR: 88, PKR: 280, BDT: 120, NGN: 1500, KES: 129, ZAR: 18,
    CAD: 1.4, AUD: 1.55, NZD: 1.7, CHF: 0.88, SEK: 10.7, NOK: 11, DKK: 6.9, PLN: 4, CZK: 23, RUB: 95, UAH: 41,
    JPY: 150, CNY: 7.2, KRW: 1400, SGD: 1.35, MYR: 4.4, IDR: 16000, PHP: 58, THB: 35, VND: 25000, BRL: 5.5, MXN: 20, ARS: 1000, COP: 4200
  };
  var SYMBOLS = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', CNY: 'CN¥', INR: '₹', KRW: '₩', TRY: '₺', ILS: '₪', NGN: '₦', PHP: '₱', VND: '₫', BRL: 'R$', CAD: 'CA$', AUD: 'A$', NZD: 'NZ$', MXN: 'MX$' };
  var AR_SYMBOLS = { EGP: 'ج.م', USD: '$', SAR: 'ر.س', AED: 'د.إ', QAR: 'ر.ق', KWD: 'د.ك', BHD: 'د.ب', OMR: 'ر.ع', JOD: 'د.أ', EUR: '€', GBP: '£', MAD: 'د.م', TND: 'د.ت', DZD: 'د.ج' };
  var DECIMALS = { JPY: 0, KRW: 0, VND: 0, IDR: 0, CLP: 0 };
  /* Typical standard indirect-tax rates. Presets only: the user must check their own situation. */
  var TAX = [
    ['none', '', 0, ''], ['EG', 'VAT', 14, 'EG'], ['SA', 'VAT', 15, 'SA'], ['AE', 'VAT', 5, 'AE'], ['GB', 'VAT', 20, 'GB'],
    ['DE', 'MwSt', 19, 'DE'], ['FR', 'TVA', 20, 'FR'], ['ES', 'IVA', 21, 'ES'], ['IT', 'IVA', 22, 'IT'], ['NL', 'BTW', 21, 'NL'],
    ['TR', 'KDV', 20, 'TR'], ['IN', 'GST', 18, 'IN'], ['PK', 'GST', 18, 'PK'], ['NG', 'VAT', 7.5, 'NG'], ['ZA', 'VAT', 15, 'ZA'],
    ['CA', 'GST', 5, 'CA'], ['AU', 'GST', 10, 'AU'], ['NZ', 'GST', 15, 'NZ'], ['SG', 'GST', 9, 'SG'], ['MA', 'TVA', 20, 'MA'], ['JO', 'GST', 16, 'JO']
  ].map(function (r) { return { id: r[0], name: r[1], rate: r[2], region: r[3] }; });
  var PAY_TYPES = ['bank', 'paypal', 'wise', 'payoneer', 'instapay', 'vodafone', 'stripe', 'upi', 'other'];
  var PAY_NAMES = { bank: 'Bank transfer / IBAN', paypal: 'PayPal', wise: 'Wise', payoneer: 'Payoneer', instapay: 'InstaPay', vodafone: 'Vodafone Cash', stripe: 'Stripe / card link', upi: 'UPI', other: '' };
  /* Typical payout fees (v3). Presets only: users adjust to their own account and country. fixed is in the transaction currency. */
  var FEE_PRESETS = [
    { id: 'none', pct: 0, fixed: 0 },
    { id: 'paypal', pct: 4.4, fixed: 0.3 },
    { id: 'payoneer', pct: 2, fixed: 0 },
    { id: 'wise', pct: 0.6, fixed: 0 },
    { id: 'stripe', pct: 2.9, fixed: 0.3 },
    { id: 'bank', pct: 0, fixed: 0 },
    { id: 'custom', pct: 0, fixed: 0 }
  ];
  /* Color themes (v3). dark/light kept for compatibility. */
  var THEMES = ['dark', 'light', 'sand', 'ocean', 'emerald', 'rose'];
  var PROFESSIONS = ['designer', 'developer', 'writer', 'translator', 'marketer'];
  /* Contract governing-law variants (v3). Clause text is generated per language. */
  var JURISDICTIONS = ['', 'EG', 'SA', 'AE', 'JO', 'MA', 'GB', 'DE', 'FR', 'ES', 'TR', 'US', 'IN', 'PK'];
  root.NiloData = { VERSION: VERSION, LANGS: LANGS, LOCALES: LOCALES, RATES: RATES, SYMBOLS: SYMBOLS, AR_SYMBOLS: AR_SYMBOLS, DECIMALS: DECIMALS, TAX: TAX, PAY_TYPES: PAY_TYPES, PAY_NAMES: PAY_NAMES, CURRENCIES: Object.keys(RATES), FEE_PRESETS: FEE_PRESETS, THEMES: THEMES, PROFESSIONS: PROFESSIONS, JURISDICTIONS: JURISDICTIONS };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.NiloData;
})(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this));

/* Version drift guard: the number the UI shows must match the build stamp in index.html.
   Silent when they agree, never throws, never blocks. */
(function () {
  function check() {
    try {
      var el = document.querySelector('script[src*="js/app.js"], script[src*="js/shell.js"], script[src*="js/main.js"]');
      if (!el) return;
      var m = /[?&]v=([0-9][0-9.]*)/.exec(el.getAttribute('src') || '');
      var shown = window.NILO_VERSION || window.NF_VERSION || (window.NiloData && window.NiloData.VERSION) || '';
      if (m && shown && m[1] !== String(shown)) {
        console.warn('[Nilowave] version drift: build ' + m[1] + ' but app version ' + shown + ' - bump js/data.js with the cache-busters');
      }
    } catch (e) {}
  }
  try {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check);
    else check();
  } catch (e) {}
})();
