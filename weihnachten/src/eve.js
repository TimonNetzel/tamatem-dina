// Heiligabend: der Baum mit der Beweiskette, danach das Fest am selben Platz.
// Welche Beweise zusammengehören, steht in links.js, der Ablauf in state.js (step: 'eve'), hier nur Bild und Bewegung.
import * as THREE from 'three';
import { Part, group, at, glow, spot, ease } from './kit.js';
import * as A from './actors.js';
import { house, tree } from './props.js';
import { sleigh, sackMesh, present, SEAT } from './sleigh.js';
import { space } from './nav.js';

const PI = Math.PI, W = '#f3f7ff', RED = '#c2273a', GOLD = '#e9b43c', GAUZE = '#fbf7ee';
const smooth = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); }, mix = (a, b, k) => a.map((v, i) => ease(v, b[i], k));
const COLOR = { tracks: '#7fc4f0', file: '#ff8f9c', king: '#ffd24a', statement: '#eef4ff', map: '#6fcf97', slip: '#c98f52', witness: '#c2273a', print: '#8fb7e8' }; // wie .orn in style.css
export const TOP = [0, 2.5, 0], RIG = { x: -1.6, z: 0.95, rot: 0.32, k: 0.8 };
// Vier Zweige von unten nach oben, je zwei Haken am Rand der Tannenstufen
const RIM = [[0.44, 1.02, 0.4], [0.99, 0.84, 0.42], [1.49, 0.64, 0.46], [1.94, 0.45, 0.58]];
export const hookAt = (i) => { const [y, r, a] = RIM[i >> 1], t = i % 2 ? a : -a; return [Math.sin(t) * r, y, Math.cos(t) * r]; };
const seat = (n) => { const [x, y, z] = SEAT[n], k = RIG.k, c = Math.cos(RIG.rot), s = Math.sin(RIG.rot); return [RIG.x + (x * c + z * s) * k, y * k, RIG.z + (z * c - x * s) * k]; };

/* Wege, vorab prüfbar (tests/wege.test.mjs): t in Sekunden */
export const LAND = [-0.62, 0, 2.25], ELF = [1.05, 0, 1.45]; // hier landet Gudrun, hier der Ersatzwichtel
export const FLIGHT = 4.6, PUT = 2.5; // PUT: der Stern sitzt auf der Spitze
const PTS = [[0, LAND], [0.9, [-0.72, 1.7, 1.9]], [2.0, [-0.42, 1.62, 0.5]], [2.9, [-0.42, 1.62, 0.5]], [3.7, [-0.72, 1.6, 1.9]], [FLIGHT, LAND]];
export function flyAt(t) { for (let i = 1; i < PTS.length; i++) if (t <= PTS[i][0]) { const [a, p] = PTS[i - 1], [b, q] = PTS[i]; return mix(p, q, smooth((t - a) / (b - a))); } return LAND; }
export const HOP = 1.1;
export function hopAt(t) { const k = Math.max(0, Math.min(1, t / HOP)); return [ease(TOP[0], ELF[0], k), TOP[1] + 1.4 * k - (TOP[1] + 1.4) * k * k, ease(TOP[2], ELF[2], k)]; }
export function outAt(t) { const [x, y, z] = seat('gudrun'), k = Math.max(0, Math.min(1, t / 1.0)); return [ease(x, LAND[0], k), Math.max(0, ease(y, 0, k) + 4 * 1.0 * k * (1 - k)), ease(z, LAND[2], k)]; } // aus dem Paket in den Schnee
const MOON = [[1.15, 2.95, -2.35], [1.15, -0.7, -2.35]];

function starMesh(r) { const pts = Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, q = i % 2 ? r * 0.45 : r; return [Math.sin(a) * q, Math.cos(a) * q]; }); return new Part().prism(pts, r * 0.42, '#ffe27a', [0, 0, 0]).mesh({ material: glow, shadow: false }); }
function gift() { // Gudrun als Geschenk: Paket mit großer Schleife und leerem Anhänger
  const g = A.gooseParcel(), p = new Part(); for (const s of [-1, 1]) p.ring(0.11, 0.035, RED, [-0.15 + s * 0.1, 0.4, 0.29], [0, 0, s * 0.35], [1, 0.72, 1]).cap(0.028, 0.16, RED, [-0.15 + s * 0.06, 0.27, 0.29], [0, 0, s * 0.35]); p.ball(0.045, RED, [-0.15, 0.4, 0.31], [1, 1, 0.8]).box(0.17, 0.11, 0.015, W, [0.14, 0.2, 0.272], [0, 0, -0.12], 0.012).ball(0.012, '#7a5230', [0.075, 0.215, 0.282], 1, [0, 0, 0], 6);
  g.body.add(p.mesh()); return g;
}
function clockTower() { // Uhr auf dem Dachreiter, die Zeiger stehen auf fünf vor zwölf
  const b = new Part().box(0.46, 0.5, 0.36, '#e8b9a0', [0, 0, 0], [0, 0, 0], 0.03).box(0.54, 0.06, 0.44, '#5d3c20', [0, 0.27, 0], [0, 0, 0], 0.02).cone(0.38, 0.34, '#2f4d7d', [0, 0.46, 0], [0, PI / 4, 0], 4).cone(0.27, 0.16, W, [0, 0.56, 0], [0, PI / 4, 0], 4).ball(0.04, GOLD, [0, 0.67, 0]).ring(0.18, 0.026, GOLD, [0, 0.0, 0.185], [0, 0, 0]);
  const f = new Part().cyl(0.17, 0.17, 0.02, '#fff6da', [0, 0, 0.185], [PI / 2, 0, 0], 28); for (let i = 0; i < 12; i++) { const a = i * PI / 6, k = i % 3 ? 0.008 : 0.014; f.ball(k, '#1d1420', [Math.sin(a) * 0.14, Math.cos(a) * 0.14, 0.198], 1, [0, 0, 0], 6); }
  const hand = (l, w) => { const g = new THREE.Group(); g.add(new Part().box(w, l, 0.014, '#1d1420', [0, l / 2 - 0.015, 0], [0, 0, 0], 0.005).mesh({ outline: false })); g.position.z = 0.205; return g; }, h = hand(0.09, 0.026), m = hand(0.135, 0.018);
  const g = group(b.mesh(), f.mesh({ outline: false }), h, m); g.set = (k) => { m.rotation.z = -ease(-PI / 6, PI / 6, k); h.rotation.z = -ease(-PI / 72, PI / 72, k); }; g.set(0); return g;
}
const ornament = (e) => new Part().ball(0.105, COLOR[e], [0, -0.155, 0]).cyl(0.035, 0.035, 0.035, GOLD, [0, -0.045, 0], [0, 0, 0], 12).ring(0.026, 0.008, GOLD, [0, -0.012, 0], [0, 0, 0]).ball(0.026, '#ffffff', [-0.035, -0.115, 0.084], 1, [0, 0, 0], 8).mesh();
const sag = (b, d = 0) => { const [y, r, a] = RIM[b]; return Array.from({ length: 9 }, (_, i) => { const t = ease(-a, a, i / 8); return [Math.sin(t) * (r + 0.03), y + d - Math.sin(i / 8 * PI) * 0.09, Math.cos(t) * (r + 0.03)]; }); };

// Platz der Figuren: [x, z, Blickrichtung]
const EVENING = { dina: [-2.35, 1.55, 0.5], tam: [1.3, 2.38, -0.3], rentier: [1.95, 1.62, -0.4], king: [2.66, -0.25, -0.5], snowman: [-1.95, -0.34, 0.45], camel: [2.4, 0.66, -1.32] };
const PARTY = { dina: [-2.35, 1.55, 0.5], tam: [-1.0, 2.5, 0.15], rentier: [2.58, 0.62, -0.5], king: [-1.98, -0.3, 0.45], snowman: [-1.22, -0.8, 0.3], aunt: [1.2, 1.32, -0.3], lawyer: [1.76, 0.86, -0.4], foreman: [1.02, 2.7, -0.2], elf: [-0.38, 2.88, 0], bucket: [0.44, 2.84, 0], camel: [2.12, 1.72, -2.26] };
const TABLE = [0.72, 1.88];
export const PLACE = { south: null, aunt: [0.12, 2.0, 0.75], duty: [0.0, 1.8, 0.05] }; // Gudrun beim Fest; Süden: sitzt schon im Schlitten

export function evening(feast = false) {
  const root = new THREE.Group(), actors = {}, add = (a) => { actors[a.id] = a; root.add(a.root); return a; }, plan = feast ? PARTY : EVENING;
  const S = { root, actors, spots: [], walls: [], blockers: [[0, 1.2, 0, 0.62]], wide: true, movable: false, startYaw: 0, light: { sky: 0xb9ccff, ground: 0x7d6f8c, hemi: 0.8, dir: 1.5, col: 0xffe9c8, pos: [-3.5, 5, 5], night: 0.45, env: 0.3 } };
  root.add(tree(true));
  const put = (o, x, z, r) => { o.position.set(x, 0, z); o.rotation.y = r; root.add(o); return o; }, FA = 242 * PI / 180, FB = 118 * PI / 180, A0 = [-2.03, -1.7], B0 = [2.03, -1.7];
  put(house({ wall: '#f0dcb4', roof: '#a5402b', chimney: true }), ...A0, FA); put(house({ wall: '#e8b9a0', roof: '#2f4d7d', sign: true }), ...B0, FB); S.blockers.push([...[A0[0], 0.7, A0[1]], 0.72], [B0[0], 0.7, B0[1], 0.72]);
  const clock = clockTower(); clock.position.set(B0[0] - 0.02, 1.98, B0[1] + 0.12); clock.rotation.y = -0.45; root.add(clock);

  /* Schlitten mit Weihnachtsmann */
  const s = sleigh(), rig = group(s.g), sack = sackMesh(); s.g.children[1].visible = s.g.children[2].visible = false; sack.position.set(...SEAT.sack); if (feast) { sack.scale.set(1, 0.42, 1); sack.position.y -= 0.12; } rig.add(sack); rig.scale.setScalar(RIG.k); root.add(rig); rig.position.set(RIG.x, 0, RIG.z); rig.rotation.y = RIG.rot;
  const santa = add(A.santa()), [sx, sy, sz] = seat('santa'); santa.place(sx, sz, RIG.rot, sy); santa.root.scale.setScalar(0.86 * RIG.k); santa.pose('sit', 0); santa.heavy = true;

  /* Figuren */
  for (const [id, [x, z, f]] of Object.entries(plan)) { const a = add({ dina: A.lead, tam: A.partner, rentier: A.rentier, king: A.king, snowman: A.snowman, aunt: A.aunt, lawyer: A.lawyer, foreman: A.foreman, elf: () => A.elf(true), bucket: A.bucket, camel: A.camel }[id]()); a.place(x, z, f); }
  actors.camel.root.scale.setScalar(0.78);
  if (feast) actors.aunt.root.scale.setScalar(0.92);
  const cal = new Part().box(0.36, 0.42, 0.05, W, [0, 0, 0], [0, 0, 0], 0.01).box(0.36, 0.11, 0.06, RED, [0, 0.16, 0], [0, 0, 0], 0.01).ball(0.05, '#ff8f9c', [0, -0.06, 0.03], [1, 1, 0.4]).ball(0.022, GOLD, [0, -0.06, 0.05], [1, 1, 0.4]).mesh(); cal.position.set(0.6, 0.98, 0.16); cal.rotation.z = -0.08; actors.snowman.body.add(cal);
  const temp = feast ? null : add(A.elf(false)); if (temp) { temp.place(TOP[0], TOP[2], 0, TOP[1]); temp.heavy = true; temp.root.scale.setScalar(0.62); }

  /* Gudrun: erst Geschenk im Schlitten, dann zum ersten Mal unverkleidet */
  const box = gift(), bird = A.goose('free'), [gx, gy, gz] = seat('gudrun'); box.place(gx, gz, RIG.rot, gy); box.heavy = true; box.root.scale.setScalar(0.84 * RIG.k); bird.root.scale.setScalar(0.86); bird.place(LAND[0], LAND[2], 0.1); bird.heavy = true;
  const shell = new Part(); { const K = '#cb9a5c'; for (const q of [-1, 1]) shell.box(0.52, 0.5, 0.03, K, [0, 0.4, q * 0.24], [0, 0, 0], 0.01).box(0.03, 0.5, 0.48, K, [q * 0.25, 0.4, 0], [0, 0, 0], 0.01).box(0.5, 0.02, 0.22, K, [0, 0.67, q * 0.34], [q * 0.5, 0, 0], 0.008); shell.box(0.5, 0.03, 0.48, '#a87840', [0, 0.16, 0], [0, 0, 0], 0.01).box(0.09, 0.5, 0.505, RED, [-0.15, 0.4, 0], [0, 0, 0], 0.006); }
  const empty = shell.mesh(); empty.position.copy(box.root.position); empty.rotation.y = RIG.rot; empty.scale.setScalar(0.84 * RIG.k);
  if (!feast) root.add(empty, box.root, bird.root); else root.add(bird.root); actors.gudrun = feast ? bird : box;

  /* Haken, Schilder mit ein bis vier Punkten, Lichter und Beweise */
  const hooks = new Part(); for (let i = 0; i < 8; i++) { const [x, y, z] = hookAt(i); hooks.ring(0.045, 0.014, GOLD, [x, y + 0.03, z], [0, Math.atan2(x, z), 0]); } const signs = new Part(), dots = new Part(), sign = (b) => [0, RIM[b][0] - 0.03 - (b === 0 ? 0.02 : 0), RIM[b][1] + 0.075];
  if (!feast) for (let b = 0; b < 4; b++) { const [x, y, z] = sign(b); signs.box(0.24, 0.13, 0.025, '#e0b768', [x, y, z], [0, 0, 0], 0.02); for (let i = 0; i <= b; i++) dots.ball(0.019, '#4a2a10', [x + (i - b / 2) * 0.052, y, z + 0.016], [1, 1, 0.5], [0, 0, 0], 8); }
  root.add(hooks.mesh({ shadow: false })); if (!feast) root.add(signs.mesh(), dots.mesh({ outline: false, shadow: false }));
  const twigs = RIM.map((_, b) => { // dunkle Kette, leuchtende Kette, Auswahl
    const dark = new Part().tube(sag(b), 0.012, '#3a4a3a', 16), on = new Part(), pick = new Part(); for (const p of sag(b).slice(1, -1).filter((_, i) => i !== 3)) { dark.ball(0.03, '#7f7a62', p, 1, [0, 0, 0], 8); on.ball(0.036, '#fff0a8', p, 1, [0, 0, 0], 8); } const [x, y, z] = sign(b);
    if (!feast) for (const [px, py, w, h] of [[0, 0.08, 0.3, 0.022], [0, -0.08, 0.3, 0.022], [-0.14, 0, 0.022, 0.18], [0.14, 0, 0.022, 0.18]]) pick.box(w, h, 0.02, '#ffd24a', [x + px, y + py, z + 0.012], [0, 0, 0], 0.008); for (const q of [0, 1]) { const [hx, hy, hz] = hookAt(b * 2 + q); pick.ring(0.07, 0.016, '#ffd24a', [hx, hy + 0.03, hz], [0, Math.atan2(hx, hz), 0]); }
    const t = { dark: dark.mesh({ outline: false, shadow: false }), on: on.mesh({ material: glow, outline: false, shadow: false }), pick: pick.mesh({ material: glow, outline: false, shadow: false }), k: 0, goal: 0, wait: 0 }; root.add(t.dark, t.on, t.pick); t.on.visible = t.pick.visible = false; return t; });
  const orn = Object.fromEntries(Object.keys(COLOR).map((e) => { const m = ornament(e); m.visible = false; root.add(m); return [e, { m, hook: -1, fall: null, pop: 1 }]; }));
  const rest = new Part(); for (let i = 0; i < 46; i++) { const t = i / 46, y = 0.48 + t * 1.85, r = ease(0.95, 0.14, t), a = 0.9 + i * 0.76; rest.ball(0.028, i % 5 ? '#fff0a8' : '#ffb0a0', [Math.sin(a) * r, y, Math.cos(a) * r], 1, [0, 0, 0], 6); } const lights = rest.mesh({ material: glow, outline: false, shadow: false }); lights.visible = false; root.add(lights);
  if (feast) { // die Verbände des Wachtmeisters als Girlande
    const g = new Part(), pts = Array.from({ length: 90 }, (_, i) => { const t = i / 89, a = 2.2 + t * PI * 6.5, y = 0.62 + t * 1.55, r = ease(0.98, 0.24, t) + 0.03; return [Math.sin(a) * r, y - Math.abs(Math.sin(a * 2.5)) * 0.05, Math.cos(a) * r]; }); g.tube(pts, 0.03, GAUZE, 180).box(0.13, 0.045, 0.02, GAUZE, [0.0, 1.13, 0.86], [0, 0, 0.7], 0.01).box(0.13, 0.045, 0.02, GAUZE, [0.0, 1.13, 0.87], [0, 0, -0.7], 0.01); root.add(g.mesh());
  }

  /* Stern: in der Kugel nur einmal; wer ihn trägt, wechselt */
  const star = starMesh(0.17), big = 1.75, halo = new THREE.PointLight(0xffd98a, 0, 7, 1.4); root.add(star, halo); star.visible = false;

  /* Mond an der Schnur */
  const moon = group(new Part().ball(0.27, '#fff3c4', [0, 0, 0], 1, [0, 0, 0], 24).mesh({ material: glow, shadow: false }), new Part().ball(0.06, '#e8d28a', [-0.08, 0.08, 0.235], [1, 1, 0.3]).ball(0.04, '#e8d28a', [0.1, -0.06, 0.24], [1, 1, 0.3]).mesh({ material: glow, outline: false, shadow: false }), new Part().cyl(0.01, 0.01, 0.22, '#5d3c20', [0, -0.36, 0], [0, 0, 0], 5).ring(0.06, 0.018, RED, [0, -0.52, 0], [0, 0, 0]).mesh({ shadow: false }));
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 5), new THREE.MeshBasicMaterial({ color: 0x5d3c20 })); if (!feast) root.add(moon, cord);

  /* Fest: Tisch der Tante, Geschenke */
  if (feast) {
    const t = new Part().cyl(0.31, 0.31, 0.05, '#7a5230', [0, 0.55, 0]).cyl(0.335, 0.335, 0.016, '#fbf7ee', [0, 0.58, 0]).cyl(0.04, 0.05, 0.5, '#5d3c20', [0, 0.28, 0]).cyl(0.19, 0.21, 0.05, '#5d3c20', [0, 0.03, 0]).ball(0.115, '#7fb7c9', [0.02, 0.69, -0.13], [1, 0.9, 1]).tube([[0.11, 0.67, -0.12], [0.18, 0.71, -0.11], [0.2, 0.77, -0.11]], 0.02, '#7fb7c9', 6).ball(0.022, GOLD, [0.02, 0.81, -0.13]).cyl(0.056, 0.038, 0.066, '#fbf7ee', [-0.19, 0.625, 0.04]).cyl(0.056, 0.038, 0.066, '#fbf7ee', [0.2, 0.625, 0.06]).cyl(0.13, 0.13, 0.09, '#8a4a24', [0, 0.635, 0.15]).cyl(0.133, 0.133, 0.03, '#fbf7ee', [0, 0.69, 0.15]).ball(0.024, RED, [0, 0.715, 0.15]);
    const m = t.mesh(); m.position.set(TABLE[0], 0, TABLE[1]); root.add(m);
    for (const [x, z, c, r] of [[-1.55, 2.35, '#2f4d7d', W], [0.05, 3.0, '#3f8f4f', RED], [1.42, 2.28, RED, GOLD], [2.72, 1.18, GOLD, RED], [-2.62, 0.62, '#5fb7c9', W], [2.1, -0.1, '#7a3f8a', GOLD]]) { const g = present(c, r); g.position.set(x, 0, z); g.rotation.y = x; g.scale.setScalar(1.35); root.add(g); }
  }

  const obs = [{ x: 0, z: 0, r: 1.05, top: 0.5 }, { x: 0, z: 0, r: 0.95, top: 2.7, cone: true }, ...[[...A0, FA], [...B0, FB]].map(([x, z, rot]) => ({ x, z, hw: 0.74, hd: 0.64, rot, top: 1.1, ridge: 2.0 })), { x: RIG.x - Math.sin(RIG.rot) * 0.2, z: RIG.z - Math.cos(RIG.rot) * 0.2, hw: 0.4, hd: 0.66, rot: RIG.rot, top: 1.0 }];
  if (feast) obs.push({ x: TABLE[0], z: TABLE[1], r: 0.33, top: 0.8 });
  S.space = space({ round: 3.2, obs });

  /* Antippbar */
  const P = (id, y = 0.8, r = 0.42) => { const a = actors[id]; return spot(id, a.home.x, a.home.y + y, a.home.z, r, { actor: a }); };
  const gud = P('gudrun', feast ? 0.7 : 0.35, 0.36); S.spots.push(gud, P('king'), P('camel', 0.45, 0.5), P('snowman'), P('santa', 0.62, 0.3), P('rentier'), spot('tree', 0, 2.75, 0, 0.36), spot('door', A0[0] + Math.sin(FA) * 0.62, 0.4, A0[1] + Math.cos(FA) * 0.62, 0.4, { yaw: FA - 2 * PI }), spot('print', 0, 2.98, -3.25, 0.75));
  const mSpot = spot('moon', ...MOON[0], 0.4), twigSpots = RIM.map(([y, r], b) => spot('h' + b, 0, y - 0.05, r, 0.27 - b * 0.02)); if (!feast) S.spots.push(spot('clock', clock.position.x, clock.position.y, clock.position.z, 0.34), mSpot, ...twigSpots); else S.spots.push(P('aunt', 1.0, 0.45), P('lawyer', 0.8, 0.36), P('foreman', 0.5, 0.3), P('elf', 0.4, 0.28), P('bucket', 0.25, 0.24));

  /* Zustand */
  let st = null, at0 = -1, moonK = 0, moonGo = 0, clockK = 0, out = null, fly = null, hop = null, shine = 0, sky = 0, sky1 = 0, pulse = 0, light = 0, lit = 0, now = 0, first = true, loose = false;
  const SKY = new THREE.Vector3(0, 2.4, -1.5), aim = new THREE.Vector3(), v = new THREE.Vector3();
  const isOut = () => at0 >= 3, onTop = () => feast || at0 >= 4;
  const show = () => { if (feast) return; const o = isOut(); box.root.visible = !o; empty.visible = o; bird.root.visible = o; actors.gudrun = o ? bird : box; gud.actor = actors.gudrun; if (o) gud.p.set(LAND[0], 0.7, LAND[2]); else gud.p.set(gx, gy + 0.35, gz); };
  function hang(e) { // Beweise an ihre Haken, Heruntergefallenes in den Schnee
    for (const [k, o] of Object.entries(orn)) { const i = e.hooks.indexOf(k); if (i === o.hook) continue; if (i >= 0) { o.fall = null; o.pop = first ? 1 : 0; o.m.visible = true; o.m.scale.setScalar(1); o.m.rotation.set(0, 0, 0); } else if (o.hook >= 0) { if (S.jolt) o.fall = { t: 0, from: hookAt(o.hook), dir: (o.hook % 2 ? 1 : -1) * (0.5 + (o.hook >> 1) * 0.12), wait: 0.35 + (o.hook % 3) * 0.12 }; else o.m.visible = false; } o.hook = i; }
    e.lit.forEach((l, b) => { const t = twigs[b]; if (l && !t.goal) t.wait = first ? 0 : 1.7 + b * 0.05; t.goal = l ? 1 : 0; if (first) t.k = t.goal; }); S.jolt = false;
  }
  S.sync = (s2, talking) => { // solange geredet wird, warten Paket, Mond und Stern auf ihre Regieanweisung
    st = s2; const e = s2.eve; hang(e); actors.snowman.mood = 0; actors.snowman.level = 0; if (talking && !first) { first = false; return; }
    loose = false; const was = at0; at0 = feast ? 4 : e.at; sky = !feast && e.at === 1 ? 1 : 0; S.stare = null; S.near = null; S.build = !feast && !e.at && s2.intro; S.close = S.build;
    if (feast) { bird.dress(e.way); const p = PLACE[e.way]; if (p) { bird.place(p[0], p[1], p[2]); bird.root.scale.setScalar(0.86); gud.p.set(p[0], 0.7, p[1]); } else { bird.place(gx, gz, RIG.rot, gy + 0.02); bird.root.scale.setScalar(0.7); gud.p.set(gx, gy + 0.6, gz); } bird.heavy = !p || e.way === 'aunt'; }
    if (!feast) { bird.heavy = at0 < 4 || !!fly; temp.heavy = at0 < 4 || !!hop; } /* mit dem Stern unterm Flügel und in der Luft fällt sie nicht um */ if (was !== at0 && !out && !fly) show(); if (at0 >= 1) light = 1; if (at0 >= 3) moonGo = 1; if (at0 >= 4 && !fly && !hop && temp) { temp.place(ELF[0], ELF[2], -0.2, 0); temp.root.scale.setScalar(0.85); }
    mSpot.gone = at0 >= 3; first = false;
  };
  S.snap = () => { moonK = clockK = moonGo; shine = onTop() ? 1 : 0; lit = light; sky1 = sky; };
  S.look = new THREE.Vector3(globalThis.innerWidth >= 900 ? -0.5 : -0.4, 1.22, 0.4) /* breit steht rechts die Tafel, dann gehört links der Schlitten ins Bild */; S.zoom = () => globalThis.innerWidth >= 900 ? [1.5, 1.85] : [1.62, 1.5];
  S.view = (who, id, sp) => {
    if (loose) sp = null; // nach einer Regieanweisung zählt, wer spricht, nicht mehr das Angetippte
    if (S.stare) { S.stareYaw = 0; S.starePitch = 0.12; return S.stare; } S.near = [1.75, 1.5]; S.starePitch = 0.17; const a = actors[id], p = sp ? sp.p : a ? a.root.getWorldPosition(v) : who === 'door' ? S.spots.find((x) => x.id === 'door').p : null; if (!p) { S.stareYaw = 0; return aim.set(0, 1.1, 0.6); }
    aim.copy(p); aim.y = Math.max(0.85, Math.min(2.3, sp && sp.p.y > 1.6 ? sp.p.y : 0.95)); if (sp && a && a !== sp.actor && a.root.position.distanceTo(sp.p) < 3) aim.lerp(v.set(a.root.position.x, Math.max(0.95, a.root.position.y), a.root.position.z), 0.35); else if (!sp) aim.lerp(v.set(0, 1.1, 1), 0.25);
    S.stareYaw = sp?.yaw ?? (who === 'door' && !sp ? 242 * PI / 180 - 2 * PI : aim.z > -0.6 ? Math.atan2(aim.x, aim.z + 2.2) * (aim.x < 0 ? 0.3 : 0.8) : 0.0); return aim.clone();
  };
  S.act = (n) => {
    loose = true;
    if (n === 'lit') { light = 1; }
    if (n === 'sky' || n === 'match') { sky = 1; pulse = n === 'match' ? 1 : 0; S.stare = SKY; S.near = [1.7, 1.5]; }
    if (n === 'wave') { S.stare = null; S.near = null; for (const a of Object.values(actors)) if (!a.heavy && !a.fly) a.hop = { t: 0, w: { pts: [[a.home.x, a.home.z], [a.home.x, a.home.z]], len: 0, delay: (a.home.x + 3) * 0.08, dur: 0.75 }, r0: a.rot, r1: a.rot, n: 2 }; }
    if (n === 'parcel') { S.stare = null; sky = 0; }
    if (n === 'moonset') { moonGo = 1; S.stare = new THREE.Vector3(1.0, 1.95, -0.9); S.near = [1.7, 1.45]; }
    if (n === 'open') { S.stare = null; at0 = 3; show(); out = { t: 0 }; bird.root.position.set(...outAt(0)); }
    if (n === 'relief') { S.stare = new THREE.Vector3(-0.1, 1.7, 0.8); S.near = [1.7, 1.75]; hop = { t: 0 }; fly = { t: -0.7 }; }
    if (n === 'gudrun') S.stare = null;
  };
  S.onShake = (s2) => { S.jolt = !feast && s2.eve.at < 2; return 0; };
  S.rest = () => { const r = fly ? Math.max(0, FLIGHT - fly.t) : out ? Math.max(0, 1.05 - out.t) : 0; return Math.max(r, moonGo && moonK < 1 && !feast ? (1 - moonK) * 1.5 : 0); };
  S.update = (dt) => {
    now += dt;
    for (const [i, t] of twigs.entries()) { if (t.goal && t.wait > 0) t.wait -= dt; const g = t.goal && t.wait <= 0 ? 1 : 0; t.k += (g - t.k) * Math.min(1, dt * 5); t.on.visible = t.k > 0.3 || lit > 0.5; t.pick.visible = !feast && !!st && at0 === 0 && !st.eve.lit[i] && st.eve.sel === i && st.intro; }
    lights.visible = lit > 0.5; lit += (light - lit) * Math.min(1, dt * 2.5);
    for (const o of Object.values(orn)) {
      if (o.fall) { const f = o.fall; f.t += dt; const q = f.t - f.wait, [x, y, z] = f.from; if (q < 0) { o.m.position.set(x, y, z); o.m.rotation.z = Math.sin(f.t * 30) * 0.25; } else { const down = Math.min(1, q / 0.55), fy = y - (y - 0.26) * down * down, roll = Math.max(0, q - 0.55); o.m.position.set(x + f.dir * 0.32 * down, fy + (roll > 0 && roll < 0.3 ? Math.sin(roll / 0.3 * PI) * 0.1 : 0) - Math.max(0, roll - 0.5) * 0.5, z + 0.42 * down); o.m.rotation.z = -f.dir * q * 3; if (roll > 1.1) { o.fall = null; o.m.visible = false; } } }
      else if (o.hook >= 0) { o.pop = Math.min(1, o.pop + dt * 3.5); const [x, y, z] = hookAt(o.hook), k = o.pop; o.m.position.set(x, y, z); o.m.scale.setScalar(k < 1 ? 0.4 + 0.6 * k + Math.sin(k * PI) * 0.35 : 1); o.m.rotation.z = Math.sin(now * 1.7 + o.hook) * 0.05; }
    }
    moonK += Math.min(dt * 0.65, Math.max(0, moonGo - moonK)); const m = smooth(moonK); if (!feast) { const [x, y, z] = mix(...MOON, m); moon.position.set(x, y, z); moon.rotation.z = Math.sin(now * 1.1) * 0.12; mSpot.p.set(x, y, z); moon.visible = cord.visible = moonK < 1; const top = 1.45 + Math.sqrt(3.78 ** 2 - x * x - z * z), len = top - y - 0.25; cord.scale.y = len; cord.position.set(x, y + 0.25 + len / 2, z); }
    clockK += Math.min(dt * 0.65, Math.max(0, moonGo - clockK)); clock.set(feast ? 1 : smooth(clockK));
    // Gudruns Weg: aus dem Paket, zur Spitze, zurück
    let hold = !feast && isOut() && !onTop(), top = onTop() ? 1 : 0;
    if (out) { out.t += dt; const p = outAt(out.t); bird.root.position.set(...p); bird.flap(out.t * 22); if (out.t >= 1) { out = null; bird.flap(null); bird.place(LAND[0], LAND[2], 0.1); } }
    if (hop) { hop.t += dt; temp.root.position.set(...hopAt(hop.t)); temp.root.scale.setScalar(ease(0.62, 0.85, Math.min(1, hop.t / HOP))); if (hop.t >= HOP) { hop = null; temp.place(ELF[0], ELF[2], -0.2, 0); temp.heavy = false; } }
    if (fly) { fly.t += dt; const t = Math.max(0, fly.t), p = flyAt(t), q = flyAt(t + 0.08); bird.root.position.set(...p); const move = Math.hypot(q[0] - p[0], q[2] - p[2]); if (move > 0.012) bird.root.rotation.y += Math.atan2(Math.sin(Math.atan2(q[0] - p[0], q[2] - p[2]) - bird.root.rotation.y), Math.cos(Math.atan2(q[0] - p[0], q[2] - p[2]) - bird.root.rotation.y)) * Math.min(1, dt * 7); bird.flap(fly.t > 0 ? t * 20 : null); top = t >= PUT ? 1 : 0; hold = !top; if (fly.t >= FLIGHT) { fly = null; at0 = Math.max(at0, 4); top = 1; hold = false; bird.flap(null); bird.place(LAND[0], LAND[2], 0.1); bird.heavy = false; } }
    star.visible = hold || !!top; if (hold) { v.set(0, 0.78, 0.56).multiplyScalar(0.86).applyAxisAngle(aimUp, bird.root.rotation.y).add(bird.root.position); star.position.copy(v); star.rotation.y = bird.root.rotation.y; star.scale.setScalar(1); shine += (0.45 - shine) * Math.min(1, dt * 4); } else if (top) { star.position.set(0, 2.78, 0); star.rotation.y = Math.sin(now * 0.8) * 0.25; star.scale.setScalar(big * (1 + Math.sin(now * 2.4) * 0.03)); shine += (1 - shine) * Math.min(1, dt * 3); }
    halo.position.copy(star.position); halo.position.z += 0.35; halo.intensity = star.visible ? shine * 6 : 0; if (box.root.visible && !feast) box.shine(0.85);
    sky1 += (sky - sky1) * Math.min(1, dt * 3); if (pulse > 0) pulse = Math.max(0, pulse - dt * 0.4); S.print = Math.min(1.45, 0.45 + sky1 * 0.55 + Math.sin(pulse * 14) * pulse * 0.4);
    const Q = S.light, late = feast ? 1 : m; Q.hemi = ease(0.8, 0.62, late) + shine * 0.12; Q.dir = ease(1.5, 1.05, late) + shine * 0.25; Q.env = ease(0.3, 0.24, late); Q.night = ease(0.45, 0.62, late) - shine * 0.1;
    santa.pose('sit', now * 4);
  };
  S.feast = feast; Object.defineProperty(S, 'riding', { get: () => !!fly || !!out || !!hop }); return S;
}
const aimUp = new THREE.Vector3(0, 1, 0);
