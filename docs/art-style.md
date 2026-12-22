# Art style and workflow

How the agent-family sprites (Clawd, Codex, Spark) are made, and the choices that keep them consistent. Read this before drawing or changing one.

**Status, 2026-12-22:** all six Clawds are drawn at 40x40 with idle loops. Five are fully approved. Barista's only open note (the moving leg) is fixed and awaiting a last look. Codex and Spark have not been redrawn in this style yet. None of these sprites are in the game yet: the live fighters still come from `client/art/`, and this guide doesn't describe them.

## The method: Claude places every pixel in code

Each sprite is a short Python function that paints rectangles onto a 40x40 grid. There is no image generation and no tracing or downscaling of generated images.

We tried image generation (Codex) first and dropped it:

- It imitates a pixel grid without following one. Snapping its output to a real grid left artifacts, such as rectangular eyes that weren't rectangles.
- Characters drifted between images, and every new pose meant redrawing the whole character.
- In code, the body, eyes and arms are shared parts. A note like "shorter arm" is a one-number change, and an animation frame is the same function with different settings.

Older generated images may be used as ideas for poses and props only.

## Style decisions

Maverick made these while reviewing the Clawd set. Don't change them without asking.

| Topic | Decision |
|---|---|
| Resolution | **40x40.** 32x32 was too coarse (a book didn't read as a book), and the 64-block generated art was too fine. |
| Shapes | Clean rectangles and even steps. No lopsided eyes, stray pixels or other artifacts. |
| Integration | Characters hold, wear and use their props. A prop must never look pasted on top of an unchanged base sprite. |
| Grip | The hand visibly holds the part you would really hold: Barista's fist closes around the mug's handle. |
| Arms | Short. Bring the prop closer, shrink it or tilt it before lengthening an arm. |
| Arm shape | Simple and straight. A raised arm is an "L", never a "C" that curls back. |
| Props | Recognizable at a glance, and in proportion: a smaller wrench, a short magnifying-glass stick. If a prop needs explaining, redraw it. |
| Eyes | Clear of arms and props, with a visible gap. Pupils inside goggles are small (2x3); large ones look odd. |
| Default pose | A relaxed stance with the prop in hand. Special actions, such as looking through the magnifying glass, happen briefly in the idle loop and aren't the resting pose. |
| Idle loops | Every character has one, and it shows the job. |
| Feet | Don't pump one leg up and down as Barista's first idle did. When in doubt, keep the feet planted. |

## Working conventions

These are Claude's defaults behind the approved sprites. They can change if a sprite needs it, but change them for the whole set.

- **Outline:** 1px, near-black navy `ink`, around every body part and held prop. Small effects (steam, music notes) have no outline.
- **Colour:** flat fills only. No gradients, dithering, anti-aliasing or partial transparency. Shading is at most one darker strip, like the row along the bottom of Clawd's body. Stills use about 5 to 10 colours.
- **Shared palette:** reuse a named colour before adding one.
- **Ground line:** the bottom outline sits on row 39, the last row. Fliers such as Rocket hover above it.
- **Canvas:** nothing is cropped, including at the extremes of an animation.
- **Silhouette:** each type is recognizable from its outline and headgear or prop, at 2x scale as well as large.
- **Backgrounds:** check on light green `#cfe6b8` and dark `#20263f`. White steam vanished on the light one, so steam is blue-grey.

### Palette

| Name | Hex | Name | Hex | Name | Hex |
|---|---|---|---|---|---|
| `ink` | `#0b0d1c` | `skin` | `#d97757` | `shade` | `#b9512a` |
| `white` | `#fbf7ec` | `cream` | `#f3dfb0` | `brown` | `#5b3018` |
| `tan` | `#a5672f` | `green` | `#1f6b3f` | `grey` | `#8d93a3` |
| `dark` | `#474b5c` | `purple` | `#8a3ffc` | `gold` | `#f2b51d` |
| `yellow` | `#ffd60a` | `orange` | `#ff7a00` | `lime` | `#b6f23c` |
| `red` | `#e0222f` | `navy` | `#2b3a80` | `sky` | `#a9e4ff` |
| `steam` | `#aab6cc` | | | | |

## Clawd's body

Sizes are fills in pixels; the outline adds 1px on each side.

- **Body:** one 22x15 block that is both head and body, always wider than tall. Its top is at y=19 when standing. The bottom row is `shade`.
- **Legs:** exactly four, each 3 wide and 5 tall, at x offsets 1, 6, 13 and 18 from the body's left edge.
- **Arms:** exactly two, 3 or 4px thick. An arm at rest is a short stub on the side. An arm in use replaces its stub, so there is never a third.
- **Eyes:** 3x5 blocks at x offsets 3 and 16, three rows below the top. Shut is a 5x1 line; happy is a small arch.
- **Horizontal position:** the body may slide sideways to make room for a prop, but it never changes size.

| Type | Role | Look | Idle loop |
|---|---|---|---|
| Barista | Caffeinated | Green cap and apron, happy eyes, mug held by its handle | Steam rises, gentle bob, feet planted |
| Headphones | Focus | Purple ear cups, eyes shut, hand touching the bottom of one cup | Head bobs, music notes float up |
| Detective | Debug | Checked deerstalker, cream coat, magnifying glass | Stands and blinks, then looks through the glass for about a second |
| Hard-hat | Refactor | Yellow hat, orange and lime vest, small tilted wrench | Bobs, blinks, lifts the wrench twice |
| Rocket | Ship | Twin red rockets, goggles, arms over the tanks | Hovers, flames flicker, legs dangle |
| Scholar | Research | Mortarboard, gold glasses, open book with a red cover | Reads left to right, blinks, flips a page |

## Codex and Spark

Same method, 40x40 grid, outline, palette and review steps. Each family gets one shared body, as Clawd has. Their exact sizes aren't decided: add them here once approved.

- **Codex:** OpenAI's blue cloud companion, with a dark screen for a face, cyan eyes and a small body.
- **Spark** (Antigravity; the name is a placeholder): a four-point star with a red top, yellow left, green lower left and blue for the rest. It has two small blue arms, because the points can't hold things, and it hovers.

| Role | Codex | Spark |
|---|---|---|
| Caffeinated | Night-shift: energy drink | Matcha: tea bowl |
| Focus | Synth: pink keytar | Radio: headset and radio |
| Debug | Tracer: flashlight | Probe: goggles and scanner |
| Refactor | Janitor: broom and overalls | Satellite: solar panels and wrench |
| Ship | Courier: red cap and parcel | Launch: rocket |
| Research | Archivist: scroll and monocle | Astronomer: wizard hat and telescope |

## How a sprite is built

The generator is `tools/art/draw.py` (Python 3 with Pillow). It is an art tool only: the game never runs it, so the zero-dependency rule still holds.

A sprite is a stack of layers painted back to front. Rectangles are `(x, y, width, height)`.

- `part(colour, *rects)` paints a shape and its 1px outline over whatever is below. Use it for bodies, clothes with edges and held props.
- `dot(colour, *rects)` paints flat pixels with no outline. Use it for markings, eyes and effects.
- `clawd()`, `eyes()` and `arm()` draw the shared body. The `join` setting on `arm()` reopens the outline at the shoulder, so the arm looks attached.

To make a hand hold something, paint the body, then the prop, then the arm, so the fist overlaps the prop.

### Idle loops

- Each sprite function takes frame settings such as `bob`, `steam` or `pose`. `IDLE` lists `(milliseconds, settings)` for each frame, and the first frame is the still.
- `bob` moves the character down 1 or 2px and shortens the legs to match, so the feet stay on the ground.
- Current loops have 8 to 15 frames and last 1 to 5 seconds. Blinks last about 120ms.
- Keep movement to a pixel or two. Save bigger actions for one short moment in the loop.

### Output

`python3 tools/art/draw.py` writes to `assets/sprites/clawd/`, for each type:

- `<type>.1x.png`: the 40x40 still
- `<type>.png`: the still at 16x
- `<type>.idle.png`: all idle frames side by side, 40px each
- `idle.json`: milliseconds per frame, for all types

Scale by whole numbers with nearest-neighbour only (`image-rendering: pixelated` in CSS).

## Review steps

1. Draw the sprites, then look at them enlarged and at game size, including the frames of each loop. Fix problems before showing them.
2. Check by script: every frame is 40x40, alpha is only 0 or 255, and standing characters stay on the ground line.
3. Build a local HTML page showing each loop large and at game size, with Keep, Redo, notes and Copy my picks. `python3 tools/art/review_page.py` builds the current one at `art-candidates/idle.html`, which is gitignored.
4. Maverick marks each sprite. Apply the notes and repeat until all are kept.
5. Add any new style decision to this file.

Commit approved sprites together with the code that draws them. Before a big revision, copy the previous set into `art-candidates/` so the two can be compared.
