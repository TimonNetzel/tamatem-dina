// Reine Spiellogik: step(state, action) -> {s, say, fx}. Keine Darstellung, keine Zufallswerte.
export const VERSION = 1;
export const QUESTIONS = ['where', 'saw', 'said'];
export const NEEDED_HEAT = { where: 1, saw: 2, said: 2 };
export const DUEL = ['hard', 'jumper', 'hard', 'married', 'jumper', 'tired', 'married', 'changed', 'tired', 'changed'];
export const TWISTS = { hard2: 'hard', jumper2: 'jumper' };
export const FLOPS = ['um', 'xmas'];
export const EVIDENCE = ['tracks', 'file', 'king', 'statement', 'map'];
export const SPOTS = {
  square: ['tracks', 'moon', 'ice', 'oven', 'king', 'camel', 'snowman', 'santa', 'tree', 'door', 'rentier'],
  snow: ['snowman', 'elf', 'santa', 'rentier'],
  aunt: ['aunt', 'santa', 'tea', 'rentier'],
};
const SCENES = ['title', 'square', 'snow', 'aunt', 'finale', 'end'];

export const fresh = () => ({
  v: VERSION, scene: 'title', intro: false, shakes: 0, moon: false, ice: 0,
  evidence: [], gudrun: [], coldN: 0,
  snow: { lamp: 0, melt: 0, puddle: false, got: [], rebuilt: false },
  duel: { known: [], score: 0, turn: 0, line: 'hard' },
});

export function valid(s) {
  const list = (a, all) => Array.isArray(a) && a.every((x) => all.includes(x)) && new Set(a).size === a.length;
  const int = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
  return !!s && s.v === VERSION && SCENES.includes(s.scene) && int(s.shakes, 1e9) && int(s.ice, 2) && int(s.coldN, 1e9)
    && list(s.evidence, EVIDENCE) && list(s.gudrun, ['square', 'snow', 'aunt'])
    && !!s.snow && int(s.snow.lamp, 3) && int(s.snow.melt, 4) && list(s.snow.got, QUESTIONS)
    && !!s.duel && list(s.duel.known, DUEL) && int(s.duel.score, 99) && int(s.duel.turn, 1e9)
    && (DUEL.includes(s.duel.line) || s.duel.line in TWISTS);
}

export const injuries = (s) => Math.min(6, Math.max(0, ['square', 'snow', 'aunt', 'finale', 'end'].indexOf(s.scene)) + s.shakes);
// Ausreden werden weniger, je mehr Dina gelernt hat (höchstens fünf Antworten, passt aufs Handy).
export const answers = (s) => { const n = s.duel.known.length; return [...s.duel.known, ...FLOPS.slice(0, n >= 5 ? 0 : n >= 3 ? 1 : 2)]; };

export function step(state, a) {
  const s = structuredClone(state);
  const say = [], fx = [];
  const find = (e) => { if (!s.evidence.includes(e)) { s.evidence.push(e); fx.push('evidence:' + e); return true; } return false; };
  const go = (scene) => { s.scene = scene; s.intro = false; fx.push('goto:' + scene); };
  const squareDone = () => { if (['tracks', 'file', 'king'].every((e) => s.evidence.includes(e))) { say.push('sq.done'); go('snow'); } };

  if (a.type === 'start') { if (s.scene === 'title') go('square'); return { s, say, fx }; }

  if (a.type === 'intro') {
    if (!s.intro) {
      s.intro = true;
      if (s.scene === 'square') say.push('sq.intro');
      if (s.scene === 'snow') say.push('sn.intro');
      if (s.scene === 'aunt') say.push('au.intro');
      if (s.scene === 'finale') { say.push('fin'); go('end'); }
    }
    return { s, say, fx };
  }

  if (a.type === 'shake') {
    if (!['square', 'snow', 'aunt'].includes(s.scene)) return { s, say, fx };
    s.shakes++; fx.push('shake');
    if (s.scene === 'snow' && (s.snow.puddle || s.snow.melt > 0)) {
      say.push(s.snow.puddle ? 'sn.rebuilt' : 'sn.cool');
      if (s.snow.puddle) s.snow.rebuilt = true;
      s.snow.puddle = false; s.snow.melt = 0; fx.push('snowman');
    }
    if (s.shakes <= 3) say.push('sh.' + s.shakes);
    else if (!say.length && s.shakes % 3 === 0) say.push('sh.n');
    if (s.shakes === 3) fx.push('letter');
    if (s.scene === 'square' && s.ice < 2) {
      const asked = s.ice === 1; s.ice = 2; fx.push('ice');
      if (asked) { find('file'); say.push('sq.file'); squareDone(); } else say.push('sq.slid');
    }
    return { s, say, fx };
  }

  if (a.type === 'tap') {
    if (a.id === 'gudrun') {
      if (!s.gudrun.includes(s.scene)) s.gudrun.push(s.scene);
      say.push('gu.' + s.scene); return { s, say, fx };
    }
    if (s.scene === 'square') {
      if (a.id === 'moon') { if (s.moon) say.push('sq.moon2'); else { s.moon = true; fx.push('moon'); say.push('sq.moon'); } }
      else if (a.id === 'tracks') { if (!s.moon) say.push('sq.tracks0'); else if (find('tracks')) say.push('sq.tracks'); else say.push('sq.tracks2'); }
      else if (a.id === 'ice') {
        if (s.ice === 0) { s.ice = 1; say.push('sq.ice'); } else if (s.ice === 1) say.push('sq.ice1');
        else if (find('file')) say.push('sq.file'); else say.push('sq.file2');
      } else if (a.id === 'king') say.push(find('king') ? 'sq.king' : 'sq.king2');
      else if (SPOTS.square.includes(a.id)) say.push('sq.' + a.id);
      if (['tracks', 'ice', 'king'].includes(a.id)) squareDone();
    } else if (s.scene === 'snow' && SPOTS.snow.includes(a.id)) say.push('sn.' + (a.id === 'snowman' && s.snow.puddle ? 'puddle2' : a.id));
    else if (s.scene === 'aunt' && SPOTS.aunt.includes(a.id)) say.push('au.' + a.id);
    return { s, say, fx };
  }

  if (a.type === 'lamp' && s.scene === 'snow') { s.snow.lamp = Math.max(0, Math.min(3, a.level | 0)); fx.push('lamp'); return { s, say, fx }; }

  if (a.type === 'ask' && s.scene === 'snow' && QUESTIONS.includes(a.q) && !s.snow.puddle && !s.snow.got.includes(a.q)) {
    const w = s.snow, need = NEEDED_HEAT[a.q];
    if (w.lamp < need) { say.push('sn.cold' + (s.coldN++ % 3)); return { s, say, fx }; }
    if (w.lamp > need) { say.push('sn.hot.' + a.q); w.melt += 2; } else { say.push('sn.warm.' + a.q); w.got.push(a.q); w.melt += 1; }
    w.melt = Math.min(4, w.melt); fx.push('snowman');
    if (w.got.length === 3) { find('statement'); say.push('sn.outro'); go('aunt'); }
    else if (w.melt >= 4) { w.puddle = true; say.push('sn.puddle'); }
    return { s, say, fx };
  }

  if (a.type === 'answer' && s.scene === 'aunt' && answers(s).includes(a.key)) {
    const d = s.duel, twist = TWISTS[d.line];
    if (twist) {
      if (a.key !== twist) { say.push('du.think'); fx.push('sour'); return { s, say, fx }; }
      fx.push('hit');
      if (d.line === 'hard2') { d.line = 'jumper2'; say.push('du.ok3'); } else { find('map'); say.push('au.outro'); go('finale'); }
      return { s, say, fx };
    }
    if (a.key === d.line) { d.score++; fx.push('hit'); say.push('du.ok' + ((d.score - 1) % 3)); }
    else { fx.push('sour'); if (d.known.includes(d.line)) say.push('du.wrong'); else { d.known.push(d.line); say.push('du.teach.' + d.line); } }
    d.turn++;
    if (d.score >= 3 && d.known.includes('hard') && d.known.includes('jumper')) { d.line = 'hard2'; say.push('du.turn'); }
    else d.line = DUEL[d.turn % DUEL.length];
    return { s, say, fx };
  }
  return { s, say, fx };
}

// Nächstes offenes Teilziel für Hinweise.
export function goal(s) {
  if (s.scene === 'square') {
    if (!s.evidence.includes('tracks')) return 'tracks';
    if (!s.evidence.includes('file')) return 'file';
    return 'king';
  }
  if (s.scene === 'snow') return s.snow.puddle ? 'puddle' : 'snow';
  if (s.scene === 'aunt') return s.duel.line in TWISTS ? 'twist' : 'duel';
  return null;
}
