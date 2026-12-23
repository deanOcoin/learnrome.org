# Attribution

## The Earth

- **NASA Blue Marble Next Generation**, July 2004, by Reto Stöckli, NASA Earth
  Observatory, from MODIS data. The 2 km global mosaic and the 500 m tiles B1
  and C1. Public domain. Most large reservoirs behind modern dams were painted
  out for this project, and shallow seas recolored from depth.
- **NOAA ETOPO1** (Ice Surface, grid registered), NOAA National Centers for
  Environmental Information. Elevation and bathymetry for relief and sea
  color. Public domain.
- **NOAA ETOPO 2022** (15 arc-second, surface elevation), NOAA National Centers
  for Environmental Information, https://doi.org/10.25921/fd45-gt74. The land's
  relief over the old world, close in. Public domain.
- **Natural Earth** (naturalearthdata.com): land at 1:10m and 1:50m (version
  4.1.0, via the `world-atlas` package), lakes, reservoirs and rivers at 1:10m
  (version 5.1.2). Public domain.

`scripts/fetch-earth-sources.sh` downloads all of it, each file checked against
a pinned SHA-256, and `scripts/build-earth.mjs` rebuilds the tiles.

## The sky

- **Yale Bright Star Catalogue**, 5th revised edition (Hoffleit and Warren,
  1991), via the Harvard-Smithsonian Center for Astrophysics. Public domain.
  Positions are precessed to the year on screen with the IAU 1976 model.

## History on the map

- The 76 Roman regions are original approximations authored for this app at
  teaching-map fidelity, clipped to Natural Earth coastlines. Consulted for
  reference only (no data copied): the Digital Atlas of the Roman Empire and
  the Pleiades gazetteer.
- The world layer (polities, places, the knowledge horizon) is likewise
  original, authored for this app from the ancient and modern works each entry
  cites. It is not derived from any share-alike dataset.

## Code

- **three.js** (MIT) for the globe. **React**, React DOM and scheduler (MIT)
  for the interface. **d3-geo** and the other d3 modules (ISC, except d3-ease,
  BSD-3-Clause), internmap, **topojson-client** and **world-atlas** (ISC) for the
  flat fallback map and the glance plates; commander (MIT) comes with
  topojson-client.

Every bundled package's license notice ships with the site in
`/licenses/dependency-licenses.txt`, beside the typefaces' licences and
`NOTICE.txt`. `npm run build:licenses` regenerates them after a dependency
changes, and `src/lib/licenses.test.ts` fails until it has been run.

## Typefaces

Bundled via Fontsource, all under the SIL Open Font License 1.1:
**Fraunces** (display), **Literata** (reading), **Inter** (interface).

## Writing

Event texts are original prose written for this project. Ancient sources are
cited by author and work; modern scholarship is cited, never quoted at length.
