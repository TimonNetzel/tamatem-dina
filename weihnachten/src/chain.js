// Etikettenmaschine der Geschenkefabrik: Regeln und Weg der Kugel. Reine Rechnung ohne Darstellung, damit Bild, Ablauf und Tests dasselbe benutzen.
export const PARTS = ['ramp', 'belt', 'spring'], STEP = { ramp: 1, belt: 0, spring: -1 }; // Rampe: eine Reihe tiefer, Band: gleiche Reihe, Feder: eine Reihe höher
export const TILES = [['north', 'back', 'south'], ['noon', 'night', 'easter'], ['law', 'lamp', 'plant']]; // Spalten Ziel, Termin, Absender; je von oben nach unten
export const SLIP = ['south', 'night', 'lamp'], START = 1; // so steht es auf dem Paketschein; die Kugel startet in der mittleren Reihe

// Was der Aufbau tut: durchlaufene Reihen und wo es endet. why: gap (Platz leer), top, low, ein falsches Bild oder right
export function trace(set) {
  const rows = [], hit = []; let row = START;
  for (let i = 0; i < 3; i++) {
    if (!set[i]) return { rows, hit, stop: i, why: 'gap' };
    const n = row + STEP[set[i]]; if (n < 0) return { rows, hit, stop: i, why: 'top' }; if (n > 2) return { rows, hit, stop: i, why: 'low' };
    row = n; rows.push(row); hit.push(TILES[i][row]);
  }
  const bad = [1, 0, 2].find((i) => hit[i] !== SLIP[i]); return { rows, hit, stop: 3, why: bad === undefined ? 'right' : hit[bad] };
}
// Reihe, auf der die Kugel an Platz i ankommt; ohne ankommende Kugel die Reihe des letzten Stücks Weg
export function level(set, i) { let row = START; for (let k = 0; k < i; k++) row = Math.max(0, Math.min(2, row + (STEP[set[k]] || 0))); return row; }

/* Maße an der Rückwand */
export const BALL = 0.07, DROP = 0.46, ROWS = [2.46, 2.0, 1.54], GAPS = [[-0.86, -0.42], [-0.02, 0.42], [0.82, 1.26]], COLS = [-0.22, 0.62, 1.46];
export const Z = -1.93, CUP = [-1.07, ROWS[START] + 0.12], BELT = { y: 0.36, z: -1.5, x0: -1.2, x1: 1.8, hd: 0.28 }, SIREN = [0.62, 3.0], PAIL = [1.84, 1.36], GOOSE = { x: 1.5, half: 0.26, box: 0.66, top: 0.92 }, FLUE = [-1.34, -1.85];

// Zeitplan der Kugel: pts = [[t, x, y, z], …], cues = [[t, Name, Platz, Reihe], …]
export function ride(set) {
  const T = trace(set), pts = [], cues = []; let t = 0, p = [CUP[0], CUP[1], Z]; pts.push([0, ...p]);
  const move = (to, dur, f) => { const a = p, n = Math.max(1, Math.ceil(dur / 0.03)); for (let i = 1; i <= n; i++) { const k = i / n; pts.push([t + dur * k, ...f(a, to, k)]); } t += dur; p = to; }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const roll = (x, y, dur, q = 1, z = p[2]) => move([x, y, z], dur, (a, b, k) => mix(a, b, k ** q)), fly = (x, y, z, up, dur) => move([x, y, z], dur, (a, b, k) => { const m = mix(a, b, k); m[1] += 4 * up * k * (1 - k); return m; });
  const fall = (x, y, z) => { const dur = Math.sqrt(Math.max(0.05, p[1] - y) * 2 / 8); move([x, y, z], dur, (a, b, k) => { const m = mix(a, b, k); m[1] = a[1] + (b[1] - a[1]) * k * k; return m; }); }, cue = (n, ...a) => cues.push([t, n, ...a]);
  // Verlorene Kugeln rollen auf dem großen Band in den Kamin; von dort kommen sie durchs Rohr zurück
  const lost = (x) => { fall(x, BELT.y + BALL, BELT.z); cue('drop'); fly(x - 0.18, BELT.y + BALL, BELT.z, 0.1, 0.25); roll(FLUE[0], BELT.y + BALL, (x - 0.18 - FLUE[0]) / 1.8 + 0.1, 1, BELT.z - 0.1); cue('kick'); roll(FLUE[0], BELT.y + BALL + 0.02, 0.12, 1, FLUE[1]); roll(FLUE[0], CUP[1] + 0.12, 0.4, 0.8); roll(CUP[0], CUP[1], 0.35, 1, Z); cue('tick'); };
  cue('roll'); let row = START, y = ROWS[row] + BALL; fly(-0.96, y, Z, 0.14, 0.32); roll(GAPS[0][0], y, 0.2);
  for (let i = 0; i < 3; i++) {
    const [x0, x1] = GAPS[i], kind = set[i]; if (!kind) { lost(x0 + 0.14); break; }
    cue(kind, i);
    if (kind === 'ramp') { roll(x1 - (row === 2 ? 0.08 : 0), y - DROP * (row === 2 ? 0.84 : 1), 0.45, 1.4); if (row === 2) { lost(Math.min(x1 - 0.12, 1.12)); break; } }
    if (kind === 'belt') roll(x1, y, 0.62);
    if (kind === 'spring') { roll(x0 + 0.17, y, 0.18); cue('boing', i); if (row === 0) { fly(SIREN[0], SIREN[1] - 0.12, -1.74, 0.1, 0.4); cue('siren'); lost(SIREN[0]); break; } fly(x1 + 0.05, y + DROP, Z, 0.24, 0.55); }
    row += STEP[kind]; y = ROWS[row] + BALL; const end = i < 2 ? GAPS[i + 1][0] : 1.68, d = COLS[i] - p[0]; roll(COLS[i], y, d / 1.1); cue('ding', i, row); roll(end, y, (end - COLS[i]) / 1.1);
    if (i === 2) { fall(PAIL[0], PAIL[1] - 0.12, -1.9); cue('pail'); roll(PAIL[0], PAIL[1] - 0.47, 0.4, 2); cue('stamp'); roll(PAIL[0], PAIL[1] - 0.47, 0.5); }
  }
  return { pts, cues, dur: t, ...T };
}
export function when(r, t) { // Ort zur Zeit t
  const q = r.pts; if (t <= 0) return q[0].slice(1); let i = 1; while (i < q.length && q[i][0] < t) i++; if (i >= q.length) return q[q.length - 1].slice(1);
  const a = q[i - 1], b = q[i], k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * k);
}
