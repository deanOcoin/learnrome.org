#!/usr/bin/env bash
# downloads the public-domain sources scripts/build-earth.mjs and build-sky.mjs work from,
# about 470 MB, into .cache/earth-src. only needed to rebuild the tiles: they're committed
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .cache/earth-src
cd .cache/earth-src

bmng="https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july"
get() { [ -s "$2" ] || curl -fSL --retry 3 -o "$2" "$1"; }

get "$bmng/world.200407.3x21600x10800.jpg" world.200407.3x21600x10800.jpg
get "$bmng/world.200407.3x21600x21600.B1.jpg" world.200407.3x21600x21600.B1.jpg
get "$bmng/world.200407.3x21600x21600.C1.jpg" world.200407.3x21600x21600.C1.jpg
get "https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO1/data/ice_surface/grid_registered/georeferenced_tiff/ETOPO1_Ice_g_geotiff.zip" ETOPO1_Ice_g_geotiff.zip
get "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson" ne_10m_lakes.geojson
get "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson" ne_10m_rivers_lake_centerlines.geojson
get "http://tdc-www.harvard.edu/catalogs/bsc5.dat.gz" bsc5.dat.gz
[ -s ETOPO1_Ice_g_geotiff.tif ] || unzip -o -q ETOPO1_Ice_g_geotiff.zip

echo "sources ready in .cache/earth-src"
