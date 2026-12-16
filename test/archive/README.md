# Archived tests

Historical, not run. They are kept as a reference for what each release was checked against,
not as a gate: every one of them hard-codes a detail that has since changed on purpose (a
section count, a link that was removed, a screen that was rebuilt), so they fail on behaviour
that is correct today. Nothing here is executed by `npm test`, the pre-push hook, or CI.

If one of them describes behaviour you still want guarded, rewrite that check against the
current markup and move it back into `test/`.

The live suite is: `smoke.mjs`, `seal.test.js`, `client-package.mjs`, `e2e-seal.mjs`,
`e2e-deadends.js` and `core.test.js`.
