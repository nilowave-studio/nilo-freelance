<div align="center">

# Nilo Freelance

**Free, offline-first app for Arabic-speaking freelancers. Arabic (RTL) and English.**
Clients, projects, quotes and invoices as PDF, time tracking, income and expenses in EGP and USD, monthly report.
No server. No account. Your data stays on your device.

*From the land of the Nile to the world.* · by [Nilowave Studio](https://nilowave-studio.github.io/)

[**Open the app**](https://nilowave-studio.github.io/nilo-freelance/) · [العربية](README.ar.md) · [Demo video](docs/nilo-freelance-demo-en.mp4) · [Guide (PDF)](docs/Nilo-Freelance-Guide-EN.pdf) · [دليل الاستخدام](docs/Nilo-Freelance-Guide-AR.pdf)

</div>

<p align="center">
<img src="docs/screenshots/desktop-dashboard-en.png" width="46%" alt="Dashboard">
<img src="docs/screenshots/mobile-dashboard-ar.png" width="19%" alt="Arabic mobile dashboard">
<img src="docs/screenshots/mobile-invoice-en.png" width="19%" alt="Invoice editor">
</p>

## Why

Most invoice tools are English-only, need an account, and keep your clients on someone else's server. Nilo Freelance is built for freelancers in Egypt and the Arab world: real right-to-left layout, Arabic invoices that print correctly, EGP and USD side by side, and everything works with no internet.

## Features

- **Clients and projects** with currency, hourly rate and budget per project.
- **Quotes and invoices** with line items, discount, tax, partial payments and automatic numbering (INV-2026-001). Turn a quote into an invoice in one tap.
- **PDF export in Arabic or English** (A4). Each document has its own language, so an Arabic-speaking freelancer can send an English invoice to a foreign client.
- **Time tracking**: start/stop timer (survives closing the app) and manual entries. Add unbilled hours to an invoice in one tap.
- **Income and expenses** in EGP and USD, with categories. Recording an invoice payment creates the income entry for you.
- **Monthly report** with income by client, expenses by category, hours by project, a 12 month chart, print to PDF and CSV export. Totals use the USD rate you set in Settings.
- **Arabic and English interface**, dark and light themes, Latin or Arabic-Indic digits.
- **Private by design**: data lives in your browser's IndexedDB. Nothing is uploaded. Backup and restore as a JSON file.
- **Installable**: works as an app on Android, iPhone, Windows, Mac and Linux, and works offline after the first visit.

## Use it

**Option 1, online link (easiest).** Open <https://nilowave-studio.github.io/nilo-freelance/> and install it: in Chrome or Edge choose *Install app*, on iPhone Safari choose *Share, Add to Home Screen*. After the first load it works with no internet.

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
node test/core.test.js            # unit tests for totals, tax, currency, reports
npm i puppeteer-core && node test/e2e.js   # drives the real UI in headless Chrome
```

## Pro pack (coming later)

The free core stays free. A low-price Pro pack for [Gumroad](https://nilowave.gumroad.com/) is planned later (extra invoice templates and more). It is not available yet.

## Contributing

Issues and pull requests are welcome, especially translation fixes, new currencies and invoice template ideas. Keep the app dependency-free and offline.

## License

MIT. The Cairo font is under the SIL Open Font License 1.1 (see `fonts/OFL-Cairo.txt`).

---

Made by [Nilowave Studio](https://nilowave-studio.github.io/) · [Gumroad](https://nilowave.gumroad.com/) · [YouTube](https://www.youtube.com/@Nilowave)
