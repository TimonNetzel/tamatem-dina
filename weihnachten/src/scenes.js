// Die drei Schneekugeln. Jede liefert Figuren, antippbare Stellen, Sichtblocker und Regieanweisungen.
import * as THREE from 'three';
import { Part, group, at, glow } from './kit.js';
import * as A from './actors.js';
import { space } from './nav.js';
import { temper } from './state.js';

const PI = Math.PI, W = '#f3f7ff';
export const pol = (deg, r) => [Math.sin(deg * PI / 180) * r, Math.cos(deg * PI / 180) * r];
const ease = (a, b, k) => a + (b - a) * k;

function house({ wall, roof, wood = '#5d3c20', w = 1.35, d = 1.15, chimney = false, sign = false }) {
  const h = 1.05, b = new Part();
  b.box(w, h, d, wall, [0, h / 2, 0]).prism([[-w / 2, h], [w / 2, h], [0, h + 0.75]], d - 0.02, wall, [0, 0, 0]);
  for (const s of [-1, 1]) { const a = Math.atan2(0.75, w / 2), L = Math.hypot(0.75, w / 2) + 0.16;
    b.box(L, 0.09, d + 0.24, roof, [s * (w / 4 + 0.03), h + 0.375 + 0.02, 0], [0, 0, -s * a], 0.02).box(L * 0.97, 0.1, d + 0.2, W, [s * (w / 4 + 0.05), h + 0.46, 0], [0, 0, -s * a], 0.045); }
  for (const x of [-w / 2 + 0.04, w / 2 - 0.04]) b.box(0.08, h, 0.05, wood, [x, h / 2, d / 2 + 0.01]);
  b.box(w, 0.08, 0.05, wood, [0, h, d / 2 + 0.01]).box(w, 0.07, 0.05, wood, [0, 0.52, d / 2 + 0.01]).box(0.34, 0.66, 0.06, '#7d1230', [-0.28, 0.33, d / 2 + 0.02]).ball(0.025, '#e9b43c', [-0.17, 0.33, d / 2 + 0.06]).ring(0.12, 0.035, '#3f8f4f', [-0.28, 0.5, d / 2 + 0.06], [0, 0, 0]).ball(0.03, '#c2273a', [-0.28, 0.39, d / 2 + 0.09]);
  if (sign) b.box(0.6, 0.18, 0.04, '#e9b43c', [0.25, 0.86, d / 2 + 0.05]).ring(0.055, 0.02, '#7a5230', [0.25, 0.86, d / 2 + 0.08], [0, 0, 0]);
  if (chimney) b.box(0.56, 0.6, 0.56, '#a5402b', [0.18, h + 0.62, -0.12]).box(0.64, 0.1, 0.64, W, [0.18, h + 0.94, -0.12]);
  const g = new Part(); g.box(0.3, 0.3, 0.02, '#ffd98a', [0.26, 0.4 + 0.2, d / 2 + 0.02], [0, 0, 0], 0.02).box(0.02, 0.32, 0.03, '#ffd98a', [-w / 2 - 0.005, 0.6, 0]).ball(0.1, '#ffd98a', [0, h + 0.32, d / 2], [1, 1, 0.15]);
  g.box(0.02, 0.3, 0.32, '#ffd98a', [w / 2 + 0.005, 0.6, 0]).box(0.32, 0.3, 0.02, '#ffd98a', [0, 0.6, -d / 2 - 0.005]);
  const x = new Part().box(0.36, 0.03, 0.03, wood, [0.26, 0.6, d / 2 + 0.04]).box(0.03, 0.34, 0.03, wood, [0.26, 0.6, d / 2 + 0.04]).box(0.42, 0.05, 0.1, W, [0.26, 0.43, d / 2 + 0.05]);
  return group(b.mesh(), g.mesh({ material: glow, outline: false, shadow: false }), x.mesh({ outline: false }));
}

function tree() {
  const b = new Part(); b.cyl(0.14, 0.18, 0.4, '#5d3c20', [0, 0.2, 0]);
  const tiers = [[0.95, 0.35, 0.95], [0.76, 0.9, 0.85], [0.56, 1.4, 0.75], [0.36, 1.85, 0.62]];
  tiers.forEach(([r, y, h], i) => {
    b.cone(r, h, i % 2 ? '#2c6e4a' : '#25603f', [0, y + h / 2, 0], [0, i, 0], 18);
    for (let k = 0; k < 11 - i * 2; k++) { const a = k / (11 - i * 2) * PI * 2 + i; b.ball(0.13 - i * 0.015, W, [Math.sin(a) * r * 0.9, y + 0.07, Math.cos(a) * r * 0.9], [1.2, 0.55, 1], [0, a, 0], 9); }
  });
  const cols = ['#c2273a', '#e9b43c', '#5fb7c9', '#e4e9f2'], g = new Part();
  for (let i = 0; i < 26; i++) { const t = i / 26, y = 0.55 + t * 1.6, r = ease(0.86, 0.2, t) * (0.98), a = i * 2.05; g.ball(0.062, cols[i % 4], [Math.sin(a) * r, y, Math.cos(a) * r], 1, [0, 0, 0], 10); }
  const l = new Part(); for (let i = 0; i < 40; i++) { const t = i / 40, y = 0.48 + t * 1.8, r = ease(0.92, 0.14, t), a = i * 0.72; l.ball(0.026, '#fff0a8', [Math.sin(a) * r, y, Math.cos(a) * r], 1, [0, 0, 0], 6); }
  b.cyl(0.03, 0.03, 0.12, '#e9b43c', [0, 2.5, 0]);
  return group(b.mesh(), g.mesh(), l.mesh({ material: glow, outline: false, shadow: false }));
}

const spot = (id, x, y, z, r, extra = {}) => ({ id, p: new THREE.Vector3(x, y, z), r, ...extra });

// Finale: Mit jedem richtigen Beweis steht die Verdächtige ein Stück näher
export const SNEAK = [[1.95, 0.35], [-1.72, 0.55], [1.55, 1.1], [0.12, 1.42]], AWAY = [2.62, 0.8];
export function square(finale = false) {
  const root = new THREE.Group(), actors = {}, add = (a) => { actors[a.id] = a; root.add(a.root); return a; };
  const S = { root, actors, spots: [], blockers: [], walls: [], light: { sky: 0xbfd6ff, ground: 0x8d7a92, hemi: 1.1, dir: 2.3, col: 0xfff0d8, pos: [-3, 6.5, 4.5] } };
  const t = tree(); root.add(t); S.blockers.push([0, 1.2, 0, 0.62]);
  const tape = new Part(); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; tape.cyl(0.025, 0.025, 0.5, '#5d3c20', [Math.sin(a) * 1.12, 0.25, Math.cos(a) * 1.12], [0, 0, 0], 6); }
  for (let i = 0; i < 30; i++) { const a = (i + 0.5) / 30 * PI * 2, r = 1.12 * Math.cos(PI / 6) / Math.cos(((a % (PI / 3)) - PI / 6)); tape.box(0.23, 0.075, 0.02, i % 2 ? '#1d1420' : '#ffd24a', [Math.sin(a) * r, 0.4, Math.cos(a) * r], [0, a, 0], 0.005); }
  root.add(tape.mesh());
  const place = (o, deg, r, face = deg) => { const [x, z] = pol(deg, r); o.position.set(x, 0, z); o.rotation.y = face * PI / 180; root.add(o); return [x, z]; };
  const FA = 242, FB = 118, [ax, az] = place(house({ wall: '#f0dcb4', roof: '#a5402b', chimney: true }), 230, 2.65, FA);
  const [bx, bz] = place(house({ wall: '#e8b9a0', roof: '#2f4d7d', sign: true }), 130, 2.65, FB);
  S.blockers.push([ax, 0.7, az, 0.72], [bx, 0.7, bz, 0.72]);

  const dina = add(A.dina()), tam = add(A.tamatem()), ren = add(A.rentier());
  dina.place(...pol(-22, 2.0), 0.15); tam.place(...pol(4, 2.15), 0); ren.place(...pol(27, 2.05), -0.15);
  const elf = add(A.elf(false)); elf.place(0, 0, 0, 2.5); elf.heavy = true; elf.root.scale.setScalar(0.62);
  if (!finale) {
    const king = add(A.king()); king.place(...pol(183, 1.95), 183 * PI / 180);
    const camel = add(A.camel()); camel.place(...pol(163, 2.68), (163 - 78) * PI / 180); camel.root.scale.setScalar(0.85);
    const sm = add(A.snowman()); sm.place(...pol(-40, 2.75), -0.5);
    const g = add(A.goose('coat')); g.place(...pol(101, 2.9), 101 * PI / 180); g.root.scale.setScalar(0.8);
    const santa = add(A.santaTop()); const off = new THREE.Vector3(0.18, 1.72, -0.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), FA * PI / 180); santa.place(ax + off.x, az + off.z, -0.7, off.y); santa.root.scale.setScalar(0.85);
  }

  // Mond an der Schnur
  const moon = new THREE.Group(); moon.add(new Part().ball(0.27, '#fff3c4', [0, 0, 0], [1, 1, 1], [0, 0, 0], 24).mesh({ material: glow, shadow: false }), new Part().ball(0.06, '#e8d28a', [-0.08, 0.08, 0.235], [1, 1, 0.3]).ball(0.04, '#e8d28a', [0.1, -0.06, 0.24], [1, 1, 0.3]).ball(0.045, '#e8d28a', [0.02, 0.05, -0.26], [1, 1, 0.3]).mesh({ material: glow, outline: false, shadow: false }), new Part().cyl(0.01, 0.01, 0.3, '#5d3c20', [0, -0.4, 0], [0, 0, 0], 5).ring(0.075, 0.02, '#c2273a', [0, -0.62, 0], [0, 0, 0]).mesh({ shadow: false }));
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 5), new THREE.MeshBasicMaterial({ color: 0x5d3c20 })); root.add(moon, cord);
  S.moonLow = finale; S.moonK = finale ? 1 : 0;

  // Spuren: flach und erst bei tiefem Mond sichtbar
  const pr = new Part();
  for (let i = 0; i < 6; i++) { const x = -1.15 - i * 0.3, z = 0.28 + (i % 2 ? 0.13 : -0.13) + i * 0.05; for (const a of [-0.55, 0, 0.55]) pr.cap(0.03, 0.15, '#4d6da8', [x + Math.cos(a) * 0.08, 0.012, z + Math.sin(a) * 0.09], [0, -a, PI / 2], [1, 1, 0.35]); }
  const pm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0 }); root.add(pr.mesh({ material: pm, outline: false, shadow: false }));

  // Eisblock mit Akte, Ofen
  const oven = group(new Part().cyl(0.27, 0.3, 0.55, '#3a3340', [0, 0.33, 0]).ring(0.28, 0.03, '#e9b43c', [0, 0.6, 0]).cyl(0.24, 0.24, 0.04, '#5a3018', [0, 0.62, 0]).cyl(0.05, 0.05, 0.6, '#3a3340', [-0.12, 0.9, -0.1]).cone(0.11, 0.1, '#3a3340', [-0.12, 1.24, -0.1]).ball(0.055, '#8d4a24', [0.05, 0.67, 0.05]).ball(0.055, '#7a3d1c', [-0.06, 0.67, 0.12]).ball(0.055, '#8d4a24', [0.13, 0.67, -0.05]).ball(0.055, '#7a3d1c', [0.04, 0.72, 0.0]).mesh(),
    new Part().box(0.2, 0.15, 0.04, '#ff8a2a', [0, 0.3, 0.285]).mesh({ material: glow, outline: false, shadow: false }));
  const ice = new THREE.Group(); ice.add(new Part().box(0.34, 0.44, 0.04, '#e0b768', [0, 0.3, 0], [0.1, 0.2, 0.15]).box(0.24, 0.05, 0.05, '#c2273a', [0, 0.36, 0.01], [0.1, 0.2, 0.15]).mesh());
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.42), new THREE.MeshStandardMaterial({ color: 0xa9dcf5, transparent: true, opacity: 0.45, roughness: 0.08 })); block.position.y = 0.32;
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(block.geometry), new THREE.LineBasicMaterial({ color: 0xffffff })); block.add(edges); ice.add(block);
  const [ix, iz] = pol(48, 2.75), [ox, oz] = pol(82, 2.72), [jx, jz] = pol(69, 2.5); S.iceK = 0; S.iceGoal = 0;
  if (!finale) { oven.position.set(ox, 0, oz); oven.rotation.y = 82 * PI / 180; root.add(oven, ice); }

  if (finale) {
    const g = add(A.goose('end')); g.place(...SNEAK[0], 1.2); dina.place(-0.75, 2.2, 0.25); tam.place(0.1, 2.35, 0); ren.place(0.85, 2.1, -0.25);
    const o = new Part(); ['#ffd24a', '#7fd0ff', '#ffffff', '#ffd24a', '#ff8f9c'].forEach((c, i) => { const a = -0.8 + i * 0.4, y = [0.85, 1.35, 1.75, 1.35, 0.85][i], r = [0.85, 0.66, 0.5, 0.66, 0.85][i]; o.ball(0.12, c, [Math.sin(a) * r, y, Math.cos(a) * r]); });
    root.add(o.mesh({ material: glow, shadow: false })); S.light.pos = [-5, 2.4, 4]; S.light.dir = 1.7; S.light.hemi = 0.75;
  }
  const P = (id, y = 0.8, r = 0.42) => { const a = actors[id]; return spot(id, a.home.x, a.home.y + y, a.home.z, r, { actor: a }); };
  if (!finale) S.spots.push(P('king'), P('camel', 0.45, 0.6), P('snowman'), P('gudrun', 0.7, 0.42), { ...P('santa', 0.4, 0.42), yaw: -0.75, stay: true, fy: 1.55 }, P('rentier'),
    spot('tree', 0, 2.65, 0, 0.36, { stay: true, fy: 1.7 }), spot('tracks', -1.85, 0.05, 0.4, 0.62), spot('oven', ox, 0.55, oz, 0.42), spot('door', ax + Math.sin(FA * PI / 180) * 0.62, 0.4, az + Math.cos(FA * PI / 180) * 0.62, 0.4),
    spot('moon', 0, 3.6, 0, 0.42, { stay: true, yaw: -0.35, fy: 1.7 }), spot('ice', ix, 0.35, iz, 0.45));
  const mSpot = S.spots.find((s) => s.id === 'moon'), iSpot = S.spots.find((s) => s.id === 'ice');
  // Hindernisse für Wege und Stürze
  const obs = [{ x: 0, z: 0, r: 1.05, top: 0.5 }, { x: 0, z: 0, r: 0.95, top: 2.7, cone: true }, ...[[ax, az, FA], [bx, bz, FB]].map(([x, z, f]) => ({ x, z, hw: 0.74, hd: 0.64, rot: f * PI / 180, top: 1.1, ridge: 2.0 }))];
  if (!finale) obs.push({ id: 'oven', x: ox, z: oz, r: 0.31, top: 1.25 }, { id: 'ice', x: ix, z: iz, r: 0.36, top: 0.65 });
  S.space = space({ round: 3.2, obs }); const iceObs = obs.find((o) => o.id === 'ice');
  S.sync = (st) => {
    S.moonLow = finale || st.moon; S.iceGoal = [0, 0.28, 1][st.ice]; if (iceObs) { const q = Math.min(1, S.iceGoal * 1.8); iceObs.x = ease(ix, jx, q); iceObs.z = ease(iz, jz, q); }
    if (finale && S.sneak === undefined) { S.sneak = st.scene === 'end' ? 3 : st.proof.length; actors.gudrun.place(...SNEAK[S.sneak], S.sneak === 3 ? 0 : 0.6); if (st.scene === 'end') S.gone = true; if (S.gone) { actors.gudrun.place(...AWAY, 1.25); actors.gudrun.light.visible = true; } }
  };
  S.snap = () => { S.moonK = S.moonLow ? 1 : 0; S.iceK = S.iceGoal; };
  S.update = (dt) => {
    S.moonK += Math.sign((S.moonLow ? 1 : 0) - S.moonK) * Math.min(dt * 0.7, Math.abs((S.moonLow ? 1 : 0) - S.moonK));
    const k = S.moonK * S.moonK * (3 - 2 * S.moonK); moon.position.set(ease(-1.0, -1.35, k), ease(3.75, 2.15, k), ease(1.1, 1.9, k)); moon.rotation.z = Math.sin(performance.now() / 900) * (S.moonLow ? 0.05 : 0.2);
    const top = 1.45 + Math.sqrt(3.78 ** 2 - moon.position.x ** 2 - moon.position.z ** 2), len = top - moon.position.y - 0.25; cord.scale.y = len; cord.position.set(moon.position.x, moon.position.y + 0.25 + len / 2, moon.position.z);
    if (mSpot) mSpot.p.copy(moon.position);
    pm.opacity = 0.17 + k * 0.7;
    if (!finale) { S.light.pos = [ease(-3, -5.5, k), ease(6.5, 2.2, k), ease(4.5, 4, k)]; S.light.hemi = ease(1.1, 0.72, k); S.light.dir = ease(2.3, 1.9, k); }
    S.iceK += Math.sign(S.iceGoal - S.iceK) * Math.min(dt * 0.9, Math.abs(S.iceGoal - S.iceK));
    const q = Math.min(1, S.iceK * 1.8), m = Math.max(0, (S.iceK - 0.55) / 0.45); ice.position.set(ease(ix, jx, q), 0, ease(iz, jz, q)); ice.rotation.y = 1 + q * 5; block.scale.set(1 + m * 0.4, Math.max(0.03, 1 - m), 1 + m * 0.4); block.position.y = 0.32 * (1 - m) + 0.01; ice.children[0].rotation.x = -m * 1.35; ice.children[0].position.y = -m * 0.22;
    if (iSpot) iSpot.p.set(ice.position.x, 0.35, ice.position.z);
  };
  S.act = (n) => { if (n === 'moon') S.moonLow = true; if (n === 'sneak') { S.sneak = Math.min(3, S.sneak + 1); S.go('gudrun', ...SNEAK[S.sneak], S.sneak === 3 ? 0 : 0.5); } if (n === 'leave') { actors.gudrun.light.visible = true; S.gone = true; S.go('gudrun', ...AWAY, 1.25); } };
  S.movable = !finale;
  return S;
}

function room({ wall, trim, floor, floor2, H = 2.15, L = 2.1, stripes }) {
  const root = new THREE.Group(), walls = [];
  const f = new Part().box(L * 2 + 0.12, 0.12, L * 2 + 0.12, trim, [0, -0.02, 0]); const n = 9;
  for (let i = 0; i < n; i++) f.box(L * 2 / n - 0.015, 0.03, L * 2, i % 2 ? floor : floor2, [-L + (i + 0.5) * L * 2 / n, 0.05, 0], [0, 0, 0], 0.006);
  root.add(f.mesh());
  const mk = (x, z, ry, nx, nz) => { const g = new THREE.Group(), p = new Part().box(L * 2 + 0.1, H, 0.09, wall, [0, H / 2, -0.045]).box(L * 2 + 0.12, 0.16, 0.14, trim, [0, 0.1, -0.02]).box(L * 2 + 0.14, 0.09, 0.16, trim, [0, H, -0.045]).box(L * 2 + 0.14, 0.1, 0.18, W, [0, H + 0.08, -0.045], [0, 0, 0], 0.045);
    if (stripes) { const q = new Part(); for (let i = 0; i < 13; i++) q.box(0.13, H - 0.24, 0.012, stripes, [-L + 0.2 + i * 0.308, H / 2 + 0.06, 0.003], [0, 0, 0], 0.003); g.add(q.mesh({ outline: false })); }
    g.add(p.mesh()); g.position.set(x, 0.05, z); g.rotation.y = ry; root.add(g); walls.push({ g, n: new THREE.Vector3(nx, 0, nz) }); return g; };
  return { root, walls, L, back: mk(0, -L, 0, 0, 1), left: mk(-L, 0, PI / 2, 1, 0), right: mk(L, 0, -PI / 2, -1, 0) };
}
function fireplace(g, x) {
  g.add(at(new Part().box(1.15, 0.95, 0.3, '#a5402b', [0, 0.52, 0.12]).box(1.35, 0.1, 0.42, '#5d3c20', [0, 1.03, 0.14]).box(0.72, 0.68, 0.02, '#1d1420', [0, 0.38, 0.275], [0, 0, 0], 0.01).box(0.8, 1.05, 0.22, '#a5402b', [0, 1.55, 0.08]).cap(0.05, 0.4, '#7a5230', [0, 0.1, 0.36], [0, 0, PI / 2]).cap(0.05, 0.36, '#5d3c20', [0.03, 0.18, 0.36], [0, 0.2, PI / 2 + 0.2]).mesh(), x, 0, 0));
  for (const s of [-1, 1]) g.add(at(new Part().box(0.12, 0.26, 0.07, s > 0 ? '#c2273a' : '#3f8f4f', [0, 0, 0], [0, 0, 0], 0.03).box(0.2, 0.1, 0.07, s > 0 ? '#c2273a' : '#3f8f4f', [0.05, -0.13, 0], [0, 0, 0], 0.035).box(0.14, 0.07, 0.085, '#fbf7ee', [0, 0.13, 0]).mesh(), x + s * 0.48, 0.82, 0.38));
}

export function snowRoom() {
  const R = room({ wall: '#5f8a94', trim: '#2f4d57', floor: '#6b7f8c', floor2: '#788d9a' }), root = R.root, actors = {}, add = (a, to = root) => { actors[a.id] = a; to.add(a.root); return a; };
  const S = { root, actors, walls: R.walls, spots: [], space: space({ box: 2.08, obs: [{ x: 0, z: 0.05, hw: 0.68, hd: 0.38, top: 0.7 }, { x: -1.92, z: -0.15, hw: 0.2, hd: 0.68, top: 1.1 }] }), blockers: [[0, 0.35, 0.05, 0.42]], light: { sky: 0x9fc4d6, ground: 0x4a4458, hemi: 0.8, dir: 1.3, col: 0xdfeaff, pos: [3, 6, 5] } };
  // Größentafel wie beim Fahndungsfoto
  const ch = new Part(); for (let i = 0; i < 7; i++) ch.box(1.5, 0.018, 0.012, '#fbf7ee', [-0.1, 0.5 + i * 0.22, 0.01], [0, 0, 0], 0.002); R.back.add(ch.mesh({ outline: false }));
  R.back.add(new Part().box(0.8, 0.95, 0.06, '#5d3c20', [1.35, 1.2, 0.02]).box(0.68, 0.83, 0.07, '#20303c', [1.35, 1.2, 0.025]).box(0.06, 0.7, 0.005, '#9fc4d6', [1.2, 1.2, 0.064], [0, 0, -0.3], 0.002).box(0.03, 0.7, 0.005, '#9fc4d6', [1.32, 1.2, 0.064], [0, 0, -0.3], 0.002).mesh());
  fireplace(R.left, 0.15); const legs = add(A.santaLegs(), R.left); legs.place(0.15, 0.3, 0, 0.98); legs.wall = R.walls[1];
  const door = new THREE.Group(); door.position.set(0.625, 0, 0.0); door.add(new Part().box(0.85, 1.6, 0.06, '#7d1230', [-0.425, 0.85, 0.02]).box(0.62, 0.5, 0.07, '#6a0f29', [-0.425, 1.2, 0.025]).box(0.62, 0.5, 0.07, '#6a0f29', [-0.425, 0.5, 0.025]).ball(0.045, '#e9b43c', [-0.725, 0.85, 0.09]).mesh());
  R.right.add(door, new Part().box(0.8, 1.55, 0.01, '#16202c', [0.2, 0.84, 0.003], [0, 0, 0], 0.002).mesh({ outline: false }));
  root.add(new Part().box(1.35, 0.07, 0.75, '#8d5a34', [0, 0.62, 0.05]).box(0.09, 0.6, 0.09, '#6b4423', [-0.58, 0.33, -0.22]).box(0.09, 0.6, 0.09, '#6b4423', [0.58, 0.33, -0.22]).box(0.09, 0.6, 0.09, '#6b4423', [-0.58, 0.33, 0.33]).box(0.09, 0.6, 0.09, '#6b4423', [0.58, 0.33, 0.33]).box(0.4, 0.015, 0.3, '#ffffff', [0.05, 0.665, 0.12], [0, 0.2, 0], 0.004).box(0.28, 0.006, 0.02, '#8fa0b0', [0.05, 0.676, 0.07], [0, 0.2, 0], 0.002).box(0.28, 0.006, 0.02, '#8fa0b0', [0.05, 0.676, 0.13], [0, 0.2, 0], 0.002).cyl(0.06, 0.05, 0.12, '#c2273a', [-0.45, 0.72, 0.12]).mesh());
  const sm = add(A.snowman()); sm.place(0, -0.86, 0, 0.06); sm.root.scale.setScalar(1.12);
  add(A.dina()).place(-1.35, 1.2, 0.8, 0.06); add(A.tamatem()).place(1.05, 1.0, -0.6, 0.06); add(A.rentier()).place(1.62, 0.1, -1.0, 0.06); add(A.elf(true)).place(-0.95, -1.0, 0.4, 0.06); add(A.bucket()).place(-1.55, -1.3, 0.3, 0.06);
  const g = add(A.goose('plant')); g.place(0.95, -1.55, -0.2, 0.06); g.root.scale.setScalar(0.82);
  // Verhörlampe an der Schnur
  const lamp = new THREE.Group(); lamp.position.set(0, 3.0, -0.3);
  lamp.add(new Part().cyl(0.014, 0.014, 2.0, '#1d1420', [0, 1.0, 0], [0, 0, 0], 5).lathe([[0.07, -0.09], [0.32, -0.31], [0.34, -0.3], [0.09, -0.08], [0.06, 0], [0.001, 0.01]], '#3f8f4f').mesh());
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshBasicMaterial({ color: 0x554a44 })); bulb.position.y = -0.24; lamp.add(bulb);
  const cm = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.15, 2.4, 28, 1, true), cm); cone.position.y = -1.48; lamp.add(cone); root.add(lamp);
  const pl = new THREE.PointLight(0xffd9a0, 0, 7, 1.6); pl.position.y = -0.5; lamp.add(pl);
  S.level = 0; S.cur = 0; const colors = ['#554a44', '#ffd08a', '#ffb648', '#ff6a2a'].map((c) => new THREE.Color(c));
  S.sync = (st, talking) => { S.level = st.snow.lamp; if (!talking) sm.mood = st.snow.puddle || st.scene !== 'snow' ? 0 : temper(st); if (!st.snow.puddle) S.pud = false; sm.level = st.snow.puddle ? (S.pud ? 4 : 3.2) : Math.min(3.2, st.snow.melt); if (st.snow.rebuilt && sm.noseMode === 'face') setNose('ear'); };
  const setNose = (m) => { sm.noseMode = m; const n = sm.nose; n.userData.fall = null; if (m === 'ear') { n.position.set(0.22, 0.03, 0.05); n.rotation.set(0, PI / 2, 0); n.visible = true; } else if (m === 'face') { n.position.set(0, -0.01, 0.21); n.rotation.set(0, 0, 0); n.visible = true; } else { n.visible = false; loose.visible = true; loose.userData.t = 0; } };
  const loose = new Part().cone(0.05, 0.3, '#ee7a22', [0, 0, 0.12], [PI / 2, 0, 0], 10).mesh(); loose.visible = false; root.add(loose);
  S.snap = () => { S.cur = S.level; if (sm.level === 3.2) { S.pud = true; sm.level = 4; } };
  S.update = (dt) => {
    S.cur += (S.level - S.cur) * Math.min(1, dt * 6); const k = S.cur; pl.intensity = k * k * 5 + k * 3; cm.opacity = k * 0.075; const i = Math.min(3, Math.round(k)); bulb.material.color.lerp(colors[i], 0.2); pl.color.copy(colors[Math.max(1, i)]); cm.color.copy(colors[Math.max(1, i)]);
    lamp.rotation.z = Math.sin(performance.now() / 700) * (0.03 + (S.swing || 0)); S.swing = (S.swing || 0) * 0.985; if (S.gust > 0) S.gust -= dt; const dk = S.gust > 0 ? 1 : 0; door.rotation.y += ((dk ? -1.0 : 0) - door.rotation.y) * Math.min(1, dt * 9); S.light.hemi = 0.95 - k * 0.12; S.light.dir = 1.5 - k * 0.2;
    if (loose.visible) { const q = Math.min(1, (loose.userData.t += dt) / 0.45); loose.position.set(ease(0, 0.12, q), ease(1.35, 0.7, q * q), ease(-0.55, 0.12, q)); loose.rotation.set(0.05, q * 5, 0); }
  };
  S.act = (n) => { if (n === 'nose' && sm.noseMode !== 'table') setNose('table'); if (n === 'puddle' || n === 'bucket') { S.pud = true; sm.level = 4; } if (n === 'bucket') { sm.mood = 0; S.go('bucket', 0.42, 0.85, 0); } if (n === 'draft') { S.gust = 1.6; sm.mood = -1; } if (n === 'oath') { actors.bucket.up = true; } };
  S.onShake = () => { S.swing = 0.5; loose.visible = false; if (sm.noseMode === 'table') setNose('ear'); };
  const P = (id, y, r, ex = {}) => { const a = actors[id]; return spot(id, a.home.x, a.home.y + y, a.home.z, r, { actor: a, ...ex }); };
  S.spots.push(P('snowman', 1.0, 0.5), P('elf', 0.4, 0.34), P('gudrun', 0.9, 0.42), P('rentier', 0.9, 0.42), spot('santa', -1.75, 0.75, -0.15, 0.42, { wall: R.walls[1], actor: legs }));
  return S;
}

export function auntRoom() {
  const R = room({ wall: '#e2a0a6', trim: '#fbf0dc', floor: '#9b6a42', floor2: '#a8754a', stripes: '#d98a93' }), root = R.root, actors = {}, add = (a, to = root) => { actors[a.id] = a; to.add(a.root); return a; };
  const S = { root, actors, walls: R.walls, spots: [], space: space({ box: 2.08, obs: [{ x: -0.15, z: -1.2, hw: 0.62, hd: 0.44, top: 1.5 }, { x: 0.95, z: -0.35, r: 0.36, top: 0.85 }, { x: 1.4, z: -0.95, r: 0.2, top: 0.42 }, { x: 0.95, z: -1.92, hw: 0.68, hd: 0.2, top: 1.1 }] }), blockers: [], light: { sky: 0xffe3c4, ground: 0x8a4a50, hemi: 1.15, dir: 2.0, col: 0xffe6c0, pos: [-3, 6, 5] } };
  root.add(new Part().cyl(1.35, 1.35, 0.03, '#7d1230', [0, 0.08, 0.1], [0, 0, 0], 40).ring(1.2, 0.03, '#e9b43c', [0, 0.095, 0.1], [PI / 2, 0, 0], [1, 1, 0.4]).ring(0.8, 0.03, '#e9b43c', [0, 0.095, 0.1], [PI / 2, 0, 0], [1, 1, 0.4]).mesh({ outline: false }));
  fireplace(R.back, 0.95); const legs = add(A.santaLegs(), R.back); legs.place(0.95, 0.3, 0, 0.98); legs.wall = R.walls[0];
  // Ahnengalerie: lauter Kiefer
  const pic = new Part(); [[-1.75, 1.5, '#1f6b63'], [-0.5, 1.72, '#5d3c20'], [0.1, 1.75, '#2f4d7d']].forEach(([x, y, c]) => pic.box(0.46, 0.5, 0.05, '#e9b43c', [x, y, 0.02]).box(0.36, 0.4, 0.055, '#fbf0dc', [x, y, 0.025], [0, 0, 0], 0.01).box(0.2, 0.2, 0.03, '#f1c9a6', [x, y, 0.045]).box(0.17, 0.06, 0.03, '#ffffff', [x, y - 0.06, 0.055], [0, 0, 0], 0.01).ball(0.018, '#1d1420', [x - 0.05, y + 0.04, 0.065]).ball(0.018, '#1d1420', [x + 0.05, y + 0.04, 0.065]).box(0.26, 0.08, 0.04, c, [x, y - 0.15, 0.045]));
  R.back.add(pic.mesh());
  R.right.add(new Part().box(0.8, 0.95, 0.05, '#fbf0dc', [0, 1.25, 0.02]).box(0.03, 0.85, 0.07, '#fbf0dc', [0, 1.25, 0.03]).mesh(), new Part().box(0.68, 0.83, 0.06, '#7fa6d8', [0, 1.25, 0.025], [0, 0, 0], 0.005).mesh({ material: glow, outline: false, shadow: false }), new Part().box(0.24, 1.15, 0.1, '#1f6b63', [-0.5, 1.2, 0.07]).box(0.24, 1.15, 0.1, '#1f6b63', [0.5, 1.2, 0.07]).box(1.3, 0.09, 0.12, '#e9b43c', [0, 1.8, 0.07]).mesh());
  // Sessel und Teetisch
  root.add(at(new Part().box(1.0, 0.35, 0.75, '#7a3f8a', [0, 0.3, 0], [0, 0, 0], 0.1).box(1.0, 1.25, 0.24, '#7a3f8a', [0, 0.85, -0.42], [-0.08, 0, 0], 0.12).box(0.2, 0.62, 0.8, '#6a3479', [-0.52, 0.42, 0], [0, 0, 0], 0.09).box(0.2, 0.62, 0.8, '#6a3479', [0.52, 0.42, 0], [0, 0, 0], 0.09).mesh(), -0.15, 0.06, -1.15));
  const tea = at(new Part().cyl(0.34, 0.34, 0.05, '#7a5230', [0, 0.55, 0]).cyl(0.36, 0.36, 0.015, '#fbf7ee', [0, 0.58, 0]).cyl(0.04, 0.05, 0.5, '#5d3c20', [0, 0.28, 0]).cyl(0.2, 0.22, 0.05, '#5d3c20', [0, 0.05, 0]).ball(0.13, '#7fb7c9', [-0.08, 0.7, -0.05], [1, 0.9, 1]).tube([[0.03, 0.68, -0.05], [0.1, 0.72, -0.04], [0.13, 0.78, -0.04]], 0.022, '#7fb7c9', 5).ball(0.025, '#e9b43c', [-0.08, 0.83, -0.05]).cyl(0.06, 0.04, 0.07, '#fbf7ee', [0.17, 0.63, 0.13]).cyl(0.06, 0.04, 0.07, '#fbf7ee', [0.2, 0.63, -0.14]).cyl(0.13, 0.11, 0.02, '#e9b43c', [-0.08, 0.6, 0.18]).ball(0.045, '#c08a4a', [-0.12, 0.63, 0.18], [1, 0.6, 1]).ball(0.045, '#c08a4a', [-0.04, 0.63, 0.2], [1, 0.6, 1]).ball(0.045, '#c08a4a', [-0.08, 0.66, 0.17], [1, 0.6, 1]).mesh(), 0.95, 0.06, -0.35); root.add(tea, at(new Part().cyl(0.19, 0.17, 0.08, '#7a3f8a', [0, 0.36, 0]).cyl(0.03, 0.03, 0.34, '#5d3c20', [-0.1, 0.17, 0.08]).cyl(0.03, 0.03, 0.34, '#5d3c20', [0.1, 0.17, 0.08]).cyl(0.03, 0.03, 0.34, '#5d3c20', [0, 0.17, -0.11]).mesh(), 1.4, 0.06, -0.95));
  // Karte: erst im Sessel verkeilt, nach dem Schütteln unter den Füßen der Tante
  const map = new Part().box(0.62, 0.014, 0.44, '#f0dfae', [0, 0, 0], [0, 0, 0], 0.004); for (const [x, z] of [[-0.2, 0.1], [0.02, 0.15], [0.2, 0.08], [-0.08, -0.08], [0.14, -0.1]]) map.ring(0.04, 0.009, '#c2273a', [x, 0.011, z], [PI / 2, 0, 0], [1, 1, 0.5]); map.box(0.4, 0.004, 0.016, '#2f4d7d', [0, 0.01, 0.02], [0, 0.5, 0], 0.001);
  const card = new THREE.Group(); card.add(map.mesh()); root.add(card); const IN = [0.5, 1.4, -1.42], ON = [-0.12, 0.125, 0.0]; S.cardK = 0; S.cardGoal = 0;
  add(A.aunt()).place(-0.15, -0.44, 0.08, 0.06); add(A.dina()).place(-1.2, 0.95, 0.75, 0.09); add(A.tamatem()).place(0.75, 1.2, -0.55, 0.09); add(A.rentier()).place(1.62, 0.6, -1.0, 0.06);
  const g = add(A.goose('lamp')); g.place(-1.3, -1.5, 0.35, 0.06); g.root.scale.setScalar(0.92);
  const P = (id, y, r, ex = {}) => { const a = actors[id]; return spot(id, a.home.x, a.home.y + y, a.home.z, r, { actor: a, ...ex }); };
  S.spots.push(P('aunt', 1.1, 0.55), spot('chair', 0.5, 1.2, -1.3, 0.36), P('gudrun', 0.95, 0.42), P('rentier', 0.9, 0.42), spot('tea', 0.95, 0.65, -0.35, 0.36), spot('santa', 0.95, 0.7, -1.75, 0.42, { wall: R.walls[0], actor: legs }));
  S.shiver = 0;
  S.sync = (st) => { S.cardGoal = st.duel.found && S.cardGoal !== 0.5 ? 1 : S.cardGoal; }; S.snap = () => { S.cardK = S.cardGoal; };
  S.update = (dt) => { S.cardK += Math.sign(S.cardGoal - S.cardK) * Math.min(dt * 1.6, Math.abs(S.cardGoal - S.cardK)); const k = S.cardK; card.position.set(ease(IN[0], ON[0], k), ease(IN[1], ON[1], k * k) + Math.sin(k * PI) * 0.5, ease(IN[2], ON[2], k)); card.rotation.set(ease(1.35, 0, k), ease(0.15, 0.25, k) + Math.sin(k * PI) * 2, ease(-0.35, 0, k));
    if (S.shiver > 0) { S.shiver -= dt; g.root.position.x = g.home.x + Math.sin(performance.now() / 18) * 0.03; } };
  S.act = (n) => { if (n === 'mapout') S.cardGoal = 1; if (n === 'stand') S.go('aunt', -0.98, -0.35, 0.5); if (n === 'jaw') { actors.aunt.jammed = true; actors.aunt.parts.jaw.position.y = actors.aunt.parts.jawY - 0.24; } if (n === 'shiver') S.shiver = 5; };
  return S;
}
export const build = { square: () => square(false), snow: snowRoom, aunt: auntRoom, finale: () => square(true), title: () => square(false), end: () => square(true) };
