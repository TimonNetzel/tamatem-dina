// Reine Spiellogik: step(state, action) -> {s, say, fx}. Keine Darstellung, keine Zufallswerte.
import { PARTS, trace } from './chain.js';
import * as V from './slide.js';
import * as X from './links.js';
export const VERSION = 7;
export const QUESTIONS = ['where', 'saw', 'said'];
export const PROOF = { where: 'tracks', saw: 'king', said: 'file' }; // widerlegt die jeweilige Behauptung
export const DUEL = ['hard', 'jumper', 'hard', 'married', 'jumper', 'married'];
export const REMARKS = ['hard', 'jumper', 'married'];
export const TWISTS = { hard2: 'hard', jumper2: 'jumper' };
export const FLOPS = ['um', 'xmas'];
export const BOARD = ['tracks', 'file', 'king', 'statement', 'map']; // steht im Finale zur Wahl
export const EVIDENCE = [...BOARD, 'slip', 'witness', 'print'];
export const CASE = ['tracks', 'statement', 'map']; // passen nur auf die Täterin
export const CLUES = ['tracks', 'file', 'king'];
// Kanzlei: acht Schubladen in Bildreihenfolge, oben vier, unten vier. Zwei der drei Antworten sind gelogen.
export const DRAWERS = [['top', 'star', 'red'], ['top', 'heart', 'white'], ['top', 'heart', 'red'], ['top', 'star', 'white'], ['bottom', 'star', 'white'], ['bottom', 'heart', 'red'], ['bottom', 'heart', 'white'], ['bottom', 'star', 'red']];
export const TOPICS = ['row', 'sign', 'color'];
export const SAID = { row: 'bottom', sign: 'heart', color: 'red' }, LIES = ['row', 'color'];
export const RIGHT = 1;
export const FIXES = ['bandage', 'snow', 'icing', 'wax'];
// Kamin: Klappen oben links, oben rechts, unten links, unten rechts; wohin sie führen, verrät nur, was davor liegt
export const FLAPS = ['snow', 'square', 'aunt', 'office'], PILE = ['steps', 'shake', 'away', 'fall']; // PILE: so liegen die vier Bildsteine unten
export const NIGHT = ['shake', 'fall', 'steps', 'away']; // so war es: alles wackelt, der Stern fällt, sie kommt zu Fuß, sie fliegt
const PASSED = { foreman: 1, lawyer: 2, aunt: 3, snowman: 4, king: 5, camel: 5 }; // ab diesem Ziel reden sie anders
export const slip = (order) => order.findIndex((k, i) => k !== NIGHT[i]); // erster falscher Stein, -1 wenn alles stimmt
export const SPOTS = {
  square: ['tracks', 'moon', 'ice', 'oven', 'king', 'camel', 'snowman', 'santa', 'tree', 'door', 'rentier'],
  snow: ['snowman', 'elf', 'santa', 'rentier'],
  aunt: ['aunt', 'chair', 'santa', 'tea', 'rentier'],
  office: ['door', 'window', 'roof', 'santa', 'rentier'], // vor dem Haus
  room: ['lawyer', 'drawers', 'diploma', 'santa', 'rentier'], // nach dem Abheben des Dachs
  factory: ['board', 'parcels', 'foreman', 'santa', 'switch', 'rentier'],
  chimney: ['santa', 'fire', 'sleigh', 'rentier'], // voller Ruß
  ride: ['sign', 'chimney', 'santa', 'rentier'], // auf dem Dach
  valley: ['foreman', 'lawyer', 'aunt', 'snowman', 'king', 'camel', 'oven', 'tree', 'santa', 'rentier'], // im vereisten Tal
  eve: ['tree', 'king', 'camel', 'snowman', 'santa', 'clock', 'moon', 'print', 'door', 'rentier'], // Heiligabend am Baum
  late: ['tree', 'gudrun', 'king', 'camel', 'snowman', 'santa', 'clock', 'print', 'door', 'rentier'], // nach Mitternacht ohne Mond, dafür mit Gudrun: Sie versteckt sich nicht mehr
  feast: ['gudrun', 'aunt', 'king', 'camel', 'snowman', 'santa', 'lawyer', 'foreman', 'elf', 'bucket', 'tree', 'print', 'door', 'rentier'], // das Fest
  shaft: ['f0', 'f1', 'f2', 'f3', 'santa', 'fire', 'sleigh', 'rentier'], // nachdem der Ruß gefallen ist
};
export const HIDDEN = ['square', 'snow', 'aunt', 'office', 'factory', 'chimney', 'ride', 'eve']; // hier steht Gudrun verkleidet
const SCENES = ['title', 'square', 'snow', 'aunt', 'finale', 'office', 'factory', 'chimney', 'ride', 'eve', 'feast', 'end'];
const CLOSING = ['eve', 'feast', 'end'], from = (k) => SCENES.slice(SCENES.indexOf(k)); // from: diese Szene und alle danach
// Heiligabend: Wer oder was redet in welchem Abschnitt anders? Abschnitte: 0 Kette, 1 Abdruck, 2 Speisekarte, 3 Stern, 4 Wahl
const EVE = [{}, { snowman: 'who', king: 'who', camel: 'who', santa: 'who', rentier: 'who', tree: 'who', door: 'who' }, { clock: 'menu', print: 'late' }, { clock: 'late', santa: 'late', print: 'late' }, { clock: 'late', santa: 'late', print: 'late', king: 'late', tree: 'late' }];
export const WAYS = ['south', 'aunt', 'duty'];
export const inside = (s) => s.office.roof === 2;
export const rolling = (s) => s.ride.at === 3; // der Schlitten ist unterwegs
export const BUMPS = ['edge', 'foreman', 'lawyer', 'aunt', 'oven', 'hut', 'lot', 'tree', 'house', 'snowman', 'king', 'camel', 'belt', 'man']; // Zwischenfälle, die nur beim ersten Mal kommentiert werden
export const spotsOf = (s) => SPOTS[s.scene === 'eve' && s.eve.at > 2 ? 'late' : s.scene === 'ride' && rolling(s) ? 'valley' : s.scene === 'office' && inside(s) ? 'room' : s.scene === 'chimney' && s.chimney.at ? 'shaft' : s.scene];

export const fresh = () => ({
  v: VERSION, scene: 'title', intro: false, shakes: 0, moon: false, ice: 0,
  evidence: [], gudrun: [], coldN: 0,
  snow: { lamp: 0, warm: 0, melt: 0, puddle: false, got: [], claim: false, rebuilt: false },
  duel: { found: false, known: [], score: 0, turn: 0, line: 'hard' },
  proof: [],
  office: { roof: 0, dirty: false, asked: [], file: false, dirtyN: 0 }, // roof: 0 fest, 1 lose, 2 abgehoben
  factory: { open: false, set: ['', '', ''], label: false, runs: 0 }, // open: Turm umgefallen, set: Teile auf den Plätzen 1 bis 3, label: richtiges Etikett klebt
  chimney: { at: 0, steps: [] }, // at: 0 voller Ruß, 1 Butter suchen, 2 Butter hart, 3 Butter läuft, 4 Steine ordnen, 5 oben am Rand, 6 draußen; steps: eingesetzte Steine von unten nach oben
  ride: { at: 0, x: V.START, dir: 's', man: 0, n: 0, seen: [] }, // at: 0 Schild verschneit, 1 Schild frei, 2 Wachtmeister im Geschirr, 3 unterwegs; x: Platz im Tal, dir: Blickrichtung, man: Platz des Schneemanns, n: erreichte Ziele
  eve: { at: 0, hooks: Array(8).fill(''), lit: [false, false, false, false], sel: 0, way: '' }, // at: siehe EVE; hooks: je Zweig zwei Haken; lit: dieser Zweig hat das Schütteln überstanden; sel: gewählter Zweig; way: wie es mit Gudrun weitergeht
});

const list = (a, all) => Array.isArray(a) && a.every((x) => all.includes(x)) && new Set(a).size === a.length;
const int = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
const bool = (...a) => a.every((x) => typeof x === 'boolean');
export function valid(s) {
  return !!s && s.v === VERSION && SCENES.includes(s.scene) && int(s.shakes, 1e9) && int(s.ice, 2) && int(s.coldN, 1e9) && bool(s.intro, s.moon)
    && list(s.evidence, EVIDENCE) && list(s.gudrun, HIDDEN) && list(s.proof, CASE)
    && !!s.snow && int(s.snow.lamp, 3) && int(s.snow.warm, 1) && int(s.snow.melt, 4) && list(s.snow.got, QUESTIONS) && s.snow.got.every((q, i) => q === QUESTIONS[i]) && bool(s.snow.puddle, s.snow.claim, s.snow.rebuilt)
    && !!s.duel && bool(s.duel.found) && list(s.duel.known, REMARKS) && int(s.duel.score, 99) && int(s.duel.turn, 1e9)
    && (REMARKS.includes(s.duel.line) || s.duel.line in TWISTS)
    && !!s.office && int(s.office.roof, 2) && bool(s.office.dirty, s.office.file) && list(s.office.asked, TOPICS) && int(s.office.dirtyN, 1e9)
    && (inside(s) || (!s.office.asked.length && !s.office.dirty)) && (!s.office.file || s.office.asked.length === 3) && (!from('factory').includes(s.scene) || (s.office.file && s.evidence.includes('slip')))
    && !!s.factory && bool(s.factory.open, s.factory.label) && int(s.factory.runs, 1e9) && Array.isArray(s.factory.set) && s.factory.set.length === 3 && s.factory.set.every((k) => k === '' || PARTS.includes(k))
    && (s.factory.open || (s.factory.set.every((k) => !k) && !s.factory.runs)) && (!s.factory.label || (s.factory.open && trace(s.factory.set).why === 'right')) && (!from('chimney').includes(s.scene) || s.factory.label)
    && !!s.chimney && int(s.chimney.at, 6) && list(s.chimney.steps, NIGHT) && s.chimney.steps.length < 4 && (s.chimney.at === 4 || !s.chimney.steps.length)
    && from('ride').includes(s.scene) === (s.chimney.at === 6) && (!s.chimney.at || from('chimney').includes(s.scene)) && (s.chimney.at >= 5) === s.evidence.includes('witness')
    && !!s.ride && int(s.ride.at, 3) && int(s.ride.x, 35) && V.DIRS.includes(s.ride.dir) && int(s.ride.man, 1) && int(s.ride.n, 6) && list(s.ride.seen, BUMPS) && !V.at(s.ride, s.ride.x)
    && (s.ride.at === 3 || (s.ride.x === V.START && !s.ride.n && !s.ride.man && !s.ride.seen.length)) && (!s.ride.at || from('ride').includes(s.scene)) && CLOSING.includes(s.scene) === (s.ride.n === 6) && (s.ride.n >= 4) === s.evidence.includes('print')
    && !!s.eve && int(s.eve.at, 4) && int(s.eve.sel, 3) && X.sound(s.eve) && (s.eve.at > 0) === s.eve.lit.every(Boolean) && (CLOSING.includes(s.scene) || s.eve.hooks.every((e) => !e))
    && (s.eve.way === '' || (WAYS.includes(s.eve.way) && s.eve.at === 4)) && ['feast', 'end'].includes(s.scene) === (s.eve.way !== '');
}

// Ältere Spielstände ohne Neustart weiterführen. Unbekanntes bleibt unverändert und fällt bei valid() durch.
export const migrate = (o) => eve(ride(chimney(factory(office(prototype(o))))));
// Fassung 6 endete am Baum mit acht freien Haken: Dort geht es jetzt weiter.
function eve(o) {
  if (!o || o.v !== 6) return o;
  return { ...o, v: VERSION, scene: o.scene === 'end' ? 'eve' : o.scene, intro: o.scene === 'end' ? false : o.intro, eve: fresh().eve };
}
// Fassung 5 endete nach dem Kamin: Wer dort war, steht jetzt auf dem Dach vor dem Schlitten.
function ride(o) {
  if (!o || o.v !== 5) return o;
  return { ...o, v: 6, scene: o.scene === 'end' ? 'ride' : o.scene, intro: o.scene === 'end' ? false : o.intro, ride: fresh().ride };
}
// Fassung 4 endete nach der Geschenkefabrik: Wer dort war, steht jetzt vor dem Kamin.
function chimney(o) {
  if (!o || o.v !== 4) return o;
  return { ...o, v: 5, scene: o.scene === 'end' ? 'chimney' : o.scene, intro: o.scene === 'end' ? false : o.intro, chimney: fresh().chimney };
}
// Fassung 3 endete nach der Kanzlei: Wer dort war, steht jetzt in der Geschenkefabrik.
function factory(o) {
  if (!o || o.v !== 3) return o;
  return { ...o, v: 4, scene: o.scene === 'end' ? 'factory' : o.scene, intro: o.scene === 'end' ? false : o.intro, factory: fresh().factory };
}
// Fassung 2 endete nach dem Finale: Wer dort war, steht jetzt vor der Kanzlei.
function office(o) {
  if (!o || o.v !== 2) return o;
  return { ...o, v: 3, scene: o.scene === 'end' ? 'office' : o.scene, intro: o.scene === 'end' ? false : o.intro, proof: o.scene === 'end' ? [...CASE] : o.proof, office: fresh().office };
}
// Fassung 1: erster Prototyp
function prototype(o) {
  if (!o || o.v !== 1 || !o.snow || !o.duel || !Array.isArray(o.snow.got) || !Array.isArray(o.duel.known) || !Array.isArray(o.evidence)) return o;
  const n = fresh(), late = ['aunt', 'finale', 'end'].includes(o.scene), known = o.duel.known.filter((k) => REMARKS.includes(k)), twist = o.duel.line in TWISTS;
  return { ...n, v: 2, scene: o.scene, intro: !!o.intro, shakes: o.shakes, moon: !!o.moon, ice: o.ice === 2 ? 2 : 0, evidence: o.evidence, gudrun: o.gudrun, coldN: o.coldN,
    snow: { ...n.snow, lamp: o.snow.lamp, melt: o.snow.melt, puddle: !!o.snow.puddle, rebuilt: !!o.snow.rebuilt, warm: o.snow.got.length ? 1 : 0, got: late ? [...QUESTIONS] : QUESTIONS.slice(0, Math.min(2, o.snow.got.length)) },
    duel: { found: o.duel.turn > 0 || twist, known, score: Math.min(o.duel.score, twist ? 3 : 2), turn: o.duel.turn, line: twist || REMARKS.includes(o.duel.line) ? o.duel.line : 'married' },
    proof: o.scene === 'end' ? [...CASE] : [] };
}

// Kugelauswahl: Wie weit ist jemand, und wie sieht der Beginn einer schon erreichten Kugel aus?
export const GLOBES = ['square', 'snow', 'aunt', 'finale', 'office', 'factory', 'chimney', 'ride', 'eve'];
export function reach(s) {
  const o = s.office, f = s.factory, d = s.duel, i = ['feast', 'end'].includes(s.scene) ? GLOBES.length : GLOBES.indexOf(s.scene); if (i < 0) return -1;
  const part = { square: () => s.evidence.length * 4 + s.moon + s.ice, snow: () => s.snow.got.length * 2 + s.snow.claim, aunt: () => d.found + d.known.length + d.score + (d.line === 'hard2' ? 10 : d.line === 'jumper2' ? 20 : 0), finale: () => s.proof.length, office: () => o.roof * 10 + o.asked.length + (o.file ? 5 : 0), factory: () => (f.open ? 1 : 0) + (f.label ? 5 : 0), chimney: () => s.chimney.at * 5, ride: () => s.ride.at * 5 + s.ride.n * 10, eve: () => s.eve.at * 10 + s.eve.lit.filter(Boolean).length, feast: () => 0, end: () => 1 }[s.scene]();
  return i * 1000 + part;
}
export function enter(scene, far) { // frischer Beginn dieser Kugel, mit allem, was man davor gelöst haben muss
  const s = fresh(), i = GLOBES.indexOf(scene), n = (k) => i > GLOBES.indexOf(k); s.scene = scene; s.gudrun = [...far.gudrun]; if (i > 0) s.shakes = far.shakes;
  if (n('square')) { s.moon = true; s.ice = 2; s.evidence = [...CLUES]; }
  if (n('snow')) { s.snow.lamp = 2; s.snow.got = [...QUESTIONS]; s.evidence.push('statement'); }
  if (n('aunt')) { s.duel = { found: true, known: [...REMARKS], score: 3, turn: 6, line: 'jumper2' }; s.evidence.push('map'); }
  if (n('finale')) s.proof = [...CASE];
  if (n('office')) { s.office = { ...s.office, roof: 2, asked: [...TOPICS], file: true }; s.evidence.push('slip'); }
  if (n('factory')) s.factory = { open: true, set: ['ramp', 'spring', 'belt'], label: true, runs: 1 };
  if (n('chimney')) { s.chimney = { at: 6, steps: [] }; s.evidence.push('witness'); }
  if (n('ride')) { s.ride = { ...s.ride, at: 3, x: V.STOPS[5], dir: 'e', n: 6 }; s.evidence.push('print'); }
  return s;
}
// Noch einmal vor der Wahl, wie es mit Gudrun weitergeht
export const rethink = (s) => ({ ...structuredClone(s), scene: 'eve', intro: true, eve: { ...structuredClone(s.eve), way: '' } });

// Ab der Kanzlei immer genau ein Verband mehr als in der Kugel davor
export const injuries = (s) => { const i = ['square', 'snow', 'aunt', 'finale'].indexOf(s.scene); const late = { office: 1, factory: 2, chimney: 3, ride: 4, eve: 5 }[s.scene]; return ['feast', 'end'].includes(s.scene) ? 0 /* geheilt: die Verbände hängen am Baum */ : late ? Math.min(6, 3 + s.shakes) + late : Math.min(6, Math.max(0, i) + s.shakes); };
export const ready = (s) => CLUES.every((e) => s.evidence.includes(e));
// -1 bereift, 0 genau richtig, 1 tropft. Wer redet, wird warm und braucht danach weniger Lampe.
export const temper = (s) => Math.sign(s.snow.lamp + s.snow.warm - 2);
export const question = (s) => QUESTIONS[s.snow.got.length];
// Gelernte Antworten, dazu die Rückfrage (solange die Bemerkung neu ist) und ein bis zwei Ausreden: höchstens fünf.
export function answers(s) {
  const d = s.duel, k = d.known; if (d.line in TWISTS) return [...k];
  return [...k, ...(k.includes(d.line) ? [] : ['ask']), ...FLOPS.slice(0, k.length > 1 ? 1 : 2)];
}

export function step(state, a) {
  const s = structuredClone(state);
  const say = [], fx = [];
  const find = (e) => { if (!s.evidence.includes(e)) { s.evidence.push(e); fx.push('evidence:' + e); return true; } return false; };
  const go = (scene) => { s.scene = scene; s.intro = false; fx.push('goto:' + scene); };
  const clue = (e, first, again) => { if (find(e)) { say.push(first); if (ready(s)) say.push('sq.ready'); } else say.push(again); };

  if (a.type === 'start') { if (s.scene === 'title') go('square'); return { s, say, fx }; }

  if (a.type === 'intro') {
    if (!s.intro) { s.intro = true; const k = { square: 'sq.intro', snow: 'sn.intro', aunt: 'au.intro', finale: 'fin.intro', office: inside(s) ? 'of.room' : 'of.intro', factory: 'fa.intro', chimney: 'ch.intro', ride: rolling(s) ? 'va.intro' : 'sl.intro', eve: 'ev.intro' }[s.scene]; if (k) say.push(k); if (s.scene === 'feast') say.push('fe.intro', 'fe.' + s.eve.way, 'fe.hold'); if (k === 'of.room') s.office.dirty = true; }
    return { s, say, fx };
  }

  if (a.type === 'shake') {
    if (!HIDDEN.includes(s.scene) && !(s.scene === 'feast' && s.intro) && s.scene !== 'end') return { s, say, fx };
    s.shakes++; fx.push('shake'); if (s.scene === 'end') return { s, say, fx }; // am Schluss darf man einfach nur schneien lassen
    if (s.scene === 'feast') { say.push('fe.last'); go('end'); return { s, say, fx }; }
    if (s.scene === 'snow') {
      if (s.snow.puddle || s.snow.melt > 0) {
        say.push(s.snow.puddle ? 'sn.rebuilt' : 'sn.cool'); if (s.snow.puddle) s.snow.rebuilt = true;
        s.snow.puddle = false; s.snow.melt = 0; fx.push('snowman');
      }
      s.snow.warm = 0;
    }
    if (s.shakes <= 3) say.push('sh.' + s.shakes);
    else if (!say.length && s.shakes % 3 === 0 && !['factory', 'chimney', 'ride', 'eve'].includes(s.scene)) say.push('sh.n');
    if (s.shakes === 3) fx.push('letter');
    if (s.scene === 'square' && s.ice < 2) { s.ice++; fx.push('ice'); say.push('sq.slid' + s.ice); }
    if (s.scene === 'aunt' && !s.duel.found) { s.duel.found = true; say.push('au.mapout'); }
    if (s.scene === 'office') {
      const o = s.office; if (o.roof === 0) { o.roof = 1; say.push('of.crack'); }
      else if (o.file) say.push('of.armshake'); else if (o.dirty) { o.dirty = false; if (o.asked.length < 3) say.push('of.clean'); }
    }
    if (s.scene === 'factory') { // der Stoß wirft beim ersten Mal den Turm um und setzt danach jedes Mal die Kugel in Gang
      const f = s.factory; if (f.label) say.push('fa.loose'); else if (!f.open) { f.open = true; say.push('fa.open'); }
      else { f.runs++; const t = trace(f.set); say.push('fa.' + t.why + (t.why === 'gap' ? t.stop : '')); f.label = t.why === 'right'; fx.push(f.label ? 'won' : 'lost'); }
    }
    if (s.scene === 'chimney') { // erst fällt der Ruß, dann rutscht der gebutterte Sack heraus, zuletzt der Mann
      const c = s.chimney; if (c.at === 0) { c.at = 1; say.push('ch.open'); } else if (c.at === 3) { c.at = 4; say.push('ch.slip'); } else if (c.at === 5) { c.at = 6; say.push('ch.out'); go('ride'); }
      else if (c.at === 4) { c.steps = []; say.push('ch.again'); } else say.push('ch.stuck');
    }
    if (state.scene === 'ride') { // auf dem Dach rutscht der Schnee vom Schild; im Tal zerfällt der Schneemann und schneit auf seinem anderen Platz wieder an
      const r = s.ride; if (r.at === 0) { r.at = 1; say.push('sl.snow'); } else if (r.at < 3) say.push('sl.again');
      else if (!V.free(r)) say.push('va.taken'); else { r.man = 1 - r.man; if (!r.seen.includes('man')) { r.seen.push('man'); say.push('va.man'); } }
    }
    if (s.scene === 'eve') { // was zusammengehört, hält; alles andere fällt in den Schnee
      const e = s.eve; if (e.at > 0) say.push(['', 'ev.answer', 'ev.clockwork', 'ev.firm', 'ev.firm'][e.at]);
      else {
        const r = X.test(e); e.hooks = r.hooks; e.lit = r.lit; for (const b of r.held) say.push('ev.ok.' + b);
        if (e.lit.every(Boolean)) { e.at = 1; e.sel = 0; say.push('ev.chain'); } else { e.sel = e.lit[e.sel] ? e.lit.indexOf(false) : e.sel; if (r.wrong) say.push('ev.no.' + r.wrong); else if (r.alone) say.push('ev.alone'); else if (!r.held.length) say.push('ev.empty'); }
        if (r.held.length || r.wrong || r.alone) fx.push(r.held.length && !r.wrong ? 'won' : 'lost');
      }
    }
    return { s, say, fx };
  }

  if (a.type === 'tap') {
    if (a.id === 'gudrun') {
      if (!SPOTS[s.scene]) return { s, say, fx };
      if (s.scene === 'feast') { say.push('fe.gudrun.' + s.eve.way); return { s, say, fx }; }
      if (s.scene === 'eve' && s.eve.at) { if (s.eve.at < 3 && !s.gudrun.includes('eve')) s.gudrun.push('eve'); say.push('ev.gudrun.' + ['', 'who', 'menu', 'star', 'way'][s.eve.at]); return { s, say, fx }; }
      if (!s.gudrun.includes(s.scene)) s.gudrun.push(s.scene);
      say.push(s.scene === 'factory' && s.factory.label ? 'fa.knock' : 'gu.' + s.scene); return { s, say, fx };
    }
    if (s.scene === 'square') {
      if (a.id === 'moon') { if (s.moon) say.push('sq.moon2'); else { s.moon = true; fx.push('moon'); say.push('sq.moon'); } }
      else if (a.id === 'tracks') { if (!s.moon) say.push('sq.tracks0'); else clue('tracks', 'sq.tracks', 'sq.tracks2'); }
      else if (a.id === 'ice') { if (s.ice < 2) say.push('sq.ice' + s.ice); else clue('file', 'sq.file', 'sq.file2'); }
      else if (a.id === 'king') clue('king', 'sq.king', 'sq.king2');
      else if (a.id === 'snowman' && ready(s)) { say.push('sq.arrest'); go('snow'); }
      else if (SPOTS.square.includes(a.id)) say.push('sq.' + a.id);
    } else if (s.scene === 'snow' && SPOTS.snow.includes(a.id)) say.push('sn.' + (a.id === 'snowman' && s.snow.puddle ? 'puddle2' : a.id));
    else if (s.scene === 'aunt' && SPOTS.aunt.includes(a.id)) say.push('au.' + (a.id === 'chair' && s.duel.found ? 'chair2' : a.id));
    else if (s.scene === 'office' && spotsOf(s).includes(a.id)) {
      if (a.id === 'roof') { if (s.office.roof === 0) say.push('of.roof0'); else { s.office.roof = 2; s.intro = false; say.push('of.roof'); fx.push('hit'); } }
      else say.push('of.' + a.id + (!inside(s) && ['santa', 'rentier'].includes(a.id) ? '0' : ''));
    } else if (s.scene === 'factory' && SPOTS.factory.includes(a.id)) {
      const f = s.factory; if (a.id === 'switch' && f.label && s.intro) { say.push('fa.glow'); go('chimney'); }
      else say.push('fa.' + a.id + (a.id === 'board' && !f.open ? '0' : a.id === 'foreman' && f.label ? '2' : ''));
    } else if (s.scene === 'chimney' && s.intro && spotsOf(s).includes(a.id)) {
      const c = s.chimney, to = /^f\d$/.test(a.id) ? FLAPS[+a.id[1]] : null;
      if (!to) say.push('ch.' + a.id + (a.id === 'santa' ? ({ 0: '0', 4: '4', 5: '5' }[c.at] || '') : ''));
      else if (c.at === 1) { if (to === 'office') { c.at = 2; say.push('ch.butter'); fx.push('hit'); } else say.push('ch.look.' + to); }
      else if (c.at === 2) { if (to === 'snow') { c.at = 3; say.push('ch.melt'); fx.push('hit'); } else { say.push('ch.warm.' + to); fx.push('sour'); } }
      else say.push('ch.later');
    } else if (s.scene === 'ride' && s.intro && spotsOf(s).includes(a.id)) {
      const r = s.ride;
      if (r.at === 3) say.push('va.' + a.id + (a.id in PASSED && r.n >= PASSED[a.id] ? '2' : ''));
      else if (a.id === 'sign' && r.at === 1) { r.at = 2; say.push('sl.tow'); fx.push('hit'); }
      else if (a.id === 'chimney' && r.at === 2) { r.at = 3; s.intro = false; say.push('sl.sack'); fx.push('goto:ride'); }
      else say.push('sl.' + a.id + (a.id === 'santa' ? '' : a.id === 'chimney' || !r.at ? '0' : ''));
    } else if (s.scene === 'eve' && s.intro && spotsOf(s).includes(a.id)) {
      const e = s.eve;
      if (e.at === 1 && a.id === 'print') { e.at = 2; say.push('ev.you'); fx.push('hit'); }
      else if (e.at === 2 && a.id === 'moon') { e.at = 3; say.push('ev.later'); fx.push('hit'); }
      else if (e.at === 3 && a.id === 'tree') { e.at = 4; say.push('ev.star'); fx.push('hit'); }
      else say.push('ev.' + a.id + (EVE[e.at][a.id] ? '.' + EVE[e.at][a.id] : ''));
    } else if (s.scene === 'feast' && s.intro && SPOTS.feast.includes(a.id)) say.push(a.id === 'aunt' ? 'fe.table' : 'fe.' + a.id); // fe.aunt gehört zum Ende bei der Tante
    return { s, say, fx };
  }

  if (a.type === 'lamp' && s.scene === 'snow') { s.snow.lamp = Math.max(0, Math.min(3, a.level | 0)); fx.push('lamp'); return { s, say, fx }; }

  if (a.type === 'ask' && s.scene === 'snow' && !s.snow.puddle && !s.snow.claim && a.q === question(s)) {
    const w = s.snow, t = temper(s);
    if (t < 0) { say.push('sn.cold' + (s.coldN++ % 3)); return { s, say, fx }; }
    fx.push('snowman');
    if (t > 0) { say.push('sn.hot.' + a.q); w.melt = Math.min(4, w.melt + 2); } else { say.push('sn.say.' + a.q); w.claim = true; w.melt = Math.min(3, w.melt + 1); }
    w.warm = 1; if (w.melt >= 4) { w.puddle = true; say.push('sn.puddle'); }
    return { s, say, fx };
  }

  if (a.type === 'show' && s.scene === 'snow' && s.snow.claim && CLUES.includes(a.e)) {
    const w = s.snow, q = question(s); if (PROOF[q] !== a.e) { say.push('sn.no.' + a.e); fx.push('sour'); return { s, say, fx }; }
    w.got.push(q); w.claim = false; say.push('sn.true.' + q); fx.push('hit');
    if (q === 'saw') w.warm = 0; // die Tür springt auf, es zieht
    if (w.got.length === 3) { find('statement'); say.push('sn.outro'); go('aunt'); }
    return { s, say, fx };
  }

  if (s.scene === 'office' && inside(s) && s.intro) {
    const o = s.office;
    if (a.type === 'quiz' && TOPICS.includes(a.q) && !o.asked.includes(a.q)) {
      if (o.dirty) { say.push('of.dirty' + (o.dirtyN++ % 2)); fx.push('sour'); return { s, say, fx }; } // alte Krümel verdecken neue
      o.asked.push(a.q); o.dirty = LIES.includes(a.q); say.push('of.ask.' + a.q); if (o.asked.length === 3) say.push('of.asked');
    }
    if (a.type === 'open' && o.asked.length === 3 && !o.file && int(a.d, 7)) {
      if (a.d !== RIGHT) { say.push('of.d' + a.d); fx.push('sour'); } else { o.file = o.dirty = true; say.push('of.file'); fx.push('hit'); }
    }
    if (a.type === 'fix' && o.file && FIXES.includes(a.with)) {
      say.push('of.fix.' + a.with); if (a.with !== 'icing') fx.push('sour'); else { o.dirty = false; find('slip'); go('factory'); }
    }
    return { s, say, fx };
  }

  // Teil auf einen Platz setzen; ohne Angabe wechselt der Platz zum nächsten Teil
  if (a.type === 'part' && s.scene === 'factory' && s.intro && s.factory.open && !s.factory.label && int(a.i, 2)) {
    const f = s.factory, all = ['', ...PARTS], k = a.k ?? all[(all.indexOf(f.set[a.i]) + 1) % 4]; if (all.includes(k)) { f.set[a.i] = k; fx.push('set'); }
    return { s, say, fx };
  }

  // Kamin: Stein einsetzen oder ab dieser Stelle wieder herausnehmen; mit dem vierten steigt er hinauf, so weit die Reihenfolge stimmt
  if (a.type === 'brick' && s.scene === 'chimney' && s.chimney.at === 4 && NIGHT.includes(a.k)) {
    const c = s.chimney, i = c.steps.indexOf(a.k); if (i >= 0) c.steps = c.steps.slice(0, i); else c.steps.push(a.k);
    if (c.steps.length < 4) { fx.push('set'); return { s, say, fx }; }
    const bad = slip(c.steps); fx.push('try:' + c.steps.join(','));
    if (bad < 0) { c.at = 5; c.steps = []; say.push('ch.climb'); find('witness'); fx.push('hit'); } else { say.push('ch.no.' + c.steps[bad]); c.steps = c.steps.slice(0, bad); fx.push('sour'); }
    return { s, say, fx };
  }

  // Schlittenfahrt: geradeaus, bis etwas im Weg steht. Wer oder was, wird beim ersten Mal kommentiert.
  if (a.type === 'drive' && s.scene === 'ride' && rolling(s) && s.intro && V.DIRS.includes(a.d)) {
    const r = s.ride, t = V.slide(r, a.d), there = V.arrived(r, t), note = (k) => { if (!r.seen.includes(k)) { r.seen.push(k); return true; } return false; };
    fx.push('drive'); if (r.n >= 1 && t.path.some((x) => V.BELT.includes(x)) && note('belt')) say.push('va.belt');
    r.x = t.x; r.dir = t.dir;
    if (there) { r.n++; if (BUMPS.includes(t.hit)) note(t.hit); fx.push('hit'); say.push('va.at.' + V.LEGS[r.n - 1]); if (r.n === 4) find('print'); if (r.n === 6) go('eve'); }
    else if (t.hit !== 'icing' && note(t.hit)) say.push('va.' + t.hit + (t.hit in PASSED && r.n >= PASSED[t.hit] ? '2' : ''));
    return { s, say, fx };
  }

  // Heiligabend: Zweig wählen, Beweis aufhängen oder abnehmen, zuletzt die Wahl für Gudrun
  if (s.scene === 'eve' && s.intro) {
    const e = s.eve; if (a.type === 'twig' && !e.at && int(a.i, 3)) { if (!e.lit[a.i]) { e.sel = a.i; fx.push('set'); } return { s, say, fx }; }
    if (a.type === 'hang' && !e.at && EVIDENCE.includes(a.e)) { const q = X.hang(e, a.e); if (q) { Object.assign(e, q); fx.push('set'); } return { s, say, fx }; }
    if (a.type === 'way' && e.at === 4 && WAYS.includes(a.k)) { e.way = a.k; say.push('ev.go.' + a.k); fx.push('hit'); go('feast'); return { s, say, fx }; }
  }

  if (a.type === 'answer' && s.scene === 'aunt' && s.duel.found && answers(s).includes(a.key)) {
    const d = s.duel, twist = TWISTS[d.line];
    if (twist) {
      if (a.key !== twist) { say.push('du.think'); fx.push('sour'); return { s, say, fx }; }
      fx.push('hit');
      if (d.line === 'hard2') { d.line = 'jumper2'; say.push('du.ok3'); } else { find('map'); say.push('au.outro'); go('finale'); }
      return { s, say, fx };
    }
    if (FLOPS.includes(a.key)) { say.push('du.' + a.key); fx.push('sour'); return { s, say, fx }; }
    if (a.key === 'ask') { d.known.push(d.line); say.push('du.teach.' + d.line); }
    else if (a.key === d.line) { d.score++; fx.push('hit'); say.push('du.ok' + ((d.score - 1) % 3)); }
    else { fx.push('sour'); say.push('du.wrong'); if (!d.known.includes(d.line)) return { s, say, fx }; }
    d.turn++;
    if (d.score >= 3 && REMARKS.every((k) => d.known.includes(k))) { d.line = 'hard2'; say.push('du.turn'); }
    else d.line = DUEL[d.turn % DUEL.length];
    return { s, say, fx };
  }

  if (a.type === 'prove' && s.scene === 'finale' && s.intro && BOARD.includes(a.e) && !s.proof.includes(a.e)) {
    say.push('fin.' + a.e); if (!CASE.includes(a.e)) { fx.push('sour'); return { s, say, fx }; }
    s.proof.push(a.e); fx.push('hit', 'sneak');
    if (s.proof.length === 3) { say.push('fin'); go('office'); }
    return { s, say, fx };
  }
  return { s, say, fx };
}

// Nächstes offenes Teilziel: Schlüssel für Zielzeile und Hinweise.
export function goal(s) {
  if (s.scene === 'square') return !s.evidence.includes('tracks') ? 'tracks' : !s.evidence.includes('file') ? 'file' : !s.evidence.includes('king') ? 'king' : 'suspect';
  if (s.scene === 'snow') return s.snow.puddle ? 'puddle' : s.snow.claim ? 'claim.' + question(s) : 'snow';
  if (s.scene === 'aunt') return !s.duel.found ? 'search' : s.duel.line in TWISTS ? 'twist' : 'duel';
  if (s.scene === 'finale') return 'case';
  if (s.scene === 'office') { const o = s.office; return !inside(s) ? 'roof' : o.file ? 'arm' : o.asked.length === 3 ? 'drawer' : o.dirty ? 'crumbs' : 'ask'; }
  if (s.scene === 'factory') return !s.factory.open ? 'tower' : s.factory.label ? 'glow' : 'chain';
  if (s.scene === 'chimney') return ['soot', 'butter', 'warm', 'slip', 'bricks', 'plop'][s.chimney.at];
  if (s.scene === 'ride') return rolling(s) ? 'to.' + V.LEGS[s.ride.n] : ['sign', 'tow', 'sack'][s.ride.at];
  if (s.scene === 'eve') return s.eve.at ? ['', 'who', 'menu', 'star', 'way'][s.eve.at] : 'q' + s.eve.sel;
  if (s.scene === 'feast') return 'last';
  return null;
}
