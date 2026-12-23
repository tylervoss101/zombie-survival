/* Zombie Survival 2: the whole story.

   == name scene          a place in the story, and the picture behind it
   blank line             a new page
   > words                getting from one place to another
   ruth sad: words        someone speaks      @ruth sad  they appear without speaking      @-  nobody there
   {cond} line            only if true (a, !a, a>=2, & and "or")
   ! words                a consequence: something you did earlier has come back
   ~ a, b+1, c=0          remember something
   -> {cond} name         go straight on
   * words -> name | a, b+1 | cond        a choice; what it changes; when it's offered
   + words                (under a choice) what happens the moment you pick it */
const SCRIPT = String.raw`
== wake room
% Day 110 · Five days to the thaw
You wake up in a concrete room you've never seen. Your work headset is around your neck. Somebody has cut the cord.

A man in an orange hat is asleep in the chair next to you.
* Poke him -> w1 | idris+1
+ He wakes up so fast that he throws his book at the wall.
* Try the door first -> w1 | askbolt
+ It opens. There's a big steel bolt on it. On the *outside*. Behind you, the man in the hat wakes up with a yelp.
* Go back to sleep -> bed1 | lazy
+ You've had worse ideas.

== bed1 room
@idris calm
You wake up again. Same room. Same man. He's awake now, and he's leaning over you, looking worried.
idris calm: Hey. You really should get up.
* Get up -> w1 | idris+1
+ Your knees feel borrowed.
* "Five more minutes" -> e_bed | verylazy

== w1 room
idris smile: You're awake! Okay. Okay! I'm Idris. Do you know your name?
* "Casey Marrow. I'm a 911 dispatcher." -> w2 | idris+1
+ He lets out a breath, as if he'd been holding it for days.
* "Why? Don't you?" -> w2 | wary
+ idris shock: No, I do! It's on your badge. I just wanted to see if *you* did.
* Use your work voice: "Sir, are you somewhere safe?" -> w2 | voice+1
+ idris calm: Yes. Wait. Why did I answer that?
+ People always do. You've got one of those voices.

== w2 room
idris calm: You're at Kestrel Dam. There's thirty of us. It's day a hundred and ten.

A hundred and ten. You only remember three.
idris sad: What's the last thing you've got?
* "A little girl, whispering." -> w3 | recall, pip+1
+ Idris goes very still. "Don't say that to her yet," he says. He won't say who.
* "My sister, driving to the coast. She got out." -> w3 | asknell
+ idris sad: That's a good thing to hold on to.
+ It's a strange way to put it.
* "Stairs. I was on some stairs." -> w3 | stairs
+ He looks at your left arm, and then very quickly doesn't.

== w3 room
@arne smile
The door swings open. An old man in huge glasses backs in, pulling a trolley.
arne smile: Up already! Dr. Lindqvist. I'm a vet, in fact, but I am all there is. Hold still. Vitamins.

The stuff in the needle is brown. Idris is staring at the floor.
* Let him do it -> w4 | shot, slip+1
+ It's cold all the way up your arm. The room goes soft at the edges.
* "No, thanks." -> w4 | noshot
+ arne calm: A patient who says no! Mine usually bite.
+ Nobody laughs. Nobody even breathes for about four seconds.
* Drop a tissue, and pocket a needle while he looks -> w4 | needle, noshot
+ He's too polite to count them. You've now got a needle full of brown stuff in your sleeve.

== w4 room
arne calm: Food next. Slowly.

@idris smile
He trundles off. Idris holds the door open for you.
idris smile: Breakfast's down the hall. Fair warning. They're going to be nice to you.
* "Why is that a warning?" -> mess1 | idris+1
+ idris calm: You'll see.
* "Why does my door bolt from the outside?" -> mess1 | askbolt
+ idris sad: It sticks.
+ He's a terrible liar. He looks sick about it.

== mess1 mess
> You follow Idris along a dripping corridor, toward the smell of oatmeal.
@-
Thirty people are eating breakfast. They see you, and every one of them stops talking. Then they all smile at once.

Idris nudges you toward the benches. Where do you sit?
* By the cook in the Santa hat -> ma1 | mags+1
* By the huge man who isn't smiling -> bo1 | boyd+1, chased
* On the floor, by the girl hiding under the table -> pi1 | pip+1, sat

== ma1 mess
mags smile: I'm Mags. Sit. Eat. It's Christmas oatmeal.
* "Is it Christmas?" -> ma2 | xmas, mags+1
+ mags calm: Nobody's proved to me that it isn't.
* "It's delicious." (It isn't.) -> ma2 | voice+1
+ mags smile: Liar. Have seconds.
* Reach for the clean bowl at the empty place -> ma2 | desmond
+ Her hand lands on yours, fast.
+ mags sad: Not that one, honey. That's Desmond's. My boy. He's running late.

== ma2 mess
She watches you chew as if it matters a great deal that you can.
mags calm: You need anything, you come to my kitchen. Day or night. I mean it.
* "Could you feed more than thirty?" -> after1 | cook, mags+1
+ mags smile: I ran the diner on Route 9 for thirty-one years. I could feed the *county.*
* "Why's everyone being so nice to me?" -> after1 | wary
+ She wipes the table. It's already clean.
+ mags sad: Because we're glad, honey. We're just so glad.

== bo1 mess
You put your bowl down across from him. The whole room holds its breath.
boyd hard: Seat's taken.
* Sit down anyway -> bo2 | boyd+1
+ He looks at you for a while. He moves his elbow.
* "Did I do something to you?" -> bo2 | guilt
+ boyd hard: No. That's the hell of it. All you did was show up.
* "What's your problem?" -> bo2 | rude, boyd-1
+ His spoon bends. He looks at it, surprised, and puts it down.

== bo2 mess
His eyes are red. You've spent eleven years listening to people on the worst day of their lives. He isn't angry with you. He's *scared* of you.
boyd sad: My wife was called Dana. When they tell you, you remember I said her name.
* "What was she like?" -> after1 | song, boyd+1
+ boyd calm: She sang. All day. Always the wrong words.
+ He nearly smiles. Then he picks up his rifle and goes.
* "When they tell me *what?*" -> after1 | wary
+ But he's already picked up his rifle and gone.

== pi1 mess
You crawl under. There's a girl of about nine in a yellow coat, with toast.
pip calm: You don't remember me.
* "I'm sorry. I don't." -> pi2 | pip+1
+ pip sad: That's okay. Dr. Arne said you might not.
* "Of course I do!" -> pi2 | voice+1, lied
+ pip hard: What's my name, then?
+ You open your mouth. She sighs. She's used to grown-ups.
* "You were whispering. On the phone." -> pi2 | pip+2 | recall
+ Her whole face lights up. She puts her hand over it, as if it might get out.

== pi2 mess
pip calm: I'm Pip. I'm not allowed to say anything else.
* Hold out your hand. "Then write it." -> after1 | pip+1, wrote
+ She writes on your palm with one finger. 9. 1. 1.
* "Who told you not to?" -> after1 | wary
+ pip calm: Ruth. She's in charge. She's nice, but she's *cold.* Like, really cold. Feel her hand sometime.

== after1 mess
@idris calm
Breakfast's over. Idris is waiting for you by the door.
idris smile: Ruth wants to see you up top later. You've got a while. What do you want to do?
-> hub1

== hub1 corridor
@idris calm
{t>=1} You're back in the main corridor with Idris. There's still time before Ruth wants you.
{t=0} You step out into the main corridor together. It goes three ways.
* Go down. Somebody's whistling down there -> tun1 | t+1, vtun | !vtun
* Look around Arne's clinic -> cl1 | t+1, vcl | !vcl
* Ask Idris to show you the gate -> ga1 | t+1, vga | !vga
* Go straight up to Ruth -> cr1 | ruth+1

== tun1 gallery
> You take the stairs down until they run out. The walls are wet. Idris says he'll wait at the top.
@-
There's a steel door, with a food tray outside it. Behind it somebody's whistling, and stops.
corin calm: You're not Mags. Mags walks like a truck.
* "Who are you?" -> tun2 | corin+1
+ corin smile: Corin! Prisoner. Triangle player. Pleased to meet you.
* "Why are you locked up?" -> tun2 | whylocked
+ corin calm: I told Ruth something she didn't want to hear.
* Eat the apple off his tray -> tun2 | apple
+ corin sad: Was that my *apple?*

== tun2 gallery
corin calm: Ask her what's downstream. Watch her face when you do.

Footsteps are coming. You've got time for one more question.
* "What *is* downstream?" -> tun3 | knowtown, corin+1
+ corin sad: Two hundred and twelve people. And a band.
* "Triangle player?" -> tun3 | band, corin+1
+ corin smile: We've got a marching band in Harrow. Tuba and everything. It's how we keep our spirits up. It's awful.

== tun3 gallery
@idris shock
Idris comes clattering down the last few steps.
idris shock: You're not supposed to be down here! *I'm* not supposed to be down here. Come on.
* Go back up with him -> next1 | idris+1
+ He doesn't ask what you heard. He looks as if he'd quite like you to know.
* Mark the door with chalk so you can find it again -> next1 | corin+1
+ You draw a little triangle on it. Behind the door, someone laughs.

== cl1 clinic
> Idris unlocks the clinic for you. "I'll keep a lookout," he says. "I'm *very* bad at it."
@-
Shelves, a steel table, a poster of a cow. On the desk there's a folder with your name on it, tied shut with string.
* Untie it -> cl2 | peeked
+ There's one photo on top. It's the gate, at night, and a gray figure holding on to the wire. You can't make out the face.
* Look through the medicine -> cl2 | needle
+ The "vitamins" are behind the dog shampoo. The label says ENOUGH FOR ONE BEAR. You take a few.
* Weigh yourself on the cow scale -> cl2 | cow
+ You've lost forty pounds. The scale plays a little tune.

== cl2 clinic
@arne shock
arne shock: Ah. You are... exploring.
{noshot} arne calm: The patient who says no. Of course it is.
{peeked} He takes the folder out of your hands very gently.
{!peeked} He looks at the folder first, and only then at you.
* "What did you just give me? Really?" -> next1 | arneasked
+ arne sad: Something to keep you calm. Everyone would like you to be calm.
* "What's my heart rate, doctor?" -> next1 | pulse
+ He turns a page over so you can't see it.
+ arne calm: Better than it was.
* "Nice cow." -> next1 | arne+1
+ arne smile: That is Gudrun. She was an excellent patient. She never once lied to me.

== ga1 gate
> Idris signs you out of a side door. You cross a yard of dirty snow to a tall wire fence.
idris calm: Don't get close. Actually, don't... Just stay by me, okay?

There are people standing on the other side of the wire. Rows and rows of them, gray and frosted, not moving. Zombies. All of them facing you.
* Step closer -> ga2 | slip+1, close
+ None of them reach for you. The nearest one looks at your headset.
* "Why aren't they attacking?" -> ga2 | askwait
+ idris calm: Nobody knows. They just stand there. As if they're waiting for a bus.
* Wave -> ga2 | wave
+ Nothing. And then, way at the back, one gray hand goes up. Idris makes a noise like a kettle.

== ga2 gate
Idris isn't looking at the crowd. He's looking at one person. Front row. Curly hair.
* "Who's that?" -> next1 | idris+2, metcaleb
+ idris sad: That's Caleb. He's my brother. He plays the cello, really badly.
+ He says "plays." Not "played."
* Say nothing. Stand next to him -> next1 | idris+2
+ You stand there together until your feet go numb. It's the nicest thing anyone's done for him all winter.
* Climb the fence -> climb | reckless
+ You don't know why. Your hands are already on the wire.

== climb gate
idris shock: Casey! What are you doing? Get DOWN!

You're at the top. It feels easy. It feels like going home, and you couldn't say why.
* Climb back down -> next1 | slip+1
+ He grabs you by the coat and doesn't let go until you're indoors.
* Jump down on the other side -> e_fence | gone

== next1 corridor
-> {t<2} hub1
@idris calm
idris calm: That's time. Ruth doesn't do late. Come on, it's four flights.
-> cr1

== cr1 crest
> You climb until your legs shake, and come out into the wind on top of the dam.
ruth calm: I'm Ruth. I run this place. Hold the rail, please, and look down.

{vga} It's the crowd from the gate. But from up here you can see where it ends. It doesn't.
{!vga} The valley's full of people. Gray ones. Zombies, shoulder to shoulder, standing in the snow.
{wave} ! Because you waved at them, one of them's still waving. Ruth pretends not to see it.
ruth calm: Nine thousand. They all face us. They never move.
* "What do they want?" -> cr2 | spoke
+ You didn't say it loudly. But all nine thousand of them lift their heads.
* "What happens when it gets warm?" -> cr2 | smart, ruth+1
+ ruth calm: You're quick. In five days it thaws. Then they walk, and that fence is only a fence.
* Borrow her binoculars -> cr2 | blue
+ A bus driver. A man in a tie. And, eleven rows back, someone in a blue coat, like your sister's.
+ Lots of people have blue coats.

== cr2 crest
{spoke} ruth shock: They've never done that. Not once. What *are* you?
{!smart} ruth calm: In five days it thaws. Then they'll walk, and that fence is only a fence.
She steadies you with her left hand. She keeps the right one behind her back, in a thick glove.
* "What's wrong with your hand?" -> cr3 | glove, ruth+1
+ ruth hard: An old break.
+ Liars leave a tiny gap before the lie. You hear them for a living. She left one.
* "What's downstream of here?" -> cr3 | asked, ruth-1
+ ruth calm: Nothing. It was evacuated.
+ Liars leave a tiny gap before the lie. You hear them for a living. She left one.
* "How can I help?" -> cr3 | ruth+2
+ ruth sad: Just... be here. You've no idea how much that helps.

== cr3 crest
ruth calm: One rule. Don't come up here on your own.
* "Yes, ma'am." -> night1 | ruth+1
+ She nearly smiles. She points you at the stairs.
* "Or what?" -> night1 | wary
+ ruth calm: Or I'll worry.
+ It's a much better answer than you wanted it to be.

== night1 room
% Day 110 · Night
> Idris walks you back down to your room. He says goodnight.
@-
{!askbolt} The bolt slides across behind him.
{askbolt} ! Because you asked about the bolt, he stops with his hand on it. Then he slides it anyway. "Sorry," he says, through the door.
There are scratches on the inside of the door. Long ones, in fours. You hold up your hand. They fit it exactly.
* Knock. Maybe Idris is still out there -> n1i | idris+1
* Lie down and listen -> n1l | heard, pip+1
* Squeeze through the vent behind the bed -> n1v | vent

== n1i room
idris calm: Still here. I'm always here. I sleep better out here than in my bunk.

You sit down with your back against the door. So does he.
* "Tell me about your brother." -> n1i2 | idris+1, metcaleb
+ idris sad: I go up every night and tell him the news. From the top of the wall. Isn't that stupid?
* "Whose scratches are these?" -> n1i2 | scratch
+ Nothing, for a long time.
+ idris sad: Ask me tomorrow. Please. I promise.

== n1i2 room
It's late. You ought to sleep. There's one more thing you could say.
* "I'm glad it's you out there." -> d2 | idris+1
+ idris calm: ...Thanks. Goodnight, Casey.
* "Will you leave the bolt off?" -> d2 | unbolt
+ There's a long silence. Then, very quietly, the bolt slides back.

== n1l room
Water in the pipes. Boots overhead. And then, very faintly, out of the pipe above your bed, a child's voice.
pip calm: Night one hundred and ten. You're inside now, so I don't know if I still have to do this.
* Whisper back: "Who's there?" -> d2 | pip+1, whisper
+ A gasp. A clunk. And then, tiny and thrilled: "I'm still on the line!"
* Keep quiet and listen -> d2 | lurk
+ pip calm: ...Goodnight, then. I'm still on the line.

== n1v gallery
> You crawl along a steel vent on your elbows, and drop out into a wet tunnel.
@-
{vtun} You know this place. There's the steel door, and the whistling.
{!vtun} There's a steel door here. Behind it, somebody's whistling.
corin calm: Whoever you are, there's a lifeboat in the next room, and I'd give my left leg to be in it.
* Go and look at the lifeboat -> d2 | boat
+ It's orange. It's called *Susan.* You climb back to bed thinking about it.
* "Why are you in there?" -> d2 | corin+1, knowtown
+ corin sad: I've got two hundred and twelve friends downstream of this dam, and Ruth would like to forget it.
+ Boots, coming your way. You scramble back up the vent to bed.

== d2 room
% Day 111 · Four days to the thaw
{unbolt} ! Because you asked, Idris left the bolt off. Your door's open, and there's a cup of tea on the floor.
-> {chased & boyd>=1} t_boyd
-> {idris>=4} t_idris
-> t_arne

== t_boyd room
! Because you went and sat with Boyd, he's the one who comes for you.
@boyd calm
He's in the chair by your bed, with the rifle across his knees.
boyd calm: Everyone's too nice to tell you. I'm not nice.

He holds out a photograph, face down.
* Turn it over -> truth | boyd+1
+ It's the gate, at night. A dead thing's holding on to the wire. Gray skin. White eyes. It's wearing your headset.
* "Just say it." -> truth | boyd+1
+ boyd sad: That's you. Four days ago. Outside the gate, with the rest of them. I had you in my sights.

== t_idris room
! Because you've been good to Idris, he can't keep lying to you.
idris sad: I got you something. It's bad. It's a bad present.

He's holding a photograph against his chest.
* Take it -> truth | idris+1
+ It's the gate, at night. A dead thing's holding on to the wire. Gray skin. White eyes. It's wearing your headset.
* "Whatever it is, I'm glad it's you telling me." -> truth | idris+2
+ idris sad: All winter I called you "the operator." You were out there. Gray. With your headset on. You were *one* of them, Casey.

== t_arne clinic
> Nobody comes for you in the morning. The bolt's off. You wander down the hall, and the clinic door's open.
@-
{peeked} The folder's on the desk again. This time the string's already undone.
{!peeked} There's a folder on the desk with your name on it.
* Open it -> truth | nosy
+ Photographs of the gate at night. A dead thing's holding on to the wire. Gray skin. White eyes. It's wearing your headset.
* Wait for Arne, and ask him -> truth | arne+1
+ arne sad: I will not say vitamins again. Four days ago you were outside the gate. You were gray, and you had no pulse I could count in a minute. You were one of *them.*

== truth room
You were dead. You were a zombie for a hundred and four days. Then you walked up to the gate, and the color came back into your face, and you said:

*"911. What's the address of your emergency?"*
* Laugh -> tr2 | laugh, slip-1
+ It's horrible, and it's the funniest thing you've ever heard. You laugh until it turns into something else.
* "Did I hurt anybody?" -> tr2 | guilt
+ A tiny gap. "No. Nobody." You notice the gap.
* "I knew it. Nobody's *that* nice." -> tr2 | slip-1 | wary
+ Idris actually laughs. "I told them," he says. "I told them you'd notice."
* "If I came back, so could all of them." -> tr2 | sawit, idris+1
+ Nobody answers. It's plainly what they all think about at three in the morning.

== tr2 room
@idris sad
Idris has come in. He sits down on the end of the bed.
{scratch} idris sad: And those scratches are yours. I said I'd tell you.
idris sad: Nobody's ever come back. Not anywhere. That's why everyone's so nice. And it's why Boyd isn't. His wife got bitten, and he... she asked him to. And now there's you.

If you were in there the whole time, then so was Dana.
* "Then we find out how I came back." -> tr3 | hope, idris+1
+ idris smile: Yeah? Okay. *Yeah.*
* "I should talk to Boyd." -> tr3 | boyd+1
+ idris calm: He's up on the wall all day. Bring coffee.
* Hold your breath and check your own pulse -> tr3 | pulse
+ It's there. It's slow, like somebody walking home. But it's there.

== tr3 room
idris calm: I've got to do my rounds. You can go where you like now. No more bolt.
-> hub2

== hub2 corridor
{t2=0} You're on your own in the main corridor. You've got until supper. Time for two things.
{t2=1} Back in the main corridor. You've got time for one more thing before supper.
* Take Boyd a coffee, up on the wall -> bw1 | t2+1, vbw | !vbw
* Help Mags in the kitchen -> mk1 | t2+1, vmk | !vmk
* There's a wire running along the ceiling. Follow it -> ra1 | t2+1, vra | !vra
* Find Pip -> pp1 | t2+1, vpp | !vpp & pip>=1

== end2 corridor
-> {t2<2} hub2
@-
A pan's being banged with a spoon. That's supper.
-> council

== bw1 crest
> You carry two mugs up four flights, and spill most of one.
boyd calm: Huh. Coffee.

He's got a biscuit tin on his lap. It's full of driver's licenses.
* "What are those?" -> bw2 | tin
+ boyd sad: Everyone I had to put down. Sixty-one. Somebody ought to have the names.
* Sit down, and don't ask -> bw2 | boyd+2
+ It takes him about ten minutes. Then he hands you the tin. Sixty-one licenses. Everyone he's had to shoot.

== bw2 crest
You turn them over one at a time. One says DESMOND BELL.
{desmond} You think about a clean bowl at an empty place.
boyd sad: That's Mags's boy. She thinks he's running late. I eat her cooking every day.
* "You have to tell her." -> bw3 | tellmags, boyd+1
+ boyd sad: I know it.
* "She doesn't need to know." -> bw3 | hush, slip+1
+ boyd calm: That's what Ruth said.
+ He looks relieved. Then he looks ashamed of being relieved.
* "Were you wrong to shoot them?" -> bw3 | boyd-1, hardq
+ He doesn't answer. He looks at you as if you'd reached in and taken something out.

== bw3 crest
The wind gets up. He's humming something under his breath.
* Ask what the tune is -> end2 | song, boyd+1
+ boyd calm: One of Dana's. "You are my sunshine, my only *toaster.*"
+ You both laugh. Then he has to look at the lake for a bit. You take the mugs back down.
* Ask him to teach you to shoot -> end2 | gun
+ He looks at your hands for a while. They're nearly the right color.
+ boyd hard: No.
+ You take the mugs back down.

== mk1 mess
> You follow the clatter back to the mess hall. Mags throws you an apron without looking.
mags smile: Potatoes. Go.
* Peel potatoes -> mk2 | mags+1
+ You're terrible at it. She's delighted.
* "Mags, what's in the big store room?" -> mk2 | cook, mags+1
+ mags calm: Oatmeal. Nine tons of it. Somebody at the county ordered the wrong number in 1994.

== mk2 mess
She's laid Desmond's place again. Clean bowl. Folded napkin.
* Ask about him -> mk3 | desmond, mags+1
+ mags smile: He's twenty-four. He once drove two hundred miles to bring me a lamp. It was an *ugly* lamp.
* Tell her Boyd has his license -> mk3 | magsknows, knowdes, mags-1 | tin or vbw
+ The bowl breaks. She didn't throw it. She only stopped holding it.
* Fold the napkin again, better -> mk3 | mags+2
+ She watches you do it. She doesn't say anything, and she gives you a biscuit.

== mk3 mess
{magsknows} mags sad: He was on his way up. He wasn't late at all.
{!magsknows} mags calm: I fed everybody in this valley, you know. I look down there and I think, that's two eggs, no toast.
* "Could you write their names down?" -> end2 | names
+ mags hard: Honey, I could write down what they *tipped.*
+ She gets out her order pad and starts there and then.
* "What would you feed nine thousand people?" -> end2 | cook, mags+1
+ She thinks it's a joke. Then you see her start doing the sum.

== pp1 gallery
> You look under every table in the dam. In the end you follow some small wet footprints, down and down.
pip shock: You're not supposed to find me!

She's kneeling by the mouth of an old drainpipe. The wall's covered in chalk marks.
* "What are you doing down here?" -> pipe2 | pip+1
* Count the marks -> pipe2 | counted
+ In fives, very neat. A hundred and four.

== ra1 radio
> The wire goes up two ladders and along a ledge, and under a door with light behind it.
@-
It's a warm little room full of green lights. A tape's going around and around. This is what's making the hum. It's going out to every radio and loudspeaker in the county.
* Put on the headphones -> ra2 | tape
+ casey calm: This is County Emergency. Stay where you are. Help is coming. This is County Emergency...
+ It's *you.*
* Turn it up loud -> ra2 | tape, loud
+ *THIS IS COUNTY EMERGENCY. STAY WHERE YOU ARE. HELP IS COMING.*
+ It's your voice, shaking the walls. Down the valley, nine thousand heads snap up.

== ra2 radio
You recorded it on the second night. Nobody ever switched it off.

{askwait} ! Because you asked Idris why they don't attack, you see it straight away.
So that's why the zombies stand there. They're doing what you *told* them to.

They're waiting for help.
* Switch it off -> ra_off | off
* Leave it running -> ra3 | leave
+ It's a lie. But it's holding nine thousand people still.
* Pick up the microphone -> ra_live | live, slip+1

== ra_off radio
Click. The whole dam goes quiet. For about a minute it feels wonderful.

Then, far below, nine thousand people start to shuffle their feet.
* Switch it back on! -> ra3 | off=0, fidget
+ They settle. Mostly. You've got the feeling that they noticed.
* Leave it off -> ra3 | slip+1
+ They deserve better than a lie. You hope they'll be reasonable about it.

== ra_live radio
You stop the tape and press the button. Nine thousand faces are turned up toward you. What do you say?
* "This is Casey. I'm sorry it took so long." -> ra3 | sorry, pip+1
+ A sound comes back up the wall. You know that sound. It's what people do when someone finally picks up. They all start talking at once.
* "Everybody, one step to the left." -> ra3 | order, voice+1
+ Nine thousand zombies take one step to the left. Oh, no. Oh, that's *interesting.*
* "Knock, knock." -> ra3 | joke
+ There's a very long pause. And then, from the whole valley, in a groan like a glacier: *"Whooo's theeere?"*
* Try to order a pizza -> ra3 | pizza
+ You're not proud of it. You ask for one large, half mushroom. Static. Then, faint and far away: "...delivery or pickup?"

== ra3 radio
{off} You leave the machine dark.
{!off} You put the tape back on. *Stay where you are. Help is coming.*
* Tell the others what the tape is -> end2 | toldtape, idris+1
+ You find Idris first. He sits down on the floor. "They're being *polite,*" he says. "All winter. They've been being polite."
* Keep it to yourself -> end2 | keptape, slip+1
+ You climb back down the ladders. It's a heavy thing to carry on your own.

== council mess
> You follow everyone into the mess hall. Ruth doesn't sit down.
ruth calm: Four days. When it thaws, they'll walk, and the fence won't hold. But the lake's full. I can open all six floodgates and wash the valley clean in eleven minutes.

Nobody asks what "clean" means. They all turn and look at you.
ruth calm: Casey's the only one who's been down there. I think we'd like to hear from Casey.
* "Do it. We have to live." -> co2 | flooder, ruth+1, idris-2
+ People breathe out. Somebody says "thank you." Idris gets up and leaves.
* "Those are people. I was one." -> co2 | speaker, idris+1, boyd-1
+ boyd hard: Then what was my wife?
+ You could hear a pin drop. You could hear it regret it.
* "Who lives downstream?" -> co2 | asked, townhint
+ ruth calm: No one.
+ There's that tiny gap. Across the room, Mags looks at the floor.
* Use the voice: "Everybody stay calm and do as I say." -> co2 | voice+2, boss
+ Twenty-nine people sit down at the same time. Ruth looks at them. Then she looks at you.

== co2 mess
{off} ! Because you switched off the tape, there's a noise under the talk now. Nine thousand people, shuffling.
{xmas} ! Because you asked if it was Christmas, there's a paper hat at your place. You're wearing it. It isn't helping.
ruth calm: We'll vote on Thursday. If anyone has a better idea, they've got until then.
* "I'll find one." -> co3 | promised, idris+1
+ ruth sad: I hope so. I really do.
* Get up on a table. "I should be in charge." -> church1 | voice+1 | voice>=3
+ You use the voice. You use *all* of it.
* Help clear the plates -> co3 | mags+1
+ Mags bumps you with her hip. It's how she says thank you.

== church1 mess
! Because you keep using that voice on people, they've started to like it. Too much.
Nobody argues. Nobody even blinks. Thirty faces tip up toward you, all at the same angle. You've seen that somewhere before.
* Climb down. Say it was a joke -> co3 | slip+1, voice-2
+ It takes them nearly a minute to laugh.
* Keep going -> e_church | cult

== co3 mess
-> {!tape} co_wire
-> night2

== co_wire mess
@idris calm
The others go off to bed. Idris hangs back.
idris calm: You hear that hum? It's been driving me nuts all winter. It comes from up there somewhere.
He points at a wire running along the ceiling.
* "Let's follow it." -> co_ra | idris+1
* "You go. Tell me what it is." -> night2 | tape, idris-1
+ He's back in ten minutes, white as paper. It's a radio tape. *Stay where you are. Help is coming.* It's your voice, Casey. That's why they're all just standing there. They're waiting for the help.

== co_ra radio
> You go up two ladders and along a ledge, with Idris holding the back of your coat.
@idris shock
It's a tape machine, going around and around, and it's broadcasting to the whole county.
casey calm: This is County Emergency. Stay where you are. Help is coming.
* Switch it off -> co_ra2 | off, tape
+ Click. Silence. And then, far below, nine thousand people start to shuffle their feet.
* Leave it running -> co_ra2 | tape, leave
+ It's a lie. But it's holding nine thousand people still.
* Say something to them -> co_ra2 | tape, live, sorry
+ "This is Casey," you say. "I'm sorry it took so long." And nine thousand voices groan back, all at once, like people whose call has finally been picked up.

== co_ra2 radio
idris sad: They're not attacking us. They never were. They're waiting for *help.*
* "Then we'd better send some." -> night2 | idris+1, hope
+ He looks at you as if you'd handed him a coat.
* "I told them that. This is my fault." -> night2 | guilt, slip+1
+ He doesn't say it isn't. He puts his hat on your head, and walks you down.

== night2 corridor
% Day 111 · Night
~ atnight
@-
You can't sleep. You get up and walk.
{off} ! Because the tape's off, the scuffing in the walls is louder tonight. Boyd's doubled the guard.
{live} ! Because you talked to them, one of them has started answering. Somewhere in the crowd, a voice keeps saying, "Please hold."
Which way?
* Down, toward a small voice at the bottom of the stairs -> pipe | pip+1 | !line
* Up, to check on Boyd -> n2b | boyd+1
* Out, to the gate -> n2g | slip+1
* Along to the control room, where there's a light on -> n2r | ruth+1

== n2b crest
> You climb up to the wall. Boyd's a dark shape with a red nose.
boyd calm: Can't sleep either, huh.
{!vbw} He's got a tin on his lap, full of driver's licenses. Everyone he's had to shoot. Sixty-one of them.
* "What if I'm not the only one who can come back?" -> d3 | boyd+1, warnboyd
+ He's quiet for so long that you think he hasn't heard.
+ boyd sad: Then I'd want somebody to tell me straight. Not nice. Straight.
* Take over his watch, so he can sleep -> d3 | boyd+2
+ He's gone in ten seconds, sitting up. He mutters a song. The words are all wrong.
~ tin

== n2g gate
> You let yourself out of the side door, and cross the snow to the wire.
@caleb calm
{metcaleb} Caleb's still in the front row, with frost in his curls.
{!metcaleb} There's a young man in the front row with frost in his curls. He looks like Idris.
His head's on one side, as if he's listening for something.
* Tell him Idris misses him -> d3 | idris+1, metcaleb
+ His fingers move. Only a bit. As if there were strings under them.
* Stand with them for a while -> d3 | slip+1, stood
+ It's restful. Nobody wants anything. When you look up, the sky's gone pink, and it's been five hours.

== n2r control
> You follow the light to a long cold room with six red wheels in it. There's no heater. Ruth's asleep at the desk, sitting up.
@ruth sad
Her glove's come off. There's a bandage underneath. It's black.
* Wake her -> d3 | sawbite, glove
+ ruth hard: You saw nothing. Go to bed, Casey.
+ She says it kindly. She puts the glove back on, and it takes her three tries.
* Put a blanket over her and go -> d3 | sawbite, ruth+2
+ She doesn't wake up. But in the morning the blanket's folded outside your door, with a biscuit on it.

== pipe gallery
> You go down and down, until the stairs are wet. There's a flashlight at the bottom, and a yellow coat.
pip shock: Don't tell Ruth!
{sat} ! Because you sat on the floor with her that first day, she doesn't run.
{whisper} ! Because you whispered back that first night, she's saved you a cushion.
{lurk} ! Because you listened that first night, you know this voice. It came out of the pipe.
She's kneeling at the mouth of an old drainpipe. The wall's covered in chalk marks.
* "Who are you talking to?" -> pipe2 | pip+1
* Count the marks -> pipe2 | counted
+ In fives, very neat. A hundred and four.

== pipe2 gallery
{wrote} ! Because she wrote it on your hand that first day, you know what she's going to say. Nine. One. One.
pip sad: I called 911. I was under my bed. And you said, "I'm going to stay on the line." And then you came to get me. You weren't even supposed to.
{stairs} The stairs. You *knew* there were stairs.
pip sad: You got me out. And one of them got you, on the stairs.
* "And then what?" -> pipe3 | pip+1
* "I remember. Your door was blue." -> pipe3 | pip+1, slip-1
+ pip smile: It was! It *was* blue!

== pipe3 gallery
pip calm: I saw you from the top of the wall. This pipe comes out by the gate. So every night I said, "It's Pip. I'm still on the line." You told me not to hang up.

{!counted} A hundred and four nights.
{counted} ! Because you counted the marks, you know how many nights. A hundred and four.
pip calm: So I didn't.

That's the cure. It isn't medicine. Somebody who knew your name wouldn't stop saying it.
~ line
* "Thank you for holding." -> pipe4 | thanked, pip+2, slip-1
+ And then she's crying on your shirt, very quietly, the way you taught her to when they were in the hall.
* "We have to tell everyone!" -> pipe4 | told, idris+1
+ pip sad: They'll make me *stop.*
* "Let's keep this between us for now." -> pipe4 | secret, pip+1
+ pip smile: I kept it for a hundred and four days. I'm good at it.

== pipe4 gallery
Down at the other end of the pipe, something's breathing.
* Say hello to it -> pipe5 | hello
+ The breathing stops. Then something taps on the pipe, twice. Pip taps back twice. "That's Curtis," she says. "He drove the 14."
* Take Pip upstairs where it's warm -> pipe5 | pip+1
+ She holds your sleeve the whole way. Not your hand. Your sleeve, like a leash.

== pipe5 corridor
-> {d3v} hub3
-> {atnight} d3
-> end2

== d3 room
% Day 112 · Three days to the thaw
~ d3v
@idris calm
{off} ! Because the tape's off, the crowd reached the fence last night. Boyd fired nine times.
{told} ! Because you told about the pipe, Ruth's had a board nailed over it. Pip isn't speaking to anyone.
{secret} ! Because you kept Pip's secret, there's a drawing under your door. It's you, with a cape.
{flooder} ! Because you voted for the flood, Idris won't look at you.
{guilt & !off} ! Because you keep asking what you did, somebody's left your file outside your door. One page has been torn out.
{mags>=3 & !flooder & !told} ! Because you've been good to Mags, there's a face on your oatmeal, in raisins.
You wake up to the sound of dripping. Idris has brought you tea.
{!flooder} idris calm: It's getting warmer. What's the plan?
{flooder} idris hard: It's getting warmer. That'll make some people happy.
* "I'm working on it." -> hub3 | idris+1
+ He drinks your tea without noticing.
* "Are you all right?" -> hub3 | idris+2
+ idris sad: No. But nobody else asked.
* "Every man for himself." -> hub3 | idris-1, selfish
+ He takes the tea away with him.

== hub3 corridor
{t3=0} You go out into the main corridor. There's time for two things today.
{t3=1} Back in the main corridor. Time for one more thing.
-> {t3>=2} eve3
* Take Mags's tray down to "the pump" -> co_a | t3+1, vco | !vco
* Go down and talk to Pip -> pipe | t3+1 | !line & pip>=1
* Knock on Ruth's office door -> ro1 | t3+1, vro | !vro
* Keep Boyd company on the wall -> b31 | t3+1, vb3 | !vb3
* Look for whoever's making that awful noise -> ce1 | t3+1, vce | !vce

== ce1 mess
> You follow a sound like a cat in a dishwasher, all the way to the empty mess hall.
@idris shock
It's Idris. He's got a cello between his knees, and he's holding the bow like a saw.
idris shock: It's Caleb's. I thought I'd... It's stupid.
* "Keep going." -> hub3 | cello, idris+2
+ He plays the whole thing. It's dreadful. When he's finished, you can hear that the shuffling outside has stopped.
* Put your hands over your ears -> hub3 | cello
+ idris smile: That's what I used to do!
+ He's laughing. Outside, something else has gone quiet to listen.

== b31 crest
> You go up to the wall. The snow on the rail is turning to slush.
boyd calm: Fence is leaning.
{gun} ! Because you asked him to teach you to shoot, he moves the rifle to his other side.
{hardq} He still hasn't forgiven you for the question. But he's moved the tin over to make room.
* Help him prop up the fence -> hub3 | boyd+2, fence
+ It takes all morning. He hands you nails. You don't talk. It's one of the best mornings you've had.
* "Sing me one of Dana's." -> hub3 | song, boyd+1
+ boyd calm: "Row, row, row your goat."
+ You sing it back to him. Down in the valley, one gray foot starts to tap.
* "Give me the rifle." -> hub3 | boyd-2
+ boyd hard: You come any closer and I'll give you part of it.

== ro1 control
> Ruth's office is at the back of the control room, past six red wheels. It's freezing in there.
ruth calm: Casey. Come in. Don't mind the cold.

{asked} ! Because you asked what was downstream, she doesn't bother to pull the blind down.
From her window you can see all the way down the valley. Six miles off, a light's flashing. On, off. On, off.
* "What's that light?" -> ro2 | lampask
+ ruth sad: ...That's Harrow. There's a school there. Two hundred and twelve people.
* "You're flashing a light back, aren't you?" -> ro2 | lampguess, ruth+1
+ ruth shock: How did you... No. I only count them. It's a school. Two hundred and twelve people.

== ro2 control
{lampguess} You guessed, so she shows you. There's a signal lamp under the desk, with a blanket over it.
{lampask} She puts out a hand to pull the blind down. Then she doesn't.
So that's who's downstream. If she opens those gates, they drown too.
ruth sad: Thirty I can see. Two hundred I can't. I've done that sum every way there is.
~ townknown
* "Give me until Thursday, and I'll find another way." -> hub3 | ruthasked, ruth+2
+ ruth sad: Please do.
+ She means it. It's awful how much she means it.
* Grab a lamp and signal: GO UP HIGH -> hub3 | warned, ruth-1
+ The light stops. Then it blinks back, slowly: W H O.
+ You think about it. You send: 9 1 1.
* "I'm telling everyone." -> hub3 | exposedtown, mags+1, ruth-2
+ By lunchtime the whole dam knows. Nobody shouts at Ruth. They just stop sitting near her.

== co_a gallery
> You take the tray down to the lowest tunnel. The "pump" is a steel door with a man behind it.
{apple} ! Because you ate his apple, he makes you slide the tray under *first.*
{whylocked} ! Because you asked him why he was locked up, he's spent two days practicing the answer.
{vtun or corin>=1} corin smile: It's you! You came back!
{!vtun & corin=0} corin calm: Hello! I'm Corin. I'm the pump. I take two sugars.

corin sad: I'm from Harrow, downriver. There's two hundred and twelve of us. If Ruth opens those gates, we've got nine minutes. I came to warn her, and she locked me in.
~ townknown
* Unbolt the door -> co_b | corin+1
+ He steps out and hugs you. He smells of oatmeal.
* "What aren't you telling me?" -> co_c | corintruth, corin+1
* "Prove it." -> co_c | corin-1

== co_c gallery
The jolliness goes out of him.
corin sad: They threw me out. I opened the school gate when I shouldn't have. My little girl was on the other side of it. Eleven people died, and she didn't.
* Unbolt the door -> co_b | corin+2, corintruth
+ He can't say anything for a minute. He just holds on to the door.
* "I'd have opened it too." -> co_b | corin+2, corintruth
+ You slide back the bolt. He wipes his face with his whole sleeve.
* Leave him locked in -> hub3 | corinleft, slip+1
+ He doesn't shout. He says, "Tell Mags thanks for the tea." You hear it all the way up the stairs.

== co_b gallery
corin calm: I've got to warn them. There's a lifeboat back there. I could be home by dark.
~ freed
* "Go. Take the boat." -> co_d | warned
+ corin smile: Two hundred and twelve people, up a hill, in their pajamas. Leave it to me.
* "Go on foot. I want that boat." -> co_d | warned, boat
+ corin calm: In this? Fine. *Fine.* I'll jog.
* "Take me with you." -> co_h | leaving

== co_d gallery
{!corintruth} ! Because you never asked what he was hiding, he doesn't mention the radio battery under his coat. You find out later.
{!corintruth} ~ battery
{corintruth} ! Because you got the truth out of him, he takes a stolen radio battery out of his coat and gives it back.
corin smile: If you ever need anything from Harrow, you just ask.
* "Could I borrow a marching band?" -> hub3 | band
+ corin shock: I... Yes? Yes! Nobody's ever *asked* before!
* "Just get there safely." -> hub3 | corin+1
+ He salutes. He gets it wrong. And he's gone, up the ladder and out.

== co_h lake
> You climb out after him, onto the river ice. The dam's behind you, huge and gray. There's a yellow dot on top of it.
corin calm: Last chance. That kid's waving at you.
* Keep walking -> e_harrow | left
* Turn back -> hub3 | pip+2, warned
+ corin calm: Good. I'd have thought less of you. I'll warn them. Go on.
+ You climb all the way back up. Pip pretends she wasn't watching.

== eve3 corridor
% Day 112 · Night
-> {line} te1
@-
Somebody's left a note under your door. It just says GATE, in crayon.
* Go and see -> nl1 | pip+1
* Ignore it. You're tired -> nl2 | slip+1
+ You lie awake wondering what it was. It seemed like the kind of thing that mattered.

== nl2 room
@pip sad
In the end there's a knock. It's the girl in the yellow coat, with her arms folded.
pip hard: I gave you a *note.*
* Go with her -> nl1 | pip+1
* "Go to bed, kid." -> d4 | cold, pip-3
+ She looks at you for a while. "Okay," she says. She doesn't come back.

== nl1 gate
> You cross the yard in the dark. Pip's sitting by the fence, talking to a drainpipe.
pip sad: I'm not supposed to tell you. But there's only three days. You were the 911 person. You came and got me, and they bit you. So I talked to you through this pipe every night. A hundred and four nights. And you woke up.

So that's the cure. Someone who knows your name, and won't stop saying it.
~ line
* Hug her -> te1 | pip+2, thanked
+ She holds very still, like a cat that's decided to allow it.
* Run and get Idris -> te1 | idris+1
+ You don't even stop for your boots.

== te1 gate
> Idris is at the fence before you've finished explaining.
idris shock: His name? You just say his *name?*

@caleb calm
Caleb's in the front row, with frost in his curls and eyes like milk.
{off} ! Because the tape's off, he keeps wandering away. You'll have to be quick.
Who should talk to him?
* Idris. It has to be somebody who loves him -> te2 | proof, idris+1
* You. You're the professional -> te3 | tried, voice+1
* Get Boyd first. He should see this -> te2 | proof, boydsaw, boyd+1
+ Boyd stands well back, with the rifle. He doesn't say a word.

== te3 gate
"Caleb," you say, in the voice. "I'm going to stay on the line."

The whole front row leans toward you. But nothing happens in Caleb's eyes. He's heard that voice all winter. It was never talking to *him.*
* Step back, and push Idris forward -> te2 | proof, idris+1
+ idris hard: About time.
* Keep trying. LOUDER -> te2 | proof, slip+1
+ You shout for an hour. You start to sway in time with them. It's Idris who pulls you away from the wire, and takes over.

== te2 gate
idris sad: Hey. It's me. The news. Um. Mags made a pie out of crackers. And I've been using your cello case as a table.

He talks for four hours. His voice is almost gone when Caleb's lips move.
caleb sad: ...not the *case,* man...

@calebwoke shock
And the color comes up in his face like a sunrise.
{boydsaw} Behind you, Boyd puts his rifle down in the snow, as carefully as a baby.
* Open the gate for him -> te4 | idris+1
+ Idris is through it before you are. He's swearing at his brother, and kissing the top of his head.
* Check the time. Write it down. 3:10 a.m. -> te4 | notes, hope
+ It's habit. It's also the most important thing you've ever written on your hand.

== te4 gate
calebwoke sad: There was a voice. It said help was coming. I didn't want to be *rude.*

There are two of you now. It works.
* "Then we can wake them all up." -> d4 | hope, idris+1
+ idris calm: Nine thousand people. Who's going to know all their names?
* "Nobody tells Ruth yet." -> d4 | hidruth
+ Idris nods, slowly. You smuggle Caleb in under a tarpaulin. He complains the whole way.

== d4 clinic
% Day 113 · Two days to the thaw
> In the morning Arne sends for you. When you get to the clinic he's sitting on his own operating table.
{proof} arne sad: I have seen Caleb. I have listened to his heart. Now I must tell you something, and you will not like me after.
{!proof} arne sad: I cannot sleep, so I must tell you something. You will not like me after.
{nosy} ! Because you read his folder without asking, you know there was a page missing. He takes it out of his pocket now.
{arneasked & !nosy} ! Because you asked him once what was really in that needle, he can't look at the tray.
{cow} ! Because you left the cow scale switched on, it plays its little tune whenever he sighs.
* "Go on." -> d42 | arne+1, goon
* "Is it about the vitamins?" -> d42 | arne+1
+ arne sad: It was a sedative. We were afraid of you. That is the *small* thing.
* "Whatever it is, I forgive you." -> d42 | arne+2, slip-1
+ arne shock: Do not. Not yet. Wait.

== d42 clinic
arne sad: They have heartbeats. All of them. Very slow, like a bear in winter. They were never dead. I have known since day forty. I told Ruth. She said, "If you tell the others, they'll hesitate."

Day forty. And Boyd went on shooting for seventy-three days.
{arne>=2} ! Because you've been kind to him, Arne writes it all down, and signs it. He gives you the paper.
{arne>=2} ~ signed
{goon} You told him to go on. You nearly wish you hadn't.
{pulse} You'd wondered about your own pulse. Now you know why he hid the page.
* Go and tell Boyd -> tb0 | boydknows
* Go and tell Mags -> tm0 | magstold
* "Nobody else can know this." -> buried1 | buried, slip+1
+ arne sad: That is what I said, too.
* "Bears, huh? How much of that stuff would it take to put *everyone* to sleep?" -> buried1 | needle, bear
+ arne calm: That is a very strange question. ...Forty liters.

== buried1 clinic
You shut the door behind you. Boyd's coming along the corridor. He nods to you.
* Nod back -> ru0 | hush
+ You feel it go down, like a stone.
* "Wait. Boyd. There's something you should know." -> tb0 | boydknows, buried=0

== tb0 crest
> You find Boyd up on the wall, scraping ice off the rail. You tell him all of it.
-> {boydsaw or boyd>=4 or signed} tb1
-> tb2

== tb1 crest
{boydsaw or boyd>=4} ! Because Boyd trusts you, he hears you out.
{!boydsaw & boyd<4} ! Because Arne signed it, Boyd can't call you a liar. He reads the paper three times.
boyd sad: Day forty. Dana was day nine. Nobody knew yet, for Dana.

But Desmond was day fifty-two. He picks up his tin.
boyd sad: I've got to go see Mags.
* Go with him -> tb3 | boydally, mags+1, names
+ You stand outside the kitchen door. You don't hear shouting. When he comes out, she's holding his arm.
* Let him do it alone -> tb3 | boydally, names
+ He's in there an hour. When he comes out, he's wearing an apron.

== tb3 mess
> You all end up in the kitchen. Desmond's photo is on the table, where the bowl used to be.
boyd calm: I'm not shooting anybody else. You find me another way, and I'll carry it on my back.

Mags is already writing. Names, and what they ordered. She's on her fourth pad.
* Sit down and help her -> ru0 | mags+1
+ "Number nine," she says. "Bill Teague. Two eggs, no toast."
* "Boyd, do you know any?" -> ru0 | boyd+1
+ He opens the tin. "I know sixty-one," he says.

== tb2 crest
! Because Boyd's got no reason to trust you, and you've got nothing in writing, it sounds like an accusation.
boyd hard: You're saying they were *alive.*

He walks past you. He's picked up the fire ax. He's heading for the radio room.
* Get in his way -> tb4 | brave
* Let him go -> ru0 | radiodead, broke
+ You hear it from here. Glass, and more glass, and him shouting at a tape recorder. *Help is coming! Help is coming!* Then nothing at all.

== tb4 corridor
> You run down after him, and get to the ladder first.
boyd hard: Move.
* "Tell me about Dana." -> ru0 | boyd+2, boydally, song
+ The ax is up over his head. It stays there.
+ boyd sad: ...She put raisins in *everything.*
+ He sits down on the bottom rung. You take the ax away from him. He lets you.
* Try to grab the ax -> ru0 | radiodead, broke, slip+1
+ He puts you gently to one side, like a chair. Then he goes in and hits the radio until it stops being one.
* Use the voice: "Put the ax down." -> ru0 | voice+1, resent
+ His arms put it down. His face doesn't agree with them at all. "Don't you ever do that to me again," he says.

== tm0 mess
> You find Mags up to her elbows in the sink. You tell her all of it.
{tin or knowdes} You tell her about Boyd's tin, too, and whose name is in it.
{!tin & !knowdes} She works the rest out by herself. Boyd hasn't been able to look at her in sixty days. She'd thought he didn't like the oatmeal.
{tellmags} ! Because you told Boyd she ought to know, he's already standing in the doorway with his hat in his hands.
mags sad: So Desmond wasn't late.
* Hold her hand -> tm1 | mags+2
+ It's wet, and it's got a peeler in it. You hold on anyway.
* "I'm sorry. I should have told you sooner." -> tm1 | mags+1
+ mags calm: Yes. You should.

== tm1 mess
She washes his bowl, and dries it, and puts it away. Then she gets out her order pad.
mags hard: I fed this county for thirty-one years. Take me up on that wall, and I'll tell you who every damn one of them is.
~ names
* Take her up there -> ru0 | mags+1
+ She's at it until dark. Four hundred and six names. And what they ordered.
* "How about breakfast for all of them?" -> ru0 | cook, mags+2
+ She stops. She looks at the ceiling, toward nine tons of oatmeal.
+ mags smile: Now *there's* a thought.

== ru0 control
% Day 113 · Night
> There's a message from Ruth: *Control room. Come alone.* You go up. You can see your breath in there.
@ruth sad
She's sitting on a camp bed with her glove off.
{sawbite} ! Because you'd already seen the bandage, she doesn't bother hiding it.
{glove & !sawbite} ! Because you asked about her hand on the first day, she wanted you to be the one to know.
{exposedtown} ! Because you told everyone about Harrow, nobody's brought her any supper.
It's a bite. It's six days old, and black at the edges.
* "Who did that to you?" -> ru1 | askbite
+ ruth sad: Someone very frightened. It wasn't their fault.
* Do the sum. Six days -> ru1 | sum
+ That's the night you came in through the gate.

== ru1 control
{askbite} She doesn't say any more. She only looks at your mouth.
{sum} She watches you get to the end of the sum.
It was *you.* Those are your teeth. She caught you when you fell, and you bit her.
{hidruth} ! Because you never told her about Caleb, you have to tell her now. She laughs until she needs to hold on to something.
ruth calm: I'll turn around Thursday. The cold's slowing it down. So you see why I want it finished while I still know which wheel is which.
~ knowbite
* "When you turn, I'll call you back. I promise." -> ru_p | promise, ruth+2 | line
* "I won't tell anyone." -> ru_k | kept
* "You can't be in charge like this." -> ru_t | ruthlocked
* "Give me the key to the gates." -> ru_g | key, ruth-1

== ru_p control
{ruthasked} ! Because you promised her another way, and found one, she believes you.
ruth sad: That's a kind thing to say.
* "It's not kind. It's procedure. Who'd miss you?" -> nell0 | key, slip-1
+ ruth calm: There was a man called Kenji. And a dog.
+ You write it on your arm. She puts the gate key in your hand and closes your fingers around it.
* Hug her -> nell0 | key, ruth+1
+ She's as cold as a railing. She lets you. When you let go, the gate key's in your pocket.

== ru_k control
ruth calm: Thank you.
{ruth>=4} ! Because you've been good to her, she hangs the gate key on the hook by the door, where you can reach it. "In case," she says.
{ruth>=4} ~ key

She tries to put her glove back on. It takes her three goes.
* Help her with it -> nell0 | gloved
+ Neither of you says anything. You leave her there, alone, with six wheels.
* Look away -> nell0 | slip+1
+ You leave her there, alone, with six wheels. You're on the stairs before it sounds like that.

== ru_t mess
> You go down and tell the others. It only takes one sentence. Everybody moves back.
ruth calm: That's quite right.

@boyd hard
{!boydally} Boyd locks her in a store room, and takes the gate key. So now it's up to him.
{boydally} Boyd walks her to a store room. He puts a chair in for her. Then he brings a second chair, and sits on it.
* "I'm sorry, Ruth." -> nell0 | ruthsorry
+ She gives you a little wave. With the wrong hand.
* "It's for the best." -> nell0 | voice+1
+ You say it in the voice. Everybody nods. You feel slightly sick.

== ru_g control
ruth hard: And what will you do with it?
* "Whatever I have to." -> nell0 | ruthless
+ She looks at you for a long time. She gives it to you. "That's what I used to say," she says.
* "Throw it in the lake." -> nell0 | nokey
+ ruth smile: Hm. Do you know, I'd quite like to see that.
+ You go out on the crest together, and throw it. It makes a very small hole in the ice.

== nell0 dispatch
> You go to bed. The second you shut your eyes, you're back at work.
@-
Every light on the board's lit up. Your sister Nell's on line two, crying. She's lost. And line one's ringing. It's a little girl, whispering.

You remember this. You put Nell on hold. *One second,* you said. You picked up line one. You never went back.
* Pick up line one again -> nell1 | pip+1
+ You'd do it again. That's the awful part. You'd do it every time.
* This time, pick up line two -> nell2 | nellpick

== nell2 dispatch
@nell sad
"Casey? Oh, thank God. Which road do I take?"

You could tell her. You know which road. On line one, somebody small is still whispering.
* Tell her the way -> e_other | other
* Go back to line one -> nell1 | pip+1, slip-1
+ "One second, Nell," you say. It's never been one second.

== nell1 room
You wake up. She never got to the coast. You made that up.
{asknell} ! Because you told Idris about the coast on the first day, he went and looked for her. He'd found her, too. He couldn't tell you.
{blue} You know where that blue coat is. Eleven rows back.
{live} *Please hold.* That voice in the crowd. That was her, answering you.
She's out there. She's been on hold for a hundred and ten days.
* Go down to her, right now -> ne1 | wentnell
* Write her name at the top of a list -> d5 | nelllist
+ NELL MARROW. Under it, you write what you'd say. You cross most of it out.
* Let her go. You can't save everyone -> d5 | letgo, slip+1
+ It's good advice. You used to give it to the new people. You lie there with it until morning.

== ne1 crowd
{proof} > Idris opens the gate for you, and doesn't ask. You walk in among them.
{!proof} > You crawl out through the drain, stand up, and walk in among them.
@nell calm
They let you through. And there she is, with frost in her hair, and her phone frozen to her hand, still held up to her ear.
* "Nell, it's me. I'm so sorry I kept you waiting." -> d5 | nellsaid, slip-1
+ You tell her everything. You don't make it sound better than it was. When the ice starts to crack, you have to go. But she's lowered the phone.
* Take her hand, and lead her up to the gate -> d5 | nellnear
+ She comes along quite easily. You stand her under the loudspeaker, and button up her coat.
* Stay here with her -> d5 | slip+2, stayed
+ You stand next to her, and look where she's looking. It's so quiet. It's Boyd who comes and carries you back in.

== d5 room
% Day 115 · The thaw
-> {slip>=5} sl1
-> thaw0

== sl1 room
! Because you kept letting go of things, there's not much holding you here.
@caseydead calm
You wake up, and nothing has a name. Your hands are gray. That seems fine.

Far away, a voice says to stay where you are.
* Stay where you are -> sl2 | obey
* There was something... yellow -> sl2 | yellow

== sl2 room
-> {pip>=3 & line} sl3
-> {yellow & pip>=1} sl3
-> e_back

== sl3 room
! Because she's never once hung up on you, Pip's sitting outside your door.
{obey} You were told to stay where you are. It's very hard to turn your head.
pip hard: Casey! It's Pip! You're doing it *again!* My name is Philippa Anne Doyle, I'm nine, and this is an EMERGENCY!
* "...911. What's the address?" -> thaw0 | slip=0, pip+1, saved
+ It hurts, like blood coming back into a foot. She gives you the address. She gives you the zip code.
* Bite her -> e_back | bit

== thaw0 control
> The ice breaks with a noise like the sky slamming. Everyone runs for the control room. So do you.
@-
Nine thousand zombies are walking up the road.
~ fates
{off & !fence} ! Because you switched off the tape, half of them are already at the gate.
{fence} ! Because you helped Boyd prop up the fence, it's holding. For now.
{radiodead} ! Because Boyd got to the radio, it's just a box of glass.
{battery} ! Because Corin took the battery, the radio's only got an hour left in it.
{names} ! Because Mags knows the truth, there are four hundred and six names on the table.
{speaker & !names} ! Because you stood up for them, half the dam's in the corridor, with names written on their hands.

{ruthlocked & !boydally} Boyd's at the wheels, with the key in his fist.
{ruthlocked & boydally} Boyd's by the door. He nods at you. *Your call.*
{!ruthlocked & key} Ruth's in the corner, in a blanket. She nods at you.
{!ruthlocked & !key} Ruth's standing at the wheels. She isn't standing quite straight.
-> thaw

== thaw control
@-
What do you do?
* Talk to them -> f_talk | ftalk
* Stop them -> f_stop | fstop
* Get out of here -> f_go | fgo
* Something ridiculous -> f_mad | fmad

== f_talk control
How?
* Call them by name, over the radio -> call | goname | line & !radiodead
* Get everyone down to the drainpipe -> e_pipe | gopipe | line
* Tell them help is coming -> blind | goblind | !radiodead
* Shout at them from the top of the wall -> blind2 | goshout | radiodead
* Go out there, and lead them away -> walk | gowalk
* Give them orders. They listened last time -> e_general | goorder | order & !radiodead
* Finish the joke -> e_show | gojoke | joke & !radiodead

== f_stop control
How?
* Open the floodgates -> flood | goflood, bykey | !nokey
* You threw away the key. Kick the wheels -> flood | goflood, kicked | nokey
* Turn off everything, and stay very, very quiet -> e_quiet | goquiet
* Ask Boyd what he'd do -> askboyd | goboyd

== f_go control
Where to?
* Across the ice, to the coast, with anyone who'll come -> e_coast | gocoast
* Into Mags's walk-in freezer -> e_cold | gocold
* Down to Nell. Only Nell -> e_hold | gonell | wentnell
* Down the front of the dam, in the lifeboat -> e_splash | gosplash | boat

== f_mad control
@idris shock
idris shock: I don't like that look. What's that look?
* Challenge all nine thousand to a staring contest -> e_stare | gostare
* Ask them, politely, to form a line -> e_queue | goqueue
* Serve breakfast -> e_oats | gooats | cook or mags>=5
* Send for the marching band -> e_tuba | gotuba | band & warned
* Put everyone to sleep. *Everyone* -> e_nap | gonap | needle
* Get everybody to sing -> e_choir | gosing | song & cello
* "What if we all got bitten?" -> e_bite | gobite | knowbite & proof
* See if that pizza's here yet -> e_pizza | gopizza | pizza

== blind radio
> You run up the ladders.
@-
"Stay where you are," you say, in the voice. "Help is coming."

It works. They stop. Nine thousand faces tip up. And you've got nothing else to say. The lake starts running over the top of the wall.
* Keep talking -> e_over | keep
* Tell them the truth: nobody's coming -> e_quiet | honest

== blind2 crest
> You run up four flights, and out onto the wall.
@-
"Stay where you are!" you shout. "Help is coming!"

The front rows stop. The wind eats the rest of it. The back rows keep walking, and the front rows start to lean.
* Keep shouting -> e_over | keep
* Tell them the truth: nobody's coming -> e_quiet | honest

== askboyd control
@boyd calm
-> {boydally or boydsaw} ab_good
boyd hard: I'd shoot. Until I ran out. Then I'd open the gates.
{resent} ! Because you used the voice on him, he won't meet your eye. "Unless you want to *make* me do something else," he says.
* "Then open them." -> flood | goflood
* Stand in front of him -> bullet | brave

== ab_good control
! Because he saw the truth, and saw it from you, he's put down the rifle for good.
boyd calm: I'd hold the door. You call them. I'll hold the door for as long as it takes.
* "Then hold it." -> call | goname, held | line & !radiodead
* "It's not enough, Boyd." -> flood | goflood
* "Let's get everyone in the freezer instead." -> e_cold | gocold

== call radio
> You run up the ladders to the radio room, and put on your headset. Somebody's mended the cord with yellow tape.
-> {ruthlocked & !boydally & !boydsaw} bullet
-> {!ruthlocked & !key} wheel
-> call2

== bullet control
@boyd hard
! Because Boyd never saw what you saw, he steps between you and the microphone.
boyd hard: If you're right, then I killed sixty-one *people.* So you can't be right. You're just one of them that learned to talk.
* Take another step -> e_bullet | step
* "What was she like? Dana?" -> bu2 | song
* Give up. Back away -> flood | goflood

== bu2 control
It's a long time before he answers. He tells you that she sang all the wrong words. The rifle's pointing at the floor. You don't think he knows.
boyd sad: Go on, then. Before I start thinking.
* Go. Quickly -> bu3 | goname, quick
* Put your hand on his shoulder first -> bu3 | goname, boydally
+ He shakes, once, all over, like a horse.

== bu3 control
-> {line & !radiodead} callback
-> {line} e_pipe
-> walk

== wheel control
@ruthdead calm
! Because Ruth was left alone with the wheels, she's turned. Now she's turning number one. White water's starting to come down the wall.
She doesn't know what it is. It's just the last thing she was sure of.
{gloved} ! Because you helped her with that glove, she's still got it on.
* "Ruth Okada. It's Casey. I'm on the line." -> wh2 | ruthback
+ You tell her that she caught you. You tell her that gate six sticks, and nobody else can talk to it. The wheel slows down.
+ ruthdead sad: ...have to... lift it... a little...
* Pull her off it -> wh2 | ruthlost
+ She lets go so suddenly that she goes over the rail. No sound at all. You turn the wheel back yourself.
* Let her work -> e_acting | acting
* Let it open -> flood | goflood

== wh2 control
You've got four minutes.
* Back to the microphone -> callback | goname
* Go and stand on the wall, and get your breath -> walkq | gobreath

== walkq crest
> You step out into the wind. They're so close now that you can see their faces.
* Go back in, and call them -> callback | goname
* Climb down, and lead them away -> walk | gowalk

== callback radio
> You go back up to the radio room, sit down, and pull the microphone close.
{quick} Behind you, you hear the rifle being picked up again. You'd better be good.
-> call2

== call2 radio
{hello} ! Because you said hello to Curtis down the pipe, he's at the very front, with his head up.
{notes} ! Because you wrote down the time, you know how long it takes to bring one person back. Four hours. You've got one.
You press the button. What do you say first?
* "This is Casey. I'm sorry. I'm going to read out some names." -> call3 | sayname
* "Nell. It's Casey. I'm picking up now." -> call3 | nellfirst
* Give Pip the microphone -> call3 | pipfirst, pip+1
+ pip calm: It's Pip. I'm on the line. Everybody shush.

== call3 radio
{sayname} It goes very quiet out there. Nine thousand people, listening for their own name.
-> {names & !battery} e_answered
-> e_some

== flood control
@-
{kicked} You kick wheel number one. It turns out that they never needed a key. They only needed kicking.
{bykey} The key turns as if it had been waiting.
All six wheels. Everybody's looking at you.
{ruthless} ! Because you told Ruth you'd do whatever you had to, nobody's going to stop you.
{warned} Six miles down, the school's empty. You saw to that.
{!warned & townknown} Six miles down, there's a school with a light in the window.
{proof} You know that they could all wake up. You know that better than anyone alive.
* Turn them -> flood2 | didflood
* You can't. Go out to them instead -> walk | gowalk
* Leave it. Get everyone to the ice road -> e_coast | gocoast

== flood2 control
-> {warned} e_low
-> e_flood

== walk gate
> You put on your headset and walk out through the gate. The cord goes nowhere. It was never the headset.
pip shock: No! You only just got here!
* Give her the headset. "Keep the line open." -> e_walk | pipset
* Don't look back, or you won't go -> e_walk | noback

== e_bed room
# Five more minutes
You sleep through breakfast. You sleep through a vote, a thaw, and a flood. Somebody puts a hat on you. Somebody takes it off again.

@idris calm
You wake up on day a hundred and sixty-two. It's spring. Idris has a beard.
idris calm: Oh, *now* you're up.
It all got sorted out in the end. Nobody will tell you how. They say that you had to be there.

== e_fence crowd
# Short trip
@-
You land in the snow. Nobody grabs you. The one next to you shuffles over to make room.

Behind the wire, a man in an orange hat is screaming your name. It's a nice name. You wonder whose it is.
You were awake for one whole day. For a zombie, that's the record.

== e_harrow lake
# Second triangle
You live in a school now. You sleep in the geography room, under a map of somewhere warm. There's a marching band.

@corin smile
You're second triangle. Corin's first. There's a lot of tension about it.

@-
Some nights, when the wind's right, a very small voice comes down the river from the dam. It says that it's still on the line.
You practice your triangle until it stops.

== e_church mess
# The Church of the Operator
They do whatever you say. They do it *beautifully.* By Thursday they've sewn robes. By Friday there's a hymn. It's just the word "hold," for eleven minutes.

@boyd smile
Boyd carries you everywhere on a chair. He's never been happier. None of them has blinked in days.

@pip hard
Only Pip won't kneel. "You sound like the tape," she says.
You have her sent to bed. It's for the best. Everybody agrees that it's for the best.

== e_other dispatch
# The other line
@nell smile
"Take the coast road," you tell her. "Don't stop for anyone." She makes it. She calls you from the beach. You can hear the sea.

@-
You never wake up from that one. There's no dam. There's no gate. There's only a chair, and a board full of lights, and your sister laughing.
Line one rings for a while. It's somebody very small.

Then it stops.

== e_back crowd
# Number nine thousand and one
@caseydead calm
{bit} She tasted of toast. She says "OW!" and slams the door, and that's the last word anyone says to you.
You're standing in the sun. There are people on both sides of you. It's nice.
There was something you had to do. It'll come to you.

@-
Very high up, there's a speck of yellow, shouting. It's the same word, over and over. It sounds important.
You lift your head to listen.

== e_answered dawn
# Answered
@casey sad
"Bill Teague. Two eggs, no toast. Sandra Oyelaran, your sister says you owe her a tent. Curtis, who drives the 14."

@-
{held} Boyd holds the door for nine hours. Nobody gets hurt. He won't let anybody get hurt.
By noon there's a man in a tie sitting in the slush. "Oh, my God," he says. "What *time* is it?"
{warned} At dusk, two hundred people walk up from Harrow. They've got names, too. They've brought a tuba.

{nellsaid or nelllist or nellnear or nellfirst} nellwoke sad: One *second,* you said.
{!nellsaid & !nelllist & !nellnear & !nellfirst} You look for a blue coat in every face. You'll keep looking. There are eight thousand to go.
You wake up eleven hundred and six people on the first day. Then you sleep, and Pip takes the microphone.

== e_some dawn
# Some of them
You read out every name you've got.
{battery} The battery lasts an hour. You read as fast as you can without being rude.
{!names} You run out in twenty minutes. After that you just describe them. "You, in the tie. Somebody's looking for you. I promise."

@boyd sad
The gate goes at ten. Boyd holds the stairs with a door and his shoulder. He doesn't fire once.

@-
By nightfall two hundred and nineteen people are sitting on top of the dam in blankets. The rest have gone by, into the trees.
You've got a pencil and a map. In the morning, you'll go after them.

== e_pipe gallery
# One at a time
It's nine inches wide. You can only talk to one person at once.

@pip smile
Pip organizes it. She's the only one with experience. Everybody gets a piece of chalk.

@-
On the first night you wake up one person. On the second, three. It's the slowest rescue in the history of the world.
By summer, there are more chalk marks than wall.

== e_hold crowd
# Line two
You leave them all staring at you, and you go down to the crowd. You push through nine thousand people, saying sorry, sorry, excuse me.
{nellnear} ! Because you stood her under the loudspeaker, you find her right away.
{nellsaid} ! Because you told her the truth, she's the only one in the valley who's standing still.

@nell calm
"Nell. It's Casey. I'm picking up now."
nellwoke sad: ...I've been on here for *ages.*

@-
You hold on to her while everything else goes by. You know what it's costing. You did this sum once before, and that time you picked the stranger.

== e_walk gate
# The walk
"Okay, everyone," you say. "I know it's been a long wait. If you'd like to follow me."
And they do. All nine thousand, up into the high snow. You tell them the plots of films, so that you won't stop talking.

{pipset} pip calm: It's Pip. It's day one. I'm on the line.
{pipset} You can hear her for eleven miles. After that you go on hearing her anyway.
{noback} Someone's shouting your name from the wall. You remember to be glad that it's yours.

@-
{line} In spring a trapper finds forty people around a fire, arguing about a film. They say there's a voice farther up. They say it's got to nearly everyone by now.
{!line} In spring a trapper hears someone, up in the snow, talking and talking. He never finds out who to.

== e_quiet crest
# Please hang up
@-
You switch off everything. The tape, the lights, the lot.
And they stop. Nobody's telling them to wait anymore. One by one, nine thousand zombies turn around and go home.

For years afterward, people find them sitting in kitchens. Standing at bus stops. Lying down on their own side of the bed. They're no trouble to anyone.
{line} You and Pip know that they could be woken up. You start with the bus stops.

== e_low flood
# Low water
@-
It takes eleven minutes. You make yourself watch.
! Because you sent word to Harrow, there are two hundred and twelve people up on the ridge in their pajamas, with a tuba.

They come and thank you, over and over. Corin's little girl asks what used to be down there in the valley.
{line} You know what was down there. You know all it would have taken.
{!line} You say you're not sure. Pip gets up and leaves the room.

== e_flood flood
# Eleven minutes
@-
They don't run. When they hear the water, they turn around and look up at the wall, one last time, in case anyone's going to say anything.
You don't say a word.

{townknown} That night you look six miles down the valley, to where there used to be a light.
{!townknown} A shoe washes up in the spring. Then a tuba. There was a town down there. Nobody had told you. Nobody had said that you'd need to ask.
You're alive. All thirty of you are alive. Nobody lays the table.

== e_coast lake
# The coast
@-
The ice groans like a whale, all the way across, and it holds. At noon, behind you, you hear the wall go.
{warned} Harrow's empty. You saw to that. You hold on to it with both hands.

@pip calm
You get to the coast in May. Pip finds a phone box that hasn't worked in years. Every evening she goes in, shuts the door, and picks up the phone.
After a while, you start going with her.

== e_bullet control
# One of them that learned to talk
You take another step. It's very loud. Then it isn't.
boyd shock: No. No, no. Casey. Stay with me. What do I *do?* Somebody tell me what I do!

@-
You know this one. You could do it in your sleep. *Stay calm. Put pressure on it. What's the address of your emergency?*
He's holding your hand. He's saying your name, over and over again. He's worked out how it's done.

== e_over flood
# Help is coming
You keep talking. You're so good at it that everyone in the dam stops to listen, too, with the water going over their boots.

@mags smile
Mags sits down on the wall. She's so tired, and it's such a nice voice.

@-
The dam goes at ten past twelve.
*Stay where you are,* says every radio in the county. *Help is coming.*
~ fates=0

== e_general crest
# General Marrow
! Because you once told them to step to the left, you know that they'll do it.
"Left," you say. "*Left.* Left, right, left." And nine thousand zombies march.

@-
They build a wall. They build a better one. They dig potatoes. They'll do anything, so long as you never stop telling them to.
By autumn you've got a town, a palace, and a hat with a feather. The neighboring towns send presents. They're *very* nice presents.

@pip hard
pip hard: You could just wake them *up,* you know.
"Next week," you say. You've got such a lot on.

== e_show radio
# Number one with the dead
! Because you once told nine thousand zombies a knock-knock joke, they've been waiting all week to hear the end of it.
"Lettuce," you say.
*"Lettuce whooo?"* groans the valley.
"Lettuce in, it's cold out here."

@-
There's a terrible silence. Then a sound like gravel being poured down a well. They're *laughing.* A man in a tie laughs so hard that he turns pink, and says, "Oh, that's *awful,*" and falls over, alive.

You do two shows a night. It turns out that a bad enough joke can wake the dead.

== e_splash flood
# Whee
! Because you found the lifeboat, there's a really stupid way out of this.
All thirty of you get into *Susan.* Boyd gives her a push. The lake goes over the top of the dam, and so do you.

@boyd shock
boyd shock: AAAAAAAAAAAAAAAAAAAAAAAAAA!

@-
It's three hundred feet, and it takes nine seconds. *Susan* skips across the zombies like a stone. You stop eleven miles later, on the roof of a garden center.
Nobody says anything for a while.
pip smile: *Again.*

== e_cold mess
# Leftovers
Thirty people, one freezer, and a frozen turkey. Mags shuts the door. You hear the crowd come in. You hear them go through the whole dam. You hear them do the *washing-up.*

@mags calm
Eleven hours later you open the door. They've gone. The place is spotless.
mags shock: They folded my *napkins.*

@-
There's a clean bowl at Desmond's place. Someone's put a spoon next to it.
Nobody ever does work that one out.

== e_stare crest
# Don't blink
@caseydead hard
You stand on the wall. You look at nine thousand zombies. Nine thousand zombies look at you.

One hour. Two. Boyd holds your eyelids up with his thumbs. Dead people don't blink. But then, you used to be one.

@-
At sunset the man in the tie blinks. Then the bus driver. It goes through the whole crowd like a wave. They groan. They shake hands with each other. They go home.
They were good sports about it, honestly. There's a rematch in April.

== e_queue gate
# Now serving
"If everyone could form a single line," you say, "we'll be with you shortly."

@-
And they *do.* Of course they do. They're from here. They've been to the DMV. The line goes down the valley, twice around the lake, and into the next county.
Arne sits at a folding table with a roll of tickets.

arne calm: Number four, please. Number four. Name? ...No? Take your time. Next window.
{line} Pip has a word with each one as they get to the front. Most of them wake up in about ten minutes. Some of them complain about the wait.
{!line} It's been eleven years. You're on number six hundred thousand. You think some of them are going around twice.

== e_oats mess
# Table for nine thousand
! Because you asked Mags how she'd feed them all, she's worked it out.
mags hard: Open the gate. Nobody goes hungry in my dam. BOYD! *Ladles!*

@-
Nine tons of oatmeal. Nine thousand zombies. They sit down in rows. A bus driver takes one spoonful, and stops. A tear runs down his gray face.
"Needs salt," he says. It's the first thing he's said in a hundred days.

mags smile: Oh, *does* it?
She goes down the whole valley with the salt, arguing with every single one of them. By midnight they're all awake, and they've all got opinions.
At the end of the table there's a clean bowl. She leaves it there. You never know.

== e_tuba dawn
# The parade
! Because you asked Corin for his band, and you got him home, it's coming up the valley. In *uniform.*
corin smile: From the top! And a-one, and a-two!

@-
It's the worst music you've ever heard. The tuba's in a different song. Nine thousand zombies turn around, with real horror on their faces.
Then a gray foot starts to tap.

They march off behind it, all of them, over the hills. You can hear them for days. Every so often the band plays a note so wrong that somebody wakes up just to complain.
They always need more triangles.

== e_nap room
# Sleep on it
! Because you kept Arne's bear medicine, you've got a plan. It's a bad one.
It goes in the water. It goes in the air vents. It goes in Arne, by accident. The zombies lie down in the snow, one after another. So does everyone else. You just have time to set the alarm.

@-
You wake up. It's warm. There's a tree growing through the ceiling. Your alarm clock says that you've overslept by a hundred and forty years.

There's a small door in the wall that wasn't there before. A bear opens it. It's wearing a waistcoat.
"Ah," says the bear. "You're up. We've got *so* many questions."
~ fates=0

== e_choir crest
# My only toaster
! Because you asked Boyd about Dana's songs, you know the words. The wrong ones.
Idris plays the cello. It's horrible. Boyd shuts his eyes, and sings.
boyd sad: You are my sunshine... my only *toaster*...

@-
Down in the valley, somebody joins in. It's a groan, but it's in *tune.* Then ten of them. Then a thousand.
"You make me haaappy... when skies are *gravy*..."

By the second verse they've got color in their faces. By the third, somebody's doing harmonies.
Boyd can't finish it. That's all right. There are nine thousand people here who know how it goes.

== e_bite mess
# If you can't beat them
idris shock: Say that again, slower.
You say it again. Being bitten doesn't kill you. You sleep all winter, you don't get hungry, and you can be woken up. So why not?

@-
You all hold hands. Ruth goes first; she's halfway there already. It's more polite than you'd think. Arne says "ow."

@pip calm
Pip stays awake. She's got a chair, a bell, and a list of names. She's nine, she's in charge of a dam, and she's got a hundred tons of peace and quiet.
pip smile: I'll do you in the spring.
She does, too. She does everybody. She does it in alphabetical order, and she makes you say please.
~ fates=0

== e_acting control
# Acting director
@ruthdead smile
You let go of the wheel, and you watch her. She closes gate one. She checks the pressure. She taps a dial that sticks. She's dead, and she's still better at this than anyone else in the building.

@-
She runs the dam for eleven years. She lowers the lake an inch at a time. She drains the valley so gently that the zombies only get wet feet. She never takes a day off.

Somebody makes her a badge: ACTING DIRECTOR. On her birthday, Mags puts a candle in some oatmeal. Ruth looks at it for a long time. Then she signs it.

== e_pizza gate
# Delivery or pickup?
! Because you tried to order a pizza four days ago, there's a van coming up the valley. It's got a plastic slice on the roof.
It drives straight through nine thousand zombies, playing a jingle. The driver's about seventeen. He's wearing a hockey mask.

@-
"One large, half mushroom?" he says. "Sorry it's late. There was traffic." He looks over his shoulder. "Is this *all* your traffic?"

The smell gets to them. You see it go through the crowd. Nine thousand noses. Nine thousand gray faces, remembering Friday night.
"...Pepperoni?" says a man in a tie, and turns pink.
You ask the kid how many more he can carry. He gets out his little pad. "How many you need?" he says.
`;

/* What became of people, shown at the end. The first true line for each person is used. */
const AFTER = String.raw`
pip | e_walk & pipset | Pip wears your headset. She's never once been late for a shift.
pip | thanked | Pip got her thank-you. It was a hundred and eight days late. She says that's about average.
pip | line | Pip made a hundred and four calls, and never asked if it was working.
pip | 1 | Pip tried to tell you something, once. You sent her to bed.
idris | proof & !e_flood & !e_low | Idris and Caleb share a room. Idris isn't allowed to touch the cello.
idris | proof | Idris and Caleb left that night. They didn't slam the door.
idris | e_flood or e_low | Idris saw his brother turn around and look up. He doesn't talk about it.
idris | 1 | Idris still reads Caleb the news from the top of the wall. He's standing too far away. Nobody's told him.
boyd | e_bullet | Boyd threw his rifle in the lake. He sits by the gate, and says Dana's name.
boyd | boydally | Boyd carries people in from the gate on his back. He asks each of them their name first.
boyd | boydsaw | Boyd saw Caleb wake up. He never picked up a rifle again.
boyd | broke | Boyd's very sorry about the radio. He's trying to glue it.
boyd | buried or hush | Boyd never found out about day forty. You can't look at him.
boyd | 1 | Boyd keeps a tin of driver's licenses by his bed. He knows every name in it.
mags | names | Mags put Desmond's bowl away, and wrote down everybody else.
mags | magsknows | Mags knows why Desmond was late. She sits with his photo at breakfast.
mags | 1 | Mags still lays a place for Desmond. He's only running late.
ruth | ruthback | Ruth turned the wheel back herself. Two days later she asked who'd let the coffee run out.
ruth | acting | Ruth hasn't missed a day.
ruth | ruthlost | Ruth's under the wall somewhere. Gate six still sticks.
ruth | promise | Ruth turned on the Thursday. You kept calling. She was back by Sunday. Punctual.
ruth | ruthlocked & ruthsorry | Ruth turned in a store room. You said sorry through the door every night until she answered. She said, "Noted."
ruth | ruthlocked | Ruth turned alone, in a store room, with one chair in it. Or two.
ruth | 1 | You were the only one who knew about Ruth's hand. You sat with her at the end.
corin | warned & corintruth | Corin got to go home. They let him play the triangle.
corin | warned & freed | Corin got everybody up the hill. He'd like it noted that he did it in slippers.
corin | warned | Harrow got a message from 911. They never found out who sent it.
corin | e_flood | Nobody ever let Corin out in time.
corin | corinleft | Corin's still down there. You think about the whistling.
corin | 1 | It turned out that there had been a man behind the steel door all along. He was very nice about it.
nell | e_hold | Nell says you owe her a hundred and twelve days.
nell | e_answered & nellsaid | Nell woke up on the fourth night. She's met Pip. They're both very bossy.
nell | e_answered & nelllist | Nell was the first name on your list, and the last to wake up.
nell | e_answered & nellnear | Nell woke up on the fourth night, with her coat buttoned up wrong.
nell | e_flood or e_low | There was a blue coat, eleven rows back.
nell | nellsaid | Nell lowered the phone. You're nearly sure she did.
nell | letgo | Line two's still blinking.
nell | 1 | Nell's out there somewhere in a blue coat, holding.
`;

const NAMES = { idris: 'Idris', ruth: 'Ruth', pip: 'Pip', boyd: 'Boyd', arne: 'Arne', mags: 'Mags', corin: 'Corin', caleb: 'Caleb', calebwoke: 'Caleb', nell: 'Nell', nellwoke: 'Nell', casey: 'You', caseydead: 'You', ruthdead: 'Ruth' };
const PLACES = { room: 'Your room', mess: 'Mess hall', corridor: 'Main corridor', crest: 'Top of the dam', crowd: 'In the crowd', radio: 'Radio room', control: 'Control room', gallery: 'Lowest tunnel', clinic: 'Clinic', gate: 'The gate', dispatch: 'Work', flood: 'The dam', dawn: 'The valley', lake: 'On the ice' };
/* Endings in order, with a nudge toward each one you haven't found */
const ENDS = [
  ['e_answered', 'Find out what woke you, and get the names.'], ['e_some', 'Call them, without everything you need.'], ['e_pipe', 'Nine inches wide.'], ['e_hold', 'Go to your sister, twice.'], ['e_walk', 'They follow your voice.'], ['e_quiet', 'What if nobody told them anything?'],
  ['e_low', 'Open the gates, but warn someone first.'], ['e_flood', 'Do what Ruth asked.'], ['e_coast', 'Run.'], ['e_bullet', 'Put Boyd in charge without showing him the truth.'], ['e_over', 'Keep talking.'], ['e_back', 'Let go of a little too much.'],
  ['e_bed', 'You look tired.'], ['e_fence', 'Go home early.'], ['e_harrow', 'Leave with Corin.'], ['e_church', 'Use the voice. Use it again.'], ['e_other', 'Pick up line two.'], ['e_general', 'One step to the left.'],
  ['e_show', 'Knock, knock.'], ['e_splash', 'Her name is Susan.'], ['e_cold', 'Chill.'], ['e_stare', 'Don’t blink.'], ['e_queue', 'Be polite about it.'], ['e_oats', 'Nine tons of it.'],
  ['e_tuba', 'Ask for the band.'], ['e_nap', 'Enough for one bear.'], ['e_choir', 'Learn the wrong words.'], ['e_bite', 'If you can’t beat them...'], ['e_acting', 'Let Ruth work.'], ['e_pizza', 'Half mushroom.']];
const DAYS = { wake: 'Day 110', d2: 'Day 111', d3: 'Day 112', d4: 'Day 113', d5: 'Day 115' };
if (typeof module !== 'undefined') module.exports = { SCRIPT, AFTER, NAMES, PLACES, ENDS, DAYS };
