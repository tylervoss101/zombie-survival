# Zombie Survival: Last Truck Out

A side-scrolling pixel art zombie game with a dry sense of humor and a branching story, for the
browser. You're Robin Pike, an insurance loss adjuster who joined a drug trial for $400 and a
free lunch, and talked your brother Theo into it too. There are five nights to survive, a camp
to keep going by day, and one truck. It leaves at six.

Open `index.html` in any modern browser. There is nothing to install or build.

| Do this | Keys |
| --- | --- |
| Walk, crouch | Arrow keys, or A, D and S |
| Use, talk, next | E, Space or Enter |
| Attack; three in a row sends them flying | X or J |
| Dodge | Shift, or tap an arrow twice |
| Stamp everyone DENIED, once the meter is full | R |
| Dazzle with your light | Hold C or L |
| Throw a fire bottle | F |
| Switch weapon; pockets, people and papers | Q, I |

Phones and tablets get on-screen buttons. What you do is what you choose: walking off left or
right, hitting something, hiding or talking all lead to different parts of the story. By
day you have a few hours to fix the wall and the truck, make things and share out the food. By
night you pick who comes with you, and they can die. There are 19 endings, and you can go back
to any moment afterwards. Relaxed mode, on the title screen, slows the zombies and turns off the
timers.

## Files

| File | What it does |
| --- | --- |
| `js/story.js` | Night one: every place and choice. Edit this to change the story |
| `js/week.js` | The cast, the camp, nights two to five and the endings |
| `js/core.js` | The rules: time, health, infection, noise, items, food, friends |
| `js/rooms.js` | The rooms: what stands where, and which action leads to which choice |
| `js/play.js` | Walking, fighting, sneaking, climbing, talking, menus |
| `js/draw.js` | Draws rooms from the sprite sheets, with parallax and stippled light |
| `js/audio.js` | Sound, all synthesised |
| `fonts/` | Jersey 10 and VT323, both under the SIL Open Font License |
| `art/` | Every sprite, as Aseprite files and PNG sheets |
| `tools/` | The pixel grids and drawing code behind `art/`, sent to Aseprite through [pixel-plugin](https://github.com/willibrandon/pixel-plugin) |

## Tests

    node tests/story.test.js    # plays 40,000 random games through the rules
    node tests/play.test.js     # plays the real page, including a whole week on foot (needs Playwright)

## The original

`Zombie_Survival.py` and `game_gui.py` are the CS 108 final project from fall 2020
that inspired this version. The new game doesn't use them.

## The sequel

[Zombie Survival 2: Please Hold](zombie-survival-2/) is a separate game: a choose-your-own-adventure with no action, in its own folder.
