// Holz- und Filzfiguren. Jede Figur ist ein Actor mit Heimatplatz, Sprechbewegung und Sturzflug beim Schütteln.
import * as THREE from 'three';
import { Part, group, at, glow, thinOutline } from './kit.js';
import { pose, along } from './nav.js';
import { ID } from './cast.js';

const PI = Math.PI;
export class Actor {
  constructor(id, root, { h = 1, parts = {}, heavy = false, r = 0.35 } = {}) {
    this.id = id; this.h = h; this.parts = parts; this.heavy = heavy; this.r = r;
    this.root = new THREE.Group(); this.body = root; this.root.add(root);
    this.home = new THREE.Vector3(); this.rot = 0; this.talking = false; this.t0 = (id.length * 1.7) % 5; this.fly = null; this.blink = 1 + this.t0;
  }
  place(x, z, face = 0, y = 0) { this.home.set(x, y, z); this.root.position.copy(this.home); this.rot = face; this.root.rotation.y = face; return this; }
  // Sturz nach geprobtem Plan (siehe nav.js); schwere Figuren wackeln nur
  shake(plan) { this.hop = null; this.fly = plan ? { t: 0, plan } : { t: 0, wob: 1 }; if (!plan) { this.root.position.copy(this.home); this.root.rotation.y = this.rot; } }
  // Einem geplanten Weg folgen
  walk(w, face) { const [x, z] = w.pts[w.pts.length - 1]; this.hop = { t: 0, w, r0: this.root.rotation.y, r1: face, n: Math.max(1, Math.round(w.len / 0.5)) }; this.home.set(x, this.home.y, z); this.rot = face; }
  // dt fest, step = Zeit in 1/12-Sekunden-Rastern (Stop-Motion)
  update(dt, step) {
    const b = this.body, f = this.fly, p = this.parts;
    if (f && f.wob) { f.t += dt; b.rotation.z = Math.sin(f.t * 22) * 0.07 * Math.max(0, 1 - f.t); b.position.y = this.jump ? Math.max(0, Math.sin(f.t * 6)) * this.jump * Math.max(0, 1 - f.t) : 0; if (f.t > 1) { this.fly = null; b.rotation.z = 0; b.position.y = 0; } return; }
    if (f) {
      f.t += dt; const q = pose(f.plan, f.t), C = f.plan.h / 2; this.root.position.set(q.x, this.home.y, q.z); this.root.rotation.y = q.ry; b.rotation.set(q.ex, 0, q.ez, 'XYZ'); b.scale.set(1, 1, 1);
      b.position.set(Math.sin(q.ez) * C, q.y - Math.cos(q.ez) * Math.cos(q.ex) * C, -Math.cos(q.ez) * Math.sin(q.ex) * C); // Drehung um die Körpermitte
      if (q.done) { this.fly = null; b.rotation.set(0, 0, 0); b.position.set(0, 0, 0); this.root.position.copy(this.home); this.root.rotation.y = this.rot; }
      return;
    }
    if (this.hop) {
      const h = this.hop, w = h.w; h.t += dt; const k = Math.max(0, Math.min(1, (h.t - w.delay) / w.dur)), p0 = along(w, h.t), p1 = along(w, h.t + 0.08); this.root.position.set(p0[0], this.home.y + Math.abs(Math.sin(k * h.n * PI)) * (this.lift ?? 0.2), p0[1]);
      const go = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]), turn = (a, c, q) => a + Math.atan2(Math.sin(c - a), Math.cos(c - a)) * q;
      if (k > 0 && k < 1) this.root.rotation.y = w.len > 0.9 && k < 0.85 ? turn(this.root.rotation.y, go, Math.min(1, dt * 14)) : turn(this.root.rotation.y, h.r1, Math.min(1, dt * 12));
      b.rotation.z = Math.sin(k * h.n * PI * 2) * 0.09; if (h.t >= w.delay + w.dur) { this.hop = null; this.root.position.copy(this.home); this.root.rotation.y = this.rot; } return;
    }
    const s = step + this.t0;
    if (this.talking) {
      const k = Math.abs(Math.sin(step * 9)); b.position.y = k * 0.055; b.scale.set(1 - k * 0.02, 1 + k * 0.035, 1 - k * 0.02); b.rotation.z = Math.sin(step * 4.5) * 0.05;
      if (p.mouth) p.mouth.scale.y = 1 + 2.2 * Math.abs(Math.sin(step * 13));
      if (p.jaw) p.jaw.position.y = (p.jawY || 0) - 0.13 * Math.abs(Math.sin(step * 8));
      if (p.arm) p.arm.rotation.z = (p.armZ || 0) + 0.5 * Math.abs(Math.sin(step * 3.2));
    } else {
      b.position.y = 0; b.scale.set(1, 1 + Math.sin(s * 2) * 0.008, 1); b.rotation.z = Math.sin(s * 1.1) * 0.012;
      if (p.mouth) p.mouth.scale.y = 1; if (p.jaw && !this.jammed) p.jaw.position.y = p.jawY || 0; if (p.arm) p.arm.rotation.z = p.armZ || 0;
    }
    if (p.eyes) p.eyes.scale.y = (s % 3.7) < 0.12 ? 0.12 : 1;
    if (this.idle) this.idle(s, step);
  }
}

function face(o) { // o: r Kopfradius, y Kopfmitte, iris, brow, blush
  const { r, y, iris = '#3b2212', brow = '#3b2212', sx = 0.36, ey = 0.02, z = 0.9, tilt = 0.1, size = 1 } = o;
  const e = new Part();
  for (const s of [-1, 1]) {
    e.ball(r * 0.19 * size, '#fffaf2', [s * r * sx, 0, 0], [0.85, 1.12, 0.45]);
    e.ball(r * 0.135 * size, iris, [s * r * sx * 0.96, -r * 0.01, r * 0.06], [0.85, 1.1, 0.42]);
    e.ball(r * 0.045 * size, '#ffffff', [s * r * sx * 0.96 + r * 0.04, r * 0.07, r * 0.118], 1, [0, 0, 0], 8);
  }
  const eyes = at(e.mesh({ outline: false }), 0, y + r * ey, r * z);
  const f = new Part();
  for (const s of [-1, 1]) {
    f.cap(r * 0.045, r * 0.22, brow, [s * r * sx, y + r * 0.34, r * 0.92], [0, 0, PI / 2 + s * tilt]);
    if (o.blush) f.ball(r * 0.13, o.blush, [s * r * 0.56, y - r * 0.24, r * 0.76], [1, 0.7, 0.3], [0, s * 0.55, 0]);
  }
  const extra = f.mesh({ outline: false });
  const mouth = at(new Part().cap(r * 0.045, r * 0.16, '#6b1f24', [0, 0, 0], [0, 0, PI / 2]).mesh({ outline: false, shadow: false }), 0, y - r * 0.42, r * 0.91);
  return { eyes, extra, mouth };
}
const armMesh = (color, hand, len = 0.3, extra) => { const p = new Part().cap(0.062, len, color, [0, -len / 2, 0]).ball(0.07, hand, [0, -len - 0.07, 0]); if (extra) extra(p, -len - 0.07); return p.mesh(); };
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export function dina() {
  const skin = '#d9a273', b = new Part(), y = 1.22, r = 0.3;
  b.cyl(0.14, 0.17, 0.5, '#33303a', [0, 0.25, 0]).box(0.13, 0.09, 0.24, '#241a18', [-0.09, 0.045, 0.05]).box(0.13, 0.09, 0.24, '#241a18', [0.09, 0.045, 0.05])
    .lathe([[0.001, 0.4], [0.235, 0.4], [0.245, 0.5], [0.2, 0.78], [0.13, 0.94], [0.001, 0.96]], '#b5492f')
    .sector([[0.243, 0.42], [0.253, 0.5], [0.208, 0.78], [0.138, 0.945]], '#1f4f58', 0.42).ball(0.014, '#e9b43c', [0, 0.62, 0.24], 1, [0, 0, 0], 8).ball(0.014, '#e9b43c', [0, 0.74, 0.222], 1, [0, 0, 0], 8).cyl(0.075, 0.085, 0.12, skin, [0, 0.98, 0])
    .ball(r, skin, [0, y, 0], [0.96, 1.04, 0.95]).ball(0.045, skin, [0, y - 0.03, r * 0.96], [0.8, 1, 0.8]);
  const rn = rng(77); // Locken
  b.ball(r * 1.1, '#231512', [0, y + 0.05, -0.07], [1.08, 1.02, 0.95]);
  for (let i = 0; i < 120; i++) {
    const u = i / 120, th = i * 2.399, py = 1 - u * 1.75, ra = Math.sqrt(Math.max(0, 1 - py * py)); let x = Math.cos(th) * ra, z = Math.sin(th) * ra;
    if (z > 0.42 && py < 0.55) continue; const k = r * (1.12 + rn() * 0.2);
    b.ball(0.055 + rn() * 0.032, ['#2a1a17', '#38231c', '#46302a'][i % 3], [x * k * 1.08, y + 0.03 + py * k * 1.04, z * k - 0.03], 1, [0, 0, 0], 9);
  }
  const f = face({ r, y, iris: '#2a160e', brow: '#241512', blush: '#cf8560', tilt: -0.06 });
  const L = at(armMesh('#b5492f', skin, 0.3, (p, h) => p.box(0.17, 0.22, 0.03, '#f7f3ea', [0.02, h - 0.02, 0.09], [-0.5, 0, 0.1], 0.01).box(0.17, 0.03, 0.045, '#1d1420', [0.02, h + 0.08, 0.05], [-0.5, 0, 0.1], 0.01)), -0.2, 0.84, 0.04); L.rotation.set(-0.8, 0, 0.12);
  const R = at(armMesh('#b5492f', skin, 0.3, (p, h) => p.cyl(0.014, 0.014, 0.2, '#e9b43c', [0, h, 0.07], [0.6, 0, 0], 6)), 0.2, 0.84, 0.04); R.rotation.set(-0.55, 0, 0.15);
  return new Actor('dina', group(b.mesh(), f.eyes, f.extra, f.mouth, L, R), { h: 1.55, parts: { eyes: f.eyes, mouth: f.mouth, arm: R, armZ: 0.15 } });
}

export function tamatem() {
  const skin = '#f3cfae', b = new Part(), y = 0.86, r = 0.285;
  b.cyl(0.12, 0.13, 0.3, '#4a4650', [0, 0.27, 0]).cyl(0.05, 0.05, 0.14, '#f7efe2', [-0.07, 0.11, 0]).cyl(0.05, 0.05, 0.14, '#f7efe2', [0.07, 0.11, 0])
    .box(0.12, 0.08, 0.2, '#5a3018', [-0.08, 0.04, 0.03]).box(0.12, 0.08, 0.2, '#5a3018', [0.08, 0.04, 0.03])
    .lathe([[0.001, 0.32], [0.2, 0.32], [0.205, 0.4], [0.17, 0.55], [0.1, 0.65], [0.001, 0.66]], '#c0a074')
    .sector([[0.208, 0.34], [0.213, 0.4], [0.178, 0.55], [0.15, 0.6]], '#1f5a5c', 0.62).sector([[0.17, 0.57], [0.108, 0.655]], '#fbf6ea', 0.6).sector([[0.206, 0.45], [0.186, 0.55], [0.114, 0.66]], '#a5402b', 0.12)
    .box(0.17, 0.15, 0.08, '#7a5230', [0.22, 0.34, 0.05], [0, 0.6, 0]).tube([[0.21, 0.42, 0.1], [0.08, 0.56, 0.18], [-0.12, 0.64, 0.05]], 0.016, '#5d3c20')
    .ball(r, skin, [0, y, 0], [1, 1.0, 0.96]).ball(0.04, skin, [0, y - 0.05, r * 0.96], 0.9).ball(0.06, skin, [-r, y - 0.03, 0], [0.5, 1, 0.8]).ball(0.06, skin, [r, y - 0.03, 0], [0.5, 1, 0.8]);
  // glattes, sehr blondes Haar: Strähnen fallen gerade vom Seitenscheitel
  const hair = ['#f7e8b2', '#eed893', '#fcf2cc'], px = -0.09, top = y + r * 1.13, hp = new Part();
  b.ball(r * 1.07, '#efd994', [0, y + 0.045, -0.045], [1.03, 1.0, 0.97], [0, 0, 0], 22);
  const strand = (th, end, c, k = 1.12) => { const x = Math.sin(th), z = Math.cos(th); hp.tube([[px, top, 0.02], [px * 0.5 + x * r * 0.62, y + r * 0.98, z * r * 0.62], [x * r * k, y + r * 0.42, z * r * k - 0.02], [x * r * (k + 0.01), y + end, z * r * (k + 0.01) - 0.02]], 0.05, hair[c % 3], 9).ball(0.05, hair[c % 3], [x * r * (k + 0.01), y + end, z * r * (k + 0.01) - 0.02], [1, 0.8, 1], [0, 0, 0], 8); };
  for (let i = 0; i <= 18; i++) { const th = 1.12 + i / 18 * (2 * PI - 2.24), side = Math.abs(Math.cos(th / 2)); strand(th, -0.16 + side * 0.13, i); }
  [[-0.62, 0.13], [-0.42, 0.175], [-0.2, 0.175], [0.02, 0.16], [0.24, 0.145], [0.46, 0.12], [0.7, 0.09], [0.92, 0.03], [-0.86, 0.04]].forEach(([th, end], i) => strand(th, end, i, 1.09));
  const hairMesh = hp.mesh(); hairMesh.children[0].material = thinOutline;
  const f = face({ r, y, iris: '#4a2810', brow: '#6b4423', blush: '#eda98c', size: 1.12, ey: -0.02, tilt: 0.02 });
  const L = at(armMesh('#c0a074', skin, 0.2), -0.17, 0.58, 0.02); L.rotation.set(-0.15, 0, -0.35);
  const R = at(armMesh('#c0a074', skin, 0.2, (p, h) => p.ring(0.075, 0.016, '#c9962f', [0, h - 0.12, 0.02], [0, 0, 0]).cyl(0.013, 0.013, 0.1, '#5d3c20', [0, h - 0.03, 0.02], [0, 0, 0], 6)), 0.17, 0.58, 0.03); R.rotation.set(-1.0, 0, 0.25);
  return new Actor('tam', group(b.mesh(), hairMesh, f.eyes, f.extra, f.mouth, L, R), { h: 1.2, parts: { eyes: f.eyes, mouth: f.mouth, arm: R, armZ: 0.25 } });
}

// Zweite Besetzung: Elke (glattes, grau-blondes Haar bis fast zur Schulter) und Thomas (kurzes graues Haar, Brille, Dreitagebart)
export function elke() {
  const skin = '#f0c8ae', pink = '#e0669c', soft = '#f29cc0', b = new Part(), y = 1.17, r = 0.295;
  b.cap(0.085, 0.26, soft, [-0.1, 0.23, 0]).cap(0.085, 0.26, soft, [0.1, 0.23, 0]) // weite Hose
    .ball(0.1, '#fbf3ec', [-0.1, 0.05, 0.05], [0.8, 0.55, 1.35]).ball(0.1, '#fbf3ec', [0.1, 0.05, 0.05], [0.8, 0.55, 1.35])
    .lathe([[0.001, 0.36], [0.225, 0.36], [0.26, 0.42], [0.255, 0.56], [0.21, 0.76], [0.13, 0.92], [0.001, 0.94]], pink).ring(0.232, 0.03, soft, [0, 0.385, 0])
    .tube([[-0.13, 0.9, 0.06], [-0.1, 0.84, 0.15], [0, 0.8, 0.185], [0.1, 0.84, 0.15], [0.13, 0.9, 0.06]], 0.04, soft).ring(0.13, 0.05, soft, [0, 0.9, -0.03]) // Kapuzenkragen
    .cap(0.009, 0.1, '#fff6f8', [-0.045, 0.71, 0.225], [-0.25, 0, 0]).cap(0.009, 0.1, '#fff6f8', [0.045, 0.71, 0.225], [-0.25, 0, 0])
    .box(0.24, 0.12, 0.05, soft, [0, 0.52, 0.235], [-0.08, 0, 0], 0.03).cyl(0.075, 0.085, 0.12, skin, [0, 0.95, 0])
    .ball(r, skin, [0, y, 0], [0.97, 1.03, 0.95]).ball(0.042, skin, [0, y - 0.04, r * 0.96], [0.85, 1, 0.8]);
  const hair = ['#cfc2a2', '#a8a6a2', '#ddd3b8', '#96969a', '#bfb59c'], px = 0.07, top = y + r * 1.1, hp = new Part();
  b.ball(r * 1.06, '#b3ab98', [0, y + 0.045, -0.045], [1.03, 1, 0.97], [0, 0, 0], 22).ball(r * 0.95, '#a39d8f', [0, y - 0.13, -0.09], [1.06, 0.95, 0.75]);
  const strand = (th, end, i, k = 1.13) => { const x = Math.sin(th), z = Math.cos(th), c = hair[i % 5]; hp.tube([[px, top, 0.01], [px * 0.5 + x * r * 0.64, y + r * 0.97, z * r * 0.64], [x * r * k, y + r * 0.4, z * r * k - 0.02], [x * r * (k + 0.05), y - r * 0.35, z * r * (k + 0.03) - 0.02], [x * r * (k - 0.02), y + end, z * r * k - 0.02]], 0.047, c, 12).ball(0.047, c, [x * r * (k - 0.02), y + end, z * r * k - 0.02], [1, 0.8, 1], [0, 0, 0], 8); };
  for (let i = 0; i <= 20; i++) strand(0.98 + i / 20 * (2 * PI - 1.96), -0.31, i);
  [[-0.78, 0.0], [-0.56, 0.1], [-0.34, 0.15], [0.42, 0.17], [0.62, 0.11], [0.82, 0.0]].forEach(([th, end], i) => { const x = Math.sin(th), z = Math.cos(th), c = hair[[0, 4, 2, 4, 0, 4][i]]; hp.tube([[px, top, 0.02], [px * 0.4 + x * r * 0.7, y + r * 0.92, z * r * 0.74], [x * r * 1.1, y + r * 0.42 + end * 0.3, z * r * 1.08 - 0.01], [Math.sin(th * 1.25) * r * 1.13, y + end, Math.cos(th * 1.25) * r * 1.1 - 0.02]], 0.045, c, 9).ball(0.045, c, [Math.sin(th * 1.25) * r * 1.13, y + end, Math.cos(th * 1.25) * r * 1.1 - 0.02], 1, [0, 0, 0], 8); });
  const hairMesh = hp.mesh(); hairMesh.children[0].material = thinOutline;
  const f = face({ r, y, iris: '#4d6f86', brow: '#9c8c72', blush: '#e59a90', tilt: 0.05 });
  const lines = laugh(r, y, '#dfae96').mesh({ outline: false });
  const L = at(armMesh(pink, skin, 0.29, (p, h) => p.cyl(0.072, 0.072, 0.06, soft, [0, h + 0.1, 0]).box(0.17, 0.22, 0.03, '#f7f3ea', [0.02, h - 0.02, 0.09], [-0.5, 0, 0.1], 0.01).box(0.17, 0.03, 0.045, '#1d1420', [0.02, h + 0.08, 0.05], [-0.5, 0, 0.1], 0.01)), -0.215, 0.82, 0.04); L.rotation.set(-0.8, 0, 0.12);
  const R = at(armMesh(pink, skin, 0.29, (p, h) => p.cyl(0.072, 0.072, 0.06, soft, [0, h + 0.1, 0]).cyl(0.014, 0.014, 0.2, '#e9b43c', [0, h, 0.07], [0.6, 0, 0], 6)), 0.215, 0.82, 0.04); R.rotation.set(-0.55, 0, 0.15);
  return new Actor('dina', group(b.mesh(), hairMesh, f.eyes, f.extra, lines, f.mouth, L, R), { h: 1.5, parts: { eyes: f.eyes, mouth: f.mouth, arm: R, armZ: 0.15 } });
}
// Lachfältchen neben Augen und Mund
function laugh(r, y, c) {
  const p = new Part();
  for (const s of [-1, 1]) {
    for (const a of [-0.35, 0.15]) p.cap(r * 0.014, r * 0.1, c, [s * r * 0.66, y + r * (0.03 + a * 0.3), r * 0.735], [0, s * 0.7, PI / 2 + s * a]);
    p.tube([[s * r * 0.2, y - r * 0.4, r * 0.915], [s * r * 0.27, y - r * 0.36, r * 0.915], [s * r * 0.31, y - r * 0.28, r * 0.93]], r * 0.018, c, 8); // Lachgrübchen, nach oben gezogen
  }
  return p;
}

export function thomas() {
  const skin = '#eec3a2', shirt = '#4b8fd6', jeans = '#38557f', b = new Part(), y = 1.24, r = 0.285;
  b.cyl(0.078, 0.085, 0.42, jeans, [-0.095, 0.27, 0]).cyl(0.078, 0.085, 0.42, jeans, [0.095, 0.27, 0]).ring(0.084, 0.013, '#7f9cc4', [-0.095, 0.09, 0]).ring(0.084, 0.013, '#7f9cc4', [0.095, 0.09, 0])
    .box(0.13, 0.09, 0.24, '#5a3a22', [-0.095, 0.045, 0.045]).box(0.13, 0.09, 0.24, '#5a3a22', [0.095, 0.045, 0.045])
    .lathe([[0.001, 0.4], [0.205, 0.4], [0.222, 0.47], [0.226, 0.54], [0.001, 0.545]], jeans).ring(0.224, 0.02, '#4a2d18', [0, 0.53, 0]).box(0.06, 0.05, 0.02, '#d9b04a', [0, 0.53, 0.24], [0, 0, 0], 0.01)
    .lathe([[0.001, 0.54], [0.232, 0.54], [0.235, 0.62], [0.205, 0.82], [0.13, 0.98], [0.001, 1.0]], shirt)
    .cap(0.012, 0.36, '#3a78bb', [0, 0.75, 0.215], [-0.2, 0, 0]);
  for (const [h, z] of [[0.62, 0.24], [0.72, 0.226], [0.82, 0.208]]) b.ball(0.013, '#ffffff', [0, h, z + 0.008], [1, 1, 0.6], [0, 0, 0], 8);
  b.box(0.1, 0.1, 0.02, '#3f82c8', [0.105, 0.76, 0.19], [-0.2, 0.5, 0], 0.01)
    .box(0.13, 0.05, 0.03, '#6aa6e4', [-0.07, 0.965, 0.115], [0.5, -0.3, -0.55], 0.01).box(0.13, 0.05, 0.03, '#6aa6e4', [0.07, 0.965, 0.115], [0.5, 0.3, 0.55], 0.01).ring(0.105, 0.028, '#6aa6e4', [0, 0.975, -0.01])
    .cyl(0.075, 0.085, 0.14, skin, [0, 1.0, 0]).ball(r, skin, [0, y, 0], [0.97, 1.04, 0.96]).ball(0.05, skin, [0, y - 0.045, r * 0.96], [0.85, 1, 0.9]).ball(0.06, skin, [-r * 0.98, y - 0.03, 0], [0.5, 1, 0.8]).ball(0.06, skin, [r * 0.98, y - 0.03, 0], [0.5, 1, 0.8]);
  // kurzes graues Haar: enge Kappe mit kurzen Büscheln, Stirn und Ohren frei
  const g = ['#a3a3a5', '#b2b2b4', '#929295'], rn = rng(41), hs = new Part(); b.ball(r * 1.035, '#9a9a9c', [0, y + 0.06, -0.05], [0.99, 1, 0.97], [0, 0, 0], 22);
  for (let i = 0; i < 420; i++) {
    const u = (i + 0.5) / 420, th = i * 2.399, py = 1 - u * 1.25, ra = Math.sqrt(1 - py * py), x = Math.cos(th) * ra, z = Math.sin(th) * ra;
    if ((z > 0.35 && py < 0.66) || (Math.abs(x) > 0.8 && z > 0 && py < 0.2)) continue; const k = r * 1.05;
    hs.cap(0.0125, 0.05, g[i % 3], [x * k * 0.99, y + 0.052 + py * k * 1.01, z * k - 0.042], [PI / 2 + (z > 0 ? 1 : -1) * (1 - Math.abs(py)) * 0.9, 0, 0]); // kurze, glatt anliegende Strähnen
  }
  // Dreitagebart: viele feine graue Stoppeln, keine geschlossene Fläche
  const st = new Part();
  for (let i = 0; i < 620; i++) {
    const a = (rn() - 0.5) * 2.9, e = -0.12 - rn() * 0.86, c = Math.cos(e), x = Math.sin(a) * c, yy = Math.sin(e), z = Math.cos(a) * c; if (z < 0.05) continue;
    const mx = Math.abs(x), side = mx > 0.62, lip = yy > -0.36; if (lip && !side && !(mx < 0.34 && yy < -0.27)) continue; if (mx < 0.17 && yy > -0.5 && yy < -0.36) continue;
    st.ball(0.0052, ['#a59c96', '#b3aaa3', '#8f8983'][i % 3], [x * r * 0.975, y + yy * r * 1.045, z * r * 0.965], 1, [0, 0, 0], 5);
  }
  const f = face({ r, y, iris: '#54708a', brow: '#8b8b8d', blush: '#df9c80', size: 0.86, tilt: 0.02 }); // Minusgläser verkleinern die Augen
  const gl = new Part(), gx = r * 0.36, gy = y + r * 0.02, gz = r * 1.03;
  for (const s of [-1, 1]) gl.ring(r * 0.27, 0.011, '#2b2b33', [s * gx, gy, gz], [0, s * 0.16, 0], [1.08, 0.9, 1]).tube([[s * (gx + r * 0.28), gy + 0.01, gz - 0.02], [s * r * 0.9, gy + 0.01, r * 0.62], [s * r * 1.03, gy, 0.02]], 0.009, '#2b2b33', 8);
  gl.tube([[-r * 0.1, gy + 0.012, gz + 0.012], [0, gy + 0.024, gz + 0.02], [r * 0.1, gy + 0.012, gz + 0.012]], 0.01, '#2b2b33', 6);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(r * 0.26, 20), new THREE.MeshBasicMaterial({ color: '#dff0ff', transparent: true, opacity: 0.16, depthWrite: false })), lens2 = lens.clone(); lens.position.set(-gx, gy, gz); lens.rotation.y = -0.16; lens2.position.set(gx, gy, gz); lens2.rotation.y = 0.16;
  const lines = laugh(r, y, '#d8a688').mesh({ outline: false });
  const L = at(armMesh(shirt, skin, 0.3, (p, h) => p.cyl(0.07, 0.07, 0.05, '#6aa6e4', [0, h + 0.1, 0])), -0.205, 0.87, 0.02); L.rotation.set(-0.15, 0, -0.28);
  const R = at(armMesh(shirt, skin, 0.28, (p, h) => p.cyl(0.07, 0.07, 0.05, '#6aa6e4', [0, h + 0.1, 0]).ring(0.08, 0.016, '#c9962f', [0, h - 0.13, 0.02], [0, 0, 0]).cyl(0.013, 0.013, 0.1, '#5d3c20', [0, h - 0.03, 0.02], [0, 0, 0], 6)), 0.205, 0.87, 0.03); R.rotation.set(-1.0, 0, 0.22);
  return new Actor('tam', group(b.mesh(), hs.mesh({ outline: false }), st.mesh({ outline: false, shadow: false }), f.eyes, f.extra, lines, f.mouth, gl.mesh({ outline: false }), lens, lens2, L, R), { h: 1.55, parts: { eyes: f.eyes, mouth: f.mouth, arm: R, armZ: 0.22 } });
}
// Hauptrollen je Besetzung (cast.js)
export const lead = ID === 'elke' ? elke : dina, partner = ID === 'elke' ? thomas : tamatem;

export function rentier() {
  const fur = '#8d5a34', b = new Part(), y = 1.12;
  b.cyl(0.07, 0.06, 0.34, '#28324a', [-0.1, 0.2, 0]).cyl(0.07, 0.06, 0.34, '#28324a', [0.1, 0.2, 0]).cyl(0.08, 0.09, 0.1, '#1d1420', [-0.1, 0.05, 0.02]).cyl(0.08, 0.09, 0.1, '#1d1420', [0.1, 0.05, 0.02])
    .lathe([[0.001, 0.3], [0.24, 0.32], [0.29, 0.5], [0.24, 0.75], [0.13, 0.92], [0.001, 0.94]], '#2f4d7d').ring(0.275, 0.025, '#1d1420', [0, 0.5, 0]).box(0.1, 0.08, 0.05, '#e9b43c', [0, 0.5, 0.28])
    .ball(0.025, '#e9b43c', [0, 0.62, 0.275]).ball(0.025, '#e9b43c', [0, 0.74, 0.235]).ball(0.045, '#e9b43c', [0.13, 0.7, 0.215], [1, 1, 0.4])
    .cyl(0.1, 0.13, 0.16, fur, [0, 0.96, 0]).ball(0.24, fur, [0, y, 0], [0.92, 1.05, 0.95]).ball(0.155, '#c89a6b', [0, y - 0.1, 0.2], [1, 0.8, 1.05])
    .ball(0.09, fur, [-0.28, y + 0.05, -0.02], [1.35, 0.55, 0.5], [0, 0, 0.35]).ball(0.09, fur, [0.28, y + 0.05, -0.02], [1.35, 0.55, 0.5], [0, 0, -0.35])
    .cyl(0.215, 0.2, 0.1, '#22314f', [0, y + 0.23, 0]).cyl(0.29, 0.2, 0.09, '#2f4d7d', [0, y + 0.315, 0]).cyl(0.16, 0.17, 0.02, '#1d1420', [0, y + 0.2, 0.15], [0.25, 0, 0]).ball(0.045, '#e9b43c', [0, y + 0.29, 0.235], [1, 1.2, 0.4]);
  for (const s of [-1, 1]) b.tube([[s * 0.17, y + 0.24, -0.04], [s * 0.3, y + 0.42, -0.06], [s * 0.3, y + 0.62, -0.03], [s * 0.24, y + 0.74, 0]], 0.028, '#d9b98a').tube([[s * 0.3, y + 0.45, -0.05], [s * 0.42, y + 0.52, 0], [s * 0.45, y + 0.64, 0.02]], 0.023, '#d9b98a', 8);
  b.ball(0.05, '#c2273a', [0.45, y + 0.58, 0.03]).ball(0.05, '#e9b43c', [-0.31, y + 0.4, -0.02]);
  const f = face({ r: 0.24, y, brow: '#4d2c14', sx: 0.36, ey: 0.16, z: 0.9, tilt: -0.22 }); f.mouth.position.set(0, y - 0.18, 0.345);
  const nose = at(new Part().ball(0.065, '#ffffff', [0, 0, 0], [1.1, 0.9, 1]).mesh({ material: new THREE.MeshStandardMaterial({ color: '#2f6bff', emissive: '#1546ff', emissiveIntensity: 0.4, roughness: 0.3 }) }), 0, y - 0.05, 0.36);
  const L = at(armMesh('#2f4d7d', fur, 0.28), -0.25, 0.8, 0); L.rotation.set(-0.1, 0, -0.25);
  const R = at(armMesh('#2f4d7d', fur, 0.28), 0.25, 0.8, 0); R.rotation.set(-0.1, 0, 0.3);
  const gz = '#fbf7ee', bandages = [
    new Part().ring(0.235, 0.05, gz, [0, y + 0.13, 0], [1.75, 0.1, 0], [1, 1, 1.3]).mesh(),
    new Part().cyl(0.095, 0.095, 0.3, gz, [-0.1, 0.2, 0]).mesh(),
    new Part().box(0.17, 0.05, 0.02, gz, [0.1, y - 0.02, 0.31], [0, 0.35, 0.7], 0.01).box(0.17, 0.05, 0.02, gz, [0.1, y - 0.02, 0.32], [0, 0.35, -0.7], 0.01).mesh(),
    new Part().cyl(0.055, 0.055, 0.16, gz, [0.3, y + 0.6, -0.03]).mesh(),
    new Part().cyl(0.15, 0.17, 0.13, gz, [0, 0.94, 0]).mesh(),
    new Part().cyl(0.06, 0.06, 0.14, gz, [-0.44, y + 0.55, 0.01], [0, 0, 0.2]).cyl(0.105, 0.105, 0.24, gz, [0.1, 0.22, 0]).mesh(),
    new Part().tube([[0.12, 0.93, 0.1], [0.02, 0.8, 0.26], [-0.14, 0.62, 0.36]], 0.026, gz, 8).tube([[0.1, 0.93, -0.1], [-0.12, 0.86, -0.2], [-0.33, 0.66, -0.02]], 0.026, gz, 8).ball(0.17, gz, [-0.2, 0.56, 0.24], [1.15, 0.62, 0.85], [0, -0.6, 0]).mesh(), // Armschlinge
    new Part().lathe([[0.275, 0.33], [0.3, 0.36], [0.312, 0.5], [0.3, 0.57], [0.272, 0.58]], '#c98f52').box(0.17, 0.2, 0.02, '#fbf7ee', [0.05, 0.455, 0.312], [0.05, 0.16, 0.12], 0.01).lathe([[0.001, 0], [0.026, 0.004], [0.006, 0.012], [0.006, 0.05], [0.036, 0.07], [0.04, 0.12], [0.03, 0.12], [0.001, 0.075]], '#c2273a', [0.055, 0.395, 0.325], [0.05, 0.16, 0.12], 14, [1, 1, 0.25]).mesh(), // Paketband mit „Zerbrechlich“
    new Part().ball(0.13, gz, [-0.31, y + 0.05, -0.02], [1.15, 0.75, 0.72], [0, 0, 0.35]).ball(0.045, gz, [-0.45, y + 0.1, 0.0]).box(0.05, 0.42, 0.03, '#c89a6b', [-0.345, y + 0.46, 0.04], [0, 0, -0.06], 0.012).cyl(0.05, 0.05, 0.07, gz, [-0.33, y + 0.6, -0.01]).cyl(0.05, 0.05, 0.07, gz, [-0.3, y + 0.38, -0.03]).mesh(), // Ohr von der Klappe, Geweih am Kochlöffel geschient
  ];
  const a = new Actor('rentier', group(b.mesh(), f.eyes, f.extra, f.mouth, nose, L, R, ...bandages), { h: 1.95, parts: { eyes: f.eyes, mouth: f.mouth, arm: R, armZ: 0.3 } });
  const paw = new Part().ball(0.095, gz, [0, -0.36, 0], [1, 1.1, 1]).ring(0.075, 0.03, gz, [0, -0.28, 0]).ball(0.035, gz, [0.07, -0.44, 0.03]).mesh(); R.add(paw); bandages.push(paw); // vom Dach gefallen: verbundene Hand
  const cap = new Part().ring(0.25, 0.034, gz, [0, y + 0.31, 0], [PI / 2 + 0.16, 0, 0], [1, 1, 1.5]).box(0.15, 0.05, 0.02, gz, [-0.13, y + 0.36, 0.25], [-0.1, -0.45, 0.7], 0.01).box(0.15, 0.05, 0.02, gz, [-0.13, y + 0.36, 0.26], [-0.1, -0.45, -0.7], 0.01).mesh(); a.body.add(cap); bandages.push(cap); // die Mütze hat den Schlitten mitgezogen
  a.setInjuries = (n) => { bandages.forEach((m, i) => { m.visible = i < n; }); L.rotation.set(n > 6 ? -0.85 : -0.1, 0, n > 6 ? 0.5 : -0.25); }; a.setInjuries(0);
  a.idle = (s, st) => { nose.material.emissiveIntensity = Math.floor(st * 3) % 2 ? 2.4 : 0.15; };
  return a;
}

export function king() {
  const skin = '#8a5a3a', b = new Part(), y = 1.18, r = 0.24;
  b.lathe([[0.001, 0], [0.36, 0], [0.34, 0.12], [0.24, 0.6], [0.15, 0.95], [0.001, 0.97]], '#6d2a68').ring(0.345, 0.045, '#fbf7ee', [0, 0.05, 0]).sector([[0.367, 0.01], [0.347, 0.12], [0.247, 0.6], [0.157, 0.95]], '#e9b43c', 0.24)
    .ring(0.17, 0.055, '#fbf7ee', [0, 0.93, 0]).ball(r, skin, [0, y, 0]).ball(0.045, skin, [0, y - 0.02, r]).ball(0.19, '#d8d4d0', [0, y - 0.17, 0.09], [1, 1.1, 0.75])
    .cyl(0.23, 0.215, 0.11, '#e9b43c', [0, y + 0.2, 0]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; b.cone(0.06, 0.15, '#e9b43c', [Math.sin(a) * 0.2, y + 0.31, Math.cos(a) * 0.2], [0, 0, 0], 8).ball(0.028, '#c2273a', [Math.sin(a) * 0.2, y + 0.39, Math.cos(a) * 0.2]); }
  const f = face({ r, y, brow: '#d8d4d0', ey: 0.08, tilt: 0.25 }); f.mouth.position.set(0, y - 0.1, 0.235);
  const L = at(armMesh('#6d2a68', skin, 0.28), -0.18, 0.82, 0); L.rotation.set(-0.1, 0, -0.35);
  const R = at(armMesh('#6d2a68', skin, 0.26, (p, h) => p.box(0.15, 0.12, 0.12, '#e9b43c', [0, h, 0.1]).ball(0.03, '#2fa08c', [0, h + 0.07, 0.1])), 0.18, 0.82, 0.04); R.rotation.set(-1.0, 0, 0.2);
  return new Actor('king', group(b.mesh(), f.eyes, f.extra, f.mouth, L, R), { h: 1.65, parts: { eyes: f.eyes, mouth: f.mouth, arm: R, armZ: 0.2 } });
}

export function camel() {
  const c = '#d2a15f', b = new Part();
  b.ball(0.42, c, [0, 0.36, 0], [1.35, 0.78, 0.8]).ball(0.24, c, [-0.02, 0.72, 0], [1, 1.15, 0.85]).tube([[0.45, 0.4, 0], [0.75, 0.45, 0], [0.82, 0.8, 0], [0.86, 1.05, 0]], 0.1, c).ball(0.15, c, [0.95, 1.1, 0], [1.4, 0.9, 0.9]).ball(0.09, '#e2bd86', [1.12, 1.05, 0], [1, 0.8, 1])
    .cone(0.04, 0.12, c, [0.84, 1.24, 0.08]).cone(0.04, 0.12, c, [0.84, 1.24, -0.08]).cap(0.09, 0.4, c, [0.25, 0.1, 0.32], [0, 0, PI / 2]).cap(0.09, 0.4, c, [-0.35, 0.1, 0.32], [0, 0, PI / 2]).cap(0.09, 0.4, c, [0.25, 0.1, -0.32], [0, 0, PI / 2]).cap(0.09, 0.4, c, [-0.35, 0.1, -0.32], [0, 0, PI / 2])
    .ball(0.43, '#a5402b', [-0.05, 0.42, 0], [0.62, 0.77, 0.9]).box(0.16, 0.2, 0.02, '#ffffff', [0.28, 0.52, 0.34], [-0.4, 0.3, 0.1], 0.005).box(0.1, 0.02, 0.022, '#c2273a', [0.285, 0.56, 0.348], [-0.4, 0.3, 0.1], 0.004);
  const e = new Part(); for (const s of [-1, 1]) e.ball(0.035, '#1d1420', [1.03, 1.15, s * 0.115]).cap(0.012, 0.06, '#7a5230', [1.03, 1.2, s * 0.12], [0, 0, PI / 2]);
  return new Actor('camel', group(b.mesh(), e.mesh({ outline: false })), { h: 1.3, r: 0.45 });
}

export function snowman() {
  const w = '#f4f8ff', y = 1.2;
  const base = new Part().ball(0.44, w, [0, 0.36, 0], [1, 0.88, 1], [0, 0, 0], 24).mesh();
  const mid = at(new Part().ball(0.31, w, [0, 0, 0], [1, 0.92, 1]).ball(0.035, '#1d1420', [0, 0.08, 0.3]).ball(0.035, '#1d1420', [0, -0.07, 0.31])
    .tube([[-0.27, 0.05, 0], [-0.5, 0.14, 0.05], [-0.66, 0.32, 0.08]], 0.022, '#5d3c20', 8).tube([[-0.56, 0.2, 0.06], [-0.7, 0.22, 0.1]], 0.016, '#5d3c20', 4).tube([[0.27, 0.05, 0], [0.5, 0.1, 0.05], [0.66, 0.26, 0.08]], 0.022, '#5d3c20', 8).tube([[0.56, 0.17, 0.06], [0.72, 0.16, 0.1]], 0.016, '#5d3c20', 4).mesh(), 0, 0.86, 0);
  const head = new THREE.Group(); head.position.y = y;
  const hb = new Part().ball(0.24, w, [0, 0, 0]).ring(0.2, 0.05, '#c2273a', [0, -0.2, 0]).box(0.09, 0.26, 0.05, '#c2273a', [0.12, -0.32, 0.2], [-0.15, 0, 0.15]); for (let i = -2; i <= 2; i++) hb.ball(0.018, '#1d1420', [i * 0.045, -0.1 + Math.abs(i) * 0.014, 0.212], 1, [0, 0, 0], 8);
  const e = new Part(); for (const s of [-1, 1]) e.ball(0.036, '#1d1420', [s * 0.085, 0, 0]).ball(0.011, '#ffffff', [s * 0.085 + 0.01, 0.014, 0.03], 1, [0, 0, 0], 6);
  const eyes = at(e.mesh({ outline: false }), 0, 0.06, 0.215);
  const hat = at(new Part().cyl(0.27, 0.27, 0.03, '#2a2430', [0, 0, 0]).cyl(0.17, 0.18, 0.24, '#2a2430', [0, 0.13, 0]).cyl(0.184, 0.184, 0.05, '#c2273a', [0, 0.05, 0]).mesh(), 0.02, 0.2, 0); hat.rotation.z = -0.12;
  const nose = at(new Part().cone(0.042, 0.26, '#ee7a22', [0, 0, 0.12], [PI / 2, 0, 0], 10).mesh(), 0, -0.01, 0.21);
  head.add(hb.mesh(), eyes, hat, nose);
  const puddle = at(new Part().cyl(0.72, 0.74, 0.03, '#bcdcf2', [0, 0, 0], [0, 0, 0], 28).mesh({ outline: false }), 0, 0.016, 0); puddle.scale.set(0.01, 1, 0.01);
  // Zustand sichtbar machen: Reif mit Eiszapfen oder Schmelztropfen
  const f = new Part(), I = '#cdefff'; for (const [x, py, l] of [[-0.6, 1.06, 0.2], [-0.45, 0.94, 0.26], [-0.33, 0.88, 0.17], [0.35, 0.87, 0.18], [0.48, 0.93, 0.27], [0.61, 1.02, 0.2]]) f.cone(0.034, l, I, [x, py - l / 2, 0.05], [PI, 0, 0], 7);
  for (const [t, l] of [[-0.9, 0.12], [-0.45, 0.17], [0, 0.11], [0.5, 0.18], [0.95, 0.12]]) f.cone(0.028, l, I, [0.02 + Math.sin(t) * 0.24, 1.4 - l / 2, Math.cos(t) * 0.24], [PI, 0, 0], 7);
  const frost = f.mesh({ shadow: false }), drops = new THREE.Group(); for (let i = 0; i < 9; i++) drops.add(new Part().ball(0.034, '#6db7ec', [0, 0, 0], [0.8, 1.35, 0.8], [0, 0, 0], 9).mesh({ shadow: false })); frost.visible = drops.visible = false;
  const a = new Actor('snowman', group(base, mid, head, puddle, frost, drops), { h: 1.6, parts: { eyes } }); a.mood = 0;
  a.nose = nose; a.head = head; a.level = 0; a.cur = 0; a.noseMode = 'face';
  a.idle = (_, step) => {
    const up = a.cur < 3; frost.visible = a.mood < 0 && up; frost.scale.y = 1 - a.cur * 0.1; drops.visible = a.mood > 0 && up;
    if (drops.visible) drops.children.forEach((d, i) => { const k = (step * 0.9 + i * 0.37) % 1, t = i * 2.4 + 0.3, r = [0.24, 0.33, 0.44][i % 3], y0 = [1.25, 0.95, 0.5][i % 3]; d.position.set(Math.sin(t) * r * (0.9 + k * 0.25), Math.max(0.03, y0 - k * k * 1.2), Math.abs(Math.cos(t)) * r + 0.03); });
    a.cur += (a.level - a.cur) * 0.12; const m = a.cur, q = Math.max(0, 1 - m * (m > 3 ? 0.24 : 0.13));
    base.scale.set(1 + m * 0.07, q, 1 + m * 0.07); mid.scale.set(1 + m * 0.02, q, 1 + m * 0.02); mid.position.y = 0.86 * q; head.position.y = y * q * (m > 3.5 ? 0.75 : 1); mid.visible = m < 3.7; base.visible = m < 3.8;
    hat.position.y = 0.2 - m * 0.012; hat.rotation.z = -0.12 - m * 0.13; head.rotation.z = m * 0.05; puddle.scale.set(0.01 + m * 0.33, 1, 0.01 + m * 0.33);
  };
  return a;
}

function robe(p, y = 0) { return p.lathe([[0.001, 0], [0.31, 0], [0.33, 0.1], [0.3, 0.32], [0.2, 0.5], [0.001, 0.52]], '#c2273a', [0, y, 0]).ring(0.315, 0.05, '#fbf7ee', [0, y + 0.06, 0]).ring(0.27, 0.03, '#1d1420', [0, y + 0.33, 0]); }
export function santaTop() {
  const y = 0.62, b = robe(new Part()); const skin = '#efb795';
  b.ball(0.2, skin, [0, y, 0]).ball(0.045, '#e08a6e', [0, y - 0.01, 0.2]).ball(0.21, '#ffffff', [0, y - 0.15, 0.08], [1.05, 1.05, 0.8]).ball(0.06, '#ffffff', [-0.06, y - 0.06, 0.2], [1.3, 0.6, 0.6], [0, 0, 0.3]).ball(0.06, '#ffffff', [0.06, y - 0.06, 0.2], [1.3, 0.6, 0.6], [0, 0, -0.3])
    .ring(0.185, 0.045, '#fbf7ee', [0, y + 0.1, 0]).add(new THREE.ConeGeometry(0.18, 0.36, 16), '#c2273a', [0.05, y + 0.27, -0.02], [0, 0, -0.35]).ball(0.06, '#fbf7ee', [0.14, y + 0.43, -0.02]);
  const f = face({ r: 0.2, y, brow: '#ffffff', ey: 0.12, size: 0.9 }); f.mouth.position.set(0, y - 0.105, 0.245);
  const L = at(armMesh('#c2273a', '#fbf7ee', 0.24), -0.24, 0.42, 0.05), R = at(armMesh('#c2273a', '#fbf7ee', 0.24), 0.24, 0.42, 0.05); L.rotation.z = -1.4; R.rotation.z = 1.4;
  const a = new Actor('santa', group(b.mesh(), f.eyes, f.extra, f.mouth, L, R), { h: 1.1, parts: { eyes: f.eyes, mouth: f.mouth }, heavy: true });
  a.idle = (s) => { const k = Math.sin(s * 5) * (Math.sin(s * 0.8) > 0.2 ? 0.5 : 0); L.rotation.z = -1.5 + k; R.rotation.z = 1.5 + k; };
  return a;
}
// Der ganze Weihnachtsmann, zum ersten Mal im Kamin: a.pose('hold' | 'climb' | 'free' | 'sit', Phase)
export function santa() {
  const y = 1.13, red = '#c2273a', W = '#fbf7ee', skin = '#efb795', b = new Part();
  b.lathe([[0.001, 0.42], [0.255, 0.42], [0.262, 0.5], [0.225, 0.74], [0.13, 0.93], [0.001, 0.95]], red).ring(0.25, 0.042, W, [0, 0.44, 0]).ring(0.238, 0.024, '#1d1420', [0, 0.64, 0]).box(0.1, 0.085, 0.035, '#e9b43c', [0, 0.64, 0.248], [-0.12, 0, 0], 0.012).box(0.055, 0.22, 0.03, W, [0, 0.79, 0.205], [-0.36, 0, 0], 0.012)
    .ball(0.19, skin, [0, y, 0]).ball(0.043, '#e08a6e', [0, y - 0.01, 0.19]).ball(0.195, '#ffffff', [0, y - 0.15, 0.075], [1.02, 1.1, 0.78]).ball(0.057, '#ffffff', [-0.057, y - 0.06, 0.19], [1.3, 0.6, 0.6], [0, 0, 0.3]).ball(0.057, '#ffffff', [0.057, y - 0.06, 0.19], [1.3, 0.6, 0.6], [0, 0, -0.3])
    .ring(0.176, 0.042, W, [0, y + 0.095, 0]).add(new THREE.ConeGeometry(0.17, 0.27, 16), red, [0.035, y + 0.21, -0.02], [0, 0, -0.3]).ball(0.052, W, [0.095, y + 0.32, -0.02]);
  const f = face({ r: 0.19, y, brow: '#ffffff', ey: 0.12, size: 0.9 }); f.mouth.position.set(0, y - 0.1, 0.235);
  const leg = (x) => at(new Part().cap(0.085, 0.2, red, [0, -0.12, 0]).ring(0.088, 0.034, W, [0, -0.25, 0]).cyl(0.088, 0.082, 0.17, '#2a2430', [0, -0.33, 0]).ball(0.095, '#2a2430', [0, -0.42, 0.05], [0.9, 0.7, 1.45]).mesh(), x, 0.48, 0), l = leg(-0.105), r = leg(0.105);
  const L = at(armMesh(red, W, 0.22, (p, h) => p.ring(0.06, 0.026, W, [0, h + 0.09, 0])), -0.2, 0.84, 0.03), R = at(armMesh(red, W, 0.22, (p, h) => p.ring(0.06, 0.026, W, [0, h + 0.09, 0])), 0.2, 0.84, 0.03);
  const a = new Actor('santa', group(b.mesh(), f.eyes, f.extra, f.mouth, l, r, L, R), { h: 1.5, heavy: true, parts: { eyes: f.eyes, mouth: f.mouth } });
  a.pose = (n, k = 0) => { const s = Math.sin(k * PI);
    if (n === 'hold') { L.rotation.set(-0.35, 0, -2.75); R.rotation.set(-0.35, 0, 2.75); l.rotation.x = r.rotation.x = 0; }
    if (n === 'climb') { L.rotation.set(-0.5, 0, -2.6 + s * 0.7); R.rotation.set(-0.5, 0, 2.6 + s * 0.7); l.rotation.x = -Math.max(0, -s) * 0.9; r.rotation.x = -Math.max(0, s) * 0.9; }
    if (n === 'free') { L.rotation.set(-0.3, 0, -0.45 - k); R.rotation.set(-0.3, 0, 0.45 + k); l.rotation.x = r.rotation.x = 0; }
    if (n === 'sit') { L.rotation.set(-0.7, 0, -0.35); R.rotation.set(-0.3, 0, 2.3 + Math.sin(k) * 0.25); l.rotation.x = -0.95; r.rotation.x = -0.8; } };
  a.pose('hold'); return a;
}
export function santaLegs() { // hängt kopfüber aus dem Kamin: nur Beine
  const leg = (x) => { const g = at(new Part().cap(0.1, 0.3, '#c2273a', [0, -0.18, 0]).ring(0.1, 0.04, '#fbf7ee', [0, -0.38, 0]).cyl(0.1, 0.095, 0.2, '#2a2430', [0, -0.5, 0]).ball(0.11, '#2a2430', [0, -0.6, 0.07], [0.9, 0.7, 1.5]).mesh(), x, 0, 0); return g; };
  const l = leg(-0.13), r = leg(0.13), a = new Actor('santa', group(l, r), { h: 0.1, heavy: true }); a.still = false;
  a.idle = (s) => { if (a.still) { l.rotation.x = r.rotation.x = 0; return; } const on = Math.sin(s * 0.9) > 0 || a.talking; l.rotation.x = on ? Math.sin(s * 8) * 0.6 : 0.1; r.rotation.x = on ? -Math.sin(s * 8) * 0.6 : -0.1; };
  return a;
}

export function elf(mop = true) {
  const b = new Part(), y = 0.5; b.lathe([[0.001, 0], [0.17, 0], [0.18, 0.1], [0.1, 0.36], [0.001, 0.38]], '#3f8f4f').ball(0.15, '#f0bf9b', [0, y, 0]).ball(0.045, '#e58f78', [0, y - 0.01, 0.15]).ball(0.13, '#ffffff', [0, y - 0.13, 0.07], [1, 1.2, 0.7]).cone(0.165, 0.42, '#c2273a', [0, y + 0.27, -0.01], [-0.12, 0, 0.1]);
  if (mop) b.cyl(0.016, 0.016, 0.85, '#c89a6b', [0.27, 0.45, 0.1], [0.15, 0, -0.15], 6).ball(0.12, '#dfe6ee', [0.33, 0.05, 0.16], [1.2, 0.5, 1]);
  const e = new Part(); for (const s of [-1, 1]) e.ball(0.022, '#1d1420', [s * 0.055, y + 0.035, 0.143]);
  const arms = new Part().cap(0.04, 0.17, '#3f8f4f', mop ? [0.16, 0.3, 0.09] : [0.2, 0.36, 0], mop ? [-0.6, 0, 1.0] : [0, 0, PI / 2 + 0.35]).cap(0.04, 0.17, '#3f8f4f', mop ? [-0.1, 0.27, 0.13] : [-0.2, 0.36, 0], mop ? [-0.6, 0, 1.2] : [0, 0, PI / 2 - 0.35]);
  const a = new Actor('elf', group(b.mesh(), e.mesh({ outline: false }), arms.mesh()), { h: 1.0, r: 0.2 });
  if (mop) a.idle = (s) => { a.body.rotation.y = Math.sin(s * 3) * 0.35; };
  return a;
}

// Schichtleiter der Geschenkefabrik: Wichtel mit Schutzhelm, Weste und Klemmbrett
export function foreman() {
  const b = new Part(), y = 0.62, G = '#3f8f4f', skin = '#f0bf9b';
  for (const s of [-1, 1]) b.box(0.12, 0.09, 0.2, '#5a3018', [s * 0.085, 0.045, 0.03]).ball(0.035, '#e9b43c', [s * 0.085, 0.085, 0.14]);
  b.cyl(0.13, 0.15, 0.12, '#2a2430', [0, 0.13, 0]).lathe([[0.001, 0.14], [0.2, 0.14], [0.215, 0.22], [0.14, 0.45], [0.001, 0.47]], G)
    .sector([[0.222, 0.17], [0.226, 0.22], [0.15, 0.45]], '#ee8a22', 0.85, 0.98).sector([[0.222, 0.17], [0.226, 0.22], [0.15, 0.45]], '#ee8a22', 0.85, -0.98).ring(0.212, 0.018, '#fbf7ee', [0, 0.27, 0])
    .ball(0.175, skin, [0, y, 0]).ball(0.05, '#e58f78', [0, y - 0.015, 0.175]).ball(0.075, skin, [-0.19, y, -0.01], [1.3, 0.55, 0.45], [0, 0, 0.3]).ball(0.075, skin, [0.19, y, -0.01], [1.3, 0.55, 0.45], [0, 0, -0.3])
    .ball(0.075, '#ffffff', [-0.055, y - 0.075, 0.145], [1.35, 0.6, 0.7], [0, 0, 0.35]).ball(0.075, '#ffffff', [0.055, y - 0.075, 0.145], [1.35, 0.6, 0.7], [0, 0, -0.35]) // Schnauzbart
    .lathe([[0.2, 0], [0.205, 0.03], [0.185, 0.12], [0.11, 0.19], [0.001, 0.205]], '#ffd24a', [0, y + 0.07, 0]).cyl(0.23, 0.235, 0.022, '#ffd24a', [0, y + 0.075, 0.03]).box(0.05, 0.05, 0.3, '#e0ac3a', [0, y + 0.26, 0], [0, 0, 0], 0.02).cone(0.07, 0.16, '#c2273a', [0, y + 0.34, -0.02], [-0.2, 0, 0.2], 12).ball(0.035, '#fbf7ee', [-0.02, y + 0.43, -0.04]);
  const f = face({ r: 0.175, y, brow: '#ffffff', ey: 0.16, size: 0.95, tilt: -0.2 }); f.mouth.position.set(0, y - 0.115, 0.17);
  const L = at(armMesh(G, '#fbf7ee', 0.17, (p, h) => p.box(0.2, 0.25, 0.025, '#7a5230', [0.05, h + 0.03, 0.08], [-0.45, 0, 0.1], 0.01).box(0.16, 0.19, 0.03, '#fffdf8', [0.05, h + 0.02, 0.085], [-0.45, 0, 0.1], 0.005).box(0.07, 0.03, 0.04, '#9fb4c4', [0.045, h + 0.13, 0.04], [-0.45, 0, 0.1], 0.008)), -0.18, 0.42, 0.03); L.rotation.set(-0.9, 0, 0.1);
  const R = at(armMesh(G, '#fbf7ee', 0.17, (p, h) => p.cyl(0.012, 0.012, 0.15, '#c2273a', [0, h, 0.06], [0.7, 0, 0], 6)), 0.18, 0.42, 0.03); R.rotation.set(-0.6, 0, 0.25);
  return new Actor('foreman', group(b.mesh(), f.eyes, f.extra, f.mouth, L, R), { h: 1.05, r: 0.24, parts: { eyes: f.eyes, mouth: f.mouth, arm: R, armZ: 0.25 } });
}

// Gudrun als Paket: Karton auf Gänsefüßen, zwei Gucklöcher, Schnabel und ein Lampenschirm. Der Stern steckt mit drin.
export function gooseParcel() {
  const o = '#ee8a22', K = '#cb9a5c', b = new Part(), top = 0.66;
  for (const s of [-1, 1]) { b.cyl(0.03, 0.03, 0.12, o, [s * 0.12, 0.09, 0.02], [0, 0, 0], 8); for (const a of [-0.5, 0, 0.5]) b.cap(0.026, 0.13, o, [s * 0.12 + Math.sin(a) * 0.08, 0.028, 0.08 + Math.cos(a) * 0.035], [PI / 2, 0, -a]); }
  b.box(0.52, 0.52, 0.5, K, [0, 0.4, 0], [0, 0, 0], 0.02).box(0.535, 0.03, 0.09, '#e6cf9c', [0, top, 0], [0, 0, 0], 0.008).box(0.09, 0.525, 0.512, '#c2273a', [-0.15, 0.4, 0], [0, 0, 0], 0.006).box(0.532, 0.07, 0.512, '#c2273a', [0, 0.23, 0], [0, 0, 0], 0.006)
    .cone(0.055, 0.17, o, [0.04, 0.435, 0.32], [PI / 2, 0, 0], 12, [1, 1, 0.7]);
  for (const [x, y, r] of [[0.27, 0.42, -1.2], [0.28, 0.34, -1.5]]) b.cap(0.035, 0.12, '#fbfaf4', [x, y, -0.12], [0, 0.3, r], [1, 1, 0.5]); // Federn schauen heraus
  const holes = new Part(), e = new Part(); for (const s of [-1, 1]) { holes.cyl(0.062, 0.062, 0.012, '#3a2310', [0.04 + s * 0.095, 0.545, 0.25], [PI / 2, 0, 0], 18); e.ball(0.05, '#fbfaf4', [s * 0.095, 0, 0], [1, 1, 0.35], [0, 0, 0], 12).ball(0.028, '#1d1420', [s * 0.09, -0.004, 0.012], [1, 1, 0.4], [0, 0, 0], 10); }
  const eyes = at(e.mesh({ outline: false }), 0.04, 0.545, 0.258), shade = at(new Part().lathe([[0.1, 0.19], [0.21, 0], [0.225, 0], [0.115, 0.205], [0.1, 0.19]], '#e8c46a').ring(0.217, 0.014, '#c2273a', [0, 0, 0]).ring(0.108, 0.012, '#c2273a', [0, 0.2, 0]).cyl(0.02, 0.02, 0.06, '#7a5230', [0, 0, 0], [0, 0, 0], 6).mesh(), 0.02, top + 0.02, 0); shade.rotation.z = -0.09;
  // Licht durch Ritzen, Gucklöcher und Packpapier, nur im Dunkeln zu sehen
  const g = new Part().box(0.545, 0.012, 0.02, '#ffe27a', [0, top + 0.004, 0.051], [0, 0, 0], 0.003).box(0.545, 0.012, 0.02, '#ffe27a', [0, top + 0.004, -0.051], [0, 0, 0], 0.003); for (const x of [-0.262, 0.262]) g.box(0.012, 0.5, 0.012, '#ffd24a', [x, 0.4, 0.252], [0, 0, 0], 0.003); g.box(0.52, 0.012, 0.012, '#ffd24a', [0, 0.142, 0.252], [0, 0, 0], 0.003).box(0.52, 0.012, 0.012, '#ffd24a', [0, 0.655, 0.252], [0, 0, 0], 0.003);
  const star = new THREE.Shape(Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, q = i % 2 ? 0.075 : 0.175; return new THREE.Vector2(Math.sin(a) * q, Math.cos(a) * q); })), sm = new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.95, depthWrite: false }), sh = at(new THREE.Mesh(new THREE.ShapeGeometry(star), sm), 0.06, 0.37, 0.2665);
  const glows = group(g.mesh({ material: glow, outline: false, shadow: false }), sh), light = at(new THREE.PointLight(0xffd27a, 0, 6, 1.5), 0, 0.5, 0.55); glows.visible = false;
  // Folgen falscher Stempel
  const w = {}, wear = (n, p) => { w[n] = p.mesh(); w[n].visible = false; return w[n]; }, dots = new Part().tube([[-0.13, 0.86, 0], [-0.17, 1.0, 0], [-0.15, 1.16, 0.02]], 0.05, '#fbf7ee', 6).tube([[0.13, 0.86, 0], [0.19, 0.98, 0], [0.24, 1.1, 0.04]], 0.05, '#fbf7ee', 6).ball(0.05, '#fbf7ee', [-0.15, 1.16, 0.02]).ball(0.05, '#fbf7ee', [0.24, 1.1, 0.04]);
  [['#5fb7c9', -0.05, 0.3], ['#ff8f9c', 0.19, 0.34], ['#ffd24a', -0.2, 0.52], ['#3f8f4f', 0.2, 0.18], ['#5fb7c9', -0.21, 0.35], ['#ff8f9c', -0.03, 0.18]].forEach(([c, x, y]) => dots.ball(0.034, c, [x, y, 0.255], [1, 1, 0.3], [0, 0, 0], 10));
  const ice = new Part().ball(0.24, '#f4f8ff', [0, top + 0.21, 0], [1, 0.36, 1]).box(0.55, 0.08, 0.53, '#f4f8ff', [0, top + 0.03, 0], [0, 0, 0], 0.04); for (let i = 0; i < 6; i++) ice.cone(0.026, 0.1 + (i * 5 % 3) * 0.04, '#cdefff', [-0.22 + i * 0.088, top - 0.06 - (i * 5 % 3) * 0.02, 0.265], [PI, 0, 0], 7);
  const leaf = new Part(); for (let i = 0; i < 8; i++) { const t = i * 2.4; leaf.ball(0.15, i % 2 ? '#2f7a45' : '#3f9455', [Math.sin(t) * 0.2, top + 0.24 + i * 0.022, Math.cos(t) * 0.18], [0.5, 0.12, 1.1], [-0.6, t, 0], 10); }
  const law = new Part(); for (let i = 0; i < 9; i++) { const t = i / 9 * PI * 2; law.ball(0.05, '#3f8f4f', [0.02 + Math.sin(t) * 0.16, top + 0.17, Math.cos(t) * 0.16], [0.55, 0.5, 1.1], [0.3, t + 1.2, 0], 8); } law.box(0.4, 0.09, 0.02, '#2f4d7d', [0.04, 0.545, 0.253], [0, 0, 0], 0.01); for (const s of [-1, 1]) law.ball(0.03, '#fbfaf4', [0.04 + s * 0.095, 0.545, 0.262], [1, 1, 0.4]).ball(0.016, '#1d1420', [0.04 + s * 0.09, 0.543, 0.272], [1, 1, 0.4]);
  const noon = new Part(); for (const s of [-1, 1]) noon.ball(0.075, '#1d1420', [0.04 + s * 0.095, 0.545, 0.268], [1.1, 0.8, 0.25]); noon.cap(0.012, 0.05, '#1d1420', [0.04, 0.56, 0.275], [0, 0, PI / 2]);
  const a = new Actor('gudrun', group(b.mesh(), holes.mesh({ outline: false }), eyes, shade, glows, light, wear('w_north', ice), wear('w_easter', dots), wear('w_plant', leaf), wear('w_law', law), wear('w_noon', noon)), { h: 0.92, r: 0.3, heavy: true, parts: { eyes } });
  a.wear = (n) => { for (const k in w) w[k].visible = k === n; a.turn = n === 'w_back' ? 0 : 9; }; a.turn = 9; a.shine = (k) => { glows.visible = k > 0.25; sm.opacity = k; light.intensity = k * k * 5; };
  return a;
}

export function goose(costume) {
  const w = '#fbfaf4', o = '#ee8a22', b = new Part();
  b.ball(0.33, w, [0, 0.48, -0.05], [0.92, 0.95, 1.2]).cone(0.17, 0.3, w, [0, 0.62, -0.46], [-1.1, 0, 0], 12).tube([[0, 0.65, 0.18], [0, 0.9, 0.3], [0, 1.12, 0.2], [0, 1.3, 0.2]], 0.09, w, 16).ball(0.145, w, [0, 1.36, 0.22], [0.9, 0.95, 1.1])
    .cone(0.075, 0.24, o, [0, 1.33, 0.47], [PI / 2, 0, 0], 12, [1, 1, 0.7]).ball(0.24, '#efede2', [-0.27, 0.52, -0.08], [0.35, 0.75, 1.2]).ball(0.24, '#efede2', [0.27, 0.52, -0.08], [0.35, 0.75, 1.2])
    .cyl(0.03, 0.03, 0.2, o, [-0.12, 0.12, 0], [0, 0, 0], 8).cyl(0.03, 0.03, 0.2, o, [0.12, 0.12, 0], [0, 0, 0], 8);
  for (const s of [-1, 1]) for (const a of [-0.5, 0, 0.5]) b.cap(0.028, 0.15, o, [s * 0.12 + Math.sin(a) * 0.09, 0.03, 0.08 + Math.cos(a) * 0.04], [PI / 2, 0, -a]);
  const e = new Part(); for (const s of [-1, 1]) e.ball(0.032, '#1d1420', [s * 0.112, 1.41, 0.3]).ball(0.01, '#ffffff', [s * 0.13, 1.42, 0.315], 1, [0, 0, 0], 6);
  const kids = [b.mesh(), e.mesh({ outline: false })], a = {}; const c = new Part(); let light = null;
  if (costume === 'coat' || costume === 'end') {
    c.lathe([[0.4, 0.2], [0.42, 0.24], [0.35, 0.6], [0.2, 0.86], [0.13, 0.92]], '#8a7350', [0, 0, 0], [0, 0, 0], 24, [1, 1, 1.12]).ring(0.385, 0.035, '#5a4a31', [0, 0.44, 0], [PI / 2, 0, 0], [1, 1.12, 1]).box(0.09, 0.09, 0.04, '#e9b43c', [0, 0.44, 0.44])
      .cyl(0.27, 0.27, 0.025, '#5a4a31', [0, 1.47, 0.18], [0.1, 0, 0]).cyl(0.13, 0.155, 0.16, '#5a4a31', [0, 1.55, 0.17], [0.1, 0, 0]).cyl(0.158, 0.16, 0.045, '#1d1420', [0, 1.5, 0.175], [0.1, 0, 0]);
    c.cap(0.03, 0.09, '#2a1a17', [-0.07, 1.29, 0.42], [0, 0, 1.9]).cap(0.03, 0.09, '#2a1a17', [0.07, 1.29, 0.42], [0, 0, -1.9]);
  }
  if (costume === 'plant') {
    c.cyl(0.42, 0.32, 0.42, '#b9603a', [0, 0.21, 0]).ring(0.42, 0.04, '#b9603a', [0, 0.41, 0]).cyl(0.39, 0.39, 0.02, '#4a3020', [0, 0.41, 0]);
    for (let i = 0; i < 11; i++) { const t = i * 2.4, y = 0.62 + i * 0.075, k = 0.3; c.ball(0.2, i % 2 ? '#2f7a45' : '#3f9455', [Math.sin(t) * k, y, Math.cos(t) * k - 0.06], [0.55, 0.12, 1.15], [-0.45, t, 0], 12); }
    c.ball(0.17, '#3f9455', [-0.12, 1.55, 0.1], [0.5, 0.12, 1.1], [-0.9, -0.8, 0], 12).ball(0.17, '#2f7a45', [0.12, 1.56, 0.1], [0.5, 0.12, 1.1], [-0.9, 0.8, 0], 12);
  }
  if (costume === 'lamp') {
    c.cyl(0.36, 0.4, 0.06, '#7a5230', [0, 0.02, 0]).tube([[0.33, 1.32, 0.3], [0.34, 1.15, 0.32], [0.33, 1.0, 0.3]], 0.008, '#e9b43c', 4).ball(0.03, '#e9b43c', [0.33, 0.98, 0.3]);
    kids.push(at(new Part().lathe([[0.19, 0.33], [0.4, 0.0], [0.42, 0.0], [0.21, 0.35], [0.19, 0.33]], '#e8c46a').ring(0.41, 0.022, '#c2273a', [0, 0, 0]).ring(0.2, 0.02, '#c2273a', [0, 0.35, 0]).mesh(), 0, 1.4, 0.18));
  }
  if (costume === 'justice') { // Justitia: Laken, Lorbeer, Augenbinde mit zwei Löchern
    c.lathe([[0.4, 0.14], [0.43, 0.2], [0.36, 0.6], [0.21, 0.86], [0.12, 0.95], [0.001, 0.97]], '#e6e2d4', [0, 0, 0], [0, 0, 0], 24, [1, 1, 1.12]).ring(0.36, 0.028, '#e9b43c', [0, 0.56, 0], [PI / 2, 0, 0], [1, 1.12, 1]).tube([[0.2, 0.86, 0.16], [0.02, 0.76, 0.33], [-0.26, 0.56, 0.32]], 0.05, '#d3cdb9', 10);
    for (let i = 0; i < 9; i++) { const t = (i / 9) * PI * 2; c.ball(0.05, '#3f8f4f', [Math.sin(t) * 0.13, 1.5, 0.2 + Math.cos(t) * 0.13], [0.55, 0.5, 1.1], [0.3, t + 1.2, 0], 8); }
    kids.push(at(new Part().cyl(0.148, 0.146, 0.085, '#2f4d7d', [0, 0, 0], [0, 0, 0], 24, [1, 1, 1.12]).tube([[0, 0, -0.15], [0.05, -0.06, -0.24], [0.03, -0.16, -0.28]], 0.022, '#2f4d7d', 6).tube([[0, 0, -0.15], [-0.05, -0.04, -0.24], [-0.07, -0.13, -0.27]], 0.022, '#2f4d7d', 6).mesh(), 0, 1.41, 0.215));
    const holes = new Part(); for (const s of [-1, 1]) holes.ball(0.045, '#fbfaf4', [s * 0.1, 1.41, 0.335], [1, 1, 0.5], [0, s * 0.65, 0], 12).ball(0.026, '#1d1420', [s * 0.108, 1.41, 0.352], [1, 1, 0.6], [0, s * 0.65, 0], 10); kids.push(holes.mesh({ outline: false }));
  }
  let wings = null, extra = null;
  if (costume === 'free') { // unverkleidet: Flügel für den Weg zur Baumspitze, dazu Urlaubs- und Dienstausstattung fürs Fest
    wings = [-1, 1].map((s) => { const g = at(new Part().ball(0.3, w, [s * 0.3, 0, -0.04], [1.15, 0.16, 0.72]).ball(0.17, '#efede2', [s * 0.58, 0, -0.14], [1.1, 0.14, 0.8]).mesh(), s * 0.24, 0.66, -0.06); g.visible = false; return g; }); kids.push(...wings);
    const sun = new Part(), cap = new Part(); for (const s of [-1, 1]) sun.ball(0.062, '#1d1420', [s * 0.075, 1.415, 0.345], [1.05, 0.85, 0.35], [0, s * 0.45, 0]).cap(0.011, 0.14, '#1d1420', [s * 0.14, 1.43, 0.26], [PI / 2, 0, 0]); sun.cap(0.011, 0.04, '#1d1420', [0, 1.43, 0.37], [0, 0, PI / 2])
      .cyl(0.3, 0.31, 0.022, '#e8c46a', [0, 1.49, 0.18], [0.08, 0, 0]).cyl(0.13, 0.155, 0.13, '#e8c46a', [0, 1.555, 0.175], [0.08, 0, 0]).cyl(0.158, 0.16, 0.045, '#5fb7c9', [0, 1.52, 0.18], [0.08, 0, 0]);
    cap.cyl(0.15, 0.14, 0.08, '#22314f', [0, 1.5, 0.19]).cyl(0.2, 0.145, 0.07, '#2f4d7d', [0, 1.565, 0.19]).cyl(0.115, 0.12, 0.016, '#1d1420', [0, 1.475, 0.3], [0.22, 0, 0]).ball(0.036, '#ffe27a', [0, 1.545, 0.35], [1, 1.2, 0.4]);
    extra = { south: sun.mesh(), duty: cap.mesh() }; for (const k in extra) { extra[k].visible = false; kids.push(extra[k]); }
  }
  if (c.list.length) kids.push(c.mesh());
  if (costume === 'end' || costume === 'justice') { light = at(new Part().ball(0.2, '#ffe27a', [0, 0, 0]).mesh({ material: glow, outline: false, shadow: false }), 0, 0.55, 0.32); light.visible = false; kids.push(light); }
  const act = new Actor('gudrun', group(...kids), { h: 1.5, r: 0.34, parts: a }); act.light = light;
  act.flap = (k) => { wings.forEach((g, i) => { g.visible = k !== null; g.rotation.z = (i ? 1 : -1) * (0.25 + Math.sin(k || 0) * 0.85); }); }; act.dress = (k) => { for (const n in extra) extra[n].visible = n === k; };
  return act;
}

export function aunt() {
  const b = new Part(), y = 1.38, sk = '#f1c9a6';
  b.cyl(0.13, 0.15, 0.4, '#2a2430', [-0.15, 0.24, 0]).cyl(0.13, 0.15, 0.4, '#2a2430', [0.15, 0.24, 0]).box(0.8, 0.1, 0.6, '#5d3c20', [0, 0.05, 0])
    .lathe([[0.001, 0.4], [0.42, 0.4], [0.4, 0.5], [0.31, 0.85], [0.33, 1.08], [0.001, 1.12]], '#1f6b63').ring(0.41, 0.04, '#e9b43c', [0, 0.45, 0]).ring(0.315, 0.03, '#e9b43c', [0, 0.84, 0])
    .cyl(0.31, 0.29, 0.5, sk, [0, y + 0.02, 0], [0, 0, 0], 24).ball(0.055, sk, [0, y + 0.03, 0.32], [1, 1.3, 1]);
  for (let i = -2; i <= 2; i++) b.box(0.075, 0.07, 0.05, '#ffffff', [i * 0.08, y - 0.085, 0.285], [0, 0, 0], 0.01);
  const rn = rng(9); for (let i = 0; i < 40; i++) { const t = i * 2.399, py = 1 - i / 40 * 1.15, ra = Math.sqrt(Math.max(0, 1 - py * py)), z = Math.cos(t) * ra; if (z > 0.3 && py < 0.5) continue; b.ball(0.1, rn() > 0.5 ? '#eceaf0' : '#d9d6e0', [Math.sin(t) * ra * 0.33, y + 0.16 + py * 0.24, z * 0.33 - 0.02], 1, [0, 0, 0], 9); }
  b.ball(0.17, '#eceaf0', [0, y + 0.5, -0.04]).cyl(0.012, 0.012, 0.42, '#c2273a', [0, y + 0.5, -0.04], [0, 0, 1.2], 6);
  for (let i = 0; i < 13; i++) { const t = -1.3 + i * 0.217; b.ball(0.035, '#fdf8ff', [Math.sin(t) * 0.35, 1.03 - Math.cos(t) * 0.09, Math.cos(t) * 0.35], 1, [0, 0, 0], 8); }
  b.ring(0.095, 0.014, '#e9b43c', [-0.12, y + 0.1, 0.32], [0, 0, 0]).ring(0.095, 0.014, '#e9b43c', [0.12, y + 0.1, 0.32], [0, 0, 0]);
  const f = face({ r: 0.31, y: y + 0.06, brow: '#b9b4c4', blush: '#e58f78', sx: 0.38, ey: 0.12, z: 0.93, tilt: -0.2 });
  const jaw = new Part().box(0.36, 0.2, 0.16, sk, [0, 0, 0], [0, 0, 0], 0.04).box(0.3, 0.05, 0.05, '#c2273a', [0, 0.06, 0.075], [0, 0, 0], 0.015); for (let i = -1; i <= 1; i++) jaw.box(0.075, 0.05, 0.04, '#ffffff', [i * 0.08, 0.09, 0.05], [0, 0, 0], 0.01);
  const j = at(jaw.mesh(), 0, y - 0.2, 0.24);
  const L = at(armMesh('#1f6b63', '#fbf7ee', 0.34), -0.4, 1.02, 0); L.rotation.set(-0.35, 0, -0.35);
  const R = at(armMesh('#1f6b63', '#fbf7ee', 0.34, (p, h) => p.ball(0.07, '#8d5a34', [0, h - 0.05, 0.06])), 0.4, 1.02, 0); R.rotation.set(-0.7, 0, 0.35);
  const act = new Actor('aunt', group(b.mesh(), f.eyes, f.extra, j, L, R), { h: 2.05, r: 0.36, heavy: true, parts: { eyes: f.eyes, jaw: j, jawY: y - 0.2, arm: R, armZ: 0.35 } }); act.jump = 0.4; return act;
}

export function bucket() {
  const g = new Part().lathe([[0.001, 0.02], [0.17, 0.02], [0.24, 0.4], [0.215, 0.4], [0.15, 0.05]], '#9fb4c4').ring(0.24, 0.02, '#7c92a4', [0, 0.4, 0]).cyl(0.2, 0.2, 0.02, '#bcdcf2', [0, 0.32, 0]).mesh();
  const h = at(new Part().ring(0.24, 0.016, '#5a6b7a', [0, 0, 0], [0, 0, 0], 1, PI).cap(0.03, 0.08, '#c89a6b', [0, 0.24, 0], [0, 0, PI / 2]).mesh(), 0, 0.4, 0); h.rotation.x = 1.45;
  const a = new Actor('bucket', group(g, h), { h: 0.5, r: 0.24 }); a.handle = h; a.up = false; a.idle = () => { h.rotation.x += ((a.up ? 0 : 1.45) - h.rotation.x) * 0.25; }; return a;
}

// Waage der Justitia: bleibt stehen, wenn die Gerechtigkeit geht
export function scales() {
  const g = '#e9b43c', p = new Part().cyl(0.1, 0.12, 0.03, g, [0, 0.015, 0]).cyl(0.016, 0.016, 0.62, g, [0, 0.33, 0], [0, 0, 0], 8).cap(0.014, 0.42, g, [0, 0.62, 0], [0, 0, PI / 2 + 0.16]).ball(0.032, g, [0, 0.65, 0]);
  for (const [x, y] of [[-0.21, 0.585], [0.21, 0.655]]) p.cyl(0.004, 0.004, 0.22, '#7a5230', [x - 0.04, y - 0.11, 0], [0, 0, -0.35], 4).cyl(0.004, 0.004, 0.22, '#7a5230', [x + 0.04, y - 0.11, 0], [0, 0, 0.35], 4).lathe([[0.001, 0], [0.07, 0.008], [0.1, 0.035], [0.001, 0.03]], g, [x, y - 0.25, 0]);
  return p.mesh();
}

// Der Anwalt: dicker Lebkuchen mit Zuckergussperücke, Robe und abnehmbarem Schwurarm
export const COOKIE = '#c9853f';
export const cookieArm = () => new Part().cap(0.08, 0.27, COOKIE, [0, -0.15, 0], [0, 0, 0], [1, 1, 0.8]).ball(0.092, COOKIE, [0, -0.36, 0], [1, 1, 0.8]).ring(0.083, 0.017, '#fbf7ee', [0, -0.27, 0], [PI / 2, 0, 0], [1, 0.82, 1]).ball(0.018, '#c2273a', [0, -0.36, 0.068], 1, [0, 0, 0], 8).mesh();
export function lawyer() {
  const c = COOKIE, W = '#fbf7ee', b = new Part(), y = 1.2, r = 0.3, edge = (rx, ry, cy, z, n = 26, skip = () => false) => { for (let i = 0; i < n; i++) { const t = i / n * PI * 2; if (!skip(t)) b.ball(0.02, W, [Math.sin(t) * rx, cy + Math.cos(t) * ry, z], [1, 1, 0.7], [0, 0, 0], 8); } };
  // flacher, dicker Keks: Scheiben mit runder Kante und Zuckergussrand
  const disc = (rad, d, cy, sx, sy) => b.lathe([[0.001, -d], [rad * 0.86, -d], [rad * 0.96, -d * 0.7], [rad, 0], [rad * 0.96, d * 0.7], [rad * 0.86, d], [0.001, d]], c, [0, cy, 0], [PI / 2, 0, 0], 32, [sx, 1, sy]);
  for (const s of [-1, 1]) b.cap(0.115, 0.22, c, [s * 0.14, 0.22, 0], [0, 0, 0], [1, 1, 0.8]).tube([[s * 0.14 - 0.1, 0.17, 0.06], [s * 0.14 - 0.03, 0.2, 0.1], [s * 0.14 + 0.03, 0.15, 0.1], [s * 0.14 + 0.1, 0.18, 0.06]], 0.016, W, 8);
  disc(0.31, 0.11, 0.66, 0.96, 1.12); b.cyl(0.11, 0.14, 0.12, c, [0, 0.97, 0]); disc(r, 0.12, y, 1.08, 1); edge(r * 0.95, r * 0.87, y, 0.112, 30, (t) => Math.cos(t) > 0.2);
  b.add(new THREE.LatheGeometry([[0.3, 0.3], [0.345, 0.32], [0.345, 0.62], [0.3, 0.84], [0.16, 0.98], [0.12, 0.96]].map(([x, h]) => new THREE.Vector2(x, h)), 22, 0.72, PI * 2 - 1.44), '#2a2430', [0, 0, 0], [0, 0, 0], [1, 1, 0.7]) // Robe
    .box(0.075, 0.19, 0.03, '#ffffff', [-0.045, 0.87, 0.15], [-0.08, 0, -0.14], 0.012).box(0.075, 0.19, 0.03, '#ffffff', [0.045, 0.87, 0.15], [-0.08, 0, 0.14], 0.012).ball(0.036, '#c2273a', [0, 0.7, 0.12], [1, 1, 0.6]).ball(0.036, '#3f8f4f', [0, 0.57, 0.12], [1, 1, 0.6]);
  // Perücke aus Zuckerguss: Wellen über den Kopf, Rollen an den Seiten
  const h = new Part(); h.ball(r * 1.02, '#efe9dc', [0, y + 0.05, -0.08], [1.1, 1, 0.62]);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const t = (i / 8 - 0.5) * PI * 0.98; h.ball(0.07, (i + j) % 2 ? '#ffffff' : '#f1ebdd', [Math.sin(t) * r * 1.16, y + 0.02 + Math.cos(t) * r * 1.04, 0.1 - j * 0.1], [1.05, 0.85, 1], [0, 0, -t], 10); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) h.cyl(0.055, 0.055, 0.17, i % 2 ? '#ffffff' : '#f1ebdd', [s * (r * 1.17), y - 0.05 - i * 0.1, 0.01], [PI / 2, 0, 0], 14).ring(0.028, 0.009, '#b9b4c4', [s * (r * 1.17), y - 0.05 - i * 0.1, 0.098], [0, 0, 0]);
  // Gesicht aus Zuckerguss
  const e = new Part(); for (const s of [-1, 1]) e.ball(0.056, '#ffffff', [s * 0.105, 0, 0], [1, 1.12, 0.45]).ball(0.032, '#1d1420', [s * 0.1, -0.005, 0.02], [1, 1.1, 0.5]).ball(0.011, '#ffffff', [s * 0.1 + 0.012, 0.014, 0.036], 1, [0, 0, 0], 6);
  const eyes = at(e.mesh({ outline: false }), 0, y + 0.035, 0.13), f = new Part(); for (const s of [-1, 1]) f.tube([[s * 0.045, y + 0.115, 0.128], [s * 0.1, y + 0.145, 0.128], [s * 0.17, y + 0.12, 0.122]], 0.015, W, 8).ball(0.034, '#e8908a', [s * 0.19, y - 0.06, 0.118], [1, 0.8, 0.35]); f.ball(0.032, '#c2273a', [0, y - 0.035, 0.135], [1, 1, 0.8]);
  const mouth = at(new Part().tube([[-0.075, 0.012, 0], [0, -0.008, 0.006], [0.075, 0.012, 0]], 0.016, '#6b1f24', 8).mesh({ outline: false, shadow: false }), 0, y - 0.13, 0.125);
  const R = at(cookieArm(), -0.29, 0.88, 0.02), L = at(cookieArm(), 0.29, 0.88, 0.02); R.rotation.set(-0.45, 0, -0.5); L.rotation.set(-0.45, 0, 0.5);
  const seam = at(new Part().ring(0.09, 0.03, '#ffffff', [0, 0, 0], [PI / 2, 0, 0], [1, 0.85, 1]).ball(0.03, '#ffffff', [-0.07, -0.05, 0.06]).ball(0.022, '#ffffff', [0.02, -0.07, 0.085]).mesh(), -0.33, 0.83, 0.03); seam.rotation.z = -0.6; seam.visible = false;
  const a = new Actor('lawyer', group(b.mesh(), h.mesh(), eyes, f.mesh({ outline: false }), mouth, R, L, seam), { h: 1.55, parts: { eyes, mouth, arm: L, armZ: 0.5 } });
  a.right = R; a.seam = seam; a.oath = false; a.idle = () => { const z = a.oath ? -2.35 : -0.5; R.rotation.z += (z - R.rotation.z) * 0.35; R.rotation.x = a.oath ? 0 : -0.45; }; return a;
}
