# Zombie Survival 2: Please Hold

A choose-your-own-adventure about a 911 dispatcher, a dam, and nine thousand people waiting outside it. Open `index.html` in a browser; there's nothing to install.

Five days, 30 endings, no action: you read a line or two, and you choose. Every choice either takes you somewhere different or comes back later. Number keys pick a choice, Space or Enter continues, the left arrow reads back. The game saves itself, and from the menu you can go back to any morning you've reached.

| File | What it is |
| --- | --- |
| `js/story.js` | The whole story, as a plain script. How to write in it is explained at the top. |
| `js/engine.js` | Reads the script and works out what happens next. |
| `js/draw.js` | The stage: rooms, and people walking in and out of them. |
| `js/game.js`, `js/sound.js`, `css/game.css` | The words, the choices, the sound. |
| `art/` | The sprites: `.aseprite` sources, and the PNG sheets the game uses. |
| `tools/` | Draws the sprites in Aseprite through the pixel-plugin server, with the first game's drawing kit: `python3 tools/make_art.py path/to/pixel-mcp`. Only for changing the art. |
| `tests/story.test.js` | Plays 40,000 random games: every place, choice and ending must be reachable, every choice must matter, and there's a limit on how much you read between choices. |
| `tests/play.test.js` | Plays in a browser at five window sizes and checks that no text is cut off. |

Fonts: Jersey 10 and VT323, SIL Open Font License.
