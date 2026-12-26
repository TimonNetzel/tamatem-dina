// Klänge werden erzeugt, keine Audiodateien. Melodie: „O Tannenbaum“ (gemeinfrei), als Spieluhr.
import { voice } from './copy.js';
let ctx, out, on = true, timer = 0, sour = 0, noiseBuf;
const TUNE = [[67, .5], [72, .75], [72, .25], [72, 1], [74, .5], [76, .75], [76, .25], [76, 1.5], [76, .5], [74, .5], [76, .5], [77, 1], [71, 1], [74, 1], [72, 1.5],
  [67, .5], [72, .75], [72, .25], [72, 1], [74, .5], [76, .75], [76, .25], [76, 1.5], [76, .5], [74, .5], [76, .5], [77, 1], [71, 1], [74, 1], [72, 2.5]];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
export function init() {
  if (ctx) { ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); out = ctx.createGain(); out.gain.value = on ? 0.7 : 0; out.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  tune();
}
export function setOn(v) { on = v; if (out) out.gain.setTargetAtTime(v ? 0.7 : 0, ctx.currentTime, 0.03); }
function tone(f, t, dur, { type = 'sine', g = 0.1, to } = {}) {
  const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(a).connect(out); o.start(t); o.stop(t + dur + 0.05);
}
function noise(t, dur, f, g, q = 1, to) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
  a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b).connect(a).connect(out); s.start(t); s.stop(t + dur + 0.05);
}
function tune() {
  clearTimeout(timer); let t = ctx.currentTime + 0.2; const beat = 0.52;
  let i = 0; const next = () => {
    if (i >= TUNE.length) { timer = setTimeout(tune, 9000); return; }
    const [n, d] = TUNE[i++], now = ctx.currentTime + 0.03, off = sour > 0 ? (sour--, 1 + (i % 2 ? -0.055 : 0.045)) : 1;
    tone(hz(n + 12) * off, now, 1.3, { g: 0.028 }); tone(hz(n + 24) * off, now, 0.5, { g: 0.009 }); timer = setTimeout(next, d * beat * 1000);
  }; next();
}
const VOICE = { dina: [300, 'triangle'], tam: [430, 'triangle'], rentier: [150, 'square'], king: [125, 'triangle'], snowman: [215, 'sine'], santa: [105, 'sawtooth'], door: [260, 'sawtooth'], elf: [620, 'square'], aunt: [250, 'sawtooth'], lawyer: [370, 'square'], foreman: [520, 'square'], gudrun: [340, 'sawtooth'] };
export function speak(who, text) {
  if (!ctx || !on) return; const [f, type] = VOICE[voice(who)] || VOICE.dina, n = Math.min(12, Math.max(2, Math.round(text.length / 5)));
  let t = ctx.currentTime + 0.02; for (let i = 0; i < n; i++) { const c = text.charCodeAt((i * 7) % text.length) % 7; tone(f * (1 + (c - 3) * 0.045), t, 0.075, { type, g: type === 'square' ? 0.018 : type === 'sawtooth' ? 0.022 : 0.05 }); t += 0.078 + (c === 0 ? 0.06 : 0); }
}
export function sfx(n) {
  if (!ctx || !on) return; const t = ctx.currentTime + 0.01;
  if (n === 'shake') { for (let i = 0; i < 6; i++) { noise(t + i * 0.16, 0.16, 700 + (i % 2) * 900, 0.35, 0.7); tone(1900 + (i % 3) * 420, t + i * 0.16, 0.25, { g: 0.03 }); } for (const [d, f] of [[1.05, 95], [1.2, 80], [1.32, 110]]) { tone(f, t + d, 0.18, { g: 0.3, to: 45 }); noise(t + d, 0.08, 400, 0.25); } }
  if (n === 'hop') { tone(260, t, 0.12, { g: 0.05, to: 420 }); noise(t + 0.2, 0.09, 2400, 0.08, 2); }
  if (n === 'tap') noise(t, 0.06, 2600, 0.1, 2);
  if (n === 'evidence') [79, 84, 88, 91].forEach((m, i) => tone(hz(m), t + i * 0.09, 0.7, { g: 0.06 }));
  if (n === 'sour') { sour = 6; tone(196, t, 0.28, { type: 'sawtooth', g: 0.05 }); tone(185, t + 0.25, 0.5, { type: 'sawtooth', g: 0.05, to: 120 }); }
  if (n === 'hit') { tone(880, t, 0.5, { g: 0.09 }); tone(1320, t + 0.06, 0.6, { g: 0.07 }); }
  if (n === 'crack') { noise(t, 0.05, 1800, 0.6, 0.8); noise(t + 0.07, 0.08, 900, 0.4, 0.8); }
  if (n === 'moon') for (let i = 0; i < 9; i++) tone(520 + (i % 2) * 90, t + i * 0.14, 0.1, { type: 'triangle', g: 0.04, to: 430 });
  if (n === 'drop') { tone(900, t, 0.3, { g: 0.08, to: 180 }); tone(130, t + 0.36, 0.12, { g: 0.2, to: 60 }); }
  if (n === 'puddle') { for (let i = 0; i < 6; i++) tone(500 - i * 50, t + i * 0.09, 0.14, { g: 0.07, to: 900 - i * 90 }); }
  if (n === 'piano') { [36, 37, 43, 48, 49, 54, 61, 66, 70].forEach((m, i) => { tone(hz(m), t + i * 0.012, 2.2, { type: 'triangle', g: 0.09 }); }); noise(t, 0.35, 300, 0.7, 0.5); [84, 79, 71].forEach((m, i) => tone(hz(m), t + 0.9 + i * 0.32, 0.5, { type: 'triangle', g: 0.05 })); }
  if (n === 'crumb') for (let i = 0; i < 16; i++) noise(t + 0.15 + i * 0.045 + (i % 3) * 0.012, 0.03, 3200 + (i * 7 % 5) * 500, 0.12, 4);
  if (n === 'tick') noise(t + 0.45, 0.04, 3600, 0.14, 4);
  if (n === 'drawer') { noise(t, 0.2, 500, 0.25, 1, 1100); noise(t + 0.2, 0.05, 1300, 0.3); }
  if (n === 'roof') { noise(t, 0.12, 1500, 0.5, 0.8); tone(140, t + 0.1, 1.5, { type: 'triangle', g: 0.07, to: 330 }); for (let i = 0; i < 7; i++) tone(620 + (i % 2) * 70, t + 0.2 + i * 0.2, 0.09, { type: 'triangle', g: 0.03, to: 500 }); }
  if (n === 'set') { noise(t, 0.05, 1600, 0.25, 2); tone(420, t + 0.03, 0.12, { type: 'triangle', g: 0.06, to: 560 }); }
  if (n === 'roll' || n === 'ramp') noise(t, 0.5, 340, 0.14, 3, n === 'ramp' ? 700 : 420);
  if (n === 'belt') for (let i = 0; i < 6; i++) { noise(t + i * 0.1, 0.05, 900, 0.09, 3); tone(150, t + i * 0.1, 0.06, { type: 'square', g: 0.012 }); }
  if (n === 'boing') { tone(170, t, 0.45, { type: 'triangle', g: 0.14, to: 620 }); tone(340, t + 0.05, 0.3, { g: 0.05, to: 1100 }); }
  if (n === 'ding') { tone(1568, t, 0.7, { g: 0.08 }); tone(3136, t, 0.3, { g: 0.02 }); }
  if (n === 'pail') { tone(300, t, 0.2, { type: 'triangle', g: 0.12, to: 190 }); noise(t, 0.08, 1500, 0.25, 2); }
  if (n === 'stamp') { noise(t, 0.09, 260, 0.6, 0.8); tone(90, t, 0.16, { g: 0.3, to: 50 }); }
  if (n === 'siren') for (let i = 0; i < 4; i++) tone(440, t + i * 0.4, 0.38, { type: 'sawtooth', g: 0.04, to: 760 });
  if (n === 'kick') { tone(120, t, 0.14, { g: 0.3, to: 60 }); tone(260, t + 0.12, 0.4, { type: 'triangle', g: 0.05, to: 700 }); }
  if (n === 'topple') for (let i = 0; i < 5; i++) { tone(150 - i * 12, t + 0.55 + i * 0.11, 0.14, { g: 0.22, to: 55 }); noise(t + 0.55 + i * 0.11, 0.07, 500, 0.2); }
  if (n === 'soot') for (let i = 0; i < 9; i++) noise(t + 0.15 + i * 0.09, 0.22, 240 + (i % 3) * 90, 0.28, 0.6);
  if (n === 'slide') { tone(520, t + 0.3, 0.5, { type: 'triangle', g: 0.08, to: 130 }); noise(t + 0.3, 0.4, 700, 0.15, 2, 260); }
  if (n === 'glide') { noise(t, 0.7, 2600, 0.1, 1.4, 1100); tone(1700, t + 0.05, 0.4, { g: 0.012, to: 900 }); }
  if (n === 'sky') { tone(98, t, 2.6, { g: 0.12, to: 82 }); tone(1175, t + 0.4, 2.2, { g: 0.02 }); tone(1245, t + 0.55, 2, { g: 0.014 }); }
  if (n === 'hooks') for (let i = 0; i < 8; i++) tone(hz(72 + [0, 2, 4, 5, 7, 9, 11, 12][i]), t + i * 0.09, 0.4, { g: 0.045 });
  if (n === 'fly') { for (let i = 0; i < 9; i++) noise(t + 0.7 + i * 0.16, 0.1, 600 + (i % 2) * 300, 0.12, 1.2); [72, 76, 79, 84, 88, 91].forEach((m, i) => tone(hz(m), t + 3.1 + i * 0.1, 1.4, { g: 0.05 })); } // Flügelschläge, dann sitzt der Stern
  if (n === 'thud') { tone(95, t, 0.2, { g: 0.34, to: 45 }); noise(t, 0.12, 320, 0.35); }
  if (n === 'plop') { noise(t + 0.4, 0.12, 1700, 0.5, 0.8); tone(180, t + 0.52, 0.16, { g: 0.32, to: 760 }); tone(420, t + 0.7, 0.9, { type: 'triangle', g: 0.05, to: 210 }); tone(95, t + 1.65, 0.16, { g: 0.26, to: 50 }); }
  if (n === 'switch') { noise(t, 0.03, 2400, 0.4, 2); tone(180, t, 0.08, { type: 'square', g: 0.04 }); }
  if (n === 'lamp') { noise(t, 0.03, 3000, 0.2, 3); tone(110, t, 0.4, { type: 'sawtooth', g: 0.02 }); }
}
