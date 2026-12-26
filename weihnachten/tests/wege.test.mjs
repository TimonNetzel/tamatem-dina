// Laufwege und Stürze in den echten Szenen: niemand steckt in Häusern, Baum, Möbeln, Wänden oder anderen Figuren.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build, SNEAK, AWAY } from '../src/scenes.js';
import { OUT, IN, EXIT } from '../src/office.js';
import { fresh, SPOTS } from '../src/state.js';
import { PARTS, ride, when, BALL, BELT } from '../src/chain.js';
import { falling } from '../src/factory.js';
import * as C from '../src/chimney.js';
import * as L from '../src/sleigh.js';
import * as V from '../src/slide.js';
import { Box3, Vector3 } from 'three';
import * as N from '../src/nav.js';
import * as E from '../src/eve.js';
import { CHAIN } from '../src/links.js';

let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const scene = (k, st = {}) => { const S = build[k](); S.sync({ ...fresh(), ...st }); return S; };
const room = { scene: 'office', intro: true, office: { ...fresh().office, roof: 2 } };
const works = (o = {}) => ({ scene: 'factory', intro: true, factory: { ...fresh().factory, ...o } }), open = works({ open: true });
const flue = (at) => ({ scene: 'chimney', intro: true, chimney: { at, steps: [] } }), sled = (o = {}) => ({ scene: 'ride', intro: true, ride: { ...fresh().ride, ...o } });
const hung = (o = {}) => { const at = o.at ?? 0; return { scene: o.way ? 'feast' : 'eve', intro: true, eve: { at, hooks: at ? CHAIN.flat() : Array(8).fill(''), lit: Array(4).fill(at > 0), sel: 0, way: '', ...o } }; };
const EVES = [['eve', hung()], ['eve', hung({ at: 3 })], ['eve', hung({ at: 4 })], ...['south', 'aunt', 'duty'].map((way) => ['feast', hung({ at: 4, way })])];
const mobile = (S) => Object.values(S.actors).filter((a) => !a.heavy && !a.wall);
const xz = (a) => [a.home.x, a.home.z], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const solo = (S, id, want) => N.moveAll(S.space, [{ id, from: xz(S.actors[id]), want, r: id === 'bucket' ? 0.24 : 0 }], N.standing(S.actors, [id]))[id];

test('Ausgangsplätze sind frei', () => {
  for (const [k, st] of [['square'], ['snow'], ['aunt'], ['finale'], ['office'], ['office', room], ['factory', works()], ['factory', open], ['chimney', flue(0)], ['chimney', flue(4)], ['ride', sled()], ['ride', sled({ at: 2 })], ...EVES]) { const S = scene(k, st), all = Object.values(S.actors).filter((a) => !a.wall && !(k === 'ride' && ['santa', 'gudrun'].includes(a.id)) && (k === 'ride' || a.home.y < 0.3) && !(['eve', 'feast'].includes(k) && a.home.y > 0)); /* wer im Schlitten sitzt oder auf der Spitze, steht nicht im Schnee */
    for (const a of all) { if (k === 'ride' && a.heavy) continue; /* im Geschirr */ if (k === 'chimney' && a.id === 'gudrun') continue; /* steckt im Schacht */ assert.ok(S.space.room(...xz(a)) >= 0.2, `${k} ${a.id} ${S.space.room(...xz(a)).toFixed(2)}`); for (const b of all) if (a !== b) assert.ok(dist(xz(a), xz(b)) >= N.girth(a) + N.girth(b) - 0.04, `${k} ${a.id}/${b.id} ${dist(xz(a), xz(b)).toFixed(2)}`); } }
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
  for (const [k, st] of [['square'], ['snow'], ['aunt'], ['office'], ['office', room], ['factory', works()], ['factory', open], ['chimney', flue(0)], ['chimney', flue(3)], ['chimney', flue(4)], ['ride', sled()], ['ride', sled({ at: 2 })], ...EVES]) {
    const S = scene(k, st); if (k === 'chimney' && st.chimney.at === 3) { S.onShake({ chimney: { at: 4 } }); S.sync({ ...fresh(), ...flue(4) }, true); assert.equal(S.moving().length, 5, 'Sack und vier Steine'); } if (k === 'eve') assert.equal(N.tumbleAll(S.space, S.actors, rnd, []).length, st.eve.at < 4 ? 6 : 8); if (k === 'ride') assert.equal(N.tumbleAll(S.space, S.actors, rnd, []).length, st.ride.at ? 2 : 3); let bad = 0, n = 0, hits = 0;
    let lying = 0, clash = 0; const chain = (f) => f.slice(1).flatMap((e, i) => [0, 0.5].map((q) => e.map((v, c) => v + (f[i][c] - v) * q)));
    for (let i = 0; i < 60; i++) { const falls = N.tumbleAll(S.space, S.actors, rnd, k === 'factory' && !st.factory.open ? falling() : S.moving?.() || []), heavy = Object.values(S.actors).filter((a) => a.heavy && !a.wall && a.home.y < 0.3 && !['ride', 'eve', 'feast'].includes(k) || a.heavy && ['eve', 'feast'].includes(k) && a.id === 'gudrun' && a.home.y === 0).map((a) => [0.2, 0.5, 0.8].map((q) => [a.home.x, a.h * q, a.home.z]));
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
test('Kamin: Sack, Steine, Weihnachtsmann und Paket bewegen sich frei an Figuren, Schacht und Glas vorbei', () => {
  const S = scene('chimney', flue(4)), people = ['dina', 'tam', 'rentier'].map((id) => S.actors[id]), { SHAFT: W, STAND, TOP } = C, glass = (p, t) => assert.ok(Math.hypot(p[0], p[1] - 1.45, p[2]) < 3.75, t + ' durchs Glas ' + p.map((v) => v.toFixed(2)));
  const inside = (p, r, h, t) => { const front = p[2] + r > W.z + W.hd, low = p[1] + h < W.open; if (p[1] < W.rim && Math.abs(p[0]) < W.hw + r && p[2] - r < W.z + W.hd) { assert.ok(Math.abs(p[0]) + r <= W.in + 0.02 || p[1] > W.rim - 0.02, `${t} in der Schachtwand ${p.map((v) => v.toFixed(2))}`); if (front) assert.ok(low, `${t} durch die Vorderwand ${p.map((v) => v.toFixed(2))}`); } };
  let near = 9; const clear = (p, r, t) => { for (const a of people) if (p[1] - r < a.h) { const d = Math.hypot(p[0] - a.home.x, p[2] - a.home.z) - r - N.girth(a); near = Math.min(near, d); assert.ok(d > 0, `${t} trifft ${a.id} ${d.toFixed(2)}`); } };
  for (let t = 0; t < 2.6; t += 0.02) { const s = C.sackAt(t).p; clear(s, 0.4, 'Sack'); glass(s, 'Sack'); for (let n = 0; n < 4; n++) for (let i = 0; i < 4; i++) for (const [a, b] of [[C.rungAt(i), C.floorAt(n)], [C.floorAt(n), C.rungAt(i)]]) { const p = C.brickAt(a, b, t / 0.38); clear(p, 0.16, 'Stein'); glass(p, 'Stein'); } }
  for (let bad = -1; bad < 4; bad++) { let top = 0; for (let t = 0; t <= C.climbTime(bad); t += 0.02) { const u = C.climbAt(bad, t); assert.ok(u.y >= STAND - 1e-6 && u.y <= TOP + 1e-6, 'Aufstieg bleibt zwischen Paket und Deckel'); top = Math.max(top, u.y); } assert.ok(Math.abs(C.climbAt(bad, C.climbTime(bad)).y - (bad < 0 ? TOP : STAND)) < 0.02, 'endet am richtigen Platz ' + bad); if (bad > 0) assert.ok(top > STAND + C.STEP * bad); }
  for (let t = 0; t <= 1.2; t += 0.02) { const p = C.popAt(t); glass([p[0], p[1] + C.TALL * 0.9 + 0.1, p[2]], 'Mütze'); inside(p, 0.25, 0, 'Weihnachtsmann'); } for (let t = 0; t <= 2.5; t += 0.02) { const p = C.riseAt(t); glass([p[0], p[1] + 0.95, p[2]], 'Paket'); inside(p, 0.36, 0.7, 'Paket'); }
  const seat = C.popAt(9), ride = C.riseAt(9); assert.ok(seat[0] - ride[0] >= 0.48, 'nebeneinander im Schlitten'); for (const o of S.space.obs) for (const a of people) assert.ok(S.space.room(a.home.x, a.home.z) >= 0.2, a.id); console.log(`# engster Abstand von Sack oder Stein zu einer Figur ${near.toFixed(2)}`);
});
test('Kamin: Die Steine im Schacht verraten die Reihenfolge erst nach der Landung', () => {
  const S = scene('chimney', flue(3)), icons = () => { const l = []; S.root.traverse((o) => { if (o.isMesh && o.visible && o.parent.children.length === 3 && o === o.parent.children[2] && o.position.z > 0.11 && o.position.z < 0.12) l.push(o.parent.position.y); }); return l; };
  S.update(0.05); assert.equal(icons().length, 0); S.onShake({ chimney: { at: 4 } }); S.sync({ ...fresh(), ...flue(4) }, true); for (let t = 0; t < 3; t += 0.05) { S.update(0.05); for (const y of icons()) assert.ok(y < 0.3, 'Bild schon im Schacht sichtbar ' + y.toFixed(2)); } assert.equal(icons().length, 4);
});
// Tal: alle Stände, die man wirklich erreicht
const stands = () => { const key = (r) => r.x * 100 + r.man * 10 + r.n, r0 = { x: V.START, man: 0, n: 0 }, all = new Map([[key(r0), r0]]), rides = []; for (const r of all.values()) if (r.n < 6) for (const m of [...V.DIRS, 'x']) { const t = m === 'x' ? V.swap(r) : V.drive(r, m), q = { x: t.x, man: t.man, n: t.n }; if (m !== 'x') rides.push([r, m, q]); if (!all.has(key(q))) all.set(key(q), q); } return { all: [...all.values()], rides }; };
const wide = (o, c) => { const b = new Box3().setFromObject(o); return Math.max(Math.abs(b.min.x - c[0]), Math.abs(b.max.x - c[0]), Math.abs(b.min.z - c[1]), Math.abs(b.max.z - c[1])); }, HALF = L.U / 2;
test('Tal: Häuser und Figuren bleiben auf ihrem Feld, das Gespann passt in jeder Drehung auf seins', () => {
  const S = scene('valley', sled({ at: 3 })); S.update(0.05); S.root.updateMatrixWorld(true);
  for (const [x, o] of S.solid) if (![0, 5].includes(x)) assert.ok(wide(o, L.posOf(x)) <= HALF + 0.02, `${x} ${V.BLOCK[x]} ragt ${wide(o, L.posOf(x)).toFixed(2)} weit`); for (const [id, x] of [['snowman', V.MEN[0]], ['king', V.KING], ['camel', V.CAMEL]]) assert.ok(wide(S.actors[id].root, L.posOf(x)) <= HALF + 0.02, `${id} ${wide(S.actors[id].root, L.posOf(x)).toFixed(2)}`);
  const c = S.rig.position, v = new Vector3(); let far = 0; S.rig.traverse((m) => { if (!m.isMesh || !m.visible) return; for (let o = m; o; o = o.parent) if (!o.visible) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); far = Math.max(far, Math.hypot(v.x - c.x, v.z - c.z)); } });
  console.log(`# Gespann reicht ${far.toFixed(3)} weit, ein halbes Feld ist ${HALF}`); assert.ok(far <= HALF + 0.03, 'Gespann ' + far.toFixed(3));
});
test('Tal: Jede mögliche Fahrt bleibt auf freien Feldern, springt nicht und endet genau auf dem richtigen Platz', () => {
  const { rides } = stands(); let longest = 0; for (const [r, d, q] of rides) for (const face of V.DIRS) {
    const s = V.slide(r, d), l = L.legs(r.x, face, r, s); longest = Math.max(longest, l.dur); let last = L.rideAt(l, 0); assert.ok(Math.hypot(last.x - L.posOf(r.x)[0], last.z - L.posOf(r.x)[1]) < 1e-6);
    for (let t = 0; t <= l.dur + 0.1; t += 0.02) { const p = L.rideAt(l, t); assert.ok(Math.hypot(p.x - last.x, p.z - last.z) < 0.13, 'springt'); assert.ok(Math.abs(p.x - Math.round(p.x / L.U - 0.5) * L.U - HALF) < 1e-6 || Math.abs(p.z - Math.round(p.z / L.U - 0.5) * L.U - HALF) < 1e-6, 'bleibt in der Spur'); const x = Math.round(p.z / L.U + 2.5) * 6 + Math.round(p.x / L.U + 2.5); assert.equal(V.at(r, x), null, `${JSON.stringify(r)} ${d} auf ${x}`); last = p; }
    assert.ok(Math.hypot(last.x - L.posOf(q.x)[0], last.z - L.posOf(q.x)[1]) < 1e-6); assert.ok(Math.abs(Math.sin(last.f) - Math.sin(L.FACE[s.dir])) < 1e-6); }
  console.log(`# ${rides.length} Fahrten, längste ${longest.toFixed(1)} s`); assert.ok(longest < 3);
});
test('Tal: König und Kamel finden von jedem Halt aus ihren Platz, ohne Haus, Schlitten, Schneemann oder einander zu berühren', () => {
  const ends = new Map(stands().rides.filter(([r, , q]) => r.n === 4 && q.n === 5).map(([, , q]) => [q.x + '-' + q.man, q])), S = scene('valley', sled({ at: 3, n: 4 })), cam = L.posOf(V.CAMEL); assert.ok(ends.size >= 2); let slow = 0;
  for (const q of ends.values()) { const w = L.kingWay(S.space, q.x, q.man), e = w.pts.at(-1); assert.ok(dist(e, L.KING2) < 0.01, 'kein Weg von ' + q.x); slow = Math.max(slow, w.delay + w.dur); const rig = L.posOf(q.x), man = L.posOf(V.MEN[q.man]); for (let t = 0; t <= w.delay + w.dur; t += 0.03) { const p = N.along(w, t), k = Math.min(1, t / 0.9), c = [cam[0] + L.CAMEL_X - L.U * k, cam[1]]; assert.ok(S.space.room(...p) >= 0.1, `König im Haus ${S.space.room(...p).toFixed(2)}`); if (t > w.delay + 0.2) assert.ok(dist(p, rig) > 0.48, 'König im Schlitten ' + dist(p, rig).toFixed(2)); assert.ok(dist(p, man) > 0.34, 'König im Schneemann'); assert.ok(dist(p, c) > 0.45, 'König im Kamel ' + dist(p, c).toFixed(2)); } }
  console.log(`# ${ends.size} Halteplätze beim König, längster Weg ${slow.toFixed(1)} s`); assert.ok(slow < 5);
});
test('Dach: Sack und Schneehaube berühren weder Figuren noch das Glas', () => {
  const S = scene('ride', sled({ at: 2 })), people = ['dina', 'tam'].map((id) => S.actors[id]); for (let t = 0; t < 2; t += 0.02) for (const [p, r] of [[L.sackUp(t).p, 0.38], [L.capAt(t).p, 0.32]]) { assert.ok(Math.hypot(p[0], p[1] - 1.45, p[2]) < 3.4); for (const a of people) assert.ok(Math.hypot(p[0] - a.home.x, p[2] - a.home.z) > r + N.girth(a), a.id); }
  const s = L.sackUp(9).p, f = L.sackUp(0).p; assert.ok(f[1] < L.ROOF.rim - 0.5, 'liegt zuerst tief im Schornstein'); for (let t = 0; t < 1.5; t += 0.02) { const p = L.sackUp(t).p; if (p[1] < L.ROOF.rim + 0.2) assert.ok(Math.hypot(p[0] - f[0], p[2] - f[2]) < 0.02 || p[0] > f[0] + L.ROOF.hw + 0.2, 'durch die Schornsteinwand'); } assert.ok(s[1] > L.ROOF.y);
});

test('Heiligabend: Auf beiden Wegen zur Spitze und zurück kommt Gudrun niemandem und nichts in die Quere', () => {
  const S = scene('eve', hung({ at: 4 })), others = Object.values(S.actors).filter((a) => !['gudrun', 'santa'].includes(a.id)), cone = (y) => y < 0.3 ? 0.2 : Math.max(0, 0.95 * (2.5 - y) / 2.2), glass = new Vector3(0, 1.45, 0);
  const check = (n, f, dur) => { for (let t = 0; t <= dur; t += 0.03) { const [x, y, z] = f(t), r = Math.hypot(x, z); assert.ok(y >= -0.01, n);
    for (const h of [0.3, 0.7, 1.1]) assert.ok(r - cone(y + h) >= 0.16 || y + h > 2.4, `${n} im Baum t=${t.toFixed(2)} ${(r - cone(y + h)).toFixed(2)}`); assert.ok(new Vector3(x, y + 1.35, z).distanceTo(glass) < 3.55, `${n} im Glas`);
    for (const a of others) { const top = a.home.y + (a.h || 1.5) * a.root.scale.y; if (y < top) { const d = dist([x, z], xz(a)) - N.girth(a) - 0.24; assert.ok(d >= -0.02, `${n} in ${a.id} t=${t.toFixed(2)} ${d.toFixed(2)}`); } } } };
  check('Flug', E.flyAt, E.FLIGHT); check('Aussteigen', E.outAt, 1);
  assert.deepEqual(E.flyAt(0), E.LAND); assert.deepEqual(E.flyAt(E.FLIGHT), E.LAND); const p = E.flyAt(E.PUT); assert.ok(Math.hypot(p[0], p[2]) < 0.75, 'der Stern ist in Reichweite'); assert.ok(p[1] > 1.4);
  for (let t = 0; t <= E.HOP; t += 0.02) { const [x, y, z] = E.hopAt(t); if (t > 0.3) assert.ok(Math.hypot(x, z) - cone(y) >= 0.05, `Wichtel im Baum t=${t.toFixed(2)} ${(Math.hypot(x, z) - cone(y)).toFixed(2)}`); for (const a of others) if (a.id !== 'elf' && y < (a.h || 1.5)) assert.ok(dist([x, z], xz(a)) >= N.girth(a) + 0.12, 'Wichtel in ' + a.id); }
  assert.deepEqual(E.hopAt(E.HOP).map((v) => +v.toFixed(3)), E.ELF);
});
test('Heiligabend: Acht Haken liegen am Rand der Tanne nach vorn und weit genug auseinander, Heruntergefallenes trifft niemanden', () => {
  const S = scene('eve', hung()), h = Array.from({ length: 8 }, (_, i) => E.hookAt(i)); h.forEach((a, i) => { assert.ok(a[2] > 0.3); h.forEach((b, j) => { if (i < j) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.4, i + '/' + j); }); });
  h.forEach((a, i) => { for (const o of Object.values(S.actors)) if (o.home.y < 0.3) assert.ok(dist([a[0] + (i % 2 ? 1 : -1) * (0.5 + (i >> 1) * 0.12) * 0.32, a[2] + 0.42], xz(o)) > N.girth(o) + 0.1, i + ' trifft ' + o.id); });
});

test('Heiligabend: Wer mitten im Flug schüttelt, wirft Gudrun nicht um, danach steht sie wieder wie alle', () => {
  const S = scene('eve', hung({ at: 3 })), st = { ...fresh(), ...hung({ at: 4 }) }; S.act('relief'); for (let i = 0; i < 40; i++) S.update(0.05); S.sync(st); assert.ok(S.rest() > 1); const falls = () => N.tumbleAll(S.space, S.actors, rnd, []).map(([a]) => a.id ?? a); assert.equal(falls().length, 7, 'alle außer ihr');
  S.onShake(st); S.sync(st); for (let i = 0; i < 80; i++) S.update(0.05); assert.equal(S.rest(), 0); assert.deepEqual(xz(S.actors.gudrun), [E.LAND[0], E.LAND[2]]); assert.equal(S.actors.gudrun.root.position.y, 0); assert.equal(falls().length, 8);
});
