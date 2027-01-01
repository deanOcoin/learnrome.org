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
    YearCaption.tsx       the big year; CaptionNotes.tsx (lazy) the era's meaning, who ruled
    Opening.tsx           a first visit's card; PreludeLine.tsx (lazy) the film's caption
    TourBar.tsx           a path's bar; PathStops.tsx its list of stops (both lazy)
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
    labels.ts             DOM labels, culled and packed each frame (laid out once first in view)
    stars.ts              the catalogue, precessed to the year (stars.bin, made by
                          npm run build:sky)
    world.ts              the world layer, asked questions by year
    works.ts              roads, routes, walls and works by year; which line a point is on
    card.ts               the words of the card a press on the globe raises
    story.ts              a ruler's story driving the globe (storyTypes.ts: the port)
  rulers/
    roster.ts             every ruler: reign, how they came and went, land, deaths in war
    order.ts              the sorts, the filters, the eras
    view/                 the Rulers sheet and a ruler's page (lazy)
    player/               the story player: the clock, the one loop, captions (lazy)
    stories/<id>/         each featured ruler's story and questions, one chunk each
    offers.gen.ts         the few kilobytes the reading needs (npm run build:rulers)
  stage/
    script.ts             a story as data: scenes, cameras, casts, captions
    timeline/             time to picture, pure; checkStory
    engine/               the three.js stage: cut-outs in 3D, skies, crowds, passes
    kit/                  every drawing, by code, in parts with roles
    styles/               the fifteen looks: a paint and a finishing pass each
    fx/                   fire, smoke, arrows, signs; fx/special for one story's own
    dsl.ts                helpers that keep stories short
  lib/
    useAppState.ts        ALL app state, exposed through context
    address.ts            the address and the history entry: read, planned, written
    watchLog.ts           which stories were watched, where one was left, the pace
    useViewport.ts        which way the reader docks (viewport, never user-agent)
    prelude.ts            the opening film's small store; preludeScript.ts the film as
                          data; preludeRun.ts (lazy) plays it on the globe
    eventPlace.ts         where an event happened, and how far two events lie apart
    resolveControl.ts     folds control deltas into state per event
  data/
    events/*.ts           13 authored era modules, the source of truth
    events/generated/     built from them, never hand-edited
    glossary.ts           the Roman words a reading marks, each with a plain note
    world/regions/*.ts    the world layer, authored by region
    world/horizon.ts      how far the Mediterranean world could see, and when
    world/generated/      compiled by npm run build:world
    works/*.ts            roads, trade routes, frontier walls and single works, with years
    terrain/*.ts          rivers, seas, straits, ranges and deserts by their ancient names
    terrain/generated/    the rivers' courses (npm run build:rivers)
    regions.json          77 Roman regions, land-clipped (picking, outlines)
    regions-globe.json    the same partition carved from unclipped seeds, plus
                          the inland borders between regions
public/
  earth/                  imagery tiles (npm run build:earth); a build puts them
                          under /assets/earth-<set>/, named for their contents
```

## One state, one shell

`useAppState()` owns everything: the current event, tour, selection, filters,
reading depth, overlays. `AppShell` is presentation over it. On a wide screen
the reader docks at the side; on a narrow one it becomes a bottom sheet. The
components are the same, so a tour's position or a selection survives a window
being resized across the line.

A part may still look different on a phone and a desktop where that is simpler
and serves each as well: the phone's timeline sheet says '12 stories' in an
era's heading instead of drawing every coin. Which one shows is keyed on the
viewport (`useViewport.ts`), never the user-agent.

It also knows how the reader got where they are. `arrival` is the index they
came from and the kind of move (a step, playback, a timeline drag, a jump, the
browser's Back, the way back), and `jumpFrom` is that index when the move
covered more than one event: the reader uses it to say what changed on the way.

And it keeps the reader's place. Any move that isn't reading on (a link in the
reading, the timeline, search, a row of a region's history) is a look, and
`away` remembers the event the reader was reading and how far down its text.
It holds through whatever follows, more looks and steps and playback alike,
and ends when the reader is at the place again (`wayBack()`, Escape with
nothing else open, the browser's Back, or arriving there by any move), when
they adopt where they are (`stayHere()`, 'Carry on here'), or when a path
starts or one of its stops is reached. `wayBack()` also closes a region's or a
power's history and brings the globe back. `away` lives in the history entry's
state, beside the scroll position each entry is left at (`restore`) and the id
of the path that was running (`tour`), so Back, Forward and a reload keep the
place, and Back to a look made off a path finds the path still running.
Wherever the reader is and not looking away is their place, with one
exception: the event a first visit opens on, which nobody chose, until it has
been in view four seconds or the reader has moved once.

A first visit (or a link that names no event) starts with `opening` set. The
globe opens on the whole planet rather than the event (`home(true)`), the
reader is folded to its card or the sheet to a peek, and `Opening.tsx` (in the
first bundle, so its room is made before the first paint) offers three ways in
over the planet once the globe has had a moment: 'Start at the beginning' (the
first path, `TOURS[0]`, from its first stop), 'Choose a path' and 'Explore on my
own'; the
shell keeps its height (or, on a short side layout, its width) clear in the
globe's insets and in the globe card's room. While the card is up and the globe
has drawn, `useRomeGrows` (`src/lib/useRomeGrows.ts`; the run itself is
`romeGrowsRun.ts`, a chunk fetched only then) steps an index through `GROWTH`
three times round, then rests on Trajan's map (`GROWTH_REST`). The globe frames
the empire (`frameEmpire()`) and takes the `still` prop: the map changes, the
camera flies nowhere. `src/globe/romeName.ts` writes Rome's name on its land.
The shell hands that event to the globe, the key and the year caption
in place of the open one (`shownEvent`, `shownControl`); the reading,
the address, the timeline and the read log never see it. A pointerdown,
touchstart, keydown (but Tab or Shift alone) or wheel anywhere stops it for
good, even before the card is up, as does the page being hidden part way;
`motionOK()` false means it never starts. The first choice ends
the opening: 'Start at the beginning', a path,
'Explore on my own', Escape, play, any move to another event, a region or a
power selected, a sentence chosen in search, or opening the reading by hand.
The paths dialog (`Landing.tsx`) stays in the first bundle: a press on 'Choose
a path' never waits for it, and it hands focus back to that press when it
closes. The reading then comes back, and if the
event is the one it opened on, the globe turns to it. While it lasts the
opening counts as covered, so no reading time runs and the opening event is not
yet the reader's place. A drag along the
timeline is one look from one place whatever it crosses: its first move
decides the place (`dragAnchor`) and the rest keep it. While the story plays,
steps are playback; any other move the reader makes stops it and is a look. `src/lib/readingPlace.ts` notes the event text's scroll position as it
is read, because the scroller holds a different text while a history is open.
`WayBack.tsx` is the one row that shows all of this.

**What is open, and Back.** On a phone or a tablet the browser's Back closes what
is open over the map before it leaves the entry, the last thing opened first.
Everything that opens
is in one list in `useAppState` (`open`: the sheets by name, `key`, `lens`,
`land:<id>`, `power:<id>`; the rulers and a story beside it, which are in the
address too). Nothing writes history as it opens or closes: `followOpen` runs
once the screen has changed and takes the history to it a step at a time
(`planLayers`), an entry for each thing opened and `history.go` for each closed.
It waits for a sheet that is animating out, so what was opened from it takes its
entry, and for a browser that is refusing writes. The rules that keep it honest:

- One entry for each thing, made after a press. A single guard entry put back
  after each Back does not work: Chrome's Back, and Safari's on an iPhone, skip
  an entry a page added without a press, and the second Back left the site. So
  playback still to take its first step stops at a Back, and one that goes on
  after a story writes over the entry it is on.
- The entries of one event share a `base`. Landing on one with the same base
  only opens or closes something; the event, its text, its path and playback
  stay as they are. Any other landing is a move to another event.
- A move takes the place of the entries that what was open had (`writeMove`), so
  Back from it is the event before, plain. What stays open is written over the
  new event.
- A drag or a play-through under a land's page or the lens moves the event in
  the last entry only. The event's own is put right when it is landed on
  (`mendEntry`).
- Something can close from under the last thing opened (the lens, as a story
  takes the globe). It comes out of the entry on top at once, and out of the ones
  below as Back lands on them (`asShown`, `openOn`): Back never opens again what
  the reader has closed.
- A Back pressed while a sheet is closing already (`sheetClosing`), or that finds
  nothing left to close, goes on to what is under it. One that lands while the
  app's own is still on its way is told from it by its height (`entryHeight`).
- The list is never in the address, so a link opens none of it, and a reload
  closes it.

On a phone on its side the reading steps aside while the time lens is open
(`lensAside` in `AppShell`): hidden, never folded, so its place is kept. Whatever is
opened to be read closes the lens there: a sentence found, a land's page, an entry
opened by name (`opened`, counted in `jumpToEventId`). The arrows, the timeline and
the glass's two years swapped are moves under it.

Where the main pointer is a mouse (`TOUCH` false) only the rulers and a story have
entries, and Back goes through the events under anything else that is open. An
entry for a sheet drops the ones ahead of it, so Forward opened the search again
where it had gone on to the next event. A new sheet is one more `useSheet` and its
name in `SHEETS` (`address.ts`); `history.test.ts` fails for one that keeps a
state of its own under a name it can tell a sheet by (`show…`, `…Sheet`, `menu`,
`list`, `stopsOpen`). No unit test drives the hook itself: that takes a browser.

**The opening's film.** Where motion is welcome and there is a globe, a first
visit's opening begins with about twenty-five seconds of the globe itself
before its card: the hills in 1000 BCE, the founding, the Via Appia drawing
itself to Capua, Hannibal's march, 146 BCE, Trajan's empire, then Parthia, the
Kushans and Han China with the Silk Road across all three. It is a story in the
sense the rulers' stories are. `src/lib/preludeScript.ts` is the film as data
(camera stops, the year at each moment, the captions, two routes, a few marks
and four lands named at the end), pure and unit-tested; `makePrelude().at(t)`
is the frame for a time. Its silk line follows the works' own Silk Road, by the
branch `SILK_WAY` prefers (`trunkOf`).
`src/lib/preludeRun.ts`, a chunk asked for when the globe reports that it has
drawn, hands those frames to the globe through the port a ruler's story uses
(`begin`, `drive`, `end` in `src/globe/storyTypes.ts`), so nothing runs a second
loop; `begin({ works: true })` keeps the roads on the land under it, and they
draw in as its years pass. The first paint carries only `src/lib/prelude.ts`:
the phase (`idle`, `playing`, `landing`, `over`), the caption with the seconds left and the film's
year, each a small store outside React state. `YearCaption.tsx` writes the
film's year into its own nodes, and the caption with its Skip button is
`PreludeLine.tsx`. While it plays it holds the page: everything over the globe
is `inert` (in sight, out of reach), `preludeRun.ts` keeps every key from the
app's shortcuts and every press from the globe, and the first press, key or
wheel brings up Skip (`offerPreludeSkip`), which answers only a press that
began on it or a key. Skip, Escape, the page being hidden or a lost WebGL
context ends it at once and the card comes as it always did (with a finger
still down, only once it has lifted, so the press cannot land on one of the
card's buttons); played to its end, the card rises over Trajan's map
(`useRomeGrows(…, atRest)`) and the globe is the app's again. The card never
waits on the film: if its code has not come four seconds after it was asked
for, if it cannot begin, or if its frames stop being asked for (a watchdog in
`preludeRun.ts`), the card comes without it. The shell refits it when the
window changes (`fitPrelude`). Whatever entry the app has open, it begins on
the first entry's map.

The seconds left come from the same frame as the year. The last shot ends at
the view the globe fits to the room above or beside the card (`empire` on
the port). Along the way `chrome` eases all four edges into place, including
the left edge where the card sits on a desktop. The map's own names come
back once the camera is still and the shell has marked the space they must
leave for the card. While only the
film's names show, a change of year rebuilds none of the map's names.

A returning visitor and `prefers-reduced-motion` never see it. 'Watch
the opening again' in About (`replayOpening()` in `useAppState.ts`) forgets the
visit and reloads at the root: the read marks and the reader's event stay.

The timeline bar draws the whole story on one piecewise scale
(`timelineScale.ts`) with a stretch of it opened up: a `ScaleView {v0, v1, f}`
gives the stretch `v0..v1` the share `f` of the bar and what lies either side
the rest in proportion. `viewToBar()` and `barToView()` are that mapping and
its inverse, in the same module and unit-tested there; `Timeline.tsx` only
turns them into pixels (`x()`, `yearAt()`). The stretch is the open event's era, the path being
walked, an era the reader is looking over, or all of it (`f` = 1, the even
view). The view follows the reader between drags, never during one: a scale
that moves under a held pointer puts the pointer over another event.

Playback is timed from the camera's landing, not from the step: the globe
reports when each flight will land (`src/lib/landing.ts`, a tiny store outside
React state, so reporting it re-renders nothing), and the next step waits at
least the chosen speed, and at least that minus 700 ms after landing.

What a browser remembers between visits lives in small localStorage stores
built on `src/lib/localStore.ts`: the read log (`readLog.ts`, an event counts
after 8 s open with the page visible), recent events (`recent.ts`), how far
each path got (`tourMemory.ts`), and the stories (`watchLog.ts`: those
watched to their end, where one was left, the pace). Every access goes through
`storage.ts`, so private mode just means nothing persists. Nothing leaves the
browser. Every key is registered in `src/security.test.ts` (`KEYS`) and
`ErrorBoundary.tsx` (`START_KEYS`), or 'Forget what I've read' and the start-over
would leave it behind.

Styles that belong to one part of the app (the reader's frame, its content,
the stage, the timeline, the dialogs, the paths) live in `src/styles/<part>.css`,
imported by `index.css`; the tokens and anything shared stay in `index.css`.

## The globe, frame by frame

1. **Territory, into an offscreen target.** Every fill is drawn in screen space
   with the same camera, into an RGBA target with a stencil buffer. The Roman
   corpus draws first and writes 3 to the stencil wherever it has a status. The
   world layer draws only where the stencil is below 2 and writes 2, so the
   corpus always wins. Among world polities the first drawn wins an overlap, so
   they're drawn in a fixed order (`drawOrder` in `world.ts`): great powers
   before lesser ones, states before peoples, held land before claimed reach.
   Picking walks the same order, so a hover names the fill you see. World
   borders draw anywhere below 3. During the opening, gold spreads across
   each new province from the side nearest Rome. The earlier map remains
   visible ahead of the advancing edge. The detailed borders fade in after
   the last advance. This pass can reuse its image while the camera, fills
   and borders stay still, even when new imagery arrives or a route grows.
2. **The planet.** The tile quadtree is walked each frame: a tile splits when
   its texels would cover more than about a pixel (a whole css pixel on a
   phone, which saves about a quarter of the GPU memory), and tiles past the
   horizon or outside the frustum are skipped. A wider margin lets the next
   tiles start loading before they come into view. Every patch draws with the
   deepest texture already loaded, scaled to a quarter or a sixteenth as
   needed, so the globe never shows a hole while tiles stream in. Color and
   relief come as separate images. Over the old world the relief is NOAA's 450 m
   grid, its slopes 512 to a tile (256 elsewhere), because an entry's own view is
   about a kilometer a css pixel. The code knows its tiles without asking
   (`src/lib/earth.gen.json`, written with them), and the two pictures of the
   whole planet are asked for as the globe's code is (`earlyEarth.ts`), since the
   curtain waits for them. The fragment
   shader reads the territory target at its own pixel and lays the color into
   the land (masked by the water channel of the terrain tile), applies the
   knowledge veil, lights the result with exaggerated relief, adds the sun's
   glint on open water, and finally the haze between camera and ground. The
   shader takes four samples along the ray at each vertex and interpolates
   the haze across the patch. Near the horizon and the edge of night, where
   the light changes quickly, it blends in the full calculation per pixel.
   The water's ripple noise runs only from heights where it can show.
3. **Space, after the planet.** The Milky Way (a full-screen pass) and the
   stars sit at the far plane and are depth-tested, so the pixels the planet
   already covers are rejected. The Milky Way's noise is worked out once, at
   start, into a picture of the whole sky in equatorial coordinates
   (`bakeMilky`, 2048 by 1024, one byte a texel), so each frame only looks it
   up. Where every corner of the window falls on the planet, the space and sky
   passes are skipped altogether (`planetFills`). City lights draw next, added
   on top.
4. **The sky and the lines.** A full-screen pass ray-marches the limb for
   pixels that miss the planet; its transmittance table is filled in slices
   before the first frame, so building it never blocks the page. Borders,
   outlines and journeys are drawn on top with widths in screen pixels, encoded
   for display as the passes before them are (the world borders, which go into
   the territory target, stay linear). A polity's border lines are kept per
   polity and phase and joined into one buffer, so a step that changes one
   phase rebuilds one piece. Rome's borders are rebuilt only when some region's
   status changed (`romanKey`); the empire's outer edge is drawn twice, a soft
   wide band under a firm line.
5. **Names** are DOM text, positioned each frame, faded at the limb, packed
   greedily by priority and kept clear of the chrome (the reader, the timeline,
   the phone sheet). Two territory names on one line need a real gap or the
   second is dropped, so neighbors never read as one name; a pinned event
   marker that would cover another puts its name on the other side of its
   point, or a line above or below it, with its mark still on the place. The corpus regions are named for Roman provinces, which is wrong
   before there was a province, so a region a rival holds takes its holder's
   name from the world layer, or a plain one from `src/data/regionNames.ts`.
   The planet is cut into cells of 20 degrees and only the cells on the
   camera's side are visited, each name gated on facing and zoom before it is
   projected. While events are passed quickly the set of names is rebuilt at
   most every 100 ms. Names can step back: when the reader rests on an entry,
   the regions and cities its text names keep their full ink and the rest go to
   0.42 (`setFocus`, fed by `reportNamed` in `src/lib/landing.ts`); a pointer or
   the keyboard on a place link in the reading rings that place and dims the
   others further (`setPoint`; the ring takes no room among the names, so the
   place's own name stays under it). A hand on the globe puts every name back,
   and a story's end applies whatever changed under it.

It only renders when something changed: the camera moved, a tile is ready to
go up, a fade is running. Otherwise the loop parks, with no
`requestAnimationFrame` pending, and anything that changes the picture wakes it.
While the loop body runs it holds its frame handle, so nothing it touches (a
fling's coast reporting a change) can ask for a second frame of its own; one
callback per frame is the rule. A hover is answered against the frame already on
screen.

**Tiles** come from a queue ordered by distance to the view. A job the view has
not asked for in the last 350 ms is dropped before it is fetched, so a flight
doesn't leave a trail of downloads for places already passed; the destination
of a flight is asked for first and held until the camera lands, and given up if
the flight is cut short. At most three new textures go up per frame (the two
coarsest levels always go straight up). The cache keeps what the view uses plus
a little history.

**Fills** for a new year are built a few milliseconds per frame, and the
geometry of fills that faded out is kept for a while, so stepping back and
forth rebuilds nothing. A sphere around each fill lets the renderer skip
those outside the view and those wholly beyond the horizon.

**Resolution adapts** while something moves: a frame counts as slow if it comes
more than 1.6 times later than the device's own best pace (never taken as faster
than 60 fps, so under about 37 fps), or under about 26 fps whatever the pace, or
after more than 22 ms of script. After a net twenty slow frames the canvas drops
half a step of pixel ratio; 300 smooth frames in a row (five seconds at 60 fps)
give half a step back. Only the gap between two clean frames counts: frames that
are slow for their own reasons (textures going up, names being laid out, fills
being built, the first three seconds) and the frame after one don't.

## The corpus split

86% of the corpus by bytes is prose, which only the reading panel needs.
`scripts/build-corpus.mjs` splits the era modules into a light index (loaded at
once) and ten per-era prose chunks (loaded on demand, neighbors prefetched at
idle). `generated.test.ts` fails if the generated files drift from the source.

`scripts/build-pages.mjs` runs at the end of `npm run build` and writes the same
corpus as plain HTML, one page per event at `dist/events/<id>/index.html`, with a
contents page over them (`dist/events/index.html`), a page for an address that is
not there (`dist/404.html`) and a `sitemap.xml`. The pages link the app's built
stylesheet (the policy allows no inline styles) and take their look from
`src/styles/pages.css`, which also sets them dark on white for print. Nothing in
the app imports them. `src/data/events/moved.ts` lists addresses that are no
longer events of their own and the entry each belongs to now; the app's `?e=` and
the reading pages both read it, so an old link still opens the right place.
An entry's page leads into the app with a gold 'See 216 BCE on the globe', a
ruler's with 'Open in the app'. The pages and the app link a web manifest and
icons for a phone's home screen, hence `manifest-src 'self'` in all three copies
of the policy.

The script is in two parts. `scripts/lib/pages.mjs` is the words: functions that
take the corpus, the moved map, the site's origin and the built stylesheet's name
and return every file as a string, with no file work. It refuses an id that is
not lower-case words joined by single hyphens, a site address that is not an
https origin and an output folder outside the project, because each of those is
written into markup or used as a path. `scripts/build-pages.mjs` bundles the
corpus in memory, reads the built `index.html`, and writes what the first part
returns; nothing is written until every page has been made.
`src/data/events/pages.test.ts` imports the first part and renders it twice: from
a small corpus whose every field tries to break out of the markup, and from the
real one (one heading a page, every link names a page that exists, Before and
Next follow the corpus order, the sitemap lists what it should).

## Answers in place

Five additions answer a question where the reader has it, from words already
written, and send them back to Rome after.

- **The evidence mark.** `EventPanel.tsx` opens, under a "Legend",
  "Reconstructed" or "Sources disagree" mark, that entry's own source notes,
  lazily (`src/components/ReaderExtras.tsx`); a validator in
  `validate.test.ts` holds that every such entry has at least one note.
- **The veil answers.** `World.zoneAt` gives the earliest-known zone at a point
  and the globe's card (`src/globe/card.ts`) says its classical name, its modern
  gloss, when word of it arrived and how. `npm run build:world` also writes
  `src/data/world/generated/horizon-events.gen.ts`, the events at which a zone
  first counts as known, small enough for first paint, so the "On the globe"
  box can say "By now word of Britannia has reached the Mediterranean world."
  before the world layer arrives (`src/lib/horizonSaid.ts`).
- **Cities in the text.** `npm run build:corpus` finds, in each entry's body,
  the world places standing that year under the name they bore then
  (`src/lib/cityLinks.ts`, with the rules and the authored exceptions in
  `src/data/cityLinkRules.ts`), and writes them into the prose chunks beside
  the text, so a link arrives with its paragraph and nothing moves after it
  paints. It also writes `src/data/events/generated/city-links.review.md`,
  every match and every name left as a word, for a person to read. A pressed
  city turns the globe and, when the camera arrives, raises the same card a
  pointer would (`GlobeRequest.describe`, `src/lib/globeCard.ts`).
- **Search reads the text.** `src/lib/readingSearch.ts` matches a query
  against the sentences of every entry once the prose is loaded (after three
  letters and a pause, never at idle), and `src/data/terms.ts` points thirty
  Roman words at the sentence where the story itself explains them, each
  phrase tested to occur exactly once. Choosing a row opens the entry as a look
  and marks the paragraph (`src/lib/findTarget.ts`, in memory only).
- **The extent curve.** `src/lib/extent.ts` folds the control deltas into the
  share of Rome's peak held at every event, drawn under "At a glance".

## Rulers and their stories

Every ruler of Rome from the kings to 476, with Philip, Alexander, Pyrrhus and
Cleopatra and an epilogue of two emperors at Constantinople, is a row in
`src/rulers/roster.ts`. The sorts are honest about what they measure: land won
and deaths in war are estimates, each with what it counts, its source and the
modern view, and a ruler with no fair figure sorts last, never as nought.
Thirty-four rulers have a story: a few minutes of animated pictures with
captions, then five to seven questions about what came next.

A story is data (`src/stage/script.ts`): scenes of three kinds (a stage scene,
a beat on the app's own globe, a card of words), each with its captions,
sources and camera, evaluated at a time rather than fired, so the same time
always gives the same picture. Pausing, seeking, chapters, reduced motion and
screenshots all fall out of that. `checkStory` refuses a story the stage could
not play exactly as written.

The stage (`src/stage/engine`) draws a diorama: flat cut-outs, drawn by code,
standing in a real 3D space with a moving camera, so depth is parallax and fog.
Drawings never choose colors: the kit (`src/stage/kit`) draws parts by role
(skin, cloth, metal) and a look's paint decides how they show, one black shape
with scratched lines on a vase, flat colors on a fresco, ink on papyrus. Each of
the fifteen looks (`src/stage/styles`) adds a finishing pass in GLSL over the
whole frame: tesserae, a carved relief, a struck coin, a lit stage. The stage
works in display color throughout and has no loop of its own; it draws when
the player asks (`render(t)`). When a shot uses only the globe, the stage
clears its canvas once, then keeps preparing the next scene. A transition or
a figure drawn over the map brings its passes back.

The player owns the clock and the one frame loop. On a globe beat it does not
call the globe's setters from a loop of its own: it hands the globe a function
(`GlobeStoryPort.drive`) that the globe's own loop asks for a frame each time it
draws, so the one-callback-per-frame rule holds. While a story drives, the globe
takes no input and holds the app's own state; at the end it is handed back
exactly as the app had it, year, lands, journeys, selection and view.

The score reads that same clock. Each row in `src/rulers/player/scores` names
a scene, a piece of music and a level. A note can follow a caption by its index
or a gesture by its time in the scene. Each ruler's theme returns in the last
scene. Ten other movements carry the story between them. The opening film has
its own score in `preludeRun.ts`. The instrumental recordings in `src/music`
were made for LearnRome with OpenAI Sound and edited into themes, loops and
individual notes.

Pressing **Play the story** opens the audio device during the gesture.
The opening film and a direct link wait for the reader to turn music on.
Where the browser supports audio sessions, `listening.ts` asks for media
playback so the score follows the phone’s media volume. A pause, mute or
exit gives the session back. Resuming a story wakes its audio device only
if the reader had music on.
`soundtrack.ts` fetches the recordings for the current passage and the
next few seconds, schedules the notes in Web Audio and fades them out on a
pause, a seek or a wait for a drawing. Pace changes move the cuts and the
notes while the instruments keep their pitch.

Everything here is lazy: the sheet, the player, the stage and each story are
their own chunks, and the stage reuses the `three` chunk the globe loaded. The
app finds the stories through `offers.gen.ts` (a few kilobytes, loaded at idle,
never the roster; `src/lib/rulers.ts` `useRulerIndex`): the reading's story card
and the era's coins (`StoryCard.tsx`), the counts in a phone's timeline sheet,
the path bar's offer at a stop, the chooser's coins and the recap
(`src/lib/pathStories.ts`), and Play through history (below). The reading knows at first paint which events offer a story from
`src/lib/storyEvents.gen.ts` (written by `npm run build:rulers` with the index),
keeps the card's room from the start and asks for the index at once
(`loadStoryIndex`). A story counts as watched once it is seen to its end
(`src/lib/watchLog.ts`, cleared by `forgetReading`). Left part way, its card
says 'Carry on' and the player starts where it was left; once watched it becomes
the quiet 'Watch again' row. A path's stop can carry a line for the bar
(`Tour.notes`). The coins are the built `/rulers/<id>/coin-small.svg`, plain
images, so none of this brings the stage. Each ruler also has a static page, `/rulers/<id>/`,
built like the reading pages: no script, the story told as text, the questions
and the measures with their sources.

**Drawings per story.** The shared kit (`SHARED` in `src/stage/kit/index.ts`)
comes with the stage. A drawing made for one story lives in
`src/stage/kit/extra/<story>.ts`, found by glob, each file a chunk of its own; a
story that borrows from another's file is named under it in `LENT` and fetches
the whole file (`stories.test.ts` fails for a borrow not listed there).
`loadStory` (`src/rulers/stories/index.ts`) fetches the words and, through
`loadArts`, the drawings, and answers only when both are in, so no scene is built
with a stand-in. `loadStoryWords` is the words alone: a ruler's page and its
questions, and the player's fallback when drawings do not arrive, which tells the
story in words, says so and offers 'Try again'.

**The player** plays at three paces (`PACES` in `watchLog.ts`, kept as a
setting) and carries on from a kept place. At the end come the questions (or the
story's text in their place, and Escape goes back to the questions before it
closes the story), then what next. While a story plays, a quote's attribution is
cut at its first comma or bracket (`shortWho`, `src/rulers/player/model.ts`), so
a hedge must stand before the first comma ('Brutus as Livy tells it (1.59)');
`src/rulers/player/quotes.test.ts` lists what a viewer sees.

**A lit land that is not a region**, where the app has no shape for it (the
Morea in 1449; the one region there takes in Athens), is a `LitArea`
(`src/stage/script.ts`, `{ kind: 'area' }` in `src/globe/storyTypes.ts`): a ring
drawn loosely round the land, since the globe lights only the land inside, and
the stretches of its edge worth a line.

## More help where the reader is

- **Roman words.** `src/data/glossary.ts` holds 48 terms with a plain note each.
  The reading marks a term's first use in an entry and opens the note in place,
  linked to where the story explains the word (`src/data/terms.ts`). A term must
  mean one thing in this corpus; the known exceptions are data (`notBefore`,
  `notIn`, `from`). First paint carries only `src/lib/terms.ts`, which fetches
  `src/lib/termNotes.tsx` once the page has settled: when it comes only an
  underline is added. `GLOSSARY_MARKS=<file> npx vitest run
  src/data/glossary.test.ts` writes every marked sentence for a person to read.
- **Under the year.** `YearCaption.tsx` is in first paint and fetches
  `CaptionNotes.tsx` at rest: the era's name becomes a button saying what it means
  (`ERA_MEANS` in `src/data/eras.ts`), and a line names who ruled (`ruledIn` in
  `src/rulers/offers.ts`, from the index's reigns). It says only what the roster's
  years say: up to four names, the first two 'and others' past that with no
  count, an emperor in the East after any other from 395, 'The Republic' from 509
  to 44 BCE and nothing for the triumvirs. On a phone the line is in the reading
  (`EventPanel.tsx`), its room kept from first paint only where one is coming.
- **Search.** `src/lib/searchAsk.ts` runs before the ranking in `fuzzy.ts`: the
  questions newcomers type, pinned to their answers, and a ruler's own row first.
  A word a slip from a ruler's name counts only if the site does not use it as
  typed and it is not an ordinary word. `dateParser.ts` takes the era either side
  of the year and has no year 0.
- **Share** (`src/lib/share.ts`) uses the device's share sheet, else the
  clipboard, and sends the static page's address. There is no `execCommand`
  fallback: where a host denies the clipboard (`clipboard-write=()`) and there is
  no share sheet either, the button is left out. `public/_headers` allows it for
  the site itself, as the live host does.

**Paths and playing through.** A path's stops can be marked as about the globe
(`Tour.globe`: a phone opens them with the reading at a peek), the reading
(`Tour.reading`) or the whole world (`Tour.wide`), and the first path's lines
(`Tour.notes`) say only what is on screen at that stop. `TourBar.tsx` is fetched
at idle and `PathStops.tsx` when first opened. Play through history offers each
story the first time it reaches one (`playOffer` in `useAppState.ts`,
`PlayStoryOffer.tsx`), waits a few seconds (`playOfferWait`; `holdPlayOffer`
while a pointer or focus is on it) and goes on; after a story watched from it
(`watchPlayOffer`) playback carries on. While playing the reading shows Short
(`shownDepth`; `ownDepth` is the reader's choice); a press on Short or Full, or
the tab hidden, stops it.

**The phone's sheet** follows a thumb on the text (`readingDrag` in
`BottomSheet.tsx`, decided once in the first few pixels, since the browser's
scroll and the sheet's drag cannot share a gesture): at half a push up grows the
sheet and a pull down from the text's top lowers it; at full only a pull down from
the very top is the sheet's. A finger takes the sheet from where it is, mid-glide
too.

## Control as deltas

Each event stores only what changed. `resolveControl.ts` folds events 0..N to
get the map at N and diffs N-1..N so only what changed flashes. The validators
in `src/data/events/validate.test.ts` pin the resolved state at seventeen
checkpoint years against the manifests in `docs/content/`.

## The world layer

Authored by region in `src/data/world/regions/` (eleven modules: 412
polities, 602 places, 325 checkpoint assertions), rules in
`docs/content/WORLD.md`. Each polity is a set of time phases with seed
outlines; places carry name histories and the years they stood; the 95 zones
in `horizon.ts` say when each part of the world became known. `npm run
build:world` clips the outlines to land, finds the stretches of each outline
that are real frontiers rather than coast (stored as their corners only; the
globe densifies lines itself), picks label positions, warns about overlaps and
checks every author's checkpoint assertions ("in 100 BCE, Han China held
Panyu"). `world.test.ts` fails if the compiled file drifts from the source.
`scripts/world-digest.mjs <year>` prints what the app shows in any year.

Every authored border, Rome's and the world's, goes through one function that
depends only on where a point is (`scripts/lib/bend.mjs`): to the river or crest
within reach, or a small wander where there is none. That is why two powers that
share an edge still share it, wherever their corners fall. In `world.gen.json`
each edge is written once, as steps in hundredths of a degree with the stretches
of it that cross land, and an outline is a list of edge numbers, negative where
it runs one backwards; `World.ring()` puts them together. The Roman regions are
bent as seeds, before they are carved and clipped, so the tint, the borders and
what a press finds all come out alike.

The compile writes two files. `world.gen.json` is what the globe draws: shapes,
names, dates, about 200 KB compressed. `world-notes.gen.json` is the layer's
words (each power's summary and sources, the notes on phases, places and
zones), about 160 KB more, and nothing the globe needs: it is fetched the
first time a pointer or a finger comes to the globe or a power's panel opens
(`src/lib/worldNotes.ts`), and written into the same data, so everything that
reads a note finds it where it always was. Until then those fields are absent,
and whatever shows them has to stand without (the panel shows a placeholder,
a card simply gains its line).

The horizon becomes a veil: the zones known by the current year are painted
white into a small equirectangular canvas, blurred, and sampled by the
planet's shader, which dims and cools whatever lies outside them. Names of
polities and places outside the known world are held back until you zoom in.

## Roads, works and the land

Two more layers sit on the globe, both lighter than the world layer and both
fetched only once the globe is up.

**Works** (`src/data/works/`, rules in `docs/content/WORKS.md`): 35 roads, 8
trade routes, 7 frontier walls and 61 single works (a harbor, a temple, a
library, a mine). A line is a list of stretches, each with the year it opened
and, where it has one, the year it closed, so the Via Appia reaches Capua in
312 BCE, Beneventum in 268 and Brundisium in 244. A single work stands at a
point, or `in` a city of the world layer. `works.test.ts` holds the data to its
rules: unique ids, years that make sense, no leg longer than a road, a wall or
a sea lane can be, a waypoint beside a city standing on the city, a stated
length that fits the drawn one, a note in the house voice.

**The land** (`src/data/terrain/`): 41 rivers and 37 seas, straits, ranges and
deserts under the names the ancient world used, each with today's name and a
note. The rivers' courses are generated: `npm run build:rivers` reads Natural
Earth's 1:10m centerlines (the pinned download `scripts/fetch-earth-sources.sh`
makes), joins the named pieces of each river, thins them and writes
`generated/rivers.gen.json`, and `terrain.test.ts` fails if that drifts.

`src/globe/works.ts` is the part with no three.js in it: which stretches stand
in a year, which works belong to which city, where a line's name goes, and
which line a point of the ground is on. The engine draws from it:

- **Lines by look and rank.** Roman roads, others' roads, trade routes, Roman
  walls and others' walls are five looks, each split by the work's rank into
  its own `LineSet` (fifteen, made when the data arrives), so a set can fade as
  the view widens past what its rank deserves (a great road shows from a
  continent away, a lesser one from a province) and a year that changes one
  stretch rebuilds one set. The line buffers are warmed at idle, and again
  after a story, which drops what was waiting; a faded set is not drawn at
  all. Widths scale down from far out. Rivers are two sets, the six great ones
  and the rest.
- **Drawn in.** A stretch that opens with the step just taken, in view, leaves
  the standing sets and draws itself along its course in 1.6 s, then joins
  them; so does the road an entry is about, whenever the reader comes to rest
  on that entry. While it draws it is as strong as the set it will join, so
  nothing pops as it joins, and it draws only while it can be seen: a flight
  in from far away finds the road still to draw, and a view that stays too
  wide finishes it unseen. A year passed through, the first year drawn and
  reduced motion have it whole at once.
- **Named beside the line.** A road's, a wall's, a route's or a river's name is
  set off its point by half its own box (`besideOf` in `works.ts`,
  `LabelSpec.off`): above a line that runs across the screen, to the right of
  one that runs up, so the line's own stroke never strikes it through. A
  feature with a `from` goes unnamed before that year.
- **Pressed.** Every name the layers add is a button like a city's, and a
  point on the ground within a few pixels of a road, a wall or a river is that
  line (`nearestLine`), so a line can be pressed along its length. The card's
  words come from `src/globe/card.ts` (`workCard`, `natureCard`), which also
  lists what stands in a city on that city's card; a press on the city while
  its card is up shows each of those works in turn (`workInPlaceCard`; the
  wrapper remembers the card that was up as the press began, since the press
  itself puts every card away). The same rows are in search (`loreRows` in
  `CommandPalette.tsx`) and the kinds in the key.
- **Tied events.** The events an entry names under What led here and What came
  of it are marked at their places while the reader rests on it (`setTies`),
  named and dated, while the view is no wider than 90 degrees; a press opens
  that event with the way back kept, and a pointer on one draws the thread to
  it. None over the whole planet a first visit opens on.

A ruler's story has the land to itself: both layers and the ties go while one
plays (`extras`), and come back as it ends.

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
  map, and for the menu, the event list and the other panels a "didn't load"
  note with Reload, whose close resets the button. Closing it lets the next
  open try the chunk again. If the server's front page names a different entry
  script, a new build is out, and the page reloads once (at most once a minute)
  to pick it up. Nothing takes the app down.
- **An era's reading text that doesn't arrive** says so in place of the
  placeholder, with a button to try again; it also tries by itself after 1, 2,
  4, 8 and 16 seconds, then every 30, and at once when the connection comes
  back, and reloads once onto a new build like any chunk.
- **The world layer failing** leaves the globe drawing the Roman layer alone;
  it is tried again after 0.8 s, then 5, 15, 45 and 120 seconds later, and
  whenever the connection comes back. The region shapes failing
  hands over to the flat map, since the globe has nothing to say without them.
- **A frame that throws** stops the loop and hands over to the flat map, once.
  A tile image of the wrong size is refused rather than drawn.

## Loading

First paint is the shell, the light corpus and React: no three.js, no imagery.
The opening event's prose chunk is asked for before React renders, since the
first paragraph is what a phone measures as the page's largest paint. The globe
chunk (engine and three.js) loads straight after, framing the opening event
before anything has arrived; then the Roman regions (about 310 KB) draw as soon
as they land, and the world layer (1 MB, mostly geometry) follows. The two
whole-planet hemispheres of imagery and their children are asked for first,
then whatever the view needs. Prose arrives per era, neighbors prefetched at
idle. The rulers, their stories and the stage stay out of first paint: the
sheet and the player load when asked for, each story with its own chunk and
its own drawings, and the stories' fonts and stylesheets with them. The
glossary's notes and the caption's notes wait until the page has settled, and a
path's bar is fetched at idle. There are no italic faces: a late one relays out every line in its family,
and a phone's browser counts that repaint as the page's largest paint. Search's
chunk is warmed a few seconds after load, so the first Cmd-K finds its field
ready.
The roads and works (about 85 KB) and the rivers with the land's names
(about 105 KB, mostly courses) are two chunks the globe asks for once it has
drawn; until they land the globe is as it was without them. The film's code
comes the same way, only on a first visit. `check-dist` refuses any of the
three in the first paint.

## Checking it

`npm test` runs the corpus validators (control state pinned at seventeen
checkpoint years against the manifests), the generated-file drift tests, the
world layer's checkpoints and drift test, the globe's maths (projection,
flights, picking geometry), the works' and the land's data against their rules,
the film's script (time never runs back, it asks only for years the globe
built ahead, every caption stays up long enough to read), search and the
license notices. `npm run typecheck` must
be clean. Rendering, layout and input can only be checked in a real browser:
headless Chrome through puppeteer-core renders the globe, `?debug=globe` makes
it drawable on demand (in the dev server, and in builds made with
`VITE_GLOBE_DEBUG=1`; a public build has no test hook), and touch has to be
tested with real touch events, since a finger is captured by the element it
lands on and a mouse is not. A change to the rendering is checked by comparing
two builds' frames pixel for pixel at fixed views. Every story is checked by
`src/rulers/stories/stories.test.ts` (it plays as written, runs about the length
the roster says, rests on sources, asks five to seven questions, keeps the voice)
and seen scene by scene: `?debug=story` (dev server and `VITE_GLOBE_DEBUG=1`
builds only) gives `window.__story` with `seek(t)`, so a storyboard script can
photograph every scene through the real player and globe at desktop and phone
sizes. The workbenches `?dev=kit`, `?dev=stage`, `?dev=style`, `?dev=rulers` and
`?dev=player` exist only in the dev server.

## Invariants

- Event `control` fields are deltas, folded in a stable year-ordered sequence.
- The manifests in `docs/content/` are the territorial ground truth.
- Never hand-edit anything under a `generated/` folder.
- The app never imports `src/data/events/full.ts`.
- All color lives in `src/index.css` `@theme`, and the globe reads it there.
- Event ids are permanent: they are URLs, tour steps and `connects` targets.
- Region geometry is generated only by `npm run build:regions`.
- Docking is keyed on the viewport, never the user-agent.
- The control-audit view (`?dev=audit`) and the stories' workbenches stay
  behind `import.meta.env.DEV`; `__story` and `__stage` never reach a public
  build (check-dist refuses them, as it refuses `__globe`).
- A story is data: the stage draws only when told and owns no clock, and the
  globe is driven from inside its own loop.
- The opening's film is a story too: data evaluated at a time, played through
  the globe's story port. Its code, the works and the rivers stay out of the
  first paint.
- A work's id and a river's id are permanent once shipped: search rows and
  cards are keyed on them.
- Nothing under `src/rulers`, `src/stage` or a story loads with the first paint.
- A story's art takes its colors only from `src/stage/paint/pigments.ts` and the
  looks' paints, the one place outside `@theme` a color may be written.
- Ruler ids are permanent, like event ids: they are `/?r=` and `/rulers/<id>/`.
- No Greek letters in source: transliterate, or escape them.
- A story is still told when its drawings do not arrive (`loadStoryWords`), and
  nothing but `loadStory` needs the kit.
- A quote's hedge stands before the first comma of its `who:`; a glossary term
  means one thing in this corpus, or it is not a term.
- Every storage key is registered in `src/security.test.ts` and `ErrorBoundary.tsx`.
- American spelling in every word a reader sees; ids and keys keep theirs.
