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

- **Fraunces** for display: the year over the globe, titles.
- **Literata** for reading. People read around a hundred thousand words here.
- **Inter** for interface and figures, with true tabular numerals.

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

## Motion

Stepping between events flies the camera to what changed (van Wijk and Nuij's
zoom-and-pan, carried onto the sphere: long hops rise for the overview, short
ones glide) and gives the regions that changed a brief flash of light. A
flick keeps the planet spinning and it slows like something with weight.
Everything else is short utility easing. Under `prefers-reduced-motion`,
flights are cuts and nothing flashes.

## Voice

See `docs/content/VOICE.md`. Every word in the app, from a six-hundred-word
event to a two-word button, should sound like one kind, deeply knowledgeable
and slightly humble history professor talking with you across a table.
