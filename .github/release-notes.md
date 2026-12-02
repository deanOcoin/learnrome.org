The complete site as static files: HTML, JS, CSS, fonts, the event corpus, the globe's imagery tiles and a reading page for every event. Unzip it onto any static host (or run `npx serve .` inside the folder) and it works as-is. There is no server, no analytics and no network call at runtime.

Suggested host configuration (headers and caching) is in `docs/DEPLOYMENT.md`. The zip carries a `_headers` file that Cloudflare's static hosting reads, and `wrangler.jsonc` in the repo serves the folder from Cloudflare with no server at all. `learnrome-2.1.0-files.sha256` lists a hash of every file in the zip, so a copy can be checked against it.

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
