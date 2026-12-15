# Emberforge model format (v2)

A model is one JSON file in `grimoire/armoury/`, listed in `grimoire/armoury/index.json`. It is a tree of primitive shapes. The forge bakes it into two meshes (solid and glowing) with flat shading and vertex colours, so there are no textures and no external assets.

Look at your work in the **Forge Bench** (`forge.html`) or with `node tools/sheet.mjs <id>`.

## Coordinate rules

- Units are metres. The ground is `y = 0`. A model sits **on** the ground: its lowest point should be at `y = 0`.
- Right-handed, y up. The **front** of a model faces **+z**.
- Rotations are radians, Euler order XYZ.
- Origin: the centre of the footprint, unless the model is a scene (see `tags`).

## Model

```json
{
  "name": "Cottage",
  "tags": ["building"],
  "colliders": [{ "pos": [0, 0], "radius": 2.4 }],
  "lights":    [{ "pos": [0, 1, 0], "color": "ember", "intensity": 6, "distance": 12, "flicker": 0.15 }],
  "parts": [ ... ]
}
```

| Field | Meaning |
| --- | --- |
| `name` | Display name. Also names the meshes, so exports are readable. |
| `tags` | Free labels. `"scene"` skips the floating-parts check (for models that are several buildings or props). |
| `parts` | The list of parts (below). Required. |
| `colliders` | Circles on the ground, `pos: [x, z]` and `radius`. The game uses them to stop the player. They follow the model when it is placed, rotated or reused through `use`. |
| `floors` | Walkable surfaces for the game: `{ "pos": [x, z], "size": [width, depth], "y": height, "y1": height }`. A flat floor has only `y`. With `y1` it is a ramp: height `y` at the model's -z end and `y1` at its +z end. Use them for mezzanines, stairs and bridges. Terrain is always walkable, so a ground floor needs none. A floor more than 0.5 m above the player is ignored, so players can walk under it. Rotation about y and uniform scale only. |
| `lights` | Point lights. `color` is a palette key or hex. `flicker` 0 to 1 varies the intensity. They follow the model like colliders. |

## Part

Each part has **exactly one** of `shape`, `use` or `children`.

| Field | Meaning |
| --- | --- |
| `id` | Optional name, used in warnings. |
| `shape` | One of the shapes below. |
| `use` | The id of another armoury model to include (cycles and nesting deeper than the limit are errors). |
| `children` | A list of parts, grouped. They share this part's transform, colour and emissive setting. |
| `size` | Numbers for the shape (below). |
| `pos` | `[x, y, z]`, the centre of the part. |
| `rot` | `[rx, ry, rz]` in radians. |
| `scale` | A number, or `[x, y, z]`. |
| `color` | A palette key (`grimoire/palette.json`) or a hex colour. Inherited by `children`. |
| `emissive` | `true` to glow and ignore lighting. |
| `mirror` | `"x"`, `"z"`, `"xz"` and so on. Adds mirrored copies across those axes. A part that sits on the axis is not duplicated. |
| `repeat` | `{ "count": 1..200, "offset": [x,y,z], "rotate": [rx,ry,rz] }`. Each copy adds one more step of offset and rotation. |

Order of operations for each copy: mirror, then repeat step, then the part's own `pos`, `rot`, `scale`.

## Shapes and `size`

| Shape | `size` |
| --- | --- |
| `box` | `[width, height, depth]` |
| `sphere` | `[radius, widthSegments, heightSegments]` (segments optional, default 8 and 6) |
| `cylinder` | `[topRadius, bottomRadius, height, segments]` (segments optional, default 8) |
| `cone` | `[radius, height, segments]` |
| `pyramid` | `[baseWidth, height]` (four sides, base is square) |
| `icosahedron` | `[radius, detail]` (detail 0 is a rock-like 20 faces) |
| `torus` | `[radius, tube, radialSegments, tubularSegments]` |
| `capsule` | `[radius, length, capSegments, radialSegments]` |
| `wedge` | `[width, height, depth]`: a triangular prism, ridge along z. For roofs and ramps. |

## What the validator checks

Run `node tools/validate.mjs` (all models) or `node tools/validate.mjs cottage`.

- **Errors** (exit code 1): unknown shape, bad `size`, bad colour, missing `use` target, bad `repeat` or `mirror`.
- **Warnings**: pieces that do not touch each other (probably floating), a model more than 5 cm above the ground or more than 0.35 m below it, and parts that share an overlapping flat face of different colours (z-fighting).
- **Info**: more than 3000 triangles.

**Z-fighting**: two faces in the same plane flicker against each other. The validator reports the pairs; offset one of each pair by about 1 cm. It ignores overlaps of the same colour (they look identical) and downward faces resting on the ground (never seen).

## Limits of colliders and floors

Colliders are circles on the ground with no height: they block at every level. A collider for something on an upper floor (a planter on a mezzanine) also blocks the ground beneath it. Keep upper-floor props clear of the path, or leave their colliders out. Stairs are modelled as steps for the eye and a ramp for the player, so keep the two in step. Leave walking room at the foot of stairs: players are 0.4 m wide.

## Not supported yet

- **Boolean cuts** (carving a hole out of a shape). Build the shape from several boxes instead, for example a window opening from four wall pieces. A CSG library can be vendored later.
- Textures. This is deliberate: the house style is flat colour.

## Exporting

The Bench exports **GLB** (keeps colours; the glowing parts use `KHR_materials_unlit`) and **OBJ** (shape only, because OBJ has no vertex colours).
