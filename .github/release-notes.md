The complete site as static files: HTML, JS, CSS, fonts, the event corpus, the globe's imagery tiles and a reading page for every event. Unzip it onto any static host (or run `npx serve .` inside the folder) and it works as-is. There is no server, no analytics and no network call at runtime.

Suggested host configuration (headers and caching) is in `docs/DEPLOYMENT.md`.

2.0.1 fixes dragging the timeline. The playhead now stays under your pointer or finger as you drag and settles onto the event when you let go; before, it sat still and then jumped from one event to the next. The phone and tablet scrubber's keyboard focus ring is drawn round the track instead of as two lines across the screen.

New in 2.0, since 1.0.0:

- The map is a globe now. Blue Marble imagery with real relief, an atmosphere, the stars where they stood in the year on screen. It needs WebGL2; without it you get the flat map from 1.0.
- The rest of the world is on it: 412 polities that change shape over time, 591 cities that get founded, renamed and destroyed, and a veil over everything the Mediterranean hadn't heard of yet.
- All 224 events rewritten in one voice, each with a short and a full reading, and a good number of factual fixes made along the way.
- A way back. Follow a link, drag the timeline or open a region's history, and one row at the top of the reading takes you back to where you were, text and globe both.
- The timeline is one scale with the era you're reading opened up and the rest folded either side.
- One layout for every screen instead of separate desktop and mobile ones.
- A plain reading page for every event at `/events/<id>/`, and a sitemap.
- Search covers people, places and polities as well as events.
