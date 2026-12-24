'use strict';
{
const $ = id => document.getElementById(id), root = document.documentElement;
const KEY = 'last-lighthouse-1';
const HOURS = { 1: "six o'clock", 2: "eight o'clock", 3: "ten o'clock", 4: 'midnight', 5: "two o'clock", 6: 'ten past three', dawn: 'first light' };
const ROOMS = { 'Lantern room': 'lantern', 'Watch room': 'watch', Kitchen: 'kitchen', Cellar: 'cellar', 'Signal house': 'signal', Landing: 'landing' };
const SPOT = { landing: [48, 494], watch: [206, 213], lantern: [176, 124], gallery: [152, 128], kitchen: [198, 384], cellar: [206, 529], signal: [308, 440], boat: [58, 470] };
const ENDINGS = {
  quiet: ['Quiet week', 'The log always said how this was meant to go. It needs a light, a warning and a key.'],
  standoff: ['Stand off', 'Save the ship, and watch it leave.'],
  eleven: ['Eleven minutes past', 'Let the night finish, whatever it costs.'],
  smalllight: ['The small light', 'There is a dinghy, and there is a chart.'],
  keeper: ['The keeper', 'Somebody is very tired. You could offer.'],
  blank: ['Blank page', 'Paper burns.']
};
// What the player has learned, newest knowledge replacing what it answers.
const NOTES = v => [
  v.k_ship && 'The Anselm strikes the Teeth at ten past three. Forty-one aboard.',
  v.k_oil && 'The lamp oil is half seawater. It gives out at three.',
  v.k_letter && !v.k_year && 'Good oil behind the iron door in the cellar. The lock is the year they lit her: brass plate, gallery, seaward side.',
  v.k_gust && !v.k_year && 'On the gallery, count THREE gusts. Then go.',
  v.k_year && 'First lit 1868. That opens the iron door in the cellar. Then the oil has to go up to the lamp.',
  v.k_tide && 'The cellar is full by midnight. Go before.',
  v.k_waves && 'Do not try the landing at ten or at midnight. The sea lies down at two.',
  v.k_clock && !v.k_truth && 'Somebody stopped the watch room clock with their hand. Where is the key?',
  v.k_tea && !v.k_truth && 'Kitchen, midnight. Two cups, whether or not anyone is coming.',
  v.k_truth && 'Ines Marrable stopped the clock. She comes to the kitchen at midnight if you set out two cups. She has the key.',
  v.k_truth && !v.k_you && 'She says there is a mailbag on the landing, early, before the waves get up.',
  v.k_you && 'I am on the passenger list. I have not landed yet.',
  v.k_nine && 'Nine blasts: rocks ahead, stand east. She can only hear it at two.',
  v.k_channel && 'Deep water to the EAST, close in. Room for a steamer, or a rowing boat.',
  v.k_both && 'She needs both. A light to see us by, and telling which way to turn.',
  v.pages < 3 && 'The log gives up one page a night. Keep reading.'
].filter(Boolean);
const VARS = 'loop slot place lamp_good lamp_out ship pages k_ship k_oil k_letter k_gust k_year k_tide k_waves k_clock k_tea k_nine k_channel k_you k_truth k_both'.split(' ');

let story, lines = [], found = [], dawn = false;
const vars = () => Object.fromEntries(VARS.map(k => [k, story.variablesState[k]]));

const store = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  set() { try { localStorage.setItem(KEY, JSON.stringify({ state: story.state.ToJson(), lines, found, dawn })); } catch {} },
  wipe() { try { localStorage.removeItem(KEY); } catch {} }
};

function read() {                     // run Ink up to the next set of choices
  while (story.canContinue) {
    const text = story.Continue().trim(), tags = story.currentTags || [];
    const end = tags.find(t => t.startsWith('ending:'));
    if (end) {
      const id = end.slice(7).trim();
      if (!found.includes(id)) found.push(id);
      dawn = id === 'quiet';
      lines.push({ t: ENDINGS[id][0], c: 'ending' });
    }
    if (tags.includes('horn')) horn(); if (tags.includes('wreck')) wreck();
    if (text) lines.push({ t: text, c: tags.find(t => t === 'log' || t === 'plate') || '' });
  }
}

function choose(i) {
  const c = story.currentChoices[i]; if (!c) return;
  const night = story.variablesState.loop;
  lines.forEach(l => l.old = true);
  const said = { t: c.text, c: 'did' }; lines.push(said);
  story.ChooseChoiceIndex(i); const at = lines.length; read();
  if (story.variablesState.loop !== night) { lines = lines.slice(at); dawn = false; }  // a new night is a clean page
  store.set(); render(true);
}

function para(l) {                    // text only; _underscores_ are emphasis
  const p = document.createElement('p'); p.className = l.c + (l.old ? ' old' : '');
  l.t.split(/_([^_]+)_/).forEach((s, i) => { if (i % 2) { const e = document.createElement('em'); e.textContent = s; p.append(e); } else p.append(s); });
  return p;
}

function render(move) {
  const v = vars(), watch = dawn ? 'dawn' : Math.min(v.slot, 6);
  root.dataset.watch = watch; root.dataset.ship = dawn ? 'away' : v.ship;
  root.dataset.lamp = v.lamp_out ? 'out' : v.lamp_good ? 'good' : 'dim';
  $('hour').textContent = `Night ${v.loop}, ${HOURS[watch]}`;
  const [x, y] = SPOT[v.place] || SPOT.landing; $('you').style.transform = `translate(${x}px,${y}px)`;
  $('story').replaceChildren(...lines.map(para));
  const moves = {};
  const buttons = story.currentChoices.map((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = c.text; b.onclick = () => choose(i);
    const room = ROOMS[c.text.split(',')[0]]; if (room) moves[room] = i;
    return b;
  });
  $('choices').replaceChildren(...buttons);
  $('choices').className = Object.keys(moves).length ? 'map' : '';
  $('choices').scrollTop = 0;
  document.querySelectorAll('.room').forEach(r => {
    const id = r.dataset.room, i = moves[id];
    r.classList.toggle('here', id === v.place || id === 'lantern' && v.place === 'gallery');
    r.classList.toggle('go', i !== undefined); r.onclick = i === undefined ? null : () => choose(i);
  });
  const s = $('story'), fresh = s.querySelector('p:not(.old)');
  s.scrollTop = fresh ? fresh.offsetTop - s.offsetTop - 6 : 0;
  if (move) s.focus({ preventScroll: true });
}

function begin(saved) {
  story = new inkjs.Story(window.STORY); lines = []; found = []; dawn = false;
  if (saved) try {
    story.state.LoadJson(saved.state); lines = saved.lines; found = saved.found; dawn = !!saved.dawn;
    if (!story.currentChoices.length) throw 0;
    return render();
  } catch { story = new inkjs.Story(window.STORY); lines = []; found = Array.isArray(saved.found) ? saved.found.filter(id => ENDINGS[id]) : []; dawn = false; }
  read(); render();
}

// ---------------------------------------------------------------- logbook
const item = (text, cls) => { const li = document.createElement('li'); li.textContent = text; if (cls) li.className = cls; return li; };
let sure = false;
const calm = () => { sure = false; $('wipe').textContent = 'Start over from nothing'; $('wipe').className = ''; };
$('book').onclick = () => {
  calm();
  $('notes').replaceChildren(...NOTES(vars()).map(n => item(n)));
  $('ends').replaceChildren(...Object.entries(ENDINGS).map(([id, [name, hint]]) => {
    const got = found.includes(id), li = item('', got ? '' : 'no'), b = document.createElement('b');
    b.textContent = got ? name : 'Not found yet'; li.append(b, got ? 'You have seen this one.' : hint); return li;
  }));
  $('log').showModal(); $('logh').focus(); $('log').scrollTop = 0;
};
$('shut').onclick = () => $('log').close();
$('wipe').onclick = () => {
  if (!sure) { sure = true; $('wipe').textContent = 'Erase every night and ending?'; $('wipe').className = 'sure'; return; }
  store.wipe(); $('log').close(); begin();
};
addEventListener('keydown', e => {
  if ($('log').open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[1-9]$/.test(e.key)) choose(e.key - 1);
});

// ---------------------------------------------------------------- sound, made on the spot
let ac, master, on = false;
function wind() {
  const n = ac.sampleRate * 4, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  let b = 0; for (let i = 0; i < n; i++) { b = b * .985 + (Math.random() * 2 - 1) * .015; d[i] = b * 6; }
  for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[n - 4000 + i] * (1 - i / 4000);   // hide the seam
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.loopEnd = (n - 4000) / ac.sampleRate;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
  const lfo = ac.createOscillator(), depth = ac.createGain(); lfo.frequency.value = .11; depth.gain.value = 220; lfo.connect(depth).connect(f.frequency);
  const g = ac.createGain(); g.gain.value = .35; src.connect(f).connect(g).connect(master); src.start(); lfo.start();
}
function tone(freq, at, len, vol, type = 'sawtooth') {
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.linearRampToValueAtTime(freq * .94, t + len);
  f.type = 'lowpass'; f.frequency.value = 480;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .12); g.gain.setValueAtTime(vol, t + len - .2); g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + len);
}
function horn() { if (on) { const n = lines.at(-1)?.t.includes('Sound nine') ? 9 : 1; for (let i = 0; i < n; i++) { tone(98, i * 1.1, n > 1 ? .8 : 2.4, .3); tone(147, i * 1.1, n > 1 ? .8 : 2.4, .15); } } }
function wreck() { if (on) for (let i = 0; i < 5; i++) tone(52 - i * 4, i * .35, 1.6, .35, 'square'); }
$('sound').onclick = () => {
  try {
    if (!ac) { ac = new AudioContext(); master = ac.createGain(); master.connect(ac.destination); wind(); }
    on = !on; ac.resume(); master.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .3);
    $('sound').textContent = on ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', on);
  } catch { $('sound').textContent = 'No sound here'; }
};

// A republish reloads open pages: carry the game across even where storage is blocked.
const hot = window.claude?.hot, pack = () => ({ state: story.state.ToJson(), lines, found, dawn });
const boot = d => begin(d?.state ? d : store.get());
hot?.snapshot?.(pack);
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
