// Siren and door pounding are generated here. The voice clip is your own file:
// put it at public/sounds/fbi.mp3 and it plays on the caught screen.
let ctx = null;
let out = null;
let muted = false;
let live = [];
const voice = new Audio();
voice.preload = 'none';
voice.src = 'sounds/fbi.mp3';

function tone(type, from, to, at, length, volume) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + length + 0.05);
  live.push(osc);
  return osc;
}

function siren(at, seconds) {
  const osc = ctx.createOscillator();
  const sweep = ctx.createOscillator();
  const depth = ctx.createGain();
  const gain = ctx.createGain();
  const t = ctx.currentTime + at;
  osc.type = 'triangle';
  osc.frequency.value = 760;
  sweep.frequency.value = 0.5;
  depth.gain.value = 240;
  sweep.connect(depth).connect(osc.frequency);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.12, t + 0.4);
  gain.gain.setValueAtTime(0.12, t + seconds - 1);
  gain.gain.linearRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(out);
  for (const node of [osc, sweep]) { node.start(t); node.stop(t + seconds); live.push(node); }
}

export const sounds = {
  unlock() {
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.gain.value = muted ? 0 : 1;
      out.connect(ctx.destination);
    }
    ctx.resume();
  },
  mute(value) {
    muted = value;
    voice.muted = value;
    if (out) out.gain.value = value ? 0 : 1;
  },
  stop() {
    voice.pause();
    for (const node of live) { try { node.stop(); } catch { /* already ended */ } }
    live = [];
  },
  alert() { if (ctx) for (const at of [0, 0.35]) tone('square', 440, 430, at, 0.25, 0.06); },
  caught() {
    if (!ctx) return;
    for (const at of [0, 0.22, 0.44]) tone('sine', 130, 45, at, 0.18, 0.9);
    setTimeout(() => { voice.currentTime = 0; voice.play().catch(() => {}); }, 750);
    siren(0.6, 6);
  },
  escaped() { if (ctx) [392, 494, 587, 784].forEach((f, i) => tone('triangle', f, f, i * 0.13, 0.5, 0.15)); }
};
