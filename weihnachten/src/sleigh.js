// Schlittenfahrt: erst das Dach mit dem leeren Geschirr, dann das vereiste Tal mit allen früheren Orten als kleinen Häusern.
// Regeln der Fahrt stehen in slide.js, der Ablauf in state.js (step: 'ride'), hier nur Bild und Bewegung.
import * as THREE from 'three';
import { Part, group, at, glow, spot, ease } from './kit.js';
import * as A from './actors.js';
import { house, tree } from './props.js';
import { space, path } from './nav.js';
import { N, DIRS, STEP, START, BLOCK, BELT, ICING, MEN, KING, CAMEL, STOPS, cellOf, slide } from './slide.js';

const PI = Math.PI, W = '#f3f7ff', RED = '#c2273a', GOLD = '#e9b43c', WINE = '#7d1230', WOOD = '#7a5230', BRICK = '#a5402b', INKY = '#2a2430';
const clamp = (v) => Math.max(0, Math.min(1, v)), smooth = (k) => k * k * (3 - 2 * k), spinTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/* Gespann in Figurengröße, Blick nach +z: vorn das Geschirr, dahinter Weihnachtsmann und Paket, der Sack, hinten die beiden */
export const PULL = 0.88, REACH = 1.3, SEAT = { santa: [0.235, 0.03, 0.16], gudrun: [-0.235, 0.21, 0.16], sack: [0, 0.47, -0.36], dina: [-0.24, 0.23, -0.79], tam: [0.24, 0.23, -0.79], pot: [0, 0.24, -0.93] };
export function sleigh() {
  const p = new Part(); for (const s of [-1, 1]) { p.tube([[s * 0.38, 0.04, -1.02], [s * 0.38, 0.03, -0.3], [s * 0.38, 0.03, 0.4], [s * 0.38, 0.16, 0.6], [s * 0.38, 0.34, 0.57]], 0.032, GOLD, 18).box(0.05, 0.3, 1.44, RED, [s * 0.465, 0.37, -0.31], [0, 0, 0], 0.03).box(0.075, 0.045, 1.48, GOLD, [s * 0.465, 0.53, -0.31], [0, 0, 0], 0.02); for (const z of [-0.8, -0.1, 0.36]) p.cyl(0.02, 0.02, 0.16, GOLD, [s * 0.38, 0.11, z], [0, 0, 0], 8); p.cyl(0.022, 0.022, 0.5, GOLD, [s * 0.44, 0.6, -1.0], [0, 0, 0], 8); }
  p.box(0.92, 0.06, 1.5, WINE, [0, 0.2, -0.29], [0, 0, 0], 0.02).box(0.94, 0.4, 0.06, RED, [0, 0.41, 0.44], [0.16, 0, 0], 0.03).box(0.98, 0.05, 0.085, GOLD, [0, 0.61, 0.475], [0.16, 0, 0], 0.02).ring(0.44, 0.024, GOLD, [0, 0.85, -1.0], [0, 0, 0], [1, 0.18, 1], PI);
  p.box(0.9, 0.14, 0.05, WINE, [0, 0.62, -0.08], [0, 0, 0], 0.03); // Rückenlehne
  const strap = (y0, z0, y1, z1) => { const q = new Part(); for (const s of [-1, 1]) q.tube([[s * 0.36, 0.4, 0.46], [s * 0.35, (y0 + 0.4) / 2, 0.66], [s * 0.33, y0, z0]], 0.022, WOOD, 8); return q.ring(0.33, 0.034, WOOD, [0, y1, z1]).ball(0.04, GOLD, [0, y1 - 0.03, z1 + 0.35]).ball(0.034, GOLD, [-0.2, y1 - 0.03, z1 + 0.28]).ball(0.034, GOLD, [0.2, y1 - 0.03, z1 + 0.28]).mesh(); };
  const on = strap(0.62, PULL, 0.62, PULL), off = strap(0.06, 0.82, 0.05, PULL + 0.08);
  return { g: group(p.mesh(), on, off), harness: (v) => { on.visible = v; off.visible = !v; } };
}
export function sackMesh() { return new Part().ball(0.4, '#8a5a34', [0, 0, 0], [1.02, 0.72, 0.72], [0, 0, 0], 22).ball(0.16, '#8a5a34', [0.2, 0.24, 0], [1.1, 0.9, 0.9]).ring(0.09, 0.028, GOLD, [0.27, 0.3, 0], [0.9, 0.9, 0]).ball(0.1, '#7a4c2a', [0.33, 0.36, 0], [1.1, 0.8, 1]).ball(0.3, '#ffd95e', [-0.08, 0.12, 0.03], [0.95, 0.6, 0.8]).cap(0.035, 0.2, '#ffd95e', [-0.12, 0.02, 0.27], [0.1, 0, 0]).cap(0.032, 0.12, '#ffd95e', [0.06, 0.08, 0.28], [0.1, 0, 0]).mesh(); }
// Gudrun, schlecht verkleidet: Paket mit Zierring und Kennzeichen, also ein Scheinwerfer
function headlight() {
  const g = A.gooseParcel(), p = new Part().ring(0.215, 0.028, GOLD, [0.06, 0.37, 0.275], [0, 0, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; p.ball(0.022, '#fff6da', [0.06 + Math.sin(a) * 0.215, 0.37 + Math.cos(a) * 0.215, 0.3], [1, 1, 0.6], [0, 0, 0], 8); }
  p.box(0.3, 0.1, 0.02, W, [0.0, 0.2, 0.275], [0, 0, -0.06], 0.02).box(0.05, 0.05, 0.024, '#2f4d7d', [-0.1, 0.206, 0.277], [0, 0, -0.06], 0.005); for (let i = 0; i < 3; i++) p.box(0.022, 0.05, 0.024, INKY, [-0.03 + i * 0.05, 0.202 - i * 0.003, 0.277], [0, 0, -0.06], 0.004);
  g.body.add(p.mesh()); return g;
}
// Setzt Figuren ins Gespann; k = Größe des ganzen Gespanns
function crew(k, who) {
  const s = sleigh(), rig = new THREE.Group(), actors = {}, sack = sackMesh(); rig.scale.setScalar(k); rig.add(s.g, sack); sack.position.set(...SEAT.sack);
  for (const id of who) { const a = { santa: A.santa, gudrun: headlight, dina: A.lead, tam: A.partner, rentier: A.rentier }[id](); a.heavy = true; actors[id] = a; rig.add(a.root); if (id === 'rentier') a.place(0, PULL, 0, 0); else { const [x, y, z] = SEAT[id]; a.place(x, z, 0, y); } }
  actors.santa.root.scale.setScalar(0.86); actors.gudrun.root.scale.setScalar(0.84); for (const id of ['dina', 'tam']) if (actors[id]) actors[id].root.scale.setScalar(0.9); actors.santa.pose('sit', 0);
  return { rig, actors, sack, harness: s.harness };
}

/* Kleine Fassungen der früheren Orte, je ein Feld groß; Vorderseite +z */
const lights = (p) => p.mesh({ material: glow, outline: false, shadow: false });
function mini(kind) {
  const p = new Part(), l = new Part();
  if (kind === 'factory') { // Sägezahndach, Schornstein, Rolltor
    p.box(0.66, 0.34, 0.42, '#6f9a83', [0, 0.17, -0.12], [0, 0, 0], 0.015).box(0.68, 0.04, 0.44, '#2f5748', [0, 0.34, -0.12], [0, 0, 0], 0.01); for (let i = 0; i < 3; i++) p.prism([[-0.1, 0], [0.1, 0], [0.1, 0.15]], 0.4, '#2f5748', [-0.21 + i * 0.21, 0.35, -0.12]).box(0.24, 0.035, 0.4, W, [-0.22 + i * 0.21, 0.45, -0.12], [0, 0, Math.atan2(0.15, 0.2)], 0.015);
    p.cyl(0.05, 0.06, 0.34, BRICK, [-0.24, 0.55, -0.24]).ring(0.055, 0.016, W, [-0.24, 0.72, -0.24]).box(0.26, 0.22, 0.03, '#c98f52', [0.05, 0.13, 0.1], [0, 0, 0], 0.01).box(0.3, 0.04, 0.06, GOLD, [0.05, 0.26, 0.11], [0, 0, 0], 0.01); for (let i = 0; i < 3; i++) p.box(0.25, 0.008, 0.035, '#8a5a34', [0.05, 0.07 + i * 0.055, 0.1], [0, 0, 0], 0.003); for (const x of [-0.2]) l.box(0.12, 0.1, 0.02, '#ffd98a', [x, 0.2, 0.095], [0, 0, 0], 0.008);
  }
  if (kind === 'office') { // Lebkuchen mit Zuckerguss
    p.box(0.5, 0.32, 0.48, '#c9853f', [0, 0.16, -0.06], [0, 0, 0], 0.03); for (const s of [-1, 1]) { p.box(0.38, 0.05, 0.56, '#8a4f26', [s * 0.14, 0.42, -0.06], [0, 0, -s * 0.72], 0.02).box(0.33, 0.045, 0.54, W, [s * 0.13, 0.45, -0.06], [0, 0, -s * 0.72], 0.03); for (let i = 0; i < 4; i++) p.ball(0.032, ['#c2273a', '#3f8f4f', GOLD, '#5fb7c9'][i], [s * 0.17, 0.46, -0.26 + i * 0.14], [1, 0.8, 1], [0, 0, 0], 8); }
    p.prism([[-0.24, 0.3], [0.24, 0.3], [0, 0.52]], 0.46, '#c9853f', [0, 0, -0.06]).box(0.15, 0.22, 0.03, '#8a4f26', [0, 0.11, 0.185], [0, 0, 0], 0.02).ball(0.014, W, [0.045, 0.11, 0.205], 1, [0, 0, 0], 6); for (let i = 0; i < 9; i++) p.ball(0.02, W, [-0.24 + i * 0.06, 0.315, 0.19], 1, [0, 0, 0], 6); for (const x of [-0.16, 0.16]) l.box(0.08, 0.08, 0.02, '#ffd98a', [x, 0.19, 0.18], [0, 0, 0], 0.008);
  }
  if (kind === 'aunt') { // rosa Häuschen mit offener Tür
    p.box(0.52, 0.34, 0.44, '#e2a0a6', [0, 0.17, -0.1], [0, 0, 0], 0.02).box(0.54, 0.05, 0.46, '#fbf0dc', [0, 0.03, -0.1], [0, 0, 0], 0.01); for (const s of [-1, 1]) p.box(0.38, 0.05, 0.54, BRICK, [s * 0.15, 0.44, -0.1], [0, 0, -s * 0.66], 0.02).box(0.34, 0.045, 0.52, W, [s * 0.14, 0.47, -0.1], [0, 0, -s * 0.66], 0.03);
    p.prism([[-0.25, 0.33], [0.25, 0.33], [0, 0.53]], 0.42, '#e2a0a6', [0, 0, -0.1]).box(0.22, 0.29, 0.03, '#fbf0dc', [0, 0.145, 0.12], [0, 0, 0], 0.01).box(0.3, 0.035, 0.14, '#7d1230', [0, 0.32, 0.17], [0.35, 0, 0], 0.01); l.box(0.15, 0.24, 0.02, '#ffd98a', [0, 0.125, 0.133], [0, 0, 0], 0.005).box(0.02, 0.1, 0.12, '#ffd98a', [0.262, 0.2, -0.12], [0, 0, 0], 0.005).box(0.02, 0.1, 0.12, '#ffd98a', [-0.262, 0.2, -0.12], [0, 0, 0], 0.005);
  }
  if (kind === 'hut') { // Verhörraum: Flachbau, Lampe auf Grill
    p.box(0.62, 0.32, 0.56, '#5f8a94', [0, 0.16, 0], [0, 0, 0], 0.02).box(0.68, 0.05, 0.62, '#2f4d57', [0, 0.33, 0], [0, 0, 0], 0.015).box(0.62, 0.05, 0.56, W, [0, 0.37, 0], [0, 0, 0], 0.025).box(0.16, 0.24, 0.03, '#2f4d57', [-0.12, 0.12, 0.285], [0, 0, 0], 0.01).cyl(0.012, 0.012, 0.18, INKY, [0.18, 0.47, 0.1], [0, 0, 0], 6).cone(0.09, 0.09, INKY, [0.18, 0.56, 0.1], [0, 0, 0], 14); l.ball(0.045, '#ff9a3a', [0.18, 0.51, 0.1], 1, [0, 0, 0], 10).box(0.2, 0.09, 0.02, '#ff9a3a', [0.15, 0.2, 0.285], [0, 0, 0], 0.005); for (let i = 0; i < 4; i++) p.box(0.012, 0.1, 0.012, INKY, [0.08 + i * 0.047, 0.2, 0.3], [0, 0, 0], 0.003);
  }
  if (kind === 'oven') { const o = 0.95; p.cyl(0.27 * o, 0.3 * o, 0.42, '#3a3340', [0, 0.23, 0]).ring(0.28 * o, 0.03, GOLD, [0, 0.44, 0]).cyl(0.24 * o, 0.24 * o, 0.03, '#5a3018', [0, 0.455, 0]).cyl(0.045, 0.045, 0.4, '#3a3340', [-0.12, 0.62, -0.1]).cone(0.09, 0.08, '#3a3340', [-0.12, 0.85, -0.1]); for (const [x, z] of [[0.06, 0.05], [-0.05, 0.12], [0.14, -0.05], [0.02, -0.03]]) p.ball(0.06, x > 0.05 ? '#8d4a24' : '#7a3d1c', [x, 0.5, z]); l.box(0.16, 0.09, 0.02, '#ff9a3a', [0, 0.2, 0.275], [0, 0, 0], 0.01); }
  if (kind === 'drift') { p.ball(0.34, W, [0, 0.02, 0], [1, 0.42, 1]).ball(0.2, W, [0.12, 0.1, 0.12], [1, 0.6, 1]); for (const [x, z, h] of [[-0.12, -0.12, 0.55], [0.14, -0.06, 0.42], [-0.04, 0.14, 0.34]]) p.cone(h * 0.28, h * 0.62, '#25603f', [x, 0.12 + h * 0.31, z], [0, x, 0], 12).cone(h * 0.2, h * 0.5, '#2c6e4a', [x, 0.12 + h * 0.62, z], [0, z, 0], 12).ball(h * 0.09, W, [x, 0.12 + h * 0.87, z], [1, 0.6, 1]); }
  const g = group(p.mesh()); if (l.list.length) g.add(lights(l)); return g;
}
export const present = (c, r) => new Part().box(0.12, 0.1, 0.12, c, [0, 0.05, 0], [0, 0, 0], 0.012).box(0.03, 0.105, 0.125, r, [0, 0.051, 0], [0, 0, 0], 0.004).box(0.125, 0.105, 0.03, r, [0, 0.051, 0], [0, 0, 0], 0.004).ball(0.025, r, [-0.02, 0.115, 0], [1.3, 0.8, 0.8], [0, 0, 0], 8).ball(0.025, r, [0.02, 0.115, 0], [1.3, 0.8, 0.8], [0, 0, 0], 8).mesh();
const place = (g, x, z, y = 0, ry = 0, k = 1) => { g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(k); return g; };

/* ---------- Auf dem Dach ---------- */
export const ROOF = { y: 0.5, half: 1.85, k: 0.9, x: [0.02, 0.32], z: -0.78, flue: [-1.42, -0.95], hw: 0.33, rim: 1.3, sign: [0.62, -1.56], HARNESS: [0.02 + PULL * 0.9, -0.78] };
export const STAND = { dina: [-0.78, 1.42], tam: [0.0, 1.55], rentier: [1.35, 1.15] };
// Sack: erst senkrecht aus dem Schornstein, dann im Bogen auf seinen Platz im Schlitten
export function sackUp(t) { const k = clamp(t / 1.5), x1 = ROOF.x[1] + SEAT.sack[2] * ROOF.k, y1 = ROOF.y + SEAT.sack[1] * ROOF.k, up = 0.5; if (k < up) { const q = smooth(k / up); return { p: [ROOF.flue[0], ease(0.45, 1.95, q), ROOF.flue[1]], k: 0, tight: k / up < 0.8 }; } const q = (k - up) / (1 - up), s = smooth(q); return { p: [ease(ROOF.flue[0], x1, s), ease(1.95, y1, q * q) + Math.sin(q * PI) * 0.12, ease(ROOF.flue[1], ROOF.z, s)], k: s, tight: false }; }
// Schneehaube des Schilds: rutscht ab und fällt hinter dem Schlitten auf das Dach
export function capAt(t) { const q = Math.max(0, t - 0.35), y0 = ROOF.y + 1.72, y = Math.max(ROOF.y + 0.08, y0 - 4.2 * q * q); return { p: [ROOF.sign[0], y, ROOF.sign[1] + 0.02], down: clamp((y0 - y) / (y0 - ROOF.y - 0.08)) }; }

export function roofTop() {
  const root = new THREE.Group(), { y, half: H, k } = ROOF, C = crew(k, ['santa', 'gudrun']), actors = { ...C.actors }, add = (a) => { actors[a.id] = a; root.add(a.root); return a; };
  const S = { root, actors, spots: [], walls: [], blockers: [], close: true, build: true, light: { sky: 0xc4d6ff, ground: 0x7f7696, hemi: 1.0, dir: 2.0, col: 0xfff0d8, pos: [-3, 6.5, 5], night: 0.25 } };
  S.look = new THREE.Vector3(0, 1.2, -0.1); S.zoom = () => [2.45, 1.95]; S.stare = new THREE.Vector3(0.02, 1.15, -0.1); S.near = [2.15, 1.62]; S.stareYaw = 0; S.startYaw = 0; S.pitch = S.starePitch = 0.54;
  /* Dach: verschneite Fläche, ringsum Ziegelreihen */
  const p = new Part().box(H * 2, y - 0.02, H * 2, W, [0, y / 2 - 0.01, 0], [0, 0, 0], 0.05); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, q = H / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))) - 0.06; p.ball(0.13 + (i * 5 % 4) * 0.02, W, [Math.sin(a) * q, y - 0.03, Math.cos(a) * q], [1.5, 0.55, 1.5], [0, 0, 0], 12); } root.add(p.mesh());
  const t = new Part(); for (let s = 0; s < 4; s++) { const a = s * PI / 2, c = Math.cos(a), n = Math.sin(a); for (let r = 0; r < 3; r++) { const d = H + 0.08 + r * 0.15, yy = y - 0.06 - r * 0.15, m = 9 + r, w = (H + 0.16 + r * 0.13) * 2 / m; for (let i = 0; i < m; i++) { const u = (i + 0.5) * w - (H + 0.16 + r * 0.13), x = u * c + d * n, z = -u * n + d * c; t.box(w * 0.96, 0.05, 0.26, (i + r + s) % 3 ? BRICK : '#8f3524', [x, yy, z], [0, 0, 0], 0.03); } } } root.add(t.mesh());
  const ice = new Part(); for (let i = 0; i < 15; i++) ice.cone(0.03, 0.12 + (i * 7 % 5) * 0.03, '#cdefff', [-1.95 + i * 0.28, y - 0.13 - (i * 7 % 5) * 0.015, H + 0.12], [PI, 0, 0], 7); root.add(ice.mesh({ shadow: false }));
  /* Blick auf die Orte im Hintergrund */
  const hills = new Part(); for (const [x, z, r] of [[-2.0, -2.3, 0.62], [-0.95, -2.72, 0.66], [0.2, -2.85, 0.7], [1.25, -2.62, 0.66], [2.12, -2.15, 0.6]]) hills.ball(r, W, [x, y - 0.32, z], [1, 0.75, 0.62], [0, 0, 0], 16); root.add(hills.mesh());
  [['factory', -2.0, -2.24], ['office', -0.98, -2.66], ['aunt', 0.02, -2.8], ['hut', 1.22, -2.56], ['tree', 2.08, -2.1]].forEach(([m, x, z]) => { root.add(place(m === 'tree' ? tree() : mini(m), x, z, y + 0.12, 0, m === 'tree' ? 0.26 : 0.75)); });
  /* Schornstein, Schild mit Schneehaube, Seil */
  const [fx, fz] = ROOF.flue, hw = ROOF.hw, c = new Part(); for (const s of [-1, 1]) c.box(0.1, ROOF.rim - y, hw * 2, BRICK, [fx + s * (hw - 0.05), (ROOF.rim + y) / 2, fz], [0, 0, 0], 0.012).box(hw * 2, ROOF.rim - y, 0.1, BRICK, [fx, (ROOF.rim + y) / 2, fz + s * (hw - 0.05)], [0, 0, 0], 0.012).box(0.16, 0.08, hw * 2 + 0.08, W, [fx + s * (hw - 0.05), ROOF.rim + 0.02, fz], [0, 0, 0], 0.035).box(hw * 2 + 0.08, 0.08, 0.16, W, [fx, ROOF.rim + 0.02, fz + s * (hw - 0.05)], [0, 0, 0], 0.035); c.box(hw * 1.7, 0.02, hw * 1.7, INKY, [fx, y + 0.42, fz], [0, 0, 0], 0.005); for (let i = 0; i < 3; i++) c.box(hw * 2 + 0.012, 0.014, 0.012, '#d08a70', [fx, y + 0.2 + i * 0.2, fz + hw + 0.001], [0, 0, 0], 0.003); root.add(c.mesh());
  const [sx, sz] = ROOF.sign, disc = at(new THREE.Group(), sx, y + 1.72, sz + 0.03), sg = new Part().cyl(0.25, 0.25, 0.04, RED, [0, 0, 0], [PI / 2, 0, 0], 28).cyl(0.195, 0.195, 0.046, '#2f5fb8', [0, 0, 0], [PI / 2, 0, 0], 28); for (const e of [-1, 1]) sg.box(0.4, 0.045, 0.05, RED, [0, 0, 0.002], [0, 0, e * PI / 4], 0.005); disc.add(sg.mesh()); root.add(disc, new Part().cyl(0.03, 0.03, 1.75, '#9fb4c4', [sx, y + 0.87, sz], [0, 0, 0], 10).ball(0.13, W, [sx, y, sz], [1.3, 0.5, 1]).mesh());
  const cap = new Part().ball(0.3, W, [0, 0.02, 0.03], [1.05, 1.0, 0.55]).ball(0.17, W, [-0.12, 0.2, 0.03], [1.1, 0.9, 0.7]).ball(0.13, W, [0.15, 0.17, 0.05], [1.1, 0.9, 0.7]).mesh(); root.add(cap);
  const rope = new Part().cyl(0.018, 0.018, 1, '#d9b07a', [0, 0.5, 0], [0, 0, 0], 7).mesh(), coil = new Part().ring(0.1, 0.02, '#d9b07a', [fx + hw + 0.02, ROOF.rim - 0.16, fz + 0.18], [0, PI / 2, 0]).ring(0.085, 0.02, '#d9b07a', [fx + hw + 0.045, ROOF.rim - 0.17, fz + 0.18], [0, PI / 2, 0]).mesh(); root.add(rope, coil);
  C.rig.position.set(ROOF.x[0], y, ROOF.z); C.rig.rotation.y = PI / 2; root.add(C.rig);
  for (const [a, f] of [[A.lead(), 0.4], [A.partner(), 0.12], [A.rentier(), -0.5]]) add(a).place(...STAND[a.id], f, y);
  S.space = space({ box: H - 0.02, obs: [{ id: 'sleigh', x: 0.02 - 0.27 * k, z: ROOF.z, hw: 0.8 * k, hd: 0.5 * k, top: y + 1.25 }, { id: 'flue', x: fx, z: fz, hw: hw + 0.04, hd: hw + 0.04, top: ROOF.rim + 0.1 }, { id: 'sign', x: sx, z: sz, r: 0.1, top: y + 2 }] });
  /* Zustand */
  let stage = -1, fall = -1, haul = null, lead = null; const ren = actors.rentier, wide = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), hook = new THREE.Vector3(), rim = new THREE.Vector3(fx + hw - 0.1, ROOF.rim + 0.07, fz);
  const P = (id, h, r) => { const a = actors[id], s = spot(id, 0, 0, 0, r); s.fix = () => { a.root.getWorldPosition(s.p); S.root.worldToLocal(s.p); s.p.y += h; }; return s; }, spots = [P('santa', 0.75, 0.32), P('gudrun', 0.4, 0.3), P('rentier', 0.9, 0.42)];
  S.spots = [...spots, spot('sign', sx, y + 1.7, sz + 0.05, 0.36), spot('chimney', fx, y + 0.55, fz, 0.42)];
  const strap = (now) => { if (lead) return; lead = { t: now ? 9 : 0 }; ren.heavy = true; const [x, z] = ROOF.HARNESS; if (now) ren.place(x, z, PI / 2, y); else { const from = [ren.home.x, ren.home.z], len = Math.hypot(x - from[0], z - from[1]); ren.walk({ pts: [from, [x, z]], len, delay: 0, dur: 0.9 }, PI / 2); } };
  S.sync = (st, talking) => { const n = st.ride.at, first = stage < 0; if (first) { fall = n ? 9 : -1; if (n >= 2) strap(true); } if (!talking && n === 2) strap(false); if (n === 1 && stage === 0 && fall < 0) fall = 0; stage = n; };
  S.snap = () => {};
  S.onShake = (st) => { if (st.ride.at === 1 && stage === 0) { fall = 0; S.cue?.('thud'); } return 0; };
  S.moving = () => fall >= 0 && fall < 0.1 ? [Array.from({ length: 46 }, (_, i) => { const [x, yy, z] = capAt(i * 0.05).p; return [[x, yy, z], [x + 0.25, yy, z], [x - 0.25, yy, z]]; })] : [];
  S.act = (n) => { if (n === 'harness') strap(false); if (n === 'haul' && !haul) { haul = { t: 0 }; S.cue?.('slide'); } };
  S.update = (dt) => {
    if (fall >= 0 && fall < 9) fall += dt; const f = capAt(Math.max(0, fall)), d = smooth(f.down); cap.position.set(...f.p); cap.scale.set(1 + d * 0.35, 1 - d * 0.55, 1 + d * 0.2);
    if (lead) lead.t += dt; C.harness(!!lead && lead.t > 0.9);
    const q = haul ? smooth(clamp((haul.t += dt) / 1.0)) : 0; C.rig.position.x = ease(ROOF.x[0], ROOF.x[1], q); if (lead && lead.t > 0.95) { ren.home.x = ROOF.HARNESS[0] + C.rig.position.x - ROOF.x[0]; if (!ren.fly && !ren.hop) ren.root.position.copy(ren.home); }
    const s = haul ? sackUp(haul.t) : null; C.sack.visible = !!s; if (s) { const v = hook.set(...s.p); C.rig.updateMatrixWorld(); S.root.localToWorld(v); C.rig.worldToLocal(v); C.sack.position.copy(v); const w = s.tight ? 0.62 : 1; C.sack.scale.set(w, s.tight ? 1.25 : 1, s.tight ? 0.72 : 1); C.sack.rotation.y = (1 - s.k) * -PI / 2; if (haul.t > 1.45 && !haul.hit) { haul.hit = true; S.cue?.('thud'); } }
    coil.visible = !lead || lead.t < 0.9; rope.visible = !coil.visible && !(haul && haul.t > 0.75); if (rope.visible) { hook.set(C.rig.position.x - 1.0 * k, y + 0.62 * k, ROOF.z); wide.copy(hook).sub(rim); rope.position.copy(rim); rope.scale.set(1, wide.length(), 1); rope.quaternion.setFromUnitVectors(up, wide.normalize()); }
    actors.santa.pose('sit', performance.now() / 1000 * 4); actors.gudrun.shine(0.75); for (const s2 of spots) s2.fix();
  };
  return S;
}

/* ---------- Im Tal ---------- */
export const U = 0.78, K = 0.315, FIG = 0.36, posOf = (x) => { const [r, c] = cellOf(x); return [(c - 2.5) * U, (r - 2.5) * U]; }, FACE = { s: 0, e: PI / 2, n: PI, w: -PI / 2 };
export const TURN = 0.2, CELLT = 0.15, BELTT = 0.3;
// Fahrt als reine Funktion der Zeit: Drehen am Platz, dann Feld für Feld; auf dem laufenden Band langsamer
export function legs(from, dir0, r, s) { const out = []; let t = 0, p = posOf(from), f = FACE[dir0]; const d0 = s.dirs[0] || s.dir, turn = Math.abs(Math.atan2(Math.sin(FACE[d0] - f), Math.cos(FACE[d0] - f))) > 0.1 ? TURN : 0.04; out.push({ t, dur: turn, a: p, b: p, f0: f, f1: FACE[d0] }); t += turn; f = FACE[d0]; s.path.forEach((x, i) => { const on = r.n >= 1 && BELT.includes(i ? s.path[i - 1] : from) && (i > 0), b = posOf(x), dur = on ? BELTT : CELLT; out.push({ t, dur, a: p, b, f0: f, f1: FACE[s.dirs[i]], x, belt: on }); t += dur; p = b; f = FACE[s.dirs[i]]; }); if (Math.abs(Math.atan2(Math.sin(FACE[s.dir] - f), Math.cos(FACE[s.dir] - f))) > 0.1) { out.push({ t, dur: TURN, a: p, b: p, f0: f, f1: FACE[s.dir] }); t += TURN; } return { list: out, dur: t }; }
export function rideAt(l, t) { const q = l.list.findLast((e) => t >= e.t) || l.list[0], k = clamp((t - q.t) / q.dur); return { x: ease(q.a[0], q.b[0], k), z: ease(q.a[1], q.b[1], k), f: spinTo(q.f0, q.f1, smooth(clamp(k * 1.6))), belt: !!q.belt, done: t >= l.dur }; }
const NEAR = [1.15, 0.95], MANK = 0.4;
export const LOT = 30, KING2 = [-1.42, 2.62], CAMEL_X = -0.13;
// Figuren und Häuser: Platz, Blickrichtung
const FOLK = { foreman: [6, 0.2, 0.24, 0.1], lawyer: [11, -0.2, -0.24, -0.5], aunt: [24, 0.2, -0.24, 0.6] };
export const kingWay = (S, x, man) => { const [a, b] = posOf(x), pts = [posOf(KING), ...(path(S, posOf(KING), KING2, [[a, b, REACH * K], [...posOf(MEN[man]), 0.24]], 0.14) || [])]; let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return { pts, len, delay: 0.9, dur: Math.max(0.4, len / 2.2) }; };

export function valley() {
  const root = new THREE.Group(), C = crew(K, ['santa', 'gudrun', 'dina', 'tam', 'rentier']), actors = { ...C.actors }, { rig } = C, add = (a, k = FIG) => { actors[a.id] = a; a.heavy = true; a.jump = 0.3; a.lift = 0.08; a.root.scale.setScalar(k); root.add(a.root); return a; };
  const S = { root, actors, spots: [], walls: [], blockers: [], close: true, build: true, map: true, pitch: 0.98, light: { sky: 0xb4c8ff, ground: 0x6f6a94, hemi: 0.95, dir: 1.7, col: 0xffeed0, pos: [-3.5, 7, 3.5], night: 0.35 } };
  S.look = new THREE.Vector3(0, 0.1, 0.02); S.zoom = () => [3.05, 2.65]; S.near = NEAR; S.stareYaw = 0; S.startYaw = 0; S.starePitch = 0.68; root.add(rig); C.harness(true); for (const a of Object.values(C.actors)) a.jump = 0.35;
  /* Eis mit Feldern, damit man abzählen kann, wie weit es rutscht */
  const ice = new Part(), corner = [0, 5, 30, 35]; for (let x = 0; x < N * N; x++) { const [a, b] = posOf(x), [r, c] = cellOf(x); ice.box(U - 0.025, 0.05, U - 0.025, (r + c) % 2 ? '#b9dcf3' : '#cbe7f8', [a, 0.012, b], [0, 0, 0], 0.03); if (!BLOCK[x] && x % 3 === 1) ice.tube([[a - 0.2, 0.04, b + 0.1], [a, 0.04, b - 0.04], [a + 0.22, 0.04, b - 0.12]], 0.006, '#eaf7ff', 6); } root.add(ice.mesh({ outline: false }));
  const rim = new Part(), E = N * U / 2; for (let i = 0; i < 44; i++) { const a = i / 44 * PI * 2, q = Math.min(3.0, (E + 0.2) / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)))), x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > 2.3 && x < -0.9) continue; rim.ball(0.17 + (i * 7 % 5) * 0.012, W, [x, 0.0, z], [1.25, 0.75, 1.25], [0, 0, 0], 12); } root.add(rim.mesh());
  const c0 = (x, dx = 0, dz = 0) => { const [a, b] = posOf(x); return [a + dx, b + dz]; };
  const solid = [], put = (g, x, ry = 0, k = 1, dx = 0, dz = 0) => { root.add(place(g, ...c0(x, dx, dz), 0.03, ry, k)); solid.push([x, g]); return g; };
  put(mini('factory'), 6); put(mini('office'), 11, -PI / 2); put(mini('aunt'), 24, PI / 2, 0.92, -0.04); put(mini('hut'), 14, 0, 0.82, 0, -0.08); put(mini('oven'), 17, 0, 0.82); for (const x of corner.slice(0, 2)) put(mini('drift'), x, x);
  const fir = put(tree(), 33, 0, 0.36), hooks = new Part(); for (let i = 0; i < 8; i++) { const a = -1.15 + (i % 4) * 0.77 + (i > 3 ? 0.38 : 0), yy = i > 3 ? 1.5 : 0.8, q = i > 3 ? 0.62 : 0.92; hooks.ring(0.075, 0.024, '#ffe27a', [Math.sin(a) * q, yy, Math.cos(a) * q], [0, a, 0]); } const hook = hooks.mesh(); fir.add(hook); put(house({ wall: '#e8b9a0', roof: '#2f4d7d', sign: true }), 35, -0.5, 0.36, 0, -0.02);
  /* Dach, von dem es losging */
  { const p = new Part().prism([[-0.34, 0], [0.34, 0], [0, 0.34]], 0.4, BRICK, [0, 0.1, 0]).box(0.6, 0.12, 0.36, '#f0dcb4', [0, 0.06, 0], [0, 0, 0], 0.01).box(0.14, 0.3, 0.14, BRICK, [-0.16, 0.36, 0], [0, 0, 0], 0.01).box(0.18, 0.05, 0.18, W, [-0.16, 0.52, 0], [0, 0, 0], 0.02); for (const s of [-1, 1]) p.box(0.46, 0.05, 0.42, W, [s * 0.17, 0.3, 0], [0, 0, -s * 0.785], 0.025); root.add(place(p.mesh(), posOf(START)[0], -2.78, 0.02)); }
  /* Laderampe und Band, Zuckerguss, Fußmatte, Parkplatz, Ziel am Baum */
  { const p = new Part(), [a, b] = posOf(STOPS[0]); p.box(0.64, 0.03, 0.64, '#8a8f98', [a, 0.035, b], [0, 0, 0], 0.01); for (let i = 0; i < 6; i++) p.box(0.1, 0.034, 0.06, i % 2 ? INKY : GOLD, [a - 0.27 + i * 0.108, 0.036, b - 0.29], [0, 0, 0], 0.004).box(0.1, 0.034, 0.06, i % 2 ? GOLD : INKY, [a - 0.27 + i * 0.108, 0.036, b + 0.29], [0, 0, 0], 0.004); root.add(p.mesh({ outline: false })); }
  const band = new Part(), [bx, bz] = posOf(BELT[0]), arrows = new THREE.Group(), L = BELT.length * U; band.box(L - 0.02, 0.045, 0.6, '#3a3340', [bx + U / 2, 0.035, bz], [0, 0, 0], 0.02); for (const s of [-1, 1]) band.box(L, 0.07, 0.045, '#c98f52', [bx + U / 2, 0.045, bz + s * 0.32], [0, 0, 0], 0.015); root.add(band.mesh());
  for (let i = 0; i < 4; i++) { const m = new Part().box(0.2, 0.012, 0.055, GOLD, [-0.02, 0, -0.06], [0, -0.75, 0], 0.005).box(0.2, 0.012, 0.055, GOLD, [-0.02, 0, 0.06], [0, 0.75, 0], 0.005).mesh({ outline: false }); m.position.set(0, 0.064, bz); arrows.add(m); } root.add(arrows);
  { const [a, b] = posOf(ICING), p = new Part(); for (const [x, z, r] of [[0, 0, 0.27], [-0.16, 0.14, 0.17], [0.17, 0.13, 0.18], [0.14, -0.16, 0.18], [-0.17, -0.12, 0.17], [0.28, 0, 0.13]]) p.ball(r, '#fff8fb', [a + x, 0.03, b + z], [1, 0.14, 1], [0, 0, 0], 16); for (let i = 0; i < 9; i++) p.cap(0.011, 0.03, ['#c2273a', '#3f8f4f', GOLD][i % 3], [a - 0.24 + (i * 0.17) % 0.5, 0.068, b - 0.2 + (i * 0.23) % 0.42], [PI / 2, i, 0]); root.add(p.mesh()); }
  { const [a, b] = posOf(STOPS[2]), p = new Part().box(0.24, 0.02, 0.42, BRICK, [a - 0.24, 0.045, b], [0, 0, 0], 0.008).box(0.18, 0.022, 0.36, '#d9a273', [a - 0.24, 0.046, b], [0, 0, 0], 0.006); for (const s of [-1, 1]) p.ball(0.05, '#2f7a45', [a - 0.35, 0.09, b + s * 0.3], [1, 1.3, 1], [0, 0, 0], 10).cyl(0.035, 0.028, 0.06, BRICK, [a - 0.35, 0.05, b + s * 0.3]); root.add(p.mesh()); }
  { const [a, b] = posOf(LOT), p = new Part(); for (const s of [-1, 1]) p.box(0.72, 0.012, 0.035, '#fffdf8', [a, 0.045, b + s * 0.31], [0, 0, 0], 0.003); p.cyl(0.015, 0.015, 0.5, '#9fb4c4', [a - 0.3, 0.27, b - 0.33], [0, 0, 0], 8).box(0.19, 0.19, 0.025, '#2f5fb8', [a - 0.3, 0.56, b - 0.325], [0, 0, 0], 0.03).box(0.025, 0.12, 0.012, '#ffffff', [a - 0.33, 0.56, b - 0.309], [0, 0, 0], 0.003).ring(0.026, 0.011, '#ffffff', [a - 0.31, 0.588, b - 0.309], [0, 0, 0]); root.add(p.mesh()); }
  const mounds = MEN.map((x) => { const m = new Part().ball(0.25, W, [0, 0, 0], [1.2, 0.18, 1.2], [0, 0, 0], 18).ball(0.09, W, [0.2, 0.01, 0.14], [1, 0.5, 1]).ball(0.022, '#1d1420', [-0.08, 0.055, 0.12]).ball(0.022, '#1d1420', [0.03, 0.055, 0.16]).mesh(); root.add(place(m, ...c0(x), 0.03)); return m; });
  /* Figuren */
  for (const [k, a] of [['foreman', A.foreman()], ['lawyer', A.lawyer()], ['aunt', A.aunt()]]) { const [x, dx, dz, f] = FOLK[k]; add(a, k === 'foreman' ? 0.42 : k === 'aunt' ? 0.27 : 0.3).place(...c0(x, dx, dz), f, 0.03); solid.push([x, a.root]); }
  const man = add(A.snowman(), MANK), king = add(A.king()), camel = add(A.camel(), 0.38), elf = add(A.elf(false), 0.24), mop = A.elf(true); elf.place(...c0(33), 0, 0.92); mop.id = 'mop'; add(mop, 0.24).place(...c0(14, 0.12, 0.26), 0.2, 0.03); solid.push([14, mop.root]); man.level = man.cur = 0;
  const gifts = [[6, -0.24, 0.27, RED, GOLD], [11, -0.26, 0.27, '#2f4d7d', W]].map(([x, dx, dz, a, b], i) => { const g = present(a, b); g.userData.n = i + 1; root.add(place(g, ...c0(x, dx, dz), 0.03, 0.3)); solid.push([x, g]); return g; });
  const cal = new Part().box(0.36, 0.42, 0.05, W, [0, 0, 0], [0, 0, 0], 0.01).box(0.36, 0.11, 0.06, RED, [0, 0.16, 0], [0, 0, 0], 0.01).ball(0.05, '#ff8f9c', [0, -0.06, 0.03], [1, 1, 0.4]).ball(0.022, GOLD, [0, -0.06, 0.05], [1, 1, 0.4]).mesh(); cal.position.set(0.6, 0.98, 0.16); cal.rotation.z = -0.08; man.body.add(cal);
  const pot = new Part().ball(0.14, '#fbf0dc', [0, 0.13, 0], [1, 0.85, 1]).ring(0.075, 0.02, '#fbf0dc', [-0.15, 0.14, 0], [0, 0, 0]).tube([[0.11, 0.1, 0], [0.2, 0.16, 0], [0.24, 0.24, 0]], 0.028, '#fbf0dc', 8).ball(0.035, RED, [0, 0.27, 0]).ring(0.12, 0.012, RED, [0, 0.14, 0]).mesh(), steam = new Part().tube([[0.24, 0.3, 0], [0.2, 0.42, 0], [0.27, 0.54, 0], [0.22, 0.66, 0]], 0.018, W, 10).mesh({ outline: false, shadow: false }); pot.add(steam); rig.add(pot);
  /* Licht des Sterns auf dem Eis und Ring um das nächste Ziel */
  const beam = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); beam.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.07, 0, 0, 0.07, 0, 0, 0.24, 0, 1, -0.07, 0, 0, 0.24, 0, 1, -0.24, 0, 1]), 3)); beam.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array([0.85, 0.85, 0, 0.85, 0, 0].flatMap((a) => [1, 0.86, 0.36, a])), 4)); beam.position.y = 0.075; beam.renderOrder = 3; root.add(beam);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.36, 40), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, depthWrite: false })); ring.rotation.x = -PI / 2; ring.position.y = 0.082; ring.renderOrder = 3; root.add(ring);
  const chev = DIRS.map((d) => { const m = new Part().box(0.17, 0.02, 0.045, '#fffdf8', [-0.052, 0, 0], [0, 0.8, 0], 0.008).box(0.17, 0.02, 0.045, '#fffdf8', [0.052, 0, 0], [0, -0.8, 0], 0.008).mesh(); m.rotation.y = FACE[d] + PI; root.add(m); return m; });
  /* Zustand */
  S.space = space({ round: 3.12, obs: Object.keys(BLOCK).filter((x) => x != LOT).map((x) => { const [a, b] = posOf(x); return { id: x, x: a, z: b, hw: 0.33, hd: 0.33, top: 1.3 }; }) }); S.solid = solid; S.rig = rig;
  // Was sich erst im Gespräch ändert (Band, Geschenke, Kanne, Haken, nächstes Ziel), schaltet S.act; ohne Gespräch gilt der gespeicherte Stand
  let r = null, move = null, swap = null, gone = false, belt = false, goal = 0, given = 0, thaw = false, pot1 = 0, hung = false, lit = false, talk = false, dim = 0, dusk = 0, sky = 0, sky1 = 0, watch = false, bump = 9, spun = 9, quiet = 0, roll = 0; const v = new THREE.Vector3(), aim = new THREE.Vector3();
  const manAt = (m) => { const [a, b] = posOf(MEN[m]); man.place(a, b, m ? -0.2 : 0.15, 0.05); };
  const goalAt = (n) => posOf(n === 3 ? MEN[r.man] : n === 4 ? KING : STOPS[Math.min(n, 5)]);
  const leave = (now) => { if (gone) return; gone = true; const [a, b] = posOf(LOT), [cx, cz] = posOf(CAMEL); if (now) { camel.place(a + CAMEL_X, b, 0, 0.04); king.place(...KING2, 0.5, 0.03); return; } camel.walk({ pts: [[cx + CAMEL_X, cz], [a + CAMEL_X, b]], len: U, delay: 0, dur: 0.9 }, 0); king.walk(kingWay(S.space, r.x, r.man), 0.5); };
  const S0 = (id, a, h, rad) => { const s = spot(id, 0, 0, 0, rad); s.fix = () => { a.root.getWorldPosition(s.p); S.root.worldToLocal(s.p); s.p.y += h; }; return s; };
  const people = [S0('foreman', actors.foreman, 0.2, 0.3), S0('lawyer', actors.lawyer, 0.2, 0.3), S0('aunt', actors.aunt, 0.2, 0.3), S0('snowman', man, 0.3, 0.3), S0('king', king, 0.3, 0.28), S0('camel', camel, 0.2, 0.32), S0('santa', actors.santa, 0.3, 0.16), S0('gudrun', actors.gudrun, 0.2, 0.15), S0('rentier', actors.rentier, 0.35, 0.17)], still = [spot('oven', ...((p) => [p[0], 0.3, p[1]])(posOf(17)), 0.32), spot('tree', ...((p) => [p[0], 0.75, p[1]])(posOf(33)), 0.34)];
  const taps = DIRS.map((d, i) => spot('m' + i, 0, 0.05, 0, 0.24));
  S.spots = [...people, ...still, ...taps];
  S.aim = (ray) => { if (!r) return null; const k = -(ray.origin.y - 0.05) / ray.direction.y, x = ray.origin.x + ray.direction.x * k, z = ray.origin.z + ray.direction.z * k, c = Math.round(x / U + 2.5), w = Math.round(z / U + 2.5), [a, b] = cellOf(r.x); if (k < 0 || c < 0 || w < 0 || c >= N || w >= N || (a === w) === (b === c)) return null; return 'm' + (a === w ? c > b ? 1 : 3 : w > a ? 2 : 0); }; // Tippen auf das Eis: Richtung vom Schlitten aus
  S.sync = (st, talking) => {
    const first = !r, was = r; r = { ...st.ride }; talk = !!talking;
    if (first || (!move && !talking)) { const [a, b] = posOf(r.x); rig.position.set(a, 0.05, b); rig.rotation.y = FACE[r.dir]; }
    if (first) { manAt(r.man); const [a, b] = posOf(KING), [c, d] = posOf(CAMEL); king.place(a, b, 0.3, 0.05); camel.place(c + CAMEL_X, d, 0, 0.05); } else if (!swap && was.man !== r.man) swap = { t: 0, to: r.man };
    if (talking && !first) return; const n = r.n; goal = given = n; belt = n >= 1; pot1 = n >= 3 ? 1 : 0; thaw = n >= 4; hung = n >= 6; lit = !!st.intro; dim = sky = 0; watch = false; if (n >= 5) leave(first); S.stare = null; S.near = NEAR; actors.elf = elf; actors.mop = mop;
  };
  S.rest = () => king.hop ? Math.max(0, king.hop.w.delay + king.hop.w.dur - king.hop.t) + 0.1 : 0; // solange der König noch unterwegs ist, fährt niemand
  S.snap = () => {};
  S.onShake = (st) => { spun = 0; if (r.man !== st.ride.man) { swap = { t: 0, to: st.ride.man }; r.man = st.ride.man; } return 0; };
  S.drive = (before, d) => { const s = slide(before.ride, d), l = legs(before.ride.x, before.ride.dir, before.ride, s); move = { l, t: 0, s }; if (s.hit === 'hut') { actors.elf = mop; actors.mop = elf; } if (s.path.length) S.cue?.('glide'); return l.dur + 0.35; };
  // Ausschnitt im Gespräch: wer redet, dazu immer ein Stück vom Schlitten
  S.view = (who, id, sp) => { if (sky || watch) return S.stare; const a = actors[id], out = a && !C.actors[id]; if (sp && !out && who !== 'door') return aim.copy(sp.p).lerp(v.copy(rig.position), Math.min(0.4, 0.4 / Math.max(0.1, sp.p.distanceTo(rig.position)))).setY(sp.id === 'tree' ? 0.7 : 0.34).clone(); if (out) { a.root.getWorldPosition(v); S.root.worldToLocal(v); } else if (who === 'door') v.set(posOf(35)[0], 0.1, posOf(35)[1]); else v.copy(rig.position); aim.copy(v); aim.y = a === elf ? 0.85 : 0.34; if (out || who === 'door') aim.lerp(v.copy(rig.position).setY(0.34), Math.min(0.45, 0.32 / Math.max(0.1, Math.hypot(aim.x - rig.position.x, aim.z - rig.position.z)))); return aim.clone(); };
  S.act = (n) => {
    if (n === 'star') lit = true; if (n === 'belt') { belt = true; S.cue?.('belt'); } if (n === 'gift') given = r.n; if (n === 'king') { leave(false); watch = true; S.stare = new THREE.Vector3(-1.45, 0.3, 1.9); } if (n === 'dim') dim = 1; if (n === 'bright') { dim = 0; pot1 = 1; } if (n === 'warm') { pot1 = 2; thaw = true; } if (n === 'hooks') hung = true;
    if (n === 'sky') { sky = 1; S.stare = new THREE.Vector3(0, 2.35, -1.6); S.near = [1.9, 1.35]; } if (n === 'back') { sky = 0; pot1 = 1; S.stare = null; S.near = NEAR; }
  };
  S.update = (dt) => {
    if (!r) return; const now = performance.now() / 1000;
    if (move) { move.t += dt; const q = rideAt(move.l, move.t); rig.position.set(q.x, 0.05, q.z); rig.rotation.y = q.f; if (q.done && !move.hit) { move.hit = true; if (move.s.hit === 'icing') S.cue?.('set'); else { bump = 0; S.cue?.('thud'); C.actors.rentier.shake(null); } } if (move.t > move.l.dur + 0.3) move = null; }
    bump += dt; const bk = bump < 0.3 ? Math.sin(bump / 0.3 * PI) : 0; rig.scale.set(K * (1 + bk * 0.04), K * (1 - bk * 0.05), K * (1 - bk * 0.06)); // staucht sich beim Anhalten, ragt aber nie übers Feld hinaus
    spun += dt; if (spun < 1.6) { rig.rotation.y = FACE[r.dir] + smooth(clamp(spun / 1.5)) * PI * 2; rig.position.y = 0.05 + Math.abs(Math.sin(spun * 7)) * 0.1 * clamp(1.5 - spun); } else if (!move) rig.position.y = 0.05;
    if (swap) { swap.t += dt; const u = swap.t; if (u > 0.9 && !swap.done) { swap.done = true; manAt(swap.to); } man.root.scale.setScalar(MANK * Math.max(0.02, u < 0.9 ? 1 - smooth(clamp((u - 0.25) / 0.6)) : smooth(clamp((u - 1.1) / 0.9)))); if (u > 2.05) { swap = null; man.root.scale.setScalar(MANK); } }
    man.mood = thaw ? 0 : -1; cal.visible = given >= 4; hook.visible = hung; gifts.forEach((g) => { g.visible = given >= g.userData.n; });
    pot.visible = pot1 > 0; if (pot1 === 2) { root.add(pot); const [a, b] = posOf(MEN[r.man]); pot.position.set(a - 0.2, 0.05, b + 0.24); pot.scale.setScalar(0.5); } else { if (pot.parent !== rig) rig.add(pot); pot.position.set(...SEAT.pot); pot.scale.setScalar(0.8); } steam.scale.y = 1 + Math.sin(now * 3) * 0.12;
    roll += dt * (belt ? 0.5 : 0); arrows.children.forEach((m, i) => { const k = (roll + i * L / 4) % L; m.position.x = bx - U / 2 + 0.1 + k * (L - 0.2) / L; });
    quiet += ((move || talk || spun < 1.6 || r.n > 5 ? 0 : 1) - quiet) * Math.min(1, dt * 8); const px = rig.position.x, pz = rig.position.z, near = 0.52 + Math.sin(now * 3) * 0.02;
    chev.forEach((m, i) => { const [a, b] = STEP[DIRS[i]]; m.visible = quiet > 0.5 && slide(r, DIRS[i]).path.length > 0; m.position.set(px + b * near, 0.1, pz + a * near); taps[i].p.set(px + b * 0.56, 0.05, pz + a * 0.56); });
    const [gx, gz] = goalAt(goal), dx = gx - px, dz = gz - pz, dist = Math.hypot(dx, dz), show = lit && goal < 6 && r.n === goal; // Ziel erreicht: der Ring wartet, bis das Gespräch vorbei ist
     ring.position.x = gx; ring.position.z = gz; ring.visible = show && dist > 0.2; ring.material.opacity = 0.65 + Math.sin(now * 4) * 0.25; ring.scale.setScalar(1 + Math.sin(now * 4) * 0.04);
    beam.visible = show && dist > 0.5; if (beam.visible) { beam.position.x = px + dx / dist * 0.36; beam.position.z = pz + dz / dist * 0.36; beam.rotation.y = Math.atan2(dx, dz); beam.scale.set(1, 1, Math.min(2.2, dist - 0.4)); }
    dusk += (dim - dusk) * Math.min(1, dt * 3); const Q = S.light; Q.hemi = ease(0.95, 0.5, dusk); Q.dir = ease(1.7, 0.5, dusk); Q.env = ease(0.34, 0.16, dusk); Q.night = ease(0.35, 0.7, dusk); sky1 += (sky - sky1) * Math.min(1, dt * 3); S.print = sky1;
    actors.santa.pose('sit', now * 4); actors.gudrun.shine(0.85); for (const s of people) s.fix();
  };
  Object.defineProperty(S, 'riding', { get: () => !!move || spun < 1.6 || !!swap });
  return S;
}
