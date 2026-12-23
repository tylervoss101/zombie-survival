# Zombie Survival: Last Truck Out

A pixel art choose-your-own-adventure zombie game that runs in the browser. You wake up in
a forest at 9:00 pm. The last truck to safety leaves at 6:00 am.

Open `index.html` in any modern browser. There is nothing to install or build.

- **Search the dark.** Your pointer is a flashlight. Things you find open up new choices, but each search costs ten minutes.
- **Choose.** Click a choice or press its number. Some choices are timed.
- **Act.** Shoot, sneak, fight, climb, tune a radio, crack a keypad.
- **Find all 22 endings.** When a night ends, you can go back to any moment in it.

Relaxed mode, on the title screen, turns off the timers and slows down the action.

## Files

| File | What it does |
| --- | --- |
| `js/story.js` | Every place, choice and ending. Edit this to change the story |
| `js/core.js` | The rules: time, health, infection, noise, items |
| `js/scenes.js` | Every scene, drawn in code on a 320 x 205 pixel grid |
| `js/pix.js` | The pixel renderer: hard edges, dithering, outlines |
| `art/` | Item icons, interface sprites and the walking zombie, as Aseprite files and PNG sheets |
| `tools/` | Redraws `art/` in Aseprite, through [pixel-plugin](https://github.com/willibrandon/pixel-plugin) |
| `js/games.js` | The action scenes |
| `js/audio.js` | Sound, all synthesised |
| `js/ui.js`, `css/game.css` | The page itself |

## Tests

    node tests/story.test.js    # plays 40,000 random games through the rules
    node tests/play.test.js     # plays the real page (needs Playwright)

## The original

`Zombie_Survival.py` and `game_gui.py` are the CS 108 final project from fall 2020
that inspired this version. The new game doesn't use them.
