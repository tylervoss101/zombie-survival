/* Game rules. No DOM in here, so tests can play the game in Node. */
var Core = (() => {
  const DAWN = 540; // minutes after 9:00 pm; the truck leaves at 6:00 am

  const ITEMS = {
    bandage:   { name: 'Bandage', stack: 1, text: 'Clean, still in its wrapper.', use: 'Patch yourself up', run: s => { heal(s, 2); return 'You wind it tight. That helps.'; } },
    can:       { name: 'Canned vegetables', stack: 1, text: 'Mixed. Mostly carrots. At camp these go in the pot.', use: 'Eat them cold', run: s => { heal(s, 1); return 'Cold carrots, straight from the can. Best meal in months.'; } },
    water:     { name: 'Water bottle', stack: 1, text: 'Sealed cap. A small miracle.', use: 'Drink it', run: s => { heal(s, 1); return 'You drink it all without stopping.'; } },
    antiviral: { name: 'Antivirals', stack: 1, text: 'One dose. Brings a fever down for whoever takes it. Everybody will want it and there is never enough.', use: 'Inject yourself', run: s => { s.inf = Math.max(0, s.inf - 60); return 'It burns all the way up your arm. Then the fever backs off.'; } },
    twinkie:   { name: 'Very old Twinkie', text: s => s.flags.truth ? 'Best before 2009. Possibly the most important object in the world. It has some lint on it.' : 'The wrapper says best before 2009. It is still soft. That should worry somebody.', use: 'Eat it', run: s => { s.sick = 1; s.inf = 0; return 'It tastes awful, but it reminds you of being a kid, so you smile. Then your stomach makes a sound like a door.'; } },
    shotgun:   { name: 'Double-barrel shotgun', text: 'Heavy, loud and honest. Everything for a mile will hear it.' },
    machete:   { name: 'Machete', text: 'Somebody kept this sharp.' },
    oar:       { name: 'Oar', text: 'One oar. There is a rowboat at the river.' },
    flare:     { name: 'Flare gun', text: 'One red flare. Useful if someone is looking for it.' },
    band:      { name: 'Hospital wristband', text: '“PIKE, R. TRIAL ARM B. DO NOT DISCHARGE.” They discharged you, technically. Into a forest.' },
    notes:     { name: 'Doctor’s notes', text: '“Arm A: all converted. Arm B: bitten on day 0, no conversion by day 40. If the bus is lost, recover Arm B. Nothing else matters.” Signed, Dr. I. Finch.' },
    photo:     { name: 'Family photo', text: 'A man in an orange cap, a woman, a small girl. On the back: “Wade, Dana and Junie. Easter.”' },
    letter:    { name: 'Dana’s letter', text: '“Wade, we waited nine days. Junie and I have gone to the tents. The truck leaves at dawn. Please be slow and stubborn and alive. D.”' },
    sash:      { name: 'Merit badge sash', text: 'Troop 9. Badges for knots, first aid, and one that seems to be for sitting still.' },
    pass:      { name: 'Mort’s visitor pass', text: '“ST. HOLLOW HOSPITAL, LEGAL. STAFF ENTRANCE.” He looks ten years younger in the photo, and just as disappointed.' },
    cap:       { name: 'Orange cap', text: 'It still smells of horse.' },
    sample:    { name: 'Dose 108-B', text: 'The only one there is, made from forty days of your blood. Enough for one person, or for one laboratory.' },
  };

  function fresh() {
    return { node: 'clearing', hp: 5, inf: 0, noise: 0, time: 0, shells: 0, sick: 0, bitten: false,
      inv: [], n: {}, flags: {}, found: {}, log: [], trail: [], rabbit: '',
      night: 1, day: 0, food: 2, scrap: 0, wall: 0, truck: 0, hours: 0, mood: 5, bombs: 0, claim: 0, strikes: 0, why: '', vest: 0, buddy: '', pals: {}, dead: [], pages: [], who: '', reply: [], told: {} };
  }
  const has = (s, i) => s.inv.includes(i), many = (s, i) => has(s, i) ? s.n[i] || 1 : 0;
  const give = (s, ...is) => is.forEach(i => { if (!has(s, i)) { s.inv.push(i); s.n[i] = 1; } else if (ITEMS[i].stack) s.n[i] = many(s, i) + 1; });
  const drop = (s, i) => { if (many(s, i) > 1) s.n[i]--; else { s.inv = s.inv.filter(x => x !== i); delete s.n[i]; } };
  const heal = (s, n) => { s.hp = Math.min(5, s.hp + n); };
  const hurt = (s, n) => { s.hp = Math.max(0, s.hp - n); };
  const bite = (s, n) => { s.bitten = true; s.inf = Math.min(100, s.inf + n); };
  const loud = (s, n) => { s.noise = Math.max(0, Math.min(5, s.noise + n)); };
  const cheer = (s, n) => { s.mood = Math.max(0, Math.min(10, s.mood + n)); };
  const page = (s, k) => { if (!s.pages.includes(k)) s.pages.push(k); if (s.pages.includes('chart') && (s.pages.includes('factory') || s.pages.includes('memo'))) s.flags.truth = true; };

  /* The people who can come out with you at night. Everyone starts on three hearts and can die for good. */
  const join = (s, k) => { s.pals[k] = { hp: 3 }; s.dead = s.dead.filter(d => d !== k); };
  const alive = (s, k) => !!s.pals[k];
  const lose = (s, k) => { if (!s.pals[k]) return; delete s.pals[k]; if (!s.dead.includes(k)) s.dead.push(k); if (s.buddy === k) s.buddy = ''; cheer(s, -2); };
  const mouths = s => 3 + Object.keys(s.pals).length; // you, Dana and Junie, plus whoever is left

  /* A new morning at camp. */
  function wake(s) {
    s.night++; s.time = 0; s.noise = 0; s.sick = 0; s.hours = s.night === 5 ? 4 : 3; s.inf = Math.round(s.inf / 2); s.buddy = ''; s.told = {}; heal(s, 1);
    while (has(s, 'can')) { s.food++; drop(s, 'can'); } for (const k in s.pals) s.pals[k].hp = Math.min(3, s.pals[k].hp + 1);
  }

  function pass(s, min) {
    s.time += min;
    s.noise = Math.max(0, s.noise - min / 60);
    if (s.bitten) s.inf = Math.min(100, s.inf + min / 9);
    if (s.sick) s.sick += min;
  }
  /* Being beaten costs you the night, twice. The third time is the end. */
  function doom(s) {
    if (s.sick > 150) return 'd_twinkie';
    if (s.hp <= 0) { s.why = 'worn'; return 'down'; }
    if (s.inf >= 100) { s.why = 'fever'; return 'down'; }
    return null;
  }
  function enter(s, id, story) {
    for (let i = 0; i < 8; i++) {
      const n = story[id];
      if (!n) throw new Error('No such place: ' + id);
      const r = n.redirect && n.redirect(s);
      if (!r) break;
      id = r;
    }
    s.node = id; s.log = [];
    const n = story[id];
    if (n.enter && !n.end) n.enter(s);
    if (!n.end && id !== 'down') { const d = doom(s); if (d) return enter(s, d, story); }
    return s.node;
  }
  const missing = (s, c) => (c.need || []).filter(i => !has(s, i));
  function choose(s, c, story) {
    s.trail.push({ at: s.time, node: s.node, did: c.t }); if (s.trail.length > 60) s.trail.shift();
    if (c.cost) pass(s, c.cost);
    if (c.noise) loud(s, c.noise);
    if (c.run) c.run(s);
    const d = doom(s);
    return enter(s, d && !story[c.to].end ? d : c.to, story);
  }
  /* Searching costs ten minutes. Returns the node to jump to, if any. */
  function search(s, spot, story) {
    const key = s.node + ':' + spot.id;
    if (s.found[key]) return null;
    s.found[key] = true;
    pass(s, 10);
    const got = { ...s.n }, was = [s.shells, s.food, s.scrap, s.bombs, s.pages.length];
    const text = spot.run ? spot.run(s) : '';
    if (text) s.log.push({ text, got: s.inv.filter(i => (s.n[i] || 0) > (got[i] || 0)), shells: s.shells - was[0], food: s.food - was[1], scrap: s.scrap - was[2], bombs: s.bombs - was[3], pages: s.pages.length - was[4] });
    const d = doom(s);
    if (d) return enter(s, d, story);
    return spot.to ? enter(s, spot.to, story) : null;
  }
  function use(s, item, story) {
    const it = ITEMS[item];
    if (!it.use || !has(s, item)) return null;
    drop(s, item);
    s.log.push({ text: it.run(s), got: [], shells: 0 });
    return null;
  }
  function clock(min) {
    const m = Math.round(21 * 60 + min) % 1440, h = Math.floor(m / 60);
    return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  }
  return { DAWN, ITEMS, fresh, has, many, give, drop, heal, hurt, bite, loud, cheer, page, join, alive, lose, mouths, wake, pass, doom, enter, missing, choose, search, use, clock };
})();
if (typeof module !== 'undefined') module.exports = Core;
