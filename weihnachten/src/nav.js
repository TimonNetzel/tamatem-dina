// Platz und Wege: Hindernisse, freie Standplätze, Rundwege und vorab geprobte Stürze. Reine Rechnung ohne Darstellung.
const PI = Math.PI, hyp = Math.hypot;
export const BODY = 0.3; // halbe Breite einer stehenden Figur

// Raum: round = Radius der Kugel oder box = halbe Zimmerbreite. Hindernis: Kreis {x,z,r,top} oder Haus {x,z,hw,hd,rot,top,ridge}.
export function space({ round, box, obs = [] }) {
  const gap = (o, x, z, y = 0) => { // Abstand zum Hindernis (negativ = drin)
    if (y > (o.ridge || o.top)) return 9;
    if (o.r) return hyp(x - o.x, z - o.z) - o.r * (o.cone ? Math.max(0.1, 1 - y / o.top) : 1);
    const c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), dx = x - o.x, dz = z - o.z, shrink = o.ridge && y > o.top ? 1 - (y - o.top) / (o.ridge - o.top) : 1;
    const qx = Math.abs(dx * c - dz * s) - o.hw * shrink, qz = Math.abs(dx * s + dz * c) - o.hd;
    return hyp(Math.max(0, qx), Math.max(0, qz)) + Math.min(0, Math.max(qx, qz));
  };
  const S = {
    obs,
    room: (x, z, y = 0, skip) => { let d = round ? round - hyp(x, z) : box - Math.max(Math.abs(x), Math.abs(z)); for (const o of obs) if (o.id === undefined || o.id !== skip) d = Math.min(d, gap(o, x, z, y)); return d; },
    clear: (a, b, r, extra = []) => { const n = Math.max(1, Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / 0.05)); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (S.room(x, z) < r || extra.some((e) => hyp(x - e[0], z - e[1]) < r + e[2])) return false; } return true; },
  };
  return S;
}

// Nächster freier Platz zum Wunschplatz; taken = [[x, z, r], …]
export function stand(S, want, taken = [], r = BODY, near = null) {
  let best = null, bd = 1e9;
  for (let ring = 0; ring <= 24; ring++) { const n = ring ? 6 + ring * 3 : 1; for (let i = 0; i < n; i++) {
    const a = i / n * PI * 2, x = want[0] + Math.sin(a) * ring * 0.1, z = want[1] + Math.cos(a) * ring * 0.1; if (S.room(x, z) < r + 0.02 || taken.some((t) => hyp(x - t[0], z - t[1]) < r + t[2] + 0.02)) continue;
    const d = ring * 0.1 + (near ? Math.max(0, hyp(x - near[0], z - near[1]) - 1.15) * 2 : 0); if (d < bd) { bd = d; best = [x, z]; } } if (best && ring * 0.1 > bd) break; }
  return best || want;
}

// Kürzester freier Weg (Raster mit A*, danach geglättet). Liefert Punkte ohne den Start; null, wenn es keinen gibt.
export function path(S, a, b, extra = [], r = BODY) {
  if (S.clear(a, b, r - 0.02, extra)) return [b];
  const Q = 0.1, N = 72, H = N / 2, cell = (p) => [Math.round(p[0] / Q) + H, Math.round(p[1] / Q) + H], pos = (i) => [(i % N - H) * Q, (Math.floor(i / N) - H) * Q];
  const free = new Int8Array(N * N), ok = (i) => { if (!free[i]) { const p = pos(i); free[i] = S.room(p[0], p[1]) >= r && !extra.some((e) => hyp(p[0] - e[0], p[1] - e[1]) < r + e[2]) ? 1 : 2; } return free[i] === 1; };
  const near = (p) => { const [cx, cz] = cell(p); let best = -1, bd = 1e9; for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) { const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= N || z >= N) continue; const i = z * N + x; if (!ok(i)) continue; const q = pos(i), d = hyp(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = i; } } return best; };
  const s = near(a), t = near(b); if (s < 0 || t < 0) return null;
  const g = new Float32Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), done = new Uint8Array(N * N), open = [s], T = pos(t), f = (i) => { const p = pos(i); return g[i] + hyp(p[0] - T[0], p[1] - T[1]); }; g[s] = 0;
  while (open.length) {
    let k = 0, fk = f(open[0]); for (let i = 1; i < open.length; i++) { const v = f(open[i]); if (v < fk) { k = i; fk = v; } } const c = open[k]; open[k] = open[open.length - 1]; open.pop(); if (c === t) break; if (done[c]) continue; done[c] = 1;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { if (!dx && !dz) continue; const x = c % N + dx, z = Math.floor(c / N) + dz; if (x < 0 || z < 0 || x >= N || z >= N) continue; const n = z * N + x; if (done[n] || !ok(n)) continue; const d = g[c] + hyp(dx, dz) * Q; if (d < g[n]) { g[n] = d; from[n] = c; open.push(n); } }
  }
  if (g[t] > 1e8) return null;
  const pts = [b]; for (let i = t; i !== -1; i = from[i]) pts.unshift(pos(i)); pts.unshift(a);
  const out = [a]; for (let i = 0; i < pts.length - 1;) { let j = pts.length - 1; while (j > i + 1 && !S.clear(pts[i], pts[j], r - 0.02, extra)) j--; out.push(pts[j]); i = j; }
  return out.slice(1);
}

// Bequemer Weg, notfalls eng an anderen vorbei
const route = (S, a, b, extra, r = BODY) => path(S, a, b, extra, r || BODY) || path(S, a, b, extra, (r || BODY) - 0.07);

// Ort auf einem Weg nach t Sekunden
export function along(w, t) { let d = Math.max(0, Math.min(1, (t - w.delay) / w.dur)) * w.len, p = w.pts[0]; for (let i = 1; i < w.pts.length; i++) { const q = w.pts[i], l = hyp(q[0] - p[0], q[1] - p[1]); if (d <= l || i === w.pts.length - 1) return l ? [p[0] + (q[0] - p[0]) * Math.min(1, d / l), p[1] + (q[1] - p[1]) * Math.min(1, d / l)] : q; d -= l; p = q; } return p; }
export const total = (w) => w.delay + w.dur;

// Mehrere Figuren gleichzeitig umstellen. movers: [{id, from:[x,z], want:[x,z], near}], still: ruhende Figuren [[x,z,r]].
export function moveAll(S, movers, still = []) {
  const taken = still.slice(), list = [];
  for (const m of movers) {
    let to; const shut = []; for (let i = 0; i < 14; i++) { to = stand(S, m.want, taken.concat(shut), m.r || BODY, m.near); if (route(S, m.from, to, still, m.r)) break; shut.push([...to, 0]); } // unerreichbare Nischen auslassen
    taken.push([...to, (m.r || BODY) - 0.04]); list.push({ ...m, to });
  }
  // Verschiedene Reihenfolgen probieren, bis sich unterwegs niemand in die Quere kommt
  const orders = list.length > 2 ? [[0, 1, 2], [1, 0, 2], [2, 0, 1], [2, 1, 0], [0, 2, 1], [1, 2, 0]] : list.length > 1 ? [[0, 1], [1, 0]] : [[0]]; let top = null;
  for (const order of orders) { const t = plan(S, order.map((i) => list[i]), still); if (!top || t.cost < top.cost) top = t; if (top.cost < 0.12) break; }
  return top.walks;
}
function plan(S, list, still) {
  const walks = {}, spots = []; let cost = 0;
  for (const m of list) {
    let best = null, bc = 1e9; const later = list.filter((o) => !walks[o.id] && o !== m);
    for (const block of [[...later.map((o) => [...o.from, 0.16]), ...spots.map((q) => [...q, 0.16])], later.map((o) => [...o.from, 0.16]), []]) { // möglichst um Wartende und Angekommene herum
      const p = route(S, m.from, m.to, still.concat(block), m.r); if (!p) continue; const pts = [m.from, ...p]; let len = 0; for (let i = 1; i < pts.length; i++) len += hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      for (let delay = 0; delay < 2.5; delay += 0.25) {
        const w = { pts, len, delay, dur: Math.max(0.35, len / Math.max(3.1, len / 1.7)) }; let worst = 0;
        for (const o of Object.values(walks)) for (let t = 0; t < Math.max(total(w), total(o)) + 0.05; t += 0.05) { const a = along(w, t), b = along(o, t); worst = Math.max(worst, 0.46 - hyp(a[0] - b[0], a[1] - b[1])); }
        for (const o of later) for (let t = 0; t < total(w) + 0.05; t += 0.05) { const a = along(w, t); worst = Math.max(worst, 0.4 - hyp(a[0] - o.from[0], a[1] - o.from[1])); }
        const c = Math.max(0, worst) * 5 + delay * 0.01; if (c < bc) { bc = c; best = w; } if (worst <= 0) break;
      }
      if (bc < 0.05) break;
    }
    walks[m.id] = best || { pts: [m.from, m.to], len: 1, delay: 0, dur: 0.35, blocked: true }; cost += best ? bc : 99; spots.push(m.to);
  }
  return { walks, cost };
}

/* Sturz beim Schütteln: Flug (an Wänden Abprall), Aufschlag, Liegen, Aufstehen. Alles hängt nur von t ab und wird vorher geprobt. */
const FLY = 0.95, HOP = 0.28, LIE = 0.6, UP = 0.45;
export const FALL = FLY + HOP + LIE + UP;
export function pose(p, t) {
  const lerp = (a, b, k) => a + (b - a) * k, C = p.h / 2; let x, z, y, ex, ry = p.dir, ez = 0;
  if (t < FLY + HOP) {
    const k = Math.min(1, t / FLY); if (p.via && k < 0.55) { x = lerp(p.home[0], p.via[0], k / 0.55); z = lerp(p.home[1], p.via[1], k / 0.55); } else { const a = p.via || p.home, q = p.via ? (k - 0.55) / 0.45 : k; x = lerp(a[0], p.land[0], q); z = lerp(a[1], p.land[1], q); }
    y = t < FLY ? lerp(C, p.r, k) + 4 * p.up * k * (1 - k) : p.r + 4 * 0.16 * ((t - FLY) / HOP) * (1 - (t - FLY) / HOP);
    ex = p.spin * Math.min(1, k * (0.55 + 0.45 * k)); ry = p.rot + p.turn * Math.min(1, k * 1.6); ez = Math.sin(k * PI) * p.tilt;
  } else if (t < FLY + HOP + LIE) { [x, z] = p.land; y = p.r; ex = p.spin; }
  else { const k = Math.min(1, (t - FLY - HOP - LIE) / UP), s = k * k * (3 - 2 * k), rest = Math.atan2(Math.sin(p.spin), Math.cos(p.spin)); const to = p.back || p.home; x = lerp(p.land[0], to[0], s); z = lerp(p.land[1], to[1], s); y = lerp(p.r, C, s) + Math.sin(k * PI) * 0.25; ex = rest * (1 - s); ry = p.rot + p.turn * (1 - s); }
  return { x, y, z, ex, ez, ry, done: t >= FALL };
}
// Fünf Prüfpunkte von den Füßen bis zum Kopf
export function points(p, q) { const h = p.h * 0.42, u = [-Math.sin(q.ez), Math.cos(q.ez) * Math.cos(q.ex), Math.cos(q.ez) * Math.sin(q.ex)], c = Math.cos(q.ry), s = Math.sin(q.ry), dx = u[0] * c + u[2] * s, dz = -u[0] * s + u[2] * c; return [-1, -0.5, 0, 0.5, 1].map((k) => [q.x + dx * h * k, q.y + p.base + u[1] * h * k, q.z + dz * h * k]); }
export function rehearse(S, a, planned, rnd, ignore = 0.02) {
  let best = null, bc = 1e9; const N = 46, LAST = 27; // Bild 27: alle liegen
  const cost = (p, i) => { let c = 0; const lying = i === LAST ? 6 : 1; for (const [x, y, z] of points(p, pose(p, i * 0.05))) { c += Math.max(0, 0.15 - S.room(x, z, Math.max(0, y))) * lying; for (const o of planned) for (const e of o.track[i]) { const d = 0.3 - hyp(x - e[0], y - e[1], z - e[2]); if (d > 0) c += d * 0.5 * lying; } } return c; };
  for (let n = 0; n < 160; n++) {
    const dir = rnd() * PI * 2, reach = (0.35 + rnd() * 0.85) * (n < 60 ? 1 : rnd()); let d = 0; while (d < reach && S.room(a.home[0] + Math.sin(dir) * (d + 0.05), a.home[1] + Math.cos(dir) * (d + 0.05), 0.3) > Math.min(0.32, S.room(...a.home, 0.3) - 0.01)) d += 0.05;
    const hit = d < reach - 0.1, at = (k) => [a.home[0] + Math.sin(dir) * d * k, a.home[1] + Math.cos(dir) * d * k], sgn = rnd() < 0.5 ? -1 : 1;
    const p = { ...a, via: hit ? at(1) : null, land: at(hit ? 0.35 : 1), hit, up: 0.75 + rnd() * 0.45, spin: sgn * (PI / 2 + (rnd() < 0.45 ? PI * 2 : 0)), turn: (rnd() - 0.5) * PI * 2, tilt: (rnd() - 0.5) * 0.8 };
    p.dir = p.rot + p.turn; let c = cost(p, LAST); for (let i = 0; i < N && c < bc; i++) if (i !== LAST) c += cost(p, i); // schlechte Landeplätze früh verwerfen
    if (c < bc) { bc = c; best = p; } if (bc <= ignore) break;
  }
  best.cost = bc; best.track = Array.from({ length: N }, (_, i) => points(best, pose(best, i * 0.05))); return best;
}

// Alle Stürze einer Kugel: wer nur wankt, bleibt als Hindernis stehen. Große zuerst, die Kleinen finden leichter Platz.
export function tumbleAll(S, actors, rnd, moving = []) { // moving: Bahnen fallender Dinge, je Bild (0,05 s) eine Liste von Punkten
  const all = Object.values(actors).filter((a) => !a.wall), light = all.filter((a) => !a.heavy).sort((a, b) => b.h - a.h), planned = moving.map((track) => ({ track })), out = [];
  for (const a of all) if (a.heavy && a.home.y < 0.3) { const h = a.h * a.root.scale.y, pts = [0.1, 0.3, 0.5, 0.7, 0.9].map((k) => [a.home.x, a.home.y + h * k, a.home.z]); planned.push({ track: Array(46).fill(pts) }); }
  for (const a of light) {
    const h = a.h * a.root.scale.y, others = light.filter((o) => o !== a).map((o) => [o.home.x, o.home.z, girth(o)]), from = [a.home.x, a.home.z]; let back = from;
    if (S.room(...from) < 0.2) back = stand(S, from, others); // etwa wenn der Eisblock dorthin rutscht
    const plan = rehearse(S, { home: from, back, h, r: Math.min(0.28, h * 0.24), base: a.home.y, rot: a.rot }, planned, rnd); planned.push(plan); out.push([a, plan]);
  }
  return out;
}

/* Regeln für die Figuren einer Szene */
export const girth = (a) => ({ camel: 0.42, snowman: 0.42, aunt: 0.38, elf: 0.2, foreman: 0.24, bucket: 0.22 }[a.id] || BODY - 0.04);
export const standing = (actors, skip) => Object.values(actors).filter((a) => !skip.includes(a.id) && !a.wall && a.home.y < 0.3).map((a) => [a.home.x, a.home.z, girth(a)]);
// Wer sich zu einem Gespräch an welcher Stelle dazustellt
export function around(sp, actors) {
  const a = Math.atan2(sp.p.x, sp.p.z), r = hyp(sp.p.x, sp.p.z), near = [sp.p.x, sp.p.z], list = [], put = (id, off, rad) => { const ac = actors[id]; if (ac && ac !== sp.actor) list.push({ id, near, want: [Math.sin(a + off / rad) * rad, Math.cos(a + off / rad) * rad] }); };
  put('dina', -0.95, Math.min(2.85, r + 0.25)); put('tam', 0.92, Math.min(2.85, r + 0.35)); put('rentier', 1.62, Math.min(2.85, r)); // der Wachtmeister kommt immer mit, sonst steht er anderen im Weg
  return { list, face: (x, z) => { const f = Math.atan2(sp.p.x - x, sp.p.z - z), d = Math.atan2(Math.sin(a - f), Math.cos(a - f)); return f + d * 0.6; } };
}
