// Laufwege und Stürze in den echten Szenen: niemand steckt in Häusern, Baum, Möbeln, Wänden oder anderen Figuren.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build, SNEAK, AWAY } from '../src/scenes.js';
import { fresh, SPOTS } from '../src/state.js';
import * as N from '../src/nav.js';

let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const scene = (k, st = {}) => { const S = build[k](); S.sync({ ...fresh(), ...st }); return S; };
const mobile = (S) => Object.values(S.actors).filter((a) => !a.heavy && !a.wall);
const xz = (a) => [a.home.x, a.home.z], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const solo = (S, id, want) => N.moveAll(S.space, [{ id, from: xz(S.actors[id]), want, r: id === 'bucket' ? 0.24 : 0 }], N.standing(S.actors, [id]))[id];

test('Ausgangsplätze sind frei', () => {
  for (const k of ['square', 'snow', 'aunt', 'finale']) { const S = scene(k), all = Object.values(S.actors).filter((a) => !a.wall && a.home.y < 0.3);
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
test('Schütteln: 60 Stürze je Kugel, kaum ein Prüfpunkt steckt in Wand, Haus oder Nachbar', () => {
  for (const k of ['square', 'snow', 'aunt']) {
    const S = scene(k); let bad = 0, n = 0, hits = 0;
    for (let i = 0; i < 60; i++) { const done = [];
      for (const a of mobile(S)) { const h = a.h * a.root.scale.y, p = N.rehearse(S.space, { home: xz(a), h, r: Math.min(0.28, h * 0.24), base: a.home.y, rot: a.rot }, done, rnd); done.push(p); hits += p.hit; for (const f of p.track) for (const [x, y, z] of f) { n++; if (S.space.room(x, z, Math.max(0, y)) < -0.02) bad++; } } }
    console.log(`# ${k}: ${(bad / n * 100).toFixed(2)} % der Prüfpunkte im Hindernis, ${hits} Abpraller`); assert.ok(bad / n < 0.005, k);
  }
});
