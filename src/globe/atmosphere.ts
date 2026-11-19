// the sky. Bruneton-style transmittance table computed once on the cpu (no float render targets
// needed, so it works on every phone that has WebGL2), and the GLSL that ray-marches single
// scattering through it. units are earth radii

import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat, ClampToEdgeWrapping } from 'three';

const KM = 1 / 6371;
export const RG = 1;
export const RT = 1 + 100 * KM;
const HR = 8 * KM;
const HM = 1.2 * KM;
const PER_UNIT = 6371000;
const BETA_R = [5.802e-6 * PER_UNIT, 13.558e-6 * PER_UNIT, 33.1e-6 * PER_UNIT];
const BETA_M_EXT = 4.4e-6 * PER_UNIT;
const BETA_O = [0.65e-6 * PER_UNIT, 1.881e-6 * PER_UNIT, 0.085e-6 * PER_UNIT];

const TW = 256;
const TH = 64;

function ozone(h: number) {
  return Math.max(0, 1 - Math.abs(h / KM - 25) / 15);
}

/**
 * the transmittance table, and a fill that computes it a few rows at a time. it is a hundred
 * milliseconds of arithmetic on a slow phone, and done in one go it was the largest part of the
 * globe's start-up stall; the engine awaits the fill alongside its shader compiles, so no frame
 * ever samples a half-made table. the texture is flagged for upload only once it is complete
 * (a version-0 texture is never uploaded, so nothing can upload it empty)
 */
export function makeTransmittanceTexture(): { tex: DataTexture; fill: () => Promise<void> } {
  const data = new Uint16Array(TW * TH * 4);
  const tex = new DataTexture(data, TW, TH, RGBAFormat, HalfFloatType);
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearFilter;
  tex.wrapS = ClampToEdgeWrapping;
  tex.wrapT = ClampToEdgeWrapping;
  const fill = async () => {
    for (let j0 = 0; j0 < TH; j0 += 8) {
      fillRows(data, j0, Math.min(TH, j0 + 8));
      if (j0 + 8 < TH) await new Promise<void>((r) => setTimeout(r, 0));
    }
    tex.needsUpdate = true;
  };
  return { tex, fill };
}

function fillRows(data: Uint16Array, j0: number, j1: number) {
  const H = Math.sqrt(RT * RT - RG * RG);
  const steps = 48;
  for (let j = j0; j < j1; j++) {
    const xr = j / (TH - 1);
    const rho = H * xr;
    const r = Math.sqrt(rho * rho + RG * RG);
    for (let i = 0; i < TW; i++) {
      const xmu = i / (TW - 1);
      const dmin = RT - r;
      const dmax = rho + H;
      const d = dmin + xmu * (dmax - dmin);
      const mu = d === 0 ? 1 : Math.max(-1, Math.min(1, (H * H - rho * rho - d * d) / (2 * r * d)));
      let t0 = 0;
      let t1 = 0;
      let t2 = 0;
      const dt = d / steps;
      for (let s = 0; s <= steps; s++) {
        const t = s * dt;
        const rr = Math.sqrt(r * r + t * t + 2 * r * mu * t);
        const h = Math.max(0, rr - RG);
        const w = (s === 0 || s === steps ? 0.5 : 1) * dt;
        const dR = Math.exp(-h / HR);
        const mie = BETA_M_EXT * Math.exp(-h / HM);
        const dO = ozone(h);
        t0 += (BETA_R[0] * dR + mie + BETA_O[0] * dO) * w;
        t1 += (BETA_R[1] * dR + mie + BETA_O[1] * dO) * w;
        t2 += (BETA_R[2] * dR + mie + BETA_O[2] * dO) * w;
      }
      const o = (j * TW + i) * 4;
      data[o] = DataUtils.toHalfFloat(Math.exp(-t0));
      data[o + 1] = DataUtils.toHalfFloat(Math.exp(-t1));
      data[o + 2] = DataUtils.toHalfFloat(Math.exp(-t2));
      data[o + 3] = DataUtils.toHalfFloat(1);
    }
  }
}

/** shared GLSL: constants, the transmittance lookup, single scattering, tone mapping */
export const ATMOSPHERE_GLSL = /* glsl */ `
#define PI 3.14159265359
const float RG = 1.0;
const float RT = ${RT.toFixed(8)};
const float HR = ${HR.toFixed(9)};
const float HM = ${HM.toFixed(9)};
const vec3 BETA_R = vec3(${BETA_R.map((v) => v.toFixed(5)).join(', ')});
const float BETA_M = ${(3.996e-6 * PER_UNIT).toFixed(5)};
const float BETA_M_EXT = ${BETA_M_EXT.toFixed(5)};
const vec3 BETA_O = vec3(${BETA_O.map((v) => v.toFixed(5)).join(', ')});
const float SUN_I = 22.0;

uniform sampler2D uTransmittance;

float ozoneDensity(float h) { return max(0.0, 1.0 - abs(h * 6371.0 - 25.0) / 15.0); }

vec3 transmittanceTo(float r, float mu) {
  float H = sqrt(RT * RT - RG * RG);
  float rho = sqrt(max(0.0, r * r - RG * RG));
  float disc = r * r * (mu * mu - 1.0) + RT * RT;
  float d = max(0.0, -r * mu + sqrt(max(0.0, disc)));
  float dmin = RT - r;
  float dmax = rho + H;
  float xmu = (d - dmin) / max(1e-6, dmax - dmin);
  float xr = rho / H;
  vec2 uv = vec2(0.5 / 256.0 + xmu * (255.0 / 256.0), 0.5 / 64.0 + xr * (63.0 / 64.0));
  return texture2D(uTransmittance, uv).rgb;
}

// sunlight reaching radius r with the sun at zenith cosine mu. the planet's shadow is softened
// over the width of the sun's disc plus a little, which is what turns the terminator into a band
vec3 sunlightAt(float r, float mu) {
  float horizon = -sqrt(max(0.0, 1.0 - (RG * RG) / (r * r)));
  float lit = smoothstep(horizon - 0.012, horizon + 0.004, mu);
  return transmittanceTo(r, max(mu, horizon + 0.0005)) * lit;
}

vec2 raySphere(vec3 ro, vec3 rd, float rad) {
  float b = dot(ro, rd);
  float c = dot(ro, ro) - rad * rad;
  float disc = b * b - c;
  if (disc < 0.0) return vec2(1e9, -1e9);
  float s = sqrt(disc);
  return vec2(-b - s, -b + s);
}

float phaseR(float mu) { return 3.0 / (16.0 * PI) * (1.0 + mu * mu); }
float phaseM(float mu) {
  float g = 0.8;
  float gg = g * g;
  return 3.0 / (8.0 * PI) * ((1.0 - gg) * (1.0 + mu * mu)) / ((2.0 + gg) * pow(max(1e-4, 1.0 + gg - 2.0 * g * mu), 1.5));
}

// single scattering along ro + rd*t for t in [t0, t1], with a cheap isotropic term standing in
// for the multiple scattering that keeps a real twilight from going black
vec3 scatter(vec3 ro, vec3 rd, float t0, float t1, vec3 sun, const int N, out vec3 trans) {
  float dt = (t1 - t0) / float(N);
  vec3 tau = vec3(0.0);
  vec3 sumR = vec3(0.0);
  vec3 sumM = vec3(0.0);
  for (int i = 0; i < N; i++) {
    float t = t0 + (float(i) + 0.5) * dt;
    vec3 p = ro + rd * t;
    float r = length(p);
    float h = max(0.0, r - RG);
    float dR = exp(-h / HR);
    float dM = exp(-h / HM);
    vec3 ext = BETA_R * dR + vec3(BETA_M_EXT * dM) + BETA_O * ozoneDensity(h);
    tau += ext * dt * 0.5;
    vec3 tv = exp(-tau);
    vec3 ts = sunlightAt(r, dot(p, sun) / r);
    sumR += dR * tv * ts * dt;
    sumM += dM * tv * ts * dt;
    tau += ext * dt * 0.5;
  }
  trans = exp(-tau);
  float mu = dot(rd, sun);
  vec3 single = sumR * BETA_R * phaseR(mu) + sumM * BETA_M * phaseM(mu);
  vec3 multi = (sumR * BETA_R + sumM * BETA_M * 0.5) * (0.055 / (4.0 * PI)) * 2.0;
  return SUN_I * (single + multi);
}

vec3 acesFilm(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

vec3 toSRGB(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 displayColour(vec3 radiance, float exposure) {
  return toSRGB(acesFilm(radiance * exposure));
}
`;
