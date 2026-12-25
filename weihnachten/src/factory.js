// Geschenkefabrik: Etikettenmaschine an der Rückwand, davor das große Band zum Kamin. Regeln und Kugelweg stehen in chain.js.
import * as THREE from 'three';
import { Part, group, at, glow, spot, ease, room } from './kit.js';
import * as A from './actors.js';
import { space } from './nav.js';
import { TILES, SLIP, START, trace, level, ride, when, ROWS, GAPS, COLS, DROP, BALL, CUP, Z, BELT, SIREN, PAIL, GOOSE, FLUE } from './chain.js';

const PI = Math.PI, W = '#fbf7ee', RED = '#c2273a', GREEN = '#3f8f4f', GOLD = '#e9b43c', BRICK = '#a5402b', WOOD = '#7a5230', IRON = '#3a3340', NAVY = '#2f4d7d';
const VIEW = -0.42; // von links gesehen steht niemand vor dem Kamin
export const PLACES = { dina: [-0.74, 0.62], tam: [0.0, 0.98], foreman: [1.75, 1.0], rentier: [0.82, 0.9] };
const CH = { x: -1.62, z: -1.58, hw: 0.43, hd: 0.5, open: 1.95 }, LEGS = 2.05, NEST = [-1.62, 0.56]; // Kamin, Aufhängung der Beine, Endplatz des Pakets
// Pakete des Turms: [Kante, Höhe, Farbe, Band, Landeplatz x, y, z, Drehung]; von unten nach oben
export const BOXES = [
  [0.5, 0.42, '#5fb7c9', W, 0.5, 0.07, -0.88, 0.2], [0.46, 0.36, GREEN, RED, 1.15, 0.07, -0.86, -0.25], [0.44, 0.4, RED, GOLD, -1.72, 0.07, -0.62, 0.5],
  [0.38, 0.32, '#f0dcb4', GREEN, -1.24, 0.07, -0.8, -0.4], [0.34, 0.3, NAVY, W, -0.06, 0.07, -0.92, 0.6]];
const STACK = BOXES.reduce((a, b) => [...a, a[a.length - 1] + b[1]], [BELT.y + GOOSE.top - 0.01]);
// Lage eines Pakets t Sekunden nach dem Stoß: Unterkante Mitte und Drehung
export function boxAt(i, t) {
  const b = BOXES[i], k = Math.max(0, Math.min(1, (t - 0.12 - (4 - i) * 0.07) / (i === 4 ? 0.95 : 0.8))), sway = [GOOSE.x + (i % 2 ? 0.05 : -0.04), STACK[i], BELT.z + (i % 3 - 1) * 0.03], q = k * k * (3 - 2 * k) * 0.35 + k * 0.65;
  return { x: ease(sway[0], b[4], q), y: ease(sway[1], b[5], k * k) + Math.sin(k * PI) * 0.3, z: ease(sway[2], b[6], q), ry: ease(i * 0.4 - 0.7, b[7] + PI * 2, k), rx: Math.sin(k * PI) * 0.9, k };
}
export const falling = () => BOXES.map((b, i) => Array.from({ length: 46 }, (_, f) => { const p = boxAt(i, f * 0.05), r = b[0] * 0.32; return [[0, 0.5, 0], [r, 0.2, r], [-r, 0.2, r], [r, 0.2, -r], [-r, 0.2, -r], [0, 0.95, 0]].map(([x, y, z]) => [p.x + x, p.y + y * b[1], p.z + z]); }));

// Die neun Bilder der Maschine, auch klein auf dem Etikett; Einheit = Kachelbreite
function picture(p, name, x, y, z, s) {
  const q = (a, b, c = 0) => [x + a * s, y + b * s, z + c * s], B = (w, h, c, a, b, rz = 0, d = 0.08, f = 0.04) => p.box(w * s, h * s, d * s, c, q(a, b, f), [0, 0, rz], 0.015 * s), O = (r, c, a, b, sc = [1, 1, 0.3], f = 0.04) => p.ball(r * s, c, q(a, b, f), sc, [0, 0, 0], 12);
  if (name === 'north') for (let i = 0; i < 3; i++) { const a = i * PI / 3; B(0.07, 0.72, '#3f86c4', 0, 0, a); for (const e of [-1, 1]) for (const g of [-1, 1]) B(0.055, 0.17, '#3f86c4', -Math.sin(a) * e * 0.25 + Math.cos(a) * g * 0.055, Math.cos(a) * e * 0.25 + Math.sin(a) * g * 0.055, a - e * g * 0.8); }
  if (name === 'back') { p.ring(0.2 * s, 0.055 * s, RED, q(0.02, 0, 0.04), [0, 0, -PI / 2], [1, 1, 0.6], PI).add(new THREE.ConeGeometry(0.15 * s, 0.22 * s, 12), RED, q(-0.17, 0.2, 0.04), [0, 0, PI / 2], [1, 1, 0.5]); B(0.24, 0.11, RED, -0.09, -0.2); B(0.12, 0.11, RED, -0.03, 0.2); }
  if (name === 'south') { p.tube([q(-0.1, -0.36, 0.04), q(-0.05, -0.1, 0.04), q(0.05, 0.12, 0.04)], 0.045 * s, '#8a5a30', 8); for (const [a, l] of [[-1.25, 0.3], [-0.55, 0.31], [0.25, 0.3], [0.95, 0.31], [1.55, 0.27]]) p.ball(0.17 * s, GREEN, q(0.05 + Math.sin(a) * l * 0.62, 0.14 + Math.cos(a) * l * 0.55, 0.05), [0.36, 1.05, 0.3], [0, 0, -a], 12); O(0.05, '#8a4f26', 0.01, 0.1, [1, 1, 0.6], 0.09); O(0.05, '#8a4f26', 0.1, 0.08, [1, 1, 0.6], 0.09); B(0.62, 0.07, '#e9cf8a', 0, -0.38); }
  if (name === 'noon') { O(0.18, '#ffc93a', 0, 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4; B(0.065, 0.13, '#ee8a22', Math.sin(a) * 0.31, Math.cos(a) * 0.31, -a); } }
  if (name === 'night') { const m = []; for (let i = 0; i <= 14; i++) { const a = -2.35 + i / 14 * 4.7; m.push([-Math.cos(a) * 0.3 * s, Math.sin(a) * 0.3 * s]); } for (let i = 14; i >= 0; i--) { const a = -1.85 + i / 14 * 3.7; m.push([(0.11 - Math.cos(a) * 0.235) * s, Math.sin(a) * 0.222 * s]); } p.prism(m, 0.06 * s, '#ffe27a', q(0.03, 0, 0.04)); for (const [a, b] of [[0.17, 0.19], [0.25, -0.05], [0.11, -0.03]]) O(0.035, '#ffffff', a, b); }
  if (name === 'easter') { O(0.29, '#ff8f9c', 0, -0.02, [0.8, 1.08, 0.24]); B(0.43, 0.05, '#fffdf8', 0, 0.07, 0, 0.05, 0.075); B(0.43, 0.05, '#5fb7c9', 0, -0.09, 0, 0.05, 0.075); for (const a of [-0.13, 0, 0.13]) O(0.032, '#ffd24a', a, -0.01, [1, 1, 0.5], 0.095); }
  if (name === 'law') { B(0.05, 0.6, '#b98414', 0, 0.02); B(0.56, 0.05, '#b98414', 0, 0.25); B(0.3, 0.07, '#b98414', 0, -0.32); for (const e of [-1, 1]) { B(0.018, 0.25, WOOD, e * 0.25 - 0.045, 0.12, -0.35, 0.03); B(0.018, 0.25, WOOD, e * 0.25 + 0.045, 0.12, 0.35, 0.03); O(0.12, '#b98414', e * 0.25, -0.02, [1, 0.45, 0.4]); } }
  if (name === 'lamp') { B(0.045, 0.6, WOOD, 0, -0.08); B(0.3, 0.07, WOOD, 0, -0.37); p.prism([[-0.27, 0.06], [0.27, 0.06], [0.14, 0.36], [-0.14, 0.36]].map(([a, b]) => [a * s, b * s]), 0.09 * s, '#ffc93a', q(0, 0, 0.05)); B(0.56, 0.05, RED, 0, 0.06, 0, 0.1, 0.05); }
  if (name === 'plant') { p.prism([[-0.17, -0.12], [0.17, -0.12], [0.12, -0.38], [-0.12, -0.38]].map(([a, b]) => [a * s, b * s]), 0.09 * s, '#b9603a', q(0, 0, 0.05)); B(0.4, 0.07, '#b9603a', 0, -0.12, 0, 0.1, 0.05); for (const [a, l] of [[-1.0, 0.24], [-0.42, 0.33], [0.42, 0.33], [1.0, 0.24], [0, 0.36]]) p.ball(0.15 * s, a ? '#2f7a45' : '#3f9455', q(Math.sin(a) * l * 0.75, -0.06 + Math.cos(a) * l * 0.75, a ? 0.03 : 0.06), [0.42, 1.05, 0.3], [0, 0, -a], 12); }
  return p;
}

export function factoryHall() {
  const H = 2.9, R = room({ wall: '#6f9a83', trim: '#2f5748', floor: '#a8754a', floor2: '#9b6a42', H }), root = R.root, actors = {}, add = (a, to = root) => { actors[a.id] = a; to.add(a.root); return a; };
  const obs = [{ x: CH.x, z: CH.z, hw: CH.hw, hd: CH.hd, top: H }, { x: (BELT.x0 + BELT.x1) / 2, z: BELT.z, hw: (BELT.x1 - BELT.x0) / 2, hd: BELT.hd + 0.02, top: BELT.y + 0.05 }, { x: 0.4, z: -1.96, hw: 1.6, hd: 0.14, top: H }, { x: GOOSE.x, z: BELT.z, hw: 0.29, hd: 0.27, top: BELT.y + GOOSE.top }];
  const S = { root, actors, walls: R.walls, spots: [], blockers: [], space: space({ box: 2.08, obs }), light: { sky: 0xffeed8, ground: 0x6a5a50, hemi: 1.1, dir: 2.0, col: 0xfff0d8, pos: [-2.5, 6, 5.5], night: 0 } };
  const mach = new THREE.Group(), face = { g: mach, n: new THREE.Vector3(0, 0, 1) }; root.add(mach); R.walls.push(face); // verschwindet mit der Rückwand

  /* Wände: Balken, Fenster, Regal, Tür */
  for (const g of [R.back, R.left, R.right]) { const p = new Part(); for (const x of [-2.02, 2.02]) p.box(0.12, H - 0.2, 0.1, '#2f5748', [x, H / 2 + 0.05, 0.03]); p.box(4.1, 0.08, 0.06, '#2f5748', [0, 1.18, 0.02]); for (let i = 0; i < 14; i++) p.box(0.018, 0.96, 0.012, '#5c8570', [-1.9 + i * 0.292, 0.66, 0.004], [0, 0, 0], 0.003); g.add(p.mesh({ outline: false })); }
  R.left.add(new Part().box(1.0, 1.0, 0.05, W, [-0.55, 1.95, 0.02]).box(0.05, 0.9, 0.08, W, [-0.55, 1.95, 0.03]).box(0.9, 0.05, 0.08, W, [-0.55, 1.95, 0.03]).box(1.1, 0.07, 0.16, W, [-0.55, 1.42, 0.06]).mesh(), new Part().box(0.86, 0.86, 0.06, '#7fa6d8', [-0.55, 1.95, 0.022], [0, 0, 0], 0.005).mesh({ material: glow, outline: false, shadow: false }),
    new Part().box(1.3, 0.06, 0.3, WOOD, [-0.55, 0.72, 0.16]).box(0.05, 0.2, 0.2, WOOD, [-1.05, 0.6, 0.12]).box(0.05, 0.2, 0.2, WOOD, [-0.05, 0.6, 0.12]).ball(0.12, RED, [-0.95, 0.87, 0.17]).ring(0.12, 0.018, W, [-0.95, 0.87, 0.17], [0, 0, 0.4]).cyl(0.1, 0.1, 0.14, NAVY, [-0.6, 0.82, 0.17]).ring(0.1, 0.014, GOLD, [-0.6, 0.76, 0.17]).ring(0.1, 0.014, GOLD, [-0.6, 0.88, 0.17]).box(0.26, 0.1, 0.11, GREEN, [-0.2, 0.84, 0.17]).box(0.1, 0.12, 0.1, GREEN, [-0.13, 0.94, 0.17]).ring(0.035, 0.018, IRON, [-0.28, 0.785, 0.24], [0, 0, 0]).ring(0.035, 0.018, IRON, [-0.13, 0.785, 0.24], [0, 0, 0]).mesh());
  R.right.add(new Part().box(0.95, 1.75, 0.05, '#7d1230', [0.3, 0.9, 0.02]).box(0.36, 0.62, 0.07, '#6a0f29', [0.09, 1.3, 0.02]).box(0.36, 0.62, 0.07, '#6a0f29', [0.51, 1.3, 0.02]).box(0.36, 0.62, 0.07, '#6a0f29', [0.09, 0.5, 0.02]).box(0.36, 0.62, 0.07, '#6a0f29', [0.51, 0.5, 0.02]).box(1.1, 0.1, 0.1, W, [0.3, 1.8, 0.04]).ball(0.04, GOLD, [0.62, 0.9, 0.08]).mesh());

  /* Kamin mit offener Vorder- und rechter Seite, Lichtschalter am Schornstein */
  const c = new Part(), hi = CH.open, th = H - hi, x0 = CH.x - CH.hw, x1 = CH.x + CH.hw, z0 = CH.z - CH.hd + 0.02, z1 = CH.z + CH.hd, hd = (z1 - z0) / 2, mz = (z0 + z1) / 2;
  c.box(CH.hw * 2, 0.3, hd * 2, BRICK, [CH.x, 0.21, mz]).box(CH.hw * 2, hi, 0.05, '#55241c', [CH.x, hi / 2 + 0.05, z0 + 0.02], [0, 0, 0], 0.01).box(0.06, hi, hd * 2, BRICK, [x0 + 0.03, hi / 2 + 0.05, mz], [0, 0, 0], 0.01).box(CH.hw * 2, th, hd * 2, BRICK, [CH.x, hi + th / 2 + 0.03, mz]);
  for (const x of [x0 + 0.06, x1 - 0.06]) c.box(0.12, hi, 0.12, BRICK, [x, hi / 2 + 0.05, z1 - 0.06], [0, 0, 0], 0.02);
  c.box(CH.hw * 2 + 0.12, 0.11, 0.2, WOOD, [CH.x, hi + 0.04, z1 - 0.04]).box(CH.hw * 2 + 0.1, 0.1, hd * 2 + 0.08, W, [CH.x, H + 0.1, mz], [0, 0, 0], 0.045);
  for (let i = 0; i < 5; i++) c.box(CH.hw * 2 - 0.06, 0.014, 0.012, '#d08a70', [CH.x, hi + 0.2 + i * 0.17, z1 + 0.003], [0, 0, 0], 0.003); for (let i = 0; i < 9; i++) c.box(0.014, 0.16, 0.012, '#d08a70', [x0 + 0.16 + (i * 0.27 + (i % 2) * 0.1) % 0.6, hi + 0.28 + (i % 4) * 0.17, z1 + 0.003], [0, 0, 0], 0.003);
  mach.add(c.mesh()); const legs = add(A.santaLegs(), mach); legs.place(CH.x, BELT.z, 0, LEGS); legs.wall = face;
  const SW = [CH.x, 2.42, z1], knob = at(new Part().box(0.07, 0.24, 0.06, RED, [0, 0.1, 0.03]).ball(0.05, GOLD, [0, 0.22, 0.04]).mesh(), SW[0], SW[1] - 0.05, SW[2] + 0.045); mach.add(knob, new Part().box(0.36, 0.44, 0.05, W, [SW[0], SW[1], SW[2] + 0.02], [0, 0, 0], 0.03).box(0.1, 0.3, 0.02, IRON, [SW[0], SW[1], SW[2] + 0.045], [0, 0, 0], 0.01).mesh());
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe08a })); bulb.position.set(SW[0], SW[1] + 0.32, SW[2] + 0.06); mach.add(bulb, new Part().cyl(0.06, 0.075, 0.06, IRON, [SW[0], SW[1] + 0.25, SW[2] + 0.06]).mesh());
  const lift = at(new Part().cyl(0.19, 0.19, 0.03, GOLD, [0, 0.0, 0]).mesh(), CH.x, BELT.y + 0.02, BELT.z), coil = spring(0.13, 0.2, 5); coil.position.set(CH.x, BELT.y, BELT.z); mach.add(lift, coil);

  /* Maschine: Tafel, Bilder, Stege, Plätze */
  const m = new Part(), top = 2.9, lit = []; m.box(3.06, 1.62, 0.05, '#2b4a5a', [0.4, 2.1, -2.06], [0, 0, 0], 0.03).box(3.16, 0.07, 0.09, GOLD, [0.4, top, -2.04], [0, 0, 0], 0.02).box(3.16, 0.07, 0.09, GOLD, [0.4, 1.3, -2.04], [0, 0, 0], 0.02);
  for (const [i, x] of COLS.entries()) for (const [j, y] of ROWS.entries()) {
    const cy = y + 0.2; m.box(0.38, 0.38, 0.03, TILES[i][j] === 'night' ? '#26406e' : W, [x, cy, -2.015], [0, 0, 0], 0.03).box(0.42, 0.04, 0.2, '#c08347', [x, y - 0.02, -1.94], [0, 0, 0], 0.012); picture(m, TILES[i][j], x, cy + 0.02, -2.0, 0.36);
    const f = new Part(); for (const e of [-1, 1]) f.box(0.42, 0.028, 0.03, '#ffd24a', [x, cy + e * 0.197, -2.01], [0, 0, 0], 0.01).box(0.028, 0.42, 0.03, '#ffd24a', [x + e * 0.197, cy, -2.01], [0, 0, 0], 0.01); const fm = f.mesh({ material: glow, outline: false, shadow: false }); fm.visible = false; mach.add(fm); lit.push([i, j, fm]);
  }
  for (const [i, [a, b]] of GAPS.entries()) { const x = (a + b) / 2; m.box(0.05, 1.5, 0.015, '#1f3742', [x, 2.08, -2.03], [0, 0, 0], 0.005); for (let k = 0; k <= i; k++) m.ball(0.032, W, [x + (k - i / 2) * 0.09, 2.96, -1.98], [1, 1, 0.6], [0, 0, 0], 10); m.box(0.34, 0.11, 0.05, '#7d1230', [x, 2.96, -2.02], [0, 0, 0], 0.03); }
  // Startmulde mit abgebrochenem Hebel und Rohr aus dem Kamin
  m.box(0.24, 0.05, 0.2, '#c08347', [-0.98, ROWS[START] - 0.025, -1.94], [0, 0, 0], 0.012).lathe([[0.02, -0.02], [0.085, 0.0], [0.105, 0.06], [0.09, 0.06], [0.07, 0.015], [0.001, 0.0]], GOLD, [CUP[0], CUP[1] - BALL - 0.015, Z]).tube([[-1.22, CUP[1] + 0.13, FLUE[1]], [-1.14, CUP[1] + 0.17, -1.88], [-1.075, CUP[1] + 0.15, -1.92]], 0.085, '#8f9aa6', 8).cyl(0.012, 0.012, 0.13, IRON, [-0.93, ROWS[START] + 0.05, -1.99], [0, 0, -0.5], 6);
  // Sirene und Eimer mit Schnur
  m.cyl(0.1, 0.12, 0.05, IRON, [SIREN[0], 3.0, -1.96]).tube([[PAIL[0], 2.86, -1.95], [PAIL[0], 2.9, -1.9], [PAIL[0], 2.84, -1.9]], 0.03, IRON, 6); mach.add(m.mesh());
  const horn = at(new Part().lathe([[0.1, 0], [0.1, 0.09], [0.06, 0.15], [0.001, 0.16]], '#ff5a4a').mesh({ material: glow, shadow: false }), SIREN[0], 3.025, -1.96); mach.add(horn);
  const pail = new THREE.Group(); pail.add(new Part().lathe([[0.001, 0.0], [0.085, 0.0], [0.125, 0.2], [0.112, 0.2], [0.075, 0.02]], '#9fb4c4', [0, -0.2, 0]).ring(0.12, 0.012, '#5a6b7a', [0, 0, 0], [0, 0, 0], 1, PI).mesh()); mach.add(pail);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1, 5), new THREE.MeshBasicMaterial({ color: 0x5d3c20 })); mach.add(cord);
  const ball = new Part().ball(BALL, RED, [0, 0, 0], 1, [0, 0, 0], 16).ring(BALL * 0.98, 0.012, GOLD, [0, 0, 0], [0.4, 0, 0]).mesh(); mach.add(ball);
  const slots = GAPS.map(([a, b], i) => { const g = new THREE.Group(), kinds = { '': blank(a, b), ramp: ramp(a, b), belt: smallBelt(a, b), spring: bouncer(a, b) }; for (const k in kinds) g.add(kinds[k].g); mach.add(g); g.position.y = ROWS[START]; return { g, kinds, i, x: (a + b) / 2, row: START, kick: 9 }; });

  /* Großes Band */
  const bl = BELT.x1 - BELT.x0, bx = (BELT.x0 + BELT.x1) / 2, bp = new Part().box(bl, 0.13, BELT.hd * 2, IRON, [bx, BELT.y - 0.065, BELT.z], [0, 0, 0], 0.06).box(bl - 0.04, 0.1, 0.04, GOLD, [bx, BELT.y - 0.065, BELT.z + BELT.hd + 0.005], [0, 0, 0], 0.02);
  for (const x of [-0.95, 0.3, 1.6]) bp.box(0.1, 0.24, 0.42, '#5d3c20', [x, 0.16, BELT.z]); for (let i = 0; i < 9; i++) bp.cyl(0.028, 0.028, 0.03, W, [BELT.x0 + 0.17 + i * (bl - 0.34) / 8, BELT.y - 0.065, BELT.z + BELT.hd + 0.025], [PI / 2, 0, 0], 10); root.add(bp.mesh());
  const arrows = []; for (let i = 0; i < 6; i++) { const g = new Part().box(0.15, 0.008, 0.04, W, [0, 0, 0.045], [0, 0.75, 0], 0.003).box(0.15, 0.008, 0.04, W, [0, 0, -0.045], [0, -0.75, 0], 0.003).mesh({ outline: false }); g.position.set(0, BELT.y + 0.005, BELT.z); root.add(g); arrows.push(g); }

  /* Paketturm: Bauteile stecken im offenen Karton */
  const tower = BOXES.map(([w, h, col, band], i) => { const p = new Part().box(w, h, w, col, [0, h / 2, 0], [0, 0, 0], 0.015).box(0.08, h + 0.012, w + 0.014, band, [0, h / 2, 0], [0, 0, 0], 0.005).box(w + 0.014, h + 0.012, 0.08, band, [0, h / 2, 0], [0, 0, 0], 0.005); if (i !== 0) for (const s of [-1, 1]) p.ball(0.07, band, [s * 0.07, h + 0.035, 0], [1.2, 0.6, 0.7], [0, 0, s * 0.4], 10); const g = p.mesh(); root.add(g); return g; });
  const kit = at(new Part().box(0.36, 0.03, 0.12, RED, [-0.02, 0.2, 0.05], [0.1, 0.5, 0.75], 0.01).cyl(0.05, 0.05, 0.2, IRON, [0.14, 0.03, 0.06], [PI / 2, 0, 0.4], 12).cyl(0.05, 0.05, 0.2, IRON, [0.02, 0.035, 0.16], [PI / 2, 0, 0.4], 12).mesh(), BOXES[1][4] - 0.12, 0.07, BOXES[1][6] + 0.42); kit.visible = false; root.add(kit);

  /* Figuren */
  for (const [a, f] of [[A.lead(), 0.3], [A.partner(), 0.1], [A.foreman(), -0.25], [A.rentier(), -0.5]]) add(a).place(...PLACES[a.id], f, 0.06);
  const g = add(A.gooseParcel()); g.place(GOOSE.x, BELT.z, -0.12, BELT.y);
  const tag = new THREE.Group(); tag.position.set(0.03, 0.22, 0.268); g.body.add(tag); tag.visible = false; const paper = new Part().box(0.43, 0.17, 0.014, '#fffdf8', [0, 0, 0], [0, 0, 0], 0.006).mesh(); tag.add(paper);
  const stamps = [0, 1, 2].map((i) => TILES[i].map((n) => { const p = new Part(); if (n === 'night') p.box(0.125, 0.135, 0.006, '#26406e', [0, 0, 0.004], [0, 0, 0], 0.002); const q = picture(p, n, 0, 0, 0.008, 0.13).mesh({ outline: false, shadow: false }); q.position.set((i - 1) * 0.136, 0, 0.004); q.visible = false; tag.add(q); return [n, q]; })); // Reihenfolge wie an der Maschine

  /* Zustand */
  const P = (id, y, r) => { const a = actors[id]; return spot(id, a.home.x, a.home.y + y, a.home.z, r, { actor: a }); };
  const base = [P('foreman', 0.6, 0.36), P('rentier', 0.9, 0.42), P('gudrun', 0.45, 0.36), spot('switch', SW[0], SW[1] + 0.08, SW[2], 0.3, { wall: face, fy: 1.5 }), spot('santa', CH.x, 1.45, CH.z + 0.1, 0.36, { wall: face, actor: legs, fy: 1.2 }), spot('board', COLS[0], ROWS[0] + 0.2, -2, 0.24, { wall: face, fy: 1.5 }), spot('parcels', BOXES[2][4], 0.3, BOXES[2][6], 0.32)], turm = spot('parcels', GOOSE.x, 2.2, BELT.z, 0.45, { fy: 1.4 });
  const more = COLS.slice(1).map((x) => spot('board', x, ROWS[0] + 0.2, -2, 0.24, { wall: face, fy: 1.5 })), taps = slots.map((s) => spot('s' + s.i, s.x, 2, -1.95, 0.25, { wall: face }));
  const cue = (n) => S.cue?.(n), settle = (t) => tower.forEach((b, i) => { const p = boxAt(i, t); b.position.set(p.x, p.y, p.z); b.rotation.set(p.rx, p.ry, 0); });
  let run = null, home = 'cup', toppled = 9, trip = null, dark = 0, inDark = 0, refill = 9, alarm = 0, tagT = 9, legK = 0, kick = 0, drive = 0; settle(0);
  const put = (set, now) => { slots.forEach((s) => { s.row = level(set, s.i); for (const k in s.kinds) s.kinds[k].g.visible = k === set[s.i]; if (now) s.g.position.y = ROWS[s.row]; }); const t = trace(set); lit.forEach(([i, j, f]) => { f.on = S.open && t.rows[i] === j; }); };
  const label = (hit) => { tag.visible = !!hit; if (hit) stamps.forEach((c, i) => c.forEach(([n, q]) => { q.visible = n === hit[i]; })); };
  const nest = () => { g.home.set(NEST[0], NEST[1], BELT.z); g.root.position.copy(g.home); g.rot = 0; g.root.rotation.y = 0; legK = 1; legs.still = true; obs[3].x = NEST[0]; };
  const crates = BOXES.map((b) => ({ x: b[4], z: b[6], hw: b[0] / 2, hd: b[0] / 2, rot: b[7], top: b[1] + 0.07 }));
  S.look = new THREE.Vector3(0.2, 1.72, -1.6); // Ausschnitt beim Bauen und während die Kugel rollt
  S.sync = (st, talking) => {
    const f = st.factory; if (f.open && !S.open) { S.open = true; obs.push(...crates); kit.visible = true; if (toppled > 5) settle(9); }
    if (!run) put(f.set); S.spots = [...base.filter((s) => s.id !== 'parcels' || S.open), ...more.slice(0, S.open ? 2 : 1), ...(S.open ? [] : [turm]), ...(S.open && !f.label ? taps : [])]; S.build = S.open && !f.label && st.scene === 'factory';
    if (talking || run) return; S.stare = null; S.startYaw = st.scene === 'end' ? VIEW : undefined;
    if (f.label) { label(SLIP); home = 'pail'; } else { label(null); if (home === 'pail') { home = 'cup'; refill = 0; cue('tick'); } } if (!f.label) g.wear(null);
    if (st.scene === 'end' && !trip) { trip = 'nest'; nest(); }
  };
  S.snap = () => { slots.forEach((s) => { s.g.position.y = ROWS[s.row]; }); refill = 9; };
  // Schütteln: Beim ersten Mal kippt der Turm. Solange kein gültiges Etikett klebt, rollt danach die Kugel; liefert deren Dauer.
  S.onShake = (st, delay) => { if (st.factory.open && !S.open) toppled = 0; g.wear(null); if (home === 'pail') return 0; /* das richtige Etikett klebt schon */ const r = ride(toppled === 0 ? ['', '', ''] : st.factory.set); run = { ...r, t: -delay, i: 0 }; if (toppled === 0) cue('topple'); return r.dur + 0.25; };
  S.moving = () => toppled < 0.1 ? falling() : [];
  S.act = (n) => { if (n.startsWith('w_')) g.wear(n); if (n === 'dark') { inDark = 1; S.stare = new THREE.Vector3(0.95, 1.0, -0.6); } if (n === 'light') inDark = 0; if (n === 'leave' || n === 'stuck') { S.stare = new THREE.Vector3(n === 'leave' ? 0 : -1.0, 1.05, -0.6); S.stareYaw = VIEW; } /* Kamera folgt der Lampe */ if (n === 'leave') trip = { t: 0 }; if (n === 'stuck' && trip !== 'nest') { trip = { t: 0, up: true }; } };
  S.update = (dt) => {
    const now = performance.now() / 1000; if (toppled < 5) { toppled += dt; settle(toppled); }
    // Kugel
    let at3 = null; if (run) { run.t += dt; while (run.i < run.cues.length && run.cues[run.i][0] <= run.t) { const [, n, i, j] = run.cues[run.i++]; if (n === 'boing') slots[i].kick = 0; if (n === 'siren') alarm = 2.4; if (n === 'kick') kick = 0.5; if (n === 'ding') lit.forEach((l) => { if (l[0] === i && l[1] === j) l[2].flash = 0.7; }); if (n === 'stamp') { label(run.hit); tagT = 0; home = 'pail'; } cue(n); } at3 = when(run, run.t); if (run.t >= run.dur) run = null; }
    if (!at3) { refill += dt; const k = Math.min(1, refill / 0.4); at3 = home === 'pail' ? [PAIL[0], PAIL[1] - 0.47, -1.9] : [ease(FLUE[0], CUP[0], k), ease(CUP[1] + 0.12, CUP[1], k), ease(FLUE[1], Z, k)]; }
    ball.position.set(...at3); ball.rotation.z = -at3[0] / BALL; S.ball = at3; const pi = run ? run.cues.find((c) => c[1] === 'pail') : null, low = home === 'pail' ? 1 : pi && run.t > pi[0] ? Math.min(1, ((run.t - pi[0]) / 0.4) ** 2) : 0; S.pk = low > (S.pk || 0) ? low : Math.max(low, (S.pk || 0) - dt * 2.5);
    pail.position.set(PAIL[0], PAIL[1] - S.pk * 0.35, -1.9); const len = 2.84 - pail.position.y - 0.12; cord.scale.y = len; cord.position.set(PAIL[0], pail.position.y + 0.12 + len / 2, -1.9);
    for (const s of slots) { const y = ROWS[s.row]; s.g.position.y += (y - s.g.position.y) * Math.min(1, dt * 10); taps[s.i].p.y = s.g.position.y; s.kick += dt; s.kinds.spring.pop(s.kick); s.kinds.belt.roll(now); }
    for (const l of lit) { l[2].flash = Math.max(0, (l[2].flash || 0) - dt); l[2].visible = l[2].on || l[2].flash > 0; l[2].scale.set(1, 1, 1 + l[2].flash * 0.02); }
    tagT += dt; const tk = Math.min(1, tagT / 0.25); tag.scale.setScalar(tagT < 1 ? 1 + (1 - tk) * 1.4 : 1); if (alarm > 0) alarm -= dt; horn.scale.setScalar(alarm > 0 && Math.sin(alarm * 22) > 0 ? 1.35 : 1);
    if (g.turn < 1.2) { g.turn += dt; g.root.rotation.y = g.rot + Math.min(1, g.turn / 1.1) * PI * 2; }
    // Das Paket fährt in den Kamin, wird angehoben und trifft auf Stiefel
    drive = 0; if (trip?.up) { trip.t += dt; if (g.home.x !== NEST[0]) { g.root.position.x = g.home.x = NEST[0]; } const k = Math.min(1, trip.t / 0.35); g.root.position.y = g.home.y = ease(BELT.y, NEST[1], k) + Math.sin(k * PI) * 0.05; legK = k; if (k === 1) { trip = 'nest'; nest(); } }
    else if (trip && trip !== 'nest') { trip.t += dt; const k = Math.min(1, trip.t / 3), q = k * k * (3 - 2 * k); g.root.position.x = g.home.x = ease(GOOSE.x, NEST[0], q); drive = k < 1 ? 1 : 0; const s = base.find((b) => b.id === 'gudrun'); s.p.x = g.home.x; }
    S.conv = (S.conv || 0) + (drive || (run && run.t > 0) ? dt * 0.9 : 0); arrows.forEach((a, i) => { a.position.x = BELT.x1 - 0.12 - ((i * (bl - 0.3) / 6 + S.conv) % (bl - 0.3)); });
    kick = Math.max(0, kick - dt); legs.home.y = LEGS + legK * 0.1; legs.root.position.y = legs.home.y + Math.sin(kick * 20) * kick * 0.1; const lk = legK * 0.2; lift.position.y = BELT.y + 0.015 + lk; coil.scale.y = Math.max(0.05, legK); coil.visible = legK > 0;
    // Licht
    dark += (inDark - dark) * Math.min(1, dt * 6); knob.rotation.x = ease(0, 2.6, dark); bulb.material.color.setRGB(ease(1, 0.16, dark), ease(0.88, 0.16, dark), ease(0.54, 0.2, dark)); g.shine(dark > 0.05 ? dark : 0);
    const L = S.light; L.hemi = ease(1.1, 0.16, dark); L.dir = ease(2.0, 0.12, dark); L.env = ease(0.38, 0.05, dark); L.night = dark; L.col = dark > 0.5 ? 0x9db8ff : 0xfff0d8; for (const l of lit) if (dark > 0.4) l[2].visible = false; horn.visible = dark < 0.5;
  };
  Object.defineProperty(S, 'riding', { get: () => !!run && run.t > -0.2 });
  return S;
}

/* Bauteile; Nullhöhe ist die Oberkante des Stegs, an dem die Kugel ankommt */
function spring(r, h, n, col = '#c9d2da') { const pts = []; for (let i = 0; i <= n * 10; i++) { const a = i / 10 * PI * 2; pts.push([Math.cos(a) * r, i / (n * 10) * h, Math.sin(a) * r]); } return new Part().tube(pts, 0.017, col, n * 14).mesh(); }
function blank(a, b) { const p = new Part(), x = (a + b) / 2; for (let i = 0; i < 4; i++) for (const y of [-0.13, 0.13]) p.box(0.055, 0.018, 0.012, '#9fc4d6', [a + 0.07 + i * 0.1, y, -2.01], [0, 0, 0], 0.004); for (let i = 0; i < 3; i++) for (const e of [-1, 1]) p.box(0.018, 0.05, 0.012, '#9fc4d6', [x + e * 0.19, -0.09 + i * 0.09, -2.01], [0, 0, 0], 0.004); return { g: p.mesh({ outline: false, shadow: false }) }; }
function ramp(a, b) {
  const L = Math.hypot(b - a, DROP), r = Math.atan2(DROP, b - a), x = (a + b) / 2, p = new Part(), on = (d, h, z = -1.93) => [x + Math.cos(r) * d + Math.sin(r) * h, -DROP / 2 - Math.sin(r) * d + Math.cos(r) * h, z];
  p.box(L + 0.02, 0.035, 0.2, RED, on(0, -0.0175), [0, 0, -r], 0.012).box(L, 0.07, 0.02, RED, on(0, 0.0, -2.025), [0, 0, -r], 0.008); for (let i = -1; i <= 1; i++) p.box(0.035, 0.012, 0.19, W, on(i * 0.2 - 0.03, 0.0), [0, 0, -r], 0.004); p.cyl(0.03, 0.03, 0.05, GOLD, [x, -DROP / 2 - 0.03, -1.81], [PI / 2, 0, 0], 10); return { g: p.mesh() };
}
function smallBelt(a, b) {
  const x = (a + b) / 2, p = new Part().box(b - a - 0.01, 0.11, 0.2, IRON, [x, -0.055, -1.93], [0, 0, 0], 0.052); for (const s of [-1, 1]) p.cyl(0.033, 0.033, 0.03, GOLD, [x + s * 0.155, -0.055, -1.82], [PI / 2, 0, 0], 12); const g = group(p.mesh()), ar = []; for (let i = 0; i < 2; i++) { const q = new Part().box(0.075, 0.02, 0.012, W, [0, 0.019, 0], [0, 0, -0.75], 0.004).box(0.075, 0.02, 0.012, W, [0, -0.019, 0], [0, 0, 0.75], 0.004).mesh({ outline: false }); q.position.set(x, -0.055, -1.822); g.add(q); ar.push(q); }
  return { g, roll(t) { ar.forEach((q, i) => { q.position.x = x - 0.075 + ((t * 0.12 + i * 0.075) % 0.15); }); } };
}
function bouncer(a, b) {
  const x = a + 0.18, g = new THREE.Group(), coil = spring(0.085, 0.22, 4), plate = new Part().cyl(0.13, 0.13, 0.03, GOLD, [0, 0, 0]).mesh(); coil.position.set(x, -0.25, -1.93); plate.position.set(x, -0.017, -1.93);
  g.add(coil, plate, new Part().box(0.3, 0.04, 0.2, WOOD, [x, -0.27, -1.93], [0, 0, 0], 0.01).mesh(), new Part().box(0.045, 0.2, 0.012, '#ffd24a', [b - 0.09, 0.21, -2.015], [0, 0, -0.25], 0.004).add(new THREE.ConeGeometry(0.062, 0.1, 3), '#ffd24a', [b - 0.055, 0.345, -2.015], [0, 0, -0.25], [1, 1, 0.2]).mesh({ outline: false, shadow: false })); // Pfeil: Wurf nach oben
  return { g, pop(t) { const k = t < 0.5 ? Math.sin(t / 0.5 * PI * 3) * (1 - t / 0.5) * 0.12 : 0; plate.position.y = -0.017 + k; coil.scale.y = 1 + k / 0.22; } };
}
