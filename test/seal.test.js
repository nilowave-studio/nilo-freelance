/* Vault unit tests: derive, wrap, encrypt, recover, audit. Node >= 19 (WebCrypto). */
const assert = require('assert');
require('../js/data.js');
require('../js/core.js');
const Seal = require('../js/seal.js');

let n = 0;
function t(name, fn) { return fn().then(() => { n++; console.log('ok', name); }); }

const PASS = 'a long passphrase for the vault 2026';

(async () => {
  assert.ok(Seal.supported(), 'WebCrypto available in this Node');

  await t('recovery key is 24 base32 characters in six groups', async () => {
    const k = Seal.newRecoveryKey();
    assert.strictEqual(k.length, 24);
    assert.ok(/^[A-Z2-9]+$/.test(k), 'no ambiguous characters');
    assert.strictEqual(Seal.formatRecovery(k).split('-').length, 6);
    assert.strictEqual(Seal.formatRecovery(Seal.formatRecovery(k).toLowerCase()), Seal.formatRecovery(k));
  });

  await t('setup returns a header with two wrapped keys and a live data key', async () => {
    const r = await Seal.setup(PASS);
    assert.strictEqual(r.header.seal, 1);
    assert.strictEqual(r.header.kdf.iter, 600000);
    assert.ok(r.header.kdf.saltP && r.header.kdf.saltR && r.header.kdf.saltP !== r.header.kdf.saltR);
    assert.ok(r.header.wrapped.p.data && r.header.wrapped.r.data);
    assert.ok(!JSON.stringify(r.header).includes(PASS), 'passphrase never stored');
    assert.ok(r.key);
  });

  const r = await Seal.setup(PASS);
  const state = { version: 5, clients: [{ id: 'c1', name: 'Acme' }], settings: {}, audit: [] };

  await t('encrypt then decrypt round-trips the state', async () => {
    const rec = await Seal.encryptState(state, r.key, r.header);
    assert.ok(!JSON.stringify(rec).includes('Acme'), 'client name is not in the clear');
    const key = await Seal.unwrapDataKey(PASS, rec, 'p');
    const back = await Seal.decryptState(rec, key);
    assert.deepStrictEqual(back, state);
  });

  await t('the recovery key opens the same vault', async () => {
    const rec = await Seal.encryptState(state, r.key, r.header);
    const key = await Seal.unwrapDataKey(Seal.formatRecovery(r.recovery).toLowerCase(), rec, 'r');
    const back = await Seal.decryptState(rec, key);
    assert.deepStrictEqual(back, state);
  });

  await t('a recovery key supplied at setup is the one that opens the vault', async () => {
    const mine = Seal.newRecoveryKey();
    const v = await Seal.setup(PASS, mine);
    assert.strictEqual(Seal.normalizeRecovery(v.recovery), mine);
    const rec = await Seal.encryptState(state, v.key, v.header);
    const key = await Seal.unwrapDataKey(Seal.formatRecovery(mine), rec, 'r');
    assert.deepStrictEqual(await Seal.decryptState(rec, key), state);
  });

  await t('a wrong passphrase cannot unwrap the data key', async () => {
    const rec = await Seal.encryptState(state, r.key, r.header);
    let failed = false;
    try { await Seal.unwrapDataKey(PASS + 'x', rec, 'p'); } catch (e) { failed = true; }
    assert.ok(failed, 'unwrap rejects');
  });

  await t('a wrong recovery key cannot unwrap the data key', async () => {
    const rec = await Seal.encryptState(state, r.key, r.header);
    let failed = false;
    try { await Seal.unwrapDataKey('ZZZZ-ZZZZ-ZZZZ-ZZZZ-ZZZZ-ZZZZ', rec, 'r'); } catch (e) { failed = true; }
    assert.ok(failed, 'unwrap rejects');
  });

  await t('a tampered ciphertext fails the GCM tag', async () => {
    const rec = await Seal.encryptState(state, r.key, r.header);
    const bytes = Buffer.from(rec.data, 'base64');
    bytes[3] = bytes[3] ^ 0xff;
    rec.data = bytes.toString('base64');
    let failed = false;
    try { await Seal.decryptState(rec, r.key); } catch (e) { failed = true; }
    assert.ok(failed, 'decrypt rejects');
  });

  await t('two vaults with the same passphrase use different salts and keys', async () => {
    const a = await Seal.setup(PASS), b = await Seal.setup(PASS);
    assert.notStrictEqual(a.header.kdf.saltP, b.header.kdf.saltP);
    assert.notStrictEqual(a.header.wrapped.p.data, b.header.wrapped.p.data);
  });

  await t('strength: short is weak, a long mixed sentence is strong', async () => {
    assert.strictEqual(Seal.strength('1234'), 0);
    assert.strictEqual(Seal.strength('password'), 0);
    assert.strictEqual(Seal.strength('a long passphrase for the vault 2026'), 3);
  });

  await t('audit chain verifies and names the first broken link', async () => {
    const s = { audit: [] };
    await Seal.auditAppend(s, 'seal.on', 'vault', '', { kdf: 600000 });
    await Seal.auditAppend(s, 'unlock', 'vault', '', { via: 'passphrase' });
    await Seal.auditAppend(s, 'export', 'client', 'c1', {});
    let v = await Seal.auditVerify(s);
    assert.deepStrictEqual(v, { ok: true, count: 3 });
    s.audit[1].meta.via = 'recovery';
    v = await Seal.auditVerify(s);
    assert.strictEqual(v.ok, false);
    assert.strictEqual(v.at, 1);
  });

  console.log(`\n${n} vault tests passed`);
})().catch((e) => { console.error('FAIL', e && e.message); process.exit(1); });
