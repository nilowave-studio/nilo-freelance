<div align="center">

# Nilo Freelance

**Free, offline-first app for freelancers everywhere. 12 languages, 40+ currencies.**
Clients, projects, tasks, quotes and invoices as PDF, time tracking, income and expenses, taxes, contracts and a portfolio site. Arabic, English, French, Spanish, German, Turkish, Hindi and Urdu.
No server. No account. Your data stays on your device.

*From the land of the Nile to the world.* · by [Nilowave Studio](https://nilowave.pages.dev/)

**Free rate calculator:** https://nilowave.pages.dev/tools/rate-calculator/

[**Open the app**](https://nilowave.pages.dev/nilo-freelance/) · [العربية](README.ar.md) · [Demo video](docs/nilo-freelance-demo-en.mp4) · [Guide (PDF)](docs/Nilo-Freelance-Guide-EN.pdf) · [دليل الاستخدام](docs/Nilo-Freelance-Guide-AR.pdf)

</div>

<p align="center">
<img src="docs/screenshots/desktop-dashboard-en.png" width="46%" alt="Dashboard">
<img src="docs/screenshots/mobile-dashboard-ar.png" width="19%" alt="Arabic mobile dashboard">
<img src="docs/screenshots/mobile-invoice-en.png" width="19%" alt="Invoice editor">
</p>

## Why

Most invoice tools are English-only, need an account, and keep your clients on someone else's server. Nilo Freelance is built for freelancers in Egypt and the Arab world: real right-to-left layout, Arabic invoices that print correctly, EGP and USD side by side, and everything works with no internet.

## Features

**Work**
- **Clients and projects** with currency, hourly rate and budget. Import clients from a CSV file.
- **Task board** (to do, in progress, done) with priorities and due dates, plus a **calendar** that shows tasks, deadlines, invoices due and follow-ups.
- **Leads pipeline** from new to won, with follow-up dates and one-tap convert to client.
- **Proposals**: branded proposals with intro, scope, timeline and up to three price options. Print to PDF, share a self-contained read-only link, and convert to a quote in one tap.
- **Retainers**: monthly hours retainers per client, with a drawdown bar, a dashboard card and a low-balance reminder.
- **Time tracking**: start/stop timer (survives closing the app) and manual entries. Add unbilled hours to an invoice in one tap.
- **Agreements**: proposal, service agreement, NDA and change request templates (Arabic and English), with drawn signatures and PDF export. Templates are a starting point, not legal advice.

**Money**
- **Quotes and invoices** with line items, discount, tax, withholding tax, late fees, partial payments and automatic numbering. Turn a quote into an invoice, split it into milestone invoices, issue credit notes, or set an invoice to repeat.
- **Multi-currency**: 46 currencies with editable exchange rates (optional online update). Each client, project and invoice has its own currency, reports convert to yours.
- **Tax presets** for 20 countries, a tax set-aside estimate and a quarterly summary. These are planning estimates, not tax advice.
- **PDF export in any of the 12 languages** (A4), 3 invoice designs and your accent colour, with several payment methods (bank, PayPal, Wise, Payoneer, InstaPay, Vodafone Cash, UPI and more).
- **Share and remind**: ready-made messages for WhatsApp or email, with a firmer wording for late invoices.
- **Income and expenses** with categories, receipt photos, mileage, and recorded payments that create income for you.
- **Reports**: monthly report, year summary, client profitability, effective hourly rate, a 6 month cash forecast, CSV and **Excel** export.
- **Dashboard trends**: a 6-month income chart, top clients of the year and the live pipeline at a glance.
- **Tools**: hourly rate calculator and project price estimator.

**Presence**
- **Portfolio site generator**: a one-file HTML page from your profile, work samples and testimonials. Host it anywhere for free.

**Yours**
- **12 languages**: Arabic and Urdu are right-to-left. Latin or Arabic-Indic digits, dark and light themes.
- **Private by design**: data lives in your browser's IndexedDB. Nothing is uploaded. Backup and restore as JSON, and optionally **sync to a file in your own folder** (Drive, Dropbox, iCloud, Syncthing) in Chrome and Edge.
- **Installable**: works as an app on Android, iPhone, Windows, Mac and Linux, and offline after the first visit.

Everyday work:
- PIN lock and encrypted backups
- Local reminders for overdue invoices and deadlines
- Payment QR codes on invoices (your PayPal.me, Wise or InstaPay link)
- Client hours reports and a calendar (.ics) export of every deadline
- Fees per payment platform and real profit after fees, expenses and tax set-aside
- Monthly budget mode, yearly goal and a work-day streak
- Client profiles with a pays-on-time score, your rating and revision count
- Ready client messages, business forms and 7 agreement kinds with a jurisdiction picker, all in 12 languages
- An annual accountant report (PDF + Excel) and imports from Wave, FreshBooks and Excel
- Two business identities in one app: a second profile with its own name, logo and payment details, assigned per client
- App launcher shortcuts for the timer, a new expense and a new invoice
- Six themes, your logo on documents, a 3-tier pricing sheet in the client's currency, and printable payment receipts

Version 4:
- Send invoices through **WhatsApp** in one tap, with payment details and the client portal link in the message
- **Client portal link**: a self-contained read-only page with the client's invoices and your payment details - the link itself carries the data, no server, nothing uploaded
- **InstaPay QR** on invoices even without a payment link (the QR carries your InstaPay address)
- **Recurring expenses**: fixed costs recorded automatically on their due dates
- **In-app updates**: update banner with one-tap update, and a "check for updates" button in Settings - data stays on the device

## Use it

**Option 1, online link (easiest).** Open <https://nilowave.pages.dev/nilo-freelance/> and install it: in Chrome or Edge choose *Install app*, on iPhone Safari choose *Share, Add to Home Screen*. After the first load it works with no internet.

**Option 2, download.** Get `nilo-freelance-v1.0.0.zip` from [Releases](https://github.com/nilowave-studio/nilo-freelance/releases), unzip, and open `index.html` in any modern browser. No install, no server.

**Option 3, run from source.**

```bash
git clone https://github.com/nilowave-studio/nilo-freelance.git
cd nilo-freelance
python3 -m http.server 8080   # any static server works
# open http://localhost:8080
```

There is no build step and no dependencies. It is plain HTML, CSS and JavaScript.

## Exporting a PDF

Open an invoice, tap **Export PDF**, then in the print window choose **Save as PDF** (on phones: Print, then the PDF option or share sheet). The browser shapes Arabic text correctly, so letters connect and numbers keep their order.

## Your data and backups

Data is stored only in this browser on this device. Clearing site data erases it. Use **Settings, Backup** regularly and keep the JSON file somewhere safe. **Restore** loads it on another device. Moving to a new phone is: backup on the old one, restore on the new one.

The exchange rate is manual on purpose, so the app never needs a network. Set it in Settings.

## Tests

```bash
node test/core.test.js            # unit tests: totals, tax, currency, recurring, CSV, Excel
npm i puppeteer-core && node test/e2e.js && node test/e2e-v2.js   # drive the real UI in headless Chrome
```

## Contributing

Issues are welcome: translation fixes, new currencies and invoice template ideas. Please do not send pull requests; the licence does not allow modified versions to circulate, but every report is read.

## License

Licensed under the Nilowave Studio Licence 1.0: free to use, no modification or redistribution without written permission. See [LICENSE](LICENSE).

The Cairo font is under the SIL Open Font License 1.1 (see `fonts/OFL-Cairo.txt`).

## Working on this

The checks that guard a push live in `.githooks/pre-push`: the preflight, the core tests and
the vault tests, plus the smoke check when Chrome is installed. Enable them in your clone once:

    git config core.hooksPath .githooks

---

Made by [Nilowave Studio](https://nilowave.pages.dev/) · [Gumroad](https://nilowave.gumroad.com/) · [YouTube](https://www.youtube.com/@Nilowave)
