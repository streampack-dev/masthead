# masthead

The masthead animations for [bytecode.news](https://bytecode.news), for any front end.

**See them:** <https://streampack-dev.github.io/masthead/> runs every animation at full strength.

bytecode.news is the backend, and its front ends vary: [ui-pudl](https://github.com/streampack-dev/ui-pudl),
[ui-nextjs](https://github.com/streampack-dev/ui-nextjs) and whatever comes next. The animations
live here, written once, in plain JavaScript with no framework and no build step. Each front end
only puts the art on its page and starts the runner.

## The animations

| Name | What it is |
|---|---|
| `ant` | Langton's ant on a grid of cells: one to three ants turn right or left by each cell's state and flip it, a disordered blob for about ten thousand steps, then the diagonal highway. About one run in three is in colour, with a rule of three or more states, each in a paint from the palette. |
| `automaton` | A one-dimensional cellular automaton drawn from the top down, a row a step, scrolling once the masthead is full: elementary rules such as 30, 90 and 110, and three-colour totalistic codes, in paints from the palette, each grown from a single cell anywhere across. A new rule takes over now and then. About one run in three reads its rows as bits, three cells to a block, as `newscience` does. |
| `bats` | October: bats flapping across in loose, wavering flight, now and then a little flock. |
| `boids` | Sixteen fireflies flocking. |
| `bytecode` | The code rain in JVM bytecode: real instructions in hex, now and then one decoded. |
| `chase` | A fast bird and a canine forever after it along the foot of the masthead: skids, a smack into the frame's edge, an anvil, the train. It always pops back up. |
| `circuit` | Fireflies running the traces of a circuit board, moving by SVG alone. |
| `citydefense` | Missile defense playing itself, slowly: trails from above, counter-missiles bursting into rings, cities falling and rebuilt. |
| `deadline` | A writer at a desk on the left, in the jerky style of cutout animation: frantic typing, thinking, coffee, and now and then a head on the keyboard. |
| `digraph` | A directed graph turning slowly in space, nearer points and arrows larger; a dot runs along each arrow. A click adds points where it lands. |
| `drips` | Wet paint in real colours along the top edge, a drip letting go now and then: fast at first, slowing and thickening to a round bead, and staying; now and then a bead falls and spots the masthead lower down. When it's well painted the paint fades and a fresh band gathers. The colours are the paint palette (below). |
| `duel` | Two fencers along the foot of the masthead, lunging, parrying and giving ground, back and forth: no touches, no winner. |
| `eyes` | October: eyes in the dark, opening, blinking, glancing about, and closing again. |
| `firtree` | December: a fir growing at one end, tiers of branches unfolding from the trunk, then trimmed with lights, baubles and a star; the lights twinkle in a wave up the tree, lit bulbs filled and unlit ones in outline. |
| `flowfield` | A slow current drifting across the masthead, like wind over water: faint strokes turning with it, a few motes riding it with short tails, livelier low. |
| `flyby` | A flight in through the solar system, like Voyager 1 in reverse: orbits and planets (far from scale) sweeping past on the way to the sun, then round again. |
| `fractal` | A branching growth tracing round the name, resting when grown, then starting again. |
| `geese` | November: a skein of geese flying a V across the top, each goose beating its wings in step with the wake ahead of it; now and then the leader drops back and another takes the point. |
| `ghostrider` | A wireframe road ahead at a slow cruise, bending and rising gently, hills sliding aside on the bends. For Neil Peart. |
| `ghosts` | October: friendly sheet ghosts drifting and bobbing; now and then one peeks up from below. |
| `grass` | A field of grass along the foot of the masthead, the wind moving through it. |
| `graveyard` | October: a moon with clouds passing, headstones and bare trees, fog, a bat crossing the moon. |
| `gravitywell` | Space as a sheet, a wireframe grid in perspective flown over at the scale of a galaxy: where a black hole sits the sheet drops into a deep funnel, and the bottom drops out as you pass; stars are shallow dimples. |
| `grid` | A composition in the manner of De Stijl: lines of a few weights cutting the masthead into rectangles, a few small blocks in the corners toned in the theme's own tints and a hatching, or, about one run in three, in red, yellow and blue from the paint palette. Now and then a line slides, a region is cut again, or a tone passes to a neighbouring block. |
| `harmonograph` | Two harmonographs either side of the name, taking turns: one slow line drawn by damped pendulums, spiralling inward as they die down, then fading for a new set. About one run in three is drawn in coloured inks from the paint palette. |
| `lander` | A lunar lander flown by its autopilot: a slow descent, short burns, a gentle landing on the pad. |
| `leaves` | November: maple, oak and elm leaves in autumn paints, swinging from side to side as they fall, piling up along the foot; now and then a gust lifts a few. |
| `life` | Conway's Game of Life, reseeded when it settles. About one run in three colours each cell by its age, newborn to old. |
| `lighthouse` | A lighthouse at night on a rocky headland at one end, the sea in lines along the foot, the lamp's beam slowly turning; stars come out and the fog lights as the beam passes. |
| `manger` | Christmas Eve and Day: the stable at one end, still, with the child in the manger, Mary, Joseph, an ox and a donkey; above it the star, its light slowly breathing. |
| `menorah` | Hanukkah: a menorah at one end, the shamash lit and then the night's candles, newest first, their flames flickering. |
| `newscience` | Conway's Game of Life read as bits: every three cells across are an octal digit, drawn as one block in one of eight colours (one bit per colour channel; 000 blank). |
| `nightcity` | A slow flight down an avenue between wireframe towers at night: rows of lit windows sliding past, warning lights blinking on the roofs, a skyline and a flying car far off. |
| `paddles` | Two paddles and a ball, playing itself at an easy pace, scores ticking up to eleven. |
| `pongwars` | Two sides of a field of squares and a ball each, every square a ball touches coming over to its side; the border wanders forever. |
| `pumpkins` | October: a row of jack-o'-lanterns, their candles flickering. |
| `rocks` | Rocks drifting and turning; a small ship turns, fires, and splits them. |
| `signalnoise` | Faint scanlines and a rolling band, with brief bursts of interference. |
| `skyline` | A city at night in outline, windows lighting and going dark one at a time; now and then a shower of faint slanting rain, and rarely lightning off to one side. |
| `sleigh` | December: a full moon among a few stars, and now and then a sleigh and four reindeer flying across it, leaping as they run. |
| `snowfall` | Winter: snow falling on a village and settling as sand does, lying on the gentler roofs and drifting against the walls; it stops, lies, melts, and snows again. |
| `snowflakes` | Winter: snow crystals growing either side of the name by Reiter's hexagonal model, stars, ferns, plates or lace, each with its six arms alike. |
| `solari` | A split-flap board showing the front page's other deks, riffling to the next every so often. |
| `spider` | October: a spider letting itself down on its thread and climbing back up; a cobweb in a corner. |
| `stix` | The C64 claim-the-field game playing itself: a marker cuts into the field, claiming the side without the wandering Stix, hatched. |
| `terrainflight` | Ridgelines rolling toward you from the horizon. |
| `train` | An ASCII-art train running along a track at the foot of the masthead, trailing smoke. |
| `triangles` | A low-poly mesh, breathing: its points drift on small orbits, and now and then a triangle or a few fill faintly and fade. |
| `truchet` | Truchet tiles: quarter-circle arcs winding paths across the masthead, one tile at a time easing round a quarter turn and rewiring them; now and then a glow runs along a path. |
| `turkey` | Thanksgiving Day: a pencil traces round a hand, the thumb for the head and the fingers for the tail, then adds the eye, beak, wattle, wing and legs, as children draw it. |
| `water` | A still surface seen from just above; drops land and their rings spread and cross. |
| `waves` | Low swells seen from a low angle, rolling toward you and cresting softly; they never break. |
| `windfarm` | Turbines along low hills, each turning at its own pace in a wind that rises and falls. |

Some are seasonal: they're picked at random only in their windows of the year (in the visitor's
own time), as `SEASONS` in `src/runner.js` lists them: the October ones above, the November ones, the
turkey on Thanksgiving Day, the menorah at Hanukkah, the December ones, the manger at Christmas, and
the snow from December to February. A window is a month (`10`), a day every
year (`'07-04'`), days every year
(`'12-24..12-26'`, which may wrap the year end), one dated day or range
(`'2026-12-04..2026-12-12'`, for a feast that moves: list the coming years), or a named occasion
from `OCCASIONS` (`'halloween'`), so an occasion's dates are written once. Variants can ask about an
occasion too, with `m.during('halloween')`, or about another day, with
`m.during('hanukkah', date)`.

Thanksgiving (the United States', the fourth Thursday of November) moves too, so
`OCCASIONS.thanksgiving` lists its dates, 2026 to 2030 for now.

Hanukkah moves, so `OCCASIONS.hanukkah` lists its dates, 2026 to 2030 for now; add the years after
that there. Each window runs from the day of the first candle to the day after the eighth night,
since a Hebrew day starts at sundown: the menorah has one candle on the first day, eight on the
eighth, and keeps eight on that last day.

Animations listed in `DRAFTS` (none, for now) are never picked at random: they're still being
worked on, and run only by name and on the demo page.

Animations that run all year weigh 1 when one is picked at random. A seasonal one weighs more the
shorter its window, so a short occasion is seen while it lasts: a month or longer weighs 1, a
week about 4, a single day 30 (`REFERENCE_DAYS` over the window's days). Where several of an
animation's windows are open, the shortest decides, so a lead-up window and the day itself build
to the day. A window may give its own weight instead, `{ when: '07-04', weight: 50 }`. Any
animation can still be asked for by name, and the demo page shows them all year.

On a page running them, `?ambient=<name>` picks one, `?ambientDate=YYYY-MM-DD` picks as on that
day, `?ambientSeed=<n>` replays a run, and `?ambientDebug=1` logs the choice and names the
animation and its seed in the masthead's corner. Only the chosen animation's file is fetched.

## Using it in a front end

1. **Get the files.** The package is `src/`. Releases are published to streampack's Nexus, which
   anyone can read. A Node front end routes the scope there in its `.npmrc`,
   `@streampack-dev:registry=https://nexus.streampack.dev/repository/npm-group/`, and depends on
   `"@streampack-dev/masthead": "^0.2.1"`. A front end serving static files copies `src/` from a
   release (ui-pudl's `just update-masthead` takes the GitHub tag).
2. **Put the art in the page,** inside the masthead, from `art.svg`: a blank SVG holding only the
   shared glow. (A host may draw the same `<svg class="masthead-art">` itself, empty; the runner
   adds the glow when it's missing.) The runner draws the chosen animation into it once that animation has loaded, so
   nothing shows first and is swapped out, and only the chosen animation's file is fetched.
   Without script, with reduced motion, or if the animation fails, the masthead stays blank. The
   art fills its container, so the host places it: a positioned masthead with the art behind its
   text.
3. **Load `masthead.css`, and give it your theme** on the masthead or any ancestor:

   ```css
   .masthead {
     --masthead-accent: var(--accent);
     --masthead-bg: var(--bg);
     --masthead-border: var(--border);
     --masthead-surface: var(--surface-alt);
     --masthead-mono: var(--mono);
     --masthead-strength: 0.55; /* faint behind the name; 1 is full */
   }
   ```

   Some animations are in real colours rather than the theme's: `drips`, `newscience`, `leaves` and
   `automaton` always, the baubles on the `firtree`, and `ant`, `grid`, `harmonograph` and `life` in about
   one run in three, chosen from
   the seed. They use a paint palette, `--masthead-paint-1` to `--masthead-paint-9`, with defaults of artists' pigments (cadmium red,
   cadmium orange, cadmium yellow, sap green, viridian, cerulean, ultramarine, dioxazine violet,
   quinacridone rose) that read at the art's half strength on a light page or a dark one.
   Where the page sets `color-scheme: dark`, the defaults are lifted a little. A host may set any
   of them, like the others, to paint in its own colours:

   ```css
   .masthead {
     --masthead-paint-1: #c0392b;
     --masthead-paint-6: #2980b9;
   }
   ```

4. **Start it** once the art is in the page, and stop it when the masthead leaves:

   ```js
   import { startMasthead } from '@streampack-dev/masthead';

   const masthead = startMasthead(document.querySelector('svg.masthead-art'), {
     deks: () => [...document.querySelectorAll('.more-stories .dek')].map((p) => p.textContent),
     paused: () => drawerIsOpen(),   // optional; the hidden tab pauses it too
   });
   // when paused() would answer differently: masthead.update()
   // when the masthead leaves the page: masthead.stop()
   ```

   The runner sets `data-masthead="<name>"` on the SVG and its parent (or `frame`), and
   `.masthead-paused` while paused, for the host's own CSS. Clicking the masthead pokes the
   animation, if it has a fragment of its own (the automaton flips a cell and grows a pattern
   from it, boids scatter from a hawk, the bytecode rain
   bursts, a tunnel appears in the chase, a surge runs through the circuit, city defense fires
   where you click, paint splatters on the drips and runs, the flow field takes an eddy, the flyby fires a burn, the fractal sprouts a root,
   ghostrider opens the throttle, a gust runs through the grass, a mass drops on the gravity well's sheet, the grid cuts the rectangle clicked,
   a harmonograph's pendulums take a push, the lighthouse swings its beam round to that side, life
   plants a pattern (and newscience the same, in colour), a breath of air bends the menorah's
   flames, the night city banks and a flying car streaks past, signal noise tears,
   the skyline lights windows or calls lightning, the
   Solari board riffles on, the terrain banks, the train whistles, a ripple runs through the
   triangles, the truchet tiles turn round the click, water skips a stone); the frame has
   `data-masthead-poke` while it
   does, for a cursor, say.
   Clicks on links, buttons and form controls in the masthead pass through untouched; a
   masthead that is itself a link home passes `poke: false`. A host serving the variant files
   under its own addresses (fingerprinted, say) passes `variants: { name: () => import(url) }`.
   `src/index.d.ts` has the full options.

## Writing an animation

Add `src/variants/<name>.js` (name in a-z, 0-9 and -) and its line in `src/variants.js`:

```js
export default function name(layer, m) {
  // layer: an empty SVG <g> in the 1200 x 320 viewBox, stretched to the masthead.
  // m.width, m.height: 1200 and 320.
  // m.el(tag, attrs, parent): makes an SVG element in parent (default layer).
  // m.pulse: 'url(#masthead-pulse)', the glow fill. Classes .masthead-spark (a solid dot in the
  //   accent) and .masthead-trace (a faint line) give the theme's colours.
  // m.seed(): the run's seed, the same on every call. Take randomness from it, so a run replays.
  // m.stretch(): how many times wider than tall one unit is drawn, as the masthead is now (1 at
  //   the art's own 1200 x 320). The art is stretched to fit, so text drawn with
  //   scale(1 / m.stretch(), 1) keeps its shape; read it as you draw, since it changes on resize.
  // m.deks(): the front page's other posts' deks, as the host gives them. Maybe none.
  // Build the elements here, once. Return { step(n, time) { ... }, interval: ms } to be called
  // every interval ms (24 by default) with the step count and the clock, moving what was built;
  // or return nothing if it's still, or animates by SVG or CSS itself.
  // Optionally add poke(x, y, n, time) to that, called when the masthead is clicked, with where
  // in the 1200 x 320 and the step count and clock: a fragment of the animation's own, played
  // out over the steps that follow.
}
```

Animations use no libraries and draw only into their layer. Colours come from the classes above
or from rules on `.masthead-<name>` in `masthead.css` using its `--_accent`, `--_bg`, `--_border`
and `--_surface`, never fixed values, so they follow each site's theme. An animation in real
colours takes them from the paint palette, `--_paint-1` to `--_paint-9`, by class: `drips` has
its own, and the others use the shared `masthead-paint-fill-<n>` and `masthead-paint-stroke-<n>`
at the foot of `masthead.css`, so a site can still change them. An animation that keeps clear of
the name, or fades behind it, takes the name's area from `src/name.js`: an ellipse at the centre,
with a scale for a wider or narrower gap. Add tests in
`test/variants.test.js`: the fakes in `test/fake.js` run a variant without a browser.

## Working on it

```sh
just test      # node:test, no dependencies
just coverage  # the same, with Node's coverage table (target 70% of lines, not enforced)
just demo      # the demo page at http://localhost:8642
```

`just release` (or `just release minor`, `just release major`) bumps the version in
`package.json`, commits, tags `vX.Y.Z`, pushes `main` and the tag together, and publishes the tag
to Nexus (`just publish X.Y.Z` retries a publish). It runs only from `main`, up to date with
`origin/main` and clean, and changes nothing otherwise. `just full-release` is the same thing, under
the name the other streampack projects use for their whole release (which there also commits and
pushes the version). A front end moves to a release when it's
ready; a change to what `m` offers or what `startMasthead` takes is a minor version before 1.0,
and front ends follow it in turn.