import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/state.js';
import * as T from '../src/copy.js';

const seen = new Set(), run = (s, ...a) => a.reduce((x, y) => { const r = G.step(x, y); r.say.forEach((k) => seen.add(k)); return r.s; }, s);
const tap = (id) => ({ type: 'tap', id }), shake = { type: 'shake' }, start = { type: 'start' };
const begun = () => run(G.fresh(), start, { type: 'intro' });
const lamp = (level) => ({ type: 'lamp', level }), ask = (q) => ({ type: 'ask', q }), show = (e) => ({ type: 'show', e }), answer = (key) => ({ type: 'answer', key }), prove = (e) => ({ type: 'prove', e });
const toSnow = () => run(begun(), tap('moon'), tap('tracks'), shake, shake, tap('ice'), tap('king'), tap('snowman'), { type: 'intro' });
const toAunt = () => run(toSnow(), lamp(2), ask('where'), show('tracks'), lamp(1), ask('saw'), show('king'), lamp(2), ask('said'), show('file'), { type: 'intro' });
function solve(s) { // ein gezielter Zug Richtung Ende
  if (!s.intro) return run(s, { type: 'intro' });
  if (s.scene === 'square') { const g = G.goal(s); return g === 'tracks' ? run(s, tap('moon'), tap('tracks')) : g === 'file' ? run(s, s.ice < 2 ? shake : tap('ice')) : run(s, tap(g === 'king' ? 'king' : 'snowman')); }
  if (s.scene === 'snow') { const q = G.question(s); return s.snow.puddle ? run(s, shake) : s.snow.claim ? run(s, show(G.PROOF[q])) : run(s, lamp(2 - s.snow.warm), ask(q)); }
  if (s.scene === 'finale') return run(s, prove(G.CASE.find((e) => !s.proof.includes(e))));
  const d = s.duel; return d.found ? run(s, answer(G.TWISTS[d.line] || (d.known.includes(d.line) ? d.line : 'ask'))) : run(s, shake);
}
const finish = (s, max = 60) => { let n = 0; while (s.scene !== 'end' && n++ < max) s = solve(s); return [s, n]; };

test('Dorfplatz: drei Hinweise in jeder Reihenfolge, danach spricht man den Schneemann selbst an', () => {
  const parts = { t: [tap('moon'), tap('tracks')], i: [shake, shake, tap('ice')], k: [tap('king')] };
  for (const order of ['tik', 'tki', 'itk', 'ikt', 'kti', 'kit']) { const s = run(begun(), ...[...order].flatMap((c) => parts[c])); assert.equal(s.scene, 'square'); assert.equal(G.goal(s), 'suspect'); assert.equal(run(s, tap('snowman')).scene, 'snow', order); }
  assert.equal(run(begun(), tap('snowman')).scene, 'square');
});
test('Spuren brauchen tiefes Licht, der Eisblock rutscht in zwei Schritten', () => {
  assert.deepEqual(run(begun(), tap('tracks')).evidence, []);
  const s = run(begun(), shake); assert.equal(s.ice, 1); assert.deepEqual(run(s, tap('ice')).evidence, []); assert.deepEqual(run(s, shake, tap('ice')).evidence, ['file']);
});
test('Verhör: Reif schweigt, Tropfen gesteht alles, Reden wärmt, Zugluft und Schütteln kühlen', () => {
  let s = toSnow(); assert.equal(G.temper(s), -1); assert.deepEqual(G.step(s, ask('where')).say, ['sn.cold0']);
  assert.deepEqual(G.step(s, ask('saw')).say, [], 'Fragen bauen aufeinander auf');
  s = run(s, lamp(2)); assert.equal(G.temper(s), 0); s = run(s, ask('where')); assert.ok(s.snow.claim); assert.equal(G.temper(s), 1);
  for (const e of ['king', 'file']) { const r = G.step(s, show(e)); assert.deepEqual(r.say, ['sn.no.' + e]); assert.ok(r.s.snow.claim); }
  s = run(s, show('tracks'), lamp(1)); assert.equal(G.temper(s), 0); s = run(s, ask('saw'), show('king')); assert.equal(G.temper(s), -1);
  let m = run(toSnow(), lamp(3), ask('where'), ask('where')); assert.ok(m.snow.puddle); assert.deepEqual(G.step(m, ask('where')).say, []);
  const r = G.step(m, shake); assert.equal(r.s.snow.melt, 0); assert.ok(r.say.includes('sn.rebuilt')); assert.equal(toAunt().scene, 'aunt');
});
test('Tante: Schütteln löst die Karte, Fragen lehrt die Antwort, alte Antworten lösen die Wendung', () => {
  let s = toAunt(); assert.equal(G.goal(s), 'search'); assert.deepEqual(G.step(s, answer('ask')).say, []); s = run(s, shake); assert.ok(s.duel.found);
  for (const k of ['um', 'xmas']) { const r = G.step(s, answer(k)); assert.deepEqual(r.say, ['du.' + k]); assert.equal(r.s.duel.line, 'hard'); }
  let n = 0; while (s.scene === 'aunt' && n++ < 30) { assert.ok(G.answers(s).length <= 5); s = solve(s); }
  assert.equal(s.scene, 'finale'); assert.equal(n, 8); assert.deepEqual(s.evidence, G.EVIDENCE);
});
test('Finale: nur die drei passenden Beweise zählen', () => {
  let s = toAunt(); while (s.scene === 'aunt') s = solve(s); s = run(s, { type: 'intro' });
  assert.deepEqual(run(s, prove('file'), prove('king')).proof, []); s = run(s, prove('map'), prove('tracks')); assert.equal(s.scene, 'finale'); assert.equal(run(s, prove('statement')).scene, 'end');
});
test('Zufälliges Spiel: jeder erreichte Stand ist gültig, jede Ausgabe hat Text, kein Stand ist unlösbar', () => {
  seen.clear(); let seed = 7; const rnd = (n) => Math.floor((seed = (seed * 16807) % 2147483647) / 2147483647 * n);
  for (let g = 0; g < 400; g++) {
    let s = run(G.fresh(), start, { type: 'intro' }); for (let i = rnd(28); i > 0 && s.scene !== 'end'; i--) s = solve(s);
    for (let i = 0, m = rnd(300); i < m && s.scene !== 'end'; i++) {
      const spots = [...(G.SPOTS[s.scene] || []), 'gudrun'], all = [tap(spots[rnd(spots.length)]), lamp(rnd(4)), ask(G.QUESTIONS[rnd(3)]), show(G.CLUES[rnd(3)]), answer(G.answers(s)[rnd(G.answers(s).length)]), prove(G.EVIDENCE[rnd(5)]), { type: 'intro' }]; if (rnd(6) === 0) all.push(shake, shake);
      const r = G.step(s, all[rnd(all.length)]); s = r.s; for (const id of r.say) { assert.ok(T.LINES[id], id); seen.add(id); } assert.ok(G.valid(JSON.parse(JSON.stringify(s)))); if (G.goal(s)) assert.ok(T.HINTS[G.goal(s)].length === 3, G.goal(s));
    }
    assert.equal(finish(s)[0].scene, 'end', 'Partie ' + g);
  }
  assert.deepEqual(Object.keys(T.LINES).filter((k) => !seen.has(k)), [], 'unerreichbare Texte');
});
test('Spielstände des ersten Prototyps laufen ohne Neustart weiter', () => {
  const old = (o) => ({ v: 1, scene: 'square', intro: true, shakes: 2, moon: true, ice: 1, evidence: ['tracks'], gudrun: ['square'], coldN: 1, snow: { lamp: 0, melt: 0, puddle: false, got: [], rebuilt: false }, duel: { known: [], score: 0, turn: 0, line: 'hard' }, ...o });
  const E3 = ['tracks', 'file', 'king'], E4 = [...E3, 'statement'], sn = { lamp: 2, melt: 3, puddle: false, got: ['said', 'where'], rebuilt: true };
  for (const o of [old({}), old({ ice: 2, evidence: ['file', 'king'] }), old({ scene: 'snow', evidence: E3, snow: sn }), old({ scene: 'snow', evidence: E3, snow: { ...sn, melt: 4, puddle: true, got: [] } }), old({ scene: 'aunt', intro: false, evidence: E4 }),
    old({ scene: 'aunt', evidence: E4, duel: { known: ['hard', 'jumper', 'tired', 'changed'], score: 2, turn: 7, line: 'changed' } }), old({ scene: 'aunt', evidence: E4, duel: { known: ['hard', 'jumper'], score: 4, turn: 8, line: 'hard2' } }), old({ scene: 'finale', intro: false, evidence: G.EVIDENCE }), old({ scene: 'end', intro: false, evidence: G.EVIDENCE })]) {
    const s = G.migrate(o); assert.ok(G.valid(s), JSON.stringify(o)); assert.equal(s.scene, o.scene); assert.deepEqual(s.evidence, o.evidence); assert.equal(finish(s)[0].scene, 'end');
  }
  assert.ok(!G.valid(G.migrate({ v: 1, scene: 'x', snow: { got: [] }, duel: { known: [] }, evidence: [] })));
});
test('Beschädigte Spielstände werden abgelehnt', () => {
  for (const x of [null, {}, { ...G.fresh(), v: 3 }, { ...G.fresh(), scene: 'x' }, { ...G.fresh(), evidence: ['a'] }, { ...G.fresh(), snow: { lamp: 9 } }]) assert.ok(!G.valid(x));
});
test('Alle Texte liegen in drei Sprachen vor, Arabisch in arabischer Schrift', () => {
  const ar = /[\u0600-\u06ff]/, tri = (a, k) => { assert.equal(a.length, 3, k); a.forEach((t) => assert.ok(typeof t === 'string' && t.trim(), k)); if (a[2] !== '…' && (T.LANGS.includes('ar') || !['dina', 'tam'].includes(k))) assert.match(a[2], ar, k); }; // Namen einer rein deutschen Besetzung brauchen keine arabische Form
  for (const [k, ls] of Object.entries(T.LINES)) for (const l of ls) { if (l[0] === '@') { assert.equal(l.length, 2); continue; } assert.ok(T.NAMES[l[0]], k); tri(l.slice(1), k); }
  for (const o of [T.NAMES, T.DUEL_LINES, T.ANSWERS, T.ASK, T.SPOT_NAMES, T.UI]) for (const [k, a] of Object.entries(o)) tri(a, k);
  T.LAMP.forEach((a) => tri(a, 'lamp')); for (const [k, h] of Object.entries(T.HINTS)) h.forEach((a) => tri(a, k)); for (const [k, h] of Object.entries(T.EVIDENCE_TEXT)) h.forEach((a) => tri(a, k));
  for (const k of Object.keys(T.DUEL_LINES)) assert.ok(T.ANSWERS[G.TWISTS[k] || k], k);
});
test('Gelernte Antwort der Tante steht wörtlich in der Auswahl', () => {
  for (const k of Object.keys(T.ANSWERS).filter((x) => G.REMARKS.includes(x))) for (let i = 0; i < 3; i++) assert.ok(T.LINES['du.teach.' + k][0][i + 1].replace(/[.”“»«]/g, '').includes(T.ANSWERS[k][i].replace(/\.$/, '').replace(/[.”“»«]/g, '')), k + i);
});
