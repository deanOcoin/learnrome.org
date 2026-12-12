# Writing a ruler's story

A featured ruler's story lives in `src/rulers/stories/<id>/`, where `<id>` is the
ruler's id in `src/rulers/roster.ts`. `index.ts` exports a `RulerStory` by
default: the story (`src/stage/script.ts` is the contract) and five to seven
questions. Chapter files sit beside it, each well under 20 KB. Nothing else
needs to change for the app to find it: the stories are loaded by a glob, one
chunk each. After writing one, run `npm run build:rulers` (the reading's story
card, the era's and the timeline's coins, the paths and Play through history all
find a story through the index it writes, and the reading keeps the card's room
from `src/lib/storyEvents.gen.ts`, which it writes too) and `npm test`. The card
says how a story is told from its look, in a few words (`TOLD` in
`src/rulers/offers.ts`): a new look needs its phrase there. A story is offered
at its ruler's events (`events` in the roster), so those decide where a reader
meets it.

## The shape

- A hook: one striking picture and a line.
- Three to six chapters, the turn, how it ended, and a coda that leads into the
  questions.
- Scenes of 6 to 20 seconds. Captions of 3.5 to 7 seconds and at most 110
  characters, one to three a scene, at about 15 characters a second.
- A globe beat wherever armies or borders move; first person where it lands
  hardest; a card where a number or a quotation needs the screen to itself.
- The length the roster gives, within about a sixth; the roster's figure is
  what the Rulers sheet shows before the story loads.

## Scenes

Three kinds, each with its `captions`, its `sources` and an optional `chapter`:

- **stage**: a diorama. A `set` (a sky preset, a ground, far layers of hills or
  a city's skyline, fog, weather, the side the light comes from), a `camera`
  (keys of position, look and field of view, eased; a `keep` box that must show
  on any screen; a first-person `rig` with what the viewer holds), a `cast` of
  drawings from the kit placed in metres (y up, the camera looking down -z),
  each with tracks for where it stands, how big, how lit, its pose and a
  motion, or copied into a crowd, and `fx` (fire, smoke, dust, arrows, a sign
  in the sky).
- **globe**: the app's own globe. The world layer's `year` (never 0), Rome's
  lands as after a corpus event (`roman`), camera `shots` (flown between at the
  key's ease), `routes` that grow along great circles, `marks` with glyphs,
  `lit` polities or regions, and which `names` show. Where the app has no region
  or power of the shape the story needs (the Morea in 1449: the one region there,
  Achaea, takes in Athens and Thebes), `lit` takes an `area`, a `LitArea`: a ring
  of lon, lat drawn loosely round the land (the globe lights only the land inside,
  so it may run out to sea) and the stretches of its edge worth a line (a land
  border; a coast needs none). Its id names one shape for the whole story. Use it
  only where no region or polity will do.
- **card**: words over the look's own ground: a title, lines, or a `figure` with
  what it counts and how far to trust it.

`src/stage/dsl.ts` keeps all of this short (keys, camera moves, sets, crowds,
caption helpers); the existing stories show every pattern. A drawing the kit
lacks goes in `src/stage/kit/extra/<id>.ts` (or `<id>-<n>.ts`, exporting `ARTS`,
ids prefixed with the story's id when they belong to it), an effect in
`src/stage/fx/special/<kind>.ts` with its `<kind>.doc.ts`: both are found by
glob. Each file of drawings is its own chunk, fetched with its story and no
other. To use a drawing from another story's file, name your story under that
file in `LENT` (`src/stage/kit/index.ts`): it then fetches the whole file, and
`stories.test.ts` fails for a borrow that is not listed, or a listing that
borrows nothing. A drawing most stories want belongs in the shared kit instead.
If a file of drawings fails to arrive the player tells the story in words, so
the captions must make sense without the pictures.

## What the engine does for you, and what to watch

- **Walkers**: a cast with a walking motion moved by keys steps as fast as its keys
  carry it. Key its path `'linear'` for a steady pace: the default ease starts slow
  and speeds up mid-walk. A walker whose keys hold stops walking.
- **Rivers**: `river.wobble` (0 to 2, default 0.35) is how far the banks wander; 0.02
  gives a straight shore.
- **The keep box** is kept inside the look's frame (the stone frame takes about a
  quarter of an upright phone's width), so never widen it to make up for the frame.
  Without one, the middle 60% of the 16:9 picture is kept. A keep box only widens
  the view on a narrow screen, so narrowing one to fit a phone changes nothing on
  a desktop. In a look with a frame of its own (the architect's sheet), the keep
  box sets the size on screen, not the camera's distance: moving the camera back
  moves things, it does not make room.
- **Stills**: under reduced motion each scene is one still, its `still` time or
  its middle. Pick a moment that sits inside its captions and shows the subject.
- **First person on an upright screen**: what is held stands on a dark floor at the
  foot of the picture, and the captions sit in it. The floor grows with the scene's
  longest caption, so the hands keep still through a scene. In the film look the
  floor is its letterbox black.
- **A drawing fixed to the camera** (`on: 'camera'`) that is not a held art shrinks on
  a phone but keeps its height on screen: pin it by its middle, not its foot, or it
  drops out of an upright phone's view.
- **Chapter titles**: a chapter whose first caption is a `title` (a place and a date)
  sets its title over that line at the top left, and the two come and go together.
  Otherwise the title stands over the middle of the picture for a moment, except in
  the coin and shadow looks, where it goes to the top left.
- **Coins**: `into: { kind: 'turn' }` from a coin to a coin turns it over on its milled
  edge; a turn into a coin from another look uses the coin's metal. A coin scene has
  no lens slide on an upright screen, so aim at the subject's middle.
- **Glow on phones** is cheaper (one ring of taps, not two): a fire that must read
  on a phone is safer drawn as well as glowing.

## Looks

Each story wears one of fifteen looks (`StyleId`), set by its roster entry and
used as a device: black-figure and red-figure pottery, relief, mosaic, gold
mosaic, fresco, coin, papyrus, ink, theatre, shadow puppets, blueprint, stone,
woodcut and cinema. A scene may wear another look where the story needs it
(Alexander's Issus is the Alexander Mosaic; his first-person scenes are film).
No two neighbours in time share a primary look. `Story.tune` sets a look's own
values for one story (Vespasian's coins are bronze; the gold mosaic's stones are
`uCells`, 60 across the field, and `uCellsBusy`, 140 where something is drawn).

The art takes its colours only from the pigments in
`src/stage/paint/pigments.ts`, by name; a drawing names roles (skin, cloth,
metal) and the look decides what they look like. No colour is ever written out
in a story.

## Words

Everything in `VOICE.md` applies, and a few things more:

- Present tense, plain and vivid. Short sentences; one fact a caption.
- A claim that rests on one source says so ("Suetonius says"); legend is called
  legend ("the story goes"); numbers are attributed, and ancient numbers are
  claims, not counts.
- Humour comes from true or traditional anecdotes and from the drawing, never
  at the expense of the dead or the suffering. Killing is never shown.
- The story agrees with the app's own events and corrects what the app
  corrects: read the events about the ruler and the "Common mistakes" first.
- No Greek letters in source: transliterate, or escape them.
- A quote's `who:` puts its doubt before the first comma or bracket ("Brutus as
  Livy tells it (1.59)", not "Livy 1.59, telling the story of Brutus"). While a story
  plays the caption shows only the words before the first comma or bracket
  (`shortWho`), so a hedge after it is lost to anyone watching.
  `src/rulers/player/quotes.test.ts` lists what a viewer sees for every quote.

## Questions

Five to seven, the ones a curious reader asks once the pictures stop: what came
next, what is left of it, the famous claim checked. Forty to 140 words each, in
the same voice, with the corpus events they touch in `events`.

## Checking it

- `npm test` runs `src/rulers/stories/stories.test.ts` over every story: it plays
  exactly as written (`checkStory`: every drawing, pose, look and effect known,
  every key in time order, every caption inside its scene), runs about the
  length the roster says, gives every scene its sources, asks five to seven
  questions of the right length with real event ids, and keeps the voice.
- In the dev server, `?dev=stage&story=<id>&t=<seconds>&paused=1` shows any
  moment (`aspect=wide|portrait`), `?dev=player&story=<id>` plays it in the real
  player, `?dev=kit&paint=style:<look>` shows every drawing in a look and
  `?dev=kit&only=<art id>` one drawing. With `?debug=story` (the dev server, or a
  `VITE_GLOBE_DEBUG=1` build) `window.__story.seek(t)` moves the real player and
  globe to any time, so a script can photograph every scene at both sizes.
- Look at every scene at a desktop size and on an upright phone before calling a
  story finished: the subject inside the phone's frame, nothing cut by the
  captions, the look's device in the picture, the caption true to what is shown.
- Then a second pair of eyes for the history and the words, and a third for the
  picture.
