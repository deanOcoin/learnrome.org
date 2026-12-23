# LearnRome

Roman history from 1000 BCE to 476 CE, with an epilogue to 1453, told on a
globe that changes as you move through time.

Pick 216 BCE and Hannibal is camped in southern Italy, Rome holds the peninsula
with Sicily and Sardinia and nothing more, the Ptolemies rule Egypt and the
Seleucids much of the old Persian empire, and on the far side of the planet Qin
China is a decade from collapse. Pull back and you'll see a veil over everything the Romans
hadn't heard of yet. Step forward a few centuries and watch it lift.

![LearnRome at Cannae, 216 BCE](docs/screenshots/desktop.png)

## What's in it

- **A real globe.** NASA's Blue Marble imagery with relief from NOAA's ETOPO surveys,
  an atmosphere that glows at the limb, a terminator across the far side, a
  sun glint on open water and the real stars, turned back to where they stood
  in the year on screen. Spin it, fly anywhere, tilt down to the horizon.
- **258 events** across ten eras, around 120,000 words, written the way a
  kind and very well-read history professor would tell it to you: plainly,
  warmly, and honest about how much we actually know. Each has a short and a
  full reading, its sources with notes on how far to trust them, and a flag
  when the record is legend or contested.
- **Every ruler, and the stories of thirty-four.** Rome's kings, every emperor
  to 476, Philip, Alexander, Pyrrhus and Cleopatra, and two emperors at
  Constantinople: sort them by land won, deaths in war (the ancient figure, who
  gives it and what historians make of it) or years on the throne. Thirty-four
  have a story of a few minutes, drawn and animated in a look from their own
  world: Trajan's climbs his column, Caligula's is a farce on a lit stage,
  Commodus's is a gladiator mosaic, Justinian's is gold glass, and Alexander's,
  the longest, runs eleven minutes on a red-figure pot with the Alexander Mosaic
  for Issus and the march on the globe itself. After each, the questions a
  reader asks about what came next. Silent, captioned, and stills for anyone
  who asks for less motion; every ruler also has a plain page of their own.
  You meet the stories along the way, not only in the Rulers list: the first
  path stops at them, the reading offers one wherever its ruler belongs, the
  timeline marks them with coins, and Play through history offers each and goes
  on. A story carries on where you left it and plays at three paces.
- **A way in.** A first visit opens with twenty-five seconds played on the
  globe itself: the hills above the Tiber in 1000 BCE, the founding, the first
  great road drawing south to Capua, Hannibal coming over the Alps, Rome at its
  widest under Trajan, and the empires beyond it joined by the Silk Road. A
  press does not stop it: the first one brings up a Skip button. Then a card
  offers to start at the beginning, choose one of eight paths, or explore
  alone. The first path walks the whole story in time order, and its early
  stops show how the app works as you go.
- **Roads, walls and works, in their years.** 35 roads, 8 trade routes, 7
  frontier walls and 61 single works lie on the land from the year they stood.
  The Via Appia reaches Capua in 312 BCE, Beneventum in 268 and Brundisium in
  244; Hadrian's Wall goes up in 122 CE; the Silk Road opens stage by stage.
  41 rivers and the seas, straits and ranges around them carry the names the
  ancient world used. Press any of them for what it was, how long, and what it
  is called now; press a city again for each thing that stood in it, the
  Colosseum and eight more at Rome in 117 CE.
- **The globe follows the reading.** The places an entry names keep their full
  ink and every other name steps back; a pointer on a place in the text rings
  it on the globe. The events that led to an entry and came of it are marked at
  their own places, a press away, and each says how far off it happened.
- **The Greeks**, from the first Olympic games and the colonies in Italy that
  gave Rome its alphabet to Alexander, the kingdoms after him and what Rome took
  from them, with a path of their own through it all.
- **The Roman world in detail.** 75 regions, each with a control status at
  every event (core, province, client, contested, breakaway, lost), folded from
  deltas so the picture at any year is exactly the sum of what came before.
  Click a region for everything that ever happened to it.
- **The rest of the world, more lightly.** 412 polities, from the Etruscans,
  the Achaemenids and Han China to the Maurya and the Guptas, Kush, Aksum,
  the Xiongnu, the Maya and the peoples of the north, each changing shape over
  time; 602 cities that are founded, renamed and destroyed (Byzantium becomes
  Constantinople, Carthage goes dark in 146 BCE); and the edge of the known
  world, 95 zones dated by who first brought word home, from Scylax and
  Pytheas to the Periplus and Ptolemy.
- **96 corrections** to things almost everyone gets wrong about Rome, gently
  made, with an index of their own.
- **A timeline** that opens up the era you are reading and keeps the rest of
  the story folded either side of it. Scrub it, play it, or type a year in.
  **Eight guided tours**, from fifteen minutes to an evening.
- **One place in the story.** Follow a link, press the timeline or open a
  region's history, and a single row at the top of the reading takes you back
  to where you were, the text and the globe both.
- **Answers where the question comes up.** Press a "Legend" or "Sources
  disagree" mark and the entry says who tells us and how far to trust them.
  Press a dim part of the globe and it says what the ancients called the place,
  when word of it reached the Mediterranean world, and who brought it. Press a
  city named in the reading and the globe turns to it with a card saying what
  it was and what it is called today.
- **Plain notes on Roman words.** The first time an entry uses 'consul',
  'tribune' or 'legion', a press on the word gives a short note and the entry
  where the story explains it. Under the year, the era's name says what it
  means and a line says who ruled.
- **Search** that answers the questions people ask ("first emperor", "why did
  Rome fall"), forgives a wrong letter, and goes across events, people, places
  and polities, and through the whole text: type "tribune" and, after the
  events, it lists the sentences that use
  the word, starting with the one where the story explains it; choose
  "Chang'an" and the globe flies there.
- **Rome's extent at a glance**: how much of the map Rome held at every one of
  the 258 events, as one curve, with the third century's breakaway states drawn
  as a split rather than a loss.
- **One layout for every screen.** The reader docks beside the globe when
  there's room and becomes a sheet underneath it when there isn't, a sheet
  that follows your thumb on the text and has Short and Full. Where a phone is
  better served by something simpler, it gets that. Where the device has a share
  sheet, an entry or a ruler can be shared as its plain page's address.

Everything is static. There is no server, no account, no analytics and no
network call to anywhere but the site itself.

<p>
  <img src="docs/screenshots/mobile.png" alt="LearnRome on a phone" width="300">
</p>

## Run it

```bash
npm ci
npm run dev        # http://localhost:5173
npm test           # the corpus validators, the world layer's checkpoints, the globe's maths
npm run build      # production build in dist/, with a plain reading page for every event,
                   # a contents page (/events/), a 404 page and a sitemap
```

Node 22 or newer, and a browser with WebGL2 for the globe (without it you get
the old flat map).

The imagery tiles are committed, so none of the data steps are needed to run
the app. To rebuild them from the public-domain sources:

```bash
bash scripts/fetch-earth-sources.sh   # about 930 MB into .cache/
npm run build:earth                   # about three minutes
npm run build:sky
```

## Check a build against this code

Each release on GitHub (from 2.0.2 on) carries `learnrome-<version>-files.sha256`,
the SHA-256 of every file in the build the release workflow made from the
tagged commit. To make the same list yourself, with Node 22 (`.nvmrc`):

```bash
git clone https://github.com/deanOcoin/learnrome.org && cd learnrome.org
git checkout v2.0.2                   # the release you are checking
npm ci && npm run build
(cd dist && find . -type f | sed 's|^\./||' | LC_ALL=C sort | tr '\n' '\0' | xargs -0 shasum -a 256 --) > mine.sha256
diff mine.sha256 learnrome-2.0.2-files.sha256   # from the release page; no output means the same
```

Two builds of one commit come out the same, on Linux and on a Mac. Since 2.1.0
that is checked for every release: the build that goes on the site is made apart
from the release's, from the same commit, and is made public only if every file
matches the release's list. Then the page and all it loads from `/assets/` are
downloaded from learnrome.org and checked against that build. From 3.3 the globe's
tiles, some 2,500 of those files, are checked by sample.

## How it works

Vite, React and TypeScript, with the globe written in three.js and a set of
hand-made shaders: a quadtree of imagery tiles streamed by screen-space error,
physically based single scattering for the sky, and territory drawn into an
offscreen target and laid into the land so a province takes the light of the
terrain it covers.

The territory model is the interesting part. The Roman regions are a fixed set
of polygons cut from Natural Earth coastlines. Each event carries a *delta* of
control changes, and `src/lib/resolveControl.ts` folds the deltas to get the
state at any point. The manifests in `docs/content/` pin the expected state at
seventeen checkpoint years and `src/data/events/validate.test.ts` holds the
corpus to them. The world layer around it (`src/data/world/`) is authored by
region with the same discipline: each module asserts who held which point in
which year, and `npm run build:world` fails if any of those stops holding.
Wherever the corpus has something to say about a region, it wins.

More in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md),
[docs/DESIGN.md](docs/DESIGN.md) (how it looks and why),
[docs/content/VOICE.md](docs/content/VOICE.md) (how it sounds),
[docs/content/AUTHORING.md](docs/content/AUTHORING.md) and
[docs/content/WORLD.md](docs/content/WORLD.md) (writing events and the world
layer), [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and
[docs/ATTRIBUTION.md](docs/ATTRIBUTION.md).

## License

MIT, by [Dean Mostafa](https://github.com/deanOcoin). The imagery (NASA,
NOAA), map data (Natural Earth) and star catalogue (Yale) are in the public
domain; the typefaces are under the SIL Open Font License.
