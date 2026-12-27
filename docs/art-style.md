# Art style and workflow

How the agent-family sprites (Clawd, Codex, Spark) are made, and the choices that keep them consistent. Read this before drawing or changing one.

**Status, 2026-12-22:** all 18 sprites (six each of Clawd, Codex and Spark) are drawn at 40x40 with idle loops and approved. All 54 attacks (quick, power and shield for each type) are done and were approved the same day. All of it is in the game: `client/art/sheets.js` loads the sprites and `client/fx/attacks.js` plays the attacks. They replaced the original eight fighters.

## The method: Claude places every pixel in code

Each sprite is a short Python function that paints rectangles onto a 40x40 grid. There is no image generation and no tracing or downscaling of generated images.

We tried image generation (Codex) first and dropped it:

- It imitates a pixel grid without following one. Snapping its output to a real grid left artifacts, such as rectangular eyes that weren't rectangles.
- Characters drifted between images, and every new pose meant redrawing the whole character.
- In code, the body, eyes and arms are shared parts. A note like "shorter arm" is a one-number change, and an animation frame is the same function with different settings.

Older generated images may be used as ideas for poses and props only.

## Style decisions

Maverick made these while reviewing the sprites. Don't change them without asking.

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
| Limbs | Both arms are visible, or clearly busy with a prop. |
| Prop direction | Draw a prop from the side we would really see. Gamer faces us, so we see the back of his controller, not its buttons. |
| Contrast | Neighbouring items need different colours. Pilot's red scarf vanished against a red plane, so the plane became yellow. |
| Texture | Use a little texture when the material matters: Gardener's hat needed a weave to read as straw. |
| Moving props | Hands and arms move with whatever they hold. |
| Rigid props | A rigid prop never bends. When it tilts, redraw it as one straight line around a fixed point, such as the telescope's eyepiece. |
| Mechanisms | Things work the way they do in real life. Shears turn around their pin, so blades and handles swing in opposite directions. |
| Cause and effect | Nothing moves without a reason. Gamer's triggers stay still because no finger is on them. |
| Variety | Types should differ across families as well as within one. Synth was replaced by Gamer because he overlapped with Boombox. |

### Attacks

Decisions Maverick made while reviewing the attacks. They apply to every family.

| Topic | Decision |
|---|---|
| Slots | Three moves per type: quick, power and shield, as in the live game. |
| Shields | Every shield blocks the incoming shot, then hits back for a small amount of damage. The two parts must look separate, and the review page must label them. |
| Effects | The character strip holds the body, props and anything close by. Projectiles and impacts are separate strips. |
| Swapping hands | A prop never teleports. If it changes hands, show the pass. |
| Chains and ropes | Always attached at both ends, and reaching the top of the scene when they hang from it. No gaps when they are pulled. |
| Pulling and lifting | Arms stay short here too. Move the handle or prop closer to the body instead. |
| Throws | Show the whole throw: grab, wind up, whip forward, follow through. |
| Growing props | A prop may grow by about a third for a power move. Doubling was too much. |
| Power moves | They need weight: more than one hit, trails, a big flash, a shockwave, a harder knockback. |
| Hits per power move | Vary them. Some land several hits, but one big zap beat three small ones for Caffeine Rush. |
| Screen shake | Save it for the heaviest landing. Special Delivery shakes when the crate lands, not when the van drives through. |
| Kicks and body moves | Keep them simple and natural: a nudge, a step, one clear kick. Flicking a can over the head and heading it looked wrong. |
| Unclear props | If a prop isn't recognized, swap the idea for something tied to the character's own prop. A pillow didn't read; a giant version of Night-shift's can did. |
| Job link | A move must come from what the character does, not just share a theme with it. A dango skewer and a tea dragon didn't say "matcha"; a bamboo whisk and a pouring kettle did. |
| Repeating a beat | Once is often enough. Flytrap went from two bites to one, and Bombs Away from three bombs to one big one. |
| Hat as shield | Pulling the hat down did not read as blocking. Taking it off and holding it out tilted did. |

## Working conventions

These are Claude's defaults behind the approved sprites. They can change if a sprite needs it, but change them for the whole set.

- **Outline:** 1px, near-black navy `ink`, around every body part and held prop. Small effects (steam, music notes) have no outline.
- **Colour:** flat fills only. No gradients, dithering, anti-aliasing or partial transparency. Shading is at most one darker strip, like the row along the bottom of Clawd's body. Stills use about 5 to 15 colours.
- **Shared palette:** reuse a named colour before adding one.
- **Ground line:** the bottom outline sits on row 39, the last row. Fliers such as Rocket hover above it.
- **Canvas:** nothing is cropped, including at the extremes of an animation.
- **Silhouette:** each type is recognizable from its outline and headgear or prop, at 2x scale as well as large.
- **Backgrounds:** check on light green `#cfe6b8` and dark `#20263f`. White steam vanished on the light one, so steam is blue-grey.

### Palette

Shared by all three families:

| Name | Hex | Name | Hex | Name | Hex |
|---|---|---|---|---|---|
| `ink` | `#0b0d1c` | `skin` | `#d97757` | `shade` | `#b9512a` |
| `white` | `#fbf7ec` | `cream` | `#f3dfb0` | `brown` | `#5b3018` |
| `tan` | `#a5672f` | `green` | `#1f6b3f` | `grey` | `#8d93a3` |
| `dark` | `#474b5c` | `purple` | `#8a3ffc` | `gold` | `#f2b51d` |
| `yellow` | `#ffd60a` | `orange` | `#ff7a00` | `lime` | `#b6f23c` |
| `red` | `#e0222f` | `navy` | `#2b3a80` | `sky` | `#a9e4ff` |
| `steam` | `#aab6cc` | | | | |

Codex only (`codex.py`):

| Name | Hex | Name | Hex | Name | Hex |
|---|---|---|---|---|---|
| `blue` | `#4b7dff` | `bdark` | `#2f57d6` | `cyan` | `#4df3ff` |
| `coat` | `#2e3040` | `teal` | `#12b5a2` | `beam` | `#fff3a0` |
| `card` | `#cf9654` | `bar` | `#00b4e6` | `meter` | `#1fc24d` |
| `can` | `#7be021` | | | | |

Spark only (`spark.py`):

| Name | Hex | Name | Hex | Name | Hex |
|---|---|---|---|---|---|
| `sblue` | `#1278ff` | `sred` | `#ff3b30` | `syel` | `#ffd60a` |
| `sgreen` | `#22d653` | `matcha` | `#8ae01f` | `deep` | `#175c33` |
| `mint` | `#1df2bd` | `hat` | `#7a22b8` | `silver` | `#c3c8d4` |
| `panel` | `#6ecbff` | `straw` | `#f0cf6b` | `weave` | `#c9962f` |
| `pot` | `#c8623a` | `bloom` | `#ff7ab8` | | |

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

### Clawd attacks

| Type | Quick | Power | Shield |
|---|---|---|---|
| Barista | Espresso Shot: flicks a blob of coffee | Boil Over: the mug boils, then a coffee wave | Steam Screen: wall of steam, then a puff |
| Headphones | Sharp Note: nods and a note flies like a dart | Bass Drop: jumps, lands, square shockwaves | Noise Cancelling: purple barrier, then a pulse |
| Detective | Close Inspection: lunges and jabs with the glass | Burning Clue: gathers sunlight, fires a beam | Undercover: swaps hands, blocks with his hat, then a spark |
| Hard-hat | Wrench Toss: boomerang wrench | Wrecking Ball: tugs a chain and a ball swings in | Brick Up: brick wall, then knocks one brick out |
| Rocket | Booster Bump: rocket-powered shoulder charge | Twin Launch: two rockets, one-two slam | Retro Burn: exhaust makes a wall of flame, then a fireball |
| Scholar | Paper Cut: tears out a page and hurls it | Heavy Reading: hurls the closed book | Hardcover: hides behind the book, then a spark |

## Codex's body

OpenAI's blue cloud companion, with a dark screen for a face. Sizes are fills, as above.

- **Head:** a 26x16 cloud with its top at y=11, two bumps and a notch between them. If headgear hides most of the notch, fill it in: Gamer's looked like a line on his forehead.
- **Face:** a 16x8 `ink` screen with `cyan` eyes. They are 2x4 when open, and can be shut, half, wide, happy or a focused line.
- **Body:** 12x8, starting 7px in from the head's left edge.
- **Feet:** two, each 4 wide, in darker blue. They never move in the idle loops. In attacks they take small real steps: planted for wind-ups and throws, front foot out on a lunge, both off the ground in a jump, and a crouch on landing.
- **Hands:** about 3x3, in body blue. Sleeves take the colour of the clothes.
- **Bob:** only the head and headgear bob. In attacks the head may also lean up to 3px, leading the wind-up and the strike. The cloud never changes shape.

| Type | Role | Look | Idle loop |
|---|---|---|---|
| Night-shift | Caffeinated | Purple hoodie, energy drink, one sleepy eye | Nods, sips, then jolts awake |
| Gamer | Focus | Green headset with a mic, white controller seen from the back | Leans with the action, then celebrates a win |
| Tracer | Debug | Beanie, dark jacket, flashlight | Sweeps the beam and spots a bug |
| Janitor | Refactor | Teal cap and overalls, broom held in both hands | Sweeps, leaning into each stroke |
| Courier | Ship | Red cap, cardboard box with a label | Tosses the box and catches it |
| Scientist | Research | Lab coat, goggles pushed up, green flask | Watches the bubbles, then it sparks |

### Codex attacks

| Type | Quick | Power | Shield |
|---|---|---|---|
| Night-shift | Kick the Can: rolls the empty out from behind, then boots it | Caffeine Rush: chugs the can, dashes in, one huge zap | Family Size: a giant can takes the shot, then sprays fizz |
| Gamer | Rapid Fire: three pixels from the controller | Block Drop: two giant blocks lock together and clear | Pause: two pause bars block, then a play button fires |
| Tracer | Breakpoint: slings a red stop disc | Bug Swarm: three bugs charge, then a big one leaps | High Beam: a wall of light, then a flare |
| Janitor | Dust Bunny: sweeps up a bunny that hops over | Twister: spins the broom into a tornado | Wet Floor: a warning sign blocks, then a soapy slick |
| Courier | Surprise Package: a boxing glove on a spring | Special Delivery: a van drives through, then a crate lands | Return to Sender: catches the shot in the box, mails it back |
| Scientist | Bubble Trouble: one big bubble | Chain Reaction: the flask erupts, then a mushroom cloud | Crystal Growth: ice crystals block, then shards fire |

Night-shift's empty can stands on the floor, so it stays put when he moves. When a move uses it up, another rolls in before the end.

## Spark's body

The Antigravity character; "Spark" is a placeholder name. A four-point star with curved-in sides.

- **Star:** by default it reaches 17px sideways and 15px up and down from its centre. It may shrink to about 14x13 to make room for a large prop.
- **Colours:** red top, yellow left, a green stripe at the lower left, and blue for the rest. Keep the eyes fully on blue where possible.
- **Eyes:** 2x5 `ink` blocks, 8px apart.
- **Hands:** two blue mitts, about 3x3. The star's points are not hands.
- **Feet:** two small blue squares floating below. Pilot has none, because he is riding.
- **Hover:** the whole body rises and falls by up to 2px, and the feet follow by half as much.
- **In attacks:** the star glides instead of stepping. Its top tip leans up to 3px, back for a wind-up and forward for a strike, while the bottom tip stays put and the feet trail behind. It never changes size or colour.
- **Weight:** the feet normally hover. They press onto the floor only for heavy beats: a stomp, a braced block or a big recoil.
- **Reach:** hands stay within about 6px of the star, because there is no arm to join them. The body glides to cover the rest.
- **Pilot:** he never leaves the plane. It pitches by shifting columns, and only makes full turns in Loop the Loop. It may leave the scene only in his power move.
- **Ears:** headphones don't suit this shape, because the side points are where ears would be.

| Type | Role | Look | Idle loop |
|---|---|---|---|
| Matcha | Caffeinated | White headband, tea bowl in both hands | Hovers, then takes a long sip |
| Boombox | Focus | Big silver boombox, happy eyes | Bounces while speakers pulse and notes rise |
| Probe | Debug | Goggles, scanner with a mint beam | Scans up and down, then finds a bug |
| Gardener | Refactor | Woven straw hat, potted plant, red-handled shears | Snips twice, then the plant blooms |
| Pilot | Ship | Yellow propeller plane, goggles, red scarf | Propeller spins, scarf flaps |
| Astronomer | Research | Purple wizard hat, gold telescope | Telescope tilts, stars twinkle |

### Spark attacks

| Type | Quick | Power | Shield |
|---|---|---|---|
| Matcha | Whisk Fling: froths the tea, then flings the whisk | Tea Time: tips the bowl, and a giant kettle pours on the opponent | Singing Bowl: the shot rings the empty bowl, and the sound hits back |
| Boombox | Eject: a cassette pops out and gets swatted across | Max Volume: each stomp raises an equalizer bar, the last off the scale | Disco Ball: a mirror ball blocks, then throws its lights |
| Probe | Target Lock: a red target locks on, then one pulse | Orbital Strike: signals the sky, and a huge beam comes down | Decoy: a hologram of him takes the shot, then charges |
| Gardener | Quick Trim: swoops in and snips | Flytrap: roots tunnel across, and a giant flytrap bites once | Sunflower: a giant sunflower blocks, then spits seeds |
| Pilot | Corkscrew: dives in and drills with air | Bombs Away: flies out of the top and drops one enormous bomb | Loop the Loop: blocks with the plane's belly, loops, then blows a gust |
| Astronomer | Home Run: bats a falling star with the telescope | Black Hole: a dark speck swells, then collapses | Moon Phase: a full moon blocks, then its crescent spins off |

A bamboo whisk needs a rounded bell of fine tines. Flat ends looked like a paintbrush, and spread tines like a skeleton hand.

Dropped ideas, so they aren't suggested again: Synth and Archivist (Codex); Radio, Earbuds, Satellite and Launch (Spark). Dropped attacks: Dango Dart and Tea Dragon (Matcha).

## How a sprite is built

The generator is `tools/art/draw.py` (Python 3 with Pillow). It holds the shared drawing code and Clawd; `codex.py` and `spark.py` hold the other two families. It is an art tool only: the game never runs it, so the zero-dependency rule still holds.

A sprite is a stack of layers painted back to front. Rectangles are `(x, y, width, height)`.

- `part(colour, *rects)` paints a shape and its 1px outline over whatever is below. Use it for bodies, clothes with edges and held props.
- `dot(colour, *rects)` paints flat pixels with no outline. Use it for markings, eyes and effects.
- `clawd()`, `eyes()` and `arm()` draw Clawd's shared body; the `Codex` and `Spark` classes do the same for theirs. The `join` setting on `arm()` reopens the outline at the shoulder, so the arm looks attached.

To make a hand hold something, paint the body, then the prop, then the arm, so the fist overlaps the prop.

### Idle loops

- Each sprite function takes frame settings such as `bob`, `steam` or `pose`. `IDLE` lists `(milliseconds, settings)` for each frame, and the first frame is the still.
- `bob` moves Clawd down 1 or 2px and shortens the legs to match, so the feet stay on the ground.
- Current loops have 8 to 24 frames and last 1 to 5 seconds. Blinks last about 120ms.
- Keep movement to a pixel or two. Save bigger actions for one short moment in the loop.

### Attack animations

- **Canvas:** 120x64. The 40x40 sprite sits at (40, 24), so the ground is still the last row, and flipping the frame mirrors a fighter about its own centre. Drawing code keeps the 40x40 coordinates: x runs -40 to 79 and y runs -24 to 39. Nothing may be cropped, except things that enter or leave the scene, such as Pilot's plane.
- **Length:** quick 1140ms, power 1550ms, shield 1180ms, to match the live game. The hit lands at about 64%. A move may set its own `total` when it needs more time (Twin Launch 1900ms, Undercover 1440ms). Codex power moves run 1850 to 2150ms, and Spark's 2100 to 2550ms.
- **Start and end:** the first and last frames are the approved still.
- **Reach:** fighters stand 111px apart, centre to centre. Lunges go up to about 30px, and an effect covers the rest of the gap.
- **Files:** `tools/art/moves.py` has the shared code: `Stage` (the big canvas), `place()` (turns a rigid prop and redraws its outline), `Fx` and `burst()` (effects). `clawd_moves.py`, `codex_moves.py` and `spark_moves.py` have the moves. `Actor` in `codex_moves.py` draws the Codex body on the big stage, with steps, crouches and head leans; the one in `spark_moves.py` draws the star, with leans and trailing feet. A new family needs `<family>_moves.py` with `STILL` and `MOVES`.
- **Turning props:** 0 and 90 degrees are clean, and 45 is usually fine. Other angles look ragged on small or textured props, so use them only for a passing frame. Keep round parts, such as the lens, unturned and move them instead.
- **Falling objects:** aim them at x 131, the opponent's centre. Shots from the side land at x 120, the near edge.
- **Contrast:** outline white flashes in ink, and use `tan` rather than `brown` for small coffee drops. Check on both backgrounds.

Commands:

- `python3 tools/art/moves_build.py <family>` writes to `art-candidates/moves/<family>/` and checks size, alpha, first and last frames, length and cropping. Add an output folder to write somewhere else.
- `python3 tools/art/moves_page.py <family> <round> [type.slot ...]` builds `art-candidates/<family>-moves-<round>.html`. Name moves to show only those. An optional `art-candidates/<family>-notes-<round>.json`, keyed by `type.slot`, says what changed.

Once a family is approved, build it into `assets/sprites/<family>/`:

- `<type>.<slot>.png`: the character frames, 120px each
- `<type>.<slot>.fx.png`, `.fx2.png`, `.ret.png`, `.trail.png`, `.impact.png`, `.impact2.png`: projectile, a second projectile, its trip back, its trail (smoke, or the coils of a spring), and the impacts. Only the ones a move needs.
- `moves.json`: per type and slot, the frame times (`ms`), when the effect leaves (`launch`), lands (`hit`), returns (`back`) or is blocked (`block`), its start position and path, and each strip's `[width, height, frames]`

A `volley` move lists its shots, each with its own strips (`fx`, `imp`), `launch`, `hit`, `start`, `end`, `push` and optional `shake`, `arc`, `hops`, `ease`, `stay`, `through`, `behind` and `at`. A `punch` move holds at full stretch for `hold` ms and is home at `back`. A shot with no `fx` only plays its impact strip, and `pace` sets that strip's ms per frame; this is how things that grow on the spot work (equalizer bars, orbital beam, flytrap, kettle, black hole). `absorb` means the blocked shot is swallowed instead of bouncing off.

How each `path` moves (fly, ground, beam, swing, shots, volley, punch) is worked out in `scene()` in `moves_page.py`, which is the reference for adding attacks to the game later.

### Output

`python3 tools/art/draw.py` builds all 18 and writes to `assets/sprites/<family>/`, for each type:

- `<type>.1x.png`: the 40x40 still
- `<type>.png`: the still at 16x
- `<type>.idle.png`: all idle frames side by side, 40px each
- `idle.json`: milliseconds per frame, for every type in that family

Scale by whole numbers with nearest-neighbour only (`image-rendering: pixelated` in CSS).

## Review steps

1. **Stills first.** Draw only the still art for a new character and get it approved. Make its idle loop after that, and review the loop the same way.
2. Look at everything enlarged and at game size, including the frames of each loop. Fix problems before showing them.
3. Check by script: every frame is 40x40, alpha is only 0 or 255, and standing characters stay on the ground line.
4. Build a local HTML page showing each still or loop large and at game size, with Keep, Redo, notes and Copy my picks. `python3 tools/art/review_page.py` builds one with all 18 at `art-candidates/idle.html`, which is gitignored.
5. Maverick marks each sprite. Apply the notes and repeat until all are kept.
6. For attacks, show the exchange against a stand-in opponent, from both sides. In later rounds show only what changed or is undecided, and confirm by checksum that kept moves did not change.
7. Add any new style decision to this file.

Commit approved sprites together with the code that draws them. Before a big revision, copy the previous set into `art-candidates/` so the two can be compared.

## Knockout and compacting

Drawn for the 3v3 fights. `tools/art/states.py` has the three starters and the shared helpers; `states_clawd.py`, `states_codex.py` and `states_spark.py` have the other 15. Run `python3 tools/art/states.py` (add family names to build only those) to rebuild `<id>.ko.png`, `<id>.compact.png` and `states.json` in each family's folder. Frames are 120x64, like the attack strips.

- **Status:** Maverick approved the three starters (Barista, Tracer, Astronomer) on 2026-12-23. The same day Maverick approved the other 15, after Detective's knockout and the resting poses of Courier and Scientist were redrawn from review notes.
- **Knockout:** plays once in about 1.7 seconds: hit, fall, settle. It is comic, never gory, and its last frame can be held or faded out.
- **Compacting:** the agent just rests: sitting, lying down or relaxing, in a loop of about 3.5 seconds with almost no movement. Maverick decided this on 2026-12-23, because an agent busy doing something would distract from the fight. Slow breathing of 1px is enough. No props in use, nothing flashing, and no X eyes, so resting never looks like a knockout.
- **Turning bodies:** a whole body may tumble through the air. Its outline is redrawn after each turn, and X eyes are drawn afterwards so they stay crisp.

Lessons from drawing the set of 18. Like the working conventions, these are Claude's defaults, not decisions by Maverick:

- **Width:** in a fight, teammates stand close behind and the opponent stands 111px ahead. Keep a held knockout frame within about x -17 to 61 and a resting pose within about x -10 to 57, with loose props close to the body. Tall props go in front; only low ones go behind.
- **Turned stars:** copying a finished star's pixels at an angle blunts its points. `spun()` in `states_spark.py` works out the shape afresh instead. Hold a star at about 25 degrees: at 45 it reads as a square cushion, however cleanly it is drawn.
- **Lying down:** don't put an upright head on a Codex body that lies sideways on its back. Maverick turned that down for Courier and Scientist on 2026-12-23, because the head looks bent at 90 degrees. Sit the agent up with the head above the body, or lay it on its front with its chin on its hands, as Tracer does. A head on its side is taller than the body, so it is kept for Night-shift's collapse.
- **Resting silhouette:** keep the headgear on. Hard-hat sitting on his helmet and Gamer with his headset round his neck were both hard to recognize at game size.
- **Speed:** a spin turns up to about 80 to 90 degrees per frame. Falls may be fast, but add an in-between when something changes shape (Scholar's book half open) or crosses the scene (Courier's box).
- **Variety:** compare all 18 last frames side by side at 2x. Two agents of one element are the likeliest to share a joke.

| Type | Knockout | Compacting | Approved |
|---|---|---|---|
| Barista | Not a Drop: flips onto his back, and the mug lands on his feet without spilling | Coffee Break: legs tucked under him, mug on the floor | Yes |
| Headphones | Dropped Beat: totters, tips onto his side, and then his notes drop out of the air | Low Volume: sits with his legs stretched out | Approved |
| Detective | Last Clue: drops into the splits, and his glass lands on the floor next to him | Off Duty: legs tucked in, hat tipped low, glass on the floor | Approved |
| Hard-hat | Nailed It: his own wrench hammers him into the floor like a nail | Tools Down: sits with his legs out, helmet on, wrench on the floor | Approved |
| Rocket | Late Chute: the rockets cut out, he drops, and then his parachute opens | Grounded: sits between his parked rockets, arms over them | Approved |
| Scholar | Overbooked: his book loses some pages and lands open on his head like a roof | Between Chapters: eyes shut, closed book in front of him | Approved |
| Night-shift | Caffeine Crash: sways, then folds up with his bottom in the air | Power Nap: hugs his knees with his hood up, cans on the floor | Approved |
| Gamer | Out of Lives: lands flat on his back, the controller drops onto his belly, and his last heart breaks | On Pause: sits back on his hands, headset on, controller off beside him | Approved |
| Tracer | Lost Signal: the screen cuts out like an old TV, he slumps, and a bug escapes onto his beanie | Sleep Mode: lies on his front, chin on his hands, flashlight off | Yes |
| Janitor | Slip Hazard: slips on his own wet floor, and the warning sign lands too late | Break Time: cross-legged, cap low, broom on the floor | Approved |
| Courier | This Way Up: a big box drops over him upside down, and his cap lands on top | Off the Clock: naps behind a big parcel, chin on his folded arms | Approved |
| Scientist | Frozen Solid: his flask tips over him and freezes him in a block of ice | Lab Coat Blanket: sits wrapped in his coat, goggles on like a sleep mask | Approved |
| Matcha | Oversteeped: flips over and lands head first in his tea bowl | Tea Ceremony: sits on a floor cushion, bowl beside him | Approved |
| Boombox | Tape Jam: the boombox spits out its cassette, and he slumps over it as the music flatlines | Off Air: sits with one arm on his switched-off boombox | Approved |
| Probe | Fault Found: spins, keels over, and his own scanner marks him with an X | Feet Up: leans back, hands behind his head, scanner on the floor | Approved |
| Gardener | Planted: lands point first in the soil, and daisies come up around him | Siesta: sits under his hat, plant and shears on the ground | Approved |
| Pilot | Propeller Hat: noses in, bounces flat, and the propeller lands on his head | Layover: naps in the parked plane, goggles pushed up, scarf hanging | Approved |
| Astronomer | Fallen Star: tumbles down, his hat lands back on him, and stars circle | Stargazer's Nap: sits with his eyes shut, hat hung on the upright telescope | Yes |

## The game around the fighters

Pages have one look, so a new part should use what is already there. The colours are variables at the top of `client/style.css`.

- **Background:** a night-blue honeycomb, because SwarmBrawl is about a swarm. `client/art/backdrop.js` draws one small tile and the stylesheet repeats it.
- **Panels:** cream, with a dark outline and a hard shadow below. Corners are square, and nothing is blurred.
- **Gold:** the one thing to press next. Other buttons are cream.
- **Moves:** Quick is blue, Power is gold and Shield is green, on buttons, in the reveal, in the list of rounds and in the guide.
- **Drawings:** `client/icons.js` has the bee, shields, coins, badges and menu signs as rows of letters, one letter a pixel. There are no image files to load.
- **The bee:** an angry bee with two boxing gloves. The gloves are drawn apart, so that they can punch.
- **Badges:** a cell of the honeycomb in bronze, silver, gold, platinum or diamond, by how many coins the badge pays. Grey until it is earned.
- **Valleys:** `client/art/arenas.js` gives the valley new colours for each league. Change the valley in `field.js`, and all six change.
- **Movement:** pages, dialogs and buttons move for less than a third of a second. Nothing moves for people who ask their system for less motion.
- **Letters:** headings, buttons and the lines of a fight use the pixel font `client/bits.ttf`, which has only capital shapes. `tools/art/font.py` holds the punctuation as rows of `#` and writes it into the font. A sign the font doesn't have shows up thin, in another font. Add it there.

## Stages

Every fight takes place in one of the stages in `client/art/stages/`, one file each, drawn with the pen in `pen.js`. A good stage has one big idea that you recognize at a glance, and a skyline no other stage has.

- **The picture is 400x200.** Rows 0 to 149 are the scene. Rows -50 to -1 are more sky, and only phones show them.
- **Fighters stand on two platforms**, with their feet near row 124 and their middle at columns 115 and 285. Platforms belong to the place: a hoverpad, a tree stump, a coin.
- **Keep it calm behind the fighters.** Rows 75 to 125 around both platforms need colours that a fighter stands out from, and nothing small that moves. The top right corner is covered by the other player's hidden pick.
- **Move something in each layer:** far, middle and near. Slow and big looks better than fast and small.
- **Never flash.** Three flashes in a second can harm people. `stages.test.js` checks this. Make lightning rise and fade over several frames.
- **Look at it** with `node tools/draw-stages.js <folder> <stage>`, at more than one moment, and then in a real fight on a phone-sized window.

## Emotes

The ten faces that players send each other in a fight are the SwarmBrawl bee, drawn in `client/art/emotes.js`. Their sounds are in `client/audio/effects.js`. Two looks were tried: a large head alone, and a head with gloves and a striped tail. The second won, because the head alone looked like any smiley with antennae.

- **32x32 pixels.** That gives whole pixels at both sizes they are shown at, 2 for each at 64 and 5 at 160.
- **One gag each**, told with the whole bee: the head squashes and stretches, the antennae show the mood, and the gloves do something.
- **Readable from the first moment.** What happens once, such as the falling sunglasses, takes less than half a second. The loop then starts after it (`from`).
- **Eyes and mouth stay free.** Raised gloves stop below or beside them. A glove over an eye made the angry bee unreadable.
- **Outline:** dark around the bee and what it holds. Tears are outlined in blue, stars in dark gold, and confetti and Z's have none. The antennae are brown, because dark ones vanished on dark blue.
- **The edge of the picture:** the bee never touches it without its outline, which `emotes.test.js` checks. Tears, Z's and confetti may leave.
- **Shapes that said something else:** steam from both antennae at once looked like bear ears, arched antennae like a cat's, and a smiling lower jaw made the shocked bee look happy.
- **Sounds** last a second at most and are as quiet as the other small effects, since players can send many. They follow the picture where they can: the fists land with a thump, and the glasses with a click.
