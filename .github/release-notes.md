The complete site as static files: HTML, JS, CSS, fonts, the event corpus, the globe's imagery tiles and a reading page for every event. Unzip it onto any static host (or run `npx serve .` inside the folder) and it works as-is. There is no server, no analytics and no network call at runtime.

Suggested host configuration (headers and caching) is in `docs/DEPLOYMENT.md`. The zip carries a `_headers` file that Cloudflare's static hosting reads, and `wrangler.jsonc` in the repo serves the folder from Cloudflare with no server at all. `learnrome-3.3.5-files.sha256` lists a hash of every file in the zip, so a copy can be checked against it.

In 3.3.5:

- On an iPhone the music plays even with the ringer off. The first tap on the speaker in the opening film starts the music. It used to take two.
- When you return to a story from another app, the music comes back with the pictures. If you turned it off, it stays off.

In 3.3.4:

- The globe turns more freely under a finger and moves more smoothly from one entry to the next. On a slower screen the map can give up a little detail as it turns and draw it back in when it comes to rest.
- In the opening film Rome's gold spreads across the land before the frontier is drawn. On the way back from the Silk Road the globe makes room for the three ways into the story. It used to jump to one side.
- All thirty-four stories have new words and finer drawings. The captions keep the same type from one story to the next. The music still falls quiet for Caesar at the Rubicon.
- On a small phone held sideways the time lens has room to say what changed between its two years. The button that closes it stays clear of the folded reading.

In 3.3.3:

- Each of the thirty-four rulers has a tune of their own. It comes back at the end of the story. At the Rubicon the music falls quiet for Caesar's words and a drum sounds as the army steps into the water. At Constantinople you hear the gun fire, then the stone hit the wall.
- Play the story starts the music with the pictures. The speaker turns it off and on. The opening film and a story opened from a link start quietly. Change the pace and the notes still fall in the same places.

In 3.3.2:

- Search finds names without their accents: cadiz, merida and leon find Cádiz, Mérida and León. Typed with an accent they are found too, and the whole word is marked. A town's modern name is no longer read as a misspelled ruler, so Constanța, Tarquinia and Trapani find their towns.
- On a phone the time lens says its whole sentence, what stood in each of its two years. It was often cut before the second one. Where there is less room it uses fewer words: "Inside, 217 BCE: Lucania & Bruttium, Apulia and Magna Graecia under Rome. Outside, 216 BCE: the same three contested."
- On a phone held sideways the reading steps aside while the lens is open, the glass is larger, and the sentence, which mostly had no room there, stands beside it. Closing the lens brings the reading back where you had left it. An entry or a land's page opened under the lens, from the search or the globe, closes it and shows itself.

In 3.3.1:

- On a phone or a tablet, Back closes what is open over the map, one thing at a time, before it leaves the entry: the menu, search, the paths, a land's page, the time lens, the key, a ruler's story. After a story watched during Play through history, Back no longer leaves the site.
- Cyprus and the northwest of Spain turn Roman when they did. Cyprus is the Ptolemies' until 58 BCE, theirs again from Caesar's gift in 48, and Rome's with Egypt in 30. Asturia et Gallaecia is a land of its own, which the Gallaeci, the Astures and the Cantabri hold until Augustus's war and the Sueves from 429.
- At the end of a story played in order, Next, Read the story and the other buttons answer the first press while the next story counts down.
- The globe lands on an entry's own view when a phone is turned, or its sheet moves, while the camera is still on its way there.
- The play speed stays on the screen beside a story's offer on tablets and in small windows, and the offer keeps clear of Pause on a phone held sideways.
- The key lists another people's color only in the years somebody on the globe wears it.
- Closing a land's page puts the reading back where you had left it.

New in 3.3:

- The land is sharp. Relief over the Roman world comes from a survey four times finer than before (NOAA's ETOPO 2022, about 450 meters), with NASA's 500 meter imagery over all of it, so mountains, valleys and coasts hold up at every entry's own view. Most of the large modern reservoirs are gone from it, from the Tagus and the Dnieper to the Euphrates, the Nile and the Punjab.
- The provinces are drawn where they were, checked against a thousand ancient towns. Syria reaches the Euphrates with Antioch and Damascus in it, Petra is in Arabia, Ephesus and Pergamon in Asia, Veii and Caere across the Tiber with the Etruscans, Trier in Belgica, Salzburg in Noricum and Pola in Italy. Gaul is Roman to the Rhine from Alesia on, Dacia is the province it was, with the free Dacians outside it, and Commagene has its own land and its own history.
- Borders follow the land. A frontier runs along the river, the mountain crest or the wall it ran along, the Rhine, the Danube, the Alps, the limes, Hadrian's Wall and the Antonine Wall, where it was a straight line between a few corners; elsewhere it wanders a little, since nobody surveyed it. How to read the globe says how far to trust the turns.
- Every power on the globe wears the color the Key gives it, over desert as over forest, and the Key names who wears it in the year on the globe. Rome's gold no longer changes shade along straight lines.
- After the opening's film, Start at the beginning flies down to the crossing of the Tiber, where the globe had stayed far out, and on a phone the first path's lines stay on the screen at every stop.
- It comes up sooner. On a slow phone the globe appears about a second earlier, a view's color arrives ahead of its relief, and the globe's tiles are kept for a year instead of being asked about on every visit. A window dragged to a sharper screen turns sharp at once.
- Every sheet has one shape, with its title and close button in the same place, and scrolls from the keyboard as soon as it opens. Names on the globe stand clear of the dark behind the timeline and off each other.
- The time lens keeps its ground and its year when a phone is turned or a window resized, brings the next entry's place under its glass on a phone, and has its sentence on small screens too. Escape closes what is open over it before it closes the lens.
- In a ruler's story a tap that brings the controls back does nothing else, captions keep clear of the controls on a phone held sideways, and the end card has one clear way on.
- An entry can be read with the page zoomed to 400%. Small labels are larger, with forced colors the timeline has a ground of its own, and a screen reader hears a land's name without the same words after each one.

New in 3.2:

- The time lens. On any entry with a place, press the lens beside the globe, T, or "Compare with" in the reading, and a glass opens over the entry's own ground showing it in another year: the territory, the frontier, the roads and works that stood, and that year's names. A line under it says what differs, which entries fall in between and what each changed there, and where the map simplifies. Turn its rim (or twist two fingers on a phone) to move through the years that changed something inside it; Return, a double-click or a double-tap steps through, and the glass's year becomes the globe's. Seventeen comparisons are written by hand, each with the sources' doubt beside its claim, among them the founding of Rome, Dacia, Alexandria, Jerusalem under Bar Kokhba, Gaul, Vesuvius, Teutoburg and Italy in 476.
- A change spreads out from where it happened. When an entry moves a frontier, the lands take their new color outward from its place, nearest first, once the camera has landed.
- A calmer screen. The interface is flat planes of near-black with one hairline, no frosted glass; the top bar is Search, Rulers and Menu; the reading stands on the night beside the globe, with no box around it; gold is kept for Rome's lands and the year.
- The globe reads better: a deeper sea and warmer land, lit from far out like a film's Earth; Rome's gold holds over desert and forest alike; names on gold or bright sand stay readable; from far out small lands' names give way rather than stack, and the entry's own lands keep theirs; the entry's own road, route or wall is drawn a step heavier; and in the opening's film Rome's name stands on Latium.
- The timeline has a scale of round years under the line, a hairline between eras too narrow to name, and on a phone a swipe up from it lifts the reading instead of jumping it.
- Search lists each result with its date, the words that matched and what it is; a year typed comes first with who ruled then.
- The reading offers "Compare with" and a year wherever the lens has something to show, names the last change near a quiet entry's place, and its foot gives an entry's whole span.
- On a phone held sideways the reading runs down beside a timeline wide enough to use, and the controls step out of each other's way.
- Touch targets, focus rings, headings and landmarks were gone over; the reading is the page's main part on a phone and a desktop alike.

In 3.1.3:

- While the opening's film plays, the timeline and the reading follow the year on the globe, and a ring beside Skip empties with the seconds. The card that follows offers the story of the ruler whose empire it rests on, and Explore on my own begins on that map.
- Rome's lands are one gold from Britain to Egypt, whatever forest or desert lies under them, and the empire's outer edge is a firm line with a soft band either side.
- The timeline carries a low silhouette of how much of the map Rome held at each event.
- An entry marked at a place lists what happened on the same ground in other years, and a city's card names every work standing in it that year.
- Search finds an entry by the places it draws on the globe, and a link to an entry that does not exist opens search with its words.
- Page Up and Page Down step through events, H folds the reading away, and keyboard focus has a ring of its own.
- On a phone, small controls are a fingertip's size, and a row of What led here or What came of it shows its line on the globe.
- The globe asks less of a phone's graphics for the same picture.

In 3.1.2:

- The opening shows how many seconds are left and comes to rest with the empire in view as the three ways in appear. On a phone the camera stands a little farther back from Italy.
- The globe skips drawing lands out of sight as it turns.

In 3.1.1:

- The opening no longer stops at a press or a drag. The first press, key or scroll brings up a small Skip button, and Skip or Escape leaves the film; until then it plays on. On a phone the Skip button holds still while the captions change.

New in 3.1:

- A first visit opens with twenty-five seconds played on the globe itself: the huts above the Tiber, the founding, Rome's first great road, Hannibal over the Alps, Rome at its widest under Trajan, and the empires east of it joined by the Silk Road. A press brings up a Skip button, and "Watch the opening again" is at the foot of How to read the globe.
- Roads, walls and trade routes in the years they stood: 35 roads, 8 trade routes and 7 frontier walls. The Via Appia reaches Capua in 312 BCE and Brundisium two stages later, Hadrian's Wall goes up in 122 CE, the Silk Road opens stretch by stretch. A road draws itself along its course as you step into its year.
- 61 single works, from the Great Pyramid and the Pharos to the Colosseum and Hagia Sophia. A city where one stood wears a small arch: press it for what stood there, and again for each one's own card.
- 41 rivers and the seas, straits and ranges around them, under the names the ancient world used. Press any road, wall, river or sea for what it was, how long, and what it is called now. Search finds them by either name ("Rhine" finds Rhenus), and the key lists what stands in the year on screen.
- The globe follows the reading. The places an entry names keep their names while every other name steps back, and a pointer on a place in the text rings it on the globe. The events that led to an entry and came of it are marked at their own places, a press away, and their rows say how far off each happened.
- The thread. Point at a row of "What led here" or "What came of it" and a dotted line runs across the globe from the cause's place to its effect's; open the row and the camera holds both ends. On a phone the open row has "Show on the globe".
- Every ancient source says how long after the event it was written ("written about 70 years later"), unless its note already does.
- The globe keeps up with a hand. A drag along the timeline or a held arrow key passes through the centuries without the camera chasing every event, and what each event changed glows for a moment as you pass. A mouse wheel's notch is eased, J, L, I and K turn the globe, and on a phone a second tap held and slid zooms with one thumb.
- Eleven more events have their place marked on the globe, among them Eleusis, Nicaea, Milan and Cape Bon.

In 3.0.1:

- On an iPhone, tapping into search, the date box or a filter no longer zooms the page in.
- The Elagabalus entry no longer claims his grandmother, mother and aunt held more power than any Roman women before them; Livia and Agrippina are a match for them.

New in 3.0:

- Rulers. Every ruler of Rome from the kings to 476, with Philip of Macedon, Alexander, Pyrrhus and Cleopatra, and Justinian and Constantine XI at Constantinople: in time order, or sorted by land won, deaths in war (the ancient figure, who gives it, and what historians make of it) or years on the throne. Open it from the top bar, the menu, search or the key R.
- A first visit starts at the beginning. One press follows the story in time order, from the first huts above the Tiber to 1453, and the first stops show how the globe, the timeline and the reading work, while Rome's reach grows on the globe behind the opening card.
- The stories come up as you go: a card in the reading at a ruler's events, coins at the start of each era and on the timeline, an offer at each path's stops, and in Play through history, which offers each story as it reaches it and then goes on by itself.
- Thirty-four of them have a story: a few minutes of drawn and animated pictures with captions, each in a look from its ruler's own world. Trajan's climbs his column, Augustus's is carved as he speaks, Caligula's is a farce on a lit stage, Commodus's is a gladiator mosaic, Justinian's is gold glass, Constantine XI's ends on the land walls in 1453. The campaigns are flown on the globe itself. After each story come the questions a reader asks about what came next. Silent, with captions, a "Read instead" text version, and stills for anyone who asks for less motion.
- Alexander's story is the longest, eleven minutes in four acts, on a red-figure pot, with the Alexander Mosaic for Issus and seven scenes seen through his own eyes.
- The Greeks: 32 new events, from the first Olympic games and the colonies in Italy that gave Rome its alphabet to Alexander, the kingdoms after him and what Rome took from them, and an eighth guided path, "Greece and Rome".
- A truer map of the east. From Severus to Jovian, Rome holds northern Mesopotamia, not Babylonia, and northern Mesopotamia, Corduene and the middle Euphrates are regions of their own. Spain goes back to Claudius II in 269, who has an event of his own.
- Every ruler has a plain page of their own at `/rulers/<id>/`, with the story told as text and its questions, and a list at `/rulers/`.
- A story carries on where you left it, and plays slower or faster if you like.
- Plain notes on Roman words. The first time an entry says "consul", "tribune" or "legion", press the word for a short note and the entry where the story explains it.
- Under the year, the era's name says what it means, and a line says who ruled Rome that year. On a phone that line is in the reading.
- Search answers the questions people ask: type "first emperor" or "why did Rome fall" and the answer comes first. A wrong letter is forgiven.
- On a phone the reading moves with your thumb on the text, and has Short and Full beside the date.
- Share an entry or a ruler as its plain page's address, wherever your device has a share sheet.
- An entry for Elagabalus, 218 to 222, so every story has its place on the timeline. 258 events in all.

New in 2.1:

- A first visit opens on the whole planet, from space, and offers the guided paths over it, instead of a dialog that covered the globe.
- Answers where the question comes up. Press "Legend", "Reconstructed" or "Sources disagree" on an entry and it shows who tells us and how far to trust them.
- Press a dim part of the globe and it says what the ancients called the place, when word of it reached the Mediterranean world, and who brought it. The reading notes when the horizon moves.
- Cities named in the reading are links: press one and the globe turns to it, with a card saying what the place was and what it's called today.
- Search reads the whole text. Type "tribune" and, after the events, it lists the sentences that use the word, starting with the one where the story explains it.
- At a glance draws how much of the map Rome held at every one of the 224 events, as one curve.
- A contents page at `/events/`, a proper 404 page, and print styles for the reading pages.
- The chrome is a touch sleeker: frostier glass, and the top bar's three buttons share one control.
- Hardening throughout: the site sends no referrer, turns on Trusted Types, and every build checks its own output before it can ship. A crafted link can no longer stall a tab, "Forget what I've read" forgets at once in every open tab, and a page translator no longer breaks the reader. How to report a security problem is in `SECURITY.md`.

2.0.1 fixed dragging the timeline: the playhead stays under your pointer or finger as you drag and settles onto the event when you let go.

New in 2.0, since 1.0.0:

- The map is a globe now. Blue Marble imagery with real relief, an atmosphere, the stars where they stood in the year on screen. It needs WebGL2; without it you get the flat map from 1.0.
- The rest of the world is on it: 412 polities that change shape over time, 591 cities that get founded, renamed and destroyed, and a veil over everything the Mediterranean hadn't heard of yet.
- All 224 events rewritten in one voice, each with a short and a full reading, and a good number of factual fixes made along the way.
- A way back. Follow a link, drag the timeline or open a region's history, and one row at the top of the reading takes you back to where you were, text and globe both.
- The timeline is one scale with the era you're reading opened up and the rest folded either side.
- One layout for every screen instead of separate desktop and mobile ones.
- A plain reading page for every event at `/events/<id>/`, and a sitemap.
- Search covers people, places and polities as well as events.
