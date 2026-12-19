# Sync note: the source repo and the deployed copy

The copy under `nilo-freelance/` in the Nilowave site repo is what deploys; this repo is the
source. They had drifted (the deployed copy carried `js/fx-board.js`, the boot loader in
`index.html` and a newer `css/app.css`), and all of it is here now, so the two trees are
aligned as of 9.10.0.

A sync stays file by file, `diff -rq` both ways first, never a tree copy: the deployed tree
also carries its own build stamps, and the scratch `*.mjs` files at the root here are not
part of the app.

نسخة الموقع هي اللي بتنزل، والريبو ده هو المصدر. الاتنين اتوافقوا في 9.10.0. أي مزامنة بعد كده تكون ملف-بملف بعد `diff -rq` في الاتجاهين، مش نسخ شجرة.

## The two deployments, and the check that catches drift

The app is published twice from one source: `nilowave.pages.dev/nilo-freelance/` (the copy
under `nilo-freelance/` in the site repo) and `nilowave-studio.github.io/nilo-freelance/`
(this repo's own Pages). They must serve the same build.

After every publish, run this check on both hosts. Four readings, all from the served bytes,
never from a screenshot:

1. `document.documentElement.lang` — must be the same on both.
2. The build stamp in `index.html` (`9.10.0+<hash>`) — must be the same on both.
3. The byte length of `js/bundle.min.js` — must be the same on both.
4. The store row in the app (Gumroad, Payhip, Ko-fi) — all three, on both.

Any difference means the two trees have drifted again: stop and find out which one was built
from what before touching either.

Two traps worth knowing. `fetch()` from inside the app fails by design (`connect-src 'none'`
in the CSP), so read the served bytes from a blank page, not from the app's own context. And
the PDF download button lives in the print view (`#/print/doc/<id>`), not on the invoice
editor — a click on the editor proves nothing.

النسخة العربية: التطبيق بينشر مرتين من مصدر واحد. بعد كل نشر، قيس أربعة حاجات على الموقعين:
`lang`، وبصمة البناء في `index.html`، وطول `js/bundle.min.js` بالبايت، وصف المتاجر (Gumroad
و Payhip و Ko-fi). أي فرق = الشجرتين افترقوا تاني، فوق قبل ما تلمس أي واحدة.
