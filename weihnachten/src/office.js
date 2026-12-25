// Lebkuchen-Kanzlei: erst ein geschlossenes Haus im Schnee, nach dem Abheben des Dachs dasselbe Haus von innen.
import * as THREE from 'three';
import { Part, group, at, glow, spot, ease } from './kit.js';
import * as A from './actors.js';
import { space } from './nav.js';
import { DRAWERS, RIGHT } from './state.js';

const PI = Math.PI, W = '#fbf7ee', DARK = '#8a4f26', WALL = '#c08347', RED = '#c2273a', GREEN = '#3f8f4f', GOLD = '#e9b43c';
const X = 2.05, B = -2.15, F = 1.25, H = 2.15, DX = 0.55, DW = 0.45, T = 0.05; // halbe Breite, Rück- und Vorderwand, Höhe, Türmitte, halbe Türbreite, halbe Wanddicke
const RISE = 1.05, LIFT = 1.2, DESK = { x: 0.5, z: -0.5, hw: 0.68, hd: 0.32, top: 0.68 };
// Plätze vor dem Haus und drinnen; die Statue geht am Ende durch die Tür und ums Haus
export const OUT = { dina: [-1.45, 2.1], tam: [-0.62, 2.5], rentier: [1.62, 2.05] }, IN = { dina: [-1.42, 0.35], tam: [-0.62, 0.72], rentier: [1.7, 0.78] }, EXIT = [2.65, -0.45];
const HEART = [[0, -0.1], [-0.105, 0.015], [-0.1, 0.075], [-0.055, 0.1], [0, 0.062], [0.055, 0.1], [0.1, 0.075], [0.105, 0.015]], STAR = Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, r = i % 2 ? 0.05 : 0.115; return [Math.sin(a) * r, Math.cos(a) * r]; });

// Krümel wandern gemeinsam von einem Ort zum nächsten: Gesicht, Tisch, Boden
function crumbs(from, to, size = 0.03, up = 0.25) {
  const n = to.length, m = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(size), new THREE.MeshStandardMaterial({ color: '#7a3f18', roughness: 0.9 }), n), o = new THREE.Object3D(); m.frustumCulled = false; m.castShadow = true;
  const c = { mesh: m, shown: 0, t: 9, show(k, now = false) { if (k > c.shown && !now) c.t = 0; else if (now) c.t = 9; c.old = now ? k : Math.min(c.shown, k); c.shown = k; c.draw(); }, old: 0,
    draw() { for (let i = 0; i < n; i++) { const a = from(i), b = to[i], q = i < c.old ? 1 : Math.max(0, Math.min(1, (c.t - (i - c.old) * 0.025) / 0.5)), s = i < c.shown && q > 0 ? 0.65 + (i * 7 % 5) * 0.17 : 0; o.position.set(ease(a[0], b[0], q), ease(a[1], b[1], q * q) + Math.sin(q * PI) * up, ease(a[2], b[2], q)); o.rotation.set(i + q * 6, i * 2, 0); o.scale.setScalar(Math.max(0.0001, s)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; },
    update(dt) { if (c.t < 3) { c.t += dt; c.draw(); } } }; c.draw(); return c;
}
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); }, scatter = (n, f) => Array.from({ length: n }, (_, i) => f(hash(i), hash(i + 91), i));

function roof() {
  const a = Math.atan2(RISE, X), L = Math.hypot(X, RISE) + 0.36, D = F - B + 0.5, mid = (F + B) / 2, y0 = RISE + 0.1, b = new Part(), c = new Part();
  for (const s of [-1, 1]) {
    const on = (d, h, z) => [s * Math.cos(a) * d + s * Math.sin(a) * h, y0 - Math.sin(a) * d + Math.cos(a) * h, mid + z]; // Punkt auf der Dachfläche
    b.box(L, 0.1, D, DARK, on(L / 2 - 0.03, 0, 0), [0, 0, -s * a], 0.03).box(L * 0.97, 0.1, D - 0.06, W, on(L / 2 - 0.02, 0.07, 0), [0, 0, -s * a], 0.045);
    for (let i = 0; i < 9; i++) { const d = 0.12 + i * (L - 0.2) / 8.4; for (const z of [-D / 2, D / 2]) b.cap(0.055, 0.05 + (i * 5 % 4) * 0.035, W, on(d, -0.02 - (i * 5 % 4) * 0.014, z), [0, 0, 0]); } // Zuckergussnasen am Giebel
    for (let i = 0; i < 12; i++) b.cap(0.055, 0.04 + (i * 7 % 5) * 0.025, W, on(L - 0.07, 0, -D / 2 + 0.16 + i * (D - 0.32) / 11), [0, 0, 0]);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) c.ball(0.075, [RED, GOLD, GREEN, '#5fb7c9'][(i + j * 3) % 4], on(0.45 + i * 0.55, 0.13, -D / 2 + 0.5 + j * (D - 1) / 4 + (i % 2 ? 0.14 : -0.14)), [1, 0.55, 1], [0, 0, -s * a], 12);
  }
  for (let i = 0; i < 9; i++) c.ball(0.1, i % 2 ? RED : W, [0, y0 + 0.12, mid - D / 2 + 0.2 + i * (D - 0.4) / 8], 1, [0, 0, 0], 12);
  for (const z of [B + 0.04, F - 0.04]) b.prism([[-X, 0], [X, 0], [0, RISE]], 0.09, WALL, [0, 0, z]);
  const zf = F + 0.02; b.ring(0.25, 0.045, W, [0, 0.42, zf], [0, 0, 0]).ring(0.25, 0.045, W, [0, 0.42, B - 0.02], [0, 0, 0]);
  for (const s of [-1, 1]) b.prism(HEART.map(([x, y]) => [x * 1.3, y * 1.3]), 0.04, s > 0 ? RED : GOLD, [s * 0.72, 0.27, zf + 0.01]);
  const cx = 1.05, cz = -0.75, cy = y0 - Math.tan(a) * cx; b.box(0.62, 0.75, 0.62, '#a5402b', [cx, cy + 0.08, cz]).box(0.72, 0.1, 0.72, W, [cx, cy + 0.44, cz], [0, 0, 0], 0.045);
  const g = group(b.mesh(), c.mesh(), new Part().cyl(0.23, 0.23, 0.1, '#ffd98a', [0, 0.42, mid], [PI / 2, 0, 0], 24, [1, (F - B) / 0.1 + 0.6, 1]).mesh({ material: glow, outline: false, shadow: false })); g.position.y = H + 0.05;
  return { g, chimney: [cx, cy + 0.44, cz], top: y0 + 0.2, mid };
}

export function officeHouse() {
  const root = new THREE.Group(), actors = {}, add = (a, to = root) => { actors[a.id] = a; to.add(a.root); return a; }, walls = [];
  const obs = [{ x: 0, z: B, hw: X + T, hd: T, top: H }, { x: -X, z: (B + F) / 2, hw: T, hd: (F - B) / 2, top: H }, { x: X, z: (B + F) / 2, hw: T, hd: (F - B) / 2, top: H },
    { x: (-X + DX - DW) / 2, z: F, hw: (DX - DW + X) / 2, hd: T, top: H }, { x: (X + DX + DW) / 2, z: F, hw: (X - DX - DW) / 2, hd: T, top: H }, { x: DESK.x, z: DESK.z, hw: DESK.hw, hd: DESK.hd, top: DESK.top }, { x: -1.02, z: -1.92, hw: 0.98, hd: 0.2, top: 2.05 }];
  const S = { root, actors, walls, spots: [], blockers: [], wide: true, space: space({ round: 3.2, obs }), light: { sky: 0xffe6c8, ground: 0x7a5040, hemi: 1.15, dir: 2.0, col: 0xfff0d8, pos: [-3, 6, 5] } };

  /* Haus */
  const floor = new Part().box(X * 2 + 0.1, 0.1, F - B + 0.1, DARK, [0, -0.02, (F + B) / 2]); for (let i = 0; i < 9; i++) floor.box(X * 2 / 9 - 0.015, 0.03, F - B - 0.06, i % 2 ? '#9a6236' : '#8f5a30', [-X + (i + 0.5) * X * 2 / 9, 0.045, (F + B) / 2], [0, 0, 0], 0.006); root.add(floor.mesh());
  const wall = (nx, nz, build) => { const g = new THREE.Group(), p = new Part(), l = new Part(); build(p, l, g); g.add(p.mesh()); if (l.list.length) g.add(l.mesh({ material: glow, outline: false, shadow: false })); root.add(g); walls.push({ g, n: new THREE.Vector3(nx, 0, nz) }); return g; };
  const rim = (p, x, z, w, d) => p.box(w, 0.1, d, W, [x, H + 0.04, z], [0, 0, 0], 0.045), pane = (p, l, x, z, s) => { l.box(0.52, 0.52, 0.13, '#ffd98a', [x, 1.15, z], [0, 0, 0], 0.02); for (const e of [-1, 1]) { const q = z + e * 0.07; p.box(0.62, 0.06, 0.05, W, [x, 1.43, q], [0, 0, 0], 0.02).box(0.66, 0.08, 0.1, W, [x, 0.86, q], [0, 0, 0], 0.03).box(0.06, 0.6, 0.05, W, [x - 0.29, 1.15, q], [0, 0, 0], 0.02).box(0.06, 0.6, 0.05, W, [x + 0.29, 1.15, q], [0, 0, 0], 0.02).box(0.03, 0.54, 0.04, W, [x, 1.15, q], [0, 0, 0], 0.01).box(0.54, 0.03, 0.04, W, [x, 1.15, q], [0, 0, 0], 0.01); } };
  const cane = (p, x, z) => { for (let i = 0; i < 11; i++) p.cyl(0.085, 0.085, H / 11, i % 2 ? RED : W, [x, H / 11 * (i + 0.5), z], [0, 0, 0], 14); };
  const drops = (p, z, a, b, n) => { for (let i = 0; i < n; i++) p.ball(0.055, [RED, GOLD, GREEN, '#5fb7c9'][i % 4], [ease(a, b, i / (n - 1)), 0.12, z], [1, 0.9, 0.8], [0, 0, 0], 10); };
  const scallop = (p, a, b, z, y, n) => { for (let i = 0; i < n; i++) p.cap(0.04, 0.03 + (i * 5 % 3) * 0.035, W, [ease(a, b, i / (n - 1)), y - (i * 5 % 3) * 0.016, z]); };
  wall(0, 1, (p) => { p.box(X * 2 + 0.1, H, T * 2, WALL, [0, H / 2, B]); rim(p, 0, B, X * 2 + 0.16, 0.18); cane(p, -X, B - 0.03); cane(p, X, B - 0.03); drops(p, B - 0.08, -1.8, 1.8, 13); scallop(p, -X + 0.1, X - 0.1, B + 0.06, H - 0.06, 21);
    // Diplom mit Bissspur
    p.box(0.56, 0.44, 0.03, GOLD, [0.78, 1.8, B + 0.07]).box(0.47, 0.35, 0.035, '#fff6de', [0.78, 1.8, B + 0.075], [0, 0, 0], 0.01); for (const [i, w] of [[0, 0.28], [1, 0.34], [2, 0.2]]) p.box(w, 0.018, 0.01, '#8a7350', [0.74, 1.88 - i * 0.07, B + 0.094], [0, 0, 0], 0.003); p.ball(0.03, RED, [0.64, 1.68, B + 0.094], [1, 1, 0.4]);
    for (const [x, y, r] of [[1.05, 1.98, 0.085], [0.96, 2.02, 0.07], [1.07, 1.87, 0.065]]) p.cyl(r, r, 0.045, WALL, [x, y, B + 0.082], [PI / 2, 0, 0], 16); });
  for (const s of [-1, 1]) wall(-s, 0, (p, l) => { const m = (F + B) / 2, w = F - B; p.box(T * 2, H, w, WALL, [s * X, H / 2, m]); rim(p, s * X, m, 0.18, w + 0.1); for (let i = 0; i < 12; i++) p.ball(0.055, [RED, GOLD, GREEN, '#5fb7c9'][i % 4], [s * (X + 0.07), 0.12, B + 0.25 + i * (w - 0.5) / 11], [0.8, 0.9, 1], [0, 0, 0], 10); for (let i = 0; i < 17; i++) p.cap(0.04, 0.03 + (i * 5 % 3) * 0.035, W, [s * (X - 0.06), H - 0.06 - (i * 5 % 3) * 0.016, B + 0.12 + i * (w - 0.24) / 16]);
    l.box(0.13, 0.5, 0.5, '#ffd98a', [s * X, 1.2, -0.3], [0, 0, 0], 0.02); for (const e of [-1, 1]) { const q = s * X + e * 0.07; p.box(0.05, 0.06, 0.62, W, [q, 1.47, -0.3], [0, 0, 0], 0.02).box(0.1, 0.08, 0.66, W, [q, 0.92, -0.3], [0, 0, 0], 0.03).box(0.05, 0.58, 0.06, W, [q, 1.2, -0.58], [0, 0, 0], 0.02).box(0.05, 0.58, 0.06, W, [q, 1.2, -0.02], [0, 0, 0], 0.02).box(0.04, 0.52, 0.03, W, [q, 1.2, -0.3], [0, 0, 0], 0.01).box(0.04, 0.03, 0.52, W, [q, 1.2, -0.3], [0, 0, 0], 0.01); }
    if (s > 0) for (const [y, z, r] of [[1.5, 0.62, 0.1], [1.43, 0.73, 0.085], [1.57, 0.74, 0.08]]) p.cyl(r, r, 0.012, '#7a4420', [s * (X - 0.052), y, z], [0, 0, PI / 2], 16); }); // Biss in der Wand beim Wachtmeister
  const lx = DX - DW, rx = DX + DW, door = new THREE.Group();
  const front = wall(0, -1, (p, l, g) => { p.box(lx + X, H, T * 2, WALL, [(lx - X) / 2, H / 2, F]).box(X - rx, H, T * 2, WALL, [(rx + X) / 2, H / 2, F]).box(DW * 2 + 0.02, H - 1.6, T * 2, WALL, [DX, (H + 1.6) / 2, F]); rim(p, 0, F, X * 2 + 0.16, 0.18); cane(p, -X, F + 0.03); cane(p, X, F + 0.03); drops(p, F + 0.08, -1.8, lx - 0.12, 8); drops(p, F + 0.08, rx + 0.14, 1.85, 4); pane(p, l, -1.0, F);
    for (const x of [lx, rx]) p.box(0.09, 1.62, 0.16, W, [x, 0.81, F], [0, 0, 0], 0.03); p.box(DW * 2 + 0.16, 0.1, 0.18, W, [DX, 1.62, F], [0, 0, 0], 0.04);
    // Schild mit Waage, ohne Schrift
    p.box(0.74, 0.34, 0.06, GOLD, [DX, 1.87, F + 0.08]).cap(0.01, 0.26, '#5d3c20', [DX, 1.95, F + 0.12], [0, 0, PI / 2]).cap(0.01, 0.16, '#5d3c20', [DX, 1.87, F + 0.12]).ring(0.055, 0.012, '#5d3c20', [DX - 0.14, 1.88, F + 0.12], [0, 0, PI], 1, PI).ring(0.055, 0.012, '#5d3c20', [DX + 0.14, 1.88, F + 0.12], [0, 0, PI], 1, PI).box(0.12, 0.016, 0.02, '#5d3c20', [DX, 1.785, F + 0.12]);
    p.prism(HEART.map(([x, y]) => [x * 1.6, y * 1.6]), 0.05, RED, [1.55, 1.2, F + 0.07]).prism(HEART.map(([x, y]) => [x, y]), 0.06, W, [1.55, 1.2, F + 0.08]);
    door.position.set(lx + 0.045, 0.03, F); door.add(new Part().box(DW * 2 - 0.09, 1.52, 0.07, '#7d1230', [DW - 0.045, 0.78, 0]).box(0.6, 0.5, 0.09, '#6a0f29', [DW - 0.045, 1.15, 0], [0, 0, 0], 0.02).box(0.6, 0.5, 0.09, '#6a0f29', [DW - 0.045, 0.45, 0], [0, 0, 0], 0.02).ball(0.045, GOLD, [DW * 2 - 0.19, 0.8, 0.07]).ball(0.045, GOLD, [DW * 2 - 0.19, 0.8, -0.07]).mesh()); g.add(door); });

  // Dach mit Kamin; der Weihnachtsmann fährt mit
  const R = roof(); root.add(R.g); const santa = add(A.santaTop(), R.g), legs = A.santaLegs(); legs.id = 'legs'; legs.wall = true; add(legs, R.g);
  santa.place(R.chimney[0], R.chimney[2], 0.2, R.chimney[1] - 0.24); santa.root.scale.setScalar(0.85); legs.place(R.chimney[0], R.chimney[2], 0.1, -0.02);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 5), new THREE.MeshBasicMaterial({ color: 0x5d3c20 })); root.add(cord);
  // Zuckergussnaht unter dem Giebel: heil, dann gerissen
  const seam = new Part(), torn = new Part(); for (let i = 0; i < 25; i++) { const x = -X + 0.08 + i * (X * 2 - 0.16) / 24, l = 0.05 + (i * 5 % 4) * 0.03; seam.cap(0.06, l, W, [x, H + 0.01 - l / 2, F + 0.1]); if (i % 3 === 0) torn.cap(0.055, l * 0.6, W, [x, H - 0.06 - l / 2, F + 0.09]); if (i % 3 === 1) torn.ball(0.055, W, [x, 0.05, F + 0.32 + (i * 7 % 5) * 0.05], [1.2, 0.7, 1], [0, i, 0], 8); }
  const seamM = seam.mesh(), tornM = torn.mesh(), gap = new Part().box(X * 2 - 0.1, 0.07, 0.05, '#ffcf6a', [0, H + 0.1, F], [0, 0, 0], 0.01).mesh({ material: glow, outline: false, shadow: false }); root.add(seamM, tornM, gap);

  /* Einrichtung */
  const cab = new Part().box(1.94, 2.02, 0.34, '#7a4420', [-1.02, 1.04, -1.93]).box(2.0, 0.08, 0.42, W, [-1.02, 2.06, -1.92], [0, 0, 0], 0.035).box(1.8, 0.92, 0.04, '#6b3a1b', [-1.02, 0.6, -1.75]); for (const x of [-1.47, -0.57]) cab.box(0.84, 0.8, 0.04, '#8a4f26', [x, 0.6, -1.735], [0, 0, 0], 0.03).ball(0.035, GOLD, [x + (x < -1 ? 0.34 : -0.34), 0.62, -1.7]); root.add(cab.mesh());
  const drawers = DRAWERS.map(([row, sign, color], i) => { const g = new THREE.Group(), x = -1.695 + (i % 4) * 0.45, y = row === 'top' ? 1.75 : 1.33, col = color === 'red' ? RED : '#ffffff'; g.add(new Part().box(0.42, 0.39, 0.05, '#b5763c', [0, 0, 0.02], [0, 0, 0], 0.02).box(0.36, 0.3, 0.26, '#5a3018', [0, -0.02, -0.12], [0, 0, 0], 0.01).prism((sign === 'heart' ? HEART : STAR).map(([a, b]) => [a * 1.25, b * 1.25]), 0.04, col, [0, 0.035, 0.055]).ball(0.024, GOLD, [0, -0.14, 0.06]).mesh()); g.position.set(x, y, -1.755); root.add(g); return { g, x, y, k: 0, open: false }; });
  // Tisch mit heller Platte: Jeder Krümel fällt auf
  const D = DESK; root.add(new Part().box(D.hw * 2, 0.07, D.hd * 2, '#8a4f26', [D.x, 0.62, D.z]).box(D.hw * 2 - 0.08, 0.025, D.hd * 2 - 0.08, '#fff8e8', [D.x, 0.66, D.z], [0, 0, 0], 0.01).box(0.34, 0.56, D.hd * 2 - 0.1, '#7a4420', [D.x - 0.45, 0.33, D.z]).box(0.34, 0.56, D.hd * 2 - 0.1, '#7a4420', [D.x + 0.45, 0.33, D.z]).box(D.hw * 2 - 0.3, 0.3, 0.05, '#7a4420', [D.x, 0.45, D.z + 0.2]).cyl(0.075, 0.085, 0.025, GOLD, [D.x + 0.53, 0.685, D.z - 0.12]).cyl(0.032, 0.034, 0.2, W, [D.x + 0.53, 0.78, D.z - 0.12]).mesh());
  const flame = new Part().ball(0.03, '#ffc94d', [0, 0, 0], [0.8, 1.6, 0.8]).mesh({ material: glow, outline: false, shadow: false }); flame.position.set(D.x + 0.53, 0.93, D.z - 0.12); root.add(flame);
  const file = at(new Part().box(0.36, 0.02, 0.27, '#e0b768', [0, 0, 0], [0, 0, 0], 0.006).box(0.27, 0.012, 0.18, '#ffffff', [0.02, 0.014, 0], [0, 0.05, 0], 0.004).box(0.16, 0.006, 0.025, RED, [0.02, 0.021, -0.045], [0, 0.05, 0], 0.002).box(0.18, 0.006, 0.012, '#8a7350', [0.02, 0.021, 0.01], [0, 0.05, 0], 0.002).box(0.18, 0.006, 0.012, '#8a7350', [0.02, 0.021, 0.045], [0, 0.05, 0], 0.002).mesh(), D.x - 0.38, 0.69, D.z + 0.06); file.rotation.y = 0.15; file.visible = false; root.add(file);
  const loose = A.cookieArm(); loose.visible = false; root.add(loose);
  const waage = A.scales(); root.add(waage, new Part().cyl(0.36, 0.42, 0.1, '#d8d3c6', [1.36, 0.08, -1.62], [0, 0, 0], 28).mesh());

  /* Figuren */
  const law = add(A.lawyer()); law.place(D.x, -1.2, 0, 0.05); const g = add(A.goose('justice')); g.place(1.36, -1.62, -0.15, 0.1); g.root.scale.setScalar(0.92); g.heavy = true; waage.position.set(1.82, 0.06, -1.82); g.light.position.set(0, 0.5, 0.26);
  for (const [a, f] of [[A.lead(), 0.25], [A.partner(), 0.1], [A.rentier(), -0.3]]) add(a).place(...OUT[a.id], f);
  const face = (x, z) => Math.atan2(D.x - x, 1.7 - z) * 0.9; // drinnen halb zum Tisch, halb zum Betrachter

  // Krümel: unter der Tür, auf dem Tisch, auf dem Boden, und einer ganz am Schluss
  const mouth = (i) => [law.home.x + ((i * 0.37) % 1 - 0.5) * 0.35, 1.05, law.home.z + 0.24], spots = scatter(30, (a, b) => [D.x - 0.5 + a * 0.88, 0.69, D.z - 0.2 + b * 0.42]);
  const trail = crumbs((i) => [DX + ((i * 0.61) % 1 - 0.5) * 0.6, 0.05, F], scatter(18, (a, b) => [DX - 0.38 + a * 0.76, 0.03, F + 0.14 + b * 0.36]), 0.034, 0.04), desk = crumbs(mouth, spots, 0.046), ground = crumbs((i) => spots[i], scatter(30, (a, b) => [D.x - 0.75 + a * 1.4, 0.08, D.z + 0.45 + b * 0.45]), 0.036, 0.35), last = crumbs(mouth, [[D.x + 0.05, 0.71, D.z + 0.14]], 0.062, 0.05);
  root.add(trail.mesh, desk.mesh, ground.mesh, last.mesh);

  /* Zustand */
  const P = (id, y, r, ex = {}) => { const a = actors[id]; return spot(id, a.home.x, a.home.y + y, a.home.z, r, { actor: a, ...ex }); };
  const yard = [spot('door', DX, 0.8, F, 0.45), spot('window', -1.0, 1.15, F, 0.36), spot('roof', -0.3, H + 0.75, F - 0.5, 0.85, { fy: 1.9 }), spot('santa', R.chimney[0], H + 1.35, R.chimney[2], 0.4, { fy: 2.5 }), P('rentier', 0.9, 0.42)];
  const inner = [P('lawyer', 1.05, 0.42), P('gudrun', 0.95, 0.42), P('rentier', 0.9, 0.42), spot('drawers', -1.02, 1.54, -1.75, 0.5, { fy: 1.25 }), spot('diploma', 0.78, 1.8, B, 0.27, { fy: 1.25 }), spot('santa', R.chimney[0], H + LIFT - 0.35, R.chimney[2] + 0.35, 0.4, { fy: 2.15 })];
  const picks = drawers.map((d, i) => spot('d' + i, d.x, d.y, -1.72, 0.21)); S.lift = S.goal = 0; S.crack = 0;
  const enter = () => { if (S.in) return false; S.in = true; for (const id of ['dina', 'tam', 'rentier']) actors[id].home.y = 0.06; return true; };
  const open = (i) => drawers.forEach((d, k) => { d.open = k === i; }), snapOff = (now) => { law.right.visible = false; law.seam.visible = false; loose.visible = true; S.armT = now ? 9 : 0; }, away = () => { S.away = true; g.light.visible = true; g.home.y = 0; g.heavy = false; };
  S.sync = (st, talking) => {
    const o = st.office, off = o.roof === 2; S.crack = o.roof ? 1 : 0; S.spots = off ? (o.asked.length === 3 && !o.file ? [...inner.filter((s) => s.id !== 'drawers'), ...picks] : inner) : yard; if (talking) return;
    if (off) { S.goal = 1; if (enter()) for (const id of ['dina', 'tam', 'rentier']) { const [x, z] = IN[id]; actors[id].place(x, z, face(x, z), 0.06); } }
    for (const s of S.spots) if (s.actor) { s.p.x = s.actor.home.x; s.p.z = s.actor.home.z; }
    if (st.intro && !trail.shown) trail.show(9, true); if (off && !trail.shown) trail.show(9, true);
    const n = o.dirty ? 30 : 0; if (desk.shown !== n) { if (!n && desk.shown) ground.show(30); desk.show(n, true); } if (o.asked.length && !ground.shown) ground.show(30, true);
    const end = st.scene === 'end'; if (!o.file) open(-1); else { open(RIGHT); file.visible = true; if (!end && !loose.visible) snapOff(true); if (end && !S.away) { law.seam.visible = true; law.oath = true; away(); g.place(...EXIT, 1.9, 0); last.show(1, true); } }
  };
  S.snap = () => { S.lift = S.goal; for (const d of drawers) d.k = d.open ? 1 : 0; };
  S.update = (dt, view) => {
    S.lift += Math.sign(S.goal - S.lift) * Math.min(dt * 0.62, Math.abs(S.goal - S.lift)); const k = S.lift * S.lift * (3 - 2 * S.lift), up = S.lift > 0.02; S.wide = S.lift < 0.45;
    R.g.position.set(0, H + 0.05 + k * LIFT + (S.crack && !up ? 0.07 : 0), k * 0.45); R.g.rotation.z = up ? Math.sin(performance.now() / 1100) * 0.018 * k : S.crack * 0.028; R.g.visible = !(S.lift > 0.9 && view && view.pitch > 0.36); // von oben gesehen soll das Dach nicht im Weg hängen
    if (up !== S.up) { S.up = up; R.g.traverse((m) => { if (m.isMesh) m.castShadow = !up; }); }
    cord.visible = up && R.g.visible; const y = R.g.position.y + R.top, zc = R.mid + R.g.position.z, len = Math.max(0.05, 1.45 + Math.sqrt(3.78 ** 2 - zc * zc) - y); cord.scale.y = len; cord.position.set(0, y + len / 2 - 0.05, zc);
    legs.root.visible = up; seamM.visible = !S.crack; tornM.visible = !!S.crack && !up; gap.visible = !!S.crack && !up; front.scale.y = S.lift > 0.02 && S.lift < 0.45 ? Math.max(0.02, 1 - S.lift / 0.45) : 1;
    door.rotation.y += ((S.ajar > 0 ? 1.45 : 0) - door.rotation.y) * Math.min(1, dt * 7); if (S.ajar > 0) S.ajar -= dt;
    for (const d of drawers) { const rattle = S.rattle > 0 ? Math.abs(Math.sin(S.rattle * 9 + d.x * 7 + d.y * 3)) * 0.7 * Math.min(1, S.rattle) : 0; d.k += ((d.open ? 1 : rattle) - d.k) * Math.min(1, dt * 9); d.g.position.z = -1.755 + d.k * 0.22; } if (S.rattle > 0) S.rattle -= dt;
    if (loose.visible) { const q = Math.min(1, (S.armT += dt) / 0.45); loose.position.set(ease(law.home.x - 0.3, D.x - 0.5, q), ease(0.9, 0.765, q * q) + Math.sin(q * PI) * 0.2, ease(law.home.z, D.z + 0.02, q)); loose.rotation.set(0, q * 0.35, ease(-0.5, 1.45, q)); }
    if (S.away) waage.rotation.z = Math.sin(performance.now() / 500) * 0.06; flame.scale.setScalar(1 + Math.sin(performance.now() / 90) * 0.12); trail.update(dt); desk.update(dt); ground.update(dt); last.update(dt);
  };
  S.onShake = () => { S.rattle = 2.2; };
  S.act = (n) => {
    if (n === 'door') trail.show(Math.min(18, trail.shown + 9)); if (n === 'roof') S.goal = 1; if (n === 'crumbs') desk.show(30); if (n === 'crumb') last.show(1);
    if (n === 'enter' && enter()) { S.ajar = 3.2; S.travel(['dina', 'tam', 'rentier'].map((id) => ({ id, want: IN[id] })), face); }
    if (/^d\d$/.test(n)) { open(+n[1]); if (+n[1] === RIGHT) file.visible = true; }
    if (n === 'break') { snapOff(false); desk.show(30); } if (n === 'mend') { loose.visible = false; law.right.visible = law.seam.visible = true; desk.show(0, true); ground.show(30, true); } if (n === 'oath') law.oath = true;
    if (n === 'leave') { away(); S.ajar = 3.5; S.go('gudrun', ...EXIT, 1.9); }
  };
  return S;
}
