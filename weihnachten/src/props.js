// Haus und Weihnachtsbaum des Dorfplatzes, auch im Tal der Schlittenfahrt verwendet.
import * as THREE from 'three';
import { Part, group, glow, ease } from './kit.js';

const PI = Math.PI, W = '#f3f7ff';
export function house({ wall, roof, wood = '#5d3c20', w = 1.35, d = 1.15, chimney = false, sign = false }) {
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

export function tree(bare = false) { // bare: ohne Kugeln und Lichter, die Haken sind noch frei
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
  if (bare) return group(b.mesh());
  return group(b.mesh(), g.mesh(), l.mesh({ material: glow, outline: false, shadow: false }));
}
