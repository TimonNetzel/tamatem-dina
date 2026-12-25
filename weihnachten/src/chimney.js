// Der eine Kamin: Schacht im Querschnitt mit vier Klappen zu den früheren Kugeln, unten das Paket, darüber der Weihnachtsmann, darüber sein Sack.
// Regeln stehen in state.js (step: 'chimney'), hier nur Bild und Bewegung.
import * as THREE from 'three';
import { Part, group, at, glow, spot, ease, room } from './kit.js';
import * as A from './actors.js';
import { space } from './nav.js';
import { FLAPS, PILE, NIGHT, slip } from './state.js';

const PI = Math.PI, W = '#fbf7ee', RED = '#c2273a', GREEN = '#3f8f4f', GOLD = '#e9b43c', BRICK = '#a5402b', DARK = '#55241c', WOOD = '#7a5230', IRON = '#3a3340', NAVY = '#2f4d7d', BUTTER = '#ffd95e', H = 2.9;
export const PLACES = { dina: [-1.6, 0.2], tam: [-1.02, 0.98], rentier: [1.22, 0.85] };
export const SHAFT = { x: 0, z: -1.62, hw: 0.64, hd: 0.46, in: 0.56, open: 2.95, rim: 3.2 }, Z = -1.6;
export const NEST = 0.16, STAND = NEST + 0.9, STEP = 0.19, TALL = 1.35; // Unterkante des Pakets, der Stiefel, Höhe je Trittstein, Größe des Weihnachtsmanns
export const FLAP = [[-1.3, 2.58], [1.3, 2.58], [-1.3, 1.62], [1.3, 1.62]], LEDGE = 0.245;
const SACK = [0, 2.63, Z], DOWN = [1.45, 0.37, -0.85], LOGS = [-1.38, -1.55], SEAT = [1.5, 3.06, -1.6], RIDE = [1.0, 3.24, -1.88];
const mix = (a, b, k) => a.map((v, i) => ease(v, b[i], k)), clamp = (v) => Math.max(0, Math.min(1, v));

/* Bewegungen als reine Funktionen der Zeit, damit die Tests sie nachrechnen können */
export const floorAt = (n) => [-0.57 + n * 0.38, 0.17, -0.5], rungAt = (i) => [(i % 2 ? 1 : -1) * 0.41, STAND + STEP * (i + 1) - 0.1, -1.33];
export function sackAt(t) { const k = clamp((t - 0.35) / 0.85), q = k * k * 0.35 + k * 0.65, c = [0.2, 2.98, -0.45]; return { p: SACK.map((v, i) => v * (1 - q) ** 2 + 2 * q * (1 - q) * c[i] + q * q * DOWN[i]), k: q }; }
export function brickAt(from, to, t) { const k = clamp(t), out = from[2] < -1 ? 1 : 0, p = mix(from, to, k); p[2] += Math.sin(k * PI) * 0.35; p[1] += Math.sin(k * PI) * (out ? 0.12 : 0.25); return p; } // im Bogen vor dem Schacht vorbei
// Aufstieg: Höhe der Stiefel, seitliche Neigung und Schwung nach t Sekunden; bad = erster falscher Stein oder -1
export const climbTime = (bad) => bad < 0 ? 0.35 + 4 * 0.55 + 0.25 : 0.35 + bad * 0.55 + 1.2;
export function climbAt(bad, t) {
  const n = bad < 0 ? 4 : bad, q = (t - 0.35) / 0.55, full = STAND + STEP * n; if (q <= 0) return { y: STAND, k: 0, i: 0 };
  if (q < n) { const i = Math.floor(q), k = q - i; return { y: STAND + STEP * (i + k * k * (3 - 2 * k)), k, i }; }
  if (bad < 0) return { y: full, k: 0, i: 4 }; const u = (t - 0.35 - n * 0.55); // tritt daneben, hält kurz inne, rutscht ab
  if (u < 0.3) return { y: full + STEP * 0.5 * Math.sin(u / 0.3 * PI / 2), k: u / 0.3 * 0.5, i: n, miss: true }; if (u < 0.45) return { y: full + STEP * 0.5, k: 0.5, i: n, miss: true };
  const f = clamp((u - 0.45) / (0.16 + n * 0.05)), b = clamp((u - 0.61 - n * 0.05) / 0.35); return { y: f < 1 ? ease(full + STEP * 0.5, STAND, f * f) : STAND + Math.sin(b * PI) * 0.07 * (1 - b), k: 0, i: 0, fell: f, b };
}
// Hinaus: erst senkrecht durch die Öffnung, dann im Bogen auf den Schlitten; ebenso das Paket
function over(from, to, peak, k) { const up = 0.45; if (k < up) { const q = k / up; return [from[0], ease(from[1], peak, 1 - (1 - q) ** 2), from[2]]; } const q = (k - up) / (1 - up), s = q * q * (3 - 2 * q); return [ease(from[0], to[0], s), ease(peak, to[1], q * q) + Math.sin(q * PI) * 0.04, ease(from[2], to[2], s)]; }
export const TOP = STAND + STEP * 4, popAt = (t) => over([0, TOP, Z], SEAT, 3.32, clamp(t / 1.15)), riseAt = (t) => over([0, NEST, Z], RIDE, 3.4, clamp(t / 2.4));

// Eingeritzte Bilder: Beben, fallender Stern, Schritte mit drei Zehen, Flügel
export function carve(p, name, s) {
  const O = '#fff3da', B = (w, h, x, y, rz = 0, c = O) => p.box(w * s, h * s, 0.012, c, [x * s, y * s, 0], [0, 0, rz], 0.005);
  const star = (x, y, r) => { const pts = Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, q = i % 2 ? r * 0.45 : r; return [Math.sin(a) * q * s, Math.cos(a) * q * s]; }); p.prism(pts, 0.014, '#ffd24a', [x * s, y * s, 0]); };
  if (name === 'shake') { p.ring(0.27 * s, 0.035 * s, O, [0, 0.03 * s, 0], [0, 0, 0], [1, 1, 0.4]); B(0.36, 0.09, 0, -0.31); for (const e of [-1, 1]) for (const [x, h] of [[0.42, 0.3], [0.56, 0.44]]) p.ring(h * s, 0.028 * s, O, [e * (x - h) * s, 0.02 * s, 0], [0, 0, e > 0 ? -0.5 : PI - 0.5], [1, 1, 0.4], 1.0); }
  if (name === 'fall') { star(0.12, -0.12, 0.24); for (const [x, y, l] of [[-0.18, 0.2, 0.26], [-0.03, 0.27, 0.22], [-0.27, 0.05, 0.2]]) B(0.05, l, x, y, 0.55); B(0.78, 0.055, 0, -0.42); }
  if (name === 'steps') for (const [x, y, a] of [[-0.3, -0.16, -1.35], [0.24, 0.14, -1.35]]) for (const t of [-0.55, 0, 0.55]) B(0.065, 0.3, x + Math.sin(-(a + t)) * 0.13, y + Math.cos(a + t) * 0.13, a + t);
  if (name === 'away') { for (const e of [-1, 1]) for (const [x, y, l, a] of [[0.24, 0.12, 0.46, -0.95], [0.27, 0, 0.4, -1.2], [0.24, -0.12, 0.3, -1.45]]) p.ball(0.5 * l * s, O, [e * x * s, y * s, 0], [0.24, 1, 0.05], [0, 0, e * a], 12); p.ball(0.1 * s, O, [0, -0.02 * s, 0], [0.8, 1.9, 0.12], [0, 0, 0], 12); }
  return p;
}

export function chimneyRoom() {
  const R = room({ wall: '#8a6f9c', trim: '#3d2f52', floor: '#a8754a', floor2: '#9b6a42', H }), root = R.root, actors = {}, add = (a, to = root) => { actors[a.id] = a; to.add(a.root); return a; };
  const heap = { x: DOWN[0], z: DOWN[2], r: 0.4, top: 0.8 }, pile = { x: 0, z: floorAt(0)[2], hw: 0.74, hd: 0.13, top: 0.3 };
  const obs = [{ x: SHAFT.x, z: SHAFT.z, hw: SHAFT.hw, hd: SHAFT.hd, top: SHAFT.rim }, { x: LOGS[0], z: LOGS[1], hw: 0.36, hd: 0.26, top: 0.5 }];
  const S = { root, actors, walls: R.walls, spots: [], blockers: [], tall: true, space: space({ box: 2.08, obs }), light: { sky: 0xffe9d6, ground: 0x5d4a66, hemi: 1.1, dir: 2.0, col: 0xfff0d8, pos: [-2.5, 6, 5.5], night: 0 } };
  const back = new THREE.Group(), face = { g: back, n: new THREE.Vector3(0, 0, 1) }; root.add(back); R.walls.push(face); // verschwindet mit der Rückwand
  const cue = (n) => S.cue?.(n);

  /* Wände */
  for (const g of [R.back, R.left, R.right]) { const p = new Part(); for (const x of [-2.02, 2.02]) p.box(0.12, H - 0.2, 0.1, '#3d2f52', [x, H / 2 + 0.05, 0.03]); p.box(4.1, 0.08, 0.06, '#3d2f52', [0, 1.02, 0.02]); for (let i = 0; i < 14; i++) p.box(0.018, 0.8, 0.012, '#735a86', [-1.9 + i * 0.292, 0.58, 0.004], [0, 0, 0], 0.003); g.add(p.mesh({ outline: false })); }
  R.left.add(new Part().box(1.0, 1.0, 0.05, W, [0.35, 1.9, 0.02]).box(0.05, 0.9, 0.08, W, [0.35, 1.9, 0.03]).box(0.9, 0.05, 0.08, W, [0.35, 1.9, 0.03]).box(1.1, 0.07, 0.16, W, [0.35, 1.37, 0.06]).mesh(), new Part().box(0.86, 0.86, 0.06, '#7fa6d8', [0.35, 1.9, 0.022], [0, 0, 0], 0.005).mesh({ material: glow, outline: false, shadow: false }));
  { const p = new Part(); p.box(1.5, 0.06, 0.05, WOOD, [-0.2, 2.2, 0.03]); [['#c2273a', -0.75], ['#3f8f4f', -0.38], ['#2f4d7d', 0], ['#e9b43c', 0.36]].forEach(([c, x]) => p.box(0.15, 0.36, 0.07, c, [x, 1.96, 0.07], [0, 0, 0], 0.035).box(0.25, 0.13, 0.07, c, [x + 0.06, 1.78, 0.07], [0, 0, 0], 0.045).box(0.18, 0.09, 0.09, W, [x, 2.14, 0.07])); R.right.add(p.mesh()); } // Strümpfe

  /* Schacht mit offener Vorderseite */
  const c = new Part(), { hw, hd, z, open, rim } = SHAFT, z0 = z - hd, z1 = z + hd, wall = hw - SHAFT.in;
  c.box(hw * 2, open + 0.1, 0.06, DARK, [0, open / 2, z0 + 0.03], [0, 0, 0], 0.01).box(hw * 2 + 0.16, 0.12, hd * 2 + 0.2, '#6b5a70', [0, 0.09, z + 0.06], [0, 0, 0], 0.03);
  for (const s of [-1, 1]) c.box(wall, open + 0.1, hd * 2, BRICK, [s * (hw - wall / 2), open / 2 + 0.05, z], [0, 0, 0], 0.012);
  for (const s of [-1, 1]) c.box(wall, rim - open, hd * 2, BRICK, [s * (hw - wall / 2), (rim + open) / 2, z], [0, 0, 0], 0.01); c.box(hw * 2, rim - open, wall, BRICK, [0, (rim + open) / 2, z1 - wall / 2], [0, 0, 0], 0.01).box(hw * 2, rim - open, wall, BRICK, [0, (rim + open) / 2, z0 + wall / 2], [0, 0, 0], 0.01);
  for (const s of [-1, 1]) c.box(wall + 0.08, 0.08, hd * 2 + 0.12, W, [s * (hw - wall / 2), rim + 0.02, z], [0, 0, 0], 0.035); c.box(hw * 2 + 0.08, 0.08, wall + 0.08, W, [0, rim + 0.02, z1 - wall / 2], [0, 0, 0], 0.035);
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) c.box(wall + 0.012, 0.014, 0.012, '#d08a70', [s * (hw - wall / 2), 0.32 + i * 0.22, z1 + 0.002], [0, 0, 0], 0.003); for (let i = 0; i < 11; i++) for (let k = 0; k < 4; k++) c.box(0.2, 0.012, 0.01, '#6e3227', [-0.41 + k * 0.27 + (i % 2) * 0.1 - 0.05, 0.42 + i * 0.23, z0 + 0.063], [0, 0, 0], 0.003);
  back.add(c.mesh());

  /* Klappen: Rahmen, Rohr zum Schacht, Tür mit Ring; davor liegt etwas von dort, wohin sie führen */
  const looks = { snow: ['#5f8a94', '#ff9a3a'], square: ['#cfe0f2', '#2b4d86'], aunt: ['#e2a0a6', '#f3c3c8'], office: ['#c9853f', '#8a4f26'] };
  const doors = FLAPS.map((k, i) => {
    const [x, y] = FLAP[i], s = Math.sign(x), g = at(new THREE.Group(), x, y, -2.05), [frame, inner] = looks[k], p = new Part(); back.add(g);
    p.box(0.62, 0.56, 0.08, frame, [0, 0, 0.0], [0, 0, 0], 0.04).box(Math.abs(x) - 0.31 - hw + 0.04, 0.3, 0.2, BRICK, [-s * (0.31 + (Math.abs(x) - 0.31 - hw) / 2), 0.02, 0.05], [0, 0, 0], 0.03).box(0.72, 0.05, 0.26, WOOD, [0, -LEDGE - 0.045, 0.13], [0, 0, 0], 0.015);
    if (k === 'office') for (let j = 0; j < 14; j++) { const t = j / 14 * 4, e = Math.floor(t), q = (t - e) * 2 - 1, [a, b] = [[q, 1], [1, -q], [-q, -1], [-1, q]][e]; p.ball(0.022, W, [a * 0.275, b * 0.245, 0.045], [1, 1, 0.6], [0, 0, 0], 8); }
    if (k === 'square') p.box(0.68, 0.08, 0.13, W, [0, 0.29, 0.03], [0, 0, 0], 0.04);
    const L = -LEDGE - 0.02;
    if (k === 'snow') p.cone(0.055, 0.3, '#ee7a22', [0.1, L + 0.055, 0.2], [0, 0.4, PI / 2 + 0.1], 10).cyl(0.1, 0.11, 0.012, '#bcdcf2', [-0.17, L + 0.005, 0.18]).ball(0.03, '#6db7ec', [-0.17, L + 0.03, 0.18], [1, 0.7, 1]).ball(0.032, '#1d1420', [0.27, L + 0.03, 0.2]);
    if (k === 'square') p.ball(0.12, W, [-0.2, L + 0.02, 0.16], [1.2, 0.6, 0.8]).ball(0.09, W, [0.02, L + 0.01, 0.2], [1.3, 0.5, 0.8]).cone(0.09, 0.15, '#25603f', [0.2, L + 0.12, 0.17]).cone(0.065, 0.12, '#2c6e4a', [0.2, L + 0.21, 0.17]).cyl(0.02, 0.02, 0.06, '#5d3c20', [0.2, L + 0.02, 0.17]).ball(0.075, W, [0.24, L, 0.18], [1.4, 0.5, 0.9]);
    if (k === 'aunt') p.cyl(0.1, 0.07, 0.015, W, [-0.16, L + 0.01, 0.18]).cyl(0.065, 0.045, 0.09, W, [-0.16, L + 0.06, 0.18]).ring(0.03, 0.01, W, [-0.235, L + 0.06, 0.18], [0, 0, 0]).cyl(0.056, 0.056, 0.012, '#a8632f', [-0.16, L + 0.1, 0.18]).cyl(0.12, 0.09, 0.018, GOLD, [0.14, L + 0.01, 0.18]).ball(0.045, '#c08a4a', [0.09, L + 0.045, 0.18], [1, 0.6, 1]).ball(0.045, '#c08a4a', [0.18, L + 0.045, 0.2], [1, 0.6, 1]).ball(0.045, '#c08a4a', [0.14, L + 0.08, 0.17], [1, 0.6, 1]);
    if (k === 'office') for (let j = 0; j < 13; j++) p.ball(0.02 + (j * 5 % 4) * 0.008, j % 5 === 2 ? W : '#c9853f', [-0.29 + (j * 0.17) % 0.4, L + 0.015 + (j % 6 === 3 ? 0.03 : 0), 0.1 + (j * 0.053) % 0.13], [1, 0.8, 1], [0, 0, 0], 7);
    g.add(p.mesh(), new Part().box(0.44, 0.4, 0.02, inner, [0, 0.015, 0.045], [0, 0, 0], 0.01).mesh({ material: glow, outline: false, shadow: false }));
    if (k === 'snow') { const q = new Part(); for (const e of [-1, 1]) q.box(0.47, 0.035, 0.03, '#ff9a3a', [0, 0.015 + e * 0.192, 0.06], [0, 0, 0], 0.01).box(0.035, 0.41, 0.03, '#ff9a3a', [e * 0.217, 0.015, 0.06], [0, 0, 0], 0.01); g.add(q.mesh({ material: glow, outline: false, shadow: false })); }
    const d = at(new THREE.Group(), s * 0.2, 0.015, 0.07), q = new Part().box(0.4, 0.35, 0.035, IRON, [-s * 0.2, 0, 0], [0, 0, 0], 0.02).ring(0.05, 0.014, GOLD, [-s * 0.33, 0, 0.035], [0, 0, 0]); for (const e of [-1, 1]) q.box(0.13, 0.035, 0.05, '#5a5266', [-s * 0.05, e * 0.11, 0.004], [0, 0, 0], 0.01); for (let j = 0; j < 3; j++) q.box(0.16, 0.018, 0.045, '#241e29', [-s * 0.18, (j - 1) * 0.055, 0.002], [0, 0, 0], 0.005);
    d.add(q.mesh()); g.add(d); return { g, d, s, k, want: 0 };
  });

  /* Dach mit Schlitten; das Geschirr ist leer */
  const sl = new Part(); sl.box(1.42, 0.1, 0.8, W, [1.4, 3.03, -1.88], [0, 0, 0], 0.045); for (let i = 0; i < 7; i++) sl.cone(0.03, 0.1 + (i * 3 % 4) * 0.025, '#cdefff', [0.84 + i * 0.19, 2.95, -1.5], [PI, 0, 0], 7);
  for (const dz of [-0.2, 0.2]) sl.tube([[0.74, 3.12, -1.88 + dz], [1.2, 3.1, -1.88 + dz], [1.72, 3.1, -1.88 + dz], [1.88, 3.18, -1.88 + dz], [1.85, 3.32, -1.88 + dz]], 0.02, GOLD, 16).cyl(0.014, 0.014, 0.12, GOLD, [0.95, 3.17, -1.88 + dz]).cyl(0.014, 0.014, 0.12, GOLD, [1.5, 3.17, -1.88 + dz]);
  sl.box(1.0, 0.05, 0.5, '#7d1230', [1.24, 3.22, -1.88], [0, 0, 0], 0.02).box(1.0, 0.14, 0.05, RED, [1.24, 3.3, -1.63], [0, 0, 0], 0.03).box(1.0, 0.34, 0.05, RED, [1.24, 3.4, -2.13], [0, 0, 0], 0.03).box(0.05, 0.3, 0.5, RED, [0.74, 3.36, -1.88], [0, 0, 0.12], 0.03).box(1.04, 0.035, 0.065, GOLD, [1.24, 3.375, -1.63], [0, 0, 0], 0.015).tube([[1.74, 3.34, -1.8], [1.9, 3.2, -1.62], [1.86, 3.08, -1.5]], 0.012, WOOD, 8).ring(0.09, 0.022, WOOD, [1.84, 3.1, -1.46], [1.1, 0, 0]).ball(0.026, GOLD, [1.84, 3.04, -1.39]);
  back.add(sl.mesh());
  const lid = new Part().ball(0.6, W, [0, 0, 0], [1.05, 0.3, 0.78]).ball(0.2, W, [-0.28, 0.12, 0.05], [1.2, 0.6, 1]).ball(0.16, W, [0.25, 0.12, -0.05], [1.2, 0.6, 1]), ice = '#cdefff'; for (let i = 0; i < 7; i++) lid.cone(0.032, 0.14 + (i * 5 % 3) * 0.05, ice, [-0.48 + i * 0.16, -0.12 - (i * 5 % 3) * 0.02, 0.47], [PI, 0, 0], 7); const cap = lid.mesh(); back.add(cap);

  /* Holzscheite, Ruß, Butter, Sack, Steine */
  { const p = new Part(); for (const [x, y, zz] of [[0, 0.15, -0.12], [0, 0.15, 0.1], [0.02, 0.32, -0.01]]) p.cyl(0.095, 0.095, 0.56, '#7a5230', [LOGS[0] + x, y, LOGS[1] + zz], [0, 0, PI / 2], 14).cyl(0.075, 0.075, 0.565, '#d9b07a', [LOGS[0] + x, y, LOGS[1] + zz], [0, 0, PI / 2], 14); back.add(p.mesh()); }
  const soot = []; { let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, put = (x, y, zz, r) => soot.push({ x, y, z: zz, r, d: rnd() * 0.5, to: [x * 0.8 + (rnd() - 0.5) * 0.7, -0.98 + rnd() * 0.3], stay: soot.length % 5 === 0 });
    for (let j = 0; j < 10; j++) for (let i = 0; i < 8; i++) put(-0.52 + ((i + (j % 2) / 2) * 0.139) + (rnd() - 0.5) * 0.09, 1.46 + j * 0.158 + (rnd() - 0.5) * 0.12, z1 - 0.04 + rnd() * 0.12, 0.1 + rnd() * 0.08); FLAP.forEach(([x, y]) => { for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) put(x - 0.31 + (i + (j % 2) / 2) * 0.115 + (rnd() - 0.5) * 0.07, y - 0.27 + j * 0.135 + (rnd() - 0.5) * 0.08, -1.95 + (j < 2 ? 0.13 : 0) + rnd() * 0.06, 0.08 + rnd() * 0.065); }); }
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0x2c2530, roughness: 1 }), soot.length), M = new THREE.Matrix4(); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; back.add(im);
  const dust = (t) => { soot.forEach((s, i) => { const q = Math.max(0, t - s.d), y = Math.max(0.06, s.y - 3.2 * q * q), down = s.y > 0.06 && y <= 0.06, k = clamp((s.y - y) / (s.y - 0.06)), r = s.r * (down ? (s.stay ? 0.8 : Math.max(0.001, 1 - (q - Math.sqrt((s.y - 0.06) / 3.2)) * 2.5)) : 1); M.makeScale(r, r * (down ? 0.45 : 1), r).setPosition(ease(s.x, s.to[0], k), y, ease(s.z, s.to[1], k)); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; };
  const butter = new Part().box(0.25, 0.13, 0.14, BUTTER, [0, 0.065, 0], [0, 0, 0], 0.02).box(0.12, 0.09, 0.012, '#fffdf8', [0.02, 0.068, 0.072], [0, 0, 0.06], 0.004).box(0.07, 0.014, 0.014, RED, [0.02, 0.085, 0.075], [0, 0, 0.06], 0.003).mesh(); back.add(butter);
  const BY = FLAP.map(([x, y]) => [x + (x > 0 ? 0.2 : 0.02), y - LEDGE - 0.02, -1.86]), goo = new Part().tube([[-0.68, 2.62, -1.98], [-0.54, 2.66, -1.93], [-0.51, 2.4, -1.9], [-0.52, 2.0, -1.88]], 0.04, BUTTER, 14).ball(0.055, BUTTER, [-0.52, 1.99, -1.88], [0.9, 1.3, 0.9]).tube([[-0.45, 2.7, -1.98], [-0.42, 2.3, -1.97], [-0.43, 1.7, -1.97]], 0.032, BUTTER, 10).ball(0.045, BUTTER, [-0.43, 1.68, -1.97], [0.9, 1.4, 0.8]).tube([[0.5, 2.5, -1.9], [0.51, 2.1, -1.88], [0.51, 1.85, -1.88]], 0.034, BUTTER, 8).ball(0.046, BUTTER, [0.51, 1.84, -1.88], [0.9, 1.4, 0.9]).mesh(); goo.position.y = 2.75; goo.geometry.translate(0, -2.75, 0); back.add(goo);
  const sack = new THREE.Group(), glaze = new Part(); sack.add(new Part().ball(0.4, '#8a5a34', [0, 0, 0], [1.3, 0.78, 0.98], [0, 0, 0], 22).ball(0.17, '#8a5a34', [0.38, 0.2, 0.05], [1.1, 0.9, 0.9]).ring(0.1, 0.028, GOLD, [0.47, 0.27, 0.06], [0.9, 0.9, 0]).ball(0.11, '#7a4c2a', [0.55, 0.34, 0.07], [1.1, 0.8, 1]).box(0.2, 0.17, 0.05, RED, [-0.12, -0.02, 0.375], [-0.05, -0.15, 0.12], 0.02).box(0.15, 0.13, 0.05, GREEN, [0.2, -0.1, 0.345], [0, 0.3, -0.2], 0.02).mesh(), glaze.ball(0.405, BUTTER, [0, 0.03, 0], [1.2, 0.76, 0.9], [0, 0, 0], 22).mesh()); // Butter als Haube, Tropfen vorn
  { const p = new Part(); for (const [x, l] of [[-0.36, 0.2], [-0.2, 0.32], [-0.02, 0.18], [0.14, 0.28], [0.3, 0.16]]) { const zz = 0.38 * Math.sqrt(Math.max(0.1, 1 - (x / 0.54) ** 2)); p.cap(0.036, l, BUTTER, [x, 0.17 - l / 2, zz * 0.98], [0.16, 0, 0]).ball(0.048, BUTTER, [x, 0.14 - l, zz * 1.03], [0.9, 1.2, 0.8]); } const m = p.mesh(); sack.add(m); sack.children[1].userData.drip = m; } back.add(sack);
  const bricks = PILE.map((k) => { const g = new THREE.Group(), icon = carve(new Part(), k, 0.19).mesh({ outline: false, shadow: false }), plain = new Part().box(0.29, 0.2, 0.22, '#5a2c24', [0, 0, 0], [0, 0, 0], 0.02).mesh(), clean = new Part().box(0.29, 0.2, 0.22, '#b34a34', [0, 0, 0], [0, 0, 0], 0.02).mesh(); icon.position.z = 0.113; g.add(plain, clean, icon); back.add(g); return { k, g, plain, clean, icon, t: 9, dur: 0.38, wait: 0, from: null, to: null, tilt: 0 }; });

  /* Figuren */
  for (const [a, f] of [[A.lead(), 0.45], [A.partner(), 0.3], [A.rentier(), -0.45]]) add(a).place(...PLACES[a.id], f, 0.06);
  const g = add(A.gooseParcel(), back), santa = add(A.santa(), back); santa.root.scale.setScalar(0.9); g.place(0, Z, 0, NEST); santa.place(0, Z, 0, STAND); // hinter der Vorderkante, weder im Weg noch im Sturz

  /* Zustand */
  const P = (id, y, r) => { const a = actors[id]; return spot(id, a.home.x, a.home.y + y, a.home.z, r, { actor: a }); };
  const own = P('santa', 0.75, 0.36), she = { ...P('gudrun', 0.45, 0.36) }, fixed = [P('rentier', 0.9, 0.42), spot('fire', LOGS[0], 0.25, LOGS[1], 0.32, { wall: face }), spot('sleigh', 1.24, 3.3, -1.8, 0.4, { wall: face })], flaps = FLAP.map(([x, y], i) => spot('f' + i, x, y, -1.95, 0.32, { wall: face })), taps = PILE.map((_, i) => spot('b' + i, ...floorAt(i), 0.2, { wall: face }));
  own.wall = she.wall = face; let stage = -1, dusty = 9, slide = 9, climb = null, pop = null, trip = null, melt = null, drip = 0, dim = 0, inDim = 0, squash = 9, lidT = 9; const at0 = new THREE.Vector3();
  const send = (b, to, tilt, wait = 0, now) => { if (b.to && b.to.every((v, i) => v === to[i])) return; b.from = b.to || to; b.tilt0 = b.tilt; b.tilt = tilt; b.to = to; b.t = now ? 9 : 0; b.wait = wait; };
  const lay = (steps, now, wait = 0) => bricks.forEach((b, n) => { const i = steps.indexOf(b.k); if (i >= 0) send(b, rungAt(i), 0, wait, now); else send(b, floorAt(n), -0.42, wait + n * 0.07, now); });
  const dirty = (b, on) => { b.plain.visible = on; b.clean.visible = b.icon.visible = !on; }; // rußig bis zur Landung, damit der Schacht die Reihenfolge nicht verrät
  const frame = () => { S.stare = inDim ? new THREE.Vector3(0, 1.05, -0.7) : stage >= 5 ? new THREE.Vector3(0.35, 2.3, -0.8) : new THREE.Vector3(0, 1.62, -0.5); S.near = inDim ? [1.75, 1.4] : [1.95, 1.85]; };
  S.look = new THREE.Vector3(0, 1.75, -1); S.close = true; S.stareYaw = 0;
  S.sync = (st, talking) => {
    const n = st.chimney.at, first = stage < 0, from = stage; stage = n; S.build = n > 0 && n < 5;
    if (first) { dusty = n ? 9 : -1; dust(n ? 9 : 0); slide = n > 3 ? 9 : -1; if (n > 5) { pop = { t: 9 }; trip = { t: 9 }; lidT = 9; } else lidT = -1; santa.home.y = n >= 5 ? TOP : STAND; melt = { at: n, t: 9 }; drip = n > 2 ? 1 : 0; }
    if (n > 3 && from <= 3) { obs.push(heap, pile); }
    if (!climb) { if (n !== 4 || first) bricks.forEach((b) => { b.sooty = n < 4; }); lay(n < 4 || n > 4 ? NIGHT : st.chimney.steps, first, from === 3 ? 0.45 : 0); }
    if (n === 2 && from < 2 && !first) melt = { at: 1, t: 9 }; // erscheint mit der Regieanweisung
    if (!talking) { doors.forEach((d) => { d.want = 0; }); inDim = 0; if (n < 4) melt.at = n; if (n === 3) drip = Math.max(drip, 0.01); }
    S.spots = [own, she, ...fixed, ...(n ? flaps : []), ...(n === 4 ? taps : [])]; own.p.y = n ? santa.home.y + 0.75 : 1.25; frame();
  };
  S.snap = () => { bricks.forEach((b) => { b.t = 9; }); };
  // Schütteln: Ruß, Sack oder Schneedeckel; liefert die zusätzliche Dauer
  S.onShake = (st, delay) => {
    const n = st.chimney.at; if (n === 1 && stage === 0) { dusty = 0; cue('soot'); } if (n === 4 && stage === 3) { slide = 0; cue('slide'); } if (n === 6 && stage === 5) { pop = { t: -0.55 }; lidT = 0; cue('plop'); } return n === 6 ? 0.3 : 0;
  };
  S.moving = () => stage === 4 ? [...(slide < 0.1 ? hurl() : []), ...bricks.map((b) => track((t) => b.t > 0 ? b.to : brickAt(b.from, b.to, (t - b.wait) / b.dur)))] : [];
  S.try = (order) => { const bad = slip(order); lay(order); climb = { bad, t: 0, hit: false }; return climbTime(bad); };
  S.act = (n) => {
    if (/^f\d$/.test(n)) doors[+n[1]].want = 1; if (n === 'butter') melt = { at: 2, t: 9 }; if (n === 'melt') { doors[0].want = 1; melt = { at: 3, t: 0 }; } if (n === 'run') drip = 0.01;
    if (n === 'dim') { inDim = 1; frame(); } if (n === 'bright') inDim = 0; if (n === 'up' && !trip) trip = { t: 0 }; if (n === 'look') { S.stare = new THREE.Vector3(0.45, 2.05, -0.4); S.near = [1.95, 2.05]; }
  };
  S.update = (dt) => {
    const now = performance.now() / 1000;
    if (dusty >= 0 && dusty < 5) { dusty += dt; dust(dusty); }
    for (const d of doors) d.d.rotation.y += (d.want * d.s * 1.9 - d.d.rotation.y) * Math.min(1, dt * 9);
    // Butter: liegt vor der Klappe, wandert im Bogen zur Lampe und zerläuft
    melt.t += dt; const mk = clamp(melt.t / 0.7), soft = melt.at >= 3 ? clamp((melt.t - 0.8) / 0.9) : 0; butter.visible = melt.at >= 2; if (melt.at >= 3) { const p = mix(BY[3], BY[0], mk); butter.position.set(p[0], p[1] + Math.sin(mk * PI) * 0.25, p[2] + Math.sin(mk * PI) * 1.0); } else butter.position.set(...BY[3]); butter.scale.set(1 + soft * 0.25, 1 - soft * 0.72, 1 + soft * 0.35);
    if (drip > 0 && drip < 1) drip = Math.min(1, drip + dt * 0.7); goo.visible = drip > 0; goo.scale.y = Math.max(0.02, drip); const gl = sack.children[1], dr = gl.userData.drip; gl.visible = dr.visible = drip > 0.15; const dk = clamp((drip - 0.15) / 0.85); gl.scale.setScalar(ease(0.8, 1, dk)); gl.position.y = 0.05 + ease(-0.06, 0, dk); dr.scale.y = Math.max(0.05, dk);
    // Sack
    if (slide >= 0 && slide < 5) { const was = slide; slide += dt; if (was < 1.2 && slide >= 1.2) cue('thud'); } const q = slide < 0 ? { p: SACK, k: 0 } : sackAt(slide); sack.position.set(...q.p); const hop = slide > 1.2 && slide < 1.6 ? Math.sin((slide - 1.2) / 0.4 * PI) : 0; sack.position.y += hop * 0.05; sack.scale.set(1 + hop * 0.05, 1 - hop * 0.08, 1); sack.rotation.set(q.k * PI * 2, 0, slide < 0 ? -0.06 : -0.06 - q.k * 0.1);
    // Steine
    bricks.forEach((b, i) => { b.t += dt; const k = clamp((b.t - b.wait) / b.dur), p = brickAt(b.from, b.to, k); if (stage >= 4 && k >= 1) b.sooty = false; dirty(b, b.sooty); b.g.position.set(...p); b.g.rotation.x = ease(b.tilt0 ?? b.tilt, b.tilt, k) + (slide < 1.6 && slide > 0 ? k * PI * 2 : 0); taps[i].p.copy(b.g.position); });
    // Weihnachtsmann
    let y = santa.home.y; santa.root.rotation.z = 0; at0.set(0, y, Z);
    if (climb) { climb.t += dt; const u = climbAt(climb.bad, climb.t), side = u.i % 2 ? 1 : -1; at0.set(u.k ? Math.sin(u.k * PI) * side * 0.05 : 0, u.y, Z); santa.pose(u.fell !== undefined || u.miss && u.k >= 0.5 ? 'free' : 'climb', u.fell !== undefined ? 1.6 : u.miss && u.k >= 0.5 ? 1.2 : (u.i + u.k)); if (climb.n !== u.i && !u.miss && u.fell === undefined) { if (u.i) cue('set'); climb.n = u.i; } if (u.fell >= 1 && !climb.hit) { climb.hit = true; squash = 0; cue('boing'); }
      santa.home.y = u.y; if (climb.t >= climbTime(climb.bad)) { santa.home.y = climb.bad < 0 ? TOP : STAND; climb = null; } }
    else if (pop) { pop.t += dt; const p = pop.t < 0 ? [0, TOP, Z] : popAt(pop.t); at0.set(...p); if (pop.t >= 1.15) { santa.pose('sit', now * 5); santa.home.y = SEAT[1]; } else santa.pose(pop.t < 0.5 ? 'hold' : 'free', 1.4); santa.root.rotation.z = pop.t > 0 && pop.t < 1.15 ? Math.sin(pop.t / 1.15 * PI) * -0.25 : 0; }
    else if (stage >= 5) santa.pose('hold'); else santa.pose(slide < 0 ? 'hold' : 'free', 0.1);
    santa.home.x = at0.x; santa.home.z = at0.z; santa.root.position.copy(at0);
    if (lidT >= 0 && lidT < 9) lidT += dt; const lk = lidT < 0 ? 0 : clamp((lidT - 0.5) / 0.8); cap.position.set(ease(0, -1.25, lk), ease(rim + 0.1, H + 0.2, lk) + Math.sin(lk * PI) * 0.45, ease(z, -2.0, lk)); cap.rotation.z = Math.sin(lk * PI) * 1.2; cap.scale.setScalar(ease(1, 0.72, lk));
    // Paket: federt unter den Stiefeln, fährt am Schluss hinauf
    squash += dt; const sq = squash < 0.5 ? Math.sin(squash / 0.5 * PI) * 0.1 : 0; g.root.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5); if (trip) { trip.t += dt; const p = riseAt(trip.t); g.home.set(...p); g.root.position.copy(g.home); g.root.rotation.y = trip.t < 2.4 ? clamp(trip.t / 2.4) * PI * 2 : 0; }
    own.p.set(santa.home.x, stage ? santa.home.y + 0.75 : 1.28, santa.home.z + 0.1); she.p.set(g.home.x, g.home.y + 0.42, g.home.z + 0.1);
    dim += (inDim - dim) * Math.min(1, dt * 3); const L = S.light; L.hemi = ease(1.1, 0.42, dim); L.dir = ease(2.0, 0.45, dim); L.env = ease(0.38, 0.14, dim); L.night = dim * 0.7; g.shine(dim > 0.05 ? dim : 0); S.look.y = climb ? 1.75 : stage === 4 ? 1.15 : 1.75;
  };
  Object.defineProperty(S, 'riding', { get: () => !!climb }); S.zoom = () => climb ? [1.5, 1.75] : stage === 4 ? [1.2, 1.55] : [1.8, 1.7];
  return S;
}
const track = (f) => Array.from({ length: 46 }, (_, i) => [f(i * 0.05)]);
export const hurl = () => [Array.from({ length: 46 }, (_, i) => { const [x, y, z] = sackAt(i * 0.05).p; return [[0, 0, 0], [0.38, 0, 0], [-0.38, 0, 0], [0, 0, 0.26], [0, 0, -0.26], [0, 0.22, 0]].map(([a, b, c]) => [x + a, y + b, z + c]); })];
