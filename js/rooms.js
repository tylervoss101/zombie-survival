/* Where the story happens. Each place in story.js gets a room you can walk around, and every choice is tied
   to something in it: an edge you walk off, a thing you use, a weapon you swing, a verb, or a conversation.
     set, w, at      backdrop, width and where you start (at can depend on where you came from)
     props           [name, x, lift, front]   things: {x, art, spot | pick | menu, y, keep}
     left, right     the choice taken by walking off that edge
     attack, shoot, shine, crouch    the choice taken by doing that
     foes [kind, x], waves {n, sec, v}, hits (how many you can take), soft (no hearts lost until the story says so)
     sneak {goal}, watch [kind, x]   talk: read it, then pick from a list
     from            stay in that room rather than building a new one; live: carry on without stopping to read
     wall            where the barricade stands; allies: everyone still alive fights, not just whoever came with you
   Anything but a pattern can also be a function of the game so far. */
var Rooms = (() => {
  const withWade = s => s.flags.wade === 'with', friend = (s, x) => withWade(s) ? [['wade', x, 1]] : [];
  const wood = (seed, w) => { const out = []; let k = seed; const r = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let x = -10 - r() * 30; x < w + 60; x += 34 + r() * 60) out.push([['pine1', 'pine2', 'pine3', 'dead1', 'pine2', 'dead2', 'rock1', 'pine4'][Math.floor(r() * 8)], Math.round(x), 0]); for (let x = 0; x < w; x += 40 + r() * 70) out.push(['weed' + Math.floor(r() * 3), Math.round(x), -3, true]); return out; };
  const meadow = w => { const out = []; for (let x = 0; x < w; x += 64) out.push(['fence', x + 32, 2]); for (let x = 10, i = 0; x < w; x += 41, i++) out.push(['grass' + i % 3, x, -9, true]); return out; };
  const tall = w => { const out = []; for (let x = 120, i = 0; x < w - 40; x += 19, i++) if (i % 7 < 5) out.push(['grass' + i % 3, x, -7, true]); return out; };
  /* The camp, sitting round something. */
  const around = (s, x) => [['dana', x + 44, -1], ['junie', x - 26, 1], ...['priya', 'wade', 'mort', 'kev'].filter(k => s.pals[k]).map((k, i) => [k, x + [70, -52, 96, -78][i], i % 2 ? 1 : -1])];
  const queue = [['shelf1', 60, 0], ['shelf2', 180, 0], ['shelf3', 270, 0], ['counter', 390, 0]];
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
      things: [{ spot: 'chalk', x: 120, art: 'chalk', y: 42, keep: 1 }, { spot: 'pack', x: 178, art: 'pack' }, { pick: /Sleep/, x: 242, art: 'blanket', y: -3 }, { pick: /keypad/, x: 318, art: 'steeldoor' }] },
    keypad: { from: 'cave', panel: 1 }, overslept: { from: 'cave', talk: 1 },
    cache: { set: 'cache', w: 350, at: 90, left: /road/, goal: 'The road is back to the left.', props: [['shelf1', 118, 0], ['shelf2', 168, 0], ['shelf3', 218, 0], ['fridge', 262, 0], ['bunk', 310, 0], ['lamp', 140, 100], ['lamp', 250, 100]], lights: [[140, 90, 70, '#ffd98a'], [250, 90, 70, '#ffd98a']], things: [{ pick: /Lock/, x: 40, art: 'steelopen', label: 'Lock the door and stay for good' }] },

    river: { set: 'river', w: 500, at: 450, props: wood(31, 500), left: /road/, goal: 'The road is to the left, along the bank.', foes: [[1, 120]],
      things: [{ spot: 'boat', x: 262, keep: 1 }, { pick: /Row/, x: 262 }, { spot: 'reeds', x: 372, art: 'reeds', y: -6, keep: 1 }] },
    road: { set: 'road', w: 780, at: { bus: 318, house: 566, field: 730, cave: 70, slip: 730, _: 100 }, props: [['pine2', 110, 0], ['pine1', 380, 0], ['house', 568, 0], ['pine3', 690, 0], ['sign', 738, -3], ['bus', 268, -10]], left: /oar/, right: /field/, goal: 'Bus, house, the ridge on the left, or the field on the right.',
      foes: s => s.flags.road > 1 ? [[2, 460], ...(s.noise >= 1 ? [[3, 700]] : [])] : [], lights: [[523, 34, 46, '#ffc85a']],
      things: [{ pick: /inside the bus/, x: 318 }, { pick: /inside the house/, x: 566 }, { pick: /ridge|steel door/, x: 40, art: 'climbpath' }] },
    chased: { set: 'road', w: 620, at: 320, props: [['pine2', 90, 0], ['pine1', 400, 0], ['pine3', 560, 0], ['bus', 150, -10]], waves: { n: 9, sec: 20, v: 1.1, both: 1 }, things: [{ pick: /ditch/, x: 236, art: 'ditch', y: -14 }], shoot: /Open fire/, win: 'road', hits: 3, goal: 'Too many. Shoot, or get in the ditch.' },
    chasedshoot: { from: 'chased', live: 1, waves: { n: 9, sec: 20, v: 1.1, both: 1 }, hits: 3, bites: 1, goal: 'Hold the road.' },
    chasedsneak: { set: 'road', w: 460, at: 60, props: [['pine1', 90, 0], ['pine3', 300, 0]], sneak: { goal: 390, low: 9 }, watch: [[0, 150], [2, 205], [1, 262], [3, 320]] },
    ditchlost: { from: 'chasedsneak', talk: 1 },

    bus: { set: 'bus', w: 440, at: 350, goal: 'The door is behind you.', props: [['seat', 40, 0], ['iv', 72, 0], ['seat', 152, 0], ['iv', 184, 0], ['seat', 244, 0]], lights: [[404, 34, 34, '#7fe0a8']],
      things: [{ spot: 'coat', x: 104, art: 'coatseat', keep: 1 }, { spot: 'twinkie', x: 206, art: 'cakeseat', keep: 1 }, { spot: 'list', x: 246, y: 30, keep: 1 }, { spot: 'box', x: 288, art: 'firstaid', y: 50, keep: 1 }, { pick: /outside/, x: 350, art: 'steelopen', label: 'Step back outside' }, { spot: 'cab', x: 408, art: 'cab', keep: 1 }] },
    twinkie: { from: 'bus', talk: 1 }, ate: { from: 'bus', talk: 1 }, radio: { from: 'bus', panel: 1 }, heard: { from: 'bus', talk: 1 },
    house: { set: 'house', w: 430, at: { cellarwin: 372, cellarlost: 372, _: 50 }, goal: 'Search the house, or see what is in the cellar.', props: [['window', 86, 48], ['table', 196, 0]], lights: [[197, 34, 78, '#ffc85a'], [86, 64, 24, '#7fb0d0']],
      things: [{ pick: /road/, x: 34, art: 'door' }, { spot: 'pantry', x: 138, art: 'shelf2', keep: 1 }, { spot: 'photo', x: 200, art: 'photo', y: 56 }, { spot: 'oar', x: 262, art: 'oar', y: 58 }, { spot: 'closet', x: 318, art: 'closet', keep: 1 }, { pick: /cellar/, x: 386, art: 'cellardoor', always: 1 }] },
    cellar: { set: 'cellar', w: 400, at: 62, props: [['stairs', 24, 0], ['flareshelf', 356, 26]], sneak: { goal: 336 }, watch: [[0, 112], [1, 150], [2, 188], [3, 226], [0, 262], [2, 298]], lights: [[356, 34, 26, '#ff8a3a']] },
    cellarwin: { from: 'cellar', talk: 1 }, cellarlost: { from: 'cellar', talk: 1 },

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
    smokeshoot: { from: 'smoke', live: 1, waves: { n: 10, sec: 20, v: 1.6 }, hits: 3, bites: 1, goal: 'These ones are fast.' },
    smokesneak: { set: 'forest', w: 460, at: 60, props: [...wood(41, 460), ['pyre', 160, -3], ['fire', 130, 26], ['fire', 165, 30], ['fire', 198, 24], ['body', 260, -5, true], ['body', 330, -5, true], ['body', 80, -5, true]], lights: [[165, 40, 120, '#ff9a4a']], sneak: { goal: 400, low: 4 }, watch: [[3, 235], [1, 290], [0, 345]] },
    smokerun: { from: 'smoke', talk: 1 },
    wadebite: { set: 'forest', w: 420, at: 180, props: wood(64, 420), talk: 1, meet: 1 }, wadecured: { from: 'wadebite', talk: 1, meet: 1 },

    boat: { set: 'boat', w: 400, at: 200, talk: 1 },
    bridge: { set: 'bridge', w: 640, at: 50, props: [['tent', 560, 4], ['tentdark', 622, 4]], doze: 1, foes: [[0, 300], [1, 318], [2, 338], [3, 352], [0, 370], [2, 392], [1, 408], [3, 430], [2, 448], [0, 466], [1, 484]], wake: 236, dash: 1, things: [{ pick: /Creep/, x: 196 }], shoot: /Shoot/, verbs: [/Twinkie/, /Wade/], cast: s => friend(s, 24), hits: 3, lose: 'bridgelost', win: 'gate', goal: 'A dozen of them on the only bridge.' },
    bridgesneak: { set: 'bridge', w: 560, at: 90, props: [['tent', 520, 4]], sneak: { goal: 470, hang: 1 }, watch: [[0, 170], [1, 196], [3, 226], [2, 262], [0, 292], [1, 322], [3, 356], [2, 392]] },
    bridgeshoot: { from: 'bridge', live: 1, hits: 3, bites: 1, goal: 'Clear the bridge.' },
    bridgelost: { from: 'bridgesneak', talk: 1 }, bridgetwinkie: { from: 'bridge', talk: 1, lure: 230 }, bridgewade: { from: 'bridge', talk: 1, lure: -60 },
    gate: { set: 'camp', w: 560, at: 60, props: camp, lights: [[240, 88, 80, '#fff0c8'], [90, 24, 40, '#ffd98a'], [45, 10, 46, '#ff9a4a']], cast: s => [['dana', 300, -1], ...friend(s, 30)], things: [{ menu: 1, x: 300, label: 'Talk to the woman with the clipboard' }], goal: 'The truck is right there.' },
    shelter: { set: 'forest', w: 420, at: 180, props: [...wood(12, 420), ['shelter', 200, 0], ['logs', 280, 0]], talk: 1, cast: () => [['priya', 236, -1]] },
    beans: { from: 'cache', talk: 1, cast: () => [['dana', 128, -1]] },
    weir: { set: 'river', w: 420, at: 200, props: wood(38, 420), talk: 1 },
    heli: { set: 'forest', w: 420, at: 190, props: [...wood(71, 420), ['bush', 200, -4, true]], lights: [[210, 90, 130, '#ff5a47']], talk: 1, cast: s => friend(s, 226) },
    late: { set: 'road', w: 420, at: 160, props: [['pine2', 60, 0], ['sign', 260, -3], ['chain', 340, 0], ['chain', 404, 0]], talk: 1, cast: s => friend(s, 130) },

    /* ---- the week ---- */
    down: { set: 'road', w: 420, at: 190, props: [['pine1', 80, 0], ['pine3', 320, 0]], talk: 1, flat: 1, cast: s => [[s.buddy || (s.night === 1 ? (s.flags.wade === 'with' ? 'wade' : 'priya') : 'dana'), 158, 1]] },
    stuck: { set: 'camp', w: 560, at: 250, props: camp, talk: 1, cast: s => [['dana', 288, -1], ['priya', 410, 1], ['mort', 214, 1], ['junie', 330, -1], ...(s.pals.wade ? [['wade', 352, -1]] : [])] },
    dream1: { set: 'police', dream: 1, w: 360, at: 150, props: [['bigdesk', 180, 0], ['files', 300, 0], ['window', 60, 48]], talk: 1, cast: () => [['theoh', 222, -1]] },
    dream2: { set: 'ward', dream: 1, w: 360, at: 130, props: [['bigdesk', 200, 0], ['poster', 280, 44]], talk: 1, cast: () => [['theoh', 100, 1], ['finch', 236, -1]] },
    dream3: { set: 'ward', dream: 1, w: 360, at: 150, props: [['vending', 80, 0], ['poster', 290, 44], ['gurney2', 270, 0]], talk: 1, cast: () => [['theoh', 186, -1]] },
    dream4: { set: 'bus', dream: 1, w: 360, at: 170, props: [['seat', 60, 0], ['seat', 260, 0], ['iv', 110, 0]], talk: 1, cast: () => [['theoh', 200, -1]], lights: [[200, 30, 60, '#ff8a5a']] },
    morn: { set: 'camp', day: 1, w: 560, at: 200, props: camp, talk: 1, cast: s => [['dana', 236, -1], ...(s.pals.priya ? [['priya', 270, -1]] : []), ...(s.pals.wade ? [['wade', 160, 1]] : []), ['junie', 130, 1]] },
    camp: { set: 'camp', day: 1, hub: 1, w: 800, at: 330, goal: 'Everything takes an hour except talking.',
      props: s => [['tent', 96, 0], ['tentdark', 262, 0], ['truck', 560, -4], ['campfire', 200, -4], ['generator', 392, 0], ['crate', 440, 0], ['chain', 660, 0], ...(s.truck > 1 ? [['flood', 610, 0]] : []), ...s.dead.map((_, i) => ['cross', 26 + i * 20, -2])],
      cast: s => [['dana', 336, -1], ['junie', 166, 1], ...['wade', 'priya', 'mort', 'kev'].filter(k => s.pals[k]).map(k => [k, { wade: 128, priya: 520, mort: 282, kev: 612 }[k], -1])],
      things: s => [{ pick: /graves/, x: 36, y: 24 }, { pick: /Junie/, x: 166, y: 30 }, { pick: /Wade/, x: 128, y: 44 }, { pick: /eat$/, x: 206, y: 4 }, { pick: /Mort/, x: 282, y: 44 }, { pick: /Dana/, x: 330, y: 44 }, { pick: /notice/, x: 364, art: 'notice' }, { pick: /radio/, x: 416, y: 40 }, { pick: /workbench/, x: 468, art: 'bench' }, { pick: /Priya/, x: 520, y: 44 }, { pick: /truck/, x: 572, y: 40 }, { pick: /Kev/, x: 618, y: 44 }, { pick: /scrap heap/, x: 688, art: 'wreck1', y: -4 }, { pick: /wall/, x: 760, art: 'barricade', f: s.wall }] },
    bench: { from: 'camp', talk: 1 }, board: { from: 'camp', talk: 1 }, chat: { from: 'camp', talk: 1 }, reply: { from: 'camp', talk: 1 }, confess: { from: 'camp', talk: 1 }, graves: { from: 'camp', talk: 1 }, bern: { from: 'camp', talk: 1 },
    supper: { set: 'camp', w: 420, at: 150, props: [['tent', 70, 0], ['tentdark', 340, 0], ['campfire', 200, -4], ['crate', 260, 0]], lights: [[200, 14, 130, '#ff9a4a']], talk: 1, cast: s => around(s, 200) },
    blood: { from: 'supper', talk: 1 },
    ask: { set: 'camp', w: 560, at: 280, props: s => [['tentdark', 62, 0], ['tent', 176, 0], ['campfire', 250, -4], ['tentdark', 372, 0], ['truck', 480, -4]], lights: [[250, 14, 90, '#ff9a4a'], [176, 24, 40, '#ffd98a']], cast: s => [['dana', 306, -1], ['mort', 212, 1], ['priya', 432, -1], ...(s.pals.wade ? [['wade', 344, -1]] : [])], things: [{ spot: 'wash', x: 62, y: 30, keep: 1 }, { spot: 'desk', x: 176, y: 30, keep: 1 }, { menu: 1, x: 306, label: 'Tell Dana what you think' }, { spot: 'cot', x: 372, y: 30, keep: 1 }, { spot: 'tools', x: 432, y: 30, keep: 1 }], goal: 'Four places to look. Then tell Dana.' },
    own: { from: 'ask', talk: 1 }, rightmort: { from: 'ask', talk: 1 }, mortsaved: { from: 'ask', talk: 1 }, mortwalk: { from: 'ask', talk: 1 }, wrong: { from: 'ask', talk: 1 },
    mortcage: { set: 'camp', w: 420, at: 150, props: [['cage', 230, 0], ['tentdark', 70, 0]], talk: 1, lights: [[230, 30, 60, '#ffd98a']] },
    power: { from: 'ask', talk: 1, dim: 1 }, pick: { set: 'camp', w: 420, at: 200, props: [['tentdark', 70, 0], ['chain', 300, 0], ['chain', 364, 0]], talk: 1, dim: 1, cast: s => ['wade', 'priya', 'kev'].filter(k => s.pals[k]).map((k, i) => [k, 230 + i * 26, -1]) },
    trail: { set: 'forest', w: 720, at: 40, props: [...wood(37, 720), ...tall(720)], foes: [['crawler', 190], ['crawler2', 300], [2, 390], ['crawler', 430], ['crawler', 560], ['crawler2', 610]], things: [{ spot: 'sash', x: 250, art: 'jacket', y: 14 }, { spot: 'snare', x: 480, art: 'body', y: -4, keep: 1 }], right: /humming/, goal: 'Follow the humming, to the right. Watch the grass.' },
    scouts: { set: 'forest', w: 620, at: 40, props: [...wood(58, 620), ['tentdark', 110, 0], ['tentdark', 250, 0], ['campfire', 330, -4], ['tentdark', 400, 0], ['crate', 560, 0]], lights: [[330, 14, 80, '#ff9a4a']], cast: () => [['scout', 540, 1]], things: [{ spot: 'mess', x: 110, y: 30, keep: 1 }, { spot: 'letter', x: 190, art: 'sign', keep: 1 }, { spot: 'craft', x: 292, art: 'desk', keep: 1 }, { menu: 1, x: 486, y: 40, label: 'Approach the scoutmaster' }], goal: 'Search the camp, then deal with the big one on the right.' },
    gil: { set: 'forest', w: 460, at: 130, props: [...wood(58, 460), ['campfire', 60, -4], ['tentdark', 400, 0]], lights: [[60, 14, 80, '#ff9a4a']], foes: [['scout', 300]], live: 1, goal: 'When he puts his head down, get out of the way.' },
    gilwin: { from: 'gil', talk: 1 }, gilsalute: { from: 'scouts', talk: 1 },
    back2: { set: 'camp', w: 480, at: 90, props: [['tent', 60, 0], ['tentdark', 380, 0], ['truck', 300, -4]], talk: 1, cast: () => [['dana', 300, -1]], foes: [['mortz', 190], [1, 420], [2, 452]] },
    mortfight: { from: 'back2', live: 1, foes: [['mortz', 220], [1, 400], [2, 432], [3, 470], [0, 20]], goal: 'Sorry, Mort.' }, mortdone: { from: 'back2', talk: 1 },

    town: { set: 'street', w: 900, at: s => s.flags.town ? 450 : 40, props: [['streetlamp', 40, 0], ['pharmacy', 170, 0], ['streetlamp', 268, 0], ['school', 420, 0], ['streetlamp', 545, 0], ['police', 660, 0], ['wreck2', 330, -13, true], ['streetlamp', 780, 0]], lights: [[56, 90, 60, '#ffe9a8'], [284, 90, 60, '#ffe9a8'], [561, 90, 60, '#ffe9a8'], [796, 90, 60, '#ffe9a8'], [483, 46, 26, '#ffc85a']], foes: s => s.flags.town > 1 ? [] : s.flags.town ? [[1, 700], ['crawler', 250]] : [[0, 330], [3, 560], [2, 800]],
      things: [{ pick: /pharmacy/, x: 168, y: 40 }, { pick: /school/, x: 420, y: 40 }, { pick: /police/, x: 666, y: 40 }], right: /home/, goal: s => s.flags.town > 1 ? 'Home is to the right.' : `Time for ${s.flags.town ? 'one more building' : 'two buildings'}.` },
    pharm: { set: 'shop', w: 460, at: 36, props: queue, cast: () => [], doze: 1, foes: [[0, 170], [1, 196], [2, 222], [3, 248], [1, 274], [0, 300]], things: [{ pick: /number/, x: 80, art: 'ticket' }], crouch: /Creep/, attack: /Jump/, verbs: [/Creep/], goal: 'Take a number, crouch to creep past, or start swinging.' },
    pharmsneak: { set: 'shop', w: 460, at: 60, props: queue, sneak: { goal: 360 }, watch: [[0, 150], [1, 180], [2, 212], [3, 244], [1, 276], [0, 306]] },
    pharmturn: { from: 'pharmsneak', talk: 1 }, pharmwait: { from: 'pharm', talk: 1 }, pharmfight: { from: 'pharm', live: 1, foes: [[0, 180], [1, 230], [2, 280], [3, 330], [1, 380], [0, 430]], goal: 'Form an orderly queue.' },
    pharmin: { set: 'shop', w: 380, at: 60, props: [['shelf1', 60, 0], ['shelf3', 250, 0]], left: /street/, things: [{ spot: 'recall', x: 120, art: 'desk', keep: 1 }, { spot: 'fridge', x: 176, art: 'fridge', keep: 1 }, { spot: 'drawer', x: 300, art: 'shelf2', keep: 1 }, { spot: 'shutter', x: 350, y: 20, keep: 1 }], goal: 'Help yourself. The street is to the left.' },
    school: { set: 'school', w: 640, at: { locker: 330, lockerin: 330, choirwin: 540, _: 40 }, props: [['lockers2', 262, 0], ['desk', 500, 0]], left: /street/, foes: s => s.flags.schooled ? [] : [[2, 400], [1, 520]], things: s => [{ spot: 'board', x: 146, art: 'board', y: 34, keep: 1 }, { pick: /locker/, x: 332, art: 'lockers1' }, { spot: 'cloak', x: 410, art: 'closet', keep: 1 }, { spot: 'canteen', x: 470, art: 'shelf2', keep: 1 }, { pick: /music/, x: 560, art: 'door' }], goal: 'The street is back to the left.' },
    locker: { from: 'school', panel: 1 }, lockerin: { from: 'school', talk: 1 },
    choir: { set: 'school', w: 420, at: 60, props: [['desk', 110, 0], ['desk', 160, 0], ['bigdesk', 330, 0]], foes: [['screamer', 330], [3, 230], [1, 270], [2, 300], [0, 390]], live: 1, goal: 'Interrupt her before she gets the note out.' }, choirwin: { from: 'choir', talk: 1 },
    police: { set: 'police', w: 520, at: 40, props: [['files', 170, 0], ['notice', 300, 0]], left: /street/, cast: s => s.pals.kev ? [] : [['kev', 408, -1]], things: s => [{ spot: 'report', x: 96, art: 'bigdesk', keep: 1 }, { spot: 'coffee', x: 236, art: 'crate', keep: 1 }, { pick: /cell/, x: 408, art: 'cell', front: 1 }], goal: 'The voice is coming from the right. The street is to the left.' },
    kevcell: { from: 'police', talk: 1 },
    rudd: { set: 'police', w: 460, at: 60, props: [['armory', 390, 0], ['files', 60, 0], ['bigdesk', 240, 0]], foes: [['chief', 320]], live: 1, goal: 'Armor. Light in the visor, wait for a miss, or use fire.' }, ruddwin: { from: 'rudd', talk: 1, cast: () => [['kev', 200, -1]] },
    wayhome: { set: 'street', w: 520, at: 260, props: [['streetlamp', 100, 0], ['wreck1', 190, 0], ['streetlamp', 400, 0]], lights: [[116, 90, 60, '#ffe9a8'], [416, 90, 60, '#ffe9a8']], talk: 1, foes: s => s.flags.rudd ? [] : [['chief', 390]] },
    parade: { from: 'wayhome', live: 1, waves: { n: 15, sec: 32, v: 1.15, max: 7, both: 1, kinds: [0, 1, 2, 3, 'crawler', 2, 'screamer', 1] }, goal: 'Thin out the parade.' },
    ruddout: { from: 'wayhome', live: 1, foes: [['chief', 390]], goal: 'Light in the visor, wait for a miss, or use fire.' }, keys: { from: 'wayhome', talk: 1 },

    hosp: { set: 'street', w: 620, at: 40, props: [['streetlamp', 120, 0], ['hospital', 400, 0], ['wreck1', 220, 0]], lights: [[136, 90, 60, '#ffe9a8'], [400, 40, 70, '#bff4dc']], foes: [['cop', 330], [1, 480]], things: [{ spot: 'amb', x: 560, art: 'ambulance', keep: 1 }, { pick: /front/, x: 400, y: 40 }, { pick: /pass/, x: 312, y: 30 }], goal: 'The doors are straight ahead.' },
    lobby: { set: 'ward', w: 480, at: 40, props: [['poster', 60, 44], ['gurney', 330, 0]], foes: [['cop', 330], [0, 390]], lights: [[270, 34, 60, '#ff8a7a']], things: [{ spot: 'visitors', x: 160, art: 'reception', keep: 1 }, { spot: 'vend', x: 270, art: 'vending', keep: 1 }, { pick: /stairs/, x: 430, art: 'lift', label: 'Take the stairs to the ward' }], goal: 'The stairs are at the far end.' },
    ward: { set: 'ward', w: 620, at: { lift: 560, _: 40 }, props: [['gurney', 120, 0], ['iv', 160, 0], ['gurney2', 220, 0], ['gurney', 420, 0], ['iv', 470, 0], ['gurney2', 510, 0]], foes: s => s.flags.bell ? [] : [['crawler2', 230], ['crawler', 430], [1, 520]], lights: [[320, 34, 50, '#bff4dc']], things: [{ spot: 'bed', x: 320, art: 'mybed', keep: 1 }, { spot: 'locker', x: 372, art: 'crate', keep: 1 }], right: /lift/, goal: 'Your bed is in the middle. The lift is past the far end.' },
    wadez: { set: 'ward', w: 420, at: 110, props: [['gurney', 60, 0], ['poster', 220, 44]], talk: 1, foes: [['wadez', 250]] }, wadefight: { from: 'wadez', live: 1, foes: [['wadez', 230], ['crawler', 360], [2, 400]], goal: 'He’d want it quick.' }, wadename: { from: 'wadez', talk: 1 }, wadedone: { from: 'wadez', talk: 1 },
    bell: { set: 'ward', w: 460, at: 70, props: [['gurney', 60, 0], ['reception', 330, 0], ['lift', 430, 0]], foes: [['bell', 320]], live: 1, goal: 'When she breathes in, stop her.' }, bellwin: { from: 'bell', talk: 1 },
    lift: { set: 'ward', w: 360, at: 150, props: [['lift', 200, 0]], panel: 1 },
    lab: { set: 'lab', w: 640, at: { labwade: 330, _: 40 }, props: [['tank', 170, 0], ['tank', 214, 0], ['tank', 300, 0], ['tank', 344, 0], ['console', 520, 0]], lights: [[170, 40, 50, '#7fe0a8'], [214, 40, 50, '#7fe0a8'], [300, 40, 50, '#7fe0a8'], [344, 40, 50, '#7fe0a8']], cast: () => [['finch', 566, -1]], things: s => [{ spot: 'tank', x: 90, art: 'lift', keep: 1 }, { pick: /orange cap/, x: 257, art: 'tank', anim: 1 }, { spot: 'fridge', x: 404, art: 'fridge', keep: 1 }, { spot: 'memo', x: 458, art: 'files', keep: 1 }, { pick: /salad/, x: 566, y: 44 }], goal: 'Dr. Finch is at the far end. Look around first.' },
    labwade: { from: 'lab', talk: 1, cast: () => [['wade', 282, -1]] }, finch: { from: 'lab', talk: 1 }, finchno: { from: 'lab', talk: 1 }, finchcake: { from: 'lab', talk: 1 },
    labrun: { set: 'lab', w: 760, at: 700, props: [['tank', 300, 0], ['tank', 400, 0], ['tank', 500, 0], ['lift', 30, 0], ['console', 640, 0]], lights: [[300, 40, 60, '#ff5a47'], [500, 40, 60, '#ff5a47']], waves: { n: 7, sec: 40, v: 1.5, both: 1 }, live: 1, dashleft: 1, goal: 'Get to the lift, on the left.' },
    home: { set: 'camp', w: 480, at: 130, props: [['tent', 60, 0], ['campfire', 210, -4], ['tentdark', 380, 0]], lights: [[210, 14, 100, '#ff9a4a']], talk: 1, cast: s => around(s, 210) },

    ultimatum: { set: 'camp', w: 520, at: 220, props: s => [['tentdark', 70, 0], ['campfire', 140, -4]], wall: 330, talk: 1, lights: [[480, 40, 110, '#fff8d8']], cast: s => around(s, 170) },
    stand1: { set: 'camp', w: 560, at: 270, props: () => [['tentdark', 70, 0], ['campfire', 140, -4]], wall: 330, allies: 1, live: 1, lights: [[530, 40, 110, '#fff8d8']], waves: { n: 34, sec: 45, v: 1.5, max: 11, side: 1, back: 4, kinds: [0, 1, 2, 3, 'crawler', 0, 'crawler2'] }, goal: 'Hold the wall.' },
    lull: { from: 'stand1', talk: 1 },
    stand2: { from: 'stand1', live: 1, allies: 1, waves: { n: 40, sec: 50, v: 1.6, max: 12, side: 1, back: 3, kinds: ['cop', 2, 0, 'brute', 'screamer', 3, 1, 'cop'] }, goal: 'Hold what’s left of the wall.' },
    theo: { set: 'field', w: 520, at: 190, props: meadow(520), talk: 1, lights: [[480, 40, 110, '#fff8d8']], foes: [['theo', 300]] }, theotalk: { from: 'theo', talk: 1 },
    theofight: { from: 'theo', live: 1, foes: [['theo', 330]], goal: 'Dodge when he drops his head.' }, theodown: { from: 'theo', talk: 1 }, theogone: { from: 'theo', talk: 1 }, theosample: { from: 'theo', talk: 1, cast: () => [['theoh', 240, -1]], gone: 1 }, theocake: { from: 'theo', talk: 1, cast: () => [['theoh', 240, -1]], gone: 1 },
    dawn: { set: 'camp', w: 480, at: 170, props: [['tent', 60, 0], ['truck', 330, -4], ['campfire', 200, -4]], talk: 1, cast: s => [...around(s, 210), ...(s.flags.theo === 'saved' ? [['theoh', 146, 1]] : [])] },
    rabbitback: { set: 'camp', w: 420, at: 150, props: [['tentdark', 60, 0], ['barricade', 220, 0]], talk: 1, cast: () => [['rabbit', 200, -1]] },
    seat: { from: 'dawn', talk: 1 }, busted: { from: 'smuggle', talk: 1 },
    smuggle: { set: 'camp', w: 560, at: 210, props: camp, lights: [[240, 88, 80, '#fff0c8'], [90, 24, 40, '#ffd98a']], sneak: { goal: 385, tall: 1 }, watch: [['dana', 300]] },
  };
  /* The picture behind each ending. */
  const End = { e_truck: 'ride', e_smuggle: 'ride', e_zero: 'ride', e_pet: 'camp', e_cure: 'island', e_best: 'island', e_two: 'porch', e_boat: 'island', e_stay: 'camp', e_beans: 'cache', e_walk: 'walk', e_alone: 'walk', e_finch: 'bed', e_traded: 'walk' };
  /* Every way a choice can be reached in a room. The tests use this too. */
  const things = (r, s) => typeof r.things === 'function' ? r.things(s) : r.things || [];
  const ways = (r, s) => [r.left, r.right, r.attack, r.shoot, r.shine, r.crouch, ...(r.verbs || []), ...(r.menu || []), ...things(r, s).map(t => t.pick)].filter(Boolean);
  const reach = (node, c, s) => { const r = R[node]; return !!(r.talk || things(r, s).some(t => t.menu) || ways(r, s).some(w => w.test(c.t))); };
  return { R, End, reach, things };
})();
if (typeof module !== 'undefined') module.exports = Rooms;
