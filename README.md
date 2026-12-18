# Emberforge

## Links

| What | URL |
| --- | --- |
| Play the game | https://thecreatink.github.io/Emberforge/ |
| Forge Bench (model viewer and editor) | https://thecreatink.github.io/Emberforge/forge.html |
| Bench: the solarpunk ruin | https://thecreatink.github.io/Emberforge/forge.html?model=solarpunk-ruin |
| Bench: an imported model (the lantern post) | https://thecreatink.github.io/Emberforge/forge.html?model=lantern-post |
| Bard's Stage (hear every sound) | https://thecreatink.github.io/Emberforge/bard.html |
| Repository | https://github.com/TheCreatink/Emberforge |

These pages go live when the work is merged to `main`. Add a row here whenever a new page or tool gets its own address.


A fantasy-forged kit for kindling 3D game prototypes. Every idea starts as an ember (a *spark*); the ones that catch get stoked into something bigger.

Emberforge is a small browser-based 3D framework. It runs with no build step and no install, and it publishes as a playable link on GitHub Pages.

## Run it

Browsers block module loading from `file://`, so serve the folder:

```
python3 -m http.server 8000      # then open http://localhost:8000
# or
npx serve
```

Useful URL options:

| Option | Effect |
| --- | --- |
| `?camera=third` | Start in `first`, `third` or `top` |
| `?seed=42` | Generate a different island |
| `?stats` | Show fps, triangle count and position |
| `?autostart` | Skip the click-to-play screen (testing) |
| `?quality=low` | Graphics quality for this visit: `low`, `medium` or `high` (see `docs/KILN.md`) |

## Controls

| Key | Action |
| --- | --- |
| W A S D | Move |
| Mouse | Look (click the game to capture the mouse) |
| Shift | Sprint (uses stamina) |
| Space | Jump |
| E | Interact (read, talk, touch a rune, offer to a lock) |
| Left click | Use the selected wheel slot |
| Hold F | Open the wheel; move the mouse, release to select (time slows while it is open) |
| 1 to 8 / mouse wheel | Select a slot directly |
| I | Pack: items, crafting, equipment, wheel setup |
| V | Cycle camera: first person, third person, top-down |
| Q / R | Rotate the view (top-down only) |
| Mouse wheel | Zoom (third person and top-down) |
| Tab | Open or close the tuning panel |
| Esc | Pause and settings (the Hearth) |

## What is in 0.5 (kit systems)

- **Imported models** (new): real 3D art in the armoury. A model can point at a glTF file (`.glb`) made in Blender or taken from a CC0 pack, with a scale, a turn and a required credit; colliders and lights work as usual, the Bench shows it, and the validator measures it without a browser. Example: the CC0 lantern post in the demo level (`?level=demo`). Format: `docs/IMPORTED.md`.
- **The Kiln** (new): light and look. The sky lights the scene (image-based light), surfaces are physically based (flat shading kept), and on Medium and High a post chain adds sun haze, bloom and a colour grade, with ambient occlusion on High. Players pick **Graphics: Low, Medium or High** in the pause menu; a spark tunes its look in `grimoire/settings.json` under `render`, live under **Tab > Kiln**. Format: `docs/KILN.md`.

- **The Hearth** (new): the pause and settings menu: press **Esc** (or lose focus) to pause. The world freezes. Mouse sensitivity, field of view, head bob, volume, invert look and a frame-rate counter are kept in your browser (`emberforge.prefs`), apart from the saved game, so erasing progress keeps your options. Defaults come from `grimoire/settings.json`; the controls list lives in `src/ui/keys.js`. The volume slider is stored and applied to `settings.audio.master`, ready for the sound system (it does nothing yet). `?pause` opens the menu on load (for tests).

- **The Bard** (new): sound, made in the browser from `grimoire/songbook.json` with no audio files. Footsteps that change with the ground (grass, sand, rock, snow, wood, shallows, swimming), jump and landing, pick-up, crafting, menu and ability sounds, wind, sea and birdsong that follow where you are, and a shrine hum, campfire crackle and standing-stone hum that you hear in 3D as you walk up to them. **Bard's Stage** (`bard.html`) plays every sound and measures it. Format: `docs/SOUND.md`.

- **The Surveyor** (new): hand-laid levels. `grimoire/levels/<name>.json` sets the ground (flat terraces, cliffs, painted surfaces), props, places and pickups, replacing the procedural island. Try `index.html?level=demo`. Format: `docs/LEVEL.md`.
- **The Chronicler** (new): the **directive card** in the top left (what you are doing now; the story rewrites it with a glitch and amber new steps) and short skippable **cutscenes** (CRT boot screen, fades, camera moves, captions). Both are data: `grimoire/directives.json` and `grimoire/cutscenes.json`. Try `index.html?cutscene=demo_boot`; `?nostory` skips the opening scene. Format: `docs/CHRONICLER.md`.
- **The circuit board** (new): an Artificer input. Press E at a console to open a grid of wire tiles; turn them (keys or mouse) until power runs from the source to every lamp. Has a hint, a reset and a move counter; the solved state is saved. Boards can have two coloured sources that must both reach the lamp, burned chips to route around, and can wait for other elements (cells fitted first). Example: the relay at the standing stones lights a second brazier. Format: `docs/ARTIFICER.md`.
- **The objective radar** (new): a scope in the top right that shows only what the current objective needs (a place, an anchor, or every pickup of a group still lying about), switched by the directive stage and flags, and optionally unlocked by the story. Data: `grimoire/radar.json`. Format: `docs/RADAR.md`.
- **The Artificer**: plates, switches, locks, doors and lamps wired together as data in `grimoire/contraptions.json`. Two examples: the sealed arch (offer a lantern to the socket, then press both plates before the first one lifts; the gate sinks and a flask waits behind it) and the altar flame (touch the rune at the standing stones to light a brazier across the circle). Format: `docs/ARTIFICER.md`.
- **The Scribe**: notes and conversations written as data in `grimoire/scrolls/`. Read a note at a place (the hamlet's ledger, the ruin's log) or find torn pages lying about; press **J** for the **journal** of notes you have read. Talk to the standing stones: branching choices that can depend on your pack, flags and abilities, and can give items or set flags. Format: `docs/SCRIBE.md`.

## What was in 0.4

- **Blacksmith** (new): a stronger model builder for hero pieces, on top of the same format. Procedural textures (plaster, planks, stone, shingles, grain, moss, metal) from `grimoire/materials.json`, bevelled boxes, spun and extruded shapes, real door and window openings (`cuts`), hand-made wobble, mud at the base. `cottage-smith` is the first model: a timber-framed cottage with recessed windows, shutters, flower boxes, a lantern and a woodpile. The Bench stays for fast blockouts. See `docs/MODEL-FORMAT.md`.
- **Plants** (new): pine, oak and birch (species by altitude), berry bushes, wildflower drifts, ferns, mushrooms and grass tufts, all Blacksmith models with bark, foliage and needle textures. Trees keep their old positions. `Grass, flowers, ferns` in the tuning panel (Tab) scales the ground cover; 0 turns it off. It is about 4 times heavier per frame than the old trees, so lower it if the game stutters.
- **Textured ground and rock formations** (new): the terrain is now textured (meadow grass, sand, rock strata, snow) from the `ground-*` materials, one mesh per surface. Boulders come in two Blacksmith shapes, 16 tumbled rock outcrops sit on flat ground, there is one natural rock arch (walk through it), and a ring of seven standing stones round a glowing altar stands on its own level site. Their placement uses its own random streams (`seed*31+313`, `+411`, `+412`), but because trees now keep clear of them, some tree positions shift a little compared with 0.4 plants.

## What was in 0.3

- **Inventory, wheel and abilities** (new). Pick up scrap, crystals, herbs and planks around the island. Craft a lantern, a tonic and a scanner in the pack (**I**). Three limit styles you can switch live (slots, carry weight, pouches), and a radial wheel (hold **F**) or a hotbar (1 to 8). Abilities: dash, launch, slow time, scan, place lantern, drink tonic. Climb the ruin's stairs for the tower key, open the watchtower, wear the spring boots and **launch** unlocks. Progress saves in your browser (add `?fresh` to the link to ignore it). All of it is data: `grimoire/items.json`, `recipes.json`, `abilities.json`; see `docs/INVENTORY.md`.

## What was in 0.2

- Procedural island: terrain, beaches, rock, snow, water, scattered pines and boulders, an ember shrine and a watchtower.
- Player: walk, sprint with stamina, jump, swim, collide with props, stop at steep slopes.
- Three swappable cameras, first-person by default.
- Day-night slider, fog and a house low-poly look: flat shading, warm light, soft shadows.
- Live tuning panel (Tab): every number that shapes game feel is a slider.
- Interaction system with prompts: the shrine restores stamina, the watchtower is locked (a hook for the first puzzle).
- **Forge 2.0 and the Forge Bench** (new): a richer primitive model format, a model viewer and editor, validator, contact-sheet renderer and a library of 16 models. A small abandoned hamlet and an overgrown solarpunk ruin, both built entirely from the armoury, stand on levelled ground a walk from the start. The ruin has stairs you can climb to a solar-panel roof garden.

## The Forge Bench

Open `forge.html` (on the live site: add `forge.html` to the game link). Pick a model, edit its JSON and watch it rebuild. It shows issues, scale figure, bounds, colliders and lights, and exports **GLB** (with colours) and **OBJ** (shape only). Edits are kept as drafts in your browser; use *Copy JSON* or *Download JSON* and save the file into `grimoire/armoury/` to keep them. URL options: `?model=cottage`, `?view=iso`, `?scale=1`, `?turn`.

The format is documented in [`docs/MODEL-FORMAT.md`](docs/MODEL-FORMAT.md). Boolean cuts are not supported yet.

## Tools (optional, for the look-and-fix loop)

```
npm install && npx playwright install chromium
node tools/validate.mjs            # check every model, no browser needed
node tools/spark.mjs new <id>      # start a spark (docs/SPARKS.md)
node tools/test-level.mjs          # hand-laid levels (docs/LEVEL.md)
node tools/test-cutscene.mjs       # directive card and cutscenes (docs/CHRONICLER.md)
node tools/test-radar.mjs          # objective radar (docs/RADAR.md)
node tools/test-spark.mjs          # the merge rules used when a spark takes in a newer kit
node tools/test-artificer.mjs      # puzzle rules and grimoire/contraptions.json
node tools/test-game.mjs           # unit tests for inventory, crafting, abilities, save/load
node tools/test-forge.mjs          # unit tests for the Blacksmith geometry (cuts, bevels, textures coordinates)
node tools/loop.mjs cottage        # validate + six-view contact sheet in tools/out/ (one round of the look-and-fix loop)
node tools/sheet.mjs cottage       # just the contact sheet
node tools/sheet.mjs --all
```

`CLAUDE.md` describes the full model-making protocol for the studio. To ask for a model, describe it in a sentence or write a short brief (`grimoire/briefs/README.md`); the studio builds it, checks it through the loop and shows you the contact sheet to approve.

## How the kit is organised

```
index.html            the game
forge.html            the Forge Bench (model viewer and editor)
tools/                validate.mjs and sheet.mjs
docs/                 MODEL-FORMAT.md, INVENTORY.md
CLAUDE.md             studio brief for Claude
spark.json            this spark's id, title and tagline (the kit is the spark called emberforge)
grimoire/             all content as data (edit these, not the code)
  settings.json       tuning values: player, camera, world
  palette.json        the house colour palette
  contraptions.json   puzzles (plates, switches, locks, doors)
  items.json          items, recipes.json crafting, abilities.json abilities
  materials.json      Blacksmith procedural textures
  armoury/            primitive models, one JSON file each, listed in index.json
src/
  main.js             wires everything together
  core/               input, seeded noise
  forge/forge.js      turns armoury JSON into flat-shaded meshes, and validates it
  forge/smith.js      Blacksmith shapes: bevel, cut box, lathe, extrude, wobble
  forge/textures.js   procedural texture painters
  forge/imported.js   imported glTF models: bounds, placement and checks
  kiln/               the Kiln: sky light, post-processing (kiln.js) and its rules (plan.js, tested)
  world/              terrain, hand-laid levels (level.js) and world assembly (sky, light, props, landmarks)
  player/             player controller and the camera rig
  bench/              Forge Bench
  artificer/          puzzle rules (artificer.js, tested) and in-game placement (runtime.js)
  game/               inventory, abilities, effects, save/load (no rendering; tested by tools/test-game.mjs)
  ui/                 HUD, pack, wheel, tuning panel, styles
assets/kit/           the kit's example art (imported glTF files); a spark's own art goes in assets/
vendor/               Three.js (with its post-processing passes under jsm/) and lil-gui, included so there is no CDN dependency
```

## Tuning workflow

1. Press **Tab** and adjust sliders while you play.
2. Open the **Debug** folder and choose **Copy settings as JSON**.
3. Paste the result into `grimoire/settings.json` to keep the tuning.

## Adding a model to the armoury

A model is a list of primitive parts. Create `grimoire/armoury/barrel.json`:

```json
{
  "name": "Barrel",
  "parts": [
    { "shape": "cylinder", "size": [0.4, 0.45, 0.9, 10], "pos": [0, 0.45, 0], "color": "trunk" },
    { "shape": "torus", "size": [0.43, 0.03, 4, 12], "pos": [0, 0.3, 0], "rot": [1.5708, 0, 0], "color": "#555" }
  ]
}
```

Then add `"barrel"` to `grimoire/armoury/index.json`. Place it in the game with `world.placeModel('barrel', x, z)`.

| Field | Meaning |
| --- | --- |
| `shape` | `box`, `sphere`, `cylinder`, `cone`, `pyramid`, `icosahedron`, `torus`, `capsule` or `wedge` (sizes and the other fields: `docs/MODEL-FORMAT.md`) |
| `pos`, `rot`, `scale` | Position, rotation in radians, scale, each `[x, y, z]` |
| `color` | A key from `palette.json` or a hex colour |
| `emissive` | `true` for parts that glow and ignore lighting |

## Publishing a playable link

1. Push this folder to GitHub.
2. Open **Settings, Pages**, choose **Deploy from a branch**, pick `main` and the `/ (root)` folder.
3. After a minute the game is live at `https://<your-name>.github.io/emberforge/`.

## Making a spark (a new prototype)

Each idea gets its own repository (for example `spark-driftwood`) holding a copy of the kit plus its own grimoire:

```
node tools/spark.mjs new driftwood --title "Driftwood" --blank --git
```

Later, `node tools/spark.mjs sync` takes in a newer kit and merges the data. Full guide: `docs/SPARKS.md`.

## Roadmap

- [x] Inventory with switchable limit styles and crafting recipes
- [x] Tool and ability wheel with a hotbar toggle
- [x] Abilities as data (dash, launch, slow time, scan, place object). Still to do: skill tree, grapple, glide, shield, area damage
- [x] Puzzle building blocks: plates, switches, locks, doors and lamps (the Artificer). Still to do: movable blocks, timers across a level
- [ ] Quests and objectives
- [ ] NPC dialogue and simple enemy AI
- [x] Save and load (inventory, wheel, pickups, placed objects; browser storage)
- [x] Audio (the Bard)

## Licence

Emberforge code is yours to license as you choose. Included third-party code: [Three.js](https://threejs.org) (MIT, see `vendor/THREE-LICENSE`) and [lil-gui](https://lil-gui.georgealways.com) (MIT).
