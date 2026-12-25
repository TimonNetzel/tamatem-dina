import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CASTS, CAST, ID } from '../src/cast.js';
import * as T from '../src/copy.js';

test(`Besetzung ${ID}: überall die eigenen Namen, nirgends fremde`, () => {
  assert.equal(ID, globalThis.__CAST__ || 'dina');
  const all = JSON.stringify(Object.values(T).filter((v) => typeof v === 'object')), other = CASTS[ID === 'elke' ? 'dina' : 'elke'];
  for (const n of [...other.dina, ...other.tam]) assert.ok(!all.includes(n), n);
  assert.equal(T.NAMES.dina, CAST.dina); assert.equal(T.UI.g_aunt[0], `Was antwortet ${CAST.dina[0]}?`); assert.equal(T.UI.sub[0], `Ein Fall für ${CAST.both[0]}`);
});
test('Beide Dateien sind erzeugt und führen getrennte Spielstände', async () => {
  assert.notEqual(CASTS.dina.key, CASTS.elke.key); assert.deepEqual(CASTS.elke.langs, ['de']);
  for (const c of Object.values(CASTS)) { const h = await readFile(new URL('../' + c.file, import.meta.url), 'utf8'); assert.ok(h.includes(`Ein Fall für ${c.both[0].replace('&', '&amp;')}`)); assert.ok(!h.includes('BESETZUNG')); }
});
