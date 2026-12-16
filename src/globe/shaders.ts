// every shader the globe draws with. GLSL 1 style; three.js compiles it as GLSL ES 3

import { ATMOSPHERE_GLSL } from './atmosphere';

// ---------------------------------------------------------------- the planet

export const GLOBE_VERT = /* glsl */ `
attribute vec2 grid;
attribute float skirt;
uniform vec4 uRect; // lon0, lat0 (north edge), dLon, dLat, radians
varying vec2 vUv;
varying vec3 vPos;
void main() {
  float lon = uRect.x + grid.x * uRect.z;
  float lat = uRect.y - grid.y * uRect.w;
  float c = cos(lat);
  vec3 p = vec3(c * sin(lon), sin(lat), c * cos(lon));
  vPos = p;
  vUv = grid;
  // skirts hang inside the planet and hide the hairline cracks where tiles of
  // different levels meet
  gl_Position = projectionMatrix * viewMatrix * vec4(p * (1.0 - skirt * 0.004), 1.0);
}
`;

export const GLOBE_FRAG = /* glsl */ `
${ATMOSPHERE_GLSL}
uniform sampler2D uColor;
uniform vec4 uColorUV;
uniform sampler2D uTerrain;
uniform vec4 uTerrainUV;
uniform float uHasTerrain;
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
varying vec2 vUv;
varying vec3 vPos;

float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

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

  // terrain tile: east slope | north slope on top, water mask below
  vec2 tuv = clamp(uTerrainUV.xy + vUv * uTerrainUV.zw, 0.0, 1.0);
  float water = 0.0;
  vec2 slope = vec2(0.0);
  if (uHasTerrain > 0.5) {
    float sv = (0.5 + tuv.y * 255.0) / 768.0;
    float sx = texture2D(uTerrain, vec2((0.5 + tuv.x * 255.0) / 512.0, sv)).r;
    float sy = texture2D(uTerrain, vec2((256.5 + tuv.x * 255.0) / 512.0, sv)).r;
    slope = tan((vec2(sx, sy) - 0.5) * PI) / uSlopeK;
    water = texture2D(uTerrain, vec2(tuv.x, (256.5 + tuv.y * 511.0) / 768.0)).r;
    water = smoothstep(0.2, 0.8, water);
  }
  float land = 1.0 - water;

  // the ancient world gets the same Earth with a slightly drier, warmer grade
  albedo = mix(vec3(lum(albedo)), albedo, mix(1.0, 0.9, land));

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
  // territory steps back as you come in close, the land itself is the point down there
  ov *= uTintFade;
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
    float k = mix(clamp(pow(l / 0.16, 0.55), 0.42, 1.45), 1.08 * clamp(pow(l / 0.16, 0.22), 0.82, 1.18), strong);
    vec3 tinted = tint * k;
    // and a strong fill is laid on more fully from a distance, so little of the land's own colour
    // shows through it: forest and sand under the same gold give the same gold. coming in over a
    // province the land's own texture is what there is to see, and it shows again
    float a = clamp(ov.a, 0.0, 1.0);
    a = 1.0 - pow(1.0 - a, 1.0 + 0.3 * strong * clamp((uTintFade - 0.7) / 0.3, 0.0, 1.0));
    albedo = mix(albedo, tinted, a * land);
  }

  // what the Mediterranean world couldn't yet see recedes behind a veil
  vec2 eq = vec2(atan(up.x, up.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(up.y, -1.0, 1.0)) / PI);
  float known = mix(texture2D(uKnownA, eq).r, texture2D(uKnownB, eq).r, uKnownMix);
  float veil = (1.0 - known) * uVeil;
  vec3 veiled = mix(vec3(lum(albedo)), albedo, 0.3) * 0.62 + vec3(0.002, 0.003, 0.006);
  albedo = mix(albedo, veiled, veil);

  // relief: exaggerated for land, a whisper for the sea floor seen through the water
  // the terrain tiles store the sea floor at half strength
  float ex = mix(uExag * 0.5, uExag, land);
  vec3 n = normalize(east * (-slope.x * ex) + north * (-slope.y * ex) + up);

  float mus = dot(up, uSun);
  vec3 sunAtGround = SUN_I * sunlightAt(RG, mus);
  float ndl = max(0.0, dot(n, uSun));
  // keep relief from lighting up past the terminator
  ndl *= smoothstep(-0.06, 0.08, mus);
  float dayness = smoothstep(-0.25, 0.15, mus);
  vec3 skyAmbient = vec3(0.32, 0.42, 0.62) * (0.3 + 0.7 * dayness) * dayness;
  // moonlight: the night side keeps its continents, just
  vec3 night = vec3(0.034, 0.042, 0.068);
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
    // seen from orbit the glint is a broad soft sheen, not a hot spot
    float spec = min(D * F * 0.25 / nv, 1.2) * 0.16;
    L += water * (1.0 - veil * 0.7) * spec * sunAtGround * nl;
    float Fv = 0.02 + 0.98 * pow(max(0.0, 1.0 - nv), 5.0);
    L += water * Fv * vec3(0.08, 0.14, 0.26) * dayness;
  }

  // end the haze on the sphere. the flat triangles dip below it, leaving a dark grid at sea
  vec3 rd = -V;
  float tEnd = length(up - uCamPos);
  vec2 ta = raySphere(uCamPos, rd, RT);
  float tStart = max(0.0, ta.x);
  vec3 trans;
  // four steps: six cost a third of a phone's frame on this alone, and the picture moved by less
  // than half a level in 255 on average (measured 2026-12-15)
  vec3 haze = scatter(uCamPos, rd, tStart, max(tStart, tEnd), uSun, 4, trans);
  // the real thing washes the ground out more than a map can afford; keep a third of it,
  // which still thickens properly toward the limb
  L = L * mix(vec3(1.0), trans, 0.42) + haze * 0.3;

  if (inLens > 0.0) {
    // the glass: a breath more light inside, falling off into a soft shade just inside the rim,
    // so the circle reads as a lens laid on the planet rather than a hole cut in it
    float edge = smoothstep(uLens.z - uLens.w * 4.0, uLens.z - uLens.w * 0.5, lensD);
    L *= mix(1.04, 0.8, edge) * inLens + (1.0 - inLens);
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
  vec3 col = vec3(0.62, 0.66, 0.78) * l * 0.045 + vec3(0.004, 0.005, 0.009);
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
uniform float uPattern; // 0 solid, 1 hatched, 2 dotted
uniform float uPulse;
uniform float uDpr;
// 1 while the lens's year is drawn: a Roman fill takes its status for that year (L), and no flash
uniform float uLensPass;
uniform vec3 uColorL;
uniform float uStrengthL;
uniform float uPatternL;
uniform vec2 uFragOffset; // the lens's target is a square cut from the window: where it lies in it
varying vec3 vPos;
void main() {
  if (dot(normalize(vPos), uCamPos) < 1.0) discard;
  bool lens = uLensPass > 0.5;
  float a = lens ? uStrengthL : uStrength;
  float pattern = lens ? uPatternL : uPattern;
  vec3 colour = lens ? uColorL : uColor;
  float pulse = lens ? 0.0 : uPulse;
  vec2 fc = (gl_FragCoord.xy + uFragOffset) / uDpr;
  if (pattern > 0.5 && pattern < 1.5) {
    // breakaway: Roman fabric not obeying Rome, the provincial colour cut by a hatch
    float s = mod(fc.x + fc.y, 8.0);
    a *= smoothstep(2.4, 3.4, s) * (1.0 - smoothstep(6.6, 7.6, s)) * 0.85 + 0.15;
  } else if (pattern > 1.5) {
    // transient: held, but not for long
    vec2 cell = mod(fc, 7.0) - 3.5;
    a *= mix(0.25, 1.0, smoothstep(1.2, 2.0, length(cell)));
  }
  vec3 col = mix(colour, vec3(1.0, 0.96, 0.88), pulse * 0.7);
  a = max(a, pulse * 0.55);
  gl_FragColor = vec4(col * a, a);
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
