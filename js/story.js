/* The story. Each place has a scene, some text, things to search (spots) and choices.
   A place can also start an action scene (game), with a place to go if you win or lose.
   because: a line that looks back at something you did. A spot’s do, and a choice’s risk, are what the list on screen says.
   Spot x and y are in scene units, 1000 wide by 640 tall. */
var Story = (() => {
  const C = typeof Core !== 'undefined' ? Core : require('./core.js');
  const { has, give, drop, hurt, bite, loud, heal } = C;
  const rab = s => s.rabbit || 'the rabbit';
  const withWade = s => s.flags.wade === 'with';

  const N = {
    /* ---------- The forest ---------- */
    clearing: {
      scene: 'clearing', title: 'You wake up in the forest',
      text: () => [
        'Covid mutated in the spring. By summer, the people it killed had stopped staying down.',
        'You remember a bus. You don’t remember getting off it. Now it is dusk, you are on your back in the pine needles, and there is no one by you.',
        'You have a flashlight. Search what you like, but every search costs ten minutes and the night is only so long.'],
      spots: [
        { id: 'wrist', x: 322, y: 520, label: 'Your own wrist', do: 'Check your own wrist', run: s => { give(s, 'band'); return 'A hospital band. Under it is a bite mark, weeks old and fully healed. People don’t heal from those.'; } },
        { id: 'jacket', x: 640, y: 492, label: 'A torn jacket', do: 'Go through the torn jacket', run: s => { give(s, 'bandage'); s.flags.truck = true; return 'In the pocket is a bandage and a note: “If we get split up, go to the tents past the footbridge. Last truck out leaves at 6:00.”'; } },
        { id: 'tracks', x: 486, y: 566, label: 'Tracks in the mud', do: 'Look at the tracks in the mud', run: () => 'Boots went left, toward the sound of water. Something barefoot went right, dragging one leg.' }],
      choices: () => [
        { t: 'Go left, toward the water', to: 'river', cost: 40 },
        { t: 'Go right, into the trees', to: 'woods', cost: 30 }] },

    woods: {
      scene: 'woods', title: 'It was standing so still', because: s => s.found['clearing:tracks'] ? 'You read the tracks. Something barefoot went this way. You came anyway.' : '',
      text: () => ['You took it for a tree. Then the tree breathes in.', 'It is much bigger than you, and it lunges for your hand.'],
      timer: { sec: 9, to: 'd_slow' },
      choices: () => [
        { t: 'Run', to: 'rustle', cost: 10 },
        { t: 'Punch it in the face', to: 'woodsfight', noise: 1 },
        { t: 'Shine the flashlight in its eyes', to: 'blinded', cost: 10 }] },
    woodsfight: {
      scene: 'woods', title: 'You punch a zombie', text: () => ['You have no weapon and no plan. It has teeth.'],
      game: { type: 'strike', verb: 'Punch', need: 4, miss: 2, zone: .15, speed: 1.15, win: 'woodswin', lose: 'd_hand' } },
    woodswin: {
      scene: 'forest', title: 'Nobody will believe this',
      text: () => ['It goes down like a bookcase. Your knuckles are ruined, but you are standing and it isn’t.', 'There is a first aid pouch on its belt. It never got to use it.'],
      enter: s => { hurt(s, 1); give(s, 'bandage'); s.flags.boxer = true; },
      choices: () => [{ t: 'Keep moving', to: 'rustle', cost: 10 }] },
    blinded: {
      scene: 'woods', title: 'It hates the light',
      text: () => ['The beam hits its eyes and it stops dead, swaying, one hand up like someone woken too early.', 'You walk a slow half circle around it, holding the light steady, and leave it staring at nothing.'],
      choices: () => [{ t: 'Back away into the trees', to: 'rustle', cost: 10 }] },
    rustle: {
      scene: 'rustle', title: 'Two things catch your eye', because: s => s.flags.boxer ? 'Because you punched it, your knuckles are bleeding. The others can smell that.' : '',
      text: () => ['You stop when your lungs do. On your left, a bush is shaking. On your right, something metal shines in a tree trunk.', 'Behind you, more than one voice is groaning. You have time for one of them.'],
      choices: () => [
        { t: 'Look in the bush', to: 'rabbit', cost: 10 },
        { t: 'Take the thing in the tree', to: 'machete', cost: 10, noise: 2 },
        { t: 'Neither. Keep running', to: 'ambush', cost: 5 }] },
    rabbit: {
      scene: 'rabbit', title: 'A rabbit, having dinner', name: true,
      text: () => ['A small rabbit is nibbling on someone’s finger. How cute.', 'It looks at you, decides you will do, and climbs into your jacket. It is going to need a name.'],
      enter: s => { s.flags.rabbit = true; },
      choices: () => [{ t: 'Zip up the jacket and go', to: 'ambush', cost: 5 }] },
    machete: {
      scene: 'machete', title: 'The machete in the tree',
      text: () => ['It takes your whole weight to pull it out. The last owner carved a tally next to it: thirty-one marks, then a line that trails off.'],
      enter: s => give(s, 'machete'),
      choices: () => [{ t: 'Turn around', to: 'ambush', cost: 5 }] },
    ambush: {
      scene: 'ambush', title: 'Three of them', because: s => has(s, 'machete') ? 'Because you took the machete, you have something to swing.' : s.flags.rabbit ? 'Because you looked in the bush, you left something sharp behind in that tree.' : 'Because you didn’t stop, you’re ahead of them. Your hands are also empty.',
      text: s => ['They come out of the trees in a loose line, like people leaving a movie theater.', s.flags.rabbit ? `Inside your jacket, ${rab(s)} goes very still.` : 'There is a dark gap in the rocks behind you, just wide enough.'],
      timer: { sec: 11, to: 'd_slow' },
      choices: s => [
        ...(s.flags.rabbit ? [{ t: `Throw ${rab(s)} to them`, to: 'd_rabbit' }] : []),
        { t: 'Fight them', to: 'ambushfight', need: ['machete'], noise: 1 },
        { t: s.flags.rabbit ? `Run, and hold on to ${rab(s)}` : 'Squeeze into the rocks', to: 'cave', cost: 15 }] },
    ambushfight: {
      scene: 'ambush', title: 'One, two, three', text: () => ['You plant your feet. Wait for each one to reach for you, then swing.'],
      game: { type: 'strike', verb: 'Swing', need: 3, miss: 2, zone: .22, speed: 1, win: 'breather', lose: 'ambushlost' } },
    ambushlost: {
      scene: 'forest', title: 'Teeth', text: () => ['You get two of them. The third gets your shoulder.', 'You tear free and fall backwards into the rocks. The bite is not deep. It doesn’t need to be.'],
      enter: s => { hurt(s, 2); bite(s, 25); },
      choices: () => [{ t: 'Crawl into the dark', to: 'cave', cost: 15 }] },
    breather: {
      scene: 'breather', title: 'Quiet, for once',
      text: () => ['Three bodies, one machete, no bites. You could get used to this.', 'There is good wood here and a rock wall at your back. You could build something. Or you could find out where that bus went.'],
      choices: () => [
        { t: 'Build a shelter and stay', to: 'e_shelter' },
        { t: 'Check the gap in the rocks', to: 'cave', cost: 15 },
        { t: 'Follow the ridge down to the road', to: 'road', cost: 40 }] },

    /* ---------- Cave ---------- */
    cave: {
      scene: 'cave', title: 'The cave has a door in it', because: s => s.bitten ? 'Because one of them got your shoulder, you leave a red line down the rock.' : '',
      redirect: s => s.flags.cache ? 'cache' : null,
      text: s => ['The rocks open into a cave, and at the back of the cave someone has fitted a steel door with a keypad.', s.flags.rabbit ? `${rab(s)} sniffs at the gap under it, very interested.` : 'Cold air comes from under it. It smells of cardboard and canned food.'],
      spots: [
        { id: 'chalk', x: 330, y: 290, label: 'Chalk writing', do: 'Read the chalk writing', run: s => { s.flags.hint = true; return '“Junie, if you forget the code: it’s the number on the bus. Love, Mom.” Under it, a chalk drawing of a rabbit.'; } },
        { id: 'pack', x: 655, y: 512, label: 'An old pack', do: 'Open the old pack', run: s => { give(s, 'water'); return 'A sealed bottle of water and a road map. The road is close, just below the ridge.'; } }],
      choices: () => [
        { t: 'Try the keypad', to: 'keypad' },
        { t: 'Climb down to the road', to: 'road', cost: 40 },
        { t: 'Sleep here until it’s light', to: 'overslept', cost: 480 }] },
    keypad: {
      scene: 'cave', title: 'Three digits', text: s => [s.flags.hint ? 'The number on the bus. If you haven’t seen the bus yet, it can’t be far.' : 'There are a thousand combinations. A clue would help.'],
      game: { type: 'keypad', code: '108', win: 'cache', lose: 'cave' } },
    cache: {
      scene: 'cache', title: 'Behind the steel door', because: s => s.flags.hint ? 'Because you read the chalk, you knew which number to try.' : 'You guessed three digits right, out of a thousand. Buy a lottery ticket, if you see one.',
      text: s => s.flags.cacheSeen > 1 ? ['The shelves are still full and the door still locks. It would be easy to stay.'] : ['Shelves. Floor to ceiling. Food, water, blankets, and a small fridge still humming on a battery.', 'In the fridge is one dose of antivirals. Taped to the door is a letter.'],
      enter: s => { s.flags.cacheSeen = (s.flags.cacheSeen || 0) + 1; if (!s.flags.cache) { s.flags.cache = true; give(s, 'antiviral', 'can', 'letter'); s.shells += 4; } },
      choices: () => [
        { t: 'Lock the door and stay for good', to: 'e_beans' },
        { t: 'Take what you can carry to the road', to: 'road', cost: 40 }] },
    overslept: {
      scene: 'cave', title: 'You slept', text: () => ['You meant to close your eyes for an hour. There is daylight on the cave floor.'],
      choices: () => [{ t: 'Run for the tents', to: 'e_late', cost: 90 }] },

    /* ---------- River and road ---------- */
    river: {
      scene: 'river', title: 'Along the river',
      text: s => has(s, 'oar') ? ['The rowboat is where you saw it, knocking against the bank. Now you have an oar.'] : ['You follow the river and look for signs of people. You find plenty of signs. No people.', 'A rowboat knocks against the bank. The current runs downstream, toward a faint glow.'],
      spots: [
        { id: 'boat', x: 640, y: 470, label: 'The rowboat', do: 'Look over the rowboat', run: s => { s.flags.boat = true; return 'Dry inside and sound underneath. No oars. Whoever owned it probably lived nearby.'; } },
        { id: 'reeds', x: 300, y: 500, label: 'Something in the reeds', do: 'Fish something out of the reeds', run: s => { give(s, 'can'); return 'A cooler, floated down from somewhere better. One can of vegetables left.'; } }],
      choices: s => [
        { t: 'Row downstream', to: 'boat', cost: 40, need: ['oar'] },
        { t: has(s, 'oar') ? 'Walk back to the road' : 'Follow the bank to the road', to: 'road', cost: 30 }] },
    road: {
      scene: 'road', title: 'A bus and a house', because: s => s.flags.road > 1 && s.noise >= 1 ? 'Because you’ve been making noise, there are more of them out here than before.' : s.flags.truck && s.found['clearing:jacket'] ? 'Because you went through that jacket, you know when the truck leaves.' : '',
      redirect: s => s.noise >= 2 && !s.flags.chased ? 'chased' : null,
      text: s => s.flags.road > 1 ? ['The road again. The bus sits where it stopped, and the house watches it.', 'Past the field, on the far side, is higher ground.'] : ['You come out on a road. A bus sits across both lanes with its doors open. Behind it is a house with one lit window.', 'You know that bus. You were on it.'],
      enter: s => { s.flags.road = (s.flags.road || 0) + 1; },
      spots: [{ id: 'sign', x: 900, y: 300, label: 'Something behind the sign', do: 'Look behind the road sign', run: s => { s.shells += 2; return 'A hunting vest, hung where only someone nosy would find it. Two shells in the pocket.'; } }],
      choices: s => [
        { t: 'Go inside the bus', to: 'bus', cost: 5 },
        { t: 'Go inside the house', to: 'house', cost: 5 },
        { t: 'Cross the field to higher ground', to: 'field', cost: 30 },
        { t: s.flags.hint ? 'Climb back up to the steel door' : 'Climb the ridge to the caves', to: 'cave', cost: 40 },
        ...(has(s, 'oar') ? [{ t: 'Take the oar to the river', to: 'river', cost: 30 }] : [])] },
    chased: {
      scene: 'horde', title: 'They heard you', text: () => ['You have been loud tonight. The road is full of them, wall to wall, all walking your way.'],
      enter: s => { s.flags.chased = true; }, timer: { sec: 10, to: 'd_slow' },
      choices: () => [
        { t: 'Open fire', to: 'chasedshoot', need: ['shotgun'] },
        { t: 'Lie flat in the ditch', to: 'chasedsneak' }] },
    chasedshoot: { scene: 'horde', title: 'Hold the road', text: () => ['Let them get close enough to matter.'],
      game: { type: 'shoot', count: 9, sec: 20, win: 'road', lose: 'd_horde' }, },
    chasedsneak: { scene: 'horde', title: 'Face down in the ditch', text: () => ['Crawl when they look away. Freeze when they don’t.'],
      game: { type: 'sneak', speed: 1.1, win: 'road', lose: 'ditchlost' } },
    ditchlost: { scene: 'horde', title: 'A hand on your ankle', text: () => ['One of them trips over you and makes the most of it. You kick free and run until the groaning fades.'],
      enter: s => { hurt(s, 1); bite(s, 20); s.noise = 1; }, choices: () => [{ t: 'Circle back to the road', to: 'road', cost: 30 }] },

    bus: {
      scene: 'bus', title: 'Inside bus 108', because: s => has(s, 'band') ? 'Because you checked your wrist, you notice every blanket has the same stamp as your band.' : '',
      text: () => ['Row after row of empty seats. Blankets, IV stands, a paper cup still standing on an armrest.', 'This was not a normal bus.'],
      spots: [
        { id: 'twinkie', x: 322, y: 424, label: 'A yellow cake on a seat', do: 'Pick up the yellow cake', to: 'twinkie' },
        { id: 'cab', x: 500, y: 268, label: 'The driver’s radio', do: 'Try the driver’s radio', to: 'radio' },
        { id: 'coat', x: 690, y: 400, label: 'A bloody white coat', do: 'Search the bloody white coat', run: s => { give(s, 'notes'); return 'A doctor’s coat, and in the pocket a folded page of notes. You read it twice. You look at your arm.'; } },
        { id: 'box', x: 742, y: 215, label: 'The first aid box', do: 'Open the first aid box', run: s => { give(s, 'bandage'); return has(s, 'bandage') ? 'Mostly picked clean, but there’s a bandage stuck behind the hinge.' : ''; } }],
      choices: () => [{ t: 'Step back outside', to: 'road', cost: 5 }] },
    twinkie: {
      scene: 'twinkie', title: 'A very old Twinkie',
      text: () => ['Best before 2009. The wrapper has a small tear in one corner. You are extremely hungry.'],
      choices: () => [
        { t: 'Eat it', to: 'ate', risk: 'best before 2009', run: s => { s.sick = 1; } },
        { t: 'Put it in your pocket', to: 'bus', run: s => give(s, 'twinkie') }] },
    ate: {
      scene: 'twinkie', title: 'It reminds you of childhood',
      text: () => ['It tastes awful, but it reminds you of being a kid, so you smile.', 'Then your stomach starts to hurt. Then it starts to hurt a lot. You need a doctor, or someone who can fake it, within a couple of hours.'],
      choices: () => [{ t: 'Pretend that’s fine', to: 'bus' }] },
    radio: {
      scene: 'radio', title: 'Something under the static', text: () => ['The dash still has power. Somewhere on this dial there is a voice.'],
      game: { type: 'radio', freq: 96.4, win: 'heard', lose: 'bus' } },
    heard: {
      scene: 'radio', title: 'A voice',
      text: () => ['“…repeat, last truck leaves the tents at oh six hundred. It will not wait.”', '“Spotter aircraft is up until four. If you can’t walk, get to high ground and show a red light. We will come down for a red light.”'],
      enter: s => { s.flags.radio = true; s.flags.truck = true; },
      choices: () => [{ t: 'Hang up the handset', to: 'bus' }] },

    house: {
      scene: 'house', title: 'Inside the house',
      text: s => ['A lamp is burning on the kitchen table. Someone filled it today.', s.flags.cellar ? 'The cellar door is shut and you intend to keep it that way.' : 'Under the floor, something bumps against something else. Slowly. More than once.'],
      spots: [
        { id: 'closet', x: 735, y: 300, label: 'The closet', do: 'Open the closet', run: s => { give(s, 'shotgun'); s.shells += 6; return 'Coats, boots, and a double-barrel shotgun with a box of shells.'; } },
        { id: 'pantry', x: 270, y: 235, label: 'The pantry shelf', do: 'Search the pantry shelf', run: s => { give(s, 'can', 'water'); return 'Canned vegetables and a full bottle of water, lined up by someone tidy.'; } },
        { id: 'photo', x: 480, y: 210, label: 'A photo on the wall', do: 'Look at the photo on the wall', run: s => { give(s, 'photo'); return 'A family of three. The man wears an orange cap. The dust on the frame has fingerprints in it, fresh ones.'; } },
        { id: 'oar', x: 615, y: 250, label: 'Something long on hooks', do: 'Take the long thing off its hooks', run: s => { give(s, 'oar'); return 'An oar. There are hooks for two.'; } }],
      choices: s => [
        { t: 'Go back out to the road', to: 'road', cost: 5 },
        ...(s.flags.cellar ? [] : [{ t: 'Open the cellar', to: 'cellar', cost: 5 }])] },
    cellar: {
      scene: 'cellar', title: 'They are asleep standing up',
      text: () => ['Six of them, swaying, foreheads against the wall. Past them, on a shelf, an orange flare gun.', 'Move while they sway away from you. Stop when a head turns.'],
      enter: s => { s.flags.cellar = true; },
      game: { type: 'sneak', speed: 1, win: 'cellarwin', lose: 'cellarlost' } },
    cellarwin: { scene: 'cellar', title: 'There and back', text: () => ['You lift the flare gun off its shelf like it’s made of eggshell, then climb the stairs backwards.'],
      enter: s => give(s, 'flare'), choices: () => [{ t: 'Close the door very gently', to: 'house', cost: 10 }] },
    cellarlost: { scene: 'cellar', title: 'A stair creaks', text: () => ['Six heads come up at once. You make it out, but not before one of them gets its teeth through your sleeve.', 'You wedge a chair under the handle. It holds. The flare gun stays down there.'],
      enter: s => { hurt(s, 1); bite(s, 20); loud(s, 2.5); }, choices: () => [{ t: 'Catch your breath', to: 'house', cost: 10 }] },

    /* ---------- The stranger ---------- */
    field: {
      scene: 'field', title: 'Someone in the distance', because: s => s.flags.cellar && s.bitten ? 'Because of what happened in that cellar, your sleeve is sticking to your arm.' : '',
      text: s => ['There’s a figure at the far fence. It’s walking in a straight line, which is more than most people manage these days.', has(s, 'photo') ? 'It is wearing an orange cap.' : 'It hasn’t seen you yet.', ...(s.sick ? ['Your stomach makes a noise you can hear outside your body.'] : [])],
      timer: { sec: 16, to: 'wade' },
      choices: s => [
        { t: 'Call for help', to: s.sick ? 'collapse' : 'wade', noise: 1 },
        { t: 'Attack', risk: 'no going back', to: s.sick ? 'd_twinkie' : has(s, 'shotgun') && s.shells ? 'missed' : 'd_fists', noise: has(s, 'shotgun') ? 2 : 0, run: s => { if (has(s, 'shotgun') && s.shells) s.shells--; } },
        { t: 'Creep up and grab him from behind', to: 'strangle', risk: 'noisy' },
        { t: 'Slip past without being seen', to: 'slip' }] },
    slip: { scene: 'field', title: 'Low through the grass', text: () => ['He keeps stopping to look back. Move when he isn’t.'],
      game: { type: 'sneak', speed: .9, human: true, win: 'lookout', lose: 'caught' } },
    caught: { scene: 'wade', title: '“I can see you, you know”', text: () => ['He has a pistol out, but he’s holding it like he’d rather not. “You sneak like a cow. Are you bit, or just rude?”'],
      enter: s => { s.flags.sneaky = true; },
      choices: s => [{ t: 'Apologize', to: s.sick ? 'collapse' : 'wade' }] },
    missed: {
      scene: 'wade', title: 'You miss completely',
      enter: s => { s.flags.shotAt = true; },
      text: () => ['The blast takes the top off a fence post. The person turns and runs straight at you, waving both arms.'],
      timer: { sec: 8, to: 'wade' },
      choices: () => [
        { t: 'Shoot again', to: 'shotwade', noise: 3, run: s => { s.shells = Math.max(0, s.shells - 1); } },
        { t: 'Lower the gun and talk', to: 'wade' }] },
    shotwade: {
      scene: 'cap', title: 'He wasn’t a zombie',
      text: s => ['He sits down in the grass, looks at you with great disappointment, and dies.', has(s, 'photo') ? 'It’s the man from the photograph.' : 'An orange cap rolls to a stop at your feet.', 'Then you hear it. Every one of them for a mile around heard that too.'],
      enter: s => { s.flags.wade = 'dead'; }, choices: () => [{ t: 'Look up', to: 'horde' }] },
    strangle: {
      scene: 'wade', title: 'Your heart races',
      text: () => ['You get an arm around his neck. He’s warm. He’s swearing. Zombies do neither.', 'You let go, but the two of you have made a lot of noise, and he takes one look over your shoulder and bolts.'],
      enter: s => { s.flags.wade = 'gone'; loud(s, 2); }, choices: () => [{ t: 'Turn around', to: 'horde' }] },
    horde: {
      scene: 'horde', title: 'About thirty of them', because: s => s.flags.wade === 'dead' ? 'Because you fired twice, every one of them knows where you are.' : 'Because you grabbed him, he’s gone, and he was the one with the pistol.',
      text: () => ['They pour over the field in no hurry at all. There’s one tall tree. There’s also the option of being very stupid.'],
      timer: { sec: 10, to: 'd_slow' },
      choices: () => [
        { t: 'Climb the tree', to: 'climb' },
        { t: 'Shoot your way through', to: 'hordeshoot', need: ['shotgun'] },
        { t: 'Fight all of them', to: 'd_horde', risk: 'thirty to one' }] },
    climb: { scene: 'horde', title: 'Up', text: () => ['Grab each branch as it comes. Don’t look down.'],
      game: { type: 'strike', verb: 'Grab', need: 4, miss: 3, zone: .2, speed: 1.05, climb: true, win: 'lookout', lose: 'd_horde' } },
    hordeshoot: { scene: 'horde', title: 'Thirty to one', text: () => ['Two barrels. Make them count.'],
      game: { type: 'shoot', count: 14, sec: 24, win: 'lookout', lose: 'd_horde' } },
    collapse: {
      scene: 'tent', title: 'Maybe you shouldn’t have eaten that',
      text: () => ['You open your mouth to yell and your stomach gets there first. The last thing you see is an orange cap, running.', 'You wake up in a medical tent. The man in the cap is washing his hands. “I’m a vet,” he says. “You’re the second-worst thing I’ve pulled out of a stomach. Name’s Wade.”', 'You’re inside the camp. It’s hours later.'],
      enter: s => { s.sick = 0; s.flags.wade = 'with'; s.flags.surgery = true; s.flags.wadeOk = true; C.pass(s, Math.min(150, Math.max(30, 515 - s.time))); heal(s, 2); },
      choices: () => [{ t: 'Get up and find the truck', to: 'gate', cost: 10 }] },
    wade: {
      scene: 'wade', title: 'His name is Wade', because: s => s.flags.shotAt ? 'Because you shot at him first, he makes you walk in front.' : s.flags.sneaky ? 'Because you tried to sneak past him, he checks you for bites twice.' : '',
      text: s => ['He lowers the pistol. “You’re not a zombie. Good. I’m tired of being wrong about that.”', 'He’s been checking his old house every night for his wife and little girl. There’s a camp with a truck, he says, past the footbridge.', ...(has(s, 'letter') ? ['You still have the letter that was taped to that steel door.'] : has(s, 'photo') ? ['You are carrying a photograph that belongs to him.'] : [])],
      enter: s => { s.flags.wade = 'met'; s.flags.truck = true; },
      choices: s => [
        ...(has(s, 'letter') ? [{ t: 'Give him Dana’s letter', to: 'wadeletter' }] : has(s, 'photo') ? [{ t: 'Give him the photo', to: 'wadephoto' }] : []),
        { t: 'Go together', to: 'lookout', cost: 40, run: s => { s.flags.wade = 'with'; } },
        { t: 'Go alone', to: 'lookout', cost: 30, run: s => { s.flags.wade = 'gone'; } }] },
    wadeletter: { scene: 'wade', title: 'He reads it three times', text: () => ['He folds it very small and puts it inside his cap, and the cap back on his head.', '“They’re at the tents,” he says. “They’re at the tents and I’ve been here, looking in cupboards.” He’s already walking.'],
      enter: s => { drop(s, 'letter'); s.flags.wade = 'with'; s.flags.letter = true; }, choices: () => [{ t: 'Keep up with him', to: 'lookout', cost: 25 }] },
    wadephoto: { scene: 'wade', title: 'He doesn’t say anything', text: () => ['He holds it by the edges. After a while he hands you his spare bandage and a fistful of shells.', '“Come on, then,” he says. “Let’s get you on that truck.”'],
      enter: s => { drop(s, 'photo'); give(s, 'bandage'); s.shells += 2; s.flags.wade = 'with'; s.flags.photo = true; }, choices: () => [{ t: 'Walk with him', to: 'lookout', cost: 30 }] },

    /* ---------- High ground ---------- */
    lookout: {
      scene: 'lookout', title: 'The top of the tree', because: s => s.flags.wade === 'dead' ? 'Because of what you did in the field, there’s nobody left who knows the way.' : s.flags.wade === 'gone' ? 'Because you’re on your own, there’s nobody to ask which way.' : s.flags.letter ? 'Because you gave him the letter, Wade is already pointing.' : s.flags.photo ? 'Because you gave him the photo, Wade carries your pack up.' : '',
      text: s => ['From up here you can see everything. Smoke on one side. A cluster of tents on the other, lit from inside.', ...(withWade(s) ? ['“Tents,” Wade calls up. “Definitely the tents.”'] : []), ...(s.flags.radio && has(s, 'flare') ? [s.time < 420 ? 'Somewhere above the cloud there’s an engine.' : 'The sky is quiet. The spotter plane went home at four.'] : [])],
      choices: s => [
        { t: 'Head for the tents', to: withWade(s) && !s.flags.wadeOk ? 'wadebite' : 'bridge', cost: 50 },
        { t: 'Head for the smoke', to: 'smoke', cost: 50 },
        { t: 'Fire a flare', to: s.flags.radio && s.time < 420 ? 'e_flare' : 'flarefail', need: ['flare'], noise: 4, run: s => drop(s, 'flare') }] },
    flarefail: { scene: 'lookout', title: 'Very pretty', text: s => ['The flare hangs over the forest and turns everything red. It’s the loveliest thing you’ve seen in a year.', s.flags.radio ? 'Nobody comes. They told you: until four.' : 'Nobody comes, because you never found out who might be looking. Everything else in the forest is looking, though.'],
      choices: s => [{ t: 'Climb down, quickly', to: withWade(s) && !s.flags.wadeOk ? 'wadebite' : 'bridge', cost: 50 }] },
    smoke: {
      scene: 'smoke', title: 'What was burning',
      text: s => ['A pile of bodies, taller than you, still burning. Somebody was being tidy.', 'You aren’t the only one who saw the smoke. They come at a run, which you did not know they could do.', ...(withWade(s) ? ['“I did say tents,” says Wade.'] : [])],
      spots: [{ id: 'bands', x: 320, y: 520, label: 'An arm outside the fire', do: 'Look at the arm outside the fire', run: s => { s.flags.armA = true; return 'It wears a band like yours. “TRIAL ARM A.” You check the next one, and the next. They are all Arm A.'; } }],
      timer: { sec: 18, to: 'd_smoke' },
      choices: () => [
        { t: 'Stand and shoot', to: 'smokeshoot', need: ['shotgun'] },
        { t: 'Lie down among the bodies', to: 'smokesneak' },
        { t: 'Try to outrun them', to: 'smokerun', risk: 'they’re faster', cost: 30 }] },
    smokeshoot: { scene: 'smoke', title: 'Runners', text: () => ['These ones are fast.'], game: { type: 'shoot', count: 10, sec: 20, fast: 1.25, win: 'bridge', lose: 'd_smoke' } },
    smokesneak: { scene: 'smoke', title: 'Play dead', text: () => ['Crawl out the far side while they’re looking at the fire.'], game: { type: 'sneak', speed: 1.15, win: 'bridge', lose: 'd_smoke' } },
    smokerun: { scene: 'forest', title: 'Not fast enough', text: () => ['You nearly make it clean. Nearly. One of them rakes your back open, and another gets a mouthful of your arm before you lose them in the trees.'],
      enter: s => { hurt(s, 2); bite(s, 25); }, choices: () => [{ t: 'Limp toward the footbridge', to: 'bridge', cost: 40 }] },
    wadebite: {
      scene: 'wade', title: 'Wade stops walking',
      text: () => ['Something in the long grass got his calf. He looks at it for a while, then rolls his pant leg back down.', '“Well,” he says. “That’s annoying.”'],
      choices: s => [
        { t: 'Give him your antivirals', to: 'wadecured', risk: 'there’s only one dose', need: ['antiviral'] },
        { t: 'Keep walking together', to: 'bridge', cost: 20 },
        { t: 'Leave him here', to: 'bridge', cost: 10, run: s => { s.flags.wade = 'left'; } }] },
    wadecured: { scene: 'wade', title: 'You only had one', text: s => [`He knows it, too. He looks at the needle, then at you. ${s.bitten ? '“You’re bit yourself, you idiot.”' : '“You might need that.”'}`, 'You tell him you might not. He doesn’t say thank you. He carries your pack the rest of the way.'],
      enter: s => { drop(s, 'antiviral'); s.flags.wadeOk = true; }, choices: () => [{ t: 'On to the bridge', to: 'bridge', cost: 20 }] },

    /* ---------- The way in ---------- */
    boat: {
      scene: 'boat', title: 'Downstream',
      text: s => ['The river does most of the work. On both banks they wade in after you, and the current rolls them gently under.', 'Round the bend are the tents, bright as paper lanterns. The river keeps going, past them, to wherever rivers go.'],
      choices: () => [
        { t: 'Land at the tents', to: 'gate', cost: 20 },
        { t: 'Let the river take you', to: 'e_river' }] },
    bridge: {
      scene: 'bridge', title: 'The footbridge', because: s => s.flags.wade === 'left' ? 'Because you left Wade on the path, you keep looking back at it.' : s.flags.armA ? 'Because you read the bands in that fire, you know there aren’t many of you left.' : s.noise >= 3 ? 'Because of all the noise, they’re awake and in a mood.' : '',
      redirect: s => s.time >= C.DAWN ? 'e_late' : null,
      text: s => ['The tents are right there. So are they: a dozen of them, packed onto the only bridge.', ...(withWade(s) && !s.flags.wadeOk ? ['Wade is grey and sweating. “I’m not getting on any truck,” he says. “So let me be useful.”'] : []), ...(has(s, 'twinkie') ? ['In your pocket, the Twinkie is somehow still soft.'] : [])],
      choices: s => [
        { t: 'Creep across under the railing', to: 'bridgesneak' },
        { t: 'Shoot a way through', to: 'bridgeshoot', need: ['shotgun'], noise: 2 },
        { t: has(s, 'twinkie') ? 'Throw the Twinkie' : 'Throw them something they like better', to: 'bridgetwinkie', need: ['twinkie'] },
        ...(withWade(s) && !s.flags.wadeOk ? [{ t: 'Let Wade draw them off', to: 'bridgewade' }] : [])] },
    bridgesneak: { scene: 'bridge', title: 'Over the water', text: () => ['You go hand over hand along the outside of the rail. If one of them looks down, be a piece of bridge.'],
      game: { type: 'sneak', speed: 1.2, win: 'gate', lose: 'bridgelost' } },
    bridgeshoot: { scene: 'bridge', title: 'The hard way', text: () => ['It’s narrow. They have to come at you in a line.'],
      game: { type: 'shoot', count: 11, sec: 22, win: 'gate', lose: 'd_horde' } },
    bridgelost: { scene: 'bridge', title: 'Cold water', text: () => ['A hand finds your wrist, then a mouth does. You let go of the rail. The river is the kind of cold that has a sound.', 'You wash up on the far bank, bitten, soaked and on the right side.'],
      enter: s => { hurt(s, 2); bite(s, 25); }, choices: () => [{ t: 'Get up', to: 'gate', cost: 10 }] },
    bridgetwinkie: { scene: 'bridge', title: 'They remember', text: () => ['It lands on the planks with a soft slap. A dozen heads turn. One of them makes a sound you haven’t heard a zombie make before. It’s nearly “mine.”', 'You walk across the bridge behind them, upright, at a normal speed.'],
      enter: s => { drop(s, 'twinkie'); s.flags.cake = true; }, choices: () => [{ t: 'Walk up to the gate', to: 'gate', cost: 5 }] },
    bridgewade: { scene: 'bridge', title: 'Wade whistles', text: s => ['He walks out into the open with his cap held over his head, whistling, and they turn and follow him like ducks.', s.flags.letter ? '“Tell them I was slow and stubborn,” he calls back. “Tell them I nearly made it.”' : '“Best before tonight,” he calls back. “Go on, get.”'],
      enter: s => { s.flags.wade = 'hero'; }, choices: () => [{ t: 'Cross while you can', to: 'gate', cost: 5 }] },
    gate: {
      scene: 'gate', title: 'The gate', because: s => s.flags.wade === 'hero' ? 'Because Wade walked off whistling, the bridge behind you is empty.' : s.flags.cake ? 'Because you gave up the Twinkie, nothing followed you over.' : s.flags.wade === 'dead' ? 'There’s blood on your boots. Because of you, it’s Wade’s.' : '',
      redirect: s => s.time >= C.DAWN ? 'e_late' : null,
      text: s => [s.flags.surgery ? 'The truck is idling just inside the gate. There’s a woman with a clipboard, and she doesn’t know your face.' : 'Floodlights. A fence. A truck with its engine running, and a woman with a clipboard.', '“Arms out,” she says. “Any bites?”', s.bitten ? 'You can feel the fever behind your eyes. You could tell her. You could pull your sleeve down.' : has(s, 'band') ? 'You think about the healed one, under the wristband.' : 'You hold your arms out.'],
      choices: s => [
        { t: 'Show her the wristband and the notes', to: 'e_cure', need: ['band', 'notes'] },
        ...(s.bitten ? [
          { t: 'Tell her the truth', to: s.inf < 50 ? 'e_observe' : 'e_refused' },
          { t: 'Pull your sleeve down and say no', to: 'e_zero', risk: 'a lie' }] : [{ t: 'Say no', to: 'seat' }])] },
    seat: {
      scene: 'gate', title: '“No animals”',
      redirect: s => s.flags.rabbit ? null : withWade(s) ? 'e_two' : 'e_camp',
      text: s => [`She stamps your hand. Then your jacket sneezes, and ${rab(s)} looks out.`, '“No animals on the truck,” she says. “I don’t make the rules. I do enforce them.”'],
      choices: s => [
        ...(s.flags.busted ? [] : [{ t: `Smuggle ${rab(s)} on board`, to: 'smuggle' }]),
        { t: `Stay behind with ${rab(s)}`, to: 'e_pet' },
        { t: `Leave ${rab(s)} at the fence`, to: withWade(s) ? 'e_two' : 'e_camp', run: s => { s.flags.rabbit = false; s.flags.leftRabbit = true; } }] },
    smuggle: { scene: 'gate', title: 'Act natural', text: s => [`You go round the back of the line with ${rab(s)} up your sweater. Walk when she’s reading the clipboard.`],
      game: { type: 'sneak', speed: 1.1, human: true, win: 'e_smuggle', lose: 'busted' } },
    busted: { scene: 'gate', title: 'Your sweater has ears', text: () => ['She doesn’t even look up. “I said no animals.”'],
      enter: s => { s.flags.busted = true; }, choices: () => [{ t: 'Go back to the gate', to: 'seat' }] },

    /* ---------- Endings ---------- */
    e_cure: { end: 'win', scene: 'dawncamp', name: 'Trial Arm B', hint: 'Find out who you are, and prove it at the gate.',
      text: s => ['She reads the band. She reads the notes. Then she puts down the clipboard and holds on to your sleeve as if you might blow away.', '“They told us you were all dead,” she says, and shouts for a doctor, and the whole camp wakes up.', 'You get the front seat. By autumn there’s a vaccine. It has a long name, but everyone calls it the 108.', ...(withWade(s) ? ['Wade gets the first dose. He complains about the needle.'] : [])] },
    e_two: { end: 'win', scene: 'dawncamp', name: 'Two for Breakfast', hint: 'Bring a friend to the gate, in one piece.',
      text: s => ['You and Wade climb over the tailgate together.', s.flags.letter ? 'There’s a woman at the far end with a girl asleep on her lap. Wade says one word. The girl opens her eyes.' : 'Three rows down, a small girl looks up, sees the orange cap, and screams “DAD” loud enough to wake the dead. They were already awake.', 'Nobody says anything useful for about ten minutes. The truck pulls out into the sunrise.'] },
    e_camp: { end: 'win', scene: 'dawncamp', name: 'A Seat on the Truck', hint: 'Get to the gate by six, with no bites.',
      text: s => ['You sit down on the bench and somebody passes you a blanket and a cup of something hot.', s.flags.wade === 'hero' ? 'A woman across from you is holding a small girl and watching the road. You know who they are. You go and sit beside them.' : s.flags.wade === 'dead' ? 'A woman across from you asks if you saw a man in an orange cap. You look at the floor of the truck for a long time.' : 'You look back at the forest until it’s just a line.', ...(s.flags.leftRabbit ? ['A small shape watches from the fence. It doesn’t wave. It’s a rabbit.'] : [])] },
    e_smuggle: { end: 'win', scene: 'dawncamp', name: 'Contraband', hint: 'The rules say no animals.',
      text: s => [`Ten miles down the road, ${rab(s)} climbs out of your collar and sits in the middle of the truck.`, 'There’s a silence. Then a tired old man at the back starts to laugh, and it spreads down both benches.', 'The woman with the clipboard looks at the rabbit. She writes something down. Later you see it: “Passengers, 19. Rabbit, 1.”'] },
    e_pet: { end: 'win', scene: 'dawnrabbit', name: 'Good Company', hint: 'Some seats aren’t worth taking.',
      text: s => ['You watch the truck go until the dust settles.', `${rab(s)} eats a dandelion. You have a whole empty camp, forty tents and a vegetable patch. There are worse places to be, and you’ve woken up in one.`] },
    e_shelter: { end: 'win', scene: 'dawnshelter', name: 'Home Improvement', hint: 'A sharp tool and good wood.',
      text: () => ['You use the machete to build a shelter. Then a better shelter. By winter it has a porch.', 'Nobody ever finds you, living or dead. You never do find out about the bus.'] },
    e_beans: { end: 'win', scene: 'cache', name: 'Years of Beans', hint: 'There’s a door that locks.',
      text: s => ['You turn the lock. The noise of the forest stops like a radio being switched off.', `There’s food here for years.${s.flags.rabbit ? ` ${rab(s)} takes the top bunk.` : ''} You read Dana’s letter every so often, and hope that Wade was slow and stubborn.`] },
    e_river: { end: 'win', scene: 'dawnriver', name: 'Downstream', hint: 'Rivers go somewhere.',
      text: s => ['You ship the oar and lie back. The tents slide past, then the last of the forest.', `By sunrise there are gulls. By noon there’s an island with smoke coming from a chimney, and somebody on the jetty, waving with both arms.`] },
    e_flare: { end: 'win', scene: 'heli', name: 'Red Light', hint: 'High ground, before four, and someone listening.',
      text: s => ['The flare goes up and the whole forest turns red. For a minute there’s nothing. Then the engine changes its note.', withWade(s) ? 'They drop two harnesses. Wade is afraid of heights and tells everyone, all the way up.' : 'They drop a harness. You go up through the cloud and come out on top of it, where there are still stars.'] },
    e_observe: { end: 'odd', scene: 'dawncamp', name: 'Under Observation', hint: 'Be honest, and be quick.',
      text: () => ['She looks at the bite, then at you. “Most people lie,” she says.', 'You ride in a cage at the back with a blanket and a bucket. On day three the fever breaks. On day five they start taking blood, and looking at each other.', 'If only you had something to tell them about who you are.'] },
    e_refused: { end: 'odd', scene: 'gate', name: 'Outside the Fence', hint: 'Too far gone to let in.',
      text: () => ['She shakes her head. She does look sorry. The gate stays shut.', 'You sit against the outside of the fence and watch the truck leave. It’s a nice sunrise. You try to remember what comes after it.'] },
    e_zero: { end: 'odd', scene: 'grave', name: 'Patient Zero', hint: 'A small lie at the gate.',
      text: () => ['“No bites,” you say, and smile, and climb aboard.', 'You fall asleep around mile twelve, with nineteen people sitting close to keep warm.', 'The truck never arrives.'] },
    e_late: { end: 'odd', scene: 'dawncamp', empty: true, name: 'Tail Lights', hint: 'It will not wait.',
      text: s => ['You hear it before you see it: a diesel engine, getting quieter.', 'The camp is empty. The kettle is still warm. On the bulletin board someone has written “6:00 MEANS 6:00” and underlined it.', withWade(s) ? 'Wade puts the kettle back on. “Well,” he says. “It’s a long road. We’ve got legs.”' : 'You start walking after it. What else are you going to do?'] },

    d_slow: { end: 'death', scene: 'grave', name: 'You Took Too Long', hint: 'Hesitate.', text: () => ['You were still weighing up your options when ten zombies came from behind and feasted on your flesh.', 'They didn’t weigh up anything.'] },
    d_hand: { end: 'death', scene: 'grave', name: 'Hand to Mouth', hint: 'Lose a fist fight.', text: () => ['The zombie is not affected by your punches at all. It catches the last one in its teeth.', 'You are slowly eaten, starting with the hand. It’s a very thorough zombie.'] },
    d_rabbit: { end: 'death', scene: 'grave', name: 'The Rabbit Remembers', hint: 'Betray a friend.', text: s => [`You throw ${rab(s)} at the zombies. The zombies ignore it, and continue toward you, and eat you alive.`, `${s.rabbit || 'The rabbit'} watches from a safe distance, chewing on your finger.`] },
    d_twinkie: { end: 'death', scene: 'grave', name: 'Best Before 2009', hint: 'You know what you did.', text: () => ['Your stomach explodes. That isn’t a figure of speech.', 'Maybe you shouldn’t have eaten that Twinkie.'] },
    d_fists: { end: 'death', scene: 'grave', name: 'Bringing Fists to a Gunfight', hint: 'Attack without a plan.', text: () => ['You charge at full speed, screaming as loud as you can. The person does what anyone would do about that.', 'He has a pistol. He’s very sorry afterwards.'] },
    d_horde: { end: 'death', scene: 'grave', name: 'Thirty to One', hint: 'Do the math.', text: () => ['You take down two or three of them before the other twenty-seven take an interest.'] },
    d_smoke: { end: 'death', scene: 'grave', name: 'Where There’s Smoke', hint: 'Go and look at the fire.', text: () => ['You wondered who was burning the bodies. Now you know why they bothered.', 'Nobody is left to do it for you.'] },
    d_turn: { end: 'death', scene: 'grave', name: 'One of Them', hint: 'Let the fever win.', text: () => ['Whatever was holding it back lets go. The fever stops, and so does everything else.', 'After a while you stand up. You’re hungry. Somewhere to the left, someone is calling for help.'] },
    d_worn: { end: 'death', scene: 'grave', name: 'Worn Down', hint: 'Run out of blood.', text: () => ['It wasn’t one big thing. It was a lot of small ones, and none of them bandaged.', 'You sit down for a minute. The forest closes over you.'] },
  };
  return N;
})();
if (typeof module !== 'undefined') module.exports = Story;
