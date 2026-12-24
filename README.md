# Zombie Survival: Last Truck Out

A side-scrolling pixel art zombie game with a branching story, for the browser. You wake up
in a forest at 9:00 pm. The last truck to safety leaves at 6:00 am.

Open `index.html` in any modern browser. There is nothing to install or build.

Every place shows a numbered list of what you can do, and the same numbers float over the things
in the scene. Pick one and he walks over and does it. The list warns you what a choice costs, and
shows the ones you can't do yet with what they need. Not everything is on the list: look for
things that sparkle.

Pick a fight, a sneak or a climb and you play that part yourself.

| Do this | Keys |
| --- | --- |
| Choose | 1 to 9, or click the list or the number in the scene |
| Next, use what's near | E, Space or Enter |
| Walk, crouch | Arrow keys, or A, D and S |
| Attack | X or J |
| Dazzle with your light | Hold C or L |
| Switch weapon, open your pockets | Q, I |

On phones and tablets, tap a choice, or tap the ground to walk. Buttons appear for the parts you
play by hand. There are 22 endings. When a night ends you get a map of your route, with a question
mark for every way you didn't go, and you can go back to any step. Relaxed mode, on the title
screen, slows the zombies and turns off the timers.

## Files

| File | What it does |
| --- | --- |
| `js/story.js` | Every place, choice and ending. Edit this to change the story |
| `js/core.js` | The rules: time, health, infection, noise, items |
| `js/rooms.js` | The rooms: what stands where, and what each choice is tied to |
| `js/play.js` | The list of choices, acting them out, fighting, sneaking, climbing, talking, menus |
| `js/draw.js` | Draws rooms from the sprite sheets, with parallax and stippled light |
| `js/audio.js` | Sound, all synthesised |
| `art/` | Every sprite, as Aseprite files and PNG sheets |
| `tools/` | The pixel grids and drawing code behind `art/`, sent to Aseprite through [pixel-plugin](https://github.com/willibrandon/pixel-plugin) |

## Tests

    node tests/story.test.js    # plays 40,000 random games through the rules
    node tests/play.test.js     # plays the real page (needs Playwright)

## The original

`Zombie_Survival.py` and `game_gui.py` are the CS 108 final project from fall 2020
that inspired this version. The new game doesn't use them.

## The sequel

[Zombie Survival 2: Please Hold](zombie-survival-2/) is a separate game: a choose-your-own-adventure with no action, in its own folder.
