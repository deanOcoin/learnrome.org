# Attribution

## The Earth

- **NASA Blue Marble Next Generation**, July 2004, by Reto Stöckli, NASA Earth
  Observatory, from MODIS data. The 2 km global mosaic and the 500 m tiles B1
  and C1. Public domain. Reservoirs behind modern dams were painted out for
  this project, and shallow seas recoloured from depth.
- **NOAA ETOPO1** (Ice Surface, grid registered), NOAA National Centers for
  Environmental Information. Elevation and bathymetry for relief and sea
  colour. Public domain.
- **Natural Earth** (naturalearthdata.com): land at 1:10m and 1:50m (via the
  `world-atlas` package), lakes, reservoirs and rivers at 1:10m. Public domain.

`scripts/fetch-earth-sources.sh` downloads all of it and
`scripts/build-earth.mjs` rebuilds the tiles.

## The sky

- **Yale Bright Star Catalogue**, 5th revised edition (Hoffleit and Warren,
  1991), via the Harvard-Smithsonian Center for Astrophysics. Public domain.
  Positions are precessed to the year on screen with the IAU 1976 model.

## History on the map

- The 72 Roman regions are original approximations authored for this app at
  teaching-map fidelity, clipped to Natural Earth coastlines. Consulted for
  reference only (no data copied): the Digital Atlas of the Roman Empire and
  the Pleiades gazetteer.
- The world layer (polities, places, the knowledge horizon) is likewise
  original, authored for this app from the ancient and modern works each entry
  cites. It is not derived from any share-alike dataset.

## Code

- **three.js** (MIT) for the globe. **d3-geo** and friends (ISC) for the flat
  fallback map and the glance plates.

## Typefaces

Bundled via Fontsource, all under the SIL Open Font License 1.1:
**Fraunces** (display), **Literata** (reading), **Inter** (interface).

## Writing

Event texts are original prose written for this project. Ancient sources are
cited by author and work; modern scholarship is cited, never quoted at length.
