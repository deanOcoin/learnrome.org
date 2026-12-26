# Design notes

The reference for how LearnRome looks and sounds, and why.

## The idea

The first version was a surveyor's instrument: a dark-field map of the
Mediterranean where the land itself was bronze and saturation meant Roman
control. That argument still holds. What changed is the ground under it. The
map is now the real Earth, seen from space, and the colors are laid *into* the
land rather than painted over it, so a province takes the light of the terrain
it covers and the Apennines still show through Roman gold.

Everything else stands in the dark around that planet. The globe always fills
the window; the reading, the timeline and the handful of controls have no boxes
of their own but stand where the globe is faded toward the black of space, and
it re-centers itself in whatever room they leave.

The chrome was once dressed as a surveyor's sheet too: serif type, corner
ticks, flat tinted boxes. It read as formal, and in November 2026 it gave way
to one sans-serif family on panels of frosted glass, with gold buttons that
glowed. That was still a layer to look through, and in 3.2 it went as well. What
is left is flat: ivory words on near-black, one thin ivory hairline where an
edge is needed, and gold kept for Rome, for the year on screen and for the line
under a choice that is on. The planet, the reader, the timeline and the
controls are where they were; the top bar came down to Search, Rulers and a
menu.

## The globe

- **Surface.** NASA's Blue Marble from July 2004: the Mediterranean is dry and
  gold, Europe green, the Sahel in its rains. Relief comes from NOAA's ETOPO
  surveys, at 450 m over the Roman world and its neighbors, and is
  exaggerated more from orbit than up close, so mountains read at every scale
  without turning into cliffs. Shallow seas take their color from the depth.
- **Borders.** The authored borders are straight lines between a few corners,
  which is all that is known, and drawn that way over a real planet they read as
  a survey's, and a wrong one. So the build bends them to the land: a border
  near a river or a crest it was plainly meant for runs along it, and elsewhere
  it wanders a little. Neighbors still share every edge, no border passes a
  named place, and "How to read the globe" says what the turns are worth. Two
  states of one color are parted by the same lighter edge that ends any fill,
  only softer; never by a dark line.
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
- **The past, not the present.** Most large reservoirs behind modern dams are
  painted out of the imagery. Coastlines that have moved since antiquity are not
  put back; that is noted in "How to read the globe".
- **What was built.** Roads, frontier walls and trade routes lie on the land in
  the year they stood, as lines finer than any border: a road is a thin solid
  line with a dark edge so it holds on pale ground, a wall a heavier line cut
  into stones, a route a line broken into short dashes, dark-edged like a road,
  because nobody built a route and no one track was it. (Dots are kept for the
  thread between two events.) A line's name stands just beside it, never on
  it, where its own stroke would strike the name through. They thin out as the
  view widens and the lesser ones go first,
  so the whole Mediterranean shows a dozen great roads and a province shows its
  own. A small arch marks a single work (a harbor, a library, a mine). Rivers
  are the palest lines of all, and seas, straits and ranges carry the names the
  ancient world used, set wide and quiet like a chart's.

## Color

One rule from the start survives intact: **warm means Rome, cool means everyone
else.** All color lives in `src/index.css` `@theme`; the globe reads it from
there at start-up.

| Token | Role |
|---|---|
| `--color-space` | behind the planet |
| `--color-sea`, `--color-panel*`, `--color-line*` | the blue-slate chrome |
| `--color-ink`, `--color-ink-dim` | text |
| `--color-accent` | the current thing: the year, the playhead |
| `--color-patina` | one meaning only: a correction, the verified reading |
| `--color-road`, `--color-route`, `--color-river` | what was built on the land, and its rivers |

**Rome** is one warm hue at four saturations: `core`, `provincial`, `client`,
`contested`. Breakaway territory is the provincial hue hatched, conquests about
to be given back are dotted, and former Roman land keeps a dashed ochre ghost
of an outline. The color keeps close to one lightness wherever it lies: the
land moves it only a little, so its texture and valleys read and the relief
comes from the light, but forest and sand under the same gold give the same gold.
(It had followed the land's own brightness so far that a province over Britain
came out rust and one over Egypt cream, which is how a client state and a core
land are told apart.) From a distance it is laid on more fully; close over a
province the land's own texture shows through again. The empire's outer edge is
a firm gold line with a soft band of gold either side of it, so where Rome ends
reads from orbit; a province's border is the quiet hairline inside it.

**Everyone else** is a cool or neutral hue by family. The six rival hues of the
corpus (Carthage, Hellenistic, Parthian and Persian, Celtic, Germanic, steppe)
double as the families they name, so Ptolemaic Egypt in the corpus and the
Ptolemies in the world layer are the same color. Over sand, whose yellow would
turn a cool color to gray, the ground under a state gives up most of its own
color first, so Parthia is the indigo the Key shows and Egypt its teal. The other thirteen families
(`--color-world-*`) cover the rest of the planet; the Iberians and their
neighbors have one of their own, so they don't read as Celts. Peoples rather
than states get a dotted, softer edge.

**Roads and routes** keep the rule: Rome's roads and walls are a warm cream,
anyone else's (the Persian Royal Road, the Great Wall) a cool gray-blue, and a
trade route is cool too, since it was nobody's. Rivers are a lighter blue than
the sea they run to.

**The veil.** What the Mediterranean world hadn't heard of yet is desaturated
and dimmed, with a blurred edge, because the edge of the known world was a
blur of rumor. Names there wait until you zoom in.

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
and tracked for regions, plain for powers and places, and spaced wide in
sentence case for seas, straits and ranges, as a chart sets them. No small
caps, no italic labels, no Roman numerals as labels.

Labels are plain words: sentence case, in the page's own type, a step quieter
than what they head (`.eyebrow`). 'Previous · 217 BCE', 'On the globe', 'Middle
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
  is a column on the right, on a dark that feathers into the globe at its left
  edge, and folds away to a small card; the timeline runs along the bottom on a
  fade of the same dark, and the year is set large in the top left. On a phone
  the reader, its card and a path's bar step aside while the time lens is open:
  beside them the glass had no room for its sentence.
- **Bottom**, on narrower screens: the reader is a sheet with three heights,
  the timeline its footer, and the globe gets the space above.

The choice is made from the viewport, never the user-agent, so "Request
Desktop Site" works. `?dock=side` or `?dock=bottom` pins it for testing.

The phone and the desktop need not be served the same. Where something only
half fits on a phone, the phone gets its own simpler form rather than one
component bent to do both: the phone's timeline sheet says '12 stories' in an
era's heading, a path is a row of the sheet's own header, and the line saying who
ruled sits in the reading instead of under the year.

**The opening.** A first visit opens on the planet whole, from space, with the
reading folded away (the side reader to its card, the sheet to a peek): the
globe is the thing to see first, and the paths used to cover it. Once it has had
the window to itself for a moment, one card comes up, with no box round it (at
the low left on a desktop, over the planet's foot on a phone): 'The story of
Rome, on a globe', a sentence on what the place is and that thirty-four rulers
have an animated story on the way, and three ways in, 'Start at the beginning' on
the one cream button (the first path from its first stop), 'Choose a path' and
'Explore on my own' in plain words. Under them, a quiet row offers the story
behind what the globe shows: Trajan's over his empire after the film, and after a
skip the first story from the reader's own entry on (Romulus's, on a first
visit). The stories are the quickest way in, and a first visit used to meet them
two menus deep. On a phone held sideways the card takes the folded reader card's
place at the top right while it is up, and the planet stands beside it. While the
card waits, Rome grows behind it: the globe looks at the Mediterranean and the big
year steps through eight moments from the first
consuls to 476, a few seconds each, three times round, then rests on Rome at its
widest under Trajan until the reader chooses. Rome's own name stands on its
land, as every other power's does. It is only a look. The address, the reading
and what has been read never move, and the first press, touch, key or wheel
stops it for good (Tab alone does not: moving the focus to the card is not a
choice yet); it never runs for reduced motion or in a hidden page. A phone's
year lives in its
sheet, which stays with the reading, so while it runs the big year stands over
the phone's globe too. The paths are the same dialog as ever, and closing it
goes back to the card. The first choice ends the opening and brings the reading
back: 'Start at the beginning', a path, play, any move to another event,
a region or a power pressed, or the reading opened by hand. 'Explore on my own'
(and Escape, which means the same) begins on the map in front of the reader,
Rome at its widest after the film, with the reading still folded: it used to
fly back to the huts of 1000 BCE. A press on the card does not stop Rome growing;
the choice it makes does.

While the film plays and the card waits, the screen keeps one clock: the
timeline's playhead and the phone sheet's title follow the year on the globe,
and the folded reading, which names the reader's own entry, is out of sight until
a way in is chosen.

**The paths.** The first path is the whole story in time order, thirty stops
past the events that carry the best of the rulers' stories, and its first eight
stops teach the app as they go: a path can give a stop one line (`notes` in
`src/data/tours.ts`), shown in the bar under the path's name (the gold and the
other colors, the stories, Short and Full, the timeline, the key, the dim lands,
a power pressed). Each line says only what is on screen at that stop; a line
that talks about something the reader cannot see teaches nothing. On a phone
there is no bar: the sheet's header is the path's row, with the year, 'Stop 3 of
30', the next stop's name between the two arrows, and the stop's line under
them, so it still shows when the sheet folds to a peek for a line about the
globe. The count opens a list of the path's stops (a list under the bar on a
desktop, a sheet on a phone, where Leave is too). At a stop whose event offers a story the bar offers it,
'Watch Romulus's story, 3.5 min'; the path waits while it plays, and closing it
comes back to the same stop. The chooser shows each path's coins and how many
stories it passes, and the recap names them and offers the ones not yet watched.

The title is said once. In the side reader, a slim strip with the year and the
title takes over at the top as the heading scrolls away, with a hairline that
shows how far you've read; clicking it goes back to the top. On the phone the
sheet's header works like iOS's large titles: while the heading is on screen
its arrows carry the neighboring years, and the compact year and title appear
only once the heading has scrolled under it. At peek the sheet is exactly its
header and the timeline, with no sliver of text.

**The way back.** The reader has one place in the story, and whatever else it
shows is a look from there: a region's or a power's history, or an event
reached by a link in the reading, the timeline or search. While it shows a
look, one row heads it (above the reading in the side reader, in the
sheet's header on a phone): 'Back to Cannae · 216 BCE'. One press puts the text
back where it was left and the globe back on the event, however many looks
deep the reader had got and however far they read on from one: following a
link and then pressing Next a few times is exactly how a reader loses the
thread, so Next from a look is still a look. The row goes when the reader takes
it, when they come to the place by any road, when they press 'Carry on here'
beside it (where they are becomes the place), or when they take a path.
Escape, with nothing else open, is the way back too. It is the one control for
this, in one place and one set of words: a second 'Back to' card at the end of
a look, tried for a few hours, read as another feature. The row's arrow turns
back on itself, so it is never taken for the plain arrow that means the event
before. Around it, the timeline marks the place with a ring, the folded reader
keeps the row under its card, and the globe's 'Center on this event' button
takes a ring and says what it will show ('Show Cannae') once the view has been
turned away: that one is about the view, not the place.

While a region's or a power's history is open, Previous and Next step aside (the
side reader's foot, the arrows in the phone's header): they stepped an event
the panel wasn't showing, under a heading that named something else.

A dialog is named once, by the name on the button that opens it ('Common
mistakes', 'How to read the globe'). There is no small label over a title
saying the same thing in other words.

**The timeline** is the whole story on one scale, opened up where the reader
is. The era of the open event (or the path being walked, end to end) gets most
of the bar: its years ruled in round numbers, its main events named, room to
pick one out. Every other era stays on the bar either side of it, folded to a
smaller scale, lower and set back, over its own name. One scale throughout, so
the playhead always stands over the era it is in (an earlier version kept the
eras on a row with a scale of its own, and the playhead stood over the wrong
name). An era with more in it gets more of the bar, and a folded stretch shows
only its main events. A band too narrow for its name is a plain tile, named
under the pointer. A press on another era's band opens that era without moving
the reader; the switch at the bar's end ('One era', 'Whole story') goes between
the opened view and every event at one even scale, one half always lit, and
that choice is kept. The bar holds still under a drag and opens the era the
drag ended in when it is let go. Under its ticks lies the shape of Rome's
reach, a low gold silhouette of how much of the map Rome held at each event, as
a share of the most it ever held (the sums At a glance draws, never square
kilometers): it rises through the Republic, stands highest under Trajan and falls
away to 476, in whatever stretch the bar is showing. The phone's rail carries it
along its well.

Anything that can be pressed shows a hand under the pointer, on the globe and
off it (`index.css`, in the base layer, so a drag handle's grab or a disabled
button's arrow still wins).

Most controls are a mark or a word with no box, and answer a pointer with a
faint wash or a line under them (`.btn-ghost`). A button that moves you on (Play,
'Carry on') is an ivory ring (`.btn-accent`), and a screen has at most one filled
button, cream with dark words, on the likeliest next step ('Start at the
beginning', 'Start'). None of them is gold but Play, and only while it runs. The
top bar is no bar: the site's name at the left, then Search, Rulers and the
menu's three lines at the right, standing on the dark at the globe's top edge.
Paths, Common mistakes and Rome at a glance are rows in the menu.

Surfaces are flat. Whatever has to stand over the globe, or over another sheet,
is a plane of near-black edged by one ivory hairline (`.glass`, and
`.glass-strong` opaque for a sheet: the names are older than the look, and
nothing is blurred). A list is rows between hairlines rather than boxes in a
box. The few boxes left inside the reader and the sheets (`.surface`) are a
breath of ivory inside a fainter hairline, and a card that can be chosen
(`.plate-hover`) draws its edge only under the pointer or the keyboard. All of it
is `color-mix()` on the palette's tokens.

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
transitions cut rather than queue and the camera waits for the reader to rest
on an event before it flies there; the regions an event changed glow for a
moment as it is passed, so a drag through a century shows where the map is
being redrawn. Nothing animates on the first paint, and under
`prefers-reduced-motion` flights are cuts, nothing flashes or counts, a wheel's
zoom and a key's turn land at once, and every final state is right without its
animation.

A road draws itself along its course when the reader steps into the year it
opened, from the end it was built from, and is simply there when years go by
faster. That is the same rule as the rest: it moves because it says when.

**The opening's film.** A first visit begins with about twenty-five seconds in
which the globe shows what it can do before anyone is asked to choose: the
planet turns to Italy and falls to the hills above the Tiber in 1000 BCE, the
city is founded, the Via Appia draws south to Capua, Hannibal's line comes
over the Alps, Rome's gold spreads to Trajan's reach, and the camera pulls out
to Parthia, the Kushans and Han China with the Silk Road crossing all three.
A short caption stands at the foot of each shot. The year pauses at the
opening of Trajan's eastern war in 114. The caption tells how far his army
had gone by 116.
Only the film's own names show while the years run, and at the end four lands
are named as the last sentence names them, each on its own ground clear of the
silk's line. The camera stands a little farther from Italy on a phone. The
seconds left stand at the end of the line, a ring that empties as they run with
the number beside it, and Skip comes in beside them when it is offered (on a
phone, above the line's right end). The last shot brings the globe to rest where the card will
leave it room. The map's names come up with the card.
The reading and the timeline step back, and the globe's buttons and key leave until it is over. A press, a key
or a scroll does not stop it: the first one brings up a small Skip button by
the sentence (beside it, or above its end on a phone), where it stays. Only
Skip or Escape leaves the film early, and until it is over the rest of the page
is in sight and out of reach; the card with its three ways in follows either
way. It never plays twice unless asked for, at the foot of 'How to read the
globe', and never under `prefers-reduced-motion`, where the card comes as it
always did.

The rulers' stories are the one place where motion is the point rather than a
signal: there the pictures move because they tell, and the rules above govern
everything around them (the sheet, the controls, the captions).

## The rulers and their stories

The Rulers sheet is named by its button and reads like the other sheets: every
ruler in time order under sticky era headings, the thirty-four with a story as
rows that invite a press (a coin, the name, the reign, a line, the story's
length), the rest quiet in the dim ink, opening a short card in place. Sorting
by land won, deaths in war or years ruled turns it into one ranked list where
each figure says what it counts and who claims it, and the rulers with no fair
figure wait below a divider, never ranked as nought. "Deaths in war" is the
label, never "kill count": the figure is the ancient sources' claim, and the
modern view stands beside it. The coins are drawn by the same code as the
stories, from each ruler's features.

The stories are found where the reader already is, not only behind the Rulers
button. An event that carries a story has a row high in the reading, after the
summary and before 'On the globe': a ring to press, 'Watch Trajan's story', its
length and how it is told ('carved in marble relief'). Its room is kept from the
first paint, so nothing under it moves when it comes. It has three states: 'Watch
Trajan's story'; 'Carry on Trajan's story, from 1:08', once it has been left part
way; and, once watched to its end, 'Watch Trajan's story again'. The first event
of an era lists the era's rulers' stories as coins with names (wrapped in the side
reader, one row that scrolls sideways on a phone). Play through history offers
each ruler's story the first time it reaches it, in the path bar's place, 'Watch
Julius Caesar's story, 6 min' in cream beside 'Keep going', which fills as a short
wait runs out; then it goes on by itself. The wait holds while a pointer rests on
the offer or focus is in it. What has been watched stays in the browser with what
has been read, and 'Forget what I've read' clears both.

Each story wears a look from its ruler's own world and uses it as a device, not
a filter: Trajan's story climbs his column, Augustus speaks as his own account
is carved, Caligula's is a farce on a lit stage, Commodus is a gladiator mosaic,
Diocletian is drawn up on an architect's sheet, Justinian stands in gold glass,
and Romulus Augustulus is told in the same shadow puppets as the Romulus he was
named after. No two neighbors in time share a look. Where Rome faces someone,
Rome is warm and the other side cool, as on the map.

A story is a diorama of cut paper filmed by a slow camera: big shapes first,
four depths, fog toward the sky, a lit edge on the sunward side of each cut-out.
First person is kept for the moments that earn it (the horse turned to face the
sun, the Rubicon at night, the leap into the Malli citadel). The pictures can
change from a coin to a mosaic in an instant. The captions keep the same
Inter face through every change. Only one runs at the foot of the screen at
a time. A place or date can stand above it. Chapter headings keep the type
of the scene. On a short phone held sideways, a figure and its source sit
beside the emblem so the reader can see both.

The storyteller speaks in the present tense, names the author where a detail
rests on a single account and calls a legend a legend. The humor lives in the
drawing and in true or traditional anecdotes, aimed at the powerful, never at
the dead. Killing is never shown. Under
`prefers-reduced-motion` a story is a sequence of stills that change with the
captions, with cuts instead of flights.

The player's controls stay few. One pace button says the pace in words ('Usual
pace', 'Slower', 'Faster') and goes round them on a press, with - and + on the
keyboard. While a story plays a quote names only its author, cut at the first
comma, so the doubt goes first ('Brutus as Livy tells it'); paused, the whole
reference shows. At the end the card holds the questions, 'Read the story' (its
text in the questions' place), the way back and, in a chain, the next story,
which starts after a few seconds, says so, and waits while the card is in use;
'Stay here' stops it. On a small screen the card itself scrolls, each part
opening at its top.

## Helping people learn

Small things that orient a reader, all derived from data the app already has:

- After a jump, the 'On the globe' card says what changed on the way ('Since
  216 BCE, …'), with the regions to open.
- When no frontier moves, it points back to the last change that did.
- The first event of an era opens with a band: the era's span, how much Rome
  held as it began and ended, and its turning points ahead.
- Causes and consequences run nearest first and say how far away in time. A
  row opens in place: what happened and why it matters, two short paragraphs,
  so a reader who only wanted to know what a thing was never has to leave the
  entry. 'Open this event' goes there, and keeps the reader's place.
- A row of those lists is also a line on the globe: dotted, cream, from the
  cause's place to its effect's, with the far end named and dated ('Cannae, 216
  BCE'). It shows while the pointer or the keyboard is on the row and stays
  while the row is open, when the camera pulls back to hold both ends if the
  far one is out of sight. An end that is a region is set as the globe sets
  regions. On a phone the reading
  covers the globe, so the open row has 'Show on the globe'. An event with no
  one place (a law, a reign) draws nothing.
- Wherever a look leads, one row at the top of the reader is the way back, and
  the text returns to where it was left.
- The sources fold under their authors' names; the works and the notes on them
  open on request. An ancient source says how far it stands from the event, in
  the work's own tone and in round numbers ('written about 70 years later'),
  unless its note already says so. A modern historian gets no such line.
- Read events are marked quietly on the timeline and in the lists; search
  remembers what you read lately; a path remembers where you stopped and ends
  with a recap. All of it stays in the browser's localStorage, and 'Forget what
  I've read', in the menu and in 'How to read the globe', clears it.
- Places the text names turn the globe to them.
- While the reader rests on an entry, the regions and cities its text names
  keep their full ink on the globe and every other name steps back, so two
  city-states in an entry about them are the two names the eye finds. A
  pointer or the keyboard on a place in the text rings it on the globe and
  dims the rest further. A hand on the globe puts all the names back.
- The events an entry leads from and to are small marks at their places, named
  and dated ('Zama, 202 BCE'), while the view is no wider than a quarter of the
  planet. A press opens that event and keeps the way back. In the reading their
  rows say how far off each happened ('800 km away').
- Roads, walls, routes, rivers, seas and single works can each be pressed for a
  card: what it was, when, how long (in Roman miles too, for a Roman road),
  what it is called today. A city's card lists what stood in it that year
  ('The Colosseum: an amphitheater, from 80 CE.') and says that a press on the
  city again brings more: each work's own card in turn, numbered ('2 of 9 in
  Rome'), then the city again. Search finds them by either name, and the key
  lists the kinds standing in the year on screen, in the color they have then.
- A Roman word the reading uses as if known ('consul', 'tribune') is marked the
  first time it appears in an entry, with a line of fine dots in the text's own
  color: quieter than a place's solid line, and the word keeps its face and
  color. A press opens a short note card under the line, with the entry
  where the story explains the word.
- Under the year, the era's name is a button that says what the name means, and
  a quiet line names who ruled that year, each name opening that ruler.
- On a phone the reading has Short and Full beside its date, and the sheet
  follows a thumb on the text. A second tap held and slid zooms the globe under
  one thumb.
- The arrows are the story's, so J, L, I and K turn the globe from the
  keyboard.

## Voice

See `docs/content/VOICE.md`. Every word in the app, from a six-hundred-word
event to a two-word button, should sound like one kind, deeply knowledgeable
and slightly humble history professor talking with you across a table.
