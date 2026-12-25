import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/state.js';
import * as T from '../src/copy.js';
import { PARTS, TILES, SLIP, trace, ride } from '../src/chain.js';

const seen = new Set(), run = (s, ...a) => a.reduce((x, y) => { const r = G.step(x, y); r.say.forEach((k) => seen.add(k)); return r.s; }, s);
const tap = (id) => ({ type: 'tap', id }), shake = { type: 'shake' }, start = { type: 'start' };
const begun = () => run(G.fresh(), start, { type: 'intro' });
const lamp = (level) => ({ type: 'lamp', level }), ask = (q) => ({ type: 'ask', q }), show = (e) => ({ type: 'show', e }), answer = (key) => ({ type: 'answer', key }), prove = (e) => ({ type: 'prove', e }), quiz = (q) => ({ type: 'quiz', q }), open = (d) => ({ type: 'open', d }), part = (i, k) => ({ type: 'part', i, k }), brick = (k) => ({ type: 'brick', k }), fix = (w) => ({ type: 'fix', with: w });
const toSnow = () => run(begun(), tap('moon'), tap('tracks'), shake, shake, tap('ice'), tap('king'), tap('snowman'), { type: 'intro' });
const toAunt = () => run(toSnow(), lamp(2), ask('where'), show('tracks'), lamp(1), ask('saw'), show('king'), lamp(2), ask('said'), show('file'), { type: 'intro' });
const RIGHT = ['ramp', 'spring', 'belt'], BUILDS = ['', ...PARTS].flatMap((a) => ['', ...PARTS].flatMap((b) => ['', ...PARTS].map((c) => [a, b, c])));
function solve(s) { // ein gezielter Zug Richtung Ende
  if (!s.intro) return run(s, { type: 'intro' });
  if (s.scene === 'square') { const g = G.goal(s); return g === 'tracks' ? run(s, tap('moon'), tap('tracks')) : g === 'file' ? run(s, s.ice < 2 ? shake : tap('ice')) : run(s, tap(g === 'king' ? 'king' : 'snowman')); }
  if (s.scene === 'snow') { const q = G.question(s); return s.snow.puddle ? run(s, shake) : s.snow.claim ? run(s, show(G.PROOF[q])) : run(s, lamp(2 - s.snow.warm), ask(q)); }
  if (s.scene === 'finale') return run(s, prove(G.CASE.find((e) => !s.proof.includes(e))));
  if (s.scene === 'office') { const o = s.office; return !G.inside(s) ? run(s, o.roof ? tap('roof') : shake) : o.file ? run(s, fix('icing')) : o.asked.length === 3 ? run(s, open(G.RIGHT)) : run(s, o.dirty ? shake : quiz(G.TOPICS.find((q) => !o.asked.includes(q)))); }
  if (s.scene === 'factory') { const f = s.factory, i = RIGHT.findIndex((k, j) => f.set[j] !== k); return !f.open ? run(s, shake) : f.label ? run(s, tap('switch')) : i >= 0 ? run(s, part(i, RIGHT[i])) : run(s, shake); }
  if (s.scene === 'chimney') { const { at, steps } = s.chimney, bad = steps.findIndex((k, i) => k !== G.NIGHT[i]); return at === 1 ? run(s, tap('f' + G.FLAPS.indexOf('office'))) : at === 2 ? run(s, tap('f' + G.FLAPS.indexOf('snow'))) : at === 4 ? run(s, brick(bad >= 0 ? steps[bad] : G.NIGHT[steps.length])) : run(s, shake); }
  const d = s.duel; return d.found ? run(s, answer(G.TWISTS[d.line] || (d.known.includes(d.line) ? d.line : 'ask'))) : run(s, shake);
}
const finish = (s, max = 110) => { let n = 0; while (s.scene !== 'end' && n++ < max) s = solve(s); return [s, n]; };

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
  assert.equal(s.scene, 'finale'); assert.equal(n, 8); assert.deepEqual(s.evidence, G.BOARD);
});
test('Finale: nur die drei passenden Beweise zählen', () => {
  let s = toAunt(); while (s.scene === 'aunt') s = solve(s); s = run(s, { type: 'intro' });
  assert.deepEqual(run(s, prove('file'), prove('king')).proof, []); s = run(s, prove('map'), prove('tracks')); assert.equal(s.scene, 'finale'); s = run(s, prove('statement')); assert.equal(s.scene, 'office'); assert.equal(G.goal(s), 'roof'); assert.ok(!s.intro);
});
const toYard = () => { let s = toAunt(); while (s.scene !== 'office') s = solve(s); return run(s, { type: 'intro' }); }, toRoom = () => run(toYard(), shake, tap('roof'), { type: 'intro' });
test('Kanzlei: Das Dach löst sich nur durch Schütteln, drinnen gibt es andere Stellen als draußen', () => {
  let s = toYard(); assert.deepEqual(G.step(s, tap('roof')).say, ['of.roof0']); assert.equal(run(s, tap('roof')).office.roof, 0); assert.deepEqual(G.step(s, tap('lawyer')).say, []);
  s = run(s, shake); assert.equal(s.office.roof, 1); const r = G.step(s, tap('roof')); assert.ok(G.inside(r.s)); assert.ok(!r.s.intro); s = run(r.s, { type: 'intro' }); assert.ok(s.office.dirty); assert.equal(G.goal(s), 'crumbs'); assert.deepEqual(G.step(s, tap('door')).say, []);
});
test('Kanzlei: Alte Krümel verdecken neue Lügen, jede Fragenfolge führt zu genau einer Schublade', () => {
  const s0 = toRoom(); assert.deepEqual(run(s0, quiz('row')).office.asked, []);
  for (const order of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) { let s = s0, shakes = 0;
    for (const i of order) { const q = G.TOPICS[i]; if (s.office.dirty) { s = run(s, shake); shakes++; } assert.deepEqual(G.step(s, open(G.RIGHT)).say, [], 'erst alle drei Fragen'); s = run(s, quiz(q)); assert.equal(s.office.dirty, G.LIES.includes(q)); assert.equal(T.LINES['of.ask.' + q].some((l) => l[1] === 'crumbs'), G.LIES.includes(q), 'Krümel im Bild genau bei Lügen'); }
    assert.ok(shakes >= 2); assert.equal(G.goal(s), 'drawer'); }
  const other = { top: 'bottom', bottom: 'top', heart: 'star', star: 'heart', red: 'white', white: 'red' }, want = G.TOPICS.map((q) => G.LIES.includes(q) ? other[G.SAID[q]] : G.SAID[q]);
  assert.deepEqual(G.DRAWERS.map((d, i) => d.join() === want.join() ? i : -1).filter((i) => i >= 0), [G.RIGHT]); assert.equal(new Set(G.DRAWERS.map((d) => d.join())).size, 8);
  assert.equal(G.DRAWERS.findIndex((d) => d.join() === G.TOPICS.map((q) => G.SAID[q]).join()), 5, 'wörtlich geglaubt: eigener Gag'); assert.deepEqual(T.HINTS.drawer[2][0], 'Oben, Herz, weiß.');
});
test('Kanzlei: falsche Schubladen und Klebstoffe kosten nichts, Zuckerguss beendet das Level', () => {
  let s = toRoom(); while (s.office.asked.length < 3) s = solve(s);
  for (let d = 0; d < 8; d++) if (d !== G.RIGHT) { const r = G.step(s, open(d)); assert.deepEqual(r.say, ['of.d' + d]); assert.deepEqual(r.s, s); }
  s = run(s, open(G.RIGHT)); assert.equal(G.goal(s), 'arm'); for (const w of ['bandage', 'snow', 'wax']) assert.deepEqual(run(s, fix(w)), s);
  s = run(s, shake); assert.ok(s.office.file); s = run(s, fix('icing')); assert.equal(s.scene, 'factory'); assert.ok(!s.intro); assert.deepEqual(s.evidence, [...G.BOARD, 'slip']); assert.ok(G.valid(s));
});
const toFactory = () => { let s = toRoom(); while (s.scene !== 'factory') s = solve(s); return run(s, { type: 'intro' }); };
test('Wachtmeister trägt in Kanzlei, Fabrik und Kamin je genau einen Verband mehr als davor', () => { for (let shakes = 0; shakes < 9; shakes++) { const n = (scene) => G.injuries({ scene, shakes }); assert.equal(n('office'), n('finale') + 1); assert.equal(n('factory'), n('office') + 1); assert.equal(n('chimney'), n('factory') + 1); assert.equal(n('end'), n('chimney')); assert.ok(n('end') <= 9); } });
test('Fabrik: Der Turm fällt nur durch Schütteln, vorher lässt sich nichts bauen', () => {
  const s = toFactory(); assert.equal(G.goal(s), 'tower'); assert.deepEqual(run(s, part(0, 'ramp')), s); assert.deepEqual(G.step(s, tap('board')).say, ['fa.board0']);
  const r = G.step(s, shake); assert.deepEqual(r.say.filter((k) => k.startsWith('fa.')), ['fa.open']); assert.ok(r.s.factory.open); assert.equal(r.s.factory.runs, 0); assert.equal(G.goal(r.s), 'chain');
});
test('Fabrik: von 64 Aufbauten stimmt genau einer, jeder andere hat einen Grund und eigenen Text, nichts geht verloren', () => {
  const s0 = run(toFactory(), shake), whys = new Set(); let right = 0;
  for (const set of BUILDS) {
    const t = trace(set), s = run(s0, ...set.map((k, i) => part(i, k))); assert.deepEqual(s.factory.set, set); assert.deepEqual(G.step(s, tap('switch')).s.factory, s.factory); assert.equal(G.step(s, tap('switch')).s.scene, 'factory');
    const r = G.step(s, shake), id = 'fa.' + t.why + (t.why === 'gap' ? t.stop : ''); whys.add(id); assert.ok(r.say.includes(id), id); assert.ok(T.LINES[id], id); assert.deepEqual(r.s.factory.set, set, 'Aufbau bleibt stehen'); assert.equal(r.s.factory.runs, 1); assert.equal(r.s.factory.label, t.why === 'right'); assert.ok(G.valid(r.s));
    t.rows.forEach((row, i) => assert.equal(t.hit[i], TILES[i][row])); if (t.why === 'right') { right++; assert.deepEqual(set, RIGHT); assert.deepEqual(t.hit, SLIP); } else if (t.stop === 3) assert.notDeepEqual(t.hit, SLIP);
    const w = ride(set); assert.ok(w.dur < 7, 'Lauf dauert ' + w.dur); assert.equal(w.cues.some((c) => c[1] === 'stamp'), t.stop === 3); assert.deepEqual(w.cues.filter((c) => c[1] === 'ding').map((c) => c[3]), t.rows); for (let i = 1; i < w.pts.length; i++) assert.ok(w.pts[i][0] >= w.pts[i - 1][0]);
  }
  assert.equal(right, 1); assert.deepEqual([...whys].sort(), ['fa.back', 'fa.easter', 'fa.gap0', 'fa.gap1', 'fa.gap2', 'fa.law', 'fa.low', 'fa.noon', 'fa.north', 'fa.plant', 'fa.right', 'fa.top']);
});
test('Fabrik: Antippen wechselt durch alle Teile, erst Dunkelheit zeigt das Licht, danach folgt der Kamin', () => {
  let s = run(toFactory(), shake); const seenParts = []; for (let i = 0; i < 4; i++) { s = run(s, part(1)); seenParts.push(s.factory.set[1]); } assert.deepEqual(seenParts, [...PARTS, '']);
  s = run(s, ...RIGHT.map((k, i) => part(i, k)), shake); assert.ok(s.factory.label); assert.equal(G.goal(s), 'glow'); assert.deepEqual(run(s, part(0, 'belt')).factory, s.factory, 'nach dem Etikett bleibt der Aufbau'); assert.deepEqual(G.step(s, tap('gudrun')).say, ['fa.knock']);
  s = run(s, shake); assert.ok(s.factory.label); s = run(s, tap('switch')); assert.equal(s.scene, 'chimney'); assert.ok(!s.intro); assert.equal(s.chimney.at, 0); assert.ok(G.valid(s)); assert.match(T.HINTS.chain[2][0], /Rampe.*Feder.*Band/);
});
const toChimney = (at = 0) => { let s = toFactory(); while (s.scene !== 'chimney' || !s.intro || s.chimney.at < at) s = solve(s); return s; }, orders = (l) => l.length ? l.flatMap((x) => orders(l.filter((y) => y !== x)).map((o) => [x, ...o])) : [[]];
test('Kamin: Unter dem Ruß gibt es noch keine Klappen, nur Schütteln legt sie frei', () => {
  const s = toChimney(); assert.equal(G.goal(s), 'soot'); assert.ok(!G.spotsOf(s).includes('f0')); assert.deepEqual(G.step(s, tap('f3')).say, []); assert.deepEqual(G.step(s, tap('santa')).say, ['ch.santa0']); assert.deepEqual(run(s, brick('shake')), s);
  const r = G.step(s, shake); assert.equal(r.s.chimney.at, 1); assert.deepEqual(r.say.filter((k) => k.startsWith('ch.')), ['ch.open']); assert.equal(G.goal(r.s), 'butter');
});
test('Kamin: Die Butter liegt nur in der Kanzlei und wird nur an der Verhörlampe weich, falsche Klappen kosten nichts', () => {
  let s = toChimney(1); for (const [i, k] of G.FLAPS.entries()) if (k !== 'office') { const r = G.step(s, tap('f' + i)); assert.deepEqual(r.say, ['ch.look.' + k]); assert.deepEqual(r.s, s); }
  assert.deepEqual(G.step(s, shake).s.chimney, s.chimney); s = run(s, tap('f3')); assert.equal(G.goal(s), 'warm');
  for (const [i, k] of G.FLAPS.entries()) if (k !== 'snow') { const r = G.step(s, tap('f' + i)); assert.deepEqual(r.say, ['ch.warm.' + k]); assert.deepEqual(r.s, s); }
  assert.equal(G.step(s, shake).s.chimney.at, 2, 'harte Butter rutscht nicht'); s = run(s, tap('f0')); assert.equal(G.goal(s), 'slip'); assert.deepEqual(G.step(s, tap('f1')).say, ['ch.later']); s = run(s, shake); assert.equal(G.goal(s), 'bricks'); assert.ok(!s.evidence.includes('witness'));
});
test('Kamin: Von 24 Reihenfolgen stimmt genau eine, jede andere hat einen Grund und behält den richtigen Anfang', () => {
  const s0 = toChimney(4); let right = 0; const why = new Set(); assert.notDeepEqual(G.PILE, G.NIGHT, 'die Steine liegen nicht schon richtig');
  for (const o of orders(G.PILE)) { let s = run(s0, ...o.slice(0, 3).map(brick)); assert.deepEqual(s.chimney.steps, o.slice(0, 3)); assert.equal(s.chimney.at, 4); assert.ok(G.valid(s)); const r = G.step(s, brick(o[3])), bad = G.slip(o); assert.ok(r.fx.includes('try:' + o)); assert.ok(G.valid(r.s));
    if (bad < 0) { right++; assert.deepEqual(o, G.NIGHT); assert.equal(r.s.chimney.at, 5); assert.ok(r.s.evidence.includes('witness')); assert.deepEqual(r.say, ['ch.climb']); }
    else { assert.equal(r.s.chimney.at, 4); assert.deepEqual(r.s.chimney.steps, G.NIGHT.slice(0, bad)); assert.deepEqual(r.say, ['ch.no.' + o[bad]]); why.add(o[bad]); assert.ok(!r.s.evidence.includes('witness')); } }
  assert.equal(right, 1); assert.deepEqual([...why].sort(), ['away', 'fall', 'steps']); const s = run(s0, brick('shake'), brick('fall'), brick('steps')); assert.deepEqual(run(s, brick('fall')).chimney.steps, ['shake'], 'ein Stein kommt mit allem darüber heraus'); assert.deepEqual(run(s, shake).chimney.steps, []);
});
test('Kamin: Erst Schütteln sprengt den Schneedeckel, das Paket bleibt zu, der Schluss weist auf den Schlitten', () => {
  let s = toChimney(5); assert.equal(G.goal(s), 'plop'); for (const id of ['santa', 'f0', 'fire', 'sleigh', 'rentier', 'gudrun']) assert.equal(run(s, tap(id)).chimney.at, 5, id); const r = G.step(s, shake); s = r.s; assert.equal(s.scene, 'end'); assert.ok(r.say.includes('ch.out')); assert.ok(G.valid(s)); assert.deepEqual([...s.evidence].sort(), [...G.EVIDENCE].sort()); assert.match(T.UI.endText[0], /Schlitten.*bleibt zu.*alle Schneekugeln/);
});
test('Spielstände der vierten Fassung laufen weiter, vom Ende aus im Kamin', () => {
  const v4 = (s) => { const { chimney, ...o } = structuredClone(s); return { ...o, v: 4 }; }; let s = begun(), n = 0;
  while (s.scene !== 'chimney') { const m = G.migrate(v4(s)); assert.ok(G.valid(m)); assert.deepEqual(m, s); s = solve(s); n++; }
  const old = { ...v4(s), scene: 'end', intro: false, gudrun: ['square', 'factory'] }, m = G.migrate(JSON.parse(JSON.stringify(old))); assert.ok(n > 30); assert.ok(G.valid(m)); assert.equal(m.scene, 'chimney'); assert.equal(m.shakes, old.shakes); assert.deepEqual(m.evidence, old.evidence); assert.deepEqual(m.gudrun, old.gudrun); assert.deepEqual(m.factory, old.factory);
  assert.deepEqual(G.step(m, { type: 'intro' }).say, ['ch.intro']); assert.equal(finish(m)[0].scene, 'end');
});
test('Spielstände der dritten Fassung laufen weiter, vom Ende aus in der Geschenkefabrik', () => {
  const v3 = (s) => { const { factory, chimney, ...o } = structuredClone(s); return { ...o, v: 3 }; }; let s = begun(), n = 0;
  while (s.scene !== 'factory') { const m = G.migrate(v3(s)); assert.ok(G.valid(m)); assert.deepEqual(m, s); s = solve(s); n++; }
  const old = { ...v3(s), scene: 'end', intro: false, gudrun: ['square', 'office'] }, m = G.migrate(JSON.parse(JSON.stringify(old))); assert.ok(n > 25); assert.ok(G.valid(m)); assert.equal(m.scene, 'factory'); assert.equal(m.shakes, old.shakes); assert.deepEqual(m.evidence, old.evidence); assert.deepEqual(m.gudrun, old.gudrun);
  assert.deepEqual(G.step(m, { type: 'intro' }).say, ['fa.intro']); assert.equal(finish(m)[0].scene, 'end');
});
test('Spielstände der zweiten Fassung laufen weiter, auch vom bisherigen Ende aus', () => {
  const v2 = (s) => { const { office, factory, chimney, ...o } = structuredClone(s); return { ...o, v: 2 }; }; let s = begun(), n = 0;
  while (s.scene !== 'office') { const m = G.migrate(v2(s)); assert.ok(G.valid(m)); assert.deepEqual(m, s); s = solve(s); n++; }
  const old = { ...v2(s), scene: 'end', intro: false, gudrun: ['square', 'snow', 'aunt'] }, m = G.migrate(JSON.parse(JSON.stringify(old))); assert.ok(n > 15); assert.ok(G.valid(m)); assert.equal(m.scene, 'office'); assert.equal(m.shakes, old.shakes); assert.deepEqual(m.evidence, G.BOARD); assert.deepEqual(m.gudrun, old.gudrun);
  assert.deepEqual(G.step(m, { type: 'intro' }).say, ['of.intro']); assert.equal(finish(m)[0].scene, 'end');
});
test('Zufälliges Spiel: jeder erreichte Stand ist gültig, jede Ausgabe hat Text, kein Stand ist unlösbar', () => {
  seen.clear(); let seed = 7; const rnd = (n) => Math.floor((seed = (seed * 16807) % 2147483647) / 2147483647 * n);
  for (let g = 0; g < 1200; g++) {
    let s = run(G.fresh(), start, { type: 'intro' }); for (let i = rnd(68); i > 0 && s.scene !== 'end'; i--) s = solve(s);
    for (let i = 0, m = rnd(320); i < m && s.scene !== 'end'; i++) {
      const spots = [...(G.spotsOf(s) || []), 'gudrun'], all = [tap(spots[rnd(spots.length)]), lamp(rnd(4)), ask(G.QUESTIONS[rnd(3)]), show(G.CLUES[rnd(3)]), answer(G.answers(s)[rnd(G.answers(s).length)]), prove(G.EVIDENCE[rnd(7)]), quiz(G.TOPICS[rnd(3)]), open(rnd(8)), fix(G.FIXES[rnd(4)]), part(rnd(3)), part(rnd(3), PARTS[rnd(3)]), brick(G.PILE[rnd(4)]), brick(G.PILE[rnd(4)]), { type: 'intro' }]; if (rnd(6) === 0) all.push(shake, shake);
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
    old({ scene: 'aunt', evidence: E4, duel: { known: ['hard', 'jumper', 'tired', 'changed'], score: 2, turn: 7, line: 'changed' } }), old({ scene: 'aunt', evidence: E4, duel: { known: ['hard', 'jumper'], score: 4, turn: 8, line: 'hard2' } }), old({ scene: 'finale', intro: false, evidence: G.BOARD }), old({ scene: 'end', intro: false, evidence: G.BOARD })]) {
    const s = G.migrate(o); assert.ok(G.valid(s), JSON.stringify(o)); assert.equal(s.scene, o.scene === 'end' ? 'office' : o.scene); assert.deepEqual(s.evidence, o.evidence); assert.equal(finish(s)[0].scene, 'end');
  }
  assert.ok(!G.valid(G.migrate({ v: 1, scene: 'x', snow: { got: [] }, duel: { known: [] }, evidence: [] })));
});
test('Kugelauswahl: jede Kugel beginnt gültig und ist lösbar, der weiteste Stand wächst beim Spielen nie rückwärts', () => {
  let s = begun(), n = 0, r = G.reach(s); assert.equal(G.reach(G.fresh()), -1);
  while (s.scene !== 'end' && n++ < 120) { s = solve(s); assert.ok(G.reach(s) >= r, `${s.scene} ${r} -> ${G.reach(s)}`); r = G.reach(s); }
  s.gudrun = ['square', 'factory']; for (const [i, k] of G.GLOBES.entries()) { const e = G.enter(k, s); assert.ok(G.valid(JSON.parse(JSON.stringify(e))), k); assert.equal(e.scene, k); assert.ok(!e.intro); assert.ok(G.reach(e) >= i * 1000 && G.reach(e) < (i + 1) * 1000); assert.deepEqual(e.gudrun, s.gudrun); assert.ok(e.evidence.every((x) => G.EVIDENCE.includes(x))); assert.equal(finish(e, 120)[0].scene, 'end', k); assert.ok(T.UI['p_' + k]); }
  assert.deepEqual(s.gudrun, ['square', 'factory']);
});
test('Beschädigte Spielstände werden abgelehnt', () => {
  for (const x of [null, {}, { ...G.fresh(), v: 6 }, { ...G.fresh(), chimney: null }, { ...G.fresh(), chimney: { at: 1, steps: [] } }, { ...G.fresh(), scene: 'chimney' }, { ...toChimney(4), chimney: { at: 4, steps: ['shake', 'shake'] } }, { ...toChimney(4), chimney: { at: 4, steps: ['ruß'] } }, { ...toChimney(4), chimney: { at: 7, steps: [] } }, { ...toChimney(5), evidence: G.BOARD }, { ...toChimney(5), scene: 'end' }, { ...G.fresh(), factory: null }, { ...G.fresh(), scene: 'factory' }, { ...G.fresh(), factory: { ...G.fresh().factory, label: true } }, { ...G.fresh(), factory: { ...G.fresh().factory, set: ['ramp', '', ''] } }, { ...G.fresh(), factory: { ...G.fresh().factory, open: true, set: ['rad', '', ''] } }, { ...G.fresh(), scene: 'end' }, { ...G.fresh(), office: null }, { ...G.fresh(), office: { ...G.fresh().office, file: true } }, { ...G.fresh(), scene: 'x' }, { ...G.fresh(), evidence: ['a'] }, { ...G.fresh(), snow: { lamp: 9 } }]) assert.ok(!G.valid(x));
});
test('Alle Texte liegen in drei Sprachen vor, Arabisch in arabischer Schrift', () => {
  const ar = /[\u0600-\u06ff]/, tri = (a, k) => { assert.equal(a.length, 3, k); a.forEach((t) => assert.ok(typeof t === 'string' && t.trim(), k)); if (a[2] !== '…' && (T.LANGS.includes('ar') || !['dina', 'tam'].includes(k))) assert.match(a[2], ar, k); }; // Namen einer rein deutschen Besetzung brauchen keine arabische Form
  for (const [k, ls] of Object.entries(T.LINES)) for (const l of ls) { if (l[0] === '@') { assert.equal(l.length, 2); continue; } assert.ok(T.NAMES[l[0]], k); tri(l.slice(1), k); }
  for (const o of [T.NAMES, T.DUEL_LINES, T.ANSWERS, T.ASK, T.SPOT_NAMES, T.UI, T.QUIZ, T.MARK, T.FIX, T.PART, T.BRICK]) for (const [k, a] of Object.entries(o)) tri(a, k);
  T.LAMP.forEach((a) => tri(a, 'lamp')); for (const [k, h] of Object.entries(T.SLIP)) h.forEach((a) => tri(a, k)); for (const [k, h] of Object.entries(T.HINTS)) h.forEach((a) => tri(a, k)); for (const [k, h] of Object.entries(T.EVIDENCE_TEXT)) h.forEach((a) => tri(a, k));
  for (const k of Object.keys(T.DUEL_LINES)) assert.ok(T.ANSWERS[G.TWISTS[k] || k], k);
});
test('Gelernte Antwort der Tante steht wörtlich in der Auswahl', () => {
  for (const k of Object.keys(T.ANSWERS).filter((x) => G.REMARKS.includes(x))) for (let i = 0; i < 3; i++) assert.ok(T.LINES['du.teach.' + k][0][i + 1].replace(/[.”“»«]/g, '').includes(T.ANSWERS[k][i].replace(/\.$/, '').replace(/[.”“»«]/g, '')), k + i);
});
