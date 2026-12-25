// Reine Spiellogik: step(state, action) -> {s, say, fx}. Keine Darstellung, keine Zufallswerte.
export const VERSION = 2;
export const QUESTIONS = ['where', 'saw', 'said'];
export const PROOF = { where: 'tracks', saw: 'king', said: 'file' }; // widerlegt die jeweilige Behauptung
export const DUEL = ['hard', 'jumper', 'hard', 'married', 'jumper', 'married'];
export const REMARKS = ['hard', 'jumper', 'married'];
export const TWISTS = { hard2: 'hard', jumper2: 'jumper' };
export const FLOPS = ['um', 'xmas'];
export const EVIDENCE = ['tracks', 'file', 'king', 'statement', 'map'];
export const CASE = ['tracks', 'statement', 'map']; // passen nur auf die Täterin
export const CLUES = ['tracks', 'file', 'king'];
export const SPOTS = {
  square: ['tracks', 'moon', 'ice', 'oven', 'king', 'camel', 'snowman', 'santa', 'tree', 'door', 'rentier'],
  snow: ['snowman', 'elf', 'santa', 'rentier'],
  aunt: ['aunt', 'chair', 'santa', 'tea', 'rentier'],
};
const SCENES = ['title', 'square', 'snow', 'aunt', 'finale', 'end'];

export const fresh = () => ({
  v: VERSION, scene: 'title', intro: false, shakes: 0, moon: false, ice: 0,
  evidence: [], gudrun: [], coldN: 0,
  snow: { lamp: 0, warm: 0, melt: 0, puddle: false, got: [], claim: false, rebuilt: false },
  duel: { found: false, known: [], score: 0, turn: 0, line: 'hard' },
  proof: [],
});

const list = (a, all) => Array.isArray(a) && a.every((x) => all.includes(x)) && new Set(a).size === a.length;
const int = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
const bool = (...a) => a.every((x) => typeof x === 'boolean');
export function valid(s) {
  return !!s && s.v === VERSION && SCENES.includes(s.scene) && int(s.shakes, 1e9) && int(s.ice, 2) && int(s.coldN, 1e9) && bool(s.intro, s.moon)
    && list(s.evidence, EVIDENCE) && list(s.gudrun, ['square', 'snow', 'aunt']) && list(s.proof, CASE)
    && !!s.snow && int(s.snow.lamp, 3) && int(s.snow.warm, 1) && int(s.snow.melt, 4) && list(s.snow.got, QUESTIONS) && s.snow.got.every((q, i) => q === QUESTIONS[i]) && bool(s.snow.puddle, s.snow.claim, s.snow.rebuilt)
    && !!s.duel && bool(s.duel.found) && list(s.duel.known, REMARKS) && int(s.duel.score, 99) && int(s.duel.turn, 1e9)
    && (REMARKS.includes(s.duel.line) || s.duel.line in TWISTS);
}

// Spielstand des ersten Prototyps (Fassung 1) ohne Neustart weiterführen. Unbekanntes bleibt unverändert und fällt bei valid() durch.
export function migrate(o) {
  if (!o || o.v !== 1 || !o.snow || !o.duel || !Array.isArray(o.snow.got) || !Array.isArray(o.duel.known) || !Array.isArray(o.evidence)) return o;
  const n = fresh(), late = ['aunt', 'finale', 'end'].includes(o.scene), known = o.duel.known.filter((k) => REMARKS.includes(k)), twist = o.duel.line in TWISTS;
  return { ...n, scene: o.scene, intro: !!o.intro, shakes: o.shakes, moon: !!o.moon, ice: o.ice === 2 ? 2 : 0, evidence: o.evidence, gudrun: o.gudrun, coldN: o.coldN,
    snow: { ...n.snow, lamp: o.snow.lamp, melt: o.snow.melt, puddle: !!o.snow.puddle, rebuilt: !!o.snow.rebuilt, warm: o.snow.got.length ? 1 : 0, got: late ? [...QUESTIONS] : QUESTIONS.slice(0, Math.min(2, o.snow.got.length)) },
    duel: { found: o.duel.turn > 0 || twist, known, score: Math.min(o.duel.score, twist ? 3 : 2), turn: o.duel.turn, line: twist || REMARKS.includes(o.duel.line) ? o.duel.line : 'married' },
    proof: o.scene === 'end' ? [...CASE] : [] };
}

export const injuries = (s) => Math.min(6, Math.max(0, ['square', 'snow', 'aunt', 'finale', 'end'].indexOf(s.scene)) + s.shakes);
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
    if (!s.intro) { s.intro = true; const k = { square: 'sq.intro', snow: 'sn.intro', aunt: 'au.intro', finale: 'fin.intro' }[s.scene]; if (k) say.push(k); }
    return { s, say, fx };
  }

  if (a.type === 'shake') {
    if (!['square', 'snow', 'aunt'].includes(s.scene)) return { s, say, fx };
    s.shakes++; fx.push('shake');
    if (s.scene === 'snow') {
      if (s.snow.puddle || s.snow.melt > 0) {
        say.push(s.snow.puddle ? 'sn.rebuilt' : 'sn.cool'); if (s.snow.puddle) s.snow.rebuilt = true;
        s.snow.puddle = false; s.snow.melt = 0; fx.push('snowman');
      }
      s.snow.warm = 0;
    }
    if (s.shakes <= 3) say.push('sh.' + s.shakes);
    else if (!say.length && s.shakes % 3 === 0) say.push('sh.n');
    if (s.shakes === 3) fx.push('letter');
    if (s.scene === 'square' && s.ice < 2) { s.ice++; fx.push('ice'); say.push('sq.slid' + s.ice); }
    if (s.scene === 'aunt' && !s.duel.found) { s.duel.found = true; say.push('au.mapout'); }
    return { s, say, fx };
  }

  if (a.type === 'tap') {
    if (a.id === 'gudrun') {
      if (!SPOTS[s.scene]) return { s, say, fx };
      if (!s.gudrun.includes(s.scene)) s.gudrun.push(s.scene);
      say.push('gu.' + s.scene); return { s, say, fx };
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

  if (a.type === 'prove' && s.scene === 'finale' && s.intro && EVIDENCE.includes(a.e) && !s.proof.includes(a.e)) {
    say.push('fin.' + a.e); if (!CASE.includes(a.e)) { fx.push('sour'); return { s, say, fx }; }
    s.proof.push(a.e); fx.push('hit', 'sneak');
    if (s.proof.length === 3) { say.push('fin'); go('end'); }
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
  return null;
}
