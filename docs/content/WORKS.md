# Writing the works and the land

Two small layers sit on the globe over the territory.

1. **The works** are what people built and the ways they wore across the land:
   roads, the routes of trade, frontier walls, and the single works a traveller
   went to see. Each is dated, and the globe draws it only in the years it was
   there. A road opened by the step just taken draws itself along its course.
2. **The land** is the rivers, the seas, the straits and the ranges, under the
   names Roman writers gave them. None of it is dated.

Each answers a pointer or a tap with a short card, and search finds them by
name. Both layers are fetched once the globe is up, never with the first paint.

Types live in `src/data/works/types.ts` and `src/data/terrain/types.ts`.
`npm test` checks both (`works.test.ts`, `terrain.test.ts`).

## Works

Four lists in `src/data/works/`: `roads.ts`, `routes.ts`, `walls.ts`, `sites.ts`.

- **Names.** The name it is best known by, with its article where it has one:
  'Via Appia', 'The Silk Road', "Hadrian's Wall". A name that is really a
  description is set in sentence case: 'The Rhine road', 'The grain run from
  Alexandria', "Caesar's bridge over the Rhine". The globe shows it without the
  article.
- **A road was built; a route was not.** `kind: 'road'` is for something laid
  out and kept up, Roman or not (the Persian Royal Road is a road). `kind:
  'route'` is a way goods and people took that nobody built, by land or by sea
  (`sea: true`). A wall is a frontier work that runs as a line.
- **Stretches.** A line has one stretch for each stage it was built in, in the
  order they were opened, each with its own `from` year and, only where it
  really went out of use before 476 CE, a `to`. The Via Appia reaches Capua in
  312 BCE and Brundisium two stretches later.
- **Dates.** Years are integers, negative for BCE, never 0. Give the date
  scholarship gives. Where it is a convention or disputed, set `approx: true`
  (the card then says "about") and say what the date rests on in the note.
  Leave a work out rather than guess at one. A route's card says when it was
  first in use, and that it ended only when every stretch has a `to`.
- **Waypoints.** The globe joins a stretch's waypoints with straight lines at
  any zoom, so use the towns and stations the line really passed, in order, and
  space them so the line follows the real course: every 20 to 60 km on a
  winding or coastal road. A road never cuts across a bay it went round; a sea
  route never crosses land. Where a waypoint is a place the world layer has,
  use that place's `at` exactly: the test fails for a waypoint a few kilometers
  off the dot of its own town.
- **Rank.** 1 shows from the width of the Mediterranean, 2 from a province's, 3
  only close in. A work's name shows later than its line does.
- **`label`** is the point along a line where its name stands, where the
  middle of its first stretch will not do. The globe sets the name just beside
  the stroke there by itself (above a line that runs across, to the right of
  one that runs up), so the stones of a wall or the dashes of a route do not
  strike it through. Within 0.3 degrees of the line, or the test fails.
- **`rome: true`** for Rome's own works. They draw warm, as everything Roman
  does; anyone else's draw cool.
- **A single work** (`kind: 'site'`) says what it was in `what` ("A
  lighthouse"), where it stood (`at`), when it was finished (`from`, which may
  be long before the story opens) and, only if it stopped standing by 476 CE,
  `to` with one sentence in `end` saying what became of it (`toApprox` where
  that year is surer, or less sure, than the first). The card says "built";
  where that is the wrong word, `made` gives the right one: 'worked from' for
  a mine, 'founded' for a library, 'dug' for a canal. A line can carry `made`
  too ('Begun' for a road never finished), `what` where it is not a road, a
  route or a wall in the plain sense ('A sea crossing'), and `approx` on a
  single stretch whose date is surer or less sure than the rest.
- **A work in a city.** A city's dot and its name leave no room for a second
  mark beside them. A work that stood in or beside a place the world layer has
  names it in `in` (`in: 'alexandria'` for the Pharos): the city's dot then
  wears the works' mark while the work stands, the city's card says what
  stands there, and a press on the city again shows each work's own card in
  turn. The test requires `in` for any site within 6 km of a place, and that
  the place is on the globe in some year the work stood.
- **`event`** names the corpus entry that is about the work, where there is
  one. Opening that entry draws the work in and frames the camera on it.
- **`km`** only where a figure can be trusted, and it has to fit the line
  drawn. A Roman work's card gives Roman miles beside it.

## The land

`src/data/terrain/rivers.ts` and `features.ts`.

- **Names.** The name on the globe is the one Roman writers used, or Greek ones
  where Rome never reached, in the spelling of the writer cited in the note
  where usage varied. `today` is what it is called now, to follow the word
  "today" on the card; where the name never changed (the Tigris) it is the
  same, and the card leaves it out. A river Rome never named keeps the name
  historians use. A feature's `word` says what it is where its kind's own word
  is too loose: 'An ocean', 'A gulf'. `from` holds a name back until the year
  it is fair from: 'Mare Nostrum' is not written on the sea in 1000 BCE.
- **Rivers' courses** are not written by hand. `npm run build:rivers` takes them
  from Natural Earth's rivers (the file `scripts/fetch-earth-sources.sh` brings,
  pinned by its sum), by the names listed in each river's `source`, joins the
  pieces, thins them and writes `src/data/terrain/generated/rivers.gen.json`.
  Where the source files a stretch under a tributary's name, the script's
  `TRIM` table says what was cut and why; where it has no line at all for a
  reach the story needs (the Roman Rhine below Utrecht), `BY_HAND` draws it
  through the places the river passed. Never edit the generated file;
  the test rebuilds it wherever the source is present and fails if it differs.
- **A river's `label`** is a point on the river itself, on a stretch that
  matters to the story and away from a great city's name.
- **A feature's `at`** is open water for a sea, the crest for a range, the
  narrows for a strait.

## The words

A work's `note` is one or two sentences; a river's or a feature's is one. They
follow `VOICE.md`: plain, exact, the concrete detail that makes the thing
stick, and honest about the evidence ("by tradition", "Strabo says"). The card
says when a work was built and by whom from its dates and `by`, so a note
does not say it again. Straight apostrophes, as the world layer's notes have.
No dashes, no semicolons. The tests hold the lengths and refuse the commonest
tells. After a change, read the cards as a visitor will: every line a card
makes from the data, beside its note.

`sources` are short references to works that really say it: "Livy 9.29",
"Strabo 5.3.6", a modern book by author and title. A citation that cannot be
confirmed is left out.
