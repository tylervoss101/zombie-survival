/* Zombie Survival 2: the whole story.

   == name scene          a place in the story, and the picture behind it
   blank line             a new page
   ruth sad: words        someone speaks      @ruth sad  they appear without speaking      @-  nobody there
   {cond} line            only if true (a, !a, a>=2, & and "or")
   ! words                a consequence: something you did earlier has come back
   ~ a, b+1, c=0          remember something
   -> {cond} name         go straight on
   * words -> name | a, b+1 | cond        a choice; what it changes; when it's offered */
const SCRIPT = String.raw`
== wake room
% Day 110 · Five days to the thaw
Concrete ceiling. A pipe, sweating. Somewhere underneath you, something enormous is humming one low note and has no plans to stop.

You're in a bed. You've got a headset around your neck, the kind you wear at work, and its cord has been cut.

A man in an orange hat is asleep in the chair beside you with a paperback open on his chest. He wakes up the way people do when they've promised not to fall asleep.
idris shock: Hey. Hey! Okay. Don't get up. Do you know your name?

You do. It's Casey Marrow. You're a county 911 dispatcher, night shift, and your voice comes out like a drawer that hasn't been opened in years.
idris smile: Casey. Good. That's really good. I'm Idris. You're at Kestrel Dam. You're safe.

He says "safe" the way you say it on the phone. You know that voice. You invented that voice.

The last thing you remember is work. The third night of the calls. Every light on the board lit up at once.
idris calm: That was a while ago. It's day a hundred and ten.
* "What happened to me?" -> w_what | askme
* "Where's my sister?" -> w_nell | asknell
* "Why is there a bolt on the outside of that door?" -> w_bolt | askbolt, idris+1

== w_what room
idris calm: You walked up to our gate three days ago. No coat worth the name, no shoes. You'd had a knock on the head.

He touches the side of his own head when he says it. Then, a second later, the other side.
-> arne

== w_nell room
You tell him about Nell. Your little sister. She got out on the second day, she's at the coast. You remember it clearly: the blue coat, the car, her waving.
idris sad: That's good, Casey. That's a good thing to hold on to.

Which is a strange way to put it.
-> arne

== w_bolt room
Idris looks at the bolt. He looks as if he'd hoped you wouldn't be a person who notices things.
idris sad: It sticks. So we... no. You know what? I'm a terrible liar, and I'm not going to be good at it by lunch. There's a reason. I'm not allowed to say it yet. But I sat on this side of it, all right? All three nights.
-> arne

== arne room
The door opens, and an old man in enormous glasses comes in backwards, pulling a trolley.
arne smile: Awake! And talking! Marvelous. Dr. Arne Lindqvist. I should say, in the interest of honesty, that I am a veterinarian. But a very good one.

He listens to your chest for a long time. Much longer than anyone has ever listened to your chest. He writes down a number, and covers it with his hand.
arne calm: Vitamins, now. Just a small scratch.

The liquid in the needle is the color of weak tea. Idris has become very interested in the floor.
* Let him give you the shot -> mess | shot, slip+1
* "I'll skip the vitamins" -> noshot | noshot

== noshot room
arne calm: Ah. Well. A patient who can say no. Most of mine only bite.

It's a joke. It's a perfectly ordinary joke. Nobody in the room breathes for about four seconds.
-> mess

== mess mess
Thirty people live inside this dam, and at breakfast all of them stop talking at once.

Then, all at once, they're lovely to you. Somebody gives you a chair. Somebody gives you their gloves. A woman you've never met squeezes your arm and has to leave the room.
mags smile: Sit, sit. I'm Mags. I ran the diner on Route 9 for thirty-one years, so whatever that face means, I've seen it. It's oatmeal. It's Christmas oatmeal.

You ask if it's Christmas.
mags calm: Nobody's proved to me that it isn't.

There's one place laid at the end of the table that nobody sits at. A clean bowl. A folded napkin. People reach around it without looking.

@boyd hard
Across the room, a very big man with a rifle puts down his spoon. He's the only one who isn't smiling at you. He gets up, leaves his food, and walks out.

@pip calm
And under the far table there's a girl of about nine in a yellow coat, staring at you. She isn't frightened. She looks like someone waiting for you to get the joke.
* Go after the man with the rifle -> m_boyd | chased, boyd+1
* Sit on the floor with the girl -> m_pip | pip+1, sat
* Ask Mags whose place that is -> m_mags | mags+1, desmond

== m_boyd gallery
You catch up with him in a tunnel that drips.
boyd hard: Don't follow me.

You ask what you did to him.
boyd hard: Nothing. That's the hell of it. You didn't do a damn thing but show up.

He turns around, and his eyes are red, and you see he isn't angry with you. He's scared of you. It's a big difference, and you've spent eleven years learning to hear it.
boyd sad: My wife's name was Dana. You remember that. When they get around to telling you, you remember I told you her name.
-> crest

== m_pip mess
You get down on the floor. It takes a while. Your knees feel borrowed.
pip calm: You don't remember me.

You tell her you're sorry, you don't.
pip sad: That's okay. Dr. Arne said you might not. I'm Pip. I'm not supposed to say anything else.

She thinks about that for a moment, then takes your hand and turns it over, and writes on your palm with her finger. Three numbers. Nine. One. One.
-> crest

== m_mags mess
Mags wipes the table, which is clean.
mags calm: That's Desmond's. My son. He's running late.

You ask how late.
mags smile: He's twenty-four, honey. He's always late. He was coming up from the valley, and he'll come up from the valley. I keep it warm.

Behind her, Idris shakes his head at you very slightly. Please don't.
-> crest

== crest crest
Ruth Okada runs the dam. She ran it before, too, when it was only a dam. She takes you up to the top to see the view.
ruth calm: You'll want to hold the rail.

On one side is the lake, frozen white and very close to the top. On the other side the wall goes down three hundred feet to the valley, and the valley is full.

They're standing in the snow. Shoulder to shoulder, back past the road, back past the trees. They aren't moving. They aren't trying to get in.
ruth calm: Nine thousand, give or take. They started turning up in the first month. They come, and they stop there, and they face us.

Every one of them. Nine thousand faces, tipped up.
ruth calm: They freeze at night. It's kept us alive. But there's warm air coming, Casey. Five days. Then they can move, and that gate is a chain-link gate.

"What do they want?" you say.

@-
You didn't say it loudly. But down in the valley, all nine thousand of them lift their heads.

@ruth shock
Ruth sees it too. She takes your arm and turns you away from the edge. She's wearing thick gloves, and she uses only her left hand.
* Borrow her binoculars and look at the faces -> c_look | blue
* Ask why she only uses one hand -> c_hand | glove, ruth+1
* Step back. You've seen enough -> c_back | slip+1

== c_look crowd
Up close they're people. That's the trouble with binoculars. A man in a tie. A bus driver. A woman with one hoop earring. Frost on their eyelashes.

In the front row there's a young man with curly hair. His head's on one side, as if he's trying to hear a song in another room.

And farther back, between two others, so you only see it for a second: a blue coat.

You put the binoculars down. Lots of people have blue coats. Nell's at the coast.
-> night1

== c_hand crest
ruth hard: Old break. It doesn't care for the cold.

She's lying. You don't hold it against her; she's quite good. But callers who say "I'm fine" leave a little gap first, and Ruth left one.
ruth calm: You notice things. I'd forgotten what that was like. Notice them quietly, would you?
-> night1

== c_back crest
ruth calm: Good. Don't come up here on your own. That's not me being kind. It's a rule.

On the way down you try to remember your own front door, and it takes you eleven steps.
-> night1

== night1 room
% Day 110 · Night
That night Idris says goodnight, and the door closes, and you hear the bolt go across. He says "sorry" to it. Not to you. To the bolt.

You run your hand down the inside of the door. There are scratches in the paint. Long ones, in sets of four.

They're exactly as high as your hands.
* Knock, and see if Idris is still out there -> n1_idris | idris+1
* Lie still and listen -> n1_listen | heard, pip+1
* There's a loose grate behind the bed. Open it -> n1_grate | corin, slip+1

== n1_idris room
idris calm: Still here.

He's on the floor on the other side. You sit down with your back to the door, and he does the same, and there's an inch of steel between your spines.
idris calm: I've got a brother. Caleb. He plays the cello, really badly, and he won't stop. He used to call me from work so I could hear the new bit.

"Used to?" you say.
idris sad: Front row. Curly hair. I go up and look every night. I bring him the news. Isn't that stupid?

You tell him no. You tell him people say all kinds of things to someone who can't answer, and in your experience it's never stupid. Nobody speaks for a while. It's the best conversation you've had in a hundred and ten days, as far as you know.
-> d2

== n1_listen room
You lie on your back and do the one thing you're really good at.

Water. The big low hum. Boots, overhead. And very faint, in the pipe above your bed, a child's voice.
"...night one hundred and ten. You're inside now, so I don't know if I still have to do this. But you said not to stop, so."

A long gap.
"Okay. Goodnight. I'm still on the line."
-> d2

== n1_grate gallery
Behind the grate is a tunnel, and in the tunnel is a steel door with a tray outside it, and behind the door somebody is whistling.
corin shock: Who's that? You're not Mags. Mags walks like a truck.

His name's Corin. He says he's been locked in here for two weeks. You ask him why.
corin calm: Because I walked six miles up a frozen river to tell Ruth Okada something, and she didn't want it told. Ask her what's downstream. Watch her face when you do.

Footsteps. You get back into bed with wet knees and lie there. *Downstream.*
-> d2

== d2 room
% Day 111 · Four days to the thaw
-> {chased} t_boyd
-> {idris>=2} t_idris
-> t_file

== t_boyd gallery
! Because you followed Boyd, he comes for you first.
He's sitting outside your door at six in the morning with the rifle across his knees.
boyd calm: You came after me yesterday. Nobody does that. So I figured you ought to get it from somebody who isn't going to be nice about it.

He hands you a photograph. It's of the gate, at night, in floodlight. There's a figure with both hands on the wire.
boyd sad: That's you. Four days back. I had you in my sights.

You look at the picture for a long time. The skin's gray. The eyes are white. It's wearing your headset.
~ boyd+1
-> truth

== t_idris crest
! Because you gave Idris a chance to be honest, he takes it.
idris sad: Come with me. If I ask permission, she'll say no.

He takes you up to the crest in the dark, and gives you the binoculars, and tells you to look at the gate.
idris sad: That's where you were standing. All winter. You were the very first one here. You turned up the same night Pip did, like you'd followed her the whole way. I used to call you "the operator."

You laugh, because it's a joke. Then you look at him, and it isn't.
~ idris+1
-> truth

== t_file clinic
Nobody comes to get you in the morning. The bolt's open. Arne's clinic is empty, and there's a folder on his desk with your name on it.

You've spent your life telling people not to look at things. You open it.

Photographs. The gate, at night. Then closer: a figure with both hands on the wire. Gray skin. White eyes. A headset with the cord hanging loose.

The next photo's from the day after. Same face. Color in it. Asleep in your bed.

@idris shock
Behind you, Idris says a word that you're not supposed to say on a recorded line.
-> truth

== truth clinic
You were one of them.

You were bitten on the third night of the calls, and you died, in whatever way they do it. You stood in that valley with nine thousand others for most of the winter. And four nights ago you took hold of the gate, and the color came up in your face, and you said, quite clearly:

*"911. What's the address of your emergency?"*
arne sad: Nobody comes back. Do you understand? In a hundred and ten days, on any radio, from anywhere. Nobody. And then you did, and asked us for our address.

{askme} ! Because you asked him what happened, Idris owes you an answer. "There wasn't any knock on the head," he says. "I panicked. I've felt sick about it since Monday."
So that's why the door bolts. That's why they're kind.
* "Did I hurt anyone?" -> tr_hurt | guilt
* "If I came back, then all of them could." -> tr_all | sawit, idris+1
* "Who else knows I'm like this?" -> tr_who | wary

== tr_hurt clinic
Arne takes off his glasses and cleans them. Idris looks at Arne.
arne calm: No. No one at all.

And there it is. That little gap.
-> kind

== tr_all clinic
Nobody says anything. You can hear the lake leaning on the wall.
idris sad: Yeah. That's the thing we don't say at breakfast.

Because they haven't been standing at that fence with flowers all winter. They've been standing there with rifles.
-> kind

== tr_who clinic
idris sad: Everyone. All thirty of us. We took a vote about whether to tell you. We took a vote about... a couple of things.

You ask what the other vote was.
idris hard: Whether to open the gate. It was fourteen each. I was on duty, and I'd left my ballot in my coat, so I just went down and opened it.
-> kind

== kind crest
{chased} So that's what Boyd meant. Dana was his wife. She was bitten on the ninth day, and she asked him to, and he did.
{!chased} Idris tells you about Boyd. His wife was called Dana. She was bitten on the ninth day, and she asked him to, and he did.

He'd made his peace with that. She was gone. Everybody knew they were gone.

Then you came up to the gate and asked for an address. And if you were in there the whole time, then so was Dana.

@-
That's what's in all those smiles. They aren't only glad you're alive. Every one of them is looking at you and counting.
-> council

== council mess
Ruth calls everyone together after supper. She doesn't sit down.
ruth calm: The thaw's four days off. When it comes, they'll walk, and the gate won't hold. But the lake's full. If I open all six floodgates at once, it'll clear the valley in eleven minutes.

Nobody asks what "clear" means. Mags has stopped drying the same cup.
ruth calm: I won't order it. I want it agreed. And I think we'd all like to hear from Casey.

Of course they would. You're the only person here who's been down there. Thirty faces turn to you, tipped up a little, waiting.

It gives you a very bad feeling, and you can't think where you've seen it before.
* "Open the gates. We have to live." -> co_yes | flooder, ruth+1, boyd+1, idris-1
* "Those are people. I was one of them." -> co_no | speaker, idris+1, mags+1, boyd-1
* "Who lives downstream?" -> co_down | asked, ruth-1

== co_yes mess
People let out their breath. It's awful how grateful they are. Someone actually says "thank you."
idris hard: My brother's down there.

He says it to you, not to Ruth. Then he goes out, and he shuts the door very gently, which is worse.
-> radio

== co_no mess
boyd hard: Then what was my wife?

It's very quiet.
boyd hard: Go on. You're the expert. You say they're people. Tell me what I did.

There's no answer to that, and you don't pretend there is. Ruth ends the meeting. But on the way out four different people touch your sleeve, and one of them whispers a name to you, and asks if you saw him.
-> radio

== co_down mess
ruth calm: No one. Harrow was evacuated in the first week.

That little gap, first.
{corin} You think about a man whistling behind a steel door. You keep your face still. You're good at that; nobody can see it on the phone.
{!corin} Across the room, Mags puts down the cup very carefully. She looks at the floor, in the direction of the floor below it.
-> radio

== radio radio
There's one more thing you want to know. Why here? Why do they all come *here*, and stop, and look up?

You find out at midnight, by following a wire. It runs up through the dam to a small warm room full of green lights. A transmitter. There's a tape going around in it. It's been going around for a hundred and nine days, on every channel and every loudspeaker and every dead car radio in the county, and nobody up here ever thought to switch it off.

You put on the headphones.
casey calm: This is County Emergency. Stay where you are. Help is coming. This is County Emergency. Stay where you are. Help is...

It's you. You recorded it on the second night. It took one take. You have a voice people trust.

@-
They aren't attacking the dam. They never were. They're doing what you told them to.

They're waiting for help.
* Switch it off -> r_off | off
* Leave it running -> r_leave | tape
* Pick up the microphone and talk to them, live -> r_live | live, slip+1, tape

== r_off radio
Click.

You hadn't noticed how loud it was. The whole winter goes quiet. You stand there with your hand on the switch, and you feel better than you have since you woke up, for almost a minute.

Then, very far below, you hear nine thousand people start to shuffle their feet.
-> night2

== r_leave radio
You take off the headphones and leave it alone. It's a lie, but it's a lie that's holding nine thousand people still. You've told smaller ones for worse reasons.
-> night2

== r_live radio
You stop the tape and press the button. Your mouth's dry.
casey sad: This is Casey Marrow. I'm the one on the recording. I'm sorry it took so long.

Down in the valley the heads come up, all of them, like wheat. And then a sound comes back up the wall. It isn't a groan. You've taken forty thousand calls, and you know what it is.

It's what people do when someone finally picks up. They all start talking at once.

You drop the microphone. For a second you'd forgotten which end of it you were on. You put the tape back on with shaking hands.
-> night2

== night2 gallery
% Day 111 · Night
{off} ! Because you switched off the tape, they've started moving. Not much. Enough to hear.
{off} There's a new noise in the walls tonight, a slow scuffing, and Boyd has doubled the guard.
{live} ! Because you talked to them, one of them has started to answer. All night a voice somewhere out in the crowd says the same two words: "Please hold."

{askbolt} ! Because you asked about the bolt, Idris has unscrewed it from your door. You found it on your pillow, with a bow made of wire.
Nobody bolts your door now. There doesn't seem to be much point. You can't sleep, so you walk.

There's a light at the bottom of the lowest stair, and a small voice. There's a light up on the wall, too, where Boyd's on watch.
* Follow the small voice -> pipe | pip+1, line
* Go up and keep Boyd company -> watch | boyd+1, watched
* Go back to bed and think -> think | slip+1

== pipe gallery
{sat} ! Because you sat on the floor with her, Pip doesn't run.
{heard} ! Because you listened that first night, you know this voice.
It's Pip. She's kneeling in her yellow coat at the mouth of an old drainpipe, and she's talking into it.
pip shock: Don't tell Ruth!

You sit down on the wet floor. You ask who she's talking to.
pip calm: Nobody, now. It was you.

She shows you the wall. It's covered in chalk marks, in fives, neat as knitting. A hundred and four.
pip sad: I called 911. I was under my bed. You said, "What's your name, sweetheart," and then you said, "I'm going to stay on the line." And then you *came*. You weren't supposed to, you said it was against the rules. And you got me out, and one of them got you on the stairs.

You don't remember it. You remember the stairs. Fourteen of them, with a runner.
pip calm: Then I saw you from the top of the wall, with your headset on. This pipe comes out right by the gate. So I said, "It's Pip, I'm still on the line." Every night. You told me not to hang up.

A hundred and four nights.
pip calm: So I didn't.

@-
That's it. That's the cure. It isn't in Arne's needle. Someone knew your name and wouldn't stop saying it.
* "We have to tell everyone, right now." -> pi_tell | told, pip-1, idris+1
* "Can you keep a secret one more day?" -> pi_keep | secret, pip+1
* Say what you should have said on day three: "Thank you for holding." -> pi_thanks | thanked, pip+2, slip-1

== pi_tell gallery
pip sad: They'll make me stop. They'll say it was dangerous.

They will, too. You promise her they won't, and she looks at you the way people do when they've been promised things by a voice before.

You wake Idris. He listens to the whole thing standing up. Then he sits down.
idris shock: Wait. So I've been reading him the *news*. From the top of a wall. He can't even hear me from up there.
-> d3

== pi_keep gallery
pip smile: I kept one for a hundred and four.

She has a point. You both listen at the pipe for a while. Far down at the other end, something's breathing. She waves at it.
-> d3

== pi_thanks gallery
Pip opens her mouth, and shuts it, and then she's crying on your shirt, very quietly, the way you told her to when she was under the bed and they were in the hall.

You remember that. It comes up all at once, whole. Her house. The number on the door. You came *back*, you think, and some last cold thing inside you lets go of its end.
-> d3

== watch crest
{chased} ! Because you'd asked him once already, Boyd moves over to make room.
boyd calm: You bring coffee?

You haven't brought coffee. He gives you half of his. He's got a biscuit tin beside him, and after a while he opens it. It's full of driver's licenses.
boyd sad: Everybody I had to put down. I go out after and get the name. Sixty-one. Somebody ought to have the names.

You turn them over. They all look up at you with that face people have in license photos: slightly surprised.

One of them says DESMOND BELL.
{desmond} You think about a clean bowl and a folded napkin.
{!desmond} You ask who that is. He's Mags's boy, Boyd says. That's the empty place at the table.
boyd sad: Day fifty-two. He was past the wire before I saw who it was. She doesn't know. I eat that woman's cooking every day.
~ knowdes
* "You have to tell her." -> wa_tell | boyd+1, tellmags
* "She doesn't need to know." -> wa_hush | hush, boyd+1, slip+1
* "Why are you telling me?" -> wa_why | boyd+1

== wa_tell crest
boyd sad: I know it.

He closes the tin. He keeps his hand flat on the lid, as if it might open by itself.
-> d3

== wa_hush crest
boyd calm: That's what Ruth said.

He looks relieved, and then he looks like a man who's caught himself being relieved. You go down again with something small and heavy that you didn't have when you came up.
-> d3

== wa_why crest
boyd sad: Because you came back. Figure you're the closest thing I've got to one of them saying it's all right.

You tell him you can't say that for them.
boyd calm: No. I know. But you didn't laugh.
-> d3

== think room
You lie there. You think about the stairs. Why stairs? Fourteen of them, with a runner. A child's hand. And behind it all a little orange light, blinking on a board. Line two.

You can't remember who was on line two. You find that you're standing up. You're facing the wall, in the direction of the gate, and it's been two hours.
-> d3

== d3 mess
% Day 112 · Three days to the thaw
{off} ! Because the tape is off, the crowd found the fence in the night. Boyd fired nine times. There are nine more licenses in a tin.
{off & watched} You know what the tin looks like. You wish you didn't.
{flooder} ! Because you spoke for the flood, people have started packing. Idris hasn't said a word to you.
{told} ! Because you told about the pipe, Ruth has had a board nailed over the end of it. Pip isn't speaking to anyone. She's *very* good at it.
{secret} ! Because you kept her secret, Pip has saved you a place under the table.
At breakfast the icicles are dripping.

{corin} Mags sees you looking at the tray she's made up, the one that isn't for anybody. She looks at you. She holds it out.
{!corin} Mags puts a tray in your hands. Oatmeal, an apple, a cup of tea.
{!corin} mags calm: That's for the pump. Lowest gallery, steel door. The pump takes two sugars.
{corin} mags calm: You know where it goes, then. Good. My conscience has bad knees.
-> corin

== corin gallery
{corin} corin smile: Wet knees! I hoped you'd come back.
{!corin} There's a man behind the steel door. He says his name's Corin, and that he's been in here for two weeks, and that he'd know Mags's tea anywhere.

corin calm: I'm from Harrow. Six miles down the river. There's two hundred and twelve of us, living in the school. We've got a garden. We've got a *band*, God help us.

He says it lightly. His hands are holding each other very tightly.
corin sad: And if she opens those gates, the water gets to us in nine minutes. I came to tell her. She said, "I'm sorry," and she locked the door. I think she really was sorry. That's what scares me.
{asked} Harrow was evacuated. That's what she told you, in front of everybody. That little gap.
* Slide the bolt and let him go -> co_free | freed, slip-1
* "What aren't you telling me?" -> co_ask | corintruth
* Leave him there. Go up and look for yourself -> co_look | lamp

== co_free gallery
He's out before you've finished. He shakes your hand with both of his.
corin smile: I'll get them up to the ridge. I'll tell them who sent me.

And he's gone, up the ladder, two rungs at a time. It's an hour before anybody notices the other things that went with him: the lifeboat, the big battery from the radio room, and Boyd's second rifle.
~ battery, corinran
-> pipday

== co_ask gallery
The lightness goes out of him all at once.
corin sad: Yeah. All right. Nobody sent me. They threw me out.

He tells you. His little girl was outside the school fence with a crowd behind her. The rule is you never open the gate. He opened the gate. Eleven people died, and she wasn't one of them.
corin sad: So they don't know I'm here. And they don't know about the water. I figured if I saved the lot of them, I could maybe go home.

It's the first thing anyone's told you in three days without a gap in front of it.
* Let him go. "Take the boat. Leave the battery." -> co_free2 | freed, warned
* "Stay. Say that to everyone here." -> co_stay | stays, corinally

== co_free2 gallery
corin shock: How did you know about the battery?

You didn't. You've just talked to a lot of people who were about to do something stupid. He laughs, and wipes his face, and takes the thing out of his coat, and gives it to you.
corin smile: Two hundred and twelve. I'll have every one of them up on that ridge. You tell Ruth.
-> pipday

== co_stay mess
You walk him into the mess hall at lunch. Ruth stands up. She doesn't shout. She just seems to get smaller inside her coat.

He tells them everything. The school, the garden, the gate he opened, the eleven. When he's finished it's so quiet that you can hear the drip.
mags hard: Ruth. You told us it was empty.
ruth sad: I told you what would let you sleep.
~ townknown, ruth-1, mags+1
-> pipday

== co_look crest
You wait on the crest until dark. You feel stupid, and then cold. And then, six miles down the valley, a light. Three long flashes. A gap. Three long.

It's a school. Somebody's got a lamp in a school window, and every night they're asking if there's anyone there.

Ruth can see that window from her office.
* Signal back: GO UP. HIGH GROUND. -> lo_sig | warned, townknown
* Take it to Ruth first -> lo_ruth | ruthasked, ruth+1

== lo_sig crest
You learned Morse for a training day that everybody else skipped. It takes you forty minutes with a flashlight and a dinner tray.

The lamp goes still. Then, slowly, somebody who also skipped that training day spells back: W H O.

You think about it. You send: 9 1 1.
-> pipday

== lo_ruth crest
ruth sad: Yes. I know. I count the flashes.

You wait. You're very good at waiting; people will say anything to fill it.
ruth sad: Thirty people that I can see, or two hundred that I can't. I've done it every way there is, Casey. I keep hoping I got the sum wrong. If you find another way, I'll take it. But find it by Thursday.
~ townknown
-> pipday

== pipday gallery
-> {line} test
-> {pip>=1} pipshow
-> nocall

== pipshow gallery
! Because you were kind to her once, Pip comes and finds you.
pip calm: You still don't remember. I waited, but there's not much time now. So I'm going to break the rule.

She takes you down to the lowest gallery, to the mouth of an old drainpipe, and a wall with a hundred and four chalk marks on it.
pip sad: I was the last call. You came and got me, and they got you on the stairs. This pipe comes out by the gate, so I talked to you through it. Every night. You said not to hang up.

You put your hand on the chalk. A hundred and four nights. That's what brought you back. Not the needle. Someone who knew your name and wouldn't stop saying it.
~ line, pip+1
-> test

== nocall room
You ask everyone what it was that brought you back. Arne says the cold. Mags says God. Boyd says it hasn't finished yet, and give it time.

@pip sad
Pip opens her mouth. Then she looks at your face, which has been busy all week, and she closes it again.
-> d4

== test gate
% Day 112 · Night
Idris is at the gate before you've finished the sentence.
idris shock: His name. That's all? You just say his *name?*

You tell him it isn't only that. It has to be somebody who means it. It has to be somebody who'll stay.

@caleb calm
Caleb Rahimi stands on the other side of the wire with frost in his curls and his head on one side. His eyes are like milk. He's about two feet away.
{off} ! Because the tape is off, he won't stand still. He keeps turning toward the generator, and you haven't got long.
* Let Idris talk to him -> te_idris | proof
* Do it yourself. You know the voice for this -> te_you | youtalked, slip+1
* Fetch Boyd first. He should see this -> te_boyd | boydsaw, boyd+1, proof

== te_idris gate
idris sad: Hey. It's me. It's, uh. It's Idris. I don't... Okay. The news. Mags made a pie out of crackers. It was bad. I've still got your cello. I've been using the case as a table, and I know, I *know*, I'm sorry.

It takes four hours. He tells him everything. He runs out of news, and starts on when they were kids. His voice goes. He doesn't stop.

At ten past three, Caleb's lips move.
caleb sad: ...not the *case*, man...
-> te_after

== te_you gate
You use the voice. Calm and warm and level. "Caleb. My name's Casey. I'm going to stay on the line."

He turns to you. They all do, the whole front row. They lean toward it like plants. And nothing happens in his eyes at all.

He knows that voice. He's been listening to it all winter. It's never once been talking to *him*.
idris hard: Move over.

It's four in the morning before Caleb's lips move, and it's not for you. It's for a very long story about a stolen bicycle. By then you've had to sit down in the snow. The front row's still leaning your way, and you've caught yourself leaning back.
~ proof
-> te_after

== te_boyd gate
Boyd stands well back, with the rifle. Idris talks until his voice gives out. He's sorry about the cello case. He's sorry about most things.

At ten past three, Caleb Rahimi says something rude about furniture, and the color comes up in his face like a sunrise.

@boyd sad
You're not looking at Caleb. You're looking at Boyd. He's put the rifle down in the snow. He's put it down so carefully.
boyd sad: I only had to talk to her?

You go and stand next to him. There isn't anything to say, so you stay on the line.
-> te_after

== te_after gate
@calebwoke shock
Idris is through the gate before anyone can tell him not to. He's wrapped his own coat around his brother, and he's swearing at him and kissing the top of his head.
calebwoke sad: There was a voice. It said help was coming. So I waited. I was so... Idris, I was so *polite*.
~ idris+1
{sawit} ! Because you said on the second day that all of them could come back, Idris had been carrying it around ever since, like a match.

@-
Two. There are two of you now. That's not a miracle anymore. That's a method.
-> d4

== d4 clinic
% Day 113 · Two days to the thaw
It rains. It's the first rain since autumn. You can hear the whole valley creak.
{proof} arne sad: Two. So it's true, then. Sit down, please. There is something I must say, and I have been a coward about it for seventy-three days.
{!proof} You're looking for something for the headaches when you find Arne's other notebook. The old one. He comes in while you're holding it, and he doesn't try to take it away.
{!proof} arne sad: Ah. Yes. Please. I would rather you read it than I say it.

*Day 40. Subject at fence. Heartbeat present. Four per minute.*
arne sad: They are not dead. They never were. It is like a winter sleep. I am a vet, I have seen a bear do it. I told Ruth that same night. And she said, "If you tell them, they'll hesitate. And if they hesitate, we die."

Day forty. You count forward. Boyd had fired his rifle for seventy-three days since then, and two people had known.
arne sad: I said nothing. I told myself it was medicine.
{noshot} arne sad: And those vitamins you refused. It was a sedative. You were quite right to say no. I was so frightened of you that I forgot to be glad.
{shot} arne sad: And your vitamins, Casey. It was a sedative. To keep you quiet. I think it has been keeping you... near the edge.
* Tell Boyd -> tell_boyd | boydknows
* Tell Mags -> tell_mags | magsknows
* Tell nobody. Two days. It would tear them apart -> tell_none | buried, slip+1

== tell_boyd crest
-> {boyd>=3} tb_good
-> {boydsaw} tb_good
-> tb_bad

== tb_good crest
! Because you'd earned it, Boyd listens to the end.
He doesn't say anything for so long that the rain has time to stop.
boyd sad: Forty. She was day nine. So Dana... he didn't know yet, for Dana.

You tell him no. Nobody did.
boyd sad: But Desmond was fifty-two.

He goes and gets the tin of licenses. He takes it down to the kitchen himself, and he shuts the door. You don't hear shouting. You never find out what was said. In the morning there's no empty place at the table: there's a photograph, and Mags has sat Boyd down next to it.
boyd calm: I'm not shooting anybody else. You hear me? You find me a way that's not that, and I'll carry it on my back.
~ boydally, magsknows, names, knowdes, mags+1
-> ruth4

== tb_bad crest
! Because Boyd never had a reason to trust you, he hears it as an accusation.
boyd hard: Say that again.

You say it again. You watch it go in.

He doesn't go to Arne. He doesn't go to Ruth. He walks up to the radio room with a fire ax, and he hits the transmitter until it stops being one. When Idris pulls him off it he's shouting at the tape. He's shouting at *you*, a hundred days ago. *Help is coming. Help is coming.*
{off} There's a last spark, and that's that.
{tape} The tape stops. And down in the valley, for the first time all winter, nobody's telling them to wait.
~ radiodead, boydbroke
-> ruth4

== tell_mags mess
{tellmags} ! Because you told Boyd that she ought to know, you find him sitting outside the kitchen door. He's been there two days. He hasn't managed to knock. You go in together.
Mags listens with her hands in the dishwater.
{knowdes} You tell her about the tin as well. You tell her whose name is in it. You'd promised yourself you wouldn't cry, and she's the one who dries your face.
{!knowdes} She works it out on her own. You watch her do it. Boyd can't look at her. He hasn't for sixty days. She'd thought he didn't like the oatmeal.
mags sad: So he was on his way up. He was only late.

She takes the clean bowl off the table, and washes it, and dries it, and puts it away. Then she gets out a pad of order slips and a pencil.
mags hard: Thirty-one years I fed this county. You take me up on that wall and give me those binoculars. I'll tell you who every damn one of them is.

She's up there until dark. She writes down *four hundred and six* names. And what they ordered.
~ names, mags+2
-> ruth4

== tell_none clinic
You close the notebook. You put it back where it was.

Arne thanks you. He actually thanks you. And you recognize the look on his face, because you've seen it in the mirror every day this week. That's how it gets to be day a hundred and thirteen.
-> ruth4

== ruth4 control
% Day 113 · Night
@ruth sad
The gate room is the coldest place in the dam. There's no heater. There's a camp bed in the corner, and Ruth's sitting on it with her glove off.
{glove} ! Because you noticed the glove, you already know what you're going to see.

It's a bite. It's six days old. It's black at the edges.
ruth calm: The cold slows it. I haven't been properly warm all week. I'd say I've got until the thaw. I've always been punctual.

Six days. You do the sum, and you do it again. That was the night you came in.
{guilt} "Did I hurt anyone?" you'd asked. And Arne had cleaned his glasses.
ruth sad: Idris opened the gate, and you fell in, and I caught you. You were very frightened. You didn't know me. It wasn't... I don't want you to make a thing of it.

It was you. It's your teeth.
ruth calm: So you see why I need it done on Thursday. While I still know which wheel to turn.
* "I'm staying on the line with you. When you go, I'll call you back." -> ru_prom | promise, ruth+2, slip-1 | line
* "I'm so sorry." Keep her secret -> ru_keep | kept, ruth+1
* Tell the others. She can't be in charge like this -> ru_tell | exposed

== ru_prom control
ruth hard: That's a kind thing to say to an old woman.

You tell her it isn't kind. It's procedure. You ask for her full name, and you ask who'd miss her, and she tells you. There was a man called Kenji, and a dog. You write it all down on your arm.

She looks at it for a while. Then she takes a brass key off her neck, and she puts it in your hand, and closes your fingers around it.
ruth sad: Gate six sticks. You have to talk to it.
~ key
-> nell

== ru_keep control
ruth calm: Thank you.

-> {ruthasked & line} ru_ally
She puts her glove back on. It takes her three tries, and you both pretend that it doesn't. You've left her alone with six wheels and a deadline. You're halfway up the stairs before it sounds like that.
-> nell

== ru_ally control
! Because you came to her first about the lamp in the school window, she keeps her side of it.
ruth calm: I told you that if you found another way, I'd take it. I've seen that boy at the window, saying names.

She takes a brass key off her neck. It takes her three tries.
ruth sad: I did so want to have got the sum wrong. Take it, before I forget that I'm pleased.
~ ruthally, key
-> nell

== ru_tell mess
You tell them. It takes one sentence. Thirty people move back from her without deciding to.
ruth calm: That's quite right. That's the correct thing to do.

{!boydally} Boyd walks her down to an empty store room and bolts the door. He takes the key from around her neck. Now he's the one who decides about Thursday.
{boydally} Boyd walks her down to an empty store room. He puts a heater in, and a chair, and then he brings another chair and sits on it.

She doesn't look at you. She looks at Pip, who's crying, and she gives her a little wave with the wrong hand.
~ ruthlocked, ruth-3
{boydally} ~ key
-> nell

== nell dispatch
% Day 113 · Very late
You dream about work.

The board's full. Every light's on. Your sister's on line two. She's calling from the car, she's crying, she doesn't know which road. And line one lights up, and it's a little girl whispering.

And you say it. You say it in *that voice.*
casey calm: Nell, I'm going to put you on hold for just one second, okay? Don't go anywhere.

You took line one. You never picked up line two again.

@-
She didn't get to the coast. You made that up, the coat and the car and the waving, because there was no one there to stop you.
{asknell} ! Because you told Idris about the coast, he'd gone and looked for her. He'd found her, too. "That's a good thing to hold on to," he'd said.
Line two's still blinking. It's been blinking for a hundred and ten days.
{blue} You know exactly where that blue coat is. Eleven rows back, between two others.
{live} *Please hold.* That was her. That was her, out there in the dark, answering you.
* Go down to her. Now, tonight -> ne_go | wentnell, slip+1
* Write her name at the top of the list -> ne_list | nelllist
* It was one second. You can't help her. Let it go -> ne_let | letgo, slip+1

== ne_go crowd
{proof} Idris opens the gate for you without being asked. He's done it before.
{!proof} You go out by the drain, on your hands and knees.
{wary} ! Because you asked who else knew, you know what it cost somebody to let you in. You leave the way back open a crack.

You walk in among them. It's very quiet. They smell of snow. They let you through, one row after another, and it frightens you how easy it is, and how much it feels like standing in line.

@nell calm
Nell has frost in her hair and her phone frozen to her hand. She's holding it to her ear.
* "Nell. It's me. I'm so sorry I kept you waiting." -> ng_sorry | nellsaid, slip-1
* Take her hand and lead her up to the wall -> ng_lead | nellnear

== ng_sorry crowd
You tell her about line one. You don't make it sound better than it was.
{line} You tell her that you got the little girl out, and she's nine, and she's bossy, and Nell would like her.
{!line} You tell her you don't know what became of the little girl. You think you might have gone to find her.
You tell her you'd made up a whole coast to keep her at.

It isn't four hours. You haven't got four hours; the ice is already ticking. But when you have to go, her hand's come away from her ear.

She's looking at the phone as if somebody had said something.
-> d5

== ng_lead crowd
She comes along quite easily. She always did; that was what worried you about her. You stand her right by the gate, under the loudspeaker, where nobody can miss her, and you button up the top of her coat.
-> d5

== ne_list radio
You write NELL MARROW at the top of a clean page. Then you write what you'd say. You cross it out. By morning the page is mostly crossings-out, but there's one line at the bottom you think you could get through.
-> d5

== ne_let room
You tell yourself what you used to tell the new people. You can't take them all. You take the next one.

It's good advice. You lie there with it. Somewhere along the way you stop hearing the hum of the dam, and you don't notice.
-> d5

== d5 crest
% Day 115 · The thaw
-> {slip>=4} slipping
-> thaw

== slipping room
! Because you kept letting go of things, one at a time, there's not much holding you here.
You wake up, and the room's very quiet, and nothing in it has a name.

There's a flat thing. Beyond it there's a warm sound. You go toward the warm sound. Your hands are up in front of you, and they're gray, and that seems fine.

@caseydead calm
Somebody's told you to stay where you are. Help is coming. It's such a comfortable thing to know.
-> {line & pip>=2} sl_pip
-> sl_end

== sl_pip room
! Because she's never once hung up on you, Pip is sitting outside the door.
pip sad: Casey? It's Pip. It's day a hundred and fifteen. You're doing it again.

A small yellow thing. You know that color.
pip hard: You said you'd stay on the line! You *said!* It's fourteen steps and there's a carpet. My name is Philippa Anne Doyle, and I live at 40 Alder Street, and I'm *nine,* and this is an EMERGENCY.

It hurts. It hurts like blood coming back into a foot.
casey shock: ...911. What's the... Pip. Pip. I'm here.
~ slip=0
-> thaw

== sl_end crowd
Nobody's awake to hear the bolt. Nobody's sitting in the chair.

You go down through the dam, and out by the drain, and into the crowd, and they make room. They're good at that.
-> e_back

== thaw control
@-
The ice goes at dawn, with a noise like a door the size of the sky. By seven the whole valley's moving.

They aren't running. They've never run. They're just coming up the road, nine thousand of them, toward the last place that said it would help. The lake's an inch from the top of the wall.

{off} ! Because the tape was off, half of them are already at the gate, and it's leaning.
{radiodead} ! Because of the ax, the transmitter's a box of glass.
{corinran} ! Because you let Corin go without asking the question, the radio battery's in a lifeboat somewhere. All you've got left is an hour of charge.
{proof} Caleb's at the window in his brother's coat, saying names under his breath.
{names} ! Because the truth got to Mags in time, there are four hundred and six names on the table, on diner order slips.
{ruthlocked & !boydally} Boyd's at the gate wheels with the key in his fist. "You've got one minute," he says. "Tell me something."
{!ruthlocked & !promise & !ruthally} Ruth's at the gate wheels. She isn't standing quite straight.
{promise} Ruth's on the camp bed with a blanket around her. She isn't shivering anymore. She nods at you. *Your call.*

{speaker} ! Because you called them people when it was hard to, the corridor's full. Half the dam's out there, with names written on the backs of their hands.
{corinally} ! Because you let him tell the truth, Corin's been up all night at the crest with a lamp. Harrow knows. They're climbing.
{corinally} ~ warned
It's quiet. Everyone's looking at you. They're waiting for the voice.
* Get on the microphone and call them, by name -> call | | line & !radiodead
* Get everyone down to the drainpipe. Call them through that -> pipecall | | line & radiodead
* Try the microphone. Say anything that might stop them -> blind | | !line & !radiodead
* Open the floodgates -> floodq |
* Put on your headset, go out, and lead them away -> walk |
* Switch off everything. Every light, every speaker -> quiet | | !radiodead
* Take whoever will come, and run for the ice road -> boat |
* Go down to Nell. Only Nell -> hold | | wentnell

== blind radio
You press the button, and you use the voice. "Stay where you are," you say. "Help is coming."

It works. God help you, it works. They slow down. They stop. Nine thousand faces tip up.

And you've got nothing else to say. You don't know any of their names. You can hold them here for as long as you can keep talking, and the lake is running over the top of the wall.
* Keep talking -> e_over
* Tell them the truth: nobody's coming -> e_quiet

== call radio
You sit down. You put the headset on. Somebody's mended the cord with yellow tape.
{!promise & !ruthlocked & !ruthally} -> wheel
{ruthlocked & !boydally & !boydsaw} -> bullet
-> calling

== wheel control
@ruthdead calm
! Because nobody was watching her, Ruth has gone, standing up, with both hands on wheel number one.
She's turning it. She doesn't know what it is. It's only the last thing she was sure of. Far below, something groans, and the first white water comes down the wall.
{kept} You knew. You're the only one who knew, and you said you were sorry, and you went upstairs.
* Call her. "Ruth Okada. It's Casey. I'm on the line." -> wh_call | ruthback
* Pull her off the wheel -> wh_pull | ruthlost
* Let it turn -> floodq |

== wh_call control
You don't use the voice. You use your own, which shakes.

You tell her she caught you. You tell her you were frightened, and you didn't know her, and she caught you anyway, and held on. You tell her that gate six sticks, Ruth, and nobody else knows how to talk to it.

The wheel slows down. It stops.
ruthdead sad: ...have to... lift it... a little...

She lifts it a little. She turns it back.
-> calling

== wh_pull control
You get your arms around her, and you pull, and she lets go of the wheel so suddenly that you both fall. You're on the floor. She isn't. She's gone over the rail without a sound, very neat, the way she did everything.

You turn the wheel back yourself. You've got four minutes. You'll have the rest of your life for the other thing.
-> calling

== bullet control
! Because you put Boyd in charge, and never showed him what you'd seen, he's standing between you and the microphone.
You tell him that they're asleep. You tell him about the names, and the pipe, and the hundred and four nights. You point at Caleb.
boyd hard: I know what you're saying. You're saying I did it to people. Sixty-one times. You're saying I did it to *her.*

He shakes his head, over and over, like a horse.
boyd hard: So you're wrong. You've got to be wrong. You're not a person who came back. You're just one of them that learned to talk.

You take a step toward the microphone.
* Take another step -> e_bullet
* Stop, and ask him about Dana -> bu_dana

== bu_dana control
You ask him what she was like. Not how it ended. What she was *like.*

It's a long time before he answers. He tells you she sang the wrong words to everything. On purpose. She'd make them up. It drove him out of his mind.

The rifle's pointing at the floor. You don't think he knows.
boyd sad: Go on, then. Go on. Before I start thinking.
-> calling

== calling radio
You press the button. You don't tell them that help is coming.
{youtalked} ! Because you tried it yourself at the gate, you know your voice won't be enough. You pull up four more chairs.
casey calm: This is Casey Marrow. I'm at Kestrel Dam. I told you to stay where you were, and you did, and it's been a hundred and thirteen days, and I'm sorry. I'm not going to say it again. I'm going to read out some names.
-> {names & !corinran} e_answered
-> e_some

== pipecall gallery
{told} Boyd pulls the board off the drainpipe with his bare hands.
Thirty people in a wet tunnel, on their knees, in front of a hole in the wall.
{proof} Caleb goes first. He says he's got a voice like a cello, and his brother says that's the problem.
{names} Mags has her order slips. She reads them like a waitress. "Number nine. Bill Teague. Two eggs, no toast."

@boyd sad
And last in line there's Boyd, with plaster dust in his beard and blood on his knuckles. He doesn't look at you.
boyd sad: I broke the good one. So I guess I'll stay on this one the longest.
-> e_pipe

== floodq control
-> {warned} e_low
-> {freed} e_low
-> e_flood

== walk gate
You put the headset on. The cord goes nowhere. It doesn't matter. It was never the headset.
pip shock: No. No, you just got here.
* Give Pip the headset, and tell her to keep the line open -> e_walk | pipset, pip+1
* Don't look back. You wouldn't go -> e_walk | noback

== quiet radio
You go from room to room and turn things off. The tape, the lights, the pumps, the big green dials. Last of all, you put your hand on the main breaker, and that hum you woke up to, the one low note, stops.
-> e_quiet

== boat lake
There's an old service road across the far end of the lake. The ice might hold. It might.
{proof} Idris and Caleb come, with the cello.
{!proof} Idris stands on the crest and doesn't come. He looks down at the front row. He lifts one hand.
@pip sad
Pip comes because you're holding her hand. She keeps looking back at the wall. "Who's going to talk to them?" she says. "Who's going to do it *now?*"
-> e_boat

== hold crowd
You leave the microphone. You leave all of them looking at you. You go down fourteen flights of stairs, and out.
-> e_hold

== e_answered dawn
# Answered
@casey sad
"Bill Teague. Two eggs, no toast. Sandra Oyelaran, your sister says you still owe her a tent. Curtis. Curtis, who drives the 14."

{proof} Idris takes the microphone, then Caleb, then Mags. Then a line of people out of the door and down the stairs.
{boydally} Boyd reads every name in the tin. They won't answer. He reads them all the same. He reads Dana's last, and he sings the wrong words.

@-
By noon the front of the crowd has stopped at the gate, and a man in a tie is sitting down in the slush with his hands over his face, saying, "Oh, my God. Oh, my God, what time is it?"
{townknown or warned or freed} At dusk, six miles down, the lamp in the school window starts flashing, and goes on flashing. They've got names too. They've got two hundred and twelve people who want a turn.

It isn't all of them. It isn't even most, that first day. It's eleven hundred and six. You sleep for three hours, and Pip takes the microphone. "It's Pip," she says. "I'm on the line."
{nellsaid or nelllist or nellnear} @nellwoke sad
{nellsaid or nelllist or nellnear} On the fourth night there's a tap on the glass. She's got a blanket on over the blue coat, and she's holding a dead phone.
{nellsaid or nelllist or nellnear} nellwoke sad: One *second,* you said.

== e_some dawn
# Some of them
You start with the names you've got.
{corinran} You've got an hour of battery. You read as fast as you can without being rude.
{!names} You run out of names in twenty minutes. After that you just describe them. "You, in the tie. You, with one earring. Somebody's looking for you. I don't know who. I promise."

Some of them stop. A woman with one hoop earring puts her hand up to the other ear. A boy sits down. Curtis, who drives the 14, asks if anybody's hurt.

@boyd sad
Most of them don't stop. The gate goes at ten. It's Boyd who holds the stairs, and he does it with a door and his shoulder. He doesn't fire once.

@-
By nightfall there are two hundred and nineteen people wrapped in blankets on the crest of the dam, and the rest have gone by, up the road, into the trees, still looking for whoever said that help was coming.

You've got a pencil and a map. In the morning you'll go after them.

== e_pipe gallery
# One at a time
It's a pipe. It's nine inches across. You can talk to one person at a time, if they happen to be standing at the other end.

The gate goes, and you brace the tunnel doors with every bed in the dam, and you stay down there in the dark, and you take turns.
@pip smile
Pip organizes it. She's the only one with experience. She gives everybody a piece of chalk.

@-
On the first night you get one. On the second you get three. It's the slowest rescue in the history of the world. By summer there are more chalk marks than wall.

Some nights you still take the late shift by yourself. You lie on your front with your cheek on the cold iron, and you listen, and somebody breathes.

"Take your time," you say. "I'm not going anywhere."

== e_flood flood
# Eleven minutes
All six wheels. Gate six sticks. You have to talk to it.

It takes eleven minutes, as promised. You make yourself watch. You owe them that. They don't run. When they hear the water they turn around, all nine thousand, and they look up at the wall one last time to see if anyone's going to say anything.

You had a voice that people trust. You don't say a word.
@corin sad
Corin's voice comes up through the floor. He's been shouting for a while. He's shouting a number. *Two hundred and twelve. Two hundred and twelve.*
You'd known about the school. You'd seen the lamp. You kept meaning to do something about it.

@-
In the evening you go up to the crest and look six miles down the valley to where there used to be a light.
{proof} Idris and Caleb leave that night. They don't slam the door. They leave the cello.
You're alive. All thirty of you are alive. Nobody lays the table.

== e_low flood
# Low water
All six wheels. It takes eleven minutes.
{warned} ! Because you sent word to Harrow, the school is empty. There are two hundred and twelve people on the ridge in their pajamas, with a tuba.
{!warned} ! Because you let Corin go, the school is empty. He stole a boat and a battery and a rifle, and he used them to get every last one of them up the hill.

They come up the valley a week later, through the mud. They bring potatoes. They thank you, over and over.

@corin sad
Corin's little girl shakes your hand. She asks what was down there in the valley, before.
{line} You know what was down there. You know all it would have taken.
{!line} You tell her you don't know. It's true. You find that you've started waking at night with the feeling that you missed something, something somebody tried to tell you.

@-
You say it was the only way. You say it calmly and warmly and levelly. She believes you. Everyone always does.

== e_walk gate
# The walk
You go out through the gate, and you turn left, away from the dam and away from the town, and you start talking.

"Okay, everyone. This is Casey. I know it's been a long wait. If you'd like to follow me."

And they do. Nine thousand of them, up the old logging road, into the high country where the snow never goes. You tell them about your day. You tell them the plots of films. You don't stop, because if you stop you'll be one more person standing in the cold.
{pipset} @pip calm
{pipset} Behind you, on top of the wall, a very small voice comes over the loudspeaker. "It's Pip," it says. "It's day one. I'm on the line."
{pipset} You can hear her for eleven miles. Then you can't. You keep hearing her anyway.
{noback} You don't look back. Somebody's shouting your name from the top of the wall. You remember to be glad it's yours.

@-
{line} In the spring, a boy checking traps up by the tree line finds forty people sitting around a fire, thin and sunburned and arguing about a film. They say there's a voice, farther up. They say it's got to nearly everyone by now.
{!line} In the spring, a boy checking traps by the tree line says that you can hear it if the wind's right. Someone up in the snow, talking, and talking. Nobody ever finds out who to.

== e_quiet crest
# Please hang up
{radiodead} The transmitter's already dead.
It's so quiet.

They stop. Nine thousand of them. You can see it go through the crowd, row by row. Nobody's telling them that help is coming. Nobody's telling them to wait.

And one by one they turn around, and they go home.

@-
That's all. They walk back down the valley to wherever it was they'd been before. For years afterward people find them. Sitting in kitchens. Standing at bus stops. Lying down on their own side of the bed. No trouble to anyone.

The dam holds. The thirty of you hold. You plant things.
{line} You know they could have been woken up. You and Pip are the only ones who say so. She stops saying it when she's about twelve.
{!line} Sometimes you see Pip at the mouth of an old pipe, as if she's got something to tell you. You keep meaning to ask.

== e_boat lake
# The coast
The ice holds. It makes a noise like whales, all the way across, and it holds.

You hear the wall go at noon. It sounds like someone very far off putting down something heavy.
{!warned & !freed} You think, for just a moment, about what's downstream. Then you walk faster.
{warned or freed} There's nobody in the school at Harrow. You saw to that. It's something. You hold on to it with both hands.

You get to the coast in May. It's just as you described it. There's a road, and a beach. There's nobody there in a blue coat, waving.

@pip calm
Pip finds a phone box on the seafront. It hasn't worked in years. Every evening she goes in, and shuts the door, and picks it up.

You don't ask her who she's calling. After a while you start going with her.

== e_over flood
# Help is coming
You keep talking.

You talk for five hours. You tell them that help is coming. You say it so well that on the crest of the dam, with the water going over their boots, twenty-nine people stop to listen to it as well.

@mags smile
Mags sits down on the wall. She's so tired, and it's such a nice voice.

@-
The dam goes at ten past twelve.

Six miles down the valley, a man in a school looks up from his breakfast. The radio's been saying it all morning. He's got it turned up. He's telling the children not to worry.

*Stay where you are. Help is coming.*

== e_back crowd
# Number nine thousand and one
@caseydead calm
You're standing in the sun. It's nice. There are people on both sides of you.

There was something you had to do. There was somebody small. It'll come to you.

A voice says to stay where you are, and that help is coming, and you'd know that voice anywhere. You'd trust it with your life.
{pip>=1} On the wall, very high up, there's a speck of yellow. It's shouting something. It's the same thing over and over, and it sounds important.
{!line} If she'd told you about the pipe. If you'd asked.

@-
You lift your head to listen.

== e_bullet control
# One of them that learned to talk
You take another step.

It's not a decision. You can see that. It's only a big, tired man with his finger on the thing he's always had his finger on.

@boyd shock
It's very loud, and then it isn't.
boyd shock: No. No, no. Hey. Hey. Casey. Hey. Stay with me. What do I do? Somebody tell me what I do!

And you know this one. You could do it in your sleep. You want to tell him to stay calm, and put pressure on it, and say what's the address of your emergency.

@-
He's holding your hand. He's saying your name, over and over again. He's found out how it works.
{line} It's such a shame about the timing.

== e_hold crowd
# Line two
There are nine thousand people walking the other way. You go through them like someone late for a train, saying sorry, sorry, excuse me.
{nellnear} ! Because you stood her by the gate, you can find her.
{nellsaid} ! Because you told her the truth, she's stopped. She's the only one in the whole valley who's standing still. She's waiting for you.

@nell calm
"Nell. It's Casey. I'm picking up now."

Behind you the wall's running with water, and people are shouting, and there's something that only you could have done, and you aren't doing it. You know that. You know just what it costs. You did this sum once before, and you chose the stranger.
nellwoke sad: ...Case? It's been... I've been on here for *ages.*
casey sad: I know. I know you have.

@-
You hold on to her while it all goes by on both sides of you.
{pip>=2} And over the loudspeaker, high and cross and quite steady, a nine-year-old starts to read out names. Somebody had to. She learned it from you.
{pip<2} Nobody says anything over the loudspeaker. There was only ever one person who could have shown them how.
`;

/* What became of people, shown at the end. The first true line for each person is used. */
const AFTER = String.raw`
pip | e_back | Pip still talks into the pipe every night. She has started a new wall.
pip | e_over | Pip had been at the bottom of the dam, by the pipe, telling somebody to run.
pip | e_walk & pipset | Pip wears your headset. She has never once been late for a shift.
pip | thanked | Pip got a thank-you, a hundred and eight days late. She says that's about average for the county.
pip | line | Pip kept a hundred and four nights of calls going, and never asked anyone if it was working.
pip | 1 | Pip knew what had brought you back. She was waiting for you to ask her.
idris | e_over | Idris was at the rail, looking at the front row.
idris | proof | Idris and Caleb share a room now. Idris has asked, politely, about the cello.
idris | e_flood or e_low | Idris saw his brother turn around and look up. He doesn't talk about it.
idris | 1 | Idris goes up every night with the news. He never found out he was standing too far away.
boyd | e_bullet | Boyd took the bullets out, and threw the rifle in the lake, and sat down in the snow outside the gate, and started saying Dana's name.
boyd | boydally | Boyd carries people up from the gate on his back. He asks each of them their name first.
boyd | boydsaw | Boyd saw Caleb wake up. He's never picked up a rifle since.
boyd | boydbroke | Boyd found out from the wrong person at the wrong time. He's still sorry about the radio.
boyd | buried | Boyd never found out about day forty. Arne can't look at him either.
boyd | 1 | Boyd keeps a tin of driver's licenses by his bed. He knows every name in it.
mags | e_over | Mags was the last one still smiling.
mags | names | Mags put Desmond's bowl away, and wrote down four hundred and six other people instead.
mags | hush | Mags still lays a place for Desmond. You eat across from it every day, and you say the oatmeal's good.
mags | 1 | Mags still lays a place for Desmond. He's only running late.
ruth | e_over or e_back | Ruth stayed in the cold room to the end, with her hand on the wheel.
ruth | ruthback | Ruth turned the wheel back herself. Two days later, she asked who had let the coffee run out.
ruth | promise & line | Ruth went on the Thursday. You read her the names on your arm: Kenji, and the dog. She was back by Sunday. Punctual.
ruth | ruthlost | Ruth is under the wall somewhere. Gate six still sticks, and nobody knows what she used to say to it.
ruth | ruthlocked | Ruth turned alone behind a steel door, just like the one she'd kept Corin behind.
ruth | ruthally | Ruth gave you the key with a day to spare. She'd got the sum wrong, and she was so glad.
ruth | kept | You knew about Ruth. You said that you were sorry.
corin | warned & corintruth | Corin got to go home. They're letting him play the triangle.
corin | corinally | Corin told thirty strangers the worst thing he'd ever done, and one of them passed him the salt.
corin | corinran | Corin robbed you blind, and saved two hundred and twelve people. He'd like it noted that he did both.
corin | warned | Harrow learned Morse code from a dinner tray. Nobody ever told Corin that it worked.
corin | e_flood or e_over or e_boat | Corin was right about the nine minutes.
corin | 1 | Corin's door was opened in the end. He walked home along the river, whistling.
nell | e_hold | Nell says that you still owe her a hundred and twelve days.
nell | e_answered & nellsaid | Nell woke up on the fourth night. She's met Pip. They're both very bossy.
nell | e_answered & nelllist | Nell was the first name on your list, and the last to wake up. You'd got through the line at the bottom.
nell | e_answered & nellnear | Nell woke up on the fourth night, with her coat buttoned up wrong.
nell | e_flood or e_low | There was a blue coat, eleven rows back.
nell | nellsaid | Nell put the phone down. You think she did. You choose to think so.
nell | letgo | Line two is still blinking.
nell | 1 | Nell is out there somewhere in a blue coat, holding.
`;

const NAMES = { idris: 'Idris', ruth: 'Ruth', pip: 'Pip', boyd: 'Boyd', arne: 'Arne', mags: 'Mags', corin: 'Corin', caleb: 'Caleb', calebwoke: 'Caleb', nell: 'Nell', nellwoke: 'Nell', casey: 'You', caseydead: 'You', ruthdead: 'Ruth' };
/* Endings in order, with a nudge toward each one you haven't found */
const ENDS = [
  ['e_answered', 'Find out what woke you, prove it works, and get the names.'], ['e_some', 'Know how to call them, but not have everything you need.'], ['e_pipe', 'Know how, and lose the radio.'],
  ['e_hold', 'Go to your sister, twice.'], ['e_walk', 'They follow your voice. Use that.'], ['e_quiet', 'What if nobody told them anything?'], ['e_low', 'Open the gates, but warn someone first.'],
  ['e_flood', 'Do what Ruth asked.'], ['e_boat', 'Run.'], ['e_bullet', 'Put Boyd in charge without ever showing him the truth.'], ['e_over', 'Never learn why you woke, and keep talking anyway.'], ['e_back', 'Let go of a little too much.']];
const DAYS = { wake: 'Day 110', d2: 'Day 111', d3: 'Day 112', d4: 'Day 113', d5: 'Day 115' };
if (typeof module !== 'undefined') module.exports = { SCRIPT, AFTER, NAMES, ENDS, DAYS };
