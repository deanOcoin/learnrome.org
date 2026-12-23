#!/usr/bin/env bash
# downloads the public-domain sources scripts/build-earth.mjs and build-sky.mjs work from,
# about 930 MB, into .cache/earth-src. only needed to rebuild the tiles: they're committed.
# every file is pinned to a sha-256, so a changed or tampered upstream stops the build here.
# the NASA and NOAA sums are the files as downloaded on 18 Nov 2026 (neither publishes one);
# natural earth is pinned to the commit of its v5.1.2 tag, so the branch moving changes nothing
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .cache/earth-src
cd .cache/earth-src

sha() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }

# get <sha256> <url> <file>: a file already here is checked, never trusted; a download lands
# under a temporary name and only takes its real one once the sum matches
get() {
  local want="$1" url="$2" out="$3" proto="=https"
  # the star catalogue's host serves a certificate for another name; the sum vouches for it
  case "$url" in http://*) proto="=http,https" ;; esac
  if [ -s "$out" ]; then
    [ "$(sha "$out")" = "$want" ] && return 0
    echo "$out is here but its sha-256 is wrong. delete it and run this again" >&2
    exit 1
  fi
  curl -fSL --retry 3 --proto "$proto" --proto-redir "$proto" -o "$out.part" "$url"
  local got
  got="$(sha "$out.part")"
  if [ "$got" != "$want" ]; then
    rm -f "$out.part"
    echo "$url: sha-256 $got, expected $want. nothing kept" >&2
    exit 1
  fi
  mv "$out.part" "$out"
}

bmng="https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july"
ne="https://raw.githubusercontent.com/nvkelso/natural-earth-vector/f1890d9f152c896d250a77557a5751a93d494776/geojson"

get dea8b4dc8a4f93f5f8bce0c8c85a508a178e7901e9ed8e6bf86e6ce7ef6d61e2 "$bmng/world.200407.3x21600x10800.jpg" world.200407.3x21600x10800.jpg
get 4fe552a037a000ff778df08900f185e491534f2b2a8f1779a85512f3ac8fd625 "$bmng/world.200407.3x21600x21600.B1.jpg" world.200407.3x21600x21600.B1.jpg
get 18c4b869510f63bb2261182e26e5c072faee7bc6553842bf9d52175da539e956 "$bmng/world.200407.3x21600x21600.C1.jpg" world.200407.3x21600x21600.C1.jpg
get 5eff00013dcdac4e95a1a507daf1a05db334a331cb7439db3fded4daef2052fb "https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO1/data/ice_surface/grid_registered/georeferenced_tiff/ETOPO1_Ice_g_geotiff.zip" ETOPO1_Ice_g_geotiff.zip
# ETOPO 2022 at 15 arc-seconds, the fifteen files over the old world (summed on 23 Dec 2026)
mkdir -p etopo2022
while read -r sum tile; do
  f="ETOPO_2022_v1_15s_${tile}_surface.tif"
  get "$sum" "https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/$f" "etopo2022/$f"
done <<'SUMS'
2e661b1af6e235a6fba11c65897fc935ac0528f54975c7c6415ce97d95e7f8a1 N30E000
1ee225cb379eb7c95d446337004f413a2eb270a4682383afb6930270ec04515c N30E015
deaa83101bcc301484382fbc350a444df5757674b9fd814635c10beaa5167a6b N30E030
fb6d1f74de28511f1d255930e06c50c87aa6056a2969c68cdfeccfe972a1acaf N30E045
7d364296c8bf1f212b31fe443080d24bd5f8a36e765a54679352e183678ec43d N30W015
86f7ba59e904807fee7e035ada1ad8e761fd89d658574e91efa9e0e727f8d5d0 N45E000
b4983c653eeb75a5a88d0dd5887192f3416aefa211e147e17a0298404cf2d5ea N45E015
f4d1005d3c43defc9e33260e119e4d36ad5fc18f7d452febf13f3d6223fb4c73 N45E030
08a1ce34d2544cc3c4d583a6fce6c853cc9080917fbd4b9a20348124edb98fc4 N45E045
4accf0190b62f20c2adc1bf29bd4ee98ddd1be885745276f2476b0d941e0d195 N45W015
d69dbf93dcf2f11fb008a57223da41092921ea2f81ef6eeb1807d50609586557 N60E000
70f4cc2bb28724db6616182f449ac33b649cc137539d6913a78b8128b4c4eb9c N60E015
9580d9245cd34cedf531ac1176e9b455a891800ebc460919161dd2f56411917a N60E030
0bd927ddfb3da8814247427c4adfb5de0479bf0d608c29ea9712807e7231dcd7 N60E045
195d7c9235fe4ffe3eb6271a0b3d25ad4ebc2be17b33ee8e76ce8d67fa8f41dc N60W015
SUMS
get 2d036f53dedec578001c5c30c2959ee7d4eebc1306900fa4367c49929ec8f2d9 "$ne/ne_10m_lakes.geojson" ne_10m_lakes.geojson
get bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a "$ne/ne_10m_rivers_lake_centerlines.geojson" ne_10m_rivers_lake_centerlines.geojson
get 0471ced07fc241e625613baa689b2fa5f4b59fd733f731003e57d2d436036cdb "http://tdc-www.harvard.edu/catalogs/bsc5.dat.gz" bsc5.dat.gz

# only the one member wanted, whatever else the archive might hold
tif=ETOPO1_Ice_g_geotiff.tif
[ -s "$tif" ] || unzip -o -q ETOPO1_Ice_g_geotiff.zip "$tif"
[ "$(sha "$tif")" = e4c4d8a98aba483012ebafd304942d09e4b880e1e596016573493c1b9536ddb3 ] || { echo "$tif: wrong sha-256" >&2; exit 1; }

echo "sources ready in .cache/earth-src"
