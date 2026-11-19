# Architecture

Vite, React 19 and TypeScript. No router, no server, no runtime data fetching
beyond the app's own static files. The globe is three.js with hand-written
shaders.

## The shape of it

```
src/
  App.tsx                 AppShell + the overlay sheets, inside one state provider
  components/
    AppShell.tsx          one layout for every screen: globe, reader, timeline
    Reader.tsx            the side panel; BottomSheet.tsx is the narrow-screen dock
    EventPanel.tsx        an event; RegionHistoryPanel / PolityPanel for selections
    Timeline.tsx          the timeline bar; MobileTimelineRail.tsx its compact form
    MapView.tsx           the old flat map, kept only as the fallback without WebGL2
  globe/
    Globe.tsx             React wrapper, lazy loaded with everything below
    engine.ts             render passes, data in, picking, labels, flights
    camera.ts             orbit camera, free-area lens shift, smooth zoom-and-pan
    controls.ts           grab, fling, pinch, twist, tilt, wheel-to-cursor
    tiles.ts              quadtree tile selection and streaming
    atmosphere.ts         transmittance table and the scattering GLSL
    shaders.ts            every shader
    overlay.ts            territory fills into the offscreen target
    lines.ts, mesh.ts     screen-width lines and sphere-hugging fills
    labels.ts             DOM labels, culled and packed each frame
    stars.ts              the catalogue, precessed to the year
    world.ts              the world layer, asked questions by year
  lib/
    useAppState.ts        ALL app state, exposed through context
    useViewport.ts        which way the reader docks (viewport, never user-agent)
    resolveControl.ts     folds control deltas into state per event
  data/
    events/*.ts           13 authored era modules, the source of truth
    events/generated/     built from them, never hand-edited
    world/regions/*.ts    the world layer, authored by region
    world/horizon.ts      how far the Mediterranean world could see, and when
    world/generated/      compiled by npm run build:world
    regions.json          72 Roman regions, land-clipped (picking, outlines)
    regions-globe.json    the same partition carved from unclipped seeds, plus
                          the inland borders between regions
public/
  earth/                  imagery tiles (npm run build:earth)
  sky/stars.bin           the star catalogue (npm run build:sky)
```

## One state, one shell

`useAppState()` owns everything: the current event, tour, selection, filters,
reading depth, overlays. `AppShell` is presentation over it. On a wide screen
the reader docks at the side; on a narrow one it becomes a bottom sheet. The
components are the same, so a tour's position or a selection survives a window
being resized across the line.

## The globe, frame by frame

1. **Territory, into an offscreen target.** Every fill is drawn in screen space
   with the same camera, into an RGBA target with a stencil buffer. The Roman
   corpus draws first and writes 3 to the stencil wherever it has a status. The
   world layer draws only where the stencil is below 2 and writes 2, so the
   corpus always wins. Among world polities the first drawn wins an overlap, so
   they're drawn in a fixed order: great powers before lesser ones, states
   before peoples, held land before claimed reach. World borders draw anywhere
   below 3.
2. **Space.** A full-screen pass for the Milky Way, then the stars.
3. **The planet.** The tile quadtree is walked each frame: a tile splits when
   its texels would cover more than about a pixel, and tiles past the horizon
   or outside the frustum are skipped. Every patch draws with the deepest
   texture already loaded, scaled to a quarter or a sixteenth as needed, so the
   globe never shows a hole while tiles stream in. The fragment shader reads
   the territory target at its own pixel and lays the colour into the land
   (masked by the water channel of the terrain tile), applies the knowledge
   veil, lights the result with exaggerated relief, adds the sun's glint on
   open water, and finally the haze between camera and ground.
4. **The sky and the lines.** A full-screen pass ray-marches the limb for
   pixels that miss the planet. Borders, outlines and journeys are drawn on
   top with widths in screen pixels, encoded for display as the passes before
   them are (the world borders, which go into the territory target, stay
   linear).
5. **Names** are DOM text, positioned each frame, faded at the limb, packed
   greedily by priority and kept clear of the chrome. The corpus regions are
   named for Roman provinces, which is wrong before there was a province, so a
   region a rival holds takes its holder's name from the world layer, or a
   plain one from `src/data/regionNames.ts`.

It only renders when something changed: the camera moved, a tile landed, a
fade is running.

## The corpus split

86% of the corpus by bytes is prose, which only the reading panel needs.
`scripts/build-corpus.mjs` splits the era modules into a light index (loaded at
once) and ten per-era prose chunks (loaded on demand, neighbours prefetched at
idle). `generated.test.ts` fails if the generated files drift from the source.

## Control as deltas

Each event stores only what changed. `resolveControl.ts` folds events 0..N to
get the map at N and diffs N-1..N so only what changed flashes. The validators
in `src/data/events/validate.test.ts` pin the resolved state at twelve
checkpoint years against the manifests in `docs/content/`.

## The world layer

Authored by region in `src/data/world/regions/` (twelve modules: 353
polities, 567 places, 210 checkpoint assertions), rules in
`docs/content/WORLD.md`. Each polity is a set of time phases with seed
outlines; places carry name histories and the years they stood; the 69 zones
in `horizon.ts` say when each part of the world became known. `npm run
build:world` clips the outlines to land, finds the stretches of each outline
that are real frontiers rather than coast (stored as their corners only; the
globe densifies lines itself), picks label positions, warns about overlaps and
checks every author's checkpoint assertions ("in 100 BCE, Han China held
Panyu"). `world.test.ts` fails if the compiled file drifts from the source.
`scripts/world-digest.mjs <year>` prints what the app shows in any year.

The horizon becomes a veil: the zones known by the current year are painted
white into a small equirectangular canvas, blurred, and sampled by the
planet's shader, which dims and cools whatever lies outside them. Names of
polities and places outside the known world are held back until you zoom in.

## When things go wrong

- **A lost WebGL context** (a GPU reset, a long spell in a background tab) is
  kept, and when the browser hands it back a fresh globe is mounted in place.
  If it hasn't come back in eight seconds the flat map takes over.
- **A tile that fails** is tried again after 1.5, 3, 6 and 12 seconds and then
  left to its parent's texture. The render loop doesn't spin while it waits.
  If the two whole-planet tiles can't be fetched at all, the flat map takes
  over.
- **A chunk that never arrives** (a flaky connection, a deploy mid-visit)
  falls back to a stand-in: the flat map for the globe, a short note for the
  map, nothing for the menu. Nothing takes the app down.

## Loading

First paint is the shell, the light corpus and React: no three.js, no imagery.
The globe chunk (engine and three.js) loads straight after, then the two
hemispheres of imagery, then whatever the view needs. Prose arrives per era.
The world layer and region geometry ride with the globe chunk.

## Checking it

`npm test` runs the corpus validators (control state pinned at twelve
checkpoint years against the manifests), the generated-file drift tests, the
world layer's checkpoints and drift test, and the globe's maths (projection,
flights, picking geometry). `npx tsc -b` must be clean. Rendering, layout and
input can only be checked in a real browser: headless Chrome through
puppeteer-core renders the globe, `?debug=globe` makes it drawable on demand,
and touch has to be tested with real touch events, since a finger is captured
by the element it lands on and a mouse is not.

## Invariants

- Event `control` fields are deltas, folded in a stable year-ordered sequence.
- The manifests in `docs/content/` are the territorial ground truth.
- Never hand-edit anything under a `generated/` folder.
- The app never imports `src/data/events/full.ts`.
- All colour lives in `src/index.css` `@theme`, and the globe reads it there.
- Event ids are permanent: they are URLs, tour steps and `connects` targets.
- Region geometry is generated only by `npm run build:regions`.
- Docking is keyed on the viewport, never the user-agent.
- The control-audit view (`?dev=audit`) stays behind `import.meta.env.DEV`.
