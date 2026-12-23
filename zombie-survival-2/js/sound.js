/* A quiet dam: a low hum, some wind, and now and then a few slow notes. All made here, no files. */
const Sound = (() => {
  let ac, out, hum, wind, timer, on = true, tone = 'in';
  const OUT = { crest: 1, crowd: 1, gate: 1, lake: 1, dawn: 1, flood: 2 }, SAD = [220, 261.6, 293.7, 329.6, 392, 440], WARM = [261.6, 293.7, 329.6, 392, 440, 523.3];
  function start() {
    if (ac || !on) { ac && ac.resume && on && ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
    hum = ac.createGain(); hum.gain.value = .05; hum.connect(out); for (const [f, v] of [[55, 1], [55.4, .8], [110, .25]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(hum); o.start(); }
    const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) d[i] = (l = l * .97 + (Math.random() * 2 - 1) * .03) * 5;
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), sw = ac.createOscillator(), sg = ac.createGain(); n.buffer = b; n.loop = true; f.type = 'bandpass'; f.frequency.value = 420; sw.frequency.value = .07; sg.gain.value = 190; sw.connect(sg).connect(f.frequency); wind = ac.createGain(); wind.gain.value = 0; n.connect(f).connect(wind).connect(out); n.start(); sw.start(); place(tone); tune();
  }
  function note(f, at = 0, v = .07, len = 3.5) { if (!ac || !on) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); }
  function tune() { clearTimeout(timer); if (!on) return; const s = tone === 'dawn' || tone === 'mess' ? WARM : SAD; if (!document.hidden) for (let i = 0, n = 2 + Math.random() * 3 | 0; i < n; i++) note(s[Math.random() * s.length | 0] * (i ? 1 : .5), i * .85, .05); timer = setTimeout(tune, 6500 + Math.random() * 6000); }
  function place(p) { tone = p; if (!ac) return; const t = ac.currentTime; wind.gain.setTargetAtTime(OUT[p] === 2 ? .8 : OUT[p] ? .32 : .03, t, .8); hum.gain.setTargetAtTime(OUT[p] ? .015 : .06, t, .8); }
  return { start, place, turn: () => note(660, 0, .025, .09), pick: () => { note(330, 0, .06, .5); note(494, .07, .05, .7); }, echo: () => { note(392, 0, .06, 1.4); note(311, .16, .06, 2); }, toggle() { on = !on; if (on) { start(); tune(); } else if (ac) { clearTimeout(timer); ac.suspend(); } return on; }, get on() { return on; } };
})();
