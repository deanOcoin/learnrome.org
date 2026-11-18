// turning lon/lat outlines into geometry that hugs the sphere

import { BufferAttribute, BufferGeometry, ShapeUtils, Sphere, Vector2, Vector3 } from 'three';
import { densify, toVec, type LonLat } from './geo';

const MAX_EDGE = 1.2; // degrees; longer triangle edges are split so fills follow the curve

/**
 * triangulates polygons given as [outer, ...holes] rings in lon/lat, then splits every edge
 * longer than MAX_EDGE. the split depends only on the edge, so neighbouring triangles always
 * agree and no hairline cracks open between them
 */
export function fillGeometry(polys: LonLat[][][]): BufferGeometry | null {
  const lonlat: LonLat[] = [];
  const tris: number[] = [];
  for (const poly of polys) {
    if (!poly.length || poly[0].length < 3) continue;
    const rings = poly.map((r) => {
      const d = densify(r, MAX_EDGE);
      const [fx, fy] = d[0];
      const [lx, ly] = d[d.length - 1];
      if (fx === lx && fy === ly) d.pop();
      return d;
    });
    const contour = rings[0].map(([x, y]) => new Vector2(x, y));
    const holes = rings.slice(1).map((r) => r.map(([x, y]) => new Vector2(x, y)));
    const faces = ShapeUtils.triangulateShape(contour, holes);
    const base = lonlat.length;
    for (const r of rings) lonlat.push(...r);
    for (const f of faces) tris.push(base + f[0], base + f[1], base + f[2]);
  }
  if (!tris.length) return null;

  const mid = new Map<string, number>();
  const midpoint = (a: number, b: number) => {
    const k = a < b ? `${a}:${b}` : `${b}:${a}`;
    let m = mid.get(k);
    if (m == null) {
      m = lonlat.length;
      lonlat.push([(lonlat[a][0] + lonlat[b][0]) / 2, (lonlat[a][1] + lonlat[b][1]) / 2]);
      mid.set(k, m);
    }
    return m;
  };
  const long = (a: number, b: number) => Math.hypot(lonlat[a][0] - lonlat[b][0], lonlat[a][1] - lonlat[b][1]) > MAX_EDGE;
  const out: number[] = [];
  const stack = tris.slice();
  let guard = 0;
  while (stack.length && guard++ < 400000) {
    const c = stack.pop()!;
    const b = stack.pop()!;
    const a = stack.pop()!;
    const sab = long(a, b);
    const sbc = long(b, c);
    const sca = long(c, a);
    if (!sab && !sbc && !sca) {
      out.push(a, b, c);
      continue;
    }
    if (sab && sbc && sca) {
      const ab = midpoint(a, b);
      const bc = midpoint(b, c);
      const ca = midpoint(c, a);
      stack.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
    } else if (sab && sbc) {
      const ab = midpoint(a, b);
      const bc = midpoint(b, c);
      stack.push(a, ab, c, ab, b, bc, ab, bc, c);
    } else if (sbc && sca) {
      const bc = midpoint(b, c);
      const ca = midpoint(c, a);
      stack.push(a, b, bc, a, bc, ca, ca, bc, c);
    } else if (sca && sab) {
      const ca = midpoint(c, a);
      const ab = midpoint(a, b);
      stack.push(a, ab, ca, ab, b, c, ca, ab, c);
    } else if (sab) {
      const ab = midpoint(a, b);
      stack.push(a, ab, c, ab, b, c);
    } else if (sbc) {
      const bc = midpoint(b, c);
      stack.push(a, b, bc, a, bc, c);
    } else {
      const ca = midpoint(c, a);
      stack.push(a, b, ca, ca, b, c);
    }
  }

  const pos = new Float32Array(lonlat.length * 3);
  const v = new Vector3();
  lonlat.forEach(([lo, la], i) => {
    toVec(lo, la, v);
    pos[i * 3] = v.x;
    pos[i * 3 + 1] = v.y;
    pos[i * 3 + 2] = v.z;
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setIndex(out);
  g.boundingSphere = new Sphere(new Vector3(), 1.01);
  return g;
}

/**
 * screen-space-width lines along lon/lat polylines. each point becomes two vertices that the
 * vertex shader pushes apart by the line's width in pixels
 */
export function lineGeometry(lines: LonLat[][], step = 0.4): { geom: BufferGeometry; length: number } | null {
  const pos: number[] = [];
  const prev: number[] = [];
  const next: number[] = [];
  const side: number[] = [];
  const along: number[] = [];
  const index: number[] = [];
  let maxLen = 0;
  const v = new Vector3();
  for (const raw of lines) {
    if (raw.length < 2) continue;
    const pts = densify(raw, step).map(([lo, la]) => toVec(lo, la, new Vector3()));
    let acc = 0;
    const base = pos.length / 3;
    pts.forEach((p, i) => {
      if (i > 0) acc += pts[i - 1].angleTo(p);
      const pr = pts[Math.max(0, i - 1)];
      const nx = pts[Math.min(pts.length - 1, i + 1)];
      for (const s of [-1, 1]) {
        pos.push(p.x, p.y, p.z);
        prev.push(pr.x, pr.y, pr.z);
        next.push(nx.x, nx.y, nx.z);
        side.push(s);
        along.push(acc);
      }
    });
    maxLen = Math.max(maxLen, acc);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = base + i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  if (!index.length) return null;
  void v;
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('prev', new BufferAttribute(new Float32Array(prev), 3));
  g.setAttribute('next', new BufferAttribute(new Float32Array(next), 3));
  g.setAttribute('side', new BufferAttribute(new Float32Array(side), 1));
  g.setAttribute('along', new BufferAttribute(new Float32Array(along), 1));
  g.setIndex(index);
  g.boundingSphere = new Sphere(new Vector3(), 1.01);
  return { geom: g, length: maxLen };
}
