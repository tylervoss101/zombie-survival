# Zombie Survival

A choose-your-own-adventure zombie survival game written in Python with tkinter.
Originally my CS 108 final project, fall 2020.

You wake up alone in a forest. Each turn gives you two options: type `1` or `2`
and press Enter before the timer runs out.

## Files

- `Zombie_Survival.py`: game logic and story
- `game_gui.py`: tkinter interface

## Running it

    python game_gui.py

Requires Python 3 with tkinter.

**Missing images:** the GUI loads `1.gif` to `12.gif` from the working directory,
and the originals are not in this repo. It will not start until files with
those names are added (the canvas is 850x450).
