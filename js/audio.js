/* Every sound is synthesised. Nothing plays until the player's first click. */
var Sound = (() => {
  let ac, out, noise, wind, on = true, heart, hiss, tone;
  function start() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = on ? .7 : 0; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = src(true), f = filt('lowpass', 320), lfo = ac.createOscillator(), lg = ac.createGain(); wind = ac.createGain(); wind.gain.value = .16;
      lfo.frequency.value = .09; lg.gain.value = 190; lfo.connect(lg).connect(f.frequency); lfo.start(); n.connect(f).connect(wind).connect(out); n.start();
      for (const [hz, v] of [[55, .035], [82.4, .02], [110.6, .012]]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz; a.gain.value = v; o.connect(a).connect(out); o.start(); }
    } catch (e) { ac = null; }
  }
  const src = loop => { const n = ac.createBufferSource(); n.buffer = noise; n.loop = loop; return n; };
  const filt = (type, hz, q = 1) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; return f; };
  function env(v, len, at = 0) { const a = ac.createGain(), t = ac.currentTime + at; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + len); a.connect(out); return a; }
  function burst(type, hz, v, len, at = 0) { if (!ac) return; const n = src(), f = filt(type, hz); n.connect(f).connect(env(v, len, at)); n.start(ac.currentTime + at); n.stop(ac.currentTime + at + len); }
  function note(type, a, b, v, len, at = 0) { if (!ac) return; const o = ac.createOscillator(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); o.connect(env(v, len, at)); o.start(t); o.stop(t + len); }
  const fx = {
    click: () => note('triangle', 320, 200, .12, .07),
    find: () => { note('sine', 520, 520, .14, .16); note('sine', 780, 780, .14, .3, .09); },
    step: () => { for (let i = 0; i < 4; i++) burst('bandpass', 420 + i % 2 * 160, .3, .1, i * .17); },
    tread: () => burst('bandpass', 300 + Math.random() * 120, .1, .05),
    shot: () => { burst('lowpass', 1500, 1, .5); note('sine', 130, 30, .9, .35); burst('bandpass', 2600, .3, .12); },
    pop: () => { burst('lowpass', 2400, .5, .18); note('sine', 190, 60, .4, .14); },
    thud: () => { note('sine', 120, 34, .9, .22); burst('lowpass', 900, .8, .2); burst('highpass', 2600, .25, .06); },
    stamp: () => { note('sine', 90, 24, 1, .5); burst('lowpass', 500, 1, .35); burst('bandpass', 1700, .5, .08, .03); },
    clang: () => { note('square', 1240, 1180, .1, .16); note('triangle', 1870, 1800, .12, .22); burst('highpass', 3200, .2, .05); },
    blast: () => { burst('lowpass', 700, 1, .7); burst('highpass', 2400, .35, .35, .03); note('sine', 100, 28, .8, .5); },
    breath: () => { for (let i = 0; i < 4; i++) burst('bandpass', 700 + i * 260, .1 + i * .06, .5, i * .42); },
    scream: () => { note('sawtooth', 1150, 1500, .2, .9); note('sawtooth', 1190, 880, .16, 1); burst('bandpass', 2300, .4, .9); },
    empty: () => burst('highpass', 3000, .2, .04),
    hit: () => { note('sine', 150, 44, .7, .18); burst('lowpass', 700, .5, .13); },
    swing: () => burst('bandpass', 1300, .3, .16),
    good: () => { note('square', 240, 90, .13, .12); burst('lowpass', 1100, .6, .12); },
    groan: () => { if (!ac) return; const o = ac.createOscillator(), t = ac.currentTime, f = filt('bandpass', 420, 4), b = 62 + Math.random() * 38; o.type = 'sawtooth'; o.frequency.setValueAtTime(b, t); o.frequency.linearRampToValueAtTime(b * 1.3, t + .5); o.frequency.linearRampToValueAtTime(b * .8, t + 1.5); f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(760, t + .6); f.frequency.linearRampToValueAtTime(260, t + 1.5); const a = env(.34, 1.6); o.connect(f).connect(a); o.start(); o.stop(t + 1.6); },
    beat: () => { note('sine', 72, 40, .7, .13); note('sine', 60, 36, .5, .13, .2); },
    death: () => { note('sawtooth', 110, 28, .3, 2); burst('lowpass', 500, .5, 1.4); },
    win: () => [262, 330, 392, 523, 659].forEach((h, i) => note('triangle', h, h, .16, 1.3, i * .15)),
  };
  setInterval(() => { if (ac && on && !document.hidden && Math.random() < .3 && Sound.wild) fx.groan(); }, 5200);
  return {
    start, wild: false, play(n) { if (ac && on) try { fx[n](); } catch (e) { /* a missed sound is fine */ } },
    mute(v) { on = !v; if (out) out.gain.value = on ? .7 : 0; },
    pulse(v) { clearInterval(heart); if (v) { this.play('beat'); heart = setInterval(() => this.play('beat'), 850); } },
    static(level) { /* 0 is a clear voice, 1 is all hiss, null is off */
      if (!ac) return;
      if (level === null) { if (hiss) { hiss.n.stop(); tone.o.stop(); hiss = tone = null; } return; }
      if (!hiss) { const n = src(true), f = filt('bandpass', 2200, .6), a = ac.createGain(); n.connect(f).connect(a).connect(out); n.start(); hiss = { n, a }; const o = ac.createOscillator(), b = ac.createGain(), v = filt('bandpass', 700, 3); o.type = 'sawtooth'; o.frequency.value = 130; o.connect(v).connect(b).connect(out); o.start(); tone = { o, b, v }; }
      hiss.a.gain.value = .28 * level; tone.b.gain.value = .5 * (1 - level) * (Math.random() < .3 ? 0 : 1); tone.o.frequency.value = 105 + Math.random() * 60; tone.v.frequency.value = 450 + Math.random() * 900;
    },
  };
})();
