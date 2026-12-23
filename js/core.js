/* Game rules. No DOM in here, so tests can play the game in Node. */
var Core = (() => {
  const DAWN = 540; // minutes after 9:00 pm; the truck leaves at 6:00 am

  const ITEMS = {
    bandage:   { name: 'Bandage', text: 'Clean, still in its wrapper.', use: 'Patch yourself up', run: s => { heal(s, 2); return 'You wind it tight. That helps.'; } },
    can:       { name: 'Canned vegetables', text: 'Mixed. Mostly carrots.', use: 'Eat them cold', run: s => { heal(s, 1); return 'Cold carrots, straight from the can. Best meal in months.'; } },
    water:     { name: 'Water bottle', text: 'Sealed cap. A small miracle.', use: 'Drink it', run: s => { heal(s, 1); return 'You drink it all without stopping.'; } },
    antiviral: { name: 'Antivirals', text: 'One dose. Slows the infection for whoever takes it.', use: 'Inject yourself', run: s => { s.inf = Math.max(0, s.inf - 60); return 'It burns all the way up your arm. Then the fever backs off.'; } },
    twinkie:   { name: 'Very old Twinkie', text: 'The wrapper says best before 2009. It is still soft.', use: 'Eat it', run: s => { s.sick = 1; return 'It tastes awful, but it reminds you of being a kid, so you smile. Then your stomach makes a sound like a door.'; } },
    shotgun:   { name: 'Double-barrel shotgun', text: 'Heavy, loud and honest. Everything for a mile will hear it.' },
    machete:   { name: 'Machete', text: 'Somebody kept this sharp.' },
    oar:       { name: 'Oar', text: 'One oar. There is a rowboat at the river.' },
    flare:     { name: 'Flare gun', text: 'One red flare. Useful if someone is looking for it.' },
    band:      { name: 'Hospital wristband', text: '“TRIAL ARM B. DO NOT DISCHARGE.” It is yours. You have no idea why.' },
    notes:     { name: 'Doctor’s notes', text: '“Arm A: all converted. Arm B: bitten on day 0, no conversion by day 40. If the bus is lost, get Arm B to the truck. Nothing else matters.”' },
    photo:     { name: 'Family photo', text: 'A man in an orange cap, a woman, a small girl. On the back: “Wade, Dana and Junie. Easter.”' },
    letter:    { name: 'Dana’s letter', text: '“Wade, we waited nine days. Junie and I have gone to the tents. The truck leaves at dawn. Please be slow and stubborn and alive. D.”' },
  };

  function fresh() {
    return { node: 'clearing', hp: 5, inf: 0, noise: 0, time: 0, shells: 0, sick: 0, bitten: false,
      inv: [], flags: {}, found: {}, log: [], trail: [], rabbit: '' };
  }
  const has = (s, i) => s.inv.includes(i);
  const give = (s, ...is) => is.forEach(i => { if (!has(s, i)) s.inv.push(i); });
  const drop = (s, i) => { s.inv = s.inv.filter(x => x !== i); };
  const heal = (s, n) => { s.hp = Math.min(5, s.hp + n); };
  const hurt = (s, n) => { s.hp = Math.max(0, s.hp - n); };
  const bite = (s, n) => { s.bitten = true; s.inf = Math.min(100, s.inf + n); };
  const loud = (s, n) => { s.noise = Math.max(0, Math.min(5, s.noise + n)); };

  function pass(s, min) {
    s.time += min;
    s.noise = Math.max(0, s.noise - min / 60);
    if (s.bitten) s.inf = Math.min(100, s.inf + min / 6);
    if (s.sick) s.sick += min;
  }
  /* A condition that ends the run wherever you are. */
  function doom(s) {
    if (s.hp <= 0) return 'd_worn';
    if (s.inf >= 100) return 'd_turn';
    if (s.sick > 150) return 'd_twinkie';
    return null;
  }
  function enter(s, id, story) {
    for (let i = 0; i < 6; i++) {
      const n = story[id];
      if (!n) throw new Error('No such place: ' + id);
      const r = n.redirect && n.redirect(s);
      if (!r) break;
      id = r;
    }
    s.node = id; s.log = [];
    const n = story[id];
    if (n.enter && !n.end) n.enter(s);
    if (!n.end) { const d = doom(s); if (d) { s.node = d; } }
    return s.node;
  }
  const missing = (s, c) => (c.need || []).filter(i => !has(s, i));
  function choose(s, c, story) {
    s.trail.push({ at: s.time, node: s.node, did: c.t });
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
    const got = s.inv.slice(), shells = s.shells;
    const text = spot.run ? spot.run(s) : '';
    if (text) s.log.push({ text, got: s.inv.filter(i => !got.includes(i)), shells: s.shells - shells });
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
  return { DAWN, ITEMS, fresh, has, give, drop, heal, hurt, bite, loud, pass, doom, enter, missing, choose, search, use, clock };
})();
if (typeof module !== 'undefined') module.exports = Core;
