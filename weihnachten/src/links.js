// Beweiskette am Baum: vier Zweige mit je einer Frage und zwei Haken. Reine Regeln, gemeinsam für Ablauf, Bild und Tests.
// hooks: acht Plätze, Zweig b belegt 2b und 2b+1. Ein Zweig hält nur, wenn beide Beweise dieselbe Frage beantworten.
export const CHAIN = [['witness', 'print'], ['tracks', 'statement'], ['file', 'map'], ['slip', 'king']];
// 0 Was warf den Stern herunter, und woher kam es? 1 Wie kam sie hin, wie weg? 2 Wie ging es ihr, und warum? 3 Wohin wollte sie, wozu der Stern?
export const PROOFS = ['tracks', 'file', 'king', 'statement', 'map', 'slip', 'witness', 'print'];
export const twigOf = (e) => CHAIN.findIndex((c) => c.includes(e));
export const on = (hooks, b) => hooks.slice(b * 2, b * 2 + 2).filter(Boolean);
export const right = (hooks, b) => { const l = on(hooks, b); return l.length === 2 && l.every((e) => twigOf(e) === b); };

// Aufhängen am gewählten Zweig; ist er voll, kommt der ältere Beweis herunter. Hängt der Beweis dort schon, wird er abgenommen, hängt er woanders, zieht er um.
export function hang(s, e) {
  const hooks = [...s.hooks], i = hooks.indexOf(e);
  if (i >= 0) { const b = i >> 1; if (s.lit[b]) return null; hooks[i] = ''; if (i % 2 === 0) { hooks[i] = hooks[i + 1]; hooks[i + 1] = ''; } if (b === s.sel) return { hooks, sel: b }; }
  const b = s.sel, l = on(hooks, b); if (s.lit[b]) return null; if (l.length === 2) l.shift(); l.push(e);
  hooks[b * 2] = l[0] || ''; hooks[b * 2 + 1] = l[1] || ''; return { hooks, sel: b };
}
// Schütteln: held = Zweige, die neu halten; wrong = erster Beweis am falschen Zweig; alone = nur ein einzelner richtiger Beweis ist gefallen
export function test(s) {
  const hooks = [...s.hooks], lit = [...s.lit], held = []; let wrong = null, alone = false;
  for (let b = 0; b < 4; b++) {
    if (lit[b]) continue; if (right(hooks, b)) { lit[b] = true; held.push(b); continue; }
    const l = on(hooks, b); wrong ||= l.find((e) => twigOf(e) !== b) || null; if (l.length) alone = true; hooks[b * 2] = hooks[b * 2 + 1] = '';
  }
  return { hooks, lit, held, wrong, alone: alone && !wrong };
}
// Für Spielstände: gültige, einmalige Beweise, ohne Lücke vorn; was leuchtet, muss auch stimmen
export function sound(s) {
  const h = s.hooks, l = s.lit; if (!Array.isArray(h) || h.length !== 8 || !Array.isArray(l) || l.length !== 4 || !l.every((x) => typeof x === 'boolean')) return false;
  const all = h.filter((x) => x !== ''); return all.every((e) => PROOFS.includes(e)) && new Set(all).size === all.length && l.every((x, b) => (!x || right(h, b)) && (h[b * 2] !== '' || h[b * 2 + 1] === ''));
}
