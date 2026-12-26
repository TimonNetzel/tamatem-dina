import { CAST, ID } from './cast.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Part, textTexture, outlineMat, glow } from './kit.js';
import { build } from './scenes.js';
import * as G from './state.js';
import * as T from './copy.js';
import * as snd from './audio.js';
import { DIRS, way } from './slide.js';
import { on as onTwig } from './links.js';
import { moveAll, tumbleAll, around, standing } from './nav.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (on) e.addEventListener('click', on); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
document.body.classList.add('c-' + ID);
const KEY = CAST.key, PREF = KEY + '-lang';
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* ohne Speicher spielbar */ } } };

let lang = store.get(PREF); if (!T.LANGS.includes(lang)) { const n = (navigator.language || 'de').slice(0, 2); lang = T.LANGS.includes(n) ? n : 'de'; }
let state = G.fresh(), saved = null, soundOn = store.get(KEY + '-sound') !== 'off';
try { const s = G.migrate(JSON.parse(store.get(KEY))); if (G.valid(s) && s.scene !== 'title') saved = s; } catch { /* unlesbarer Stand: neu beginnen */ }
let far = null; // weitester Stand, getrennt gespeichert: Neustart und Kugelauswahl löschen ihn nicht
try { const s = G.migrate(JSON.parse(store.get(KEY + '-weit'))); if (G.valid(s) && s.scene !== 'title') far = s; } catch { /* noch keiner */ }
if (saved && (!far || G.reach(saved) >= G.reach(far))) far = saved;
let talks = [], heard = true; // Kennungen der letzten Gespräche; heard: das letzte wurde zu Ende gelesen
try { const t = JSON.parse(store.get(KEY + '-talk')); if (Array.isArray(t.ids) && t.ids.every((g) => Array.isArray(g) && g.length && g.every((id) => T.LINES[id]))) { talks = t.ids; heard = t.heard !== false; } } catch { /* noch keins */ }
const li = () => T.LANGS.indexOf(lang), tr = (a) => a[li()], ui = (k) => tr(T.UI[k]);

/* ---------- 3D-Bühne ---------- */
const canvas = $('stage'); let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { $('nogl').hidden = false; $('nogl').textContent = ui('noWebgl'); }
let slow = 0, seen = 0, quality = 1;
const R = 3.8, CY = 1.45, FOV = 30, BG = 0x6f0f2b;
const scene = new THREE.Scene(); scene.background = new THREE.Color(BG);
const cam = new THREE.PerspectiveCamera(FOV, 1, 1, 90);
const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1), sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4.2, right: 4.2, top: 4.2, bottom: -4.2, near: 0.5, far: 18 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
const globe = new THREE.Group(), inside = new THREE.Group(); scene.add(globe, hemi, sun, sun.target); globe.add(inside);

const glass = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }',
  fragmentShader: `varying vec3 n; varying vec3 v;
float win(vec2 p, vec2 c, vec2 s){ p -= c; p.x += p.y*p.y*.35; vec2 d = smoothstep(s, s-.025, abs(p)); float bar = smoothstep(.012,.02,abs(p.x))*smoothstep(.012,.02,abs(p.y)); return d.x*d.y*bar; }
void main(){ vec3 N = normalize(n); float f = 1.-max(dot(N, normalize(v)),0.); float rim = pow(f,3.2);
float w = win(N.xy, vec2(-.6,.56), vec2(.1,.13))*.62 + win(N.xy, vec2(.66,-.42), vec2(.05,.09))*.22;
vec3 c = mix(vec3(.78,.9,1.), vec3(1.), w); gl_FragColor = vec4(c, clamp(rim*.62 + w + .025, 0., .9)); }` }));
glass.position.y = CY; glass.renderOrder = 10; globe.add(glass);
const back = new THREE.Mesh(new THREE.SphereGeometry(R * 0.998, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(0x2b4d86) }, b: { value: new THREE.Color(0xa9c6ea) }, k: { value: 1 }, mark: { value: 0 } },
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 p; uniform vec3 a; uniform vec3 b; uniform float k; uniform float mark;
void main(){ vec3 c = mix(b,a,smoothstep(-1.6,3.4,p.y))*k; vec3 d = normalize(p); vec2 q = vec2(d.x*.96+d.y*.28, d.y*.96-d.x*.28-.42)/vec2(.17,.235); float r = length(q);
if (d.z < 0. && r < 1.) { vec2 w = q-vec2(.05,-.12); w.x += .16*sin(w.y*3.1); w.y += .1*sin(q.x*4.); float e = length(w*vec2(1.25,.9))*8.5 + .35*atan(w.x,w.y), s = smoothstep(.12,.5,abs(fract(e)-.5)*2.-.12); s *= smoothstep(1.,.72,r)*(.75+.25*sin(q.x*9.+q.y*5.)); c = mix(c, vec3(.93,.97,1.), s*mark); }
gl_FragColor = vec4(c,1.); \n#include <colorspace_fragment>\n }` }));
back.position.y = CY; back.renderOrder = -1; globe.add(back);
const ground = new Part().lathe([[3.2, -0.55], [3.42, -0.3], [3.5, -0.03], [3.35, 0.02], [2.8, 0.0], [1.6, 0.0], [0.001, 0.0]], '#eef4ff', [0, 0, 0], [0, 0, 0], 56).mesh({ outline: false }); ground.castShadow = false; globe.add(ground);
const base = new Part().lathe([[3.96, -1.6], [4.02, -1.42], [3.95, -1.25], [3.62, -0.75], [3.5, -0.5], [3.6, -0.42], [3.58, -0.26], [3.42, -0.2]], '#6b3a1e', [0, 0, 0], [0, 0, 0], 64).add(new THREE.TorusGeometry(3.6, 0.075, 10, 96), '#e0ac3a', [0, -0.34, 0], [Math.PI / 2, 0, 0]).add(new THREE.TorusGeometry(4.03, 0.06, 10, 96), '#e0ac3a', [0, -1.42, 0], [Math.PI / 2, 0, 0]).mesh(); base.castShadow = false; globe.add(base);
const plate = new THREE.Mesh(new THREE.CylinderGeometry(3.74, 3.99, 0.52, 40, 1, true, -0.36, 0.72), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.25 })); plate.position.y = -0.98; globe.add(plate);
const plate2 = plate.clone(); plate2.rotation.y = Math.PI; globe.add(plate2);
function radial(stops) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const floor = new THREE.Mesh(new THREE.CircleGeometry(15, 48), new THREE.MeshBasicMaterial({ map: radial([[0, '#25030c'], [0.24, '#25030c'], [0.33, '#5a0b22'], [0.5, '#8a1737'], [1, 'rgba(111,15,43,0)']]), transparent: true, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.62; floor.renderOrder = -2; scene.add(floor);
// Lichterketten im Raum, unscharf
{ const n = 210, p = new Float32Array(n * 3), c = new Float32Array(n * 3), cols = [0xffc94d, 0xff8f70, 0xffe9c0, 0xff5e7a].map((x) => new THREE.Color(x)); for (let i = 0; i < n; i++) { const a = i * 2.399, r = 26 + (i % 5) * 3; p.set([Math.sin(a) * r, -4 + (i * 7 % 41) * 0.42 + Math.sin(i) * 1.5, Math.cos(a) * r], i * 3); const k = cols[i % 4]; c.set([k.r, k.g, k.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.9, map: radial([[0, 'rgba(255,255,255,.55)'], [0.8, 'rgba(255,255,255,.4)'], [0.9, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]), vertexColors: true, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending }))); }

// Schneegestöber
const NF = 620, fp = new Float32Array(NF * 3), fv = new Float32Array(NF * 3); let energy = 0;
for (let i = 0; i < NF; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 3.3; fp.set([Math.cos(a) * r, i < 90 ? Math.random() * 4.5 : 0.02, Math.sin(a) * r], i * 3); }
const flakes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(fp, 3)), new THREE.PointsMaterial({ size: 0.085, map: radial([[0, '#fff'], [0.55, '#fff'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false })); flakes.frustumCulled = false; flakes.renderOrder = 5; globe.add(flakes);
function snow(dt) {
  energy = Math.max(0, energy - dt * 0.42);
  for (let i = 0; i < NF; i++) { const j = i * 3; let x = fp[j], y = fp[j + 1], z = fp[j + 2]; const rest = y <= 0.03;
    if (energy > 0.35) { const e = energy * 9; fv[j] += (-z * 1.1 + Math.sin(i * 3.1 + energy * 20)) * e * dt * 0.6; fv[j + 2] += (x * 1.1 + Math.cos(i * 1.7 + energy * 17)) * e * dt * 0.6; fv[j + 1] += (Math.sin(i * 7.3) * 0.7 + 0.65) * e * dt; }
    else if (rest) { if (i < 90) { const a = i * 2.4 + energy, r = Math.sqrt((i * 37 % 90) / 90) * 2.6; x = Math.cos(a) * r; z = Math.sin(a) * r; y = 4.4; } else continue; }
    const drag = Math.exp(-2.2 * dt); fv[j] *= drag; fv[j + 2] *= drag; fv[j + 1] = fv[j + 1] * drag - 0.75 * dt * (0.6 + (i % 7) / 9);
    x += fv[j] * dt; y += fv[j + 1] * dt; z += fv[j + 2] * dt; const dy = y - CY, d = Math.hypot(x, dy, z); if (d > R * 0.96) { const k = R * 0.96 / d; x *= k; z *= k; y = CY + dy * k; fv[j] *= -0.2; fv[j + 1] *= 0.3; fv[j + 2] *= -0.2; }
    if (y < 0.02) { y = 0.02; fv[j] = fv[j + 1] = fv[j + 2] = 0; } fp[j] = x; fp[j + 1] = y; fp[j + 2] = z; }
  flakes.geometry.attributes.position.needsUpdate = true;
}

const STAGE = { title: 'square', end: 'feast' }, stageOf = (s) => s === 'ride' && G.rolling(state) ? 'valley' : STAGE[s] || s;
let S = null, stageKey = '';
const rnd = Math.random;
function dispose(o) { o.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }
function setStage(key) {
  if (key === stageKey) return; if (S) { inside.remove(S.root); dispose(S.root); }
  S = build[key](); S.go = go; S.travel = travel; S.cue = (n) => snd.sfx(n); stageKey = key; inside.add(S.root); S.sync(state); S.snap(); setPlate(); injuries();
}
function setPlate() { const k = { square: 'p_square', snow: 'p_snow', aunt: 'p_aunt', finale: 'p_square', office: 'p_office', factory: 'p_factory', chimney: 'p_chimney', ride: 'p_ride', valley: 'p_ride', eve: 'p_eve', feast: 'p_feast' }[stageKey]; if (plate.material.map) plate.material.map.dispose(); plate.material.map = textTexture(ui(k), { w: 1024, h: 190, font: '104px Lalezar, sans-serif', color: '#4a2a10', bg: '#ecbf55', rtl: lang === 'ar' }); plate.material.needsUpdate = true; plate2.material = plate.material; }
const injuries = () => S.actors.rentier?.setInjuries(G.injuries(state));

/* ---------- Kamera ---------- */
const view = { yaw: 0.1, pitch: 0.2, dist: 24, tx: 0, ty: 1.1, tz: 0, shift: 0, side: 0 }, want = { yaw: 0.1, pitch: 0.2, focus: null }; let W = 1, H = 1;
function resize() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; if (renderer) { renderer.setPixelRatio(Math.max(0.6, Math.min(devicePixelRatio || 1, 2) * quality)); renderer.setSize(W, H, false); } cam.aspect = W / H; }
addEventListener('resize', resize);
function camera(dt) {
  const panel = $('panel').getBoundingClientRect(), beside = $('panel').classList.contains('side') && W >= 900, bottom = beside ? 0 : Math.max(0, H - panel.top), side = beside ? (lang === 'ar' ? panel.right : W - panel.left) : 0, top = beside ? 20 : 64, free = Math.max(160, H - bottom - top);
  const th = Math.tan(FOV / 2 * Math.PI / 180), hh = th * free / H, wh = th * (W - side) / H; let d, tx = 0, ty = 1.0, tz = 0;
  const near = want.focus || (S.riding || (S.build && (S.close || W < 900)) ? S.look : null); // Maschine nah zeigen, solange die Kugel rollt und beim Bauen auf schmalen Bildschirmen
  if (near) { const [nw, nh] = near === S.look && S.zoom ? S.zoom() : S.near || [1.75, 1.5]; d = Math.max(nw / wh, nh / hh); ({ x: tx, y: ty, z: tz } = near); } else if (!S.movable && !S.wide && stageKey !== 'finale') { d = Math.max(2.75 / wh, (S.tall ? 2.35 : 1.75) / hh) + 1.6; ty = S.tall ? 1.85 : 1.15; } else d = Math.max(3.75 / Math.sin(Math.atan(wh)), 4.0 / Math.sin(Math.atan(hh)));
  const k = calm.matches ? 1 : 1 - Math.exp(-dt * 4.5), dy = Math.atan2(Math.sin(want.yaw - view.yaw), Math.cos(want.yaw - view.yaw));
  view.yaw += dy * (drag ? 1 : k); view.pitch += (want.pitch - view.pitch) * (drag ? 1 : k); view.dist += (d - view.dist) * k; view.tx += (tx - view.tx) * k; view.ty += (ty - view.ty) * k; view.tz += (tz - view.tz) * k; view.shift += ((bottom - top) / 2 - view.shift) * k; view.side += (side / 2 * (lang === 'ar' ? -1 : 1) - view.side) * k;
  const cp = Math.cos(view.pitch); cam.position.set(view.tx + Math.sin(view.yaw) * cp * view.dist, view.ty + Math.sin(view.pitch) * view.dist, view.tz + Math.cos(view.yaw) * cp * view.dist);
  cam.lookAt(view.tx, view.ty, view.tz); cam.setViewOffset(W, H, Math.round(view.side), Math.round(view.shift), W, H);
}

/* ---------- Dialog und Ablauf ---------- */
let queue = [], line = null, busy = 0, gotoAfter = null, modal = null, hintLevel = 0, lookOpen = false, focusSpot = null, freshEvidence = null;
const V3 = THREE.Vector3;
function save() {
  store.set(KEY, JSON.stringify(state)); if (state.scene === 'title') return;
  far = !far || G.reach(state) >= G.reach(far) ? structuredClone(state) : { ...far, gudrun: G.HIDDEN.filter((k) => far.gudrun.includes(k) || state.gudrun.includes(k)) }; store.set(KEY + '-weit', JSON.stringify(far));
}
function saveTalk() { store.set(KEY + '-talk', JSON.stringify({ ids: talks, heard })); }
let past = [], rew = 0, onClose = null; // past: gezeigte Zeilen des laufenden Gesprächs, rew: so viele Zeilen zurückgeblättert
let verdict = null; // Klang erst, wenn die Kugel angekommen ist
function act(action, opt = {}) {
  if (busy || (line && action.type !== 'intro')) return; snd.init();
  const before = state, r = G.step(state, action); state = r.s; if (action.type !== 'intro' || r.say.length) save();
  const climb = r.fx.some((f) => f === 'drive' || f.startsWith('try')); // Aufstieg im Kamin und Schlittenfahrt: Klang und Text erst, wenn alle angekommen sind
  for (const f of r.fx) { const [n, v] = f.split(':'); if (n === 'goto') gotoAfter = v; if (n === 'shake') doShake(); if (n === 'try') busy = S.try(v.split(',')); if (n === 'drive') { busy = S.drive(before, action.d); overview(); } if (climb && (n === 'sour' || n === 'hit')) { verdict = n; continue; } if (n === 'sour') { snd.sfx('sour'); snd.sfx('crack'); } if (n === 'hit') snd.sfx('hit'); if (n === 'set') snd.sfx('set'); if (n === 'won' || n === 'lost') verdict = n === 'won' ? 'hit' : 'sour'; if (n === 'sneak') { stage('sneak'); snd.sfx('hop'); } if (n === 'lamp') snd.sfx('lamp'); if (n === 'letter') queue.push(['letter']); if (n === 'evidence') freshEvidence = v; }
  const letter = queue.length ? queue.splice(0) : []; for (const id of r.say) queue.push(...T.LINES[id].map((l) => [...l])); queue.push(...letter); if (r.say.length) { talks = [...talks, r.say].slice(-4); heard = false; saveTalk(); }
  if (r.fx.includes('goto:end')) { gotoAfter = 'end'; }
  if (action.type === 'start') { state = r.s; gotoAfter = null; doShake(); hintLevel = 0; }
  if (!r.fx.includes('goto:' + state.scene)) { S.sync(state, queue.length > 0); injuries(); }
  if (G.goal(before) !== G.goal(state)) hintLevel = 0;
  lookOpen = false; focusSpot = opt.spot || null;
  if (busy) { render(); return; } if (queue.length) { if (focusSpot && S.movable) gather(focusSpot); next(); } else render();
}
function gather(sp) { // die drei Ermittler kommen dazu
  if (sp.stay || sp.id === 'rentier' || Math.hypot(sp.p.x, sp.p.z) < 0.6) return; const m = around(sp, S.actors); travel(m.list, m.face); snd.sfx('hop');
}
function travel(list, face) {
  const ways = moveAll(S.space, list.map((m) => ({ ...m, from: [S.actors[m.id].root.position.x, S.actors[m.id].root.position.z] })), standing(S.actors, list.map((m) => m.id)));
  for (const m of list) { const w = ways[m.id], [x, z] = w.pts[w.pts.length - 1]; S.actors[m.id].walk(w, face(x, z)); }
  for (const s of S.spots) if (s.actor && list.some((m) => m.id === s.actor.id)) { s.p.x = s.actor.home.x; s.p.z = s.actor.home.z; } // antippbare Stelle zieht mit
}
const go = (id, x, z, f) => travel([{ id, want: [x, z], r: id === 'bucket' ? 0.24 : 0 }], () => f);
function tumble() { // Jeder Sturz wird vorher durchgerechnet, damit niemand in einer Wand oder Figur landet
  const falls = tumbleAll(S.space, S.actors, rnd, S.moving?.()), down = falls.map(([a]) => a); for (const a of Object.values(S.actors)) if (!down.includes(a)) a.shake(null);
  for (const [a, plan] of falls) { a.home.x = plan.back[0]; a.home.z = plan.back[1]; a.shake({ ...plan, h: a.h }); }
}
function doShake() {
  snd.sfx('shake'); busy = calm.matches ? 0.5 : 2.5; energy = 1; shakeT = calm.matches ? 9 : 0; busy += S.onShake?.(state, busy) || 0; S.sync(state); if (!calm.matches) tumble();
  want.focus = null; if (matchMedia('(pointer:coarse)').matches) try { navigator.vibrate?.([60, 40, 60, 40, 90]); } catch { /* nicht verfügbar */ }
}
let shakeT = 9;
function next() {
  stopTalk(); if (rew) { rew--; say(past[past.length - 1 - rew]); return; } let l = queue.shift();
  while (l && l[0] === '@') { stage(l[1]); l = queue.shift(); }
  if (l && l[0] === 'letter') { modal = 'letter'; line = null; render(); return; }
  if (!l) { line = null; past = []; if (!heard) { heard = true; saveTalk(); } if (state.scene === 'square' && G.ready(state)) want.yaw = -0.35; // der Schneemann soll im Bild sein
    if (gotoAfter) { const g = gotoAfter; gotoAfter = null; if (stageOf(g) === stageKey) { overview(); S.sync(state); injuries(); render(); } else transition(g); return; } overview(); S.sync(state); if (freshEvidence) { snd.sfx('evidence'); popEvidence(); } busy = S.rest?.() || 0; render(); if (!busy) afterStage(); return; }
  past.push(l); say(l);
}
function say(l) { line = l; const [who] = l, a = actorOf(who); if (a) a.talking = true; focusOn(who, a); snd.speak(who, tr(l.slice(1))); render(); }
function goBack() { if (!line || rew >= past.length - 1) return; stopTalk(); rew++; say(past[past.length - 1 - rew]); } // zeigt nur den Text noch einmal, Handlung und Entscheidungen bleiben
const actorOf = (who) => S.actors[T.voice(who)];
function stopTalk() { for (const a of Object.values(S.actors)) a.talking = false; }
const overview = () => { want.focus = null; if (S.pitch) want.pitch = S.pitch; if (S.map) want.yaw = 0; }; // zurück zum Blick auf die ganze Kugel
function focusOn(who, a) {
  if (S.view) { want.focus = S.view(who, T.voice(who), focusSpot); want.yaw = S.stareYaw; want.pitch = S.stare && S.stare.y > 1 ? 0.02 : S.starePitch; return; }
  if (S.stare) { want.focus = S.stare.clone(); want.yaw = S.stareYaw ?? 0.1; want.pitch = S.starePitch ?? 0.17; return; } // die Szene gibt den Ausschnitt vor
  let p; const sp = focusSpot; const own = a ? a.root.getWorldPosition(new V3()) : null; if (a && !a.heavy && !a.wall) own.copy(a.home);
  if (sp && (S.movable || sp.id !== 'aunt')) { p = sp.p.clone(); p.y = sp.fy || 0.8 + p.y * 0.25; if (sp.stay) p.lerp(new V3(-0.2, p.y, 1), 0.4); else if (own && own.distanceTo(sp.p) < 2.6) p.lerp(own.setY(p.y), 0.35); } else if (own) p = own.setY(0.95).lerp(new V3(0, 1, 0), 0.35); else p = new V3(0, 1, 0);
  if (S.gone) p.x += 0.75; want.focus = p; if (sp && S.movable && Math.hypot(sp.p.x, sp.p.z) > 0.8) { want.yaw = sp.yaw ?? Math.atan2(sp.p.x, sp.p.z); } else if (!S.movable || !sp) { if (Math.abs(Math.atan2(Math.sin(want.yaw), Math.cos(want.yaw))) > 0.9 && S.walls.length) want.yaw = 0.1; }
  want.pitch = S.movable ? 0.2 : 0.17;
}
function stage(n) { S.act(n); if (n === 'leave' && stageKey === 'factory') { snd.sfx('belt'); return; } const s = { moon: 'moon', nose: 'drop', puddle: 'puddle', bucket: 'puddle', oath: 'hit', jaw: 'crack', piano: 'piano', shiver: 'lamp', leave: 'hop', mapout: 'drop', stand: 'hop', draft: 'crack', door: 'crumb', crumbs: 'crumb', crumb: 'tick', roof: 'roof', enter: 'hop', break: 'crack', mend: 'hit', dark: 'switch', light: 'switch', stuck: 'boing', butter: 'set', melt: 'hop', run: 'puddle', up: 'roof', harness: 'hop', star: 'ding', gift: 'set', knock: 'ding', dim: 'switch', bright: 'switch', warm: 'puddle', sky: 'sky', king: 'hop', hooks: 'hooks', lit: 'hooks', match: 'sky', wave: 'hop', moonset: 'moon', open: 'plop', relief: 'fly' }[n] || (/^[df]\d$/.test(n) ? 'drawer' : null); if (s) snd.sfx(s); }
function afterStage() { if (!state.intro && G.SPOTS[state.scene] || state.scene === 'finale') act({ type: 'intro' }); }
function transition(to) {
  busy = 1.6; swap = { t: 0, to, done: false }; snd.sfx('shake'); energy = 1; want.focus = null; render();
}
let swap = null;

/* ---------- Oberfläche ---------- */
function render() {
  document.documentElement.lang = lang === 'ar' ? 'ar-EG' : lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = ui('title');
  document.body.dataset.scene = state.scene; $('title').hidden = state.scene !== 'title' || !!line; $('h1').textContent = ui('title'); $('sub').textContent = ui('sub');
  const top = state.scene !== 'title'; $('garland').hidden = !top; $('garland').setAttribute('aria-label', `${ui('evidence')}: ${state.evidence.length}/${G.EVIDENCE.length}`);
  $('garland').replaceChildren(...G.EVIDENCE.map((e) => { const s = el('span', 'orn' + (state.evidence.includes(e) ? ' on' : '')); s.dataset.e = e; return s; }));
  $('menu').setAttribute('aria-label', ui('menu')); $('menu').title = ui('menu');
  const p = $('panel'), keep = document.activeElement?.id; p.className = ''; p.replaceChildren();
  if (line) {
    p.className = 'talk'; const b = el('div', 'bubble'), n = el('strong', 'who w-' + T.voice(line[0]), tr(T.NAMES[line[0]])), t = el('span', 'txt', tr(line.slice(1)).replace('{n}', state.shakes)), nav = el('div', 'nav'), fw = bt('next', ui('next'), () => next()), bw = bt('back', ui('back'), goBack); fw.insertAdjacentHTML('beforeend', arrow('M9 5l7 7-7 7')); bw.insertAdjacentHTML('afterbegin', arrow('M15 5l-7 7 7 7')); if (rew < past.length - 1) nav.append(bw); nav.append(fw); b.append(n, t, nav); p.append(b); $('live').textContent = `${n.textContent}: ${t.textContent}`; (keep === 'back' && $('back') || fw).focus({ preventScroll: true });
  } else if (busy) { p.className = 'wait'; }
  else if (state.scene === 'title') {
    const row = el('div', 'langs'); if (T.LANGS.length < 2) row.hidden = true; else [['de', 'Deutsch'], ['en', 'English'], ['ar', 'مصري']].forEach(([k, n]) => { const b = el('button', 'chip', n, () => setLang(k)); b.lang = k; b.id = 'lang-' + k; b.setAttribute('aria-pressed', k === lang); row.append(b); });
    if (saved) { const b = el('button', 'big', ui('resume'), () => { snd.init(); if (!heard) { modal = 'said'; onClose = () => { heard = true; saveTalk(); $('resume').click(); }; render(); return; } state = saved; saved = null; if (stageOf(state.scene) === stageKey) { S.sync(state); S.snap(); injuries(); render(); afterStage(); } else transition(state.scene); }); b.id = 'resume'; p.append(b, bt('start', ui('restart'), () => { modal = 'restart'; render(); }, 'soft')); }
    else p.append(bt('start', ui('start'), begin, 'big')); if (far) p.append(bt('globes', ui('globes'), () => { modal = 'globes'; render(); }, 'soft')); p.append(row);
  } else if (state.scene === 'end') {
    const c = el('div', 'card'); c.append(el('h2', '', ui('endTitle')), el('p', 'you', ui('endYou')), el('p', '', ui('end_' + state.eve.way))); const dl = el('dl'); for (const [k, v] of [['st_gudrun', `${state.gudrun.length} / ${G.HIDDEN.length}`], ['st_shakes', state.shakes], ['st_wraps', G.injuries({ ...state, scene: 'eve' })]]) { const dd = el('dd', '', v); dd.dir = 'ltr'; dl.append(el('dt', '', ui(k)), dd); } const row = el('div', 'endrow'); row.append(bt('rethink', ui('rethink'), () => jump(G.rethink(state)), 'soft'), bt('again', ui('globes'), () => { modal = 'globes'; render(); }, 'soft')); c.append(dl, bt('shake', ui('snowfall'), () => act({ type: 'shake' }), 'big'), row); p.append(c); p.className = 'side final';
  } else controls(p);
  if (keep && !line && $(keep)) $(keep).focus({ preventScroll: true });
  drawModal();
}
const bt = (id, text, on, cls = '', aria) => { const b = el('button', cls, text, on); b.id = id; if (aria) b.setAttribute('aria-label', aria); return b; };
const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function controls(p) {
  if (!['square', 'feast'].includes(state.scene) && !(state.scene === 'office' && !G.inside(state)) && !(state.scene === 'ride' && !G.rolling(state))) p.className = 'side'; const proof = (e, on) => { const b = bt('e-' + e, null, on, 'answer proof'), o = el('span', 'orn on'); o.dataset.e = e; b.append(o, el('span', '', tr(T.EVIDENCE_TEXT[e][0]))); return b; };
  const quote = (who, text) => { const q = el('div', 'bubble still'); q.append(el('strong', 'who w-' + who, tr(T.NAMES[who])), el('span', 'txt', tr(text))); return q; };
  if (state.scene === 'aunt' && !state.duel.found) p.append(el('p', 'goal', ui('g_search')));
  else if (state.scene === 'aunt') {
    p.append(quote('aunt', T.DUEL_LINES[state.duel.line]), el('p', 'goal', ui('g_aunt')));
    const list = el('div', 'answers'); for (const k of G.answers(state)) list.append(bt('a-' + k, tr(T.ANSWERS[k]), () => act({ type: 'answer', key: k }), 'answer' + (k === 'ask' ? ' askback' : ''))); p.append(list);
  } else if (state.scene === 'snow' && state.snow.claim) {
    p.append(quote('snowman', T.LINES['sn.say.' + G.question(state)][0].slice(1)), el('p', 'goal keep', ui('g_claim')));
    const list = el('div', 'answers'); for (const e of G.CLUES) list.append(proof(e, () => act({ type: 'show', e }))); p.append(list);
  } else if (state.scene === 'snow') {
    const t = G.temper(state), g = el('p', 'goal t' + (t + 1), ui(state.snow.puddle ? 'g_puddle' : ['st_cold', 'st_ok', 'st_hot'][t + 1])); g.setAttribute('role', 'status'); p.append(g);
    const f = el('div', 'lamp'); f.setAttribute('role', 'group'); f.setAttribute('aria-label', ui('lamp')); T.LAMP.forEach((n, i) => { const b = bt('lamp-' + i, tr(n), () => act({ type: 'lamp', level: i }), 'heat h' + i); b.setAttribute('aria-pressed', state.snow.lamp === i); f.append(b); }); p.append(f);
    if (!state.snow.puddle) { const q = G.question(state), list = el('div', 'answers'); list.append(bt('q-' + q, tr(T.ASK[q]), () => act({ type: 'ask', q }), 'answer')); p.append(list); }
  } else if (state.scene === 'finale') {
    p.append(el('p', 'goal', `${ui('g_case')} (${state.proof.length}/3)`));
    const list = el('div', 'answers'); for (const e of G.BOARD) { const b = proof(e, () => act({ type: 'prove', e })); if (state.proof.includes(e)) { b.disabled = true; b.classList.add('right'); } list.append(b); } p.append(list);
  } else if (state.scene === 'office' && !G.inside(state)) p.append(el('p', 'goal', ui(state.office.roof ? 'g_roofoff' : 'g_roof')));
  else if (state.scene === 'office') office(p);
  else if (state.scene === 'factory') factory(p);
  else if (state.scene === 'chimney') chimney(p);
  else if (state.scene === 'ride') ride(p);
  else if (state.scene === 'eve') eve(p);
  else if (state.scene === 'feast') p.append(el('p', 'goal', ui('g_last')));
  else p.append(el('p', 'goal', ui(G.ready(state) ? 'g_suspect' : 'g_square')));
  const bar = el('div', 'bar'); bar.dir = 'ltr';
  const l = bt('left', null, () => turn(-1), 'round', ui('left')), r = bt('right', null, () => turn(1), 'round', ui('right')); l.innerHTML = arrow('M15 5l-7 7 7 7'); r.innerHTML = arrow('M9 5l7 7-7 7');
  bar.append(l); if (G.SPOTS[state.scene]) bar.append(bt('look', ui('look'), () => { lookOpen = !lookOpen; modal = 'look'; render(); }), bt('shake', ui('shake'), () => act({ type: 'shake' }), 'big')); bar.append(bt('hint', ui('hint'), () => { modal = 'hint'; render(); }), r); p.append(bar);
}
// Kanzlei: Fragen, notierte Antworten (mit oder ohne Krümel), Schubladen wie im Bild, Klebstoffe
const SHAPE = { heart: 'M12 21C5 15.5 2.5 12 2.5 8.3A4.9 4.9 0 0 1 12 6.2 4.9 4.9 0 0 1 21.5 8.3C21.5 12 19 15.5 12 21Z', star: 'M12 1.8l3.1 6.7 7.3.9-5.4 5 1.4 7.2L12 18l-6.4 3.6L7 14.4l-5.4-5 7.3-.9Z' };
function office(p) {
  const o = state.office, goal = (k, c = '') => { const g = el('p', 'goal ' + c, ui(k)); g.setAttribute('role', 'status'); p.append(g); }, answers = el('div', 'answers');
  if (o.file) { goal('g_arm'); for (const k of G.FIXES) answers.append(bt('f-' + k, tr(T.FIX[k]), () => act({ type: 'fix', with: k }), 'answer')); p.append(answers); return; }
  const all = o.asked.length === 3; if (all) goal('g_drawer', 'keep'); else goal(o.dirty ? 'st_dirty' : 'st_clean', o.dirty ? 't2' : 't1');
  if (o.asked.length) { const n = el('div', 'notes'); for (const q of G.TOPICS) if (o.asked.includes(q)) { const lie = G.LIES.includes(q), c = el('div', 'note' + (lie ? ' lie' : '')); c.append(el('strong', '', tr(T.MARK[G.SAID[q]])), el('span', '', ui(lie ? 'said_lie' : 'said_true'))); n.append(c); } p.append(n); }
  if (!all) { for (const q of G.TOPICS) if (!o.asked.includes(q)) answers.append(bt('z-' + q, tr(T.QUIZ[q]), () => act({ type: 'quiz', q }), 'answer')); p.append(answers); return; }
  const c = el('div', 'cabinet'); c.dir = 'ltr'; G.DRAWERS.forEach((d, i) => { const [row, sign, color] = d, b = bt('o-' + i, null, () => act({ type: 'open', d: i }), 'drawer ' + color, [row, sign, color].map((k) => tr(T.MARK[k])).join(', ')); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SHAPE[sign]}"/></svg>`; c.append(b); }); p.append(c);
}
// Fabrik: drei Plätze wie im Bild, jeder Tipp wechselt das Bauteil
const PART = { '': '<rect x="5" y="9" width="30" height="14" rx="4" stroke-dasharray="4 4"/>', ramp: '<path d="M5 6 35 26M5 6v5M35 26v-5"/>', belt: '<rect x="4" y="11" width="32" height="12" rx="6"/><path d="M13 14l4 3-4 3M22 14l4 3-4 3"/>', spring: '<path d="M8 29h18M8 26l18-3-18-3 18-3-18-3M31 14V4M27 8l4-4 4 4"/>' };
function factory(p) {
  const f = state.factory, k = G.goal(state), g = el('p', 'goal', ui('g_' + k)); g.setAttribute('role', 'status'); p.append(g); if (k !== 'chain') return;
  const row = el('div', 'slots'); row.dir = 'ltr'; f.set.forEach((x, i) => { const name = tr(T.PART[x]), b = bt('p-' + i, null, () => act({ type: 'part', i }), 'slot' + (x ? '' : ' none'), `${ui('slot')} ${i + 1}: ${name}`); b.innerHTML = `<b>${i + 1}</b><svg viewBox="0 0 40 32" aria-hidden="true">${PART[x]}</svg>`; const n = el('span', '', name); n.dir = 'auto'; b.append(n); row.append(b); });
  p.append(row, bt('slip', ui('slip'), () => { modal = 'slip'; render(); }, 'slipbtn'));
}
// Kamin: die vier geritzten Steine in der Reihenfolge, in der sie unten liegen; die Zahl sagt, wo sie im Schacht sitzen
const BRICK = { shake: '<circle cx="20" cy="14" r="8"/><path d="M14 26h12M7 8c-2 4-2 8 0 12M33 8c2 4 2 8 0 12"/>', fall: '<path d="M24 11l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6ZM9 3l4 7M16 2l3 5M5 11l3 5M5 29h30"/>', steps: '<path d="M4 24h11M4 24l9-5M4 24l9 5M22 10h11M22 10l9-5M22 10l9 5"/>', away: '<path d="M20 25C15 13 9 7 2 6c1 9 8 16 18 19ZM20 25C25 13 31 7 38 6c-1 9-8 16-18 19ZM20 10v15"/>' };
function chimney(p) {
  const c = state.chimney, k = G.goal(state), g = el('p', 'goal', ui('g_' + k)); g.setAttribute('role', 'status'); p.append(g); if (k !== 'bricks') return;
  const row = el('div', 'slots four'); row.dir = 'ltr'; for (const x of G.PILE) { const i = c.steps.indexOf(x), name = tr(T.BRICK[x]), b = bt('b-' + x, null, () => act({ type: 'brick', k: x }), 'slot' + (i < 0 ? ' none' : ''), `${name}: ${i < 0 ? ui('brick_out') : ui('brick_in') + ' ' + (i + 1)}`); b.innerHTML = `${i < 0 ? '' : `<b>${i + 1}</b>`}<svg viewBox="0 0 40 32" aria-hidden="true">${BRICK[x]}</svg>`; const n = el('span', '', name); n.dir = 'auto'; b.append(n); row.append(b); } p.append(row);
}
// Schlittenfahrt: vier Richtungen, immer so, wie man gerade in die Kugel schaut
const PAD = [['left', 'M15 5l-7 7 7 7M8 12h12'], ['up', 'M5 11l7-7 7 7M12 4v16'], ['down', 'M5 13l7 7 7-7M12 20V4'], ['right', 'M9 5l7 7-7 7M16 12H4']], CLOCK = ['up', 'right', 'down', 'left'];
const quarter = () => Math.round(want.yaw / (Math.PI / 2)), heading = (k) => DIRS[(((CLOCK.indexOf(k) - quarter()) % 4) + 4) % 4];
const wayText = () => '\u2066' + (way(state.ride) || []).map((d) => d === 'x' ? `\u2068${ui('shake')}\u2069` : { up: '↑', right: '→', down: '↓', left: '←' }[CLOCK[(((DIRS.indexOf(d) + quarter()) % 4) + 4) % 4]]).join(' ') + '\u2069';
function ride(p) {
  const g = el('p', 'goal', ui('g_' + G.goal(state))); g.setAttribute('role', 'status'); p.append(g); if (!G.rolling(state)) return;
  const row = el('div', 'slots four pad'); row.dir = 'ltr'; for (const [k, d] of PAD) { const b = bt('d-' + k, null, () => act({ type: 'drive', d: heading(k) }), 'slot', ui('d_' + k)); b.innerHTML = arrow(d); row.append(b); } p.append(row);
}
// Heiligabend: oben die vier Zweige mit ihren Haken, darunter die Beweise; ein Tipp hängt an den gewählten Zweig oder nimmt ab
const ball = (e) => { const o = el('span', 'orn' + (e ? ' on' : '')); if (e) o.dataset.e = e; return o; };
function eve(p) {
  const e = state.eve, k = G.goal(state), g = el('p', 'goal' + (e.at ? '' : ' keep'), ui('g_' + k)); g.setAttribute('role', 'status'); p.append(g);
  if (k === 'way') { const l = el('div', 'answers'); for (const w of G.WAYS) l.append(bt('w-' + w, tr(T.WAY[w]), () => act({ type: 'way', k: w }), 'answer')); p.append(l); return; } if (e.at) return;
  const row = el('div', 'slots four twigs'); row.dir = 'ltr'; e.lit.forEach((lit, i) => { const h = onTwig(e.hooks, i), b = bt('t-' + i, null, () => act({ type: 'twig', i }), 'slot' + (lit ? ' lit' : ''), `${ui('twig')} ${i + 1}: ${lit ? ui('twig_lit') + ', ' : ''}${h.map((x) => tr(T.TAG[x])).join(', ') || tr(T.PART[''])}`); if (!lit) b.setAttribute('aria-pressed', e.sel === i); else b.disabled = true; b.append(el('b', '', i + 1), ball(h[0]), ball(h[1])); row.append(b); });
  const list = el('div', 'slots four tags'); list.dir = 'ltr'; for (const x of G.EVIDENCE) { const i = e.hooks.indexOf(x), fixed = i >= 0 && e.lit[i >> 1], n = el('span', '', tr(T.TAG[x])), b = bt('e-' + x, null, () => act({ type: 'hang', e: x }), 'slot' + (i < 0 ? '' : ' hung'), `${tr(T.EVIDENCE_TEXT[x][0])}${i < 0 ? '' : `, ${ui('hung')} ${(i >> 1) + 1}`}`); n.dir = 'auto'; b.disabled = fixed; if (i >= 0) b.append(el('b', '', (i >> 1) + 1)); b.append(ball(x), n); list.append(b); }
  p.append(row, list, bt('read', ui('read'), () => { modal = 'evidence'; render(); }, 'slipbtn'));
}
function drawModal() {
  const d = $('modal'); if (!modal) { if (d.open) d.close(); return; } const c = $('sheet'); c.replaceChildren(); c.className = 'm-' + modal; // mit Vorsatz, damit Regeln für den Inhalt nicht die Karte treffen
  const close = bt('close', ui('close'), closeModal, 'big');
  if (modal === 'letter') { c.append(el('h2', '', ui('letterTitle')), el('p', 'letter-text', ui('letter')), close); }
  if (modal === 'slip') { c.append(el('h2', '', tr(T.EVIDENCE_TEXT.slip[0]))); const l = el('dl', 'slip'); for (const [k, v] of Object.values(T.SLIP)) l.append(el('dt', '', tr(k)), el('dd', '', tr(v))); c.append(l, close); }
  if (modal === 'hint') { const h = T.HINTS[G.goal(state)] || []; c.append(el('h2', '', ui('hint'))); h.slice(0, hintLevel + 1).forEach((x) => c.append(el('p', '', tr(x).replace('{way}', () => wayText())))); if (hintLevel < h.length - 1) c.append(bt('morehint', ui('moreHint'), () => { hintLevel++; drawModal(); $('close').focus(); }, 'soft')); c.append(close); }
  if (modal === 'look') { c.append(el('h2', '', ui('look'))); const g = el('div', 'spots'); for (const id of G.spotsOf(state) || []) g.append(bt('spot-' + id, tr(['ride', 'eve', 'feast'].includes(state.scene) && id === 'santa' ? T.NAMES.santa_free : T.SPOT_NAMES[id]), () => { modal = null; $('modal').close(); tap(id); }, 'chip')); c.append(g, close); }
  if (modal === 'evidence') { c.append(el('h2', '', ui('evidence'))); if (!state.evidence.length) c.append(el('p', '', ui('noEvidence'))); const u = el('ul'); for (const e of state.evidence) { const [n, t] = T.EVIDENCE_TEXT[e], i = el('li'), o = el('span', 'orn on'); o.dataset.e = e; const w = el('div'); w.append(el('strong', '', tr(n)), el('span', '', tr(t))); i.append(o, w); u.append(i); } c.append(u, close); }
  if (modal === 'said') { // im laufenden Gespräch nur, was schon zu sehen war; nach einer Unterbrechung nur das abgebrochene
    if (onClose) close.textContent = ui('resume'); c.append(el('h2', '', ui(onClose ? 'missed' : 'said'))); const text = (ids) => ids.flatMap((id) => T.LINES[id].filter((l) => l[0] !== '@')), groups = (onClose ? talks.slice(-1) : talks).map(text); if (line) groups.splice(-1, 1, past);
    const u = el('ul', 'said'); groups.forEach((g, i) => { if (i) u.append(el('li', 'gap')); for (const l of g) { const li = el('li'), w = el('div'); w.append(el('strong', 'who w-' + T.voice(l[0]), tr(T.NAMES[l[0]])), el('span', '', tr(l.slice(1)).replace('{n}', (saved || state).shakes))); li.append(w); u.append(li); } }); u.tabIndex = 0; c.append(u, close); requestAnimationFrame(() => { u.scrollTop = onClose ? 0 : u.scrollHeight; });
  }
  if (modal === 'globes') {
    const now = G.reach(saved || state); c.append(el('h2', '', ui('globes')), el('p', '', ui('globesText'))); if (G.reach(far) > now) c.append(bt('far', ui('far'), () => jump(far), 'big')); const g = el('div', 'globes');
    G.GLOBES.forEach((k, i) => { if (G.reach(far) >= i * 1000) { const b = bt('g-' + k, null, () => jump(G.enter(k, far))); b.append(el('b', '', i + 1), el('span', '', ui('p_' + k))); g.append(b); } }); close.className = 'soft'; c.append(g, close);
  }
  if (modal === 'restart') { close.textContent = ui('cancel'); c.append(el('h2', '', ui('restartAsk')), el('p', '', ui('restartText')), close, bt('restartyes', ui('restart'), () => { if (state.scene === 'title') { modal = null; $('modal').close(); begin(); } else restart(); }, 'soft')); }
  if (modal === 'menu') { c.append(el('h2', '', ui('menu'))); const row = el('div', 'langs'); if (T.LANGS.length < 2) row.hidden = true; else [['de', 'Deutsch'], ['en', 'English'], ['ar', 'مصري']].forEach(([k, n]) => { const b = el('button', 'chip', n, () => setLang(k)); b.lang = k; b.setAttribute('aria-pressed', k === lang); row.append(b); }); c.append(row, bt('sound', `${ui('sound')}: ${ui(soundOn ? 'on' : 'off')}`, () => { soundOn = !soundOn; store.set(KEY + '-sound', soundOn ? 'on' : 'off'); snd.init(); snd.setOn(soundOn); drawModal(); $('sound').focus(); }, 'soft')); if (state.scene !== 'title') { if (talks.length) c.append(bt('said', ui('said'), () => { modal = 'said'; drawModal(); $('close').focus(); }, 'soft')); c.append(bt('globes2', ui('globes'), () => { modal = 'globes'; drawModal(); $('close').focus(); }, 'soft'), bt('restart', ui('restart'), () => { modal = 'restart'; drawModal(); $('close').focus(); }, 'soft')); } c.append(close); }
  if (!d.open) d.showModal();
}
function closeModal() { const was = modal; modal = null; $('modal').close(); const f = onClose; onClose = null; if (was === 'letter') next(); else render(); f?.(); }
$('modal').addEventListener('cancel', (e) => { e.preventDefault(); closeModal(); });
$('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
function popEvidence() { const e = freshEvidence; freshEvidence = null; requestAnimationFrame(() => document.querySelector(`#garland [data-e="${e}"]`)?.classList.add('pop')); }
function setLang(k) { lang = k; store.set(PREF, k); setPlate(); render(); }
function forget() { talks = []; heard = true; saveTalk(); past = []; rew = 0; }
function begin() { snd.init(); forget(); state = G.fresh(); saved = null; act({ type: 'start' }); }
function reset(s) { modal = null; swap = null; inside.rotation.y = 0; inside.scale.setScalar(1); if ($('modal').open) $('modal').close(); stopTalk(); queue = []; line = null; gotoAfter = null; freshEvidence = null; focusSpot = null; verdict = null; busy = 0; forget(); state = s; saved = null; save(); hintLevel = 0; want.focus = null; want.yaw = 0.1; }
function jump(s) { snd.init(); reset(structuredClone(s)); stageKey = ''; transition(state.scene); /* auch dieselbe Kugel neu aufbauen */ }
function restart() { reset(G.fresh()); stageKey === 'square' ? (S.sync(state), S.snap(), home(), injuries(), render()) : transition('title'); }
function home() { inside.remove(S.root); dispose(S.root); stageKey = ''; setStage('square'); }
$('garland').addEventListener('click', () => { if (busy) return; modal = 'evidence'; render(); });
$('menu').addEventListener('click', () => { modal = 'menu'; render(); });
function turn(d) { want.yaw += d * Math.PI / (S.map ? 2 : 4); want.focus = null; snd.sfx('tap'); }

/* ---------- Eingabe ---------- */
let drag = null; const ray = new THREE.Raycaster(), hit = new THREE.Sphere();
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yaw: want.yaw = view.yaw, pitch: want.pitch, moved: false, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 8) drag.moved = true; if (drag.moved) { want.yaw = drag.yaw - dx / Math.min(W, 700) * 4.2; want.pitch = Math.min(S.map ? 1.25 : 0.85, Math.max(0.03, drag.pitch + dy / H * 2.2)); } });
const up = (e) => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.moved || e.type === 'pointercancel' || modal) return; if (line || busy || !G.SPOTS[state.scene]) return; const id = pick(e.clientX, e.clientY); if (id) tap(id); };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
const wallHidden = (w) => w && !w.g.visible;
function pick(px, py) {
  const b = canvas.getBoundingClientRect(), nd = new THREE.Vector2((px - b.left) / b.width * 2 - 1, 1 - (py - b.top) / b.height * 2); ray.setFromCamera(nd, cam); let best = null, bd = 1e9; const o = ray.ray.origin, q = new V3();
  for (const s of S.spots) { if (wallHidden(s.wall) || s.gone) continue; hit.center.copy(s.p); hit.radius = s.r; const p = ray.ray.intersectSphere(hit, q); if (p) { const d = p.distanceTo(o) + ray.ray.distanceToPoint(s.p) * 1.5; if (d < bd) { bd = d; best = s.id; } } }
  for (const [x, y, z, r] of S.blockers) { hit.center.set(x, y, z); hit.radius = r; const p = ray.ray.intersectSphere(hit, q); if (p && p.distanceTo(o) < bd - 0.6) return best && ['tree', 'door', 'santa', 'moon', 'print', 'clock'].includes(best) ? best : null; }
  return best || (S.aim ? S.aim(ray.ray) : null);
}
function tap(id) { const sp = S.spots.find((s) => s.id === id); snd.init(); snd.sfx('tap'); if (sp?.wall) want.yaw = Math.atan2(sp.wall.n.x, sp.wall.n.z) * 0.6; act(/^h\d$/.test(id) ? { type: state.eve.at ? 'tap' : 'twig', i: +id[1], id: 'tree' } : /^m\d$/.test(id) ? { type: 'drive', d: DIRS[+id[1]] } : /^d\d$/.test(id) ? { type: 'open', d: +id[1] } : /^s\d$/.test(id) ? { type: 'part', i: +id[1] } : /^b\d$/.test(id) ? { type: 'brick', k: G.PILE[+id[1]] } : { type: 'tap', id }, { spot: sp }); }
addEventListener('keydown', (e) => { if (modal || busy) return; if (line && (e.key === 'Enter' || e.key === ' ') && !['next', 'back'].includes(document.activeElement?.id) && !document.activeElement?.closest('header')) { e.preventDefault(); next(); return; } const k = e.key.startsWith('Arrow') && e.key.slice(5).toLowerCase(); if (k && state.scene === 'ride' && G.rolling(state)) { if (!line) { e.preventDefault(); act({ type: 'drive', d: heading(k) }); } return; } if (e.key === 'ArrowLeft') turn(-1); else if (e.key === 'ArrowRight') turn(1); else if (!line && (e.key === 's' || e.key === 'S') && G.SPOTS[state.scene]) act({ type: 'shake' }); });

/* ---------- Bildschleife ---------- */
// Schwächere Geräte: Auflösung stufenweise senken, bis es flüssig läuft

function tuneQuality(dt) { seen++; slow += dt; if (seen < 50) return; const avg = slow / seen; seen = slow = 0; if (avg > 0.03 && quality > 0.45) { quality *= 0.8; resize(); } }
let last = 0, clock = 0, stepT = 0; const inward = new V3();
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(0.25, (ms - last) / 1000 || 0.016); last = ms; if (document.hidden) return; tuneQuality(dt); clock += dt; const st = Math.floor(clock * 12) / 12, tick = st !== stepT; stepT = st;
  if (busy) { busy -= dt; if (busy <= 0) { busy = 0; if (verdict) snd.sfx(verdict); verdict = null; S.sync(state, ['factory', 'chimney', 'ride', 'valley', 'eve', 'feast'].includes(stageKey) && queue.length > 0); if (queue.length) { focusSpot = null; next(); } else { render(); afterStage(); } } }
  if (swap) { swap.t += dt; const k = swap.t / 1.5; inside.rotation.y = k * k * 9 * (1 - k); inside.scale.setScalar(Math.max(0.02, Math.abs(1 - 2 * Math.min(1, k)))); if (k >= 0.5 && !swap.done) { swap.done = true; if (state.scene !== swap.to && swap.to === 'title') state = G.fresh(); setStage(stageOf(swap.to)); want.pitch = S.pitch ?? 0.2; if (S.pitch) view.pitch = S.pitch; want.yaw = view.yaw = S.startYaw ?? 0.1; } if (k >= 1) { swap = null; inside.rotation.y = 0; inside.scale.setScalar(1); } }
  shakeT += dt; const q = shakeT < 1.15 ? Math.sin(shakeT / 1.15 * Math.PI) : 0; globe.position.set(Math.sin(shakeT * 31) * 0.42 * q, Math.abs(Math.sin(shakeT * 23)) * 0.4 * q, 0); globe.rotation.z = Math.sin(shakeT * 27 + 1) * 0.13 * q;
  let moving = shakeT < 1.3 || !!swap; for (const a of Object.values(S.actors)) if (a.fly || a.hop) { moving = true; const n = Math.ceil(dt / 0.034); for (let i = 0; i < n; i++) a.update(dt / n, st); } else if (tick && (!calm.matches || a.id === 'snowman')) a.update(1 / 12, st);
  if (moving || tick) renderer.shadowMap.needsUpdate = true;
  S.update(dt, view); const L = S.light; hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi; sun.color.set(L.col); sun.intensity = L.dir; sun.position.set(...L.pos).normalize().multiplyScalar(9); sun.target.position.set(0, 0.8, 0); scene.environmentIntensity = L.env ?? 0.38; back.material.uniforms.k.value = 1 - (L.night || 0) * 0.86; back.material.uniforms.mark.value = 0.03 + (S.print || 0) * 0.6; // der Abdruck ist in jeder Kugel ganz schwach zu sehen
  if (!calm.matches || energy) for (let i = 0, n = Math.ceil(dt / 0.05); i < n; i++) snow(dt / n); camera(dt);
  inward.set(Math.sin(view.yaw), 0, Math.cos(view.yaw)); for (const w of S.walls) w.g.visible = S.wide || w.n.dot(inward) > -0.12 || w.g.scale.y < 1;
  if (!window.__ohneBild) renderer.render(scene, cam); // Ablauftests dürfen das Zeichnen aussetzen
}
async function boot() {
  if (!renderer) return; renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.38;
  try { await Promise.all([document.fonts.load('40px Lalezar', 'Aä'), document.fonts.load('40px Lalezar', 'ميدان')]); } catch { /* Ersatzschrift */ }
  resize(); snd.setOn(soundOn); setStage('square'); render(); const c = $('panel').getBoundingClientRect(); view.shift = (H - c.top - 64) / 2; $('load').remove(); requestAnimationFrame(frame);
}
boot();
// Lesender Zugang für Tests
window.__spiel = { get state() { return state; }, get busy() { return busy > 0; }, get line() { return line; }, get riding() { return !!S?.riding; }, get ball() { return S?.ball; }, screen(id) { const s = S.spots.find((x) => x.id === id), v = s.p.clone().project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, hit: pick((v.x + 1) / 2 * W, (1 - v.y) / 2 * H) }; }, info: () => ({ ...renderer.info.render }), yaw(v) { want.yaw = v; },
  bodies: () => Object.values(S?.actors || {}).filter((a) => !a.wall && !a.heavy).map((a) => ({ id: a.id, x: a.root.position.x, z: a.root.position.z, room: S.space.room(a.root.position.x, a.root.position.z), falling: !!a.fly })) };
