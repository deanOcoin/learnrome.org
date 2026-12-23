# Writing the world layer

The globe has two layers of territory.

1. **The Roman layer** is the authored heart of the app: 76 regions around the
   Mediterranean, each with a control status per event, folded from deltas and
   pinned by the validators. Nothing here changes it.
2. **The world layer** is everything else: who actually held each part of the
   Earth in a given year, at a lighter level of detail, plus the cities and
   their names, plus how far the Mediterranean world could see.

The Roman layer always wins where it has an opinion. Wherever the corpus marks
a region `unshown`, the world layer shows through. So the world layer is
written as plain historical reality everywhere, the Mediterranean included,
and never needs to know what the corpus says.

Types live in `src/data/world/types.ts`. Each region of the world is one
module in `src/data/world/regions/` exporting `polities`, `places` and
`checks`. `npm run build:world` clips, checks and compiles them into
`src/data/world/generated/`.

## Range

Cover **800 BCE to 500 CE** at minimum. Extend to 1000 BCE and 600 CE where
it comes naturally. Years are integers, negative for BCE, and there is no
year 0 (1 BCE is -1, the next year is 1).

## Polities

- **Straight lines are fine.** The build bends every border to the rivers the
  globe draws and to the crests in `scripts/seed/lines/crests.json`, and lets it
  wander elsewhere (`scripts/lib/bend.mjs`), so author corners, not wiggles, and
  put a river frontier roughly on its river. The build fails if a bent border
  would pass over a named place. After changing a border, a river, a crest or a
  frontier wall, run `npm run build:regions`, `npm run build:world` and `npm run
  build:lens`. A river's course comes from `npm run build:rivers` and the crests
  from `node scripts/build-crests.mjs`: run those first where they changed.
- **Lighter detail.** A polity is a seed outline of roughly 8 to 40 vertices
  per ring, following the rivers, mountains and deserts that actually bounded
  it. Coastlines come free: draw generously out over open sea and the build
  clips to land. Never let a ring cross onto land you don't mean to include,
  and never let one cross the antimeridian (split it into two rings).
- **Phases.** A polity's shape changes at phase boundaries. Phases are
  ordered, inclusive, and must not overlap in time. Make a new phase when the
  territory changed enough to see on a globe, not for every border skirmish.
  Six phases is a lot; most polities need one to four.
- **`outer` rings** are land held loosely: tributaries, protectorates, raiding
  grounds. They draw lighter. Han China's Western Regions protectorate is
  `outer`; the Han heartland is `rings`.
- **Kind.** `empire`, `kingdom` and `city-states` draw with a firm edge.
  `confederation` and `peoples` draw soft, because they were zones of peoples
  rather than states with borders. When in doubt, choose soft. A hard line
  claims more than anyone knows.
- **No overlaps** between polities active in the same year, beyond slivers.
  If a kingdom was a vassal of an empire, decide which one the globe should
  show and use `outer` for the other's claim.
- **Names.** The conventional English name modern historians use ("Han
  China", "the Xiongnu", "the Maurya Empire", "the Kingdom of Kush"). `aka`
  holds what Greek or Roman writers called it, when they did ("the Seres",
  "Palibothra", "the Sinae"). The polity panel prints it as "Greek and Roman
  writers knew them as …", so it takes classical names only: no Assyrian,
  Chinese or modern labels there (those belong in the summary).
- **A name that changed.** The polity's `name` is the one it is remembered
  by. Where that would be wrong for part of its life, give that phase its own
  `name`: Parthia is "the Parthian kingdom" until Mithridates I makes it an
  empire, and the globe, the panel and the digest use the phase's name for
  those years. Use it for a real change of standing (a kingdom that became an
  empire, a league that became a kingdom), not for a change of dynasty or
  spelling.
- **Where the name sits.** The build writes a phase's name at the center of
  the largest piece of its land, and readers take the name to mean the land
  under it. When a state conquers more than its homeland, that center can
  leave home: in 326 BCE it wrote "Macedon" in Afghanistan, and from 237 to
  206 "Carthage" in Andalusia. Either name the phase for what it became
  ("Alexander's empire") or pin `label` on the land the name means.
  `labels.test.ts` fails when a name sits off its own land or in the sea,
  shares its point with another power, or ends up more than 900 km from the
  power's first outline under the home name; peoples who moved and dynastic
  empires are listed there as exceptions, each with its reason.
  `.claude/handoff/world-audit/audit.mjs` checks every year against the
  corpus as well.
- **`knownFrom`** is the year the Mediterranean world first had concrete
  knowledge of this people: a named report, an embassy, trade it understood
  as trade with them. Omit it if that never happened in range.
- **Families** set the color. Use the six shared with the Roman layer
  (`hellenistic`, `iranian`, `carthage`, `celtic`, `germanic`, `steppe`)
  whenever the polity is that power or its kin, so Ptolemaic Egypt and the
  Seleucids read the same as the corpus's Hellenistic rivals. The peoples of
  Iberia and Aquitaine who weren't Celts (Iberians, Tartessos, the Cynetes, the
  Vascones and Aquitani, the Balearic islanders) are `iberian`, not `celtic`.
- **`rank`**: 1 for the great powers (shown from orbit), 2 for significant
  kingdoms, 3 for the rest.
- **`summary`**: one to three sentences in the voice of `VOICE.md`.
- **`sources`**: real works only, short form ("Sima Qian, Shiji 110",
  "Strabo 11.8", "Ptolemy, Geography 6.16", "Hou Hanshu 88"). If you are not
  sure of a book or chapter number, cite the work without it. Never invent.

## Places

- `at` is `[lon, lat]`, two decimals, the real site.
- `names` are chronological. Use the conventional English name for famous
  places whose name didn't change (Rome, Athens, Carthage, Alexandria,
  Babylon). Use the period's own Latin, Greek or local name where it differs
  from the modern one (Londinium, Lutetia, Byzantium, Massalia, Gades,
  Chang'an). Record real renamings and refoundings only, each with a short
  `note`: Byzantium becomes Constantinople in 330, Jerusalem becomes Aelia
  Capitolina in 130, Qart Hadasht becomes Carthago Nova in 209 BCE. A change
  of language alone (Massalia/Massilia) is not a rename.
- `spans` are the years the place stood. Carthage is
  `[[-1000, -146], [-44, null]]`. Omit `spans` for places that stood
  throughout. A founding inside the range starts the first span.
- `rank`: 1 for capitals and great cities (a dozen or so per region at most),
  2 for major cities, 3 for minor ones.
- `note`: one line, in the voice, on why it matters.

## Checks

Every module exports `checks`: ten to twenty-five assertions of the form
"in year Y, the point [lon, lat] was held by polity P", each with a one-line
`why`. They pin your phases the way the corpus validators pin the Roman
layer, and `npm run build:world` fails if any of them stops holding. Choose
checks at the moments that matter: the year before and after a conquest, a
capital at the polity's height, a frontier town on the right side of the line.

## Where your region ends

Each module owns the polities whose heartland lies in its region, drawn whole
even when they spread into a neighbor's (the Achaemenid Empire belongs to
`near-east`, all the way to the Indus). Places belong to the module whose
area contains them; the two Roman-world place modules own everything inside
lon -12 to 45, lat 20 to 62, split at 19.5°E.

## The knowledge horizon

`src/data/world/horizon.ts` says when word of each part of the world first
reached the Mediterranean world (Greeks, Phoenicians, Romans, the Hellenistic
East). Each zone has a classical name, a modern gloss, `knownFrom`, a `how`
line in the voice naming who brought word back, a source and coarse rings. In
any year, a point is known if **any** zone known by then contains it, so zones
may overlap freely and only the union counts. The globe dims everything else
and holds back the names there until you zoom in close.

- **Don't tile the planet.** Draw the known zones loosely where knowledge
  actually arrived, splitting a region where it arrived at different times
  (the coast before the interior, the sea route before the hinterland). Then
  cover the rest with a few large never-known zones (`knownFrom: null`): "the
  Americas", "Siberia", "the Pacific". They only make sure every point has a
  name; the build samples a 3° grid and warns about any point in no zone.
- **Date by concrete report**, not by rumour: Scylax for the Indus and the
  Red Sea, Herodotus for Scythia, Pytheas for Britain and Thule, Megasthenes
  for the Ganges, the Periplus for the monsoon coasts, Ptolemy for the Sinae.
  Where scholars would argue (the open Arabian Sea before or after the
  monsoon crossing, say), choose and say why in `how`.
- Rings are blurred into a soft veil, so 8 to 30 points each is plenty.

## Checking a year

`node scripts/world-digest.mjs -216` prints the world as the app shows it in
any year: the corpus's Roman and rival regions, every world polity active
then with its phase, area and label point, every place standing with the
name it had then and who held its ground, and which zones were known. Add
`--json` for a machine-readable copy. It reads the compiled file, so run the
build first.

## Run it

```bash
npm run build:world                       # everything
npm run build:world -- --only east-asia   # one module, standalone
```

The build reports clipped areas, empty phases, time overlaps, spatial
overlaps between polities active in the same year, and every failing check.
`--only` checks one module alone and writes nothing; only the full build
checks overlaps between modules and writes the compiled file.

## Writing at scale

The world layer was written by one author per module, each checked afterwards
by a skeptical second reader, and that is still the way to change it in bulk:

- One writer per module file at any moment. Neighboring modules share edges
  (a Roman frontier, a desert line), so after changing an edge, run the full
  build and look at the overlap report.
- Build big modules in pieces: a few polities per edit. A module written in a
  single pass tends not to get written at all.
- Every claim a specialist could check should survive one: dates to the year
  where the year is known, real sources only, and a doubt said plainly in a
  note rather than hidden.
