// every shader the globe draws with. GLSL 1 style; three.js compiles it as GLSL ES 3

import { ATMOSPHERE_GLSL } from './atmosphere';

// ---------------------------------------------------------------- the planet

export const GLOBE_VERT = /* glsl */ `
${ATMOSPHERE_GLSL}
uniform vec3 uCamPos;
uniform vec3 uSun;
attribute vec2 grid;
attribute float skirt;
uniform vec4 uRect; // lon0, lat0 (north edge), dLon, dLat, radians
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vHaze;
varying vec3 vTrans;
void main() {
  float lon = uRect.x + grid.x * uRect.z;
  float lat = uRect.y - grid.y * uRect.w;
  float c = cos(lat);
  vec3 p = vec3(c * sin(lon), sin(lat), c * cos(lon));
  vPos = p;
  vUv = grid;
  // the air changes slowly across the ground. integrate it on the tile grid, except at the limb
  vec3 ray = p - uCamPos;
  vec3 rd = normalize(ray);
  float start = max(0.0, raySphere(uCamPos, rd, RT).x);
  vHaze = scatter(uCamPos, rd, start, max(start, length(ray)), uSun, 4, vTrans);
  // skirts hang inside the planet and hide the hairline cracks where tiles of
  // different levels meet
  gl_Position = projectionMatrix * viewMatrix * vec4(p * (1.0 - skirt * 0.004), 1.0);
}
`;

export const GLOBE_FRAG = /* glsl */ `
${ATMOSPHERE_GLSL}
uniform sampler2D uColor;
uniform vec4 uColorUV;
uniform sampler2D uPlanet; // the whole planet's color in one coarse picture, longitude by latitude
uniform sampler2D uTerrain;
uniform vec4 uTerrainUV;
uniform float uHasTerrain;
// how a terrain tile is laid out, px: its slopes' side, where the north slope starts (x, y), its height
uniform vec4 uTerrainAt;
uniform sampler2D uOverlay;
uniform vec2 uViewport;
uniform sampler2D uKnownA;
uniform sampler2D uKnownB;
uniform float uKnownMix;
uniform float uVeil;
uniform vec3 uSun;
uniform vec3 uCamPos;
uniform float uExag;
uniform float uSlopeK;
uniform float uExposure;
uniform float uPxPerRad;
uniform float uTintFade;
// the time lens: another year's territory inside a circle on screen. x, y, radius and feather in
// the drawing buffer's pixels (gl_FragCoord's frame); a radius of 0 is a closed lens
uniform sampler2D uOverlayLens;
uniform vec4 uLens;
uniform vec4 uLensBox; // the lens target's corner and 1 / its size, buffer px
// how far the fills outside an open lens have stepped back, 0 to 1
uniform float uLensDim;
uniform float uDpr;
// 0 close in, 1 with the planet seen whole (about 2.2 radii out and more, the film's wide shots)
uniform float uFar;
// the luminance of a province's gold (index.css), which Rome's golds are set against bright ground by
uniform float uRomeY;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vHaze;
varying vec3 vTrans;

float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
// CIE lightness from linear luminance and back: Rome's gold is set apart from the ground in it
float lstar(float y) { return y > 0.008856 ? 116.0 * pow(y, 1.0 / 3.0) - 16.0 : 903.3 * y; }
float ylin(float l) { float f = (l + 16.0) / 116.0; return l > 8.0 ? f * f * f : l / 903.3; }

// the territory a few device px from this pixel, from whichever target this pixel shows: the lens's
// own inside the glass, the year on screen's everywhere else
vec4 territoryAt(vec2 d, bool glass) {
  return glass ? texture2D(uOverlayLens, (gl_FragCoord.xy + d - uLensBox.xy) * uLensBox.zw) : texture2D(uOverlay, (gl_FragCoord.xy + d) / uViewport);
}
// how far a fill (a) is cut off at a neighbour (b): nothing there (a hatch's or a dot's thin part
// still counts as fill), or a land of another colour
float cutAt(vec4 a, vec4 b) {
  float there = smoothstep(0.04, 0.1, b.a);
  vec3 ca = a.rgb / max(a.a, 1e-3);
  vec3 cb = b.rgb / max(b.a, 1e-3);
  return max(1.0 - there, smoothstep(0.035, 0.09, length(ca - cb)) * there);
}

// tiny ripples so the sun's glint on open water breaks up when you're close
float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}

void main() {
  vec3 up = normalize(vPos);
  vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), up) + vec3(1e-6, 0.0, 0.0));
  vec3 north = cross(up, east);

  vec3 albedo = texture2D(uColor, uColorUV.xy + vUv * uColorUV.zw).rgb;
  // longitude and latitude, 0 to 1 from the date line and from the north pole
  vec2 eq = vec2(atan(up.x, up.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(up.y, -1.0, 1.0)) / PI);
  // sixty-four px of them, for the country round a pixel rather than the pixel (Rome's gold below): at
  // sixteen the gold went light and dark with every patch of sand, the land's own texture turned over
  // the slopes are taken here, where every pixel runs, so the read can sit behind a branch
  vec2 edx = dFdx(eq) * 64.0;
  vec2 edy = dFdy(eq) * 64.0;

  // terrain tile: east slope and north slope first (side by side or one above the other), water mask last
  vec2 tuv = clamp(uTerrainUV.xy + vUv * uTerrainUV.zw, 0.0, 1.0);
  float water = 0.0;
  vec2 slope = vec2(0.0);
  if (uHasTerrain > 0.5) {
    vec2 at = 0.5 + tuv * (uTerrainAt.x - 1.0);
    vec2 inv = vec2(1.0 / 512.0, 1.0 / uTerrainAt.w);
    float sx = texture2D(uTerrain, at * inv).r;
    float sy = texture2D(uTerrain, (at + uTerrainAt.yz) * inv).r;
    slope = tan((vec2(sx, sy) - 0.5) * PI) / uSlopeK;
    water = texture2D(uTerrain, vec2(tuv.x, (uTerrainAt.w - 511.5 + tuv.y * 511.0) * inv.y)).r;
    water = smoothstep(0.2, 0.8, water);
  }
  float land = 1.0 - water;

  // the ancient world gets the same Earth with a slightly drier, warmer grade
  albedo = mix(vec3(lum(albedo)), albedo, mix(1.0, 0.9, land));
  // the land a touch warmer still, its shadows kept
  albedo = mix(albedo, albedo * vec3(1.06, 1.0, 0.9), land);
  // and the sea deeper and a richer blue, the shallows still showing through
  float sl = lum(albedo);
  vec3 sea = (vec3(sl) + (albedo - vec3(sl)) * 1.28) * vec3(0.54, 0.82, 1.16);
  albedo = mix(albedo, max(sea, vec3(0.0)), water);

  // territory, drawn in screen space and laid into the land so it takes the terrain's light
  vec4 ov = texture2D(uOverlay, gl_FragCoord.xy / uViewport);
  // inside the lens the other year's territory, over the same ground: only the overlay changes,
  // so the terrain runs on through the glass and the centuries change in it
  float inLens = 0.0;
  float lensD = 0.0;
  if (uLens.z > 0.0) {
    lensD = length(gl_FragCoord.xy - uLens.xy);
    inLens = 1.0 - smoothstep(uLens.z - uLens.w, uLens.z, lensD);
    if (inLens > 0.0) ov = mix(ov, texture2D(uOverlayLens, (gl_FragCoord.xy - uLensBox.xy) * uLensBox.zw), inLens);
  }
  bool glass = inLens > 0.5;
  // the fill as drawn, before it steps back close in: the inner stroke goes by this
  vec4 ovRaw = ov;
  // territory steps back as you come in close, the land itself is the point down there
  ov *= uTintFade;
  // while the lens is open the lands outside it step back about a quarter, so the eye goes inside:
  // a little thinner and a third of their colour gone. thinner alone let the forest through Gaul's
  // gold and turned it to mud
  float back = uLens.z > 0.0 ? uLensDim * (1.0 - inLens) : 0.0;
  float outside = 1.0 - 0.15 * back;
  ov *= outside;
  if (ov.a > 0.002) {
    // Rome's own lands keep close to one lightness wherever they lie: the land moves the gold a
    // little, so texture and river valleys still read, and the relief comes from the light. it had
    // followed the land's brightness so far that Rome's gold was rust over Britain and cream over
    // Egypt, which is how a province and a client state are told apart. everyone else's colors
    // (cool, and faint fills) follow the land as before: held at one lightness, a people beyond
    // the Rhine stood out of dark forest as a pale box
    vec3 tint = ov.rgb / ov.a;
    float l = lum(albedo);
    // Rome's: warm, red well over blue and over green, and laid on strongly. green against red is
    // what parts Rome's golds and browns (0.5 to 0.8 of red) from the African kingdoms' olive (0.96),
    // which red over blue alone took for half Rome's
    float rg = tint.g / max(tint.r, 1e-3);
    float warm = smoothstep(0.35, 0.6, (tint.r - tint.b) / max(tint.r, 1e-3)) * (1.0 - smoothstep(0.82, 0.9, rg));
    float strong = smoothstep(0.3, 0.55, ov.a) * warm;
    float kRome = 1.08 * clamp(pow(l / 0.16, 0.22), 0.82, 1.18);
    // on ground brighter than forest a color holds nearly still: it had brightened with the sand until
    // Parthia, indigo in the key, was a pale mauve over Mesopotamia
    float kLand = l > 0.16 ? min(pow(l / 0.16, 0.16), 1.14) : max(pow(l / 0.16, 0.55), 0.42);
    float k = mix(kLand, kRome, strong);
    vec3 tinted = tint * k;
    // and a strong fill is laid on more fully from a distance, so little of the land's own colour
    // shows through it: forest and sand under the same gold give the same gold. coming in over a
    // province the land's own texture is what there is to see, and it shows again
    float a = clamp(ov.a, 0.0, 1.0);
    a = 1.0 - pow(1.0 - a, 1.0 + 0.3 * strong * clamp((uTintFade - 0.7) / 0.3, 0.0, 1.0));
    // everyone else's are cool, and over sand its yellow turned them to other colors: the Ptolemies'
    // teal to gray, Parthia's indigo to mauve. so the ground under a state's color first gives up most
    // of its own, keeping its light and dark, and the color is laid on a little more fully there
    float cool = smoothstep(0.3, 0.5, ov.a) * (1.0 - warm) * smoothstep(0.1, 0.34, l);
    a = 1.0 - pow(1.0 - a, 1.0 + 0.55 * cool);
    albedo = mix(albedo, vec3(l) * 0.92, 0.85 * cool * land);
    if (strong > 0.01) {
      // Rome's gold clears the ground it lies on by more than ten steps of lightness, so Roman Syria
      // reads as Roman over the steppe and the empire survives a grey copy. over bright dry country
      // (the Syrian steppe is 68 in the imagery, Egypt 72, Tunisia 57; Gaul and Italy 25 to 33) all
      // of Rome's golds go darker and deeper together, so a province still stands lighter than a
      // client; elsewhere they keep their own lightness. judged by the country round about, never
      // the single pixel, so the gold changes with the region and the ridges under it keep their
      // texture. and read from the planet's one picture, not this patch's own: that ended at the
      // tile's edge, and the gold changed shade there along a straight line. the province's gold
      // (uRomeY) is the one set against the ground
      vec3 reg = textureGrad(uPlanet, eq, edx, edy).rgb;
      reg = mix(vec3(lum(reg)), reg, mix(1.0, 0.9, land)) * mix(vec3(1.0), vec3(1.06, 1.0, 0.9), land);
      float lr = lum(reg);
      float lg = lstar(lr);
      float yNat = uRomeY * 1.08 * clamp(pow(lr / 0.16, 0.22), 0.82, 1.18);
      // the province's gold as it would show laid on at a over this country, and as it should
      float lNat = lstar(mix(lr, yNat, a));
      float dry = smoothstep(49.0, 58.0, lg) * strong;
      float lWant = mix(lNat, min(lNat, lg - 17.0), dry);
      float yWant = max(0.012, (ylin(lWant) - (1.0 - a) * lr) / max(a, 0.05));
      vec3 deep = max(mix(vec3(lum(tint)), tint, 1.0 + 0.3 * dry), vec3(0.0));
      deep *= lum(tint) / max(lum(deep), 1e-4);
      tinted = mix(tinted, deep * kRome * min(1.0, yWant / yNat), strong);
    }
    tinted = mix(tinted, vec3(lum(tinted)), 0.35 * back);
    albedo = mix(albedo, tinted, a * land);
    // a crisp inner edge in the fill's own colour, a fifth lighter and a pixel and a half wide:
    // where this fill meets nothing, or another colour, that far away. it keeps its strength close
    // in, where the fill steps back, and a faint fill (a people barely known) has none. not across
    // the lens's soft rim, where the two years' territories are mixed
    float edgeW = smoothstep(0.4, 0.49, ovRaw.a) * abs(inLens * 2.0 - 1.0);
    if (edgeW > 0.01) {
      float px = 1.5 * uDpr;
      float cut = cutAt(ovRaw, territoryAt(vec2(px, 0.0), glass));
      cut = max(cut, cutAt(ovRaw, territoryAt(vec2(-px, 0.0), glass)));
      cut = max(cut, cutAt(ovRaw, territoryAt(vec2(0.0, px), glass)));
      cut = max(cut, cutAt(ovRaw, territoryAt(vec2(0.0, -px), glass)));
      vec3 lighter = min(tinted * 1.7 + 0.01, vec3(1.0));
      albedo = mix(albedo, lighter, cut * edgeW * 0.9 * outside * land);
    }
  }

  // what the Mediterranean world couldn't yet see recedes behind a veil
  float known = 1.0;
  if (uVeil > 0.0) {
    known = texture2D(uKnownB, eq).r;
    if (uKnownMix < 1.0) known = mix(texture2D(uKnownA, eq).r, known, uKnownMix);
  }
  float veil = (1.0 - known) * uVeil;
  vec3 veiled = mix(vec3(lum(albedo)), albedo, 0.3) * 0.62 + vec3(0.002, 0.003, 0.006);
  albedo = mix(albedo, veiled, veil);

  // relief: exaggerated for land, a whisper for the sea floor seen through the water
  // the terrain tiles store the sea floor at half strength
  float ex = mix(uExag * 0.5, uExag, land);
  // the steepest ground leans no further than a little past the light: at 450 m a gorge's far wall
  // turned right away from it, and the Zagros and the Abruzzi were scratched with black
  vec2 lean = slope * ex;
  lean /= sqrt(1.0 + dot(lean, lean) * 0.7);
  vec3 n = normalize(east * -lean.x + north * -lean.y + up);

  float mus = dot(up, uSun);
  // seen whole, the planet is lit as a film lights it: the sun wraps a little past the terminator
  // and dies over a band, warmed by the long way through the air there. half the band a film would
  // give it, and the warmth taken no lower than a sun eight degrees up, so a desert by the
  // terminator goes amber and never rust
  float wrapK = 0.1 * uFar;
  vec3 sunAtGround = SUN_I * sunlightAt(RG, mus);
  if (uFar > 0.0 && mus < 0.14) sunAtGround = mix(sunAtGround, SUN_I * transmittanceTo(RG, 0.14), uFar);
  float ndl = max(0.0, (dot(n, uSun) + wrapK) / (1.0 + wrapK));
  // keep relief from lighting up past the terminator
  ndl *= smoothstep(mix(-0.06, -0.1, uFar), mix(0.08, 0.19, uFar), mus);
  float dayness = smoothstep(-0.25, 0.15, mus);
  vec3 skyAmbient = vec3(0.32, 0.42, 0.62) * (0.3 + 0.7 * dayness) * dayness * mix(1.0, 0.9, uFar);
  // moonlight: the night side keeps its continents, just; from far out a little darker, against deeper space
  vec3 night = mix(vec3(0.034, 0.042, 0.068), vec3(0.022, 0.028, 0.05), uFar);
  vec3 L = albedo / PI * (sunAtGround * ndl + skyAmbient) + albedo * night;

  // open water: a GGX sun glint and a little sky at grazing angles
  vec3 V = normalize(uCamPos - up);
  if (water > 0.01) {
    float fine = clamp(uPxPerRad / 40000.0, 0.0, 1.0);
    // the ripples are scaled by how close the view is, and from most heights they would move the
    // normal by less than a level: the two noise lookups (sixteen hashes) run only where they show
    vec3 nw = up;
    if (fine > 0.02) {
      vec3 q = vPos * 5000.0;
      vec3 wave = vec3(noise(q) - 0.5, 0.0, noise(q + 17.0) - 0.5) * 0.18 * fine;
      nw = normalize(up + east * wave.x + north * wave.z);
    }
    vec3 Hh = normalize(V + uSun);
    float ndh = max(0.0, dot(nw, Hh));
    float rough = mix(0.3, 0.14, fine);
    float a2 = rough * rough * rough * rough;
    float dd = ndh * ndh * (a2 - 1.0) + 1.0;
    float D = a2 / (PI * dd * dd);
    float vdh = max(0.0, dot(V, Hh));
    float F = 0.02 + 0.98 * pow(max(0.0, 1.0 - vdh), 5.0);
    float nv = max(0.05, dot(nw, V));
    float nl = max(0.0, dot(nw, uSun));
    // seen from orbit the glint is a broad soft sheen, not a hot spot; with the whole planet in
    // view it was a white haze over the Atlantic, so there it is only a trace
    float spec = min(D * F * 0.25 / nv, 1.2) * 0.16 * mix(1.0, 0.18, uFar);
    L += water * (1.0 - veil * 0.7) * spec * sunAtGround * nl;
    float Fv = 0.02 + 0.98 * pow(max(0.0, 1.0 - nv), 5.0);
    L += water * Fv * vec3(0.08, 0.14, 0.26) * dayness;
  }

  // near the horizon and the edge of night the light can turn within a triangle
  vec3 haze = vHaze;
  vec3 trans = vTrans;
  float gridShare = smoothstep(0.18, 0.38, dot(up, V)) * smoothstep(0.03, 0.16, abs(mus));
  if (gridShare < 1.0) {
    float start = max(0.0, raySphere(uCamPos, -V, RT).x);
    vec3 fineTrans;
    vec3 fine = scatter(uCamPos, -V, start, max(start, length(up - uCamPos)), uSun, 4, fineTrans);
    haze = mix(fine, haze, gridShare);
    trans = mix(fineTrans, trans, gridShare);
  }
  // the real thing washes the ground out more than a map can afford; keep a third of it,
  // which still thickens properly toward the limb (a little less from far out, where the limb's
  // own light carries the air)
  L = L * mix(vec3(1.0), trans, mix(0.42, 0.37, uFar)) + haze * mix(0.3, 0.25, uFar);
  if (uFar > 0.0) {
    // the limb: a thin cold edge where the planet turns away, bright on the sun's side and a
    // trace on the night's
    float fres = pow(1.0 - max(0.0, dot(up, V)), 6.0);
    L += vec3(0.16, 0.3, 0.62) * fres * (0.12 + 0.88 * smoothstep(-0.2, 0.55, mus)) * 1.2 * uFar;
  }

  if (inLens > 0.0) {
    // the glass: a breath more light inside, falling off into a soft shade over the last 14 px
    // inside the rim, so the circle reads as a lens laid on the planet rather than a hole cut in it
    float shade = smoothstep(uLens.z - 14.0 * uDpr, uLens.z - uLens.w * 0.5, lensD);
    L *= mix(1.03, 0.74, shade * shade) * inLens + (1.0 - inLens);
  }

  gl_FragColor = vec4(displayColour(L, uExposure), 1.0);
}
`;

// ---------------------------------------------------------------- the sky around the limb

export const FULLSCREEN_VERT = /* glsl */ `
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

export const SKY_FRAG = /* glsl */ `
${ATMOSPHERE_GLSL}
uniform mat4 uInvViewProj;
uniform vec3 uCamPos;
uniform vec3 uSun;
uniform float uExposure;
uniform float uFar;
varying vec2 vNdc;
void main() {
  vec4 w = uInvViewProj * vec4(vNdc, 1.0, 1.0);
  vec3 rd = normalize(w.xyz / w.w - uCamPos);
  vec2 ta = raySphere(uCamPos, rd, RT);
  if (ta.y < 0.0 || ta.x > 1e8) discard;
  vec2 tg = raySphere(uCamPos, rd, RG * 0.99995);
  if (tg.x < 1e8 && tg.y > 0.0) discard;
  vec3 trans;
  vec3 L = scatter(uCamPos, rd, max(0.0, ta.x), ta.y, uSun, 14, trans);
  float t = dot(trans, vec3(0.3333));
  // from far out the air is a thin luminous rim, a little brighter than the physics gives, with a
  // faint cold line round the night side where the planet's edge would be lost against space
  float thick = 1.0 - t;
  L = L * mix(1.0, 1.6, uFar) + vec3(0.05, 0.11, 0.26) * thick * thick * 1.7 * uFar;
  gl_FragColor = vec4(displayColour(L, uExposure), t);
}
`;

// ---------------------------------------------------------------- space

// the Milky Way's brightness in one direction of the sky, in equatorial coordinates: the same at
// every frame and from every place, so it is worked out once (MILKY_BAKE_FRAG, into a texture the
// size of the sky) and each frame only reads it (MILKY_FRAG). three fbm sums a pixel had been the
// costliest pass in a desktop's frame wherever space showed
const MILKY_GLSL = /* glsl */ `
float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.07; a *= 0.5; } return s; }
float milky(vec3 eq) {
  // galactic north pole and centre, J2000, in the globe's axes (z = RA 0h, x = RA 6h, y = pole)
  vec3 gpole = vec3(-0.1981, 0.4560, -0.8677);
  vec3 gcen = vec3(-0.8734, -0.4838, -0.0549);
  float b = asin(clamp(dot(eq, gpole), -1.0, 1.0));
  // squared by hand: pow() with a negative base is undefined, and NaN on many mobile GPUs
  float bb = b / 0.16;
  float band = exp(-bb * bb);
  float gc = acos(clamp(dot(eq, gcen), -1.0, 1.0)) / 0.45;
  float bulge = exp(-gc * gc);
  float cloud = fbm(eq * 6.0) * 0.8 + fbm(eq * 19.0) * 0.4;
  float bd = b / 0.05;
  float dust = smoothstep(0.45, 0.85, fbm(eq * 11.0 + 3.0)) * exp(-bd * bd);
  return (band * (0.55 + cloud) + bulge * 0.9) * (1.0 - 0.6 * dust);
}
`;

/** the sky's brightness over the whole sphere, as longitude and latitude in equatorial coordinates */
export const MILKY_SPAN = 2.8;
export const MILKY_BAKE_FRAG = /* glsl */ `
${MILKY_GLSL}
varying vec2 vNdc;
void main() {
  float ra = vNdc.x * 3.14159265;
  float dec = vNdc.y * 1.57079633;
  vec3 eq = vec3(cos(dec) * sin(ra), sin(dec), cos(dec) * cos(ra));
  gl_FragColor = vec4(milky(eq) / ${MILKY_SPAN.toFixed(2)}, 0.0, 0.0, 1.0);
}
`;

export const MILKY_FRAG = /* glsl */ `
uniform mat4 uInvViewProj;
uniform vec3 uCamPos;
uniform mat3 uSky; // equatorial (of date) to world
uniform sampler2D uMilky;
varying vec2 vNdc;
void main() {
  vec4 w = uInvViewProj * vec4(vNdc, 1.0, 1.0);
  vec3 rd = normalize(w.xyz / w.w - uCamPos);
  // back into equatorial coordinates, where the baked sky is laid out
  vec3 eq = transpose(uSky) * rd;
  vec2 uv = vec2(atan(eq.x, eq.z) / 6.2831853 + 0.5, asin(clamp(eq.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  float l = texture2D(uMilky, uv).r * ${MILKY_SPAN.toFixed(2)};
  // deep space: the band a breath over black, and the black itself nearly true
  vec3 col = vec3(0.6, 0.64, 0.78) * l * 0.032 + vec3(0.0016, 0.0021, 0.004);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const STAR_VERT = /* glsl */ `
attribute float size;
attribute vec3 tint;
uniform mat3 uSky;
uniform float uDpr;
varying vec3 vTint;
void main() {
  vec3 d = uSky * position;
  vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * d, 1.0);
  // exactly on the far plane: the planet is drawn first, so the depth test drops every star it
  // covers. not 0.99999: close in, the limb's own depth can be greater than that
  clip.z = clip.w;
  gl_Position = clip;
  gl_PointSize = size * uDpr;
  vTint = tint;
}
`;

export const STAR_FRAG = /* glsl */ `
varying vec3 vTint;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float a = exp(-r * r * 3.2) * smoothstep(1.0, 0.6, r);
  gl_FragColor = vec4(vTint * a, 1.0);
}
`;

// ---------------------------------------------------------------- territory, into the overlay target

export const FILL_VERT = /* glsl */ `
varying vec3 vPos;
void main() {
  vPos = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`;

export const FILL_FRAG = /* glsl */ `
uniform vec3 uCamPos;
uniform vec3 uColor;
uniform float uStrength;
uniform vec4 uSweep;
uniform float uPattern; // 0 solid, 1 hatched, 2 dotted
uniform float uPulse;
uniform float uDpr;
// 1 while the lens's year is drawn: a Roman fill takes its status for that year (L), and no flash
uniform float uLensPass;
uniform vec3 uColorL;
uniform float uStrengthL;
uniform float uPatternL;
// the share of the glass's pixels this fill takes while it crosses with the world's fill (overlay.ts
// lensUniforms): those it leaves are the world's, so the two years mix with nothing bare between
uniform float uClaimL;
uniform vec2 uFragOffset; // the lens's target is a square cut from the window: where it lies in it
varying vec3 vPos;
void main() {
  if (dot(normalize(vPos), uCamPos) < 1.0) discard;
  bool lens = uLensPass > 0.5;
  if (lens && uClaimL < 0.999) {
    // an even grain (interleaved gradient noise), finer than the eye resolves at a device pixel
    float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    if (n >= uClaimL) discard;
  }
  float a = lens ? uStrengthL : uStrength;
  float pattern = lens ? uPatternL : uPattern;
  vec3 colour = lens ? uColorL : uColor;
  float pulse = lens ? 0.0 : uPulse;
  vec2 fc = (gl_FragCoord.xy + uFragOffset) / uDpr;
  if (lens && pattern > 0.5) {
    // inside the time lens a hatch or a grid of dots under the glass's own edges was noise: the
    // held-but-not-for-long and the breaking-away lands are a light wash there
    a *= 0.55;
  } else if (pattern > 0.5 && pattern < 1.5) {
    // breakaway: Roman fabric not obeying Rome, the provincial colour cut by a hatch. a soft one,
    // half the fill's strength between its bands, so it reads as a texture and not as noise
    float s = mod(fc.x + fc.y, 9.0);
    a *= mix(0.58, 1.0, smoothstep(2.2, 3.4, s) * (1.0 - smoothstep(6.8, 8.0, s)));
  } else if (pattern > 1.5) {
    // transient: held, but not for long. a fill with small soft gaps, far enough apart to read as
    // one land; shallow, since Rome's gold is darker over the desert and every gap there let the
    // bright sand through as a point of light
    vec2 cell = mod(fc, 10.0) - 5.0;
    a *= mix(0.6, 1.0, smoothstep(0.9, 1.8, length(cell)));
  }
  vec3 col = mix(colour, vec3(1.0, 0.96, 0.88), pulse * 0.7);
  a = max(a, pulse * 0.55);
  if (!lens && dot(uSweep.xyz, uSweep.xyz) > 0.0) {
    float cover = smoothstep(0.0, 0.85, uSweep.w - dot(uSweep.xyz, vPos));
    gl_FragColor = vec4(col * a * cover, cover);
  } else {
    gl_FragColor = vec4(col * a, a);
  }
}
`;

// ---------------------------------------------------------------- lines on the sphere

export const LINE_VERT = /* glsl */ `
attribute vec3 prev;
attribute vec3 next;
attribute float side;
attribute float along;
uniform vec2 uViewport;
uniform float uWidth;
uniform float uRim;
uniform float uLift;
varying float vSide;
varying float vAlong;
varying vec3 vPos;
vec2 toScreen(vec4 c) { return c.xy / c.w * uViewport * 0.5; }
void main() {
  mat4 vp = projectionMatrix * viewMatrix;
  vec4 c = vp * vec4(position * uLift, 1.0);
  vec4 p = vp * vec4(prev * uLift, 1.0);
  vec4 n = vp * vec4(next * uLift, 1.0);
  vec2 cs = toScreen(c);
  vec2 d1 = cs - toScreen(p);
  vec2 d2 = toScreen(n) - cs;
  if (dot(d1, d1) < 1e-8) d1 = d2;
  if (dot(d2, d2) < 1e-8) d2 = d1;
  d1 = normalize(d1);
  d2 = normalize(d2);
  vec2 t = normalize(d1 + d2 + vec2(1e-6, 0.0));
  vec2 nrm = vec2(-t.y, t.x);
  float miter = 1.0 / max(0.35, dot(nrm, vec2(-d1.y, d1.x)));
  float hw = uWidth * 0.5 + uRim + 1.0;
  c.xy += nrm * side * hw * miter / (uViewport * 0.5) * c.w;
  gl_Position = c;
  vSide = side * hw;
  vAlong = along;
  vPos = position;
}
`;

// how many rectangles the roads can be cut under at once (labels.ts gaps): the regions' names that
// stand over a road they could not step off
export const LINE_GAPS = 6;

export const LINE_FRAG = /* glsl */ `
uniform vec3 uCamPos;
uniform vec3 uColor;
uniform float uOpacity;
uniform float uWidth;
uniform vec2 uDash; // on, off in pixels; off 0 = solid
uniform float uPxPerRad;
uniform float uProgress; // 0..1 of the line drawn, for movements
uniform float uLength;
uniform vec3 uSun;
uniform float uLit;
uniform float uTail; // px of line behind its head drawn hotter (a story's route); 0 for none
uniform float uRim; // px of dark edge either side of the line (a road, which is pale on pale land); 0 for none
// the time lens (GLOBE_FRAG's uLens) and which side of it this line belongs to: 1 the year on
// screen, gone inside the glass; -1 the lens's year, drawn only inside it; 0 everywhere
uniform vec4 uLens;
uniform float uLensSide;
// the names a road is cut under, window buffer px: left, bottom, right, top (empty: right <= left).
// only the works' lines take them (uGapOn)
uniform vec4 uGaps[${LINE_GAPS}];
uniform float uGapOn;
varying float vSide;
varying float vAlong;
varying vec3 vPos;
void main() {
  if (dot(normalize(vPos), uCamPos) < 0.995) discard;
  if (vAlong > uProgress * uLength) discard;
  float lensCut = 1.0;
  if (uLensSide != 0.0) {
    float inside = uLens.z > 0.0 ? 1.0 - smoothstep(uLens.z - uLens.w, uLens.z, length(gl_FragCoord.xy - uLens.xy)) : 0.0;
    lensCut = uLensSide > 0.0 ? 1.0 - inside : inside;
    if (lensCut <= 0.0) discard;
  }
  float edge = clamp(uWidth * 0.5 + 0.5 - abs(vSide), 0.0, 1.0);
  // with no rim this is the line's own coverage, as it always was
  float cover = clamp(uWidth * 0.5 + uRim + 0.5 - abs(vSide), 0.0, 1.0);
  float a = uOpacity * (edge + (cover - edge) * 0.5) * lensCut;
  if (uGapOn > 0.5) {
    for (int i = 0; i < ${LINE_GAPS}; i++) {
      vec4 g = uGaps[i];
      if (g.z <= g.x) continue;
      // how far inside the rectangle, px: cut whole a px in, feathered over two
      vec2 d = min(gl_FragCoord.xy - g.xy, g.zw - gl_FragCoord.xy);
      a *= 1.0 - clamp(min(d.x, d.y) * 0.5 + 0.5, 0.0, 1.0);
    }
    if (a <= 0.0) discard;
  }
  if (uDash.y > 0.0) {
    float d = mod(vAlong * uPxPerRad, uDash.x + uDash.y);
    a *= smoothstep(uDash.x + 0.8, uDash.x, d) * smoothstep(0.0, 0.8, d);
  }
  float day = mix(1.0, smoothstep(-0.2, 0.15, dot(normalize(vPos), uSun)) * 0.75 + 0.25, uLit);
  vec3 c = uColor * day * (edge / max(cover, 1e-4));
  if (uTail > 0.0) {
    float behind = (uProgress * uLength - vAlong) * uPxPerRad;
    float hot = clamp(1.0 - behind / uTail, 0.0, 1.0);
    c = mix(c, vec3(1.0, 0.93, 0.78), hot * hot * 0.75);
  }
#ifdef ENCODE
  // drawn straight onto the finished frame, which holds display-encoded colour (the globe's
  // pass encodes its own), so the palette's linear values are encoded too
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
#endif
  gl_FragColor = vec4(c * a, a);
}
`;

// ---------------------------------------------------------------- lamplight

// the great cities of the year, glowing faintly on the night side. no electric light here,
// just enough to say people lived in the dark half of the world too
export const LAMP_VERT = /* glsl */ `
attribute float size;
uniform vec3 uSun;
uniform vec3 uCamPos;
uniform float uDpr;
varying float vA;
void main() {
  float night = smoothstep(0.03, -0.16, dot(position, uSun));
  float facing = step(1.0, dot(position, uCamPos));
  vA = night * facing;
  gl_Position = projectionMatrix * viewMatrix * vec4(position * 1.0004, 1.0);
  gl_PointSize = size * uDpr * (0.6 + 0.4 * vA);
}
`;

export const LAMP_FRAG = /* glsl */ `
varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float a = (exp(-r * r * 6.0) * 0.9 + exp(-r * r * 40.0)) * vA;
  gl_FragColor = vec4(vec3(1.0, 0.7, 0.36) * a, 1.0);
}
`;

// ---------------------------------------------------------------- a story's route head

// where a story's army or fleet has got to: a bright point at the head of its route, with a
// halo, drawn onto the finished frame (so encoded for display like the lines there)
export const HEAD_VERT = /* glsl */ `
uniform vec3 uAt;
uniform vec3 uCamPos;
uniform float uSize;
uniform float uDpr;
varying float vFacing;
void main() {
  // on our side of the horizon, fading in over the last sliver before the limb
  float d = dot(uAt, uCamPos);
  vFacing = smoothstep(1.0, 1.0 + 0.04 * max(0.05, length(uCamPos) - 1.0), d);
  gl_Position = projectionMatrix * viewMatrix * vec4(uAt * 1.0005, 1.0);
  gl_PointSize = uSize * uDpr;
}
`;

export const HEAD_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vFacing;
vec3 encode(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float r = length(p) * 2.0;
  // a white-hot spark, a dark edge so it holds over bright desert, and a glow in the route's ink
  float core = 1.0 - smoothstep(0.18, 0.26, r);
  float ring = (1.0 - smoothstep(0.26, 0.36, r)) * (1.0 - core) * 0.55;
  float g = max(0.0, 1.0 - r);
  float glow = g * g * 0.6;
  vec4 acc = vec4(encode(uColor) * glow, glow);
  acc = vec4(vec3(0.015), 1.0) * ring + acc * (1.0 - ring);
  acc = vec4(encode(mix(uColor, vec3(1.0, 0.97, 0.9), 0.8)), 1.0) * core + acc * (1.0 - core);
  gl_FragColor = acc * uOpacity * vFacing;
}
`;

// ---------------------------------------------------------------- a story's marks landing

// a ring that closes in on a story's mark as it comes in (and opens out as it goes), so a
// battle or a founding lands on the map rather than just appearing. aK is the mark's own
// opacity, so the ring is a picture of the story's frame, not of a clock
export const RING_VERT = /* glsl */ `
attribute float aK;
uniform vec3 uCamPos;
uniform float uDpr;
uniform float uSize;
varying float vK;
varying float vFacing;
void main() {
  vK = aK;
  float d = dot(position, uCamPos);
  vFacing = smoothstep(1.0, 1.0 + 0.04 * max(0.05, length(uCamPos) - 1.0), d);
  // nothing to draw outside the landing: off the screen, so no driver draws a stray point
  bool on = aK > 0.002 && aK < 0.998;
  gl_Position = on ? projectionMatrix * viewMatrix * vec4(position * 1.0005, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = uSize * uDpr;
}
`;

export const RING_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uSize;
varying float vK;
varying float vFacing;
void main() {
  if (vK <= 0.002 || vK >= 0.998) discard;
  // css px from the centre
  float r = length(gl_PointCoord - 0.5) * uSize;
  float e = 1.0 - (1.0 - vK) * (1.0 - vK);
  float R = mix(uSize * 0.44, 6.0, e);
  float ring = 1.0 - smoothstep(0.7, 1.7, abs(r - R));
  float a = ring * sin(3.14159 * vK) * 0.9 * vFacing;
  vec3 c = mix(uColor * 12.92, 1.055 * pow(uColor, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, uColor));
  gl_FragColor = vec4(c * a, a);
}
`;
