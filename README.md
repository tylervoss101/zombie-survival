# Zombie Survival: Last Truck Out

A side-scrolling pixel art zombie game with a branching story, for the browser. You wake up
in a forest at 9:00 pm. The last truck to safety leaves at 6:00 am.

Open `index.html` in any modern browser. There is nothing to install or build.

| Do this | Keys |
| --- | --- |
| Walk, crouch | Arrow keys, or A, D and S |
| Use, talk, next | E, Space or Enter |
| Attack | X or J |
| Dazzle with your light | Hold C or L |
| Switch weapon, open your pockets | Q, I |

Phones and tablets get on-screen buttons. What you do is what you choose: walking off left or
right, hitting something, hiding or talking all lead to different parts of the story. There are
22 endings, and when a night ends you can go back to any moment in it. Relaxed mode, on the
title screen, slows the zombies and turns off the timers.

## Files

| File | What it does |
| --- | --- |
| `js/story.js` | Every place, choice and ending. Edit this to change the story |
| `js/core.js` | The rules: time, health, infection, noise, items |
| `js/rooms.js` | The rooms: what stands where, and which action leads to which choice |
| `js/play.js` | Walking, fighting, sneaking, climbing, talking, menus |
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
