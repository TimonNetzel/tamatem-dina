import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/state.js';
import * as T from '../src/copy.js';

const run = (s, ...a) => a.reduce((x, y) => G.step(x, y).s, s);
const tap = (id) => ({ type: 'tap', id }), shake = { type: 'shake' }, start = { type: 'start' };
const begun = () => run(G.fresh(), start, { type: 'intro' });
const toSnow = () => run(begun(), tap('moon'), tap('tracks'), tap('ice'), shake, tap('king'), { type: 'intro' });
const toAunt = () => run(toSnow(), { type: 'lamp', level: 1 }, { type: 'ask', q: 'where' }, { type: 'lamp', level: 2 }, { type: 'ask', q: 'saw' }, { type: 'ask', q: 'said' }, { type: 'intro' });

test('Dorfplatz: drei Hinweise in jeder Reihenfolge führen zum Verhör', () => {
  const parts = { t: [tap('moon'), tap('tracks')], i: [tap('ice'), shake], k: [tap('king')] };
  for (const order of ['tik', 'tki', 'itk', 'ikt', 'kti', 'kit']) assert.equal(run(begun(), ...[...order].flatMap((c) => parts[c])).scene, 'snow', order);
});
test('Spuren brauchen tiefes Licht, zu frühes Schütteln ist keine Sackgasse', () => {
  assert.deepEqual(run(begun(), tap('tracks')).evidence, []);
  const s = run(begun(), shake); assert.equal(s.ice, 2); assert.deepEqual(run(s, tap('ice')).evidence, ['file']);
});
test('Verhör: zu kalt, zu heiß, geschmolzen, neu aufgebaut', () => {
  let s = toSnow(); assert.equal(s.scene, 'snow');
  assert.deepEqual(G.step(s, { type: 'ask', q: 'where' }).say, ['sn.cold0']);
  s = run(s, { type: 'lamp', level: 3 }, { type: 'ask', q: 'where' }, { type: 'ask', q: 'saw' }); assert.ok(s.snow.puddle);
  assert.deepEqual(G.step(s, { type: 'ask', q: 'said' }).say, []);
  const r = G.step(s, shake); assert.equal(r.s.snow.melt, 0); assert.ok(r.say.includes('sn.rebuilt'));
  assert.equal(toAunt().scene, 'aunt'); assert.equal(toAunt().shakes, 1, 'perfektes Spiel braucht hier kein Schütteln');
});
test('Duell: Verlieren lehrt die Antwort, alte Antworten lösen die Wendung', () => {
  let s = toAunt(), rounds = 0;
  while (s.scene === 'aunt' && rounds++ < 30) { const d = s.duel, a = G.TWISTS[d.line] || (d.known.includes(d.line) ? d.line : 'um'); s = run(s, { type: 'answer', key: a }); }
  assert.equal(s.scene, 'finale'); assert.equal(rounds, 9); assert.deepEqual(s.evidence, G.EVIDENCE);
  assert.equal(run(s, { type: 'intro' }).scene, 'end');
});
function solve(s) { // ein gezielter Zug Richtung Ende
  if (!s.intro) return run(s, { type: 'intro' });
  if (s.scene === 'square') return !s.evidence.includes('tracks') ? run(s, tap('moon'), tap('tracks')) : !s.evidence.includes('file') ? (s.ice < 2 ? run(s, shake) : run(s, tap('ice'))) : run(s, tap('king'));
  if (s.scene === 'snow') { if (s.snow.puddle) return run(s, shake); const q = G.QUESTIONS.find((x) => !s.snow.got.includes(x)); return run(s, { type: 'lamp', level: G.NEEDED_HEAT[q] }, { type: 'ask', q }); }
  const d = s.duel; return run(s, { type: 'answer', key: G.TWISTS[d.line] || (d.known.includes(d.line) ? d.line : 'um') });
}
test('Zufälliges Spiel: jeder erreichte Stand ist gültig, jede Ausgabe hat Text, kein Stand ist unlösbar', () => {
  let seed = 7; const rnd = (n) => (seed = (seed * 16807) % 2147483647) % n;
  for (let g = 0; g < 300; g++) {
    let s = begun();
    for (let i = 0; i < rnd(300) && s.scene !== 'end'; i++) {
      const spots = [...(G.SPOTS[s.scene] || []), 'gudrun'], all = [tap(spots[rnd(spots.length)]), { type: 'lamp', level: rnd(4) }, { type: 'ask', q: G.QUESTIONS[rnd(3)] }, { type: 'answer', key: G.answers(s)[rnd(G.answers(s).length)] }, { type: 'intro' }]; if (rnd(8) === 0) all.push(shake);
      const r = G.step(s, all[rnd(all.length)]); s = r.s; for (const id of r.say) assert.ok(T.LINES[id], id);
      assert.ok(G.valid(JSON.parse(JSON.stringify(s)))); if (G.goal(s)) assert.equal(T.HINTS[G.goal(s)].length, 3);
    }
    let n = 0; while (s.scene !== 'end' && n++ < 60) s = solve(s);
    assert.equal(s.scene, 'end', 'Partie ' + g);
  }
});
test('Beschädigte Spielstände werden abgelehnt', () => {
  for (const x of [null, {}, { ...G.fresh(), v: 2 }, { ...G.fresh(), scene: 'x' }, { ...G.fresh(), evidence: ['a'] }, { ...G.fresh(), snow: { lamp: 9 } }]) assert.ok(!G.valid(x));
});
test('Alle Texte liegen in drei Sprachen vor, Arabisch in arabischer Schrift', () => {
  const ar = /[\u0600-\u06ff]/, tri = (a, k) => { assert.equal(a.length, 3, k); a.forEach((t) => assert.ok(typeof t === 'string' && t.trim(), k)); if (a[2] !== '…') assert.match(a[2], ar, k); };
  for (const [k, ls] of Object.entries(T.LINES)) for (const l of ls) { if (l[0] === '@') { assert.equal(l.length, 2); continue; } assert.ok(T.NAMES[l[0]], k); tri(l.slice(1), k); }
  for (const o of [T.NAMES, T.DUEL_LINES, T.ANSWERS, T.ASK, T.SPOT_NAMES, T.UI]) for (const [k, a] of Object.entries(o)) tri(a, k);
  T.LAMP.forEach((a) => tri(a, 'lamp')); for (const [k, h] of Object.entries(T.HINTS)) h.forEach((a) => tri(a, k)); for (const [k, h] of Object.entries(T.EVIDENCE_TEXT)) h.forEach((a) => tri(a, k));
  for (const k of Object.keys(T.DUEL_LINES)) assert.ok(T.ANSWERS[G.TWISTS[k] || k], k);
});
test('Gelernte Antwort der Tante steht wörtlich in der Auswahl', () => {
  for (const k of Object.keys(T.ANSWERS).filter((x) => !G.FLOPS.includes(x))) for (let i = 0; i < 3; i++) assert.ok(T.LINES['du.teach.' + k][0][i + 1].replace(/[.”“»«]/g, '').includes(T.ANSWERS[k][i].replace(/\.$/, '').replace(/[.”“»«]/g, '')), k + i);
});
