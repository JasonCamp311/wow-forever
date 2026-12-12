# Forever Field Guide

A fan-made guide for World of Warcraft: Forever: setup, classes, professions, a 1–60 leveling route for every race and class, a level 60 checklist, and a Coach that reads your character from the game.

Live at https://jasoncamp311.github.io/wow-forever/

## Pages

- `index.html`, `style.css`, `app.js`: the setup page (graphics commands, built-in tools, addons). No build step.
- `classes.html`, `leveling.html`, `professions.html`, `endgame.html`, `coach.html`: rendered by `pages.js` (and `coach-page.js`) from the data files. Styles in `pages.css`.
- `pets.html`: Hunter pets, plain HTML.

## Data (loaded in this order)

1. `guide-data.js`: races, classes, addons, dungeons and the 1–20 routes.
2. `leveling60-data.js`: dungeons and routes for 20–60, appended to every route.
3. `class60-data.js`: talent orders to 60, rotations, milestones 20–60, and dated corrections.
4. `build-data.js`: professions, race tiers, and `F.steps(race, cls)`, which builds one guide's step list.
5. `endgame-data.js`: the level 60 page and the Coach's rules (`F.coach`).

Step ids are positional (`r3`, `c1`, `g2`) and saved in visitors' browsers. Only ever append to `routes[*].steps`, `milestones`, `common` and `profSteps`; change text in place.

## Coach

- `lua-sv.js` parses a SavedVariables file; `coach.js` turns a WoWState snapshot into findings. Both run in the browser. Nothing is uploaded.
- `addon/ForeverCoach/`: the in-game version. `Core.lua` is written by hand; `Data.lua` and `addon/ForeverCoach.zip` are generated from the site data.

Never commit a real `WoWState.lua`: it holds character names and an account folder name.

## Tools

```
node tools/check.mjs [path/to/WoWState.lua]   # checks all 56 guides; with a file, also runs the Coach on it
node tools/build_addon.mjs                    # regenerates addon/ForeverCoach/Data.lua and the zip
python -I tools/install_addons.py "C:/Program Files (x86)/World of Warcraft/_forever_/Interface/AddOns"   # game closed
```

After changing any data file: run both node tools, bump the `?v=` stamp on every page, and check the live site in a fresh tab.

Unofficial. Not affiliated with or endorsed by Blizzard Entertainment.
