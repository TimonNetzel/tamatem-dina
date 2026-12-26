// Schlittenfahrt: reine Regeln des vereisten Tals. Der Schlitten rutscht geradeaus, bis ihn etwas aufhält.
// Feld mit 6 x 6 Plätzen, Nummer = Zeile * 6 + Spalte; Zeile 0 liegt im Norden (hinten), Zeile 5 im Süden (vorn).
export const N = 6, DIRS = ['n', 'e', 's', 'w'], STEP = { n: [-1, 0], e: [0, 1], s: [1, 0], w: [0, -1] };
export const START = 3;
export const BLOCK = { 0: 'edge', 5: 'edge', 6: 'foreman', 11: 'lawyer', 14: 'hut', 17: 'oven', 24: 'aunt', 30: 'lot', 33: 'tree', 35: 'house' }; // steht fest im Weg
export const BELT = [15, 16], ICING = 10; // das Band läuft nach Osten, sobald die Fabrik das Paket angenommen hat; im Zuckerguss bleibt der Schlitten kleben
export const MEN = [7, 34], KING = 4, CAMEL = 31; // zwei Plätze des Schneemanns; König und Kamel gehen, sobald der König den Stern gesehen hat
export const STOPS = [12, 10, 25, null, null, 32]; // hier muss der Schlitten zum Stehen kommen: Laderampe, Kanzlei, Tür der Tante, Baum; Schneemann und König müssen ihn aufhalten
export const LEGS = ['factory', 'office', 'aunt', 'snow', 'king', 'tree'];

export const cellOf = (x) => [Math.floor(x / N), x % N];
// Was steht auf diesem Platz? r = { x, man, n } mit n = Zahl der erreichten Ziele
export const at = (r, x) => BLOCK[x] || (x === MEN[r.man] ? 'snowman' : r.n < 5 && x === KING ? 'king' : r.n < 5 && x === CAMEL ? 'camel' : null);
// Fahrt in eine Richtung: path = befahrene Plätze, dirs = Richtung je Platz, hit = was den Schlitten aufhält
export function slide(r, dir) {
  let [row, col] = cellOf(r.x), d = dir; const path = [], dirs = [];
  for (let k = 0; k < 40; k++) {
    const a = row + STEP[d][0], b = col + STEP[d][1], out = a < 0 || b < 0 || a >= N || b >= N, x = a * N + b, hit = out ? 'edge' : at(r, x);
    if (hit) return { path, dirs, hit, x: row * N + col, dir: d };
    row = a; col = b; path.push(x); dirs.push(d); if (r.n >= 1 && BELT.includes(x)) d = 'e'; if (x === ICING) return { path, dirs, hit: 'icing', x, dir: d };
  }
  return { path, dirs, hit: 'edge', x: row * N + col, dir: d };
}
// Ist mit dieser Fahrt das nächste Ziel erreicht?
export const arrived = (r, s) => STOPS[r.n] === s.x || (r.n === 3 && s.hit === 'snowman') || (r.n === 4 && s.hit === 'king');
export const drive = (r, dir) => { const s = slide(r, dir); return { ...r, x: s.x, n: r.n + (arrived(r, s) ? 1 : 0) }; };
export const free = (r) => MEN[1 - r.man] !== r.x; // der Schneemann kann nur dorthin, wo gerade niemand steht
export const swap = (r) => free(r) ? { ...r, man: 1 - r.man } : r;
// Kürzester Weg bis zum nächsten Ziel: Liste aus 'n', 'e', 's', 'w' und 'x' für Schütteln
export function way(r, goal = r.n + 1) {
  const key = (s) => s.x * 100 + s.man * 10 + s.n, seen = new Map([[key(r), null]]), open = [{ x: r.x, man: r.man, n: r.n }];
  for (const s of open) {
    if (s.n >= goal) { const out = []; for (let k = key(s); seen.get(k); k = seen.get(k)[0]) out.unshift(seen.get(k)[1]); return out; }
    for (const m of [...DIRS, 'x']) { const t = m === 'x' ? swap(s) : drive(s, m); if (!seen.has(key(t))) { seen.set(key(t), [key(s), m]); open.push(t); } }
  }
  return null;
}
