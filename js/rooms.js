/* Where the story happens. Each place in story.js gets a room you can walk around, and every choice is tied
   to something in it: an edge you walk off, a thing you use, a weapon you swing, a verb, or a conversation.
     set, w, at      backdrop, width and where you start (at can depend on where you came from)
     props           [name, x, lift, front]   things: {x, art, spot | pick | menu, y, keep}
     left, right     the choice taken by walking off that edge
     attack, shoot, shine, crouch    the choice taken by doing that
     foes [kind, x], waves {n, sec, v}, hits (how many you can take), soft (no hearts lost until the story says so)
     sneak {goal}, watch [kind, x]   talk: read it, then pick from a list
     secret          sparkles but isn’t on the list; post: zombies that stand about until you walk into them
     from            stay in that room rather than building a new one; live: carry on without stopping to read */
var Rooms = (() => {
  const withWade = s => s.flags.wade === 'with', friend = (s, x) => withWade(s) ? [['wade', x, 1]] : [];
  const wood = (seed, w) => { const out = []; let k = seed; const r = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let x = -10 - r() * 30; x < w + 60; x += 34 + r() * 60) out.push([['pine1', 'pine2', 'pine3', 'dead1', 'pine2', 'dead2', 'rock1', 'pine4'][Math.floor(r() * 8)], Math.round(x), 0]); for (let x = 0; x < w; x += 40 + r() * 70) out.push(['weed' + Math.floor(r() * 3), Math.round(x), -3, true]); return out; };
  const meadow = w => { const out = []; for (let x = 0; x < w; x += 64) out.push(['fence', x + 32, 2]); for (let x = 10, i = 0; x < w; x += 41, i++) out.push(['grass' + i % 3, x, -9, true]); return out; };
  const flames = [['fire', 205, 26], ['fire', 240, 30], ['fire', 272, 24]];
  const camp = [['tent', 90, 0], ['tentdark', 185, 0], ['flood', 240, 0], ['chain', 330, 0], ['chain', 394, 0], ['truck', 440, -4], ['crate', 140, -4], ['crate', 157, -4], ['campfire', 45, -4]];

  const R = {
    clearing: { set: 'forest', w: 480, at: 236, props: wood(7, 480), left: /left/, right: /right/, goal: 'Look around. Water to the left, trees to the right.',
      things: [{ spot: 'wrist', x: 232, art: 'nest', keep: 1 }, { spot: 'jacket', x: 340, art: 'jacket' }, { spot: 'tracks', x: 122, art: 'tracks', keep: 1 }] },
    woods: { set: 'forest', w: 560, at: 60, props: wood(23, 560), foes: [['brute', 290]], right: /^Run/, attack: /Punch/, shine: /flashlight/, hits: 2, soft: 1, goal: 'Get past it, hit it, or blind it with your light.' },
    woodsfight: { from: 'woods', live: 1, hits: 2, soft: 1, goal: 'Hit it, then step back before it bites.' },
    woodswin: { from: 'woods', talk: 1 }, blinded: { from: 'woods', talk: 1 },
    rustle: { set: 'forest', w: 460, at: 70, props: wood(91, 460), foes: [[0, -70], [2, -110]], slow: 1, right: /Neither/, goal: 'They are right behind you. Bush, tree, or keep running?',
      things: [{ pick: /bush/, x: 200, art: 'bush', anim: 1, label: 'Look in the bush' }, { pick: /tree/, x: 320, art: 'machete_tree', label: 'Pull it out of the tree' }] },
    rabbit: { from: 'rustle', talk: 1, cast: () => [['rabbit', 226, -1]] }, machete: { from: 'rustle', talk: 1 },
    ambush: { set: 'forest', w: 460, at: 215, props: wood(55, 460), foes: [[0, 380], [1, 425], [3, 470]], things: [{ pick: /rocks|Run, and/, x: 52, art: 'rocks' }], attack: /Fight/, verbs: [/Throw/], hits: 2, soft: 1, goal: 'Fight, or squeeze into the rocks on the left.' },
    ambushfight: { from: 'ambush', live: 1, hits: 2, soft: 1, goal: 'Swing as they reach for you.' },
    ambushlost: { from: 'ambush', talk: 1 },
    breather: { from: 'ambush', things: [{ pick: /gap/, x: 52, art: 'rocks' }, { pick: /shelter/, x: 300, art: 'logs' }], right: /ridge/, goal: 'Rocks to the left, the road to the right.' },

    cave: { set: 'cave', w: 390, at: 50, left: /road/, goal: 'The road is back to the left.', lights: [[318, 60, 34, '#7fe0a8']],
      things: [{ spot: 'chalk', x: 120, art: 'chalk', y: 42, keep: 1 }, { spot: 'pack', x: 178, art: 'pack', secret: 1 }, { pick: /Sleep/, x: 242, art: 'blanket', y: -3 }, { pick: /keypad/, x: 318, art: 'steeldoor' }] },
    keypad: { from: 'cave', panel: 1 }, overslept: { from: 'cave', talk: 1 },
    cache: { set: 'cache', w: 350, at: 90, left: /road/, goal: 'The road is back to the left.', props: [['shelf1', 118, 0], ['shelf2', 168, 0], ['shelf3', 218, 0], ['fridge', 262, 0], ['bunk', 310, 0], ['lamp', 140, 100], ['lamp', 250, 100]], lights: [[140, 90, 70, '#ffd98a'], [250, 90, 70, '#ffd98a']], things: [{ pick: /Lock/, x: 40, art: 'steelopen', label: 'Lock the door and stay for good' }] },

    river: { set: 'river', w: 500, at: 450, props: wood(31, 500), left: /road/, goal: 'The road is to the left, along the bank.', foes: [[1, 120]], post: 1,
      things: [{ spot: 'boat', x: 262, keep: 1 }, { pick: /Row/, x: 262 }, { spot: 'reeds', x: 372, art: 'reeds', y: -6, keep: 1, secret: 1 }] },
    road: { set: 'road', w: 780, at: { bus: 318, house: 566, field: 730, cave: 70, slip: 730, _: 100 }, props: [['pine2', 110, 0], ['pine1', 380, 0], ['house', 568, 0], ['pine3', 690, 0], ['sign', 738, -3], ['bus', 268, -10]], left: /oar/, right: /field/, post: 1, goal: 'Bus, house, the ridge on the left, or the field on the right.',
      foes: s => s.flags.road > 1 ? [[2, 460], ...(s.noise >= 1 ? [[3, 700]] : [])] : [], lights: [[523, 34, 46, '#ffc85a']],
      things: [{ pick: /inside the bus/, x: 318 }, { pick: /inside the house/, x: 566 }, { pick: /ridge|steel door/, x: 40, art: 'climbpath' }, { spot: 'sign', x: 738, y: 26, keep: 1, secret: 1 }] },
    chased: { set: 'road', w: 620, at: 320, props: [['pine2', 90, 0], ['pine1', 400, 0], ['pine3', 560, 0], ['bus', 150, -10]], waves: { n: 9, sec: 20, v: 1.1, both: 1 }, things: [{ pick: /ditch/, x: 236, art: 'ditch', y: -14 }], shoot: /Open fire/, win: 'road', hits: 3, goal: 'Too many. Shoot, or get in the ditch.' },
    chasedshoot: { from: 'chased', live: 1, waves: { n: 9, sec: 20, v: 1.1, both: 1 }, hits: 3, bites: 1, goal: 'Hold the road.' },
    chasedsneak: { set: 'road', w: 460, at: 60, props: [['pine1', 90, 0], ['pine3', 300, 0]], sneak: { goal: 390, low: 9 }, watch: [[0, 150], [2, 205], [1, 262], [3, 320]] },
    ditchlost: { from: 'chasedsneak', talk: 1 },

    bus: { set: 'bus', w: 440, at: 350, goal: 'The door is behind you.', props: [['seat', 40, 0], ['iv', 72, 0], ['seat', 152, 0], ['iv', 184, 0], ['seat', 244, 0]], lights: [[404, 34, 34, '#7fe0a8']],
      things: [{ spot: 'coat', x: 104, art: 'coatseat', keep: 1 }, { spot: 'twinkie', x: 206, art: 'cakeseat', keep: 1 }, { spot: 'box', x: 288, art: 'firstaid', y: 50, keep: 1, secret: 1 }, { pick: /outside/, x: 350, art: 'steelopen', label: 'Step back outside' }, { spot: 'cab', x: 408, art: 'cab', keep: 1 }] },
    twinkie: { from: 'bus', talk: 1 }, ate: { from: 'bus', talk: 1 }, radio: { from: 'bus', panel: 1 }, heard: { from: 'bus', talk: 1 },
    house: { set: 'house', w: 430, at: { cellarwin: 372, cellarlost: 372, _: 50 }, goal: 'Search the house, or see what is in the cellar.', props: [['window', 86, 48], ['table', 196, 0]], lights: [[197, 34, 78, '#ffc85a'], [86, 64, 24, '#7fb0d0']],
      things: [{ pick: /road/, x: 34, art: 'door' }, { spot: 'pantry', x: 138, art: 'shelf2', keep: 1 }, { spot: 'photo', x: 200, art: 'photo', y: 56 }, { spot: 'oar', x: 262, art: 'oar', y: 58 }, { spot: 'closet', x: 318, art: 'closet', keep: 1 }, { pick: /cellar/, x: 386, art: 'cellardoor', always: 1 }] },
    cellar: { set: 'cellar', w: 400, at: 62, props: [['stairs', 24, 0], ['flareshelf', 356, 26]], sneak: { goal: 336 }, watch: [[0, 112], [1, 150], [2, 188], [3, 226], [0, 262], [2, 298]], lights: [[356, 34, 26, '#ff8a3a']] },
    cellarwin: { from: 'cellar', talk: 1, out: -1 }, cellarlost: { from: 'cellar', talk: 1, out: -1 },

    field: { set: 'field', w: 660, at: 60, props: [...meadow(660), ['pine2', 560, 0]], wade: 390, menu: [/Call/, /^Attack/, /behind/], attack: /^Attack/, crouch: /Slip/, goal: 'Walk up to him, or crouch to slip past.' },
    slip: { set: 'field', w: 500, at: 60, props: meadow(500), sneak: { goal: 440 }, watch: [['wade', 300]] },
    caught: { from: 'slip', talk: 1, meet: 1 }, missed: { from: 'field', talk: 1, meet: 1 }, shotwade: { from: 'field', talk: 1, meet: 1, down: 1 }, strangle: { from: 'field', talk: 1, meet: 1 },
    wade: { from: 'field', talk: 1, meet: 1 }, wadeletter: { from: 'field', talk: 1, meet: 1 }, wadephoto: { from: 'field', talk: 1, meet: 1 },
    horde: { set: 'field', w: 560, at: 290, props: meadow(560), waves: { n: 14, sec: 24, v: 1, both: 1 }, things: [{ pick: /Climb/, x: 420, art: 'bigpine' }], shoot: /Shoot/, attack: /Fight all/, brawl: 1, win: 'lookout', hits: 3, goal: 'Get to the tall tree, or make a stand.' },
    hordeshoot: { from: 'horde', live: 1, waves: { n: 14, sec: 24, v: 1, both: 1 }, hits: 3, bites: 1, goal: 'Hold them off.' },
    climb: { set: 'climb', w: 300, at: 150, climb: 1 },
    collapse: { set: 'tent', w: 330, at: 130, props: [['cot', 120, 0], ['iv', 168, 0], ['crate', 260, 0], ['lamp', 160, 90]], lights: [[160, 80, 90, '#ffe0a0']], talk: 1, cast: () => [['wade', 205, -1]] },
    lookout: { set: 'lookout', w: 400, at: 200, left: /smoke/, right: /tents/, verbs: [/flare/], cast: s => friend(s, 160), goal: 'Smoke to the left. Tents to the right.' },
    flarefail: { from: 'lookout', talk: 1 },
    smoke: { set: 'forest', w: 520, at: 150, props: [...wood(77, 520), ['pyre', 240, -3], ...flames], lights: [[240, 40, 120, '#ff9a4a']], waves: { n: 10, sec: 20, v: 1.9, wait: 5 }, things: [{ spot: 'bands', x: 178, keep: 1 }, { pick: /Lie down/, x: 326, art: 'body', y: -4 }], shoot: /Stand/, win: 'bridge', right: /outrun/, cast: s => friend(s, 120), hits: 3, goal: 'Runners. Shoot, hide in the bodies, or run right.' },
    smokeshoot: { from: 'smoke', live: 1, waves: { n: 10, sec: 20, v: 1.9 }, hits: 3, bites: 1, goal: 'These ones are fast.' },
    smokesneak: { set: 'forest', w: 460, at: 60, props: [...wood(41, 460), ['pyre', 160, -3], ['fire', 130, 26], ['fire', 165, 30], ['fire', 198, 24], ['body', 260, -5, true], ['body', 330, -5, true], ['body', 80, -5, true]], lights: [[165, 40, 120, '#ff9a4a']], sneak: { goal: 400, low: 4 }, watch: [[3, 235], [1, 290], [0, 345]] },
    smokerun: { from: 'smoke', talk: 1 },
    wadebite: { set: 'forest', w: 420, at: 180, props: wood(64, 420), talk: 1, meet: 1 }, wadecured: { from: 'wadebite', talk: 1, meet: 1 },

    boat: { set: 'boat', w: 400, at: 200, talk: 1 },
    bridge: { set: 'bridge', w: 640, at: 50, props: [['tent', 560, 4], ['tentdark', 622, 4]], doze: 1, foes: [[0, 300], [1, 318], [2, 338], [3, 352], [0, 370], [2, 392], [1, 408], [3, 430], [2, 448], [0, 466], [1, 484]], wake: 236, dash: 1, things: [{ pick: /Creep/, x: 196 }], shoot: /Shoot/, verbs: [/^Throw/, /Wade/], cast: s => friend(s, 24), hits: 3, lose: 'bridgelost', win: 'gate', goal: 'A dozen of them on the only bridge.' },
    bridgesneak: { set: 'bridge', w: 560, at: 90, props: [['tent', 520, 4]], sneak: { goal: 470, hang: 1 }, watch: [[0, 170], [1, 196], [3, 226], [2, 262], [0, 292], [1, 322], [3, 356], [2, 392]] },
    bridgeshoot: { from: 'bridge', live: 1, hits: 3, bites: 1, goal: 'Clear the bridge.' },
    bridgelost: { from: 'bridgesneak', talk: 1 }, bridgetwinkie: { from: 'bridge', talk: 1, lure: 230 }, bridgewade: { from: 'bridge', talk: 1, lure: -60 },
    gate: { set: 'camp', w: 560, at: 60, props: camp, lights: [[240, 88, 80, '#fff0c8'], [90, 24, 40, '#ffd98a'], [45, 10, 46, '#ff9a4a']], cast: s => [['dana', 300, -1], ...friend(s, 30)], things: [{ menu: 1, x: 300, label: 'Talk to the woman with the clipboard' }], goal: 'The truck is right there.' },
    seat: { from: 'gate', talk: 1 }, busted: { from: 'smuggle', talk: 1 },
    smuggle: { set: 'camp', w: 560, at: 210, props: camp, lights: [[240, 88, 80, '#fff0c8'], [90, 24, 40, '#ffd98a']], sneak: { goal: 385, tall: 1 }, watch: [['dana', 300]] },
  };
  /* The picture behind each ending. */
  const End = { e_cure: 'ride', e_two: 'ride', e_camp: 'ride', e_smuggle: 'ride', e_zero: 'ride', e_observe: 'ride', e_pet: 'camp', e_late: 'camp', e_refused: 'fence', e_shelter: 'shelter', e_beans: 'cache', e_river: 'island', e_flare: 'heli' };
  /* Every way a choice can be reached in a room. The tests use this too. */
  const ways = r => [r.left, r.right, r.attack, r.shoot, r.shine, r.crouch, ...(r.verbs || []), ...(r.menu || []), ...(r.things || []).map(t => t.pick)].filter(Boolean);
  const reach = (node, c) => { const r = R[node]; return !!(r.talk || (r.things || []).some(t => t.menu) || ways(r).some(w => w.test(c.t))); };
  return { R, End, reach };
})();
if (typeof module !== 'undefined') module.exports = Rooms;
