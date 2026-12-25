// Laufwege und Stürze in den echten Szenen: niemand steckt in Häusern, Baum, Möbeln, Wänden oder anderen Figuren.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build, SNEAK, AWAY } from '../src/scenes.js';
import { OUT, IN, EXIT } from '../src/office.js';
import { fresh, SPOTS } from '../src/state.js';
import { PARTS, ride, when, BALL, BELT } from '../src/chain.js';
import { falling } from '../src/factory.js';
import * as N from '../src/nav.js';

let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const scene = (k, st = {}) => { const S = build[k](); S.sync({ ...fresh(), ...st }); return S; };
const room = { scene: 'office', intro: true, office: { ...fresh().office, roof: 2 } };
const works = (o = {}) => ({ scene: 'factory', intro: true, factory: { ...fresh().factory, ...o } }), open = works({ open: true });
const mobile = (S) => Object.values(S.actors).filter((a) => !a.heavy && !a.wall);
const xz = (a) => [a.home.x, a.home.z], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const solo = (S, id, want) => N.moveAll(S.space, [{ id, from: xz(S.actors[id]), want, r: id === 'bucket' ? 0.24 : 0 }], N.standing(S.actors, [id]))[id];

test('Ausgangsplätze sind frei', () => {
  for (const [k, st] of [['square'], ['snow'], ['aunt'], ['finale'], ['office'], ['office', room], ['factory', works()], ['factory', open]]) { const S = scene(k, st), all = Object.values(S.actors).filter((a) => !a.wall && a.home.y < 0.3);
    for (const a of all) { assert.ok(S.space.room(...xz(a)) >= 0.2, `${k} ${a.id} ${S.space.room(...xz(a)).toFixed(2)}`); for (const b of all) if (a !== b) assert.ok(dist(xz(a), xz(b)) >= N.girth(a) + N.girth(b) - 0.04, `${k} ${a.id}/${b.id} ${dist(xz(a), xz(b)).toFixed(2)}`); } }
});
test('Dorfplatz: 240 Gespräche in zufälliger Folge ohne Durchdringung', () => {
  let S; const ids = [...SPOTS.square, 'gudrun']; let worst = 0, longest = 0, meet = 0, walks = 0, slow = 0;
  for (let g = 0; g < 240; g++) {
    if (g % 15 === 0) S = scene('square', { ice: (g / 15) % 3 });
    const id = ids[Math.floor(rnd() * ids.length)], sp = S.spots.find((x) => x.id === id); if (sp.stay || id === 'rentier') continue;
    const m = N.around(sp, S.actors), still = N.standing(S.actors, m.list.map((x) => x.id)), t0 = performance.now(), ways = N.moveAll(S.space, m.list.map((x) => ({ ...x, from: xz(S.actors[x.id]) })), still), ws = Object.entries(ways); slow = Math.max(slow, performance.now() - t0);
    walks++; const before = worst; worst = 0;
    for (const [id, w] of ws) {
      assert.ok(!w.blocked, `${sp.id}: ${id} findet keinen Weg ${JSON.stringify([w.pts, still, m.list.map((x) => xz(S.actors[x.id]))])}`); longest = Math.max(longest, N.total(w));
      for (let t = 0; t <= N.total(w) + 0.05; t += 0.05) { const p = N.along(w, t); assert.ok(S.space.room(...p) >= 0.2, `${sp.id}: ${id} im Hindernis ${S.space.room(...p).toFixed(2)}`); for (const o of still) assert.ok(dist(p, o) >= o[2] + 0.18, `${sp.id}: ${id} in Figur ${(dist(p, o) - o[2]).toFixed(2)}`); for (const [k, v] of ws) if (k < id) worst = Math.max(worst, 0.46 - dist(p, N.along(v, t))); }
      const e = w.pts[w.pts.length - 1]; for (const [k, v] of ws) if (k < id) assert.ok(dist(e, v.pts[v.pts.length - 1]) >= 0.5, 'Endplätze'); assert.ok(dist(e, [sp.p.x, sp.p.z]) < (id === 'rentier' ? 2.4 : 2), `${sp.id}: ${id} steht zu weit weg ${dist(e, [sp.p.x, sp.p.z]).toFixed(2)}`);
    }
    if (worst > 0.12) meet++; worst = Math.max(worst, before);
    for (const [id, w] of ws) { const e = w.pts[w.pts.length - 1]; S.actors[id].home.x = e[0]; S.actors[id].home.z = e[1]; }
  }
  console.log(`# Gespräche ${walks}, mit enger Begegnung ${meet}, größte Überschneidung ${worst.toFixed(2)}, längster Weg ${longest.toFixed(1)} s, längste Rechnung ${slow.toFixed(0)} ms`); assert.ok(worst < 0.2, 'Begegnung unterwegs ' + worst.toFixed(2)); assert.ok(longest < 4.5, 'längster Weg ' + longest.toFixed(1));
});
test('Regieanweisungen: Eimer, Tante und Gans finden freie Wege', () => {
  const W = [[scene('snow'), 'bucket', [[0.42, 0.85]]], [scene('aunt'), 'aunt', [[-0.98, -0.35]]], [scene('finale'), 'gudrun', [...SNEAK.slice(1), AWAY]]];
  for (const [S, id, stops] of W) for (const to of stops) { const w = solo(S, id, to), e = w.pts[w.pts.length - 1]; assert.ok(!w.blocked, id); assert.ok(dist(e, to) < 0.35, `${id} ${e.map((v) => v.toFixed(2))} statt ${to}`); S.actors[id].home.x = e[0]; S.actors[id].home.z = e[1]; }
});
test('Kanzlei: alle drei gehen durch die Tür hinein, die Statue geht hinaus, niemand durch Wand, Tisch oder Figur', () => {
  const S = scene('office'), ids = ['dina', 'tam', 'rentier'], still = N.standing(S.actors, ids), ways = N.moveAll(S.space, ids.map((id) => ({ id, from: OUT[id], want: IN[id] })), still);
  const check = (id, w, still) => { assert.ok(!w.blocked, id); let through = false; for (let t = 0; t <= N.total(w) + 0.05; t += 0.03) { const p = N.along(w, t); assert.ok(S.space.room(...p) >= 0.2, `${id} im Hindernis ${S.space.room(...p).toFixed(2)}`); if (Math.abs(p[1] - 1.25) < 0.12 && Math.abs(p[0]) < 2.1) { through = true; assert.ok(Math.abs(p[0] - 0.55) < 0.32, `${id} durch die Tür ${p[0].toFixed(2)}`); } for (const o of still) assert.ok(Math.hypot(p[0] - o[0], p[1] - o[1]) >= o[2] + 0.18, id + ' in Figur'); } assert.ok(through, id); };
  let worst = 0; for (const id of ids) { check(id, ways[id], still); const e = ways[id].pts.at(-1); assert.ok(dist(e, IN[id]) < 0.35, `${id} ${e}`); for (const o of ids) if (o < id) for (let t = 0; t < 5; t += 0.05) worst = Math.max(worst, 0.46 - dist(N.along(ways[id], t), N.along(ways[o], t))); S.actors[id].home.x = e[0]; S.actors[id].home.z = e[1]; }
  assert.ok(worst < 0.12, 'Begegnung ' + worst.toFixed(2)); const g = solo(S, 'gudrun', EXIT); check('gudrun', g, N.standing(S.actors, ['gudrun'])); assert.ok(dist(g.pts.at(-1), EXIT) < 0.35);
  const law = S.actors.lawyer; assert.ok(S.space.room(law.home.x, law.home.z) >= 0.2); console.log(`# Einzug ${Math.max(...ids.map((id) => N.total(ways[id]))).toFixed(1)} s, größte Überschneidung ${worst.toFixed(2)}`);
});
test('Schütteln: 60 Stürze je Kugel, kaum ein Prüfpunkt steckt in Wand, Haus oder Nachbar', () => {
  for (const [k, st] of [['square'], ['snow'], ['aunt'], ['office'], ['office', room], ['factory', works()], ['factory', open]]) {
    const S = scene(k, st); let bad = 0, n = 0, hits = 0;
    let lying = 0, clash = 0; const chain = (f) => f.slice(1).flatMap((e, i) => [0, 0.5].map((q) => e.map((v, c) => v + (f[i][c] - v) * q)));
    for (let i = 0; i < 60; i++) { const falls = N.tumbleAll(S.space, S.actors, rnd, k === 'factory' && !st.factory.open ? falling() : []), heavy = Object.values(S.actors).filter((a) => a.heavy && !a.wall && a.home.y < 0.3).map((a) => [0.2, 0.5, 0.8].map((q) => [a.home.x, a.h * q, a.home.z]));
      for (const [, p] of falls) { hits += p.hit; for (const f of p.track) for (const [x, y, z] of f) { n++; if (S.space.room(x, z, Math.max(0, y)) < -0.02) bad++; } }
      falls.forEach(([, p], a) => { lying++; const me = chain(p.track[27]); if ([...falls.slice(0, a).map(([, o]) => chain(o.track[27])), ...heavy].some((o) => o.some((e) => me.some((m) => Math.hypot(m[0] - e[0], m[1] - e[1], m[2] - e[2]) < 0.2)))) clash++; }); }
    console.log(`# ${k}: liegend in einer anderen Figur ${clash} von ${lying}`); assert.ok(clash / lying < 0.02, k + ' liegt in Figur');
    console.log(`# ${k}: ${(bad / n * 100).toFixed(2)} % der Prüfpunkte im Hindernis, ${hits} Abpraller`); assert.ok(bad / n < 0.005, k);
  }
});
test('Fabrik: Die Kugel läuft in keinem der 64 Aufbauten durch Figuren, Kisten oder das Paket', () => {
  const S = scene('factory', open), K = ['', ...PARTS]; let near = 9;
  const solid = Object.values(S.actors).filter((a) => !a.wall && a.id !== 'gudrun').map((a) => [a.home.x, a.home.z, N.girth(a), a.home.y + a.h, a.id]), boxes = S.space.obs.slice(-5); assert.equal(boxes.length, 5);
  for (const a of K) for (const b of K) for (const c of K) { const r = ride([a, b, c]); for (let t = 0; t <= r.dur; t += 0.02) { const [x, y, z] = when(r, t);
    for (const [fx, fz, g, top, id] of solid) if (y - BALL < top) { const d = Math.hypot(x - fx, z - fz) - g - BALL; near = Math.min(near, d); assert.ok(d > 0, `${[a, b, c]} Kugel in ${id} bei ${t.toFixed(2)}`); }
    for (const o of boxes) if (y - BALL < o.top) assert.ok(Math.hypot(x - o.x, z - o.z) > o.hw * 1.42 + BALL, `${[a, b, c]} Kugel in Kiste`);
    const g = S.actors.gudrun.home; if (y < g.y + 0.92 && y > g.y) assert.ok(Math.abs(x - g.x) > 0.26 + BALL - 0.005 || Math.abs(z - g.z) > 0.24 + BALL, `${[a, b, c]} Kugel im Paket ${[x, y, z].map((v) => v.toFixed(2))}`);
    assert.ok(y >= BELT.y + BALL - 0.011 || x < -1.1, `${[a, b, c]} unter dem Band`); assert.ok(z > -2.08 && Math.abs(x) < 2.1, 'durch die Wand'); } }
  console.log(`# engster Abstand der Kugel zu einer Figur ${near.toFixed(2)}`);
});
test('Fabrik: Alle stehen fest auf ihrem Platz, nur das Paket fährt, und sein Weg auf dem Band ist frei', () => {
  const S = scene('factory', open), g = S.actors.gudrun; assert.ok(!S.movable); const from = g.home.x; S.act('leave'); for (let i = 0; i < 80; i++) { S.update(0.05); for (const a of Object.values(S.actors)) if (!a.wall && a !== g) assert.ok(Math.hypot(a.home.x - g.home.x, a.home.z - g.home.z) > N.girth(a) + 0.3, a.id); }
  assert.ok(g.home.x < from - 2.5); assert.equal(g.home.z, BELT.z); for (const o of S.space.obs.slice(-5)) assert.ok(o.z - o.hw * 1.42 > BELT.z + 0.24, 'Kiste ragt aufs Band');
});
test('Fabrik: Fallende Pakete treffen beim Landen weder Figuren noch einander', () => {
  const S = scene('factory', open), all = Object.values(S.actors).filter((a) => !a.wall && a.home.y < 0.3), end = falling().map((f) => f.at(-1));
  for (const f of end) for (const [x, , z] of f) for (const a of all) assert.ok(Math.hypot(x - a.home.x, z - a.home.z) > N.girth(a), a.id);
  end.forEach((f, i) => end.slice(0, i).forEach((o) => assert.ok(Math.hypot(f[0][0] - o[0][0], f[0][2] - o[0][2]) > 0.4 || Math.abs(f[0][1] - o[0][1]) > 0.2, 'Pakete ineinander')));
});
