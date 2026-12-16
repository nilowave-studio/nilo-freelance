# Sync note: the source repo and the deployed copy

The copy under `nilo-freelance/` in the Nilowave site repo is what deploys; this repo is the
source. They had drifted (the deployed copy carried `js/fx-board.js`, the boot loader in
`index.html` and a newer `css/app.css`), and all of it is here now, so the two trees are
aligned as of 9.10.0.

A sync stays file by file, `diff -rq` both ways first, never a tree copy: the deployed tree
also carries its own build stamps, and the scratch `*.mjs` files at the root here are not
part of the app.

نسخة الموقع هي اللي بتنزل، والريبو ده هو المصدر. الاتنين اتوافقوا في 9.10.0. أي مزامنة بعد كده تكون ملف-بملف بعد `diff -rq` في الاتجاهين، مش نسخ شجرة.
