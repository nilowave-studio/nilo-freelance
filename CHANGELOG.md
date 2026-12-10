# Changelog

## 9.10.0 (unreleased, sealed branch)
- **Sealed vault (first slice).** One passphrase wraps a random AES-256-GCM data key; the whole app state is encrypted on the device with that key, which lives in memory only. 600,000-iteration PBKDF2-SHA256 derivation, a 24-character recovery key shown once at setup (with a printable card), and an auto-lock on idle or after the tab has been hidden for 30 seconds. Turning it on removes the plaintext localStorage copy and keeps every later save encrypted.
- Sealing is a setup screen (`#/seal`, linked from More); the lock is an overlay that destroys the app DOM instead of hiding it, and the lock screen speaks the language the vault was sealed in.
- Audit log: an append-only SHA-256 hash chain (seal on/off, unlock, lock, exports, deletes) with a "verify the chain" check in the vault core.
- `scripts/build-bundle.mjs`: the bundle is now reproducible from `js/*.js` in a written-down order (`npm run build:bundle`); `npm run build` builds and then runs the preflight. `test/smoke.mjs` opens every route in Chrome and fails on any console or page error.

## 8.0.3 - 2026-12-03
- Fix: the Update now button only appears when an update is actually waiting (the hidden attribute was losing to the button display rule).


## 8.0.2 - 2026-12-03
- Updates section in Settings rebuilt: the check button now shows its state right inside the card - checking with a spinner, up to date, update available, and updating with a progress bar - instead of toasts.
- A gold dot appears on the More tab whenever an update is waiting.
- What's new: a per-version changelog with dates, in Arabic and English, inside the updates card.
- Update now activates the waiting version and reloads immediately; all data stays on the device.
- Fix: new versions no longer activate silently in the background, so the update banner, badge and card state can actually appear.


## 8.0.1 - 2026-12-03
- Fix: in the dark theme, document headings on printed and shared pages (invoices, quotes, proposals, reports) were cream on white and nearly invisible. Headings on the paper now stay dark navy in both themes.

## 8.0.0 - 2026-12-03
- Proposals: a new module for branded proposals. Each proposal has an intro, scope, timeline and up to three price options, prints as a one-page PDF, shares through a self-contained read-only link (like the client portal), and converts to a quote in one tap.
- Retainers: clients can carry a monthly hours retainer. The client card shows the drawdown bar, the dashboard lists every retainer with hours left, and a low-balance notification fires when a retainer is nearly used up.
- Second business identity: run two brands from one app. The second profile has its own name, logo, contact and payment details; assign clients to it and their invoices, quotes, proposals and portals carry that identity.
- Dashboard trends: a new card with a 6-month income chart, the year's top three clients and the live pipeline (open quotes plus open leads).
- App shortcuts: installing the app adds launcher shortcuts for starting the timer, adding an expense and creating an invoice.
- Four new languages: Portuguese, Italian, Russian and Chinese, each with the full dictionary. The app now speaks 12 languages.

## 7.2.0 - 2026-12-03
- About page: every link button (WhatsApp, Instagram, LinkedIn, YouTube, TikTok, Pinterest) now carries its official brand icon beside the label.
- About page: the version block at the bottom is now a proper footer with the studio mark, a tag/version chip, a license chip, a GitHub source chip and the studio sign-off. Works in all 8 languages, RTL and both themes.

## 7.1.0 - 2026-12-03
- Home is now the middle button of the mobile tab bar (Invoices, Time, Home, Money, More), shown as a raised gold sun.
- The Nile waves flow across the whole home screen, edge to edge behind the content, instead of sitting inside the top card.
- New Nilowave brand footer on the home screen: studio mark, tagline and two link cards.

## 7.0.0 - 2026-12-03
- Home screen: a landing page styled after the Nilowave website - gold sun with rotating rays, "From the land of the Nile to the world", Nile waves, big search entry, quick stats and the six tools you use every day. In all 8 languages with RTL, in dark and light themes. It is the new first screen; the dashboard keeps its place in the navigation.
- Richer motion everywhere: staggered hero entrance, breathing sun, flowing waves, page transitions on every route change, hover lift on buttons and clickable cards, and a livelier tab bar. All of it is skipped when the device asks for reduced motion.

## 4.0.0 - 2026-12-02
- Send any invoice or quote through WhatsApp: prepared message to the client's saved number, with payment details and the client portal link attached.
- Client portal link: a self-contained read-only page (invoices, balances, payment details) that carries its own data in the link - no server, nothing uploaded. Works in all 8 languages with RTL.
- InstaPay on invoices: when no payment link is saved, the invoice QR encodes the InstaPay address itself.
- Recurring expenses: fixed costs (internet, software, coworking) are recorded automatically on their due dates, weekly/monthly/quarterly/yearly.
- In-app updates: the app checks for updates on open and every 30 minutes, shows an "Update available" banner with one-tap update, and Settings shows the current version with a manual check button. Data stays on the device through every update.

## 3.0.0 (unreleased, local build)
- PIN lock with AES-GCM encrypted backups (PBKDF2, 120k iterations). Your PIN encrypts the backup file; only it can open it.
- Local notifications for overdue invoices, deadlines this week and follow-ups (fire while the app is open or installed; no server sends them).
- Payment QR code on printed invoices, from an optional payment link per payment method (PayPal.me, Wise, InstaPay handle). The app never processes payments.
- Three new agreement kinds: IP rights, milestone delivery and cancellation terms, each with a jurisdiction picker that fills the governing-law clause. All 7 kinds in all 8 languages.
- ICS calendar export of every deadline (tasks, projects, invoices, recurring, follow-ups).
- Client hours report with per-project value, printable.
- Fees on income (per-platform presets for PayPal, Payoneer, Wise, Stripe, bank) and real profit after fees, linked expenses and your tax set-aside, per client and per project.
- Monthly budget mode: fixed costs, savings target, and how many work days are still needed to hit the month.
- Yearly goal progress and a work-day streak on the dashboard.
- Full client profile page: automatic pays-on-time score from invoice history, your own star rating, revision count, projects, documents and money activity.
- Canned client-message library (price negotiation, late payment, decline, change request) in all 8 languages.
- Profession packs (designer, developer, writer, translator, marketer) in all 8 languages that prefill your services list.
- Printable forms library: quotation form, weekly report, follow-up message, delivery certificate, filled with your data.
- Accountant annual report: quarters, per-client income, fees, expenses, tax reserve, profit, hours. Print/PDF plus the existing Excel export.
- Optional live exchange rates (existing feature) with the rate frozen on each invoice at issue and printed on the PDF.
- Import presets for Wave and FreshBooks CSV exports (clients, invoices, expenses, time entries), alongside the generic Excel/CSV import.
- Six colour themes (dark, light, sand, ocean, emerald, rose) and a logo size setting for documents.
- 3-tier pricing comparison tool, shown in any client currency, printable.
- Printable payment receipts from any income entry.
- Empty-state fixes: the timer and manual time entries work with no project, projects no longer require a client, and clients can be created inline from the invoice editor and the agreement flow.

## 2.0.0 (unreleased, local build)
- 8 languages: Arabic, English, French, Spanish, German, Turkish, Hindi, Urdu (RTL for Arabic and Urdu).
- 46 currencies with editable exchange rates and an optional online update. Per-client, per-project and per-invoice currency.
- Invoices: tax presets, withholding tax, late fees, recurring invoices, credit notes, milestone invoices, 3 designs, accent colour, multiple payment methods, share and reminder messages.
- Tasks board, calendar, leads pipeline, agreements with signatures.
- Receipts, mileage, CSV import, tax set-aside estimate, quarterly and year summary, client profitability, cash forecast, Excel export.
- Rate calculator and project price estimator.
- Portfolio site generator.
- Optional sync to a file in your own folder (File System Access API, Chrome and Edge).
- Older v1 backups load and migrate automatically.

## 1.0.0
- First release: clients, projects, quotes and invoices, time tracking, income and expenses, monthly report, Arabic and English.
