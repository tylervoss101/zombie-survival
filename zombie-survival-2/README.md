# Zombie Survival 2: Please Hold

A choose-your-own-adventure about a 911 dispatcher, a dam, and nine thousand people waiting outside it. Open `index.html` in a browser; there's nothing to install.

Five days, 12 endings, no action: you read, and you choose. Number keys pick a choice, Space or Enter continues, the left arrow reads back. The game saves itself, and from the menu you can go back to any morning you've reached.

| File | What it is |
| --- | --- |
| `js/story.js` | The whole story, as a plain script. How to write in it is explained at the top. |
| `js/engine.js` | Reads the script and works out what happens next. |
| `js/game.js`, `js/sound.js`, `css/game.css` | What you see and hear. |
| `art/` | The pixel art, drawn by `python3 tools/places.py` (needs Pillow and NumPy; only for changing the art). |
| `tests/story.test.js` | Plays 40,000 random games: every place, choice and ending must be reachable. |
| `tests/play.test.js` | Plays in a browser at five window sizes and checks that no text is cut off. |

Fonts: Jersey 10 and VT323, SIL Open Font License.
