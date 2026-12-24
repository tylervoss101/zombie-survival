# The Last Lighthouse

A choose-your-own-adventure for the browser. You arrive to keep a lighthouse for a
week and find the logbook already filled in, in your handwriting, up to next week.
The night starts over each time it goes wrong. You keep what you learned. Six endings.

## Play

Open `index.html`. There is nothing to install and it works offline, with plainer
fonts. Click the choices or the rooms in the picture, or press 1 to 9. Progress is
saved in your browser.

## Change the story

The whole story is in `story/lighthouse.ink`, written in
[Ink](https://www.inklestudios.com/ink/). After editing it:

    npm install
    npm test

That compiles it to `story.js`, plays a route to every ending, then makes 100,000
random choices looking for dead ends.

| File | What it is |
|---|---|
| `story/lighthouse.ink` | Story, choices and rules |
| `story.js` | Compiled story, do not edit by hand |
| `game.js` | Interface, saving, logbook notes, sound |
| `index.html`, `style.css` | Page and lighthouse drawing |
| `vendor/ink.js` | inkjs 2.4.1, the Ink runtime (MIT) |
