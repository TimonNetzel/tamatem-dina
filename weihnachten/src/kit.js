// Baukasten: Grundformen werden je Figurenteil zu einem Netz mit Farben je Ecke und Tuschekontur verschmolzen.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const INK = 0x1d1420;

export const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
// Leichte Maserung, damit Holz, Filz und Schnee nicht wie Plastik wirken.
mat.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vObj;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
float gr = n3(vObj*vec3(26.,5.,26.))*.6 + n3(vObj*70.)*.4;
diffuseColor.rgb *= .88 + .22*gr;`);
};
export const glow = new THREE.MeshBasicMaterial({ vertexColors: true });

export const outlineMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { w: { value: 0.0017 }, ink: { value: new THREE.Color(INK) } },
  vertexShader: `attribute vec3 snormal; uniform float w;
void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*snormal);
mv.xyz += n*w*(-mv.z); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 ink; void main(){ gl_FragColor = vec4(ink,1.); }`,
});

export const thinOutline = outlineMat.clone(); thinOutline.uniforms.w.value = 0.0011; thinOutline.uniforms.ink.value = new THREE.Color(0x7a5a26);

const E = new THREE.Euler(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();

function prep(geo, color, p, r, s) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  M.compose(P.set(...p), Q.setFromEuler(E.set(...r)), Array.isArray(s) ? S.set(...s) : S.setScalar(s));
  g.applyMatrix4(M);
  const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count, map = new Map();
  const key = (i) => `${Math.round(pos.getX(i) * 2e3)},${Math.round(pos.getY(i) * 2e3)},${Math.round(pos.getZ(i) * 2e3)}`;
  const keys = [];
  for (let i = 0; i < n; i++) { const k = key(i); keys.push(k); const v = map.get(k) || [0, 0, 0]; v[0] += nor.getX(i); v[1] += nor.getY(i); v[2] += nor.getZ(i); map.set(k, v); }
  const sn = new Float32Array(n * 3), col = new Float32Array(n * 3); C.set(color);
  for (let i = 0; i < n; i++) { const v = map.get(keys[i]), l = Math.hypot(...v) || 1; sn.set([v[0] / l, v[1] / l, v[2] / l], i * 3); col.set([C.r, C.g, C.b], i * 3); }
  g.setAttribute('snormal', new THREE.BufferAttribute(sn, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

export class Part {
  constructor() { this.list = []; }
  add(geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1) { this.list.push(prep(geo, color, p, r, s)); return this; }
  ball(rad, color, p, s = 1, r = [0, 0, 0], q = 18) { return this.add(new THREE.SphereGeometry(rad, q, Math.max(6, Math.round(q * 0.7))), color, p, r, s); }
  cyl(a, b, h, color, p, r = [0, 0, 0], q = 20, s = 1) { return this.add(new THREE.CylinderGeometry(a, b, h, q), color, p, r, s); }
  cone(a, h, color, p, r = [0, 0, 0], q = 16, s = 1) { return this.add(new THREE.ConeGeometry(a, h, q), color, p, r, s); }
  box(w, h, d, color, p, r = [0, 0, 0], rad = 0.03) { return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(rad, w / 2.01, h / 2.01, d / 2.01)), color, p, r); }
  ring(a, t, color, p, r = [Math.PI / 2, 0, 0], s = 1, arc = Math.PI * 2) { return this.add(new THREE.TorusGeometry(a, t, 8, 24, arc), color, p, r, s); }
  cap(rad, len, color, p, r = [0, 0, 0], s = 1) { return this.add(new THREE.CapsuleGeometry(rad, len, 4, 10), color, p, r, s); }
  lathe(pts, color, p, r = [0, 0, 0], q = 24, s = 1) { return this.add(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), q), color, p, r, s); }
  sector(pts, color, half, mid = 0, q = 8) { return this.add(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), q, mid - half, half * 2), color); }
  tube(pts, rad, color, q = 14) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), q, rad, 7), color); }
  prism(pts, d, color, p, r = [0, 0, 0]) {
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
    return this.add(g, color, p, r);
  }
  mesh({ outline = true, material = mat, shadow = true } = {}) {
    const g = mergeGeometries(this.list); this.list = [];
    const m = new THREE.Mesh(g, material);
    m.castShadow = shadow; m.receiveShadow = shadow;
    if (outline) { const o = new THREE.Mesh(g, outlineMat); o.raycast = () => {}; m.add(o); }
    return m;
  }
}
export const group = (...kids) => { const g = new THREE.Group(); g.add(...kids); return g; };
// Antippbare Stelle einer Szene
export const spot = (id, x, y, z, r, extra = {}) => ({ id, p: new THREE.Vector3(x, y, z), r, ...extra });
export const ease = (a, b, k) => a + (b - a) * k;
export const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };

export function textTexture(text, { w = 512, h = 96, font = '56px Lalezar', color = '#3a2310', bg = null, rtl = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.font = font; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = rtl ? 'rtl' : 'ltr';
  x.fillText(text, w / 2, h / 2 + 2, w - 20);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// Zimmer mit Boden und drei Wänden (Rück-, linke, rechte Wand); L = halbe Breite
export function room({ wall, trim, floor, floor2, H = 2.15, L = 2.1, stripes }) {
  const root = new THREE.Group(), walls = [];
  const f = new Part().box(L * 2 + 0.12, 0.12, L * 2 + 0.12, trim, [0, -0.02, 0]); const n = 9;
  for (let i = 0; i < n; i++) f.box(L * 2 / n - 0.015, 0.03, L * 2, i % 2 ? floor : floor2, [-L + (i + 0.5) * L * 2 / n, 0.05, 0], [0, 0, 0], 0.006);
  root.add(f.mesh());
  const mk = (x, z, ry, nx, nz) => { const g = new THREE.Group(), p = new Part().box(L * 2 + 0.1, H, 0.09, wall, [0, H / 2, -0.045]).box(L * 2 + 0.12, 0.16, 0.14, trim, [0, 0.1, -0.02]).box(L * 2 + 0.14, 0.09, 0.16, trim, [0, H, -0.045]).box(L * 2 + 0.14, 0.1, 0.18, '#f3f7ff', [0, H + 0.08, -0.045], [0, 0, 0], 0.045);
    if (stripes) { const q = new Part(); for (let i = 0; i < 13; i++) q.box(0.13, H - 0.24, 0.012, stripes, [-L + 0.2 + i * 0.308, H / 2 + 0.06, 0.003], [0, 0, 0], 0.003); g.add(q.mesh({ outline: false })); }
    g.add(p.mesh()); g.position.set(x, 0.05, z); g.rotation.y = ry; root.add(g); walls.push({ g, n: new THREE.Vector3(nx, 0, nz) }); return g; };
  return { root, walls, L, back: mk(0, -L, 0, 0, 1), left: mk(-L, 0, Math.PI / 2, 1, 0), right: mk(L, 0, -Math.PI / 2, -1, 0) };
}
