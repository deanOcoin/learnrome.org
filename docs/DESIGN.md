# Design notes

The reference for how LearnRome looks and sounds, and why.

## The idea

The first version was a surveyor's instrument: a dark-field map of the
Mediterranean where the land itself was bronze and saturation meant Roman
control. That argument still holds. What changed is the ground under it. The
map is now the real Earth, seen from space, and the colours are laid *into* the
land rather than painted over it, so a province takes the light of the terrain
it covers and the Apennines still show through Roman gold.

Everything else floats on glass over that planet. The globe always fills the
window; the reading, the timeline and the handful of controls sit on panels you
can see the Earth through, and the globe re-centres itself in whatever space
they leave.

The chrome was once dressed as a surveyor's sheet too: serif type, corner
ticks, flat tinted boxes. It read as formal, and in November 2026 it gave way
to something quieter and more modern. One sans-serif family, glass that catches
light along its edge, boxes whose fill fades rather than sits flat, gold that
glows on the current thing. The layout didn't move: the planet, the reader,
the timeline and every control are where they were.

## The globe

- **Surface.** NASA's Blue Marble from July 2004: the Mediterranean is dry and
  gold, Europe green, the Sahel in its rains. Relief comes from ETOPO1 and is
  exaggerated more from orbit than up close, so mountains read at every scale
  without turning into cliffs. Shallow seas take their colour from the depth.
- **Light.** A studio light from the upper left, fixed to the camera rather
  than the calendar. Whatever you look at is lit, mountains are shaded the way
  cartographers have always shaded them, and the terminator falls across the
  far limb where it looks beautiful and hides nothing. The night side keeps a
  little moonlight; the great cities of the year glow faintly there.
- **Air.** Rayleigh, Mie and ozone scattering through a precomputed
  transmittance table: the blue limb, the haze that thickens toward the
  horizon, the warm band at the terminator. The ground keeps only a third of
  the real haze, because a map can't afford what the real thing does to
  contrast.
- **Space.** The Yale catalogue's nine thousand stars, precessed to the year on
  screen, and a faint Milky Way.
- **Water.** A soft GGX glint, broad from orbit and rippled up close.
- **The past, not the present.** Reservoirs behind modern dams are painted out
  of the imagery. Coastlines that have moved since antiquity are not; that is
  noted in "How to read the globe".

## Colour

One rule from the start survives intact: **warm means Rome, cool means everyone
else.** All colour lives in `src/index.css` `@theme`; the globe reads it from
there at start-up.

| Token | Role |
|---|---|
| `--color-space` | behind the planet |
| `--color-sea`, `--color-panel*`, `--color-line*` | the blue-slate chrome |
| `--color-ink`, `--color-ink-dim` | text |
| `--color-accent` | the current thing: the year, the playhead |
| `--color-patina` | one meaning only: a correction, the verified reading |

**Rome** is one warm hue at four saturations: `core`, `provincial`, `client`,
`contested`. Breakaway territory is the provincial hue hatched, conquests about
to be given back are dotted, and former Roman land keeps a dashed ochre ghost
of an outline.

**Everyone else** is a cool or neutral hue by family. The six rival hues of the
corpus (Carthage, Hellenistic, Parthian and Persian, Celtic, Germanic, steppe)
double as the families they name, so Ptolemaic Egypt in the corpus and the
Ptolemies in the world layer are the same colour. The other thirteen families
(`--color-world-*`) cover the rest of the planet; the Iberians and their
neighbours have one of their own, so they don't read as Celts. Peoples rather
than states get a dotted, softer edge.

**The veil.** What the Mediterranean world hadn't heard of yet is desaturated
and dimmed, with a blurred edge, because the edge of the known world was a
blur of rumour. Names there wait until you zoom in.

There is still no red/green pair anywhere.

## Type

One family, **Inter**, with its optical sizes: large type (the year over the
globe, titles) draws in Inter Display's tighter cut, small type in the text cut,
so one font file per script carries everything. Display sizes are set tight and
strong; reading text is set for a long read (people read around a hundred
thousand words here): a large opening line, a comfortable body with generous
leading, no one-word last lines, and on a phone's narrow column long words may
hyphenate (Latin in italics never does). Figures use Inter's open digits and,
where they line up, tabular numerals. Names on the globe are upright: uppercase
and tracked for regions, plain for powers and places. No small caps, no italic
labels, no Roman numerals as labels.

Labels are plain words: sentence case, in the page's own type, a step quieter
than what they head (`.eyebrow`). 'Before · 217 BCE', 'On the globe', 'Middle
Republic', 'Path 1'. Small tracked capitals, zero-padded numbers ('01') and
typed arrows read as a template's furniture and are gone; an arrow is a drawn
glyph. The only words in capitals are the globe's region names, where a map sets
areas apart from places that way, and abbreviations (BCE, CE).

`.prose-body` sets the reading face in the components layer, so a size
utility on the same element wins. Unlayered, it once flattened every size in
the reader to 15px.

## Layout

One shell for every screen (`src/components/AppShell.tsx`). What changes with
the viewport is where the reader docks:

- **Side**, when there's width to spare (and on landscape phones): the reader
  is a glass panel on the right that folds away to a small card, the timeline a
  glass bar along the bottom, the year set large in the top left.
- **Bottom**, on narrower screens: the reader is a sheet with three heights,
  the timeline its footer, and the globe gets the space above.

The choice is made from the viewport, never the user-agent, so "Request
Desktop Site" works. `?dock=side` or `?dock=bottom` pins it for testing.

The title is said once. In the side reader, a slim strip with the year and the
title takes over at the top as the heading scrolls away, with a hairline that
shows how far you've read; clicking it goes back to the top. On the phone the
sheet's header works like iOS's large titles: while the heading is on screen
its arrows carry the neighbouring years, and the compact year and title appear
only once the heading has scrolled under it. At peek the sheet is exactly its
header and the timeline, with no sliver of text.

**The way back.** The reader has one place in the story, and whatever else it
shows is a look from there: a region's or a power's history, or an event
reached by a link in the reading, the timeline or search. While it shows a
look, one gold row heads it (above the reading in the side reader, in the
sheet's header on a phone): 'Back to Cannae · 216 BCE'. One press puts the text
back where it was left and the globe back on the event, however many looks
deep the reader had got. Reading on from a look (a step, play) makes it the
place instead, and so does 'Stay here'. The timeline marks the place with a
ring, the end of a look offers the way back again, and the globe's own 'Back to
this event' button lights gold once the view has been turned away.

**The timeline** is two things on one bar. The row of eras along its foot is
always the whole story, with a bead where the reader is. The strip above it
shows what the reader is in: the era of the open event, or the path being
walked, end to end, with its main events named and room to pick one out. A
press on another era's band brings that era onto the strip without moving the
reader ('Back to 216 BCE' returns); a press on the era already shown, or the
chip at the strip's end, shows every event at once, and that choice is kept.

Buttons come in three kinds with one behaviour each (`index.css`): `.btn-ghost`
for bare icons, `.btn-glass` for the pills over the globe, `.btn-accent` for the
gold ones that move you on, lit with a gradient, a bright top edge and a soft
glow. Gold on hover only for what is already gold.

Surfaces have depth rather than flat tints. Glass panels fade from a lighter top
to a darker foot, with an edge lit from above; the boxes inside the reader and
the sheets (`.surface`, `.surface-accent` for what matters, `.surface-patina`
for a correction) do the same at a smaller scale; a card that can be chosen
(`.plate`) has a lit edge, brightest at its top-left corner, that brightens on
hover. Glows mark the current thing (the playhead, the active era, focus), one
glow per thing. All of it is `color-mix()` on the palette's tokens.

## Motion

Stepping between events flies the camera to what changed (van Wijk and Nuij's
zoom-and-pan, carried onto the sphere: long hops rise for the overview, short
ones glide) and gives the regions that changed a brief flash of light. A
flick keeps the planet spinning and it slows like something with weight.

Everything else that moves says something about time or place, and nothing
moves for decoration:

- **Direction.** The reading turns like a page: a later event comes in from
  the right, an earlier one from the left, a region's history from the right
  (one level deeper) and the way back from the left.
- **Distance.** The big year counts through the years between, longer for a
  longer jump, with no year 0. A long jump leaves a fading trail on the
  timeline, and after a step a small chip says how far it went ('+247 years').
- **Arrival.** Playback waits for the camera to land before it starts the
  reading time, and a hairline shows the next step coming. The 'On the globe'
  dots pulse once as the camera lands, so the list and the lit regions read as
  one thing.
- **Thresholds.** A new era is marked on the year's caption and flashes on its
  timeline band. Dialogs leave the way they came in. Text that arrived late
  fades in instead of popping.

One vocabulary (`--ease-glide` to enter or move, `--ease-leave` to go, and
five durations from 120 ms for a press to 700 ms for a count) lives in
`index.css`, and `src/lib/motion.ts` plays the same values from script. It is
transform and opacity only. When steps come quickly (a scrub, a held key)
transitions cut rather than queue, nothing animates on the first paint, and
under `prefers-reduced-motion` flights are cuts, nothing flashes or counts,
and every final state is right without its animation.

## Helping people learn

Small things that orient a reader, all derived from data the app already has:

- After a jump, the 'On the globe' card says what changed on the way ('Since
  216 BCE, where you were: …'), with the regions to open.
- When no frontier moves, it points back to the last change that did.
- The first event of an era opens with a band: the era's span, how much Rome
  held as it began and ended, and its turning points ahead.
- Causes and consequences run nearest first and say how far away in time. A
  row opens in place: what happened and why it matters, two short paragraphs,
  so a reader who only wanted to know what a thing was never has to leave the
  entry. 'Open this event' goes there, and keeps the reader's place.
- Wherever a look leads, one row at the top of the reader is the way back, and
  the text returns to where it was left.
- The sources fold under their authors' names; the works and the notes on them
  open on request.
- Read events are marked quietly on the timeline and in the lists; search
  remembers what you read lately; a path remembers where you stopped and ends
  with a recap. All of it stays in the browser's localStorage, and 'Forget what
  I've read' in About clears it.
- Places the text names turn the globe to them.

## Voice

See `docs/content/VOICE.md`. Every word in the app, from a six-hundred-word
event to a two-word button, should sound like one kind, deeply knowledgeable
and slightly humble history professor talking with you across a table.
