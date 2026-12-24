// THE LAST LIGHTHOUSE
// One night, five watches, repeated until it goes right.
// k_* variables are knowledge: they survive the loop. Everything set in
// new_night() belongs to a single night and is lost when it ends.

VAR loop = 0
VAR slot = 1            // 1 six, 2 eight, 3 ten, 4 midnight, 5 two, 6 ten past three
VAR place = "landing"

VAR has_oil = false
VAR lamp_good = false
VAR signal_nine = false
VAR has_key = false
VAR read_tonight = false
VAR lamp_out = false
VAR ship = "away"       // away, near, wrecked, safe

VAR pages = 0           // logbook pages read, one a night
VAR k_ship = false
VAR k_oil = false
VAR k_letter = false
VAR k_gust = false
VAR k_year = false
VAR k_tide = false
VAR k_waves = false
VAR k_clock = false
VAR k_tea = false
VAR k_nine = false
VAR k_channel = false
VAR k_you = false
VAR k_truth = false
VAR k_both = false

-> opening

=== function new_night() ===
~ loop = loop + 1
~ slot = 1
~ place = "landing"
~ has_oil = false
~ lamp_good = false
~ signal_nine = false
~ has_key = false
~ read_tonight = false
~ lamp_out = false
~ ship = "away"

=== opening ===
~ new_night()
You are standing on the landing with your bag in your hand.

You must have come by boat. There is no boat. There is the iron ladder, the weed, the grey sea going up and down like something asleep, and above you the lighthouse on Skerrow Rock, white and red and very tall. Your coat is wet to the collar.

You are the relief keeper. You have a letter that says so. One week, 14 to 21 November, assisting Keeper I. Marrable.

Nobody comes down to meet you.
+ [Climb to the door]
-
The door is on the latch. The stove is lit. There is a lamp burning at the top of the stairs and no answer when you call.
+ [Call again]
    "Miss Marrable?" Your voice goes up all hundred and twelve steps and comes back down on its own.
+ [Go up and find someone]
    You take the stairs. Kitchen, empty. Watch room, empty. Lantern room, the great lens turning with nobody beside it.
-
~ place = "watch"
In the watch room the logbook lies open on the desk. A keeper's first duty is the log, so you look for today's page.

Today is the fourteenth. The page it is open to says the twenty-first. # log-lead

21 November. Relief boat sighted. A quiet week. Nothing to report. # log

It is your handwriting. The ink is still wet.
~ pages = 1
~ read_tonight = true
+ [Turn back a page]
    The pages before it are damp and stuck together. You work a thumbnail in and the paper starts to tear. One more might come loose by tomorrow, if it dries.
+ [Close the book]
    You close it. You wipe your hand on your coat and leave a blue-black smear there, the shape of your own thumb.
-
Outside, the light goes round. Somebody has to keep the night.
-> hub

=== hub ===
{
- slot > 5: -> three_ten
}
{ slot:
- 1: Six o'clock. {loop == 1:Five watches until morning. Each will be long enough to do one thing properly.|The first watch.}
- 2: Eight o'clock. The tide has turned and is coming in.
- 3: Ten o'clock. {k_ship:Out west there is one small light, low down. The _Anselm_, on time.|Far out to the west there is a light you did not notice before, small and low.}
- 4: Midnight. The rock hums underfoot when the big waves land.
- 5: Two o'clock. The last watch. {k_ship:Seventy minutes.|The fog has come down.}
}
-> hub_quiet.hub_choices

=== pass_time ===
~ slot = slot + 1
{
- slot == 3:
    ~ ship = "near"
}
{ slot:
- 2: {The wind gets up. Somewhere below you a door closes, gently, the way you close a door on a sleeper.|A door closes downstairs. You have stopped expecting to find anyone behind it.|The door, downstairs. Good evening, you think.|The door closes downstairs.}
- 3: {There are wet footprints on the stairs, going up. You put your boot beside one. It is the same boot.|Your footprints are on the stairs again, ahead of you.|You step in your own wet footprints, to save time.}
- 4: {You smell tea. Properly made, a little stewed.|Tea again, from the kitchen.|Midnight, and the smell of tea.}
- 5: {Fog comes in under the wind, which fog should not be able to do.|The fog arrives, as it always arrives.|Fog.}
}
-> hub

// ------------------------------------------------------------ LANTERN

=== lantern ===
~ place = "lantern"
{lantern == 1:The lens is taller than you are, a glass beehive floating on its bath of mercury. It turns at a push of one finger. Inside it the flame looks very small for the work it does.|The lens turns. The flame leans a little each time it passes, as if to look at you.}
{lamp_good:It burns white and steady on Marrable's oil.}
+ {has_oil && not lamp_good} [Drain the lamp and fill it with the good oil]
    ~ lamp_good = true
    ~ has_oil = false
    You run the depot's oil out into a bucket, where it separates at once into two layers, like a bad salad. Then you pour in Marrable's, gold and slow.
    The flame ducks, thinks about it, and stands up white. Out over the water the beam goes from a finger to an arm.
    That will burn past ten past three. That will burn till noon.
    -> pass_time
+ {not k_oil} [Check the lamp and its oil]
    ~ k_oil = true
    You trim the wick, wipe the chimney and dip the tank. The oil runs off the stick too fast. You put a drop on your tongue: salt.
    Somebody at the depot has been selling the oil and sending the lighthouse seawater to make up the weight. You work out the burn on the back of your letter, twice.
    This lamp goes out at about three in the morning.
    -> pass_time
+ {not k_year} [Go out on the gallery]
    -> gallery
+ [Back to the stairs] -> hub_quiet

= gallery
~ place = "gallery"
The gallery is an iron shelf around the outside of the lamp, a hundred and thirty feet above the Teeth. {k_letter:The brass plate is on the seaward side, where nobody will ever look.|On the seaward side you can see the corner of a brass plate, bolted to the wall and gone green.}
There is a rail. It comes up to your hip and moves when you touch it.
+ {k_gust} [Count three gusts, then go]
    One. Two. The third is the big one and you let it go through you with both arms round the stanchion. Then there is a hole in the wind the size of a person, and you walk round the lighthouse inside it.
    ~ k_year = true
    SKERROW ROCK. FIRST LIT 1868. # plate
    Under that, scratched with a nail: _and not to go out. I.M._
    One. Two. You are back inside before the third.
    -> pass_time
+ [Edge round to the plate]
    ~ k_gust = true
    You go sideways with your back to the wall. One gust, and you wait for it. Another, and you wait for that. You have understood the rhythm of it, and you step.
    There is a third.
    The rail does what it has been promising to do. You notice, going down, that the wind takes exactly three breaths and then rests. It seems a useful thing to know.
    -> died
+ [Come back in] -> hub_quiet

// ------------------------------------------------------------ WATCH ROOM

=== watch ===
~ place = "watch"
A desk, a telescope, the logbook. {k_clock:The clock on the wall says ten past three, as it did yesterday, whenever that was.|A tall clock on the wall, which is not ticking.}
+ {not read_tonight && pages < 3} [Turn back a page in the log]
    -> log_page
+ {not k_clock} [See to the clock]
    ~ k_clock = true
    It has stopped at ten past three. You open the case to start it and find nothing broken: weights up, chain sound, the pendulum hanging straight.
    There is a hand print in the dust on the pendulum. A small, firm one. Somebody did not let this clock run down. Somebody reached in and held it until it stopped.
    The winding key is not on its hook.
    -> pass_time
+ {has_key} [Try the key in the clock]
    It fits. You can feel the whole night leaning on the other side of it. Not yet. Marrable said you would know: ten past three, and not before.
    -> watch_again
+ {loop > 2} [Pick up the logbook and look at the stove]
    -> burn
+ [Back to the stairs] -> hub_quiet

= watch_again
+ [Put the key back in your pocket] -> hub_quiet

= log_page
~ read_tonight = true
~ pages = pages + 1
{
- pages == 2:
    ~ k_tea = true
    The next page back has dried enough to peel away. Your hand again, more relaxed about it. # log-lead
    18 November. M. has rules. Tea at midnight, two cups set out, whether or not anyone is coming. I asked who the other cup is for. She said, "You, evidently." # log
    You read it standing up. You have never met anyone called M. You find you are fond of her.
- else:
    ~ k_nine = true
    The last of the stuck pages lets go. It is dated tomorrow. # log-lead
    15 November. Landed at first light from the steamer Anselm, all well. Captain Oyelaran sends thanks for the nine. Says nobody has sounded nine on this coast since his father's day. It means: rocks ahead, stand east. # log
    Landed tomorrow. Landed from the _Anselm_. You look at your wet sleeve for some time.
}
{pages < 3:The page before that is still stuck fast. Tomorrow, then. {loop > 1:There does seem to be a lot of tomorrow.}}
-> pass_time

= burn
You have the book under your arm before you have quite decided. It is heavier than paper. Everything you have learned here is in it, night on night, in your own hand. If it burned, you think you would not have to know any of it.
+ [Take it down to the kitchen and burn it] -> end_blank
+ [Put it back on the desk]
    You put it back, and square it to the edge of the desk, and apologise to it.
    -> hub_quiet

// ------------------------------------------------------------ KITCHEN

=== kitchen ===
~ place = "kitchen"
{
- slot == 4: -> midnight
}
A stove, a table, two chairs. {k_letter:The dresser drawer hangs open where you left it on some other evening.|A dresser with a drawer that has been shut in a hurry.} {slot == 5:On the table is a cup of tea, gone cold.}
+ {not k_letter} [Look in the dresser drawer]
    ~ k_letter = true
    String, candle ends, a letter never posted.
    _Dear Agnes. The depot is still sending us water with a smell on it. I have told them. I keep my own good oil behind the iron door in the cellar, and mind the tide there, it fills by midnight. The lock is the year they lit her, which I shall never forget and you will never remember, so it is on the brass on the gallery, seaward side, where nobody will ever look. Relief is late again. I have not slept since Tuesday. Your loving Ines._
    -> pass_time
+ [Sit by the stove a while]
    {You dry one side of your coat. It is wet again before you reach the stairs.|You sit in the chair that is not hers. You do not know how you know which one is hers.|The stove ticks. You are warm for an hour, which is not nothing.}
    -> pass_time
+ [Back to the stairs] -> hub_quiet

= midnight
{k_truth: -> marrable_again}
The kettle is just off the boil and there is nobody here to have boiled it. One chair has been pulled out from the table.
+ {k_tea} [Set out two cups]
    -> marrable
+ [Sit down and wait]
    You sit. You watch the empty chair. The warmth gets into you, and you think you will close your eyes for only a minute.
    When you open them it is nearly two. There is a blanket round your shoulders. One used cup stands in the sink. One, you think. You feel you have been rude.
    -> pass_time
+ [Back to the stairs] -> hub_quiet

= marrable
You put out two cups, the way the log says. You pour both. When you look up from the second she is sitting in the chair.
She is sixty or so, square, with her sleeves rolled. She looks as if she has not slept since Tuesday.
"There," says Ines Marrable. "Somebody's finally read the book."
+ ["What happened here?"]
+ ["What have you done to the clock?"]
-
"I sat down," she says. "Here. Three in the morning, two nights without sleep, because the relief was late. Ten minutes, I said. And that filthy oil gave out, and I woke up in the dark, and the _Anselm_ was on the Teeth. Forty-one people."
She turns her cup by its handle, a quarter turn, and back.
"So I went up and put my hand on the pendulum. I thought: not yet. Just, not yet. And it hasn't been, since."
~ k_truth = true
~ k_ship = true
~ k_clock = true
"Every night I think I'll get up those stairs in time," she says. "I can't. I'm always already asleep. And then one night there was you, on my landing, wet through."
-> asking

= marrable_again
You set out two cups. She is there before the second one is poured.
"{Again|Still here, then|You're getting better at the tea|Evening}," says Marrable.
-> asking

= asking
+ {k_you && not has_key} ["I was aboard. My name is on the list."]
    {
    - asked_key == 0:
        She puts the cup down. She does not say she is sorry; she looks at you until you both know it.
        "The relief," she says. "You weren't late. You were coming."
        "I've read what I write next week," you tell her. "It says it was quiet. I'd like to have it."
        It takes her a while. Then she lifts a cord from round her neck, and on it is a brass key.
    - else:
        "I know, love. You were coming." She already has the cord off over her head.
    }
    -> asked_key
+ {not k_you} ["Then who am I?"]
    "I did wonder. You're no ghost, you eat my biscuits." She nods toward the sea. "There's a mailbag washes up on the landing, early on, before the waves get bad. Off the _Anselm_. I've never had the courage to open it."
    She gets up to rinse her cup, and does not reach the sink.
    -> pass_time
+ ["Give me the key to the clock."] 
    "{has_key:You have it. Drink your tea.|So it can be eleven minutes past, and all of them drowned for good? No.}" {not has_key:She looks at you over the cup. "Not for a stranger."}
    -> asking
+ ["Go to sleep. I'll keep the night for you."]
    -> offer_stay
+ [Drink your tea and go]
    It is very good tea. When you put down the cup, there is only the one chair pulled out.
    -> pass_time

= asked_key
~ has_key = true
"At ten past three, and not before," she says. "Whatever's true when you turn it stays true. If she's on the rocks, she's on the rocks. You understand me? She'll need a light to see us by, and she'll need telling which way to turn."
~ k_both = true
You put the key in your pocket. The chair is empty. Her cup is still warm.
-> pass_time

= offer_stay
"You don't know what you're saying," says Marrable, but her eyes have already gone to the stairs, and the bed at the top of them. "It's every night. It's this night. It doesn't get to be morning."
+ ["I know. Go to bed."] -> end_keeper
+ ["Then not yet."]
    "No," she agrees. "Not yet's what I'm good at."
    -> asking

// ------------------------------------------------------------ CELLAR

=== cellar ===
~ place = "cellar"
{
- slot >= 4: -> flooded
}
Steps cut in the rock, slick with weed to well above your head. {slot == 3:The lowest three are already under water.|The sea is on the other side of the wall, knocking.} At the bottom is an iron door with a lock of four brass wheels.
{has_oil or lamp_good: The door stands open. You have what you came for.}
+ {k_year && not has_oil && not lamp_good} [Set the wheels to 1868]
    ~ has_oil = true
    One, eight, six, eight. The lock drops open like a jaw.
    Behind it, on a high shelf, stands a single drum with KEEP OFF, I.M. painted on it. You draw off a can, and it comes out gold.
    You carry it up ahead of the tide. Now it only has to go in the lamp.
    -> pass_time
+ {not k_year} [Try to force the door]
    {You put your shoulder to it, then the coal shovel. The shovel bends. Above the lock someone has chalked: THE YEAR, FOOL.|You try a few years at random, starting with your own birth. The door is patient with you.}
    -> pass_time
+ [Back to the stairs] -> hub_quiet

= flooded
The cellar steps go down into black water, and the water is breathing. {k_tide:You have already drowned here. You remember the ceiling.|The door must be ten feet under.}
+ {not k_tide} [Hold your breath and go down]
    ~ k_tide = true
    You find the door. You even find the lock. What you do not find, turning round, is the stairs.
    By midnight, you think, quite clearly. The cellar is full by midnight. Somebody ought to write that down.
    -> died
+ [Back up] -> hub_quiet

// ------------------------------------------------------------ SIGNAL HOUSE

=== signal ===
~ place = "signal"
A brick shed with a boiler, a brass horn as long as a horse, and a chart pinned to the wall.
+ {not k_channel} [Study the chart]
    ~ k_channel = true
    Skerrow Rock is a dot. West of it, drawn with real dislike, are the Teeth: two miles of reef just under the surface. A ship coming from the west sees our light and steers for it, straight over them.
    But to the east, close in, there is a blue thread of deep water. Someone has inked it over by hand and written: _Room for a steamer. Room for a rowing boat, if you hug the rock and keep your nerve._
    -> pass_time
+ {k_nine && slot == 5} [Sound nine]
    ~ signal_nine = true
    You count them out loud. One, and the bricks shake dust on you. Two. Three. By six you cannot hear your own voice. Nine. # horn
    Then you do it again, and again, for an hour, until the boiler is empty and your hands are blistered.
    In the silence after, far off in the fog, a ship's whistle clears its throat. It gives nine back.
    -> pass_time
+ {k_nine && slot < 5} [Sound nine]
    You send nine great blasts out over the water and wait. Nothing answers. There is nobody near enough to hear. {k_ship:The _Anselm_ will not be in earshot until two.|Later, perhaps, if anything comes.} # horn
    -> pass_time
+ {not k_nine} [Sound the regulation blast]
    One long note a minute, as the rule book says. It means: here is a lighthouse. # horn
    {slot == 5:Out in the fog a whistle answers, politely, still coming straight on. She knows that you are here. That is not the same as knowing where not to be.|Nothing answers but the gulls.}
    -> pass_time
+ [Back across the yard] -> hub_quiet

// ------------------------------------------------------------ LANDING

=== landing ===
~ place = "landing"
{
- slot == 5: -> slack
- slot >= 3: -> waves
}
The landing where you arrived. The station's dinghy hangs in its davits. {k_you:The mailbag lolls against the ladder, delivered again.|Something heavy is nudging the foot of the ladder: a canvas mailbag, tied at the neck.}
+ {not k_you} [Haul up the mailbag and open it]
    ~ k_you = true
    Pulp, mostly. Then an oilskin packet, dry as toast. S.S. ANSELM, 14 NOVEMBER. PERSONS ABOARD.
    Forty-one names. You run your finger down them for no reason you could give, and at the thirty-eighth, your finger stops.
    It is your name. Next to it: _Relief keeper, for Skerrow Rock. To be landed at first light._
    {k_truth:So that is what she could not bring herself to open.|You read it until the light goes. You have been trying to remember the boat that brought you. You understand now that it has not got here yet.}
    -> pass_time
+ [Look at the water]
    {There is a coat like yours down there, turning over slowly. When you get the boathook to it, it is weed.|You look for the coat, but tonight it is only weed from the start.|The sea looks back.}
    -> pass_time
+ [Back up the ladder] -> hub_quiet

= waves
Waves are breaking clean over the landing. In between them you can see the dinghy jumping in its ropes. {k_waves:You know what it is like out there. It is quick, at least.}
+ {not k_waves} [Make a run for the dinghy]
    ~ k_waves = true
    You time it well. The wave you timed it around was not the important one.
    The cold is so complete that it feels like an answer. Then you remember this. Not this wave. Another one, and a ship's rail, and people shouting. # wreck
    -> died
+ [Stay in the doorway, then go back up] -> hub_quiet

= slack
The tide has turned. The waves have dropped, and the landing shines, empty, under the fog. The dinghy hangs ready. {k_ship:Somewhere out there forty-one people are coming the wrong way.}
+ [Light a lantern and row out]
    -> row
+ [Back up the ladder] -> hub_quiet

= row
{
- k_channel && k_ship: -> end_small_light
- else:
    ~ k_waves = true
    You row at the whistle, which is west, and is all you have to go on. The fog is close enough to lean on.
    The first rock comes up through the boards almost gently. There is another behind it, and another; whoever named them the Teeth had met them. {not k_channel:There must be a way through. There must be a chart.}
    -> died
}

// ------------------------------------------------------------ TURNING THE NIGHT OVER

=== hub_quiet ===
You stand on the stairs with your hand on the wall.
-> hub_choices

= hub_choices
+ [Lantern room, at the top] -> lantern
+ [Watch room, with the log and the clock] -> watch
+ [Kitchen] -> kitchen
+ [Cellar, under the rock] -> cellar
+ [Signal house, across the yard] -> signal
+ [Landing, down by the water] -> landing
+ {loop > 1} [Sit on the stairs and let the night go by]
    You sit on the cold stone with your back to the wall and let the hours have it.
    ~ slot = 6
    -> three_ten

=== died ===
{And that is the end of you.|You die again. It is not as bad the second time, and that worries you.|You have started to think of this as a kind of commute.|Down you go.}
+ [Open your eyes] -> again

=== again ===
~ new_night()
{You are standing on the landing with your bag in your hand.<>|Landing. Bag. Wet coat.<>|The landing.<>}
{ It is dusk. Your coat is wet to the collar. You must have come by boat, you think, and then you think: _no._| You do not bother with the letter this time.| You are already climbing.}
{again == 1:In the watch room the log is open at the twenty-first, ink still wet. But on the inside cover there are new lines, small and quick, in your own hand. Everything you found out. You do not remember writing it. You remember all of it.}
{again == 2:The inside cover has more on it now. You are leaving yourself quite a good set of notes.}
-> hub

=== three_ten ===
~ slot = 6
~ ship = "near"
{
- lamp_good && signal_nine: -> saved
}
~ lamp_out = not lamp_good
{
- lamp_good:
    The lamp burns clean and white, right through three o'clock. You see the _Anselm_ come up out of the fog, every porthole lit. She sees you too. She steers for you gladly, the way anyone would steer for a light.
    Between you and her are the Teeth.
- signal_nine:
    At three the lamp goes out. In the dark you hear the _Anselm_'s engines change; she heard your nine, she is turning. But a ship turning in the dark needs something to turn around, and there is nothing there.
- else:
    At three o'clock the lamp goes out.
    It does not flicker. The dark simply arrives. In it you hear engines, close, much too close, and somebody on a deck shouting a word that is probably _light_.
}
~ ship = "wrecked"
At ten past three the ship strikes. It goes on for longer than you would think. # wreck
{
- lamp_good or signal_nine:
    ~ k_both = true
}
{not k_ship:A lifebelt comes in on the swell, turning, so that you have to read it a letter at a time. ANSELM.}
~ k_ship = true
{
- has_key:
    You are in the watch room, though you do not recall the stairs. The clock says ten past three. The key is in your hand.
    + [Wind the clock and let the night end] -> end_eleven
    + [Not yet] 
        You put your palm flat against the pendulum, where the other palm has been. Not yet.
        -> again
- else:
    You wait for eleven minutes past. You wait a good while.
    + [Close your eyes] -> again
}

=== saved ===
~ ship = "safe"
The lamp burns clean and white, right through three o'clock. The _Anselm_ comes up out of the fog with every porthole lit, headed for the Teeth, and you stop breathing.
Then she leans. All that iron leans over, and swings, and goes east.
She slides through the thread of deep water so close that you can hear a piano. There are people along the rail. {k_you:One of them has your coat on. Dry.|One of them, you would swear, is wearing your coat.}
Upstairs, the clock says ten past three.
+ {has_key} [Climb to the watch room and wind the clock] -> end_quiet
+ [Watch her go] -> end_stand_off

// ------------------------------------------------------------ ENDINGS

=== end_quiet ===
~ place = "watch"
The key turns eleven times. On the eleventh the pendulum shivers, thinks, and swings.
_Tick._
It is eleven minutes past three. You did not know a sound could have so much room in it. From the kitchen, someone who has not slept since Tuesday begins, magnificently, to snore.
You have time to sit down at the desk. You have time to think, _I wonder if I shall_
+ [ ... ]
-
~ place = "landing"
# ending: quiet
"Mind the ladder," says the sailor, and hands up your bag.
You are standing on the landing. You came by boat; there it goes, back to the steamer lying off in the pink morning. Your coat is dry. You have the odd sense of having forgotten something, and of its being all right.
A square woman of sixty or so comes down the steps with her sleeves rolled. She looks at you a moment longer than is polite.
"You'll be the relief," says Ines Marrable. "You're not late. Tea first, then the stairs."
Later she shows you the log, and gives you the pen. The page is quite blank. You think for a bit, and then write the date, and under it: # log-lead
15 November. Landed at first light from the steamer Anselm, all well. # log
-> after_ending

=== end_stand_off ===
~ place = "gallery"
# ending: standoff
You watch her stern light go east until the fog has it.
Forty-one people will have breakfast. One of them will come up on deck and look back at the lighthouse, and feel for a second that they have left something behind, and check their pockets.
Nobody lands. You sounded _stand off_, and they are standing off. {has_key:The key is still in your hand. You had a reason for not using it, and by morning you will know what it was.|The clock upstairs has no key in it, and nobody has asked the one who does.}
Then it is ten past three. And then it is ten past three. You did save them. You go down and put the kettle on, and set out two cups.
-> after_ending

=== end_eleven ===
~ place = "watch"
# ending: eleven
You wind it. It is harder than it looks. _Tick,_ says the clock, and it is eleven minutes past three.
All of it comes down at once, the way snow leaves a roof. The _Anselm_ is lost. She was lost a long time ago. Down in the kitchen a woman puts her face in her hands and at last begins to cry, which she has been not doing for years.
You feel your coat getting heavier. You understand, and you find you are not frightened. You hold up your hand and can see the clock through it.
There will be a morning. There will be boats, and names read out, and a bell. It will be terrible, and it will be the fifteenth.
You have just time to dip the pen. # log-lead
14 November. Anselm lost with all hands, 3.10 a.m. Keeper not to be blamed. # log
-> after_ending

=== end_small_light ===
~ place = "boat"
~ ship = "safe"
# ending: smalllight
You row east, hugging the rock so close that you fend off with an oar, and the deep water takes the boat along like a hand in the small of the back. Then you are through. You are round on the weather side, with a lantern, in the way.
The _Anselm_ comes out of the fog as tall as a street.
You stand up, which one should never do in a dinghy, and swing the lantern east, east, east, and shout until something tears. High above you a bell rings. The bow goes by. It goes by _the right way._
There is a passenger at the rail. {k_you:You knew there would be. You look up at your own face, warm and puzzled, and it looks down at a small light going past.|The passenger has your face, warm and puzzled, looking down at a small light going past.}
"Who's there?" you hear yourself call.
There is only one of you now, and it is the one up there. That seems right. You sit down in the boat, and ship the oars, and put out the lantern to save the oil.
-> after_ending

=== end_keeper ===
~ place = "lantern"
# ending: keeper
She goes up like a child at the end of a party, holding the rail. You hear one boot drop. You never hear the other.
You wash the cups. You go up to the lamp, though you know when it will fail, and you sit beside it, because somebody should.
At ten past three you say their names. {k_you:You have the list by heart by now, all forty-one. You say your own as well, in its place, neither louder nor softer.|You do not know their names yet. You will have time to learn.}
And in the evening there is the landing, and the ladder, and the light to see to. You take the stairs two at a time. Behind her door Ines Marrable is asleep, and it is Wednesday in there, and nobody needs her.
-> after_ending

=== end_blank ===
~ place = "kitchen"
# ending: blank
It takes the whole book to boil one kettle.
The pages go in order. The twenty-first curls up and is gone, then the eighteenth, then the fifteenth. You try to recall why there were so few. Then the inside cover, all that small quick writing. You catch a line of it, _count three gusts,_ and wonder who it was meant for.
The last thing to burn is the red ribbon. You watch it with interest. It is a nice stove. You should find out whose it is.
You are standing on the landing with your bag in your hand.
You must have come by boat.
-> after_ending

=== after_ending ===
+ [Go back to dusk, and remember] -> again
