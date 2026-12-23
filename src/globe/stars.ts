// the real sky: the Yale Bright Star Catalogue's nine thousand stars, precessed to the year on
// screen. two thousand years of precession moves the pole about eleven degrees, so the sky over
// Cannae is not quite ours: Polaris was nowhere near the pole

import { AdditiveBlending, BufferAttribute, BufferGeometry, Matrix3, Points, ShaderMaterial, Sphere, Vector3, type IUniform } from 'three';
import catalogue from './stars.bin?url';
import { STAR_FRAG, STAR_VERT } from './shaders';
import { STARS_MAX_BYTES, TILE_WAIT_MS, fetchBytes } from './fetching';

export async function loadStars(shared: Record<string, IUniform>): Promise<Points | null> {
  let buf: Uint8Array;
  try {
    // the catalogue is 73 KB: a file many times that isn't it, and isn't read to the end
    buf = await fetchBytes(catalogue, TILE_WAIT_MS, STARS_MAX_BYTES);
  } catch {
    return null;
  }
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  // the catalogue holds about nine thousand; a damaged or substituted file can't make it more
  const n = Math.min(20000, Math.floor(buf.byteLength / 8));
  const pos = new Float32Array(n * 3);
  const size = new Float32Array(n);
  const tint = new Float32Array(n * 3);
  const v = new Vector3();
  for (let i = 0; i < n; i++) {
    const ra = (dv.getUint16(i * 8, true) / 65535) * Math.PI * 2;
    const dec = (dv.getUint16(i * 8 + 2, true) / 65535) * Math.PI - Math.PI / 2;
    const mag = dv.getUint16(i * 8 + 4, true) / 1000 - 2;
    const bv = dv.getUint16(i * 8 + 6, true) / 10000 - 0.5;
    // same axes as the globe: z toward RA 0h, x toward RA 6h, y to the pole
    v.set(Math.cos(dec) * Math.sin(ra), Math.sin(dec), Math.cos(dec) * Math.cos(ra));
    pos.set([v.x, v.y, v.z], i * 3);
    const flux = Math.pow(10, -0.4 * (mag - 1.0));
    size[i] = Math.min(7.5, 1.25 + 2.6 * Math.sqrt(flux));
    const [r, g, b] = bvToRgb(bv);
    const k = Math.min(1.3, 0.24 + 1.0 * Math.sqrt(flux));
    tint.set([r * k, g * k, b * k], i * 3);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('size', new BufferAttribute(size, 1));
  g.setAttribute('tint', new BufferAttribute(tint, 3));
  g.boundingSphere = new Sphere(new Vector3(), 1e6);
  const mat = new ShaderMaterial({
    vertexShader: STAR_VERT,
    fragmentShader: STAR_FRAG,
    uniforms: { uSky: shared.uSky, uDpr: shared.uDpr },
    blending: AdditiveBlending,
    // drawn after the planet, so stars it covers are never shaded (see engine.ts render)
    depthTest: true,
    depthWrite: false,
    transparent: true,
  });
  const pts = new Points(g, mat);
  pts.frustumCulled = false;
  return pts;
}

// Ballesteros' B-V to temperature, then a blackbody fit good enough for the eye
function bvToRgb(bv: number): [number, number, number] {
  const t = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
  const k = t / 100;
  let r: number;
  let g: number;
  let b: number;
  if (k <= 66) {
    r = 255;
    g = 99.47 * Math.log(k) - 161.12;
    b = k <= 19 ? 0 : 138.52 * Math.log(k - 10) - 305.04;
  } else {
    r = 329.7 * Math.pow(k - 60, -0.1332);
    g = 288.12 * Math.pow(k - 60, -0.0755);
    b = 255;
  }
  const c = (x: number) => Math.max(0, Math.min(255, x)) / 255;
  // soften towards white, a star is a point of light before it's a colour
  return [0.55 + 0.45 * c(r), 0.55 + 0.45 * c(g), 0.55 + 0.45 * c(b)];
}

/**
 * J2000 equatorial to the globe's frame for a given year: IAU 1976 precession to the mean
 * equator of date, then a fixed spin about the pole (the planet in this app doesn't turn)
 */
export function skyMatrix(year: number, spin = 0): Matrix3 {
  // astronomical year numbering: 1 BCE is year 0
  const astro = year < 0 ? year + 1 : year;
  const T = (astro - 2000) / 100;
  const as = Math.PI / (180 * 3600);
  const zeta = (2306.2181 * T + 0.30188 * T * T + 0.017998 * T ** 3) * as;
  const z = (2306.2181 * T + 1.09468 * T * T + 0.018203 * T ** 3) * as;
  const theta = (2004.3109 * T - 0.42665 * T * T - 0.041833 * T ** 3) * as;
  // standard axes: X to RA 0h, Y to RA 6h, Z to the pole. P = Rz(-z) Ry(theta) Rz(-zeta)
  const rz = (a: number) => new Matrix3().set(Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1);
  const ry = (a: number) => new Matrix3().set(Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a));
  const P = rz(z).multiply(ry(theta)).multiply(rz(zeta));
  // globe axes: x = Y_std, y = Z_std, z = X_std
  const C = new Matrix3().set(0, 1, 0, 0, 0, 1, 1, 0, 0);
  const Ct = C.clone().transpose();
  const spinM = new Matrix3().set(Math.cos(spin), 0, Math.sin(spin), 0, 1, 0, -Math.sin(spin), 0, Math.cos(spin));
  return spinM.multiply(C.multiply(P).multiply(Ct));
}
