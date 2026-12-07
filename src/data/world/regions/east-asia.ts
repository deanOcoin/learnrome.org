// east-asia. rules in docs/content/WORLD.md, voice in docs/content/VOICE.md
//
// China, Korea, Manchuria, Japan, Tibet, Vietnam and the mainland south-east, with Taiwan and the islands from the
// Philippines and Sumatra to Timor and Maluku (New Guinea and Melanesia belong to americas-oceania).
//
// The land is cut into cells along the frontiers that kept coming back: the Qinling,
// the Taihang, the Huai, the Yangzi, the Nanling, the old Yellow River, the walls of
// Qin and Zhao. Each frontier is drawn once, as a line between two junctions, and the
// cells are the faces those lines enclose. Then each cell gets a list of who held it
// from which year, and every polity's phases are worked out from those lists. So two
// states can never claim the same ground in the same year, and a change of hands is
// one entry in one list.
//
// Looser holds (the Western Regions protectorate, Funan's vassals down the peninsula,
// the chiefs allied to Yamato) are listed apart in LOOSE and drawn as outer rings. A
// polity gets a new phase whenever its cells or its loose reach change, and each phase
// note is keyed by the year that phase starts.

import type { PolityPhase, WorldCheck, WorldPlace, WorldPolity } from '../types';

type Pt = [number, number];
type Holder = string | null;

// ---------------------------------------------------------------- the cell engine

interface HalfEdge {
  from: string;
  to: string;
  pts: Pt[];
  angle: number;
}

const ptKey = (p: Pt) => `${p[0]},${p[1]}`;

function signedArea(r: Pt[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i];
    const q = r[(i + 1) % r.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

function inRing(pt: Pt, ring: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * finds the faces a set of frontier lines encloses and names them by the seed point
 * inside each. every line starts and ends on a junction shared exactly with its
 * neighbours, so a shared frontier cancels out when neighbouring cells are merged
 */
function network(lines: Pt[][], seeds: Record<string, Pt>) {
  const edges: HalfEdge[] = [];
  for (const line of lines) {
    for (const pts of [line, [...line].reverse()]) {
      const angle = Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]);
      edges.push({ from: ptKey(pts[0]), to: ptKey(pts[pts.length - 1]), pts, angle });
    }
  }
  const twin = (i: number) => i ^ 1;
  const leaving = new Map<string, number[]>();
  edges.forEach((e, i) => leaving.set(e.from, [...(leaving.get(e.from) ?? []), i]));
  for (const l of leaving.values()) l.sort((a, b) => edges[a].angle - edges[b].angle);

  // the next edge round a face: the first one clockwise from the way we came in,
  // which keeps the face on the left
  const next = (i: number, allowed: (j: number) => boolean) => {
    const l = leaving.get(edges[i].to)!;
    const k = l.indexOf(twin(i));
    for (let s = 1; s <= l.length; s++) {
      const j = l[(k - s + l.length) % l.length];
      if (allowed(j)) return j;
    }
    throw new Error(`east-asia network: dead end at ${edges[i].to}`);
  };
  const trace = (start: number, allowed: (j: number) => boolean, seen: Set<number>) => {
    const loop: number[] = [];
    let i = start;
    do {
      loop.push(i);
      seen.add(i);
      i = next(i, allowed);
      if (loop.length > edges.length) throw new Error('east-asia network: a face never closes');
    } while (i !== start);
    return loop;
  };
  const toRing = (loop: number[]): Pt[] => loop.flatMap((i) => edges[i].pts.slice(0, -1));

  const seen = new Set<number>();
  const faces: { loop: number[]; ring: Pt[] }[] = [];
  for (let i = 0; i < edges.length; i++) {
    if (seen.has(i)) continue;
    const loop = trace(i, () => true, seen);
    const ring = toRing(loop);
    if (signedArea(ring) > 0) faces.push({ loop, ring });
  }

  const cells: Record<string, Pt[]> = {};
  const loops: Record<string, number[]> = {};
  const taken = new Map<number, string>();
  for (const [name, p] of Object.entries(seeds)) {
    const hits = faces.map((f, i) => (inRing(p, f.ring) ? i : -1)).filter((i) => i >= 0);
    if (hits.length !== 1) throw new Error(`east-asia network: seed ${name} lies in ${hits.length} cells`);
    if (taken.has(hits[0])) throw new Error(`east-asia network: ${taken.get(hits[0])} and ${name} share a cell`);
    taken.set(hits[0], name);
    cells[name] = faces[hits[0]].ring;
    loops[name] = faces[hits[0]].loop;
  }

  /** the outline of a set of cells, shared frontiers removed */
  const merge = (names: string[]): Pt[][] => {
    const chosen = new Set<number>();
    for (const n of names) loops[n].forEach((i) => chosen.add(i));
    const rim = new Set([...chosen].filter((i) => !chosen.has(twin(i))));
    const done = new Set<number>();
    const rings: Pt[][] = [];
    for (const i of rim) {
      if (done.has(i)) continue;
      // a ring that runs clockwise is a hole: someone else's land inside this set. outline() cuts round it
      rings.push(toRing(trace(i, (j) => rim.has(j), done)));
    }
    return rings;
  };

  return { cells, seeds, merge, nodes: [...leaving.keys()].map((k) => k.split(',').map(Number) as Pt) };
}

// ---------------------------------------------------------------- the mainland frontiers

// junctions, where three or more cells meet. lines between them follow the ground
const J = {
  // the Hexi corridor and the Qilian
  DH_NW: [92.8, 40.75],
  DH_SW: [92.8, 39.25],
  HX_N1: [96.9, 40.65],
  HX_S1: [96.9, 39.55],
  HX_N2: [99.3, 40.05],
  HX_S2: [99.3, 38.75],
  HX_N3: [101.9, 39.3],
  HX_S3: [101.9, 37.75],
  KXN: [100.9, 38.15],
  WSL: [102.95, 37.15], // Wushaoling
  TENG: [104.55, 37.65], // edge of the Tengger
  // Qinghai and the Tao
  QKS: [98.2, 35.6],
  KXS: [101.2, 35.9],
  XJA: [102.75, 35.75],
  LT: [103.75, 35.3], // Lintao, where King Zhaoxiang's wall began
  QW1: [104.6, 35.75],
  LB1: [105.6, 35.95],
  LXW: [104.0, 34.3],
  WAW: [103.95, 33.45],
  SWA: [104.2, 32.35],
  AWS: [101.5, 33.0],
  // the Wei valley and the Loess plateau
  LBG: [106.45, 34.95],
  LGW: [106.65, 34.15],
  QWN: [107.45, 35.1],
  QWS: [107.45, 33.89],
  GB2: [108.4, 35.3],
  BSG: [109.0, 35.4],
  GSH: [109.6, 35.5],
  WUQI: [108.2, 36.95],
  YR_N: [111.1, 39.25], // where the Qin wall met the Yellow River
  HXN: [110.55, 35.7],
  PYHD_W: [110.5, 35.45],
  TONGG: [110.3, 34.6], // Tongguan, the river's bend
  QL1: [108.35, 33.85],
  GHN: [110.9, 33.2],
  GHN2: [110.75, 34.0],
  // the Ordos, the Yinshan and the north
  DENGK: [106.9, 40.3],
  YZRIV: [110.6, 40.4],
  TOGT: [111.3, 40.2],
  YZLZ1: [108.6, 41.05],
  YZLZ2: [110.6, 40.85],
  YZEE: [112.65, 40.8],
  YMSGN: [114.3, 40.85],
  LZSE: [115.95, 41.25],
  LZNE: [115.95, 41.95],
  // Shanxi and Hebei
  XHPY_W: [110.5, 36.45],
  TXP: [111.45, 36.65],
  TYXH_N: [111.75, 38.95],
  TSP: [112.15, 36.7],
  PHS: [111.95, 35.55],
  HSH: [112.15, 35.2],
  HDRV: [112.05, 34.95],
  TYZ: [113.75, 39.0], // Wutai
  TZH: [113.8, 37.45],
  TSH: [113.55, 36.95],
  HNES: [113.75, 36.25],
  SNW: [113.6, 35.45],
  YWE_N: [114.0, 40.25],
  YES: [115.35, 40.1],
  ZYY: [114.95, 39.25],
  ZSHJ_S: [115.6, 37.5],
  ZSHJ_N: [115.85, 38.95],
  SYY: [116.4, 40.45],
  YYS: [117.9, 38.95],
  YYF: [117.3, 39.85], // where the Yan mountains meet the plain
  YYL: [119.59, 39.2], // off the mouth of the Luan
  YHS: [117.65, 38.6],
  YLXC: [119.75, 40.0], // Shanhaiguan
  YLN: [119.0, 42.1],
  XLMW: [117.0, 42.2],
  XLME: [121.5, 42.7],
  LXLD: [122.05, 40.75], // the mouth of the Liao
  LLN: [123.7, 42.6],
  BH0: [119.5, 38.9], // the middle of the Bohai
  // the central plain, along the old course of the Yellow River
  LYZ: [113.15, 34.92],
  ZLH: [113.75, 34.98],
  LDH: [114.5, 35.45],
  HNEN: [115.25, 36.35],
  ARJ: [115.95, 37.25],
  ARS: [117.45, 38.45], // where the river of 602 BCE to 11 CE met the sea
  LHN: [111.8, 33.75],
  LZN: [112.85, 33.8],
  ZNC: [113.55, 33.1],
  LZC: [114.15, 34.3],
  LSC: [115.05, 34.2],
  LSDJ: [114.95, 35.2],
  SCH: [115.55, 34.05],
  SNG_N: [116.5, 35.2],
  SNG_S: [116.4, 34.0],
  // Shandong
  DQL: [116.2, 36.15],
  DSL: [116.1, 35.6],
  QQC: [118.6, 37.1],
  QJC: [119.35, 37.1],
  QJL: [119.75, 36.1],
  QLL: [117.95, 36.1],
  LSD: [117.3, 34.85],
  LDL: [117.85, 35.2],
  JLC: [120.3, 35.8],
  LDC: [119.55, 35.0],
  SDN: [121.0, 37.95],
  LDS: [121.15, 38.6],
  // the Huai and the lower Yangzi
  SDH: [117.7, 33.85],
  DHH: [118.45, 33.15],
  HMS: [120.5, 34.2], // the old mouth of the Huai
  CCH: [115.9, 32.55],
  ZLW: [116.35, 32.58],
  ZLE: [117.25, 32.87],
  ZLS: [117.25, 32.25],
  CHS: [117.5, 30.75], // the Yangzi below Anqing
  NXC: [113.55, 32.35],
  HGW: [118.6, 32.0], // the Yangzi below Nanjing
  YDY: [116.75, 30.15],
  JHY: [116.05, 29.85],
  GWM: [122.1, 31.6],
  WDY: [119.5, 30.75],
  WYS: [121.1, 30.55],
  OWY: [122.4, 30.7],
  YDQ: [118.25, 29.25],
  YYM: [118.4, 28.3],
  YDC: [122.0, 29.0],
  DMC: [120.6, 27.1],
  // the middle Yangzi, the Han and Sichuan
  HZXY: [111.25, 32.35],
  HZJ: [110.95, 31.45],
  XJJ: [113.3, 31.45],
  XJX: [113.9, 31.75],
  JXH: [115.85, 31.35],
  JXC: [113.45, 29.8],
  JCW: [111.8, 29.6],
  JBW: [110.95, 30.2],
  JCY: [114.2, 29.2],
  WSHB: [106.0, 32.6],
  HZB: [108.35, 32.25],
  BHW: [109.4, 31.75],
  BHE: [110.2, 31.5],
  BDW: [110.05, 29.85],
  WBW: [108.95, 29.35],
  WBY: [108.6, 28.2],
  SBY: [105.75, 28.55],
  SZY: [104.75, 28.3],
  SZX: [103.6, 28.35],
  SXW: [102.75, 29.6],
  WYO: [101.0, 28.4],
  // the south and south-west
  MJ1: [117.15, 27.3],
  MYN: [116.45, 24.95],
  MNC: [117.35, 23.45],
  YCS: [114.1, 27.3],
  CWS: [111.25, 27.2],
  CSWG: [110.6, 26.15],
  CGN: [112.2, 24.95],
  CSYN: [114.2, 25.15],
  WYG: [108.85, 25.9],
  YGX: [107.8, 25.3],
  YDX: [104.65, 24.55],
  ZDY: [104.05, 26.45],
  DZX: [103.0, 26.3],
  DYW: [101.8, 26.0],
  DYS: [101.4, 23.8],
  YNS: [100.0, 24.0],
  YNN: [99.6, 26.4],
  YNE: [101.3, 26.6],
  DXS: [104.7, 23.4],
  XGH: [109.7, 22.5],
  GHPN: [111.3, 22.4],
  HNC: [112.2, 21.55],
  HHE: [110.75, 20.15],
  HHW: [109.5, 20.3],
  // Vietnam
  JHP: [107.95, 21.55],
  JHO: [108.05, 21.4],
  JZNW: [104.0, 22.55],
  JZJ: [105.15, 20.25],
  JZO: [106.35, 19.85],
  JRN: [105.6, 18.0],
  JRO: [106.75, 17.95],
  RXW: [107.5, 15.9],
  RXO: [108.45, 16.3],
  XLC: [109.25, 14.45],
  XLS: [107.9, 14.55],
  // Manchuria and Korea
  LDB: [124.6, 42.45],
  LDY: [124.4, 40.15],
  LYO: [124.15, 39.75],
  GBO: [128.08, 42.0], // Paektu
  GOY: [126.75, 40.4],
  YNO: [126.8, 39.6],
  NOY: [126.85, 39.35],
  YNC: [125.3, 39.4],
  NHY: [126.9, 38.65],
  NHC: [124.85, 38.6],
  HYH: [127.35, 38.35],
  HHC: [126.15, 37.6],
  HYJ: [128.55, 37.25],
  HCJ: [128.3, 36.95],
  HCC: [126.3, 37.1],
  CJG: [127.8, 35.95],
  CJC: [126.35, 35.95],
  JGC: [127.75, 34.45],
  GJC: [129.0, 34.95],
  JYC: [129.55, 36.95],
  YOC: [127.85, 39.4],
  OYC: [130.8, 42.25],
  BYN: [127.5, 46.0],
  YNE2: [136.6, 47.5],
} satisfies Record<string, Pt>;

const MAIN_LINES: Pt[][] = [
  // ---- the outer edge, clockwise from Dunhuang
  [J.DH_NW, [94.5, 40.95], [96.0, 40.85], J.HX_N1],
  [J.HX_N1, [98.0, 40.45], J.HX_N2],
  [J.HX_N2, [100.5, 39.75], J.HX_N3],
  [J.HX_N3, [103.0, 39.35], [103.85, 39.05], J.TENG],
  [J.TENG, [105.4, 38.2], [105.9, 38.9], [106.3, 39.5], [106.6, 40.0], J.DENGK],
  [J.DENGK, [106.6, 40.9], [107.5, 41.2], J.YZLZ1],
  [J.YZLZ1, [108.8, 41.8], [110.5, 42.0], [112.5, 42.1], [114.5, 42.0], J.LZNE],
  [J.LZNE, J.XLMW],
  [J.XLMW, [118.0, 42.15], J.YLN],
  [J.YLN, [120.0, 42.5], J.XLME],
  [J.XLME, [122.8, 42.8], J.LLN],
  [J.XLMW, [117.3, 43.8], [118.6, 44.6], [120.6, 44.6], [121.9, 43.6], J.XLME], // round the Xilamulun and the Laoha
  [J.LLN, [123.6, 43.4], [123.8, 44.5], [124.6, 45.6], [126.0, 46.2], J.BYN],
  [J.BYN, [129.0, 47.5], [131.5, 47.9], [134.5, 47.8], J.YNE2],
  [J.YNE2, [137.2, 46.5], [136.5, 45.5], [135.6, 44.5], [134.5, 43.5], [133.2, 42.6], [132.3, 42.75], [131.2, 42.5], J.OYC],
  [J.OYC, [130.5, 41.9], [130.0, 41.2], [129.6, 40.6], [128.8, 40.05], [128.1, 39.75], J.YOC],
  [J.YOC, [128.1, 39.1], [128.9, 38.35], [129.5, 37.6], J.JYC],
  [J.JYC, [129.7, 36.4], [129.7, 36.1], [129.6, 35.8], [129.45, 35.3], J.GJC],
  [J.GJC, [128.85, 34.65], [128.3, 34.5], J.JGC],
  [J.JGC, [127.4, 34.2], [126.6, 33.95], [125.9, 34.1], [125.7, 34.8], [126.0, 35.4], J.CJC],
  [J.CJC, [126.3, 36.3], [125.95, 36.7], J.HCC],
  [J.HCC, [126.2, 37.3], J.HHC],
  [J.HHC, [125.3, 37.65], [124.6, 38.2], J.NHC],
  [J.NHC, [124.95, 39.05], J.YNC],
  [J.YNC, [124.6, 39.55], J.LYO],
  [J.LYO, [123.3, 39.4], [122.3, 38.95], J.LDS],
  [J.LDS, J.SDN],
  [J.SDN, [121.5, 37.8], [122.2, 37.65], [122.75, 37.4], [122.45, 36.85], [121.6, 36.5], [120.8, 36.0], J.JLC],
  [J.JLC, [119.85, 35.4], J.LDC],
  [J.LDC, [119.75, 34.6], J.HMS],
  [J.HMS, [121.0, 33.4], [121.4, 32.8], [121.95, 32.2], J.GWM],
  [J.GWM, [122.25, 31.1], J.OWY],
  [J.OWY, [122.75, 30.2], [122.4, 29.4], J.YDC],
  [J.YDC, [121.6, 28.4], [121.05, 27.75], J.DMC],
  [J.DMC, [120.45, 26.6], [120.05, 25.8], [119.45, 24.85], [118.6, 24.25], [117.85, 23.75], J.MNC],
  [J.MNC, [116.8, 23.0], [115.8, 22.6], [114.5, 22.1], [113.6, 21.85], [112.8, 21.5], J.HNC],
  [J.HNC, [111.3, 21.2], [110.75, 20.6], J.HHE],
  [J.HHE, [111.2, 19.7], [110.8, 18.7], [110.0, 18.0], [109.0, 18.1], [108.4, 18.7], [108.45, 19.5], J.HHW],
  [J.HHW, J.JHO],
  [J.JHO, [107.6, 21.0], [107.0, 20.6], [106.7, 20.2], J.JZO],
  [J.JZO, [106.0, 19.3], [106.05, 18.75], J.JRO],
  [J.JRO, [107.1, 17.3], [107.8, 16.7], J.RXO],
  [J.RXO, [108.75, 15.6], [109.15, 15.0], J.XLC],
  [J.XLC, [108.6, 14.45], J.XLS],
  // the coast of south-central Vietnam below Xianglin, foothills included, the Central Highlands and Funan's delta left out
  [J.XLC, [109.7, 14.45], [109.6, 12.5], [109.4, 11.3], [108.4, 10.4], [107.4, 10.2], [107.4, 10.9], [107.8, 11.3], [108.3, 11.8], [108.6, 12.6], [108.4, 13.6], J.XLS],
  [J.XLS, [107.7, 15.2], J.RXW],
  [J.RXW, [107.2, 16.1], [106.8, 16.6], [106.2, 17.3], J.JRN],
  [J.JRN, [104.9, 18.5], [104.3, 19.0], [104.6, 19.6], J.JZJ],
  [J.JZJ, [104.9, 20.7], [104.4, 21.6], J.JZNW],
  [J.JZNW, [103.5, 23.0], [102.5, 23.4], J.DYS],
  [J.DYS, [100.7, 23.9], J.YNS],
  [J.YNS, [98.8, 23.9], [97.8, 24.1], [97.6, 24.7], [98.3, 25.5], [98.7, 26.3], J.YNN],
  [J.YNN, [100.5, 26.7], J.YNE],
  [J.YNE, [101.0, 27.3], J.WYO],
  [J.WYO, [100.6, 29.5], [100.4, 30.5], [100.6, 31.5], [101.0, 32.3], J.AWS],
  [J.AWS, [100.0, 33.2], [98.6, 33.9], [98.0, 34.8], J.QKS],
  [J.QKS, [96.0, 35.7], [93.5, 35.6], [91.0, 36.0], [90.3, 37.5], [90.8, 38.6], [92.3, 39.0], J.DH_SW],
  [J.DH_SW, [92.6, 40.0], J.DH_NW],

  // ---- the Bohai, shared out among the cells round it
  [J.LDS, J.BH0],
  [J.QJC, [119.3, 37.4], J.BH0],
  [J.QQC, [118.8, 37.4], J.BH0],
  [J.ARS, J.BH0],
  [J.YHS, J.BH0],
  [J.YYS, J.BH0],
  [J.YLXC, [119.75, 39.7], J.YYL],
  [J.YYL, J.BH0],
  [J.LXLD, [121.6, 40.3], J.BH0],

  // ---- Hexi and Qinghai
  [J.HX_N1, [96.95, 40.1], J.HX_S1],
  [J.HX_N2, [99.35, 39.4], J.HX_S2],
  [J.HX_N3, [101.85, 38.5], J.HX_S3],
  [J.DH_SW, [94.5, 39.35], [96.0, 39.5], J.HX_S1], // the Qilian crest
  [J.HX_S1, [98.0, 39.3], [98.8, 39.0], J.HX_S2],
  [J.HX_S2, [100.2, 38.4], J.KXN],
  [J.KXN, [101.4, 37.95], J.HX_S3],
  [J.HX_S3, [102.5, 37.4], J.WSL],
  [J.KXN, [101.15, 37.35], [100.95, 36.45], J.KXS], // Riyue shan, the edge of the Kokonor basin
  [J.HX_S1, [97.3, 38.5], [97.8, 37.3], [98.0, 36.4], J.QKS],
  [J.QKS, [99.0, 35.6], [100.0, 35.75], J.KXS],
  [J.KXS, [101.8, 35.8], [102.35, 35.75], J.XJA],
  [J.WSL, [102.85, 36.6], [102.8, 36.2], J.XJA],
  [J.XJA, [103.2, 35.45], J.LT],
  [J.WSL, [103.5, 37.2], [104.1, 37.35], J.TENG],
  [J.TENG, [104.75, 37.0], [104.85, 36.4], J.QW1],
  [J.LT, [104.15, 35.55], J.QW1], // King Zhaoxiang's wall, c. 271 BCE
  [J.QW1, [105.1, 35.85], J.LB1],
  [J.LB1, [106.3, 36.0], [106.9, 36.3], [107.3, 36.6], [107.8, 36.85], J.WUQI],
  [J.WUQI, [108.8, 37.55], [109.3, 37.95], [109.75, 38.3], [110.5, 38.85], J.YR_N],
  [J.LT, [104.0, 34.85], J.LXW],
  [J.LB1, [106.0, 35.4], J.LBG], // the Long and Liupan mountains
  [J.LBG, [106.6, 34.5], J.LGW],
  [J.LXW, [104.6, 34.25], [105.2, 34.12], [105.9, 34.15], J.LGW],
  [J.WAW, [104.0, 33.9], J.LXW],
  [J.SWA, [103.95, 32.9], J.WAW],
  [J.SWA, [104.7, 32.25], [105.5, 32.25], J.WSHB],
  [J.LGW, [106.4, 33.7], [106.25, 33.1], J.WSHB],
  [J.WAW, [103.2, 33.2], [102.4, 32.95], J.AWS],

  // ---- the Wei valley, the Loess plateau and the Ordos
  [J.WUQI, [108.6, 36.2], [108.9, 35.65], J.BSG],
  [J.LBG, [107.2, 35.05], J.QWN],
  [J.QWN, J.GB2],
  [J.GB2, J.BSG],
  [J.GB2, [108.45, 34.6], J.QL1],
  [J.LGW, [107.3, 33.9], J.QWS], // the Qinling crest
  [J.QWS, [108.0, 33.85], J.QL1],
  [J.QWN, [107.5, 34.7], [107.45, 34.3], J.QWS], // west of Mount Qi: the Qian-Wei confluence and Chencang
  [J.QL1, [109.2, 33.6], [110.0, 33.35], J.GHN],
  [J.BSG, J.GSH],
  [J.GSH, [109.75, 35.0], [109.95, 34.7], J.TONGG], // the Luo
  [J.GSH, [110.0, 35.6], J.HXN],
  [J.YR_N, [111.0, 38.5], [110.9, 37.6], [110.75, 37.0], J.XHPY_W], // the Yellow River, Shanxi side
  [J.XHPY_W, [110.45, 36.0], J.HXN],
  [J.HXN, J.PYHD_W],
  [J.PYHD_W, [110.4, 35.0], J.TONGG],
  [J.TONGG, [110.45, 34.35], J.GHN2],
  [J.GHN2, [110.95, 33.6], J.GHN],
  [J.TOGT, [111.5, 39.75], [111.2, 39.45], J.YR_N],
  [J.YZRIV, [110.95, 40.3], J.TOGT],
  [J.DENGK, [107.5, 40.8], [108.5, 40.75], [109.5, 40.6], J.YZRIV],
  [J.YZRIV, J.YZLZ2],
  [J.YZLZ1, [109.5, 40.85], J.YZLZ2], // the Yinshan
  [J.YZLZ2, [111.3, 40.9], [112.2, 40.95], J.YZEE],
  [J.TOGT, [111.9, 40.05], [112.4, 40.35], J.YZEE],
  [J.YZEE, [113.4, 40.6], J.YMSGN],
  [J.YMSGN, [115.0, 41.15], J.LZSE],
  [J.LZSE, J.LZNE],
  [J.LZSE, [116.2, 40.8], J.SYY],

  // ---- Shanxi
  [J.YR_N, [111.4, 39.05], J.TYXH_N],
  [J.TYXH_N, [111.55, 38.3], [111.45, 37.6], [111.45, 37.0], J.TXP], // the Lüliang
  [J.XHPY_W, [111.0, 36.55], J.TXP],
  [J.TXP, [111.8, 36.6], J.TSP], // Huo shan
  [J.TYXH_N, [112.6, 39.1], [113.3, 39.15], J.TYZ], // Yanmen
  [J.TSP, [112.4, 36.8], [112.9, 36.95], J.TSH],
  [J.TSH, [113.65, 37.15], J.TZH],
  [J.TZH, [113.85, 37.85], [113.8, 38.4], J.TYZ], // the Taihang crest
  [J.PHS, [112.25, 36.0], J.TSP],
  [J.PYHD_W, [111.0, 35.5], [111.5, 35.45], J.PHS], // the Emei tableland
  [J.PHS, J.HSH],
  [J.HSH, J.HDRV],
  [J.TONGG, [110.8, 34.62], [111.2, 34.8], [111.65, 35.0], J.HDRV], // the Yellow River below Tongguan
  [J.TSH, [113.75, 36.6], J.HNES],
  [J.HNES, [113.8, 35.9], J.SNW],
  [J.HSH, [112.6, 35.3], [113.0, 35.35], J.SNW], // the southern foot of the Taihang

  // ---- Hebei and the north-east
  [J.TYZ, [113.9, 39.6], J.YWE_N],
  [J.YWE_N, [114.1, 40.6], J.YMSGN],
  [J.YWE_N, [114.6, 40.3], J.YES],
  [J.TYZ, [114.3, 39.15], J.ZYY],
  [J.YES, [115.2, 39.6], J.ZYY],
  [J.YES, [115.8, 40.3], J.SYY],
  [J.ZYY, [115.4, 39.15], J.ZSHJ_N], // the Yi river, Yan's old southern line
  [J.TZH, [114.5, 37.55], [115.2, 37.55], J.ZSHJ_S],
  [J.ZSHJ_S, [115.75, 38.2], J.ZSHJ_N],
  [J.ZSHJ_N, [116.4, 38.85], [117.0, 38.75], J.YHS],
  [J.SYY, [116.9, 40.15], J.YYF],
  [J.YYF, [117.7, 39.4], J.YYS],
  [J.YYF, [117.6, 40.05], [118.2, 40.2], [118.9, 40.1], [119.0, 39.85], [119.3, 39.5], J.YYL], // the foot of the Yan mountains, then the lower Luan
  [J.YLXC, [119.6, 40.6], [119.3, 41.2], J.YLN],
  [J.LXLD, [122.3, 41.3], [122.75, 41.85], [123.25, 42.2], J.LLN], // the Liao

  // ---- the plain, along the Yellow River's course of 602 BCE to 11 CE
  [J.HDRV, [112.5, 34.85], [112.9, 34.9], J.LYZ],
  [J.LYZ, [113.45, 34.95], J.ZLH],
  [J.SNW, [113.7, 35.2], J.ZLH],
  [J.ZLH, [114.15, 35.2], J.LDH],
  [J.LDH, [115.0, 35.95], J.HNEN],
  [J.HNEN, [115.65, 36.75], J.ARJ],
  [J.ARJ, [116.3, 37.6], [116.65, 38.0], [116.95, 38.3], J.ARS],
  [J.HNES, [114.3, 36.3], [114.8, 36.4], J.HNEN], // the Zhang
  [J.ZSHJ_S, J.ARJ],

  // ---- Henan
  [J.HDRV, [112.2, 34.7], [112.25, 34.4], [112.0, 34.0], J.LHN],
  [J.GHN2, [111.3, 33.85], J.LHN], // the Funiu
  [J.LHN, [112.4, 33.75], J.LZN],
  [J.LYZ, [113.05, 34.55], [112.95, 34.2], J.LZN],
  [J.LZN, [113.2, 33.45], J.ZNC],
  [J.ZLH, [113.95, 34.65], J.LZC],
  [J.LZC, [113.95, 33.9], [113.75, 33.5], J.ZNC],
  [J.LZC, [114.6, 34.25], J.LSC],
  [J.LSC, [115.0, 34.7], J.LSDJ],
  [J.LDH, J.LSDJ],
  [J.LSC, J.SCH],
  [J.ZNC, [113.6, 32.7], J.NXC],
  [J.NXC, [114.0, 32.3], [114.75, 32.35], [115.4, 32.43], J.CCH], // the upper Huai
  [J.SCH, [115.6, 33.5], [115.85, 33.0], J.CCH],

  // ---- Shandong
  [J.HNEN, [115.7, 36.25], J.DQL],
  [J.LSDJ, [115.4, 35.3], [115.75, 35.4], J.DSL],
  [J.DSL, J.DQL],
  [J.DQL, [116.55, 36.55], [117.2, 36.9], [117.9, 37.0], J.QQC],
  [J.DQL, [116.8, 36.25], [117.4, 36.15], J.QLL], // the wall of Qi along Taishan
  [J.QLL, [118.6, 36.15], [119.2, 36.15], J.QJL],
  [J.QJC, [119.4, 36.6], J.QJL],
  [J.QJL, [120.0, 35.98], J.JLC],
  [J.QLL, [117.8, 35.6], J.LDL],
  [J.DSL, J.SNG_N],
  [J.SNG_N, [116.9, 34.95], J.LSD],
  [J.LSD, [117.7, 35.0], J.LDL],
  [J.LDL, [118.4, 34.85], [119.2, 35.08], J.LDC],

  // ---- the Huai
  [J.LSD, [117.55, 34.3], J.SDH],
  [J.SCH, J.SNG_S],
  [J.SNG_S, [117.0, 33.95], J.SDH],
  [J.SNG_N, [116.5, 34.75], [116.45, 34.35], J.SNG_S], // between the Song heartland round Shangqiu and Pengcheng
  [J.SDH, [118.2, 33.5], J.DHH],
  [J.CCH, J.ZLW], // the middle Huai
  [J.ZLW, [116.8, 32.65], J.ZLE],
  [J.ZLE, [117.4, 32.95], [117.9, 33.15], J.DHH],
  [J.ZLW, [116.4, 32.3], J.ZLS], // Zhoulai, the crossing of the Huai at Shou county
  [J.ZLE, [117.3, 32.55], J.ZLS],
  [J.ZLS, [117.1, 31.9], [117.0, 31.4], J.CHS], // west of Chao and its lake
  [J.DHH, [119.0, 33.55], [119.4, 33.85], [119.9, 34.1], J.HMS], // the lower Huai, before 1194
  [J.DHH, [118.3, 32.6], J.HGW],

  // ---- the Yangzi, from Jiujiang to the sea
  [J.JHY, [116.4, 29.95], J.YDY],
  [J.YDY, [117.05, 30.5], J.CHS],
  [J.CHS, [117.85, 30.95], [118.35, 31.35], [118.5, 31.7], J.HGW],
  [J.HGW, [118.9, 32.2], [119.45, 32.25], [120.0, 32.0], [120.3, 31.95], [120.9, 31.95], [121.4, 31.75], J.GWM],
  [J.HGW, [118.75, 31.6], [119.2, 31.2], J.WDY],
  [J.WDY, [119.9, 30.65], [120.4, 30.6], [120.85, 30.65], J.WYS],
  [J.WYS, [121.8, 30.6], J.OWY],
  [J.WDY, [119.2, 30.1], [118.9, 29.55], J.YDQ],
  [J.YDY, [117.3, 29.7], [117.9, 29.3], J.YDQ],
  [J.YDQ, [118.15, 28.85], J.YYM],
  [J.YYM, [119.0, 28.6], [119.6, 28.75], [120.3, 28.95], [121.0, 29.1], J.YDC],
  [J.YYM, [118.9, 27.9], [119.6, 27.5], J.DMC],
  [J.YYM, [117.8, 27.85], J.MJ1], // the Wuyi
  [J.MJ1, [116.6, 26.4], [116.4, 25.6], J.MYN],
  [J.MYN, [116.8, 24.4], [117.05, 23.85], J.MNC],

  // ---- the middle Yangzi and the Han
  [J.HZXY, [111.9, 32.3], [112.5, 32.35], [113.1, 32.4], J.NXC],
  [J.GHN, [111.2, 32.7], J.HZXY],
  [J.HZXY, [111.0, 31.8], J.HZJ],
  [J.HZJ, [111.8, 31.35], [112.6, 31.35], J.XJJ],
  [J.XJJ, [113.6, 31.6], J.XJX],
  [J.XJX, [113.75, 32.05], J.NXC],
  [J.XJX, [114.6, 31.65], [115.3, 31.45], J.JXH], // the Dabie
  [J.CCH, [115.95, 31.9], J.JXH],
  [J.JXH, [116.0, 30.8], [116.0, 30.3], J.JHY],
  [J.XJJ, [113.35, 30.9], [113.4, 30.3], J.JXC],
  [J.JXC, [112.6, 29.6], J.JCW],
  [J.JCW, [111.3, 29.9], J.JBW],
  [J.JBW, [111.15, 30.75], J.HZJ],
  [J.JXC, [113.9, 29.4], J.JCY],
  [J.JCY, [115.0, 29.3], J.JHY],
  [J.JCY, [114.0, 28.5], [114.15, 27.9], J.YCS], // the Luoxiao
  [J.MJ1, [116.3, 27.35], [115.3, 27.3], J.YCS],
  [J.YCS, [113.2, 27.05], [112.3, 27.1], J.CWS],
  [J.CWS, [111.6, 27.9], [111.95, 28.7], [111.95, 29.3], J.JCW],
  [J.CWS, [110.8, 26.6], J.CSWG],
  [J.YCS, [114.0, 26.6], [113.95, 25.9], J.CSYN],
  [J.CSWG, [111.15, 25.85], [111.5, 25.25], J.CGN], // the Nanling
  [J.CGN, [112.9, 25.0], [113.6, 25.25], J.CSYN],
  [J.CSYN, [114.8, 24.95], [115.5, 24.65], J.MYN],

  // ---- Hanzhong, Sichuan and the gorges
  [J.WSHB, [106.8, 32.45], [107.6, 32.35], J.HZB], // the Micang and Daba
  [J.QL1, [108.2, 33.2], [108.3, 32.6], J.HZB],
  [J.HZB, [109.0, 31.95], J.BHW],
  [J.BHW, [109.9, 31.6], J.BHE],
  [J.BHE, [110.6, 31.45], J.HZJ],
  [J.BHW, [109.1, 31.2], [108.95, 30.6], [108.85, 30.0], J.WBW],
  [J.BHE, [110.1, 31.0], [110.05, 30.5], J.BDW],
  [J.WBW, [109.5, 29.45], J.BDW],
  [J.BDW, [110.5, 30.0], J.JBW],
  [J.WBW, [108.75, 28.8], J.WBY],
  [J.WBY, [107.8, 28.55], [107.0, 28.75], [106.4, 28.65], J.SBY],
  [J.WSHB, [105.8, 32.0], [105.6, 31.3], [105.45, 30.6], [105.35, 29.9], [105.45, 29.2], J.SBY],
  [J.SBY, [105.3, 28.35], J.SZY],
  [J.SZY, [104.1, 28.55], J.SZX],
  [J.SZX, [103.3, 28.9], [103.0, 29.35], J.SXW],
  [J.SXW, [102.95, 30.2], [103.25, 30.8], [103.45, 31.3], [103.95, 31.75], J.SWA], // the edge of the plateau
  [J.SXW, [102.0, 29.0], J.WYO],

  // ---- the south-west
  [J.WBY, [108.4, 27.5], [108.6, 26.8], J.WYG],
  [J.WYG, [109.6, 26.0], J.CSWG],
  [J.WYG, [108.3, 25.5], J.YGX],
  [J.YGX, [107.0, 25.0], [106.2, 24.9], [105.5, 24.9], J.YDX],
  [J.SZY, [104.9, 27.6], [104.6, 27.0], J.ZDY],
  [J.ZDY, [103.6, 26.4], J.DZX],
  [J.SZX, [103.35, 27.6], [103.1, 26.9], J.DZX],
  [J.DZX, [102.5, 26.15], J.DYW],
  [J.YNE, J.DYW],
  [J.DYW, [101.6, 25.3], [101.5, 24.6], J.DYS],
  [J.YNN, [99.5, 25.6], [99.75, 24.8], J.YNS], // the Mekong
  [J.YDX, [104.5, 25.3], [104.35, 25.9], J.ZDY],
  [J.YDX, [104.7, 24.0], J.DXS],
  [J.JZNW, [104.5, 23.0], J.DXS],

  // ---- Lingnan and the Red River
  [J.YGX, [108.4, 24.8], [108.9, 24.0], [109.2, 23.2], J.XGH],
  [J.DXS, [105.5, 23.25], [106.2, 22.9], [106.7, 22.35], [106.75, 21.95], [107.4, 21.65], J.JHP],
  [J.JHP, J.JHO],
  [J.JHP, [108.3, 22.1], [109.0, 22.3], J.XGH],
  [J.XGH, [110.4, 22.35], J.GHPN],
  [J.CGN, [112.1, 24.2], [111.8, 23.5], [111.5, 23.0], J.GHPN],
  [J.GHPN, [111.9, 22.15], J.HNC],
  [J.HHW, [110.15, 20.12], J.HHE], // the Qiongzhou strait
  [J.JZJ, [105.6, 20.15], [106.0, 20.0], J.JZO],
  [J.JRN, [106.1, 17.95], J.JRO], // Hoanh Son
  [J.RXW, [108.0, 16.15], J.RXO], // the Hai Van pass

  // ---- Manchuria and Korea
  [J.LLN, J.LDB],
  [J.LDB, [125.2, 41.85], [125.0, 41.3], [124.7, 40.75], J.LDY],
  [J.LDY, [124.3, 39.85], J.LYO],
  [J.LDB, [125.5, 42.6], [126.5, 42.5], J.GBO],
  [J.LDY, [125.0, 40.45], [125.8, 40.5], J.GOY],
  [J.GBO, [127.4, 41.5], [127.0, 40.9], J.GOY],
  [J.GOY, [126.85, 39.95], J.YNO],
  [J.YNO, J.NOY],
  [J.YNO, [126.1, 39.65], [125.65, 39.6], J.YNC], // the Chongchon
  [J.NOY, [126.95, 38.95], J.NHY],
  [J.NHY, [126.3, 38.6], [125.75, 38.65], [125.25, 38.62], J.NHC],
  [J.NHY, J.HYH],
  [J.HYH, [126.8, 38.0], [126.5, 37.8], J.HHC],
  [J.HYH, [127.9, 38.1], [128.4, 37.6], J.HYJ],
  [J.HYJ, J.HCJ],
  [J.HCJ, [127.8, 37.05], [127.3, 37.0], J.HCC],
  [J.HCJ, [128.0, 36.5], [127.85, 36.1], J.CJG], // the Sobaek
  [J.CJG, [127.3, 36.05], [126.9, 36.0], J.CJC], // the Geum
  [J.CJG, [127.6, 35.5], [127.75, 35.05], J.JGC], // Jirisan and the Seomjin
  [J.CJG, [128.2, 35.85], [128.45, 35.75], [128.45, 35.5], [128.65, 35.35], [128.95, 35.2], J.GJC], // the Nakdong
  [J.HYJ, [128.9, 37.0], J.JYC],
  [J.NOY, [127.3, 39.4], J.YOC],
  [J.GBO, [129.0, 42.45], [129.8, 42.85], [130.35, 42.6], J.OYC], // the Tumen
  [J.GBO, [128.3, 43.0], [128.0, 44.0], [127.8, 45.0], J.BYN],
];

const MAIN_SEEDS: Record<string, Pt> = {
  DH: [94.7, 40.1],
  JQ: [98.2, 39.9],
  ZY: [100.4, 39.0],
  WW: [102.8, 38.3],
  XP: [101.7, 36.6],
  JC: [103.7, 36.2],
  KK: [99.5, 37.0],
  QD: [94.5, 37.5],
  AMDO: [101.5, 34.5],
  LX: [105.4, 34.8],
  WD: [105.0, 33.4],
  BD: [107.3, 35.8],
  SJ: [109.5, 37.0],
  HX: [110.2, 35.2],
  GZW: [107.9, 34.4],
  QW: [107.0, 34.45],
  GZE: [109.0, 34.3],
  ORD: [108.5, 39.0],
  YZW: [108.0, 40.95],
  YZE: [111.6, 40.6],
  LZ: [111.5, 41.6],
  YMW: [112.8, 39.7],
  YME: [114.6, 39.85],
  SG: [115.3, 40.7],
  TY: [112.5, 37.9],
  XH: [111.0, 37.6],
  PY: [111.6, 36.0],
  HD: [111.0, 35.1],
  SD: [113.0, 36.2],
  HNW: [112.8, 35.15],
  HNE: [114.3, 35.8],
  HDN: [114.8, 36.9],
  ZS: [114.8, 38.4],
  HJ: [116.4, 38.2],
  YAN: [116.5, 39.5],
  YY: [118.0, 40.6],
  YYC: [118.3, 39.7],
  LXI: [120.8, 41.6],
  XLM: [119.5, 43.5],
  LD: [123.0, 41.2],
  HNG: [111.3, 34.4],
  LYG: [112.6, 34.6],
  ZHENG: [113.5, 34.3],
  LIANG: [114.5, 34.7],
  DJ: [115.4, 35.75],
  QINW: [116.9, 37.3],
  QI: [118.0, 36.6],
  JD: [120.6, 37.0],
  LANGYA: [118.8, 35.5],
  LU: [116.9, 35.5],
  SONG: [116.0, 34.5],
  PENG: [117.0, 34.45],
  DONGHAI: [118.6, 34.3],
  HUAIBEI: [116.6, 33.5],
  CHENCAI: [114.7, 33.3],
  NY: [112.3, 32.9],
  XY: [112.6, 31.9],
  JL: [112.2, 30.6],
  JX: [114.6, 30.6],
  XINY: [114.9, 32.0],
  HUAINAN: [116.5, 31.5],
  ZHOULAI: [116.8, 32.45],
  CHAO: [117.7, 31.7],
  GUANGLING: [119.8, 32.9],
  WU: [120.3, 31.4],
  YUE: [120.3, 29.7],
  DANYANG: [118.3, 30.3],
  DONGOU: [120.3, 28.3],
  MIN: [118.2, 26.0],
  YZHN: [116.0, 28.5],
  YZHS: [115.0, 26.0],
  CSN: [112.8, 28.3],
  CSS: [112.6, 26.2],
  WL: [110.0, 28.2],
  HZW: [107.2, 33.0],
  HZE: [109.8, 32.6],
  SHU: [104.2, 30.4],
  BA: [107.0, 30.2],
  BADW: [109.5, 30.6],
  BADE: [110.6, 30.7],
  YL: [106.6, 26.8],
  ZT: [103.9, 27.5],
  DIAN: [102.8, 25.0],
  YX: [102.2, 27.7],
  YNWE: [100.6, 25.6],
  YNWW: [98.8, 25.0],
  WSC: [102.0, 31.0],
  NH: [113.8, 23.6],
  GL: [110.4, 24.3],
  XJ: [107.0, 23.5],
  HP: [109.8, 21.6],
  HAINAN: [109.8, 19.2],
  JZ: [105.8, 21.2],
  JZN: [105.5, 19.3],
  RN: [107.0, 16.9],
  XL: [108.4, 15.2],
  SAH: [108.9, 12.5],
  BUYEO: [125.8, 44.3],
  YILOU: [131.5, 45.0],
  GGR: [126.2, 41.6],
  YALUS: [125.4, 40.0],
  NWK: [126.0, 39.1],
  HWH: [125.8, 38.2],
  OKJ: [128.5, 40.6],
  YE: [128.4, 38.0],
  HANR: [127.3, 37.5],
  CHUNG: [127.0, 36.5],
  JEOLLA: [126.9, 35.1],
  GAYA: [128.2, 35.2],
  JINHAN: [128.8, 36.2],
};


// ---------------------------------------------------------------- Japan, the Mekong, the Irrawaddy and western Tibet

const JJ = {
  KYW: [129.5, 32.45],
  KYE: [131.95, 32.4],
  BUNGO: [132.25, 32.6],
  INL1: [131.8, 33.75], // Suo-nada
  INL2: [134.55, 34.45], // off Naruto
  HN: [130.6, 34.75],
  KII: [135.05, 33.15],
  SANIN: [134.55, 35.95],
  WAK: [135.95, 35.95], // off Wakasa
  ISE: [137.05, 34.2],
  SAG: [139.25, 34.8], // Sagami bay
  TKT: [139.45, 37.05],
  ECH: [139.25, 38.55],
  HIT: [141.15, 36.9],
  OGA: [139.55, 39.3],
  MIY: [142.2, 39.05],
} satisfies Record<string, Pt>;

const JAPAN_LINES: Pt[][] = [
  // the outer edge, west then north then down the Pacific side; Tsushima and Iki are in, Korea is out
  [JJ.KYW, [128.3, 32.6], [128.6, 33.4], [128.95, 34.3], [129.15, 34.75], [129.6, 35.15], JJ.HN],
  [JJ.HN, [131.8, 35.55], [133.0, 36.5], JJ.SANIN],
  [JJ.SANIN, JJ.WAK],
  [JJ.WAK, [136.6, 37.6], [137.6, 37.65], [138.3, 38.5], JJ.ECH],
  [JJ.ECH, JJ.OGA],
  [JJ.OGA, [139.6, 40.0], [139.7, 41.0], [139.2, 42.3], [139.9, 43.3], [141.0, 44.3], [141.0, 45.5], [142.0, 45.75], [143.5, 44.6], [145.4, 44.4], [145.9, 43.4], [145.0, 42.7], [143.4, 41.75], [141.9, 41.4], [142.4, 39.6], JJ.MIY],
  [JJ.MIY, [141.9, 38.3], JJ.HIT],
  [JJ.HIT, [141.0, 35.7], [140.0, 34.8], JJ.SAG],
  [JJ.SAG, [138.8, 34.5], [137.5, 34.4], JJ.ISE],
  [JJ.ISE, [135.8, 33.3], JJ.KII],
  [JJ.KII, [134.3, 33.1], [133.0, 32.6], JJ.BUNGO],
  [JJ.BUNGO, JJ.KYE],
  [JJ.KYE, [131.6, 31.4], [131.2, 30.4], [130.2, 30.0], [129.4, 31.3], JJ.KYW],
  // inside
  [JJ.KYW, [130.3, 32.45], [131.0, 32.4], JJ.KYE],
  [JJ.HN, [130.8, 34.1], [130.93, 33.95], [131.3, 33.85], JJ.INL1], // the Kanmon strait
  [JJ.INL1, [132.05, 33.25], JJ.BUNGO],
  [JJ.INL1, [132.4, 33.95], [133.2, 34.2], [133.9, 34.45], JJ.INL2], // the Inland Sea
  [JJ.INL2, [134.75, 34.05], [134.95, 33.55], JJ.KII],
  [JJ.INL2, [134.4, 34.8], [134.35, 35.25], [134.5, 35.6], JJ.SANIN],
  [JJ.WAK, [136.25, 35.45], [136.45, 35.0], [136.85, 34.6], JJ.ISE],
  [JJ.SAG, [139.05, 35.25], [138.75, 35.75], [138.65, 36.35], [138.95, 36.85], JJ.TKT],
  [JJ.TKT, [139.5, 37.6], JJ.ECH],
  [JJ.TKT, [140.1, 37.0], JJ.HIT],
  [JJ.OGA, [140.3, 39.15], [141.2, 39.05], JJ.MIY],
];

const JAPAN_SEEDS: Record<string, Pt> = {
  KYN: [130.6, 33.3], // northern Kyushu
  KYS: [130.6, 31.7], // southern Kyushu
  SHI: [133.5, 33.7], // Shikoku
  CHU: [132.8, 34.8], // western Honshu
  KIN: [135.7, 34.7], // the Kinai
  TOK: [137.6, 36.0], // Tokai, Hokuriku and the mountains
  KAN: [139.7, 36.0], // the Kanto
  TOH: [140.5, 38.0], // southern Tohoku
  TON: [141.0, 41.5], // northern Tohoku and Hokkaido
};

const SJ_ = {
  FW: [103.25, 10.9],
  FE: [106.95, 11.7],
  MW: [102.95, 14.3],
  ME: [107.35, 13.6],
} satisfies Record<string, Pt>;

const MEKONG_LINES: Pt[][] = [
  [SJ_.FW, [102.8, 11.6], [102.9, 12.6], [102.6, 13.6], SJ_.MW],
  [SJ_.MW, [104.0, 15.4], [105.3, 15.9], [106.5, 15.6], [107.3, 14.6], SJ_.ME],
  [SJ_.ME, [107.2, 12.3], SJ_.FE],
  [SJ_.FE, [107.2, 10.8], [106.9, 10.2], [106.6, 9.4], [105.6, 8.4], [104.6, 8.6], [104.3, 9.6], [103.6, 10.3], SJ_.FW],
  [SJ_.FW, [104.0, 11.5], [105.0, 11.85], [106.0, 11.9], SJ_.FE],
  [SJ_.MW, [104.0, 14.15], [105.0, 13.9], [106.2, 13.85], SJ_.ME], // the Dangrek country
];

const MEKONG_SEEDS: Record<string, Pt> = {
  FCORE: [105.3, 10.5], // the delta and the south of Cambodia
  FMID: [104.5, 12.8], // the Tonle Sap and the middle Mekong
  CHN: [105.8, 14.7], // Champasak and the north of Cambodia
};

// the Pyu cities of the Irrawaddy dry zone
const PYU_LINE: Pt[] = [[94.6, 18.4], [95.9, 18.3], [96.4, 19.6], [96.5, 21.0], [96.3, 22.6], [95.9, 23.3], [95.2, 23.0], [94.8, 21.8], [94.5, 20.2], [94.6, 18.4]];
// western Tibet round Mount Kailash
const ZZ_LINE: Pt[] = [[78.7, 33.5], [80.5, 34.1], [83.5, 33.2], [85.6, 31.6], [84.6, 30.0], [82.0, 29.95], [80.4, 30.3], [79.0, 31.1], [78.5, 32.4], [78.7, 33.5]];

// held loosely, drawn as outer rings rather than cells
// the Tarim basin and Turfan, the Han protectorate of the Western Regions
const WESTERN_REGIONS: Pt[] = [[75.3, 39.4], [76.2, 40.1], [78.5, 41.0], [80.5, 41.7], [83.0, 42.0], [86.0, 42.4], [88.3, 43.3], [90.0, 43.1], [91.2, 41.2], [90.8, 40.0], [89.0, 39.0], [86.0, 37.9], [83.0, 36.8], [80.0, 36.7], [77.6, 37.2], [76.1, 38.0]];
// these three are the same lines central-asia draws its oases with, so the edges meet exactly.
// the eastern half of the Turfan oasis round Gaochang; Jushi, at Jiaohe, kept the western half
const TURFAN_E: Pt[] = [[89.3, 43.2], [90.0, 43.2], [90.4, 42.6], [89.5, 42.3], [89.3, 42.37]];
// Shanshan, the old Loulan, on the lower Tarim and Lop Nur, and Charchan up the road to Khotan
const SHANSHAN: Pt[] = [[87.9, 39.2], [89.0, 39.6], [89.6, 40.8], [90.8, 40.8], [90.8, 39.8], [89.3, 39.0], [88.0, 38.8]];
const CHARCHAN: Pt[] = [[85.2, 38.3], [85.9, 38.3], [85.9, 37.9], [85.2, 37.8]];
// the isthmus and the north of the Malay peninsula, where Funan's vassals traded
const ISTHMUS: Pt[] = [[98.3, 12.6], [99.6, 12.6], [100.2, 10.0], [100.6, 8.0], [101.2, 6.6], [100.3, 6.2], [99.6, 7.3], [98.4, 8.0], [98.3, 10.0]];

// Taiwan and Penghu, Kinmen and the Ryukyus left out
const TW_LINE: Pt[] = [[120.7, 25.2], [121.5, 25.45], [122.1, 25.2], [122.1, 24.0], [121.6, 22.6], [121.0, 21.75], [120.6, 21.85], [120.0, 22.5], [119.3, 23.3], [119.35, 23.9], [120.2, 24.6], [120.7, 25.2]];

// island Southeast Asia from the Philippines to Timor, cut along the straits. it keeps clear of the Malay peninsula,
// of Melanesia beyond Misool and Maluku (americas-oceania) and of Australia
const IJ = {
  O1: [94.8, 6.2], // off Aceh
  OB: [107.2, 5.0], // off the Natunas
  P1: [116.3, 7.55], // off Balabac
  OPS: [126.0, 5.0], // off Mindanao
  OMK: [127.5, 4.5], // between Talaud and Morotai
  ONM: [127.9, -9.3], // south of Timor's eastern tip
  ONJ: [115.77, -9.4], // the Lombok strait
  WJS: [107.9, -8.2], // south of the Citarum country
  OSJ: [104.7, -6.6], // the Sunda strait
  JSJ: [106.5, -4.8],
  JEN: [107.9, -4.7],
  JLN: [115.77, -5.0],
  JBSN: [117.5, -5.2],
  BSP: [121.0, 3.5], // the Celebes sea
  NTMK: [125.0, -7.0],
} satisfies Record<string, Pt>;

const ISLAND_LINES: Pt[][] = [
  // the outer edge, east down the strait of Malacca, round the Philippines and Maluku, then west along the Indian Ocean
  [IJ.O1, [97.6, 5.6], [99.4, 4.2], [100.7, 2.9], [102.1, 1.85], [103.3, 1.15], [104.9, 1.15], [105.6, 2.4], IJ.OB],
  [IJ.OB, [109.5, 5.2], [112.5, 6.2], [115.3, 7.3], IJ.P1],
  [IJ.P1, [116.4, 8.6], [118.7, 11.0], [119.3, 12.3], [119.6, 14.0], [119.5, 16.2], [120.0, 18.6], [120.9, 19.3], [121.4, 21.3], [122.3, 21.3], [122.6, 18.4], [122.6, 16.0], [124.5, 14.2], [126.0, 12.0], [126.8, 7.5], IJ.OPS],
  [IJ.OPS, IJ.OMK],
  [IJ.OMK, [129.0, 2.8], [129.9, 0.6], [130.05, -1.45], [131.1, -1.75], [131.15, -2.6], [131.5, -3.6], [131.6, -4.6], [132.0, -6.6], [131.9, -8.5], IJ.ONM],
  [IJ.ONM, [125.5, -10.0], [123.5, -11.2], [120.5, -10.8], [118.0, -9.7], IJ.ONJ],
  [IJ.ONJ, [111.0, -8.9], IJ.WJS],
  [IJ.WJS, [106.5, -7.7], [105.6, -7.3], IJ.OSJ],
  [IJ.OSJ, [102.0, -5.9], [99.6, -3.6], [98.2, -1.2], [96.6, 1.0], [95.4, 2.4], [94.8, 4.0], IJ.O1],
  // inside
  [IJ.OB, [106.9, 3.0], [107.6, 0.5], [108.8, -2.0], [108.6, -3.8], IJ.JSJ], // Sumatra and Borneo, Belitung to Sumatra
  [IJ.OSJ, [105.5, -6.2], [105.9, -5.85], [106.2, -5.5], IJ.JSJ], // the Sunda strait
  [IJ.JSJ, IJ.JEN], // the Java sea
  [IJ.JEN, [109.0, -4.6], [113.0, -4.8], IJ.JLN],
  [IJ.JEN, [107.9, -6.0], IJ.WJS], // east of the Citarum
  [IJ.JLN, IJ.JBSN],
  [IJ.JLN, IJ.ONJ], // the Lombok strait
  [IJ.JBSN, [117.9, -3.6], [118.6, -1.2], [119.6, 1.3], IJ.BSP], // the Makassar strait
  [IJ.P1, [117.7, 7.4], [118.6, 6.3], [119.6, 5.4], [119.25, 4.85], [119.2, 4.3], IJ.BSP], // the Balabac strait and the Sulu sea
  [IJ.BSP, [124.8, 4.8], IJ.OPS],
  [IJ.JBSN, [120.0, -7.4], [122.5, -7.7], IJ.NTMK], // the Flores sea
  [IJ.NTMK, [124.6, -4.5], [123.95, -2.5], [123.95, -1.3], [125.8, -0.8], [126.5, 1.0], [126.9, 3.0], IJ.OMK], // the Banda and Molucca seas
  [IJ.NTMK, [127.6, -7.0], [127.45, -8.3], IJ.ONM],
];

const ISLAND_SEEDS: Record<string, Pt> = {
  SUM: [102.0, -1.0], // Sumatra, Bangka and Belitung
  BOR: [114.0, 0.5], // Borneo
  PHI: [122.0, 12.0], // the Philippines and Sulu
  SUL: [121.0, -2.0], // Sulawesi, Sangihe and Talaud
  MAL: [128.0, -3.0], // Maluku, Halmahera to Tanimbar
  NTT: [120.0, -8.8], // Lombok to Timor
  WJ: [106.8, -6.6], // western Java, the Ciliwung and Citarum country
  JAV: [110.5, -7.3], // the rest of Java, Madura and Bali
};

const NETS = [
  network(MAIN_LINES, MAIN_SEEDS),
  network(JAPAN_LINES, JAPAN_SEEDS),
  network(MEKONG_LINES, MEKONG_SEEDS),
  network([PYU_LINE], { PYU: [95.5, 20.5] }),
  network([ZZ_LINE], { ZZ: [81.5, 31.8] }),
  network([TW_LINE], { TW: [121.0, 23.7] }),
  network(ISLAND_LINES, ISLAND_SEEDS),
];

/** every cell, and the outline of any set of them */
const NET = {
  cells: Object.assign({}, ...NETS.map((n) => n.cells)) as Record<string, Pt[]>,
  seeds: Object.assign({}, ...NETS.map((n) => n.seeds)) as Record<string, Pt>,
  nodes: NETS.flatMap((n) => n.nodes),
  merge(names: string[]): Pt[][] {
    const out: Pt[][] = [];
    for (const n of NETS) {
      const mine = names.filter((c) => c in n.cells);
      if (mine.length) out.push(...n.merge(mine));
    }
    if (names.some((c) => !(c in NET.cells))) throw new Error(`east-asia: unknown cell in ${names.join(' ')}`);
    return out;
  },
};

// ---------------------------------------------------------------- who held each cell

/**
 * pairs of (first year, holder). null means nobody in the data: unknown, contested, or
 * someone else's module. where a frontier swung back and forth within a year or two, the
 * list keeps the change that lasted and the phase note says what happened
 */
function h(...xs: (number | Holder)[]): [number, Holder][] {
  const out: [number, Holder][] = [];
  for (let i = 0; i < xs.length; i += 2) {
    const [y, who] = [xs[i], xs[i + 1]];
    if (typeof y !== 'number' || typeof who === 'number' || who === undefined) throw new Error(`east-asia: holder list out of step at ${y}`);
    if (out.length && y <= out[out.length - 1][0]) throw new Error(`east-asia: holder list goes backwards at ${y}`);
    out.push([y, who]);
  }
  return out;
}

// shared tails, each starting with a year, for cells whose later history ran the same way
const HAN = [-202, 'han', 9, 'xin', 24, 'eastern-han'];
const HAN205 = [-205, 'han', 9, 'xin', 24, 'eastern-han'];
const SOUTH = [280, 'western-jin', 317, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 502, 'liang', 557, 'chen', 589, 'sui'];
const EAST_AFTER_WEI = [535, 'eastern-wei', 550, 'northern-qi', 577, 'northern-zhou', 581, 'sui'];
const WEST_AFTER_WEI = [535, 'western-wei', 557, 'northern-zhou', 581, 'sui'];
const LATE_SOUTH = [420, 'liu-song', 479, 'southern-qi', 502, 'liang', 554, 'western-wei', 557, 'northern-zhou', 581, 'sui'];
// Guanzhong, the Wei valley, from the Jin collapse to Sui
const GUANZHONG = [266, 'western-jin', 317, 'han-zhao', 329, 'later-zhao', 350, 'former-qin', 386, 'later-qin', 417, 'eastern-jin', 419, 'xia', 431, 'northern-wei', ...WEST_AFTER_WEI];
// the Hebei plain
const HEBEI = [266, 'western-jin', 311, 'han-zhao', 319, 'later-zhao', 350, 'ran-wei', 352, 'former-yan', 370, 'former-qin', 384, 'later-yan', 398, 'northern-wei', ...EAST_AFTER_WEI];
// You province, round Ji: contested between Shi Le and the Jin loyalists until 319
const YOU = [266, 'western-jin', 317, null, 319, 'later-zhao', 350, 'former-yan', 370, 'former-qin', 384, 'later-yan', 398, 'northern-wei', ...EAST_AFTER_WEI];
// Henan south of the river: a war zone after Luoyang fell in 311
const HENAN = [266, 'western-jin', 311, null, 323, 'later-zhao', 350, 'eastern-jin', 358, 'former-yan', 370, 'former-qin', 384, 'eastern-jin'];
// Shandong
const QINGZHOU = [266, 'western-jin', 317, 'eastern-jin', 323, 'later-zhao', 350, 'eastern-jin', 358, 'former-yan', 370, 'former-qin', 384, 'eastern-jin', 399, 'southern-yan', 410, 'eastern-jin', 420, 'liu-song', 469, 'northern-wei', ...EAST_AFTER_WEI];
// the land between the Huai and Shandong, round Pengcheng and Xiapi
const HUAIBEI_LINE = [266, 'western-jin', 317, 'eastern-jin', 323, 'later-zhao', 350, 'eastern-jin', 379, 'former-qin', 384, 'eastern-jin', 420, 'liu-song', 467, 'northern-wei', ...EAST_AFTER_WEI];
// the Hexi corridor from the fall of Han
const HEXI = [190, 'late-han-warlords', 215, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'former-liang', 376, 'former-qin', 386, 'later-liang'];
// Nanzhong (Yunnan and Guizhou); after 316 the Cuan family ruled it, owning the southern courts only in name
const NANZHONG = [190, 'late-han-warlords', 214, 'shu-han', 263, 'cao-wei', 266, 'western-jin', 317, null];
// Zangke, Yuexi and Yizhou, which rose under Zhu Bao, Gao Ding and Yong Kai when Liu Bei died in 223 and were won back by
// Zhuge Liang in 225 (Sanguozhi 35 and 43). Lü Kai held Yongchang for Shu throughout
const NANZHONG_RISING = [190, 'late-han-warlords', 214, 'shu-han', 223, null, 225, 'shu-han', 263, 'cao-wei', 266, 'western-jin', 317, null];
// Sichuan and Ba, from the Han to Sui
const SHU_TAIL = [263, 'cao-wei', 266, 'western-jin', 314, 'cheng-han', 347, 'eastern-jin', 373, 'former-qin', 384, 'eastern-jin', 405, 'western-shu', 413, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 502, 'liang', 553, 'western-wei', 557, 'northern-zhou', 581, 'sui'];
// Lingnan
const LINGNAN = [-1000, 'baiyue', -214, 'qin', -206, null, -204, 'nanyue', -111, 'han', 9, 'xin', 24, 'eastern-han', 190, 'late-han-warlords', 210, 'eastern-wu', ...SOUTH];
// the Red River and the coast south of it
const JIAO = [-1000, null, -700, 'van-lang', -257, 'au-lac', -179, 'nanyue', -111, 'han', 9, 'xin', 24, 'eastern-han', 40, 'trung-sisters', 43, 'eastern-han', 190, 'late-han-warlords', 210, 'eastern-wu', 280, 'western-jin', 317, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 502, 'liang', 544, 'van-xuan'];

const HELD: Record<string, [number, Holder][]> = {
  // ---- the Hexi corridor and Qinghai
  // Duan Ye was proclaimed at Jiankang in 397. Meng Min of Dunhuang and Wang De of Jinchang (by modern Guazhou)
  // went over in 398, after Juqu Mengxun took Xijun for Duan Ye and captured its governor Lü Chun (Zizhi tongjian
  // 110; Jinshu 129). nothing dates Jiuquan itself: Duan Ye made Wang De its governor that year, so it was his by
  // 398, and 397 would do as well, since its governor Lei Cheng died fighting the rebels then (Zizhi tongjian 109).
  // in 400 Wang De rose against Duan Ye at Jiuquan, and burnt the town and fled to Li Gao's side when Mengxun came
  // for him; the town went over to Li Gao in 401 (Zizhi tongjian 111-112), and he moved his court there in 405.
  // when Guzang fell in 439 Juqu Wuhui held on at Dunhuang, and for a while retook Jiuquan, which isn't drawn;
  // in 442 he left for Shanshan and Li Bao gave Dunhuang to the Wei (Weishu 39 and 99)
  DH: h(-1000, null, -111, 'han', 9, 'xin', 24, 'eastern-han', ...HEXI, 398, 'northern-liang', 400, 'western-liang', 420, 'northern-liang', 442, 'northern-wei', ...WEST_AFTER_WEI),
  JQ: h(-1000, null, -121, 'han', 9, 'xin', 24, 'eastern-han', ...HEXI, 398, 'northern-liang', 401, 'western-liang', 420, 'northern-liang', 439, 'northern-wei', ...WEST_AFTER_WEI),
  ZY: h(-1000, null, -121, 'han', 9, 'xin', 24, 'eastern-han', ...HEXI, 397, 'northern-liang', 439, 'northern-wei', ...WEST_AFTER_WEI),
  WW: h(-1000, null, -121, 'han', 9, 'xin', 24, 'eastern-han', ...HEXI, 403, 'later-qin', 406, 'southern-liang', 412, 'northern-liang', 439, 'northern-wei', ...WEST_AFTER_WEI),
  XP: h(-1000, 'qiang', -60, 'han', 9, 'xin', 24, 'qiang', 37, 'eastern-han', 190, 'late-han-warlords', 215, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'former-liang', 376, 'former-qin', 386, 'later-liang', 397, 'southern-liang', 414, 'western-qin', 431, null, 439, 'northern-wei', ...WEST_AFTER_WEI),
  JC: h(-1000, 'rong-di', -272, null, -214, 'qin', -208, null, -121, 'han', 9, 'xin', 24, 'eastern-han', 190, 'late-han-warlords', 215, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'former-liang', 376, 'former-qin', 386, 'western-qin', 400, 'later-qin', 409, 'western-qin', 431, 'northern-wei', ...WEST_AFTER_WEI),
  KK: h(-1000, 'qiang', 4, 'han', 9, 'xin', 24, 'qiang', 400, 'tuyuhun'),
  AMDO: h(-1000, 'qiang', 329, 'tuyuhun'),
  QD: h(-1000, null, 450, 'tuyuhun'),
  WSC: h(-1000, 'qiang'),

  // ---- Longxi, the Wei valley, the Loess plateau and the Ordos
  LX: h(-1000, 'rong-di', -770, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 215, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, null, 329, 'later-zhao', 350, 'former-qin', 394, 'later-qin', 417, 'western-qin', 428, 'xia', 431, 'northern-wei', ...WEST_AFTER_WEI),
  WD: h(-1000, 'di', -111, 'han', 9, 'xin', 24, 'eastern-han', 190, 'late-han-warlords', 215, 'eastern-han', 220, 'cao-wei', 229, 'shu-han', 263, 'cao-wei', 266, 'western-jin', 296, 'di', 371, 'former-qin', 386, 'di', 505, 'northern-wei', ...WEST_AFTER_WEI),
  BD: h(-1000, 'rong-di', -272, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 211, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'han-zhao', 329, 'later-zhao', 350, 'former-qin', 384, 'later-qin', 417, 'xia', 431, 'northern-wei', ...WEST_AFTER_WEI),
  SJ: h(-1000, 'rong-di', -408, 'wei', -330, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, null, 329, 'later-zhao', 350, 'former-qin', 384, 'later-qin', 407, 'xia', 427, 'northern-wei', ...WEST_AFTER_WEI),
  HX: h(-1000, 'western-zhou', -770, 'central-states', -640, 'qin-state', -408, 'wei', -330, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 211, 'eastern-han', 220, 'cao-wei', ...GUANZHONG),
  // the Rong overran the old Zhou lands in 771; Duke Wen of Qin drove them out west of Mount Qi in 750
  // Duke Wen reached the meeting of the Qian and the Wei in his fourth year, 762, and built his seat there (Shiji 5)
  QW: h(-1000, 'western-zhou', -770, 'rong-di', -762, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 211, 'eastern-han', 220, 'cao-wei', ...GUANZHONG),
  GZW: h(-1000, 'western-zhou', -770, 'rong-di', -750, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 211, 'eastern-han', 220, 'cao-wei', ...GUANZHONG),
  GZE: h(-1000, 'western-zhou', -770, 'rong-di', -688, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 211, 'eastern-han', 220, 'cao-wei', ...GUANZHONG),
  // in 140 the Han pulled the Ordos commanderies back inside the wall and left the plateau to the Southern Xiongnu
  // the Linhu and Loufan until the Xiongnu tribes took the Ordos (central-asia draws them there from 250 BCE)
  ORD: h(-1000, null, -500, 'linhu-loufan', -250, null, -214, 'qin', -208, null, -127, 'han', 9, 'xin', 24, 'eastern-han', 140, null, 407, 'xia', 427, 'northern-wei', ...WEST_AFTER_WEI),
  YZW: h(-1000, null, -500, 'linhu-loufan', -300, 'zhao', -222, 'qin-state', -221, 'qin', -208, null, -127, 'han', 9, 'xin', 24, 'eastern-han', 140, null, 396, 'northern-wei', 524, null),
  YZE: h(-1000, null, -500, 'linhu-loufan', -300, 'zhao', -222, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, null, 310, 'dai', 376, 'former-qin', 386, 'northern-wei', 524, null),
  LZ: h(-1000, null, 310, 'dai', 376, 'former-qin', 386, 'northern-wei', 524, null),

  // ---- Shanxi
  YMW: h(-1000, 'rong-di', -300, 'zhao', -222, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 310, 'dai', 376, 'former-qin', 386, 'northern-wei', ...EAST_AFTER_WEI),
  // Dai: Zhao Xiangzi, still a minister of Jin, killed its king at a feast and took it in 475
  YME: h(-1000, 'rong-di', -475, 'jin', -453, 'zhao', -222, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...YOU),
  TY: h(-1000, 'rong-di', -541, 'jin', -453, 'zhao', -249, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'han-zhao', 319, 'later-zhao', 350, null, 358, 'former-yan', 370, 'former-qin', 386, 'western-yan', 394, 'later-yan', 396, 'northern-wei', ...EAST_AFTER_WEI),
  XH: h(-1000, 'rong-di', -453, 'zhao', -249, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 304, 'han-zhao', 319, 'later-zhao', 350, null, 370, 'former-qin', 386, 'western-yan', 394, 'later-yan', 396, 'northern-wei', ...EAST_AFTER_WEI),
  PY: h(-1000, 'western-zhou', -770, 'jin', -453, 'han-state', -256, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 308, 'han-zhao', 319, 'later-zhao', 350, null, 358, 'former-qin', 386, 'western-yan', 394, 'later-yan', 396, 'northern-wei', ...EAST_AFTER_WEI),
  HD: h(-1000, 'western-zhou', -770, 'central-states', -655, 'jin', -453, 'wei', -290, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 308, 'han-zhao', 319, 'later-zhao', 350, null, 358, 'former-qin', 386, 'western-yan', 394, 'later-yan', 396, 'northern-wei', 535, 'eastern-wei', 537, 'western-wei', 557, 'northern-zhou', 581, 'sui'),
  SD: h(-1000, 'rong-di', -593, 'jin', -453, 'han-state', -256, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 311, 'han-zhao', 319, 'later-zhao', 350, null, 358, 'former-yan', 370, 'former-qin', 386, 'western-yan', 394, 'later-yan', 396, 'northern-wei', ...EAST_AFTER_WEI),

  // ---- Hebei and the north-east
  HNW: h(-1000, 'western-zhou', -770, 'eastern-zhou', -635, 'jin', -453, 'han-state', -256, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', ...HEBEI),
  HNE: h(-1000, 'western-zhou', -770, 'central-states', -632, 'jin', -453, 'wei', -241, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...HEBEI),
  HDN: h(-1000, 'western-zhou', -770, 'central-states', -541, 'jin', -453, 'zhao', -228, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...HEBEI),
  // the hills between Xing and Yan: Zhou rule there is unproven, and the Xianyu Di held them later
  ZS: h(-1000, null, -770, 'rong-di', -414, 'zhongshan', -406, 'wei', -380, 'zhongshan', -296, 'zhao', -228, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...HEBEI),
  HJ: h(-1000, null, -453, 'zhao', -228, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...HEBEI),
  YAN: h(-1000, 'western-zhou', -770, 'yan', -226, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...YOU),
  SG: h(-1000, 'rong-di', -300, 'yan', -226, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...YOU),
  // the coastal plain east to the Luan: Lingzhi and Guzhu, then Yan's by the early Warring States (the Jiagezhuang tombs at Tangshan)
  YYC: h(-1000, 'rong-di', -475, 'yan', -226, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...YOU),
  YY: h(-1000, 'rong-di', -300, 'yan', -226, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...YOU),
  LXI: h(-1000, 'upper-xiajiadian', -600, null, -300, 'yan', -222, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 208, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 311, 'former-yan', 370, 'former-qin', 384, 'later-yan', 407, 'northern-yan', 436, 'northern-wei', ...EAST_AFTER_WEI),
  LD: h(-1000, null, -300, 'yan', -222, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'gongsun-liaodong', 238, 'cao-wei', 266, 'western-jin', 317, null, 319, 'former-yan', 370, 'former-qin', 384, 'later-yan', 404, 'goguryeo'),

  // ---- the central plain
  HNG: h(-1000, 'western-zhou', -770, 'central-states', -655, 'jin', -453, 'han-state', -307, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 311, 'han-zhao', 329, 'later-zhao', 350, 'former-qin', 386, 'later-qin', 417, 'eastern-jin', 420, 'liu-song', 423, 'northern-wei', 535, 'eastern-wei', 537, 'western-wei', 557, 'northern-zhou', 581, 'sui'),
  LYG: h(-1000, 'western-zhou', -770, 'eastern-zhou', -256, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 311, null, 323, 'later-zhao', 350, 'eastern-jin', 365, 'former-yan', 370, 'former-qin', 384, 'eastern-jin', 399, 'later-qin', 416, 'eastern-jin', 420, 'liu-song', 423, 'northern-wei', ...EAST_AFTER_WEI),
  ZHENG: h(-1000, 'western-zhou', -770, 'central-states', -375, 'han-state', -230, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN205, 190, 'late-han-warlords', 196, 'eastern-han', 220, 'cao-wei', ...HENAN, 399, 'later-qin', 416, 'eastern-jin', 420, 'liu-song', 423, 'northern-wei', ...EAST_AFTER_WEI),
  LIANG: h(-1000, 'western-zhou', -770, 'central-states', -453, 'wei', -225, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 196, 'eastern-han', 220, 'cao-wei', ...HENAN, 420, 'liu-song', 423, 'northern-wei', ...EAST_AFTER_WEI),
  DJ: h(-1000, 'western-zhou', -770, 'central-states', -241, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 196, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 311, null, 323, 'later-zhao', 350, null, 352, 'former-yan', 370, 'former-qin', 384, 'later-yan', 398, 'northern-wei', ...EAST_AFTER_WEI),
  // after Qi's collapse in 284 BCE, Wei took the Song heartland and Chu took Pengcheng and the Huai country
  SONG: h(-1000, 'western-zhou', -770, 'central-states', -286, 'qi', -284, 'wei', -225, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', ...HUAIBEI_LINE),
  PENG: h(-1000, 'eastern-yi', -770, 'central-states', -286, 'qi', -284, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', ...HUAIBEI_LINE),
  LU: h(-1000, 'western-zhou', -770, 'central-states', -256, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 196, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 323, 'later-zhao', 350, 'eastern-jin', 358, 'former-yan', 370, 'former-qin', 384, 'eastern-jin', 399, 'southern-yan', 410, 'eastern-jin', 420, 'liu-song', 467, 'northern-wei', ...EAST_AFTER_WEI),
  CHENCAI: h(-1000, 'western-zhou', -770, 'central-states', -478, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', ...HENAN, 420, 'liu-song', 467, 'northern-wei', ...EAST_AFTER_WEI),
  HUAIBEI: h(-1000, 'eastern-yi', -770, 'central-states', -286, 'qi', -284, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', ...HUAIBEI_LINE),
  DONGHAI: h(-1000, 'eastern-yi', -512, 'wu', -473, 'yue', -334, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', ...HUAIBEI_LINE),

  // ---- Shandong
  QI: h(-1000, 'western-zhou', -770, 'qi', -284, 'yan', -279, 'qi', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...QINGZHOU),
  QINW: h(-1000, 'western-zhou', -770, 'qi', -284, 'yan', -279, 'qi', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 323, 'later-zhao', 350, 'eastern-jin', 358, 'former-yan', 370, 'former-qin', 384, 'later-yan', 398, 'northern-wei', ...EAST_AFTER_WEI),
  // Jimo, at the tip of the peninsula, held out against Yan from 284 to 279
  JD: h(-1000, 'eastern-yi', -567, 'qi', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 205, 'eastern-han', 220, 'cao-wei', ...QINGZHOU),
  LANGYA: h(-1000, 'eastern-yi', -473, 'yue', -379, 'qi', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', ...QINGZHOU),

  // ---- the Han river, the Huai and the middle Yangzi
  NY: h(-1000, 'western-zhou', -770, 'central-states', -688, 'chu', -301, 'han-state', -290, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 323, 'later-zhao', 350, 'eastern-jin', 365, 'former-yan', 370, 'former-qin', 384, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 498, 'northern-wei', ...WEST_AFTER_WEI),
  XY: h(-1000, 'western-zhou', -770, 'central-states', -688, 'chu', -278, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 208, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 379, 'former-qin', 384, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 502, 'liang', 550, 'western-wei', 557, 'northern-zhou', 581, 'sui'),
  JL: h(-1000, 'chu', -278, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 208, 'eastern-han', 210, 'shu-han', 219, 'eastern-wu', 280, 'western-jin', 317, 'eastern-jin', ...LATE_SOUTH),
  // Chu reached down the Yangzi to E only under Xiong Qu, in the time of King Yi of Zhou (Shiji 40)
  JX: h(-1000, null, -880, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 210, 'eastern-wu', ...SOUTH),
  XINY: h(-1000, 'western-zhou', -770, 'central-states', -632, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 502, 'liang', 505, 'northern-wei', ...EAST_AFTER_WEI),
  // Wu took Zhoulai after Jifu in 519 and moved the Cai court there in 493; Chu destroyed Cai in 447. Chao fell to Wu in 508
  // (Zuozhuan, Ding 2), and after Wu's fall Goujian handed the Huai country to Chu (Shiji 41)
  ZHOULAI: h(-1000, 'eastern-yi', -611, 'chu', -519, 'wu', -493, 'central-states', -447, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 500, 'northern-wei', 526, 'liang', 550, 'northern-qi', 573, 'chen', 579, 'northern-zhou', 581, 'sui'),
  CHAO: h(-1000, 'eastern-yi', -611, 'chu', -508, 'wu', -473, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 500, 'northern-wei', 526, 'liang', 550, 'northern-qi', 573, 'chen', 579, 'northern-zhou', 581, 'sui'),
  HUAINAN: h(-1000, 'eastern-yi', -611, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 500, 'northern-wei', 526, 'liang', 550, 'northern-qi', 573, 'chen', 579, 'northern-zhou', 581, 'sui'),
  GUANGLING: h(-1000, 'eastern-yi', -512, 'wu', -473, 'yue', -334, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 200, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 502, 'liang', 550, 'northern-qi', 573, 'chen', 579, 'northern-zhou', 581, 'sui'),

  // ---- the lower Yangzi and the south-east coast
  WU: h(-1000, 'baiyue', -585, 'wu', -473, 'yue', -334, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 196, 'eastern-wu', ...SOUTH),
  YUE: h(-1000, 'baiyue', -537, 'yue', -222, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 196, 'eastern-wu', ...SOUTH),
  DANYANG: h(-1000, 'baiyue', -512, 'wu', -473, 'yue', -334, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', -206, 'western-chu', ...HAN, 190, 'late-han-warlords', 196, 'eastern-wu', ...SOUTH),
  // in 138 BCE the people of Dong'ou asked to be moved north, away from Minyue, and the Han settled them on the Huai
  DONGOU: h(-1000, 'baiyue', -192, 'dong-ou', -138, null, -111, 'han', 9, 'xin', 24, 'eastern-han', 190, 'late-han-warlords', 196, 'eastern-wu', ...SOUTH),
  MIN: h(-1000, 'baiyue', -202, 'minyue', -111, 'han', 9, 'xin', 24, 'eastern-han', 190, 'late-han-warlords', 200, 'eastern-wu', ...SOUTH),
  YZHN: h(-1000, 'baiyue', -478, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 200, 'eastern-wu', ...SOUTH),
  YZHS: h(-1000, 'baiyue', -214, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 200, 'eastern-wu', ...SOUTH),
  CSN: h(-1000, 'baiyue', -478, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 210, 'shu-han', 215, 'eastern-wu', ...SOUTH),
  CSS: h(-1000, 'baiyue', -381, 'chu', -223, 'qin-state', -221, 'qin', -208, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 210, 'shu-han', 219, 'eastern-wu', ...SOUTH),
  WL: h(-1000, null, -381, 'chu', -278, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 210, 'shu-han', 219, 'eastern-wu', ...SOUTH),

  // ---- Hanzhong, Sichuan and the gorges
  // the Zhou never reached south of the Qinling; Bao, the hill state here, was a target of King You's raids
  // Qin's zuo shuzhang walled Nanzheng in 451, and Nanzheng revolted in 441 (Shiji 5); in 387 Shiji 5 has Qin take it from Shu
  // and the year table has Shu take it from Qin, so that one is left undrawn
  HZW: h(-1000, null, -770, 'ba-shu', -451, 'qin-state', -441, 'ba-shu', -316, 'qin-state', -221, 'qin', -206, 'han', 9, 'xin', 24, 'chengjia', 37, 'eastern-han', 190, 'late-han-warlords', 215, 'eastern-han', 219, 'shu-han', 263, 'cao-wei', 266, 'western-jin', 314, 'cheng-han', 347, 'eastern-jin', 373, 'former-qin', 384, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 502, 'liang', 505, 'northern-wei', 535, 'liang', 553, 'western-wei', 557, 'northern-zhou', 581, 'sui'),
  HZE: h(-1000, null, -611, 'chu', -312, 'qin-state', -221, 'qin', -206, 'han', 9, 'xin', 24, 'eastern-han', 190, 'late-han-warlords', 215, 'eastern-han', 220, 'cao-wei', 266, 'western-jin', 317, 'eastern-jin', 373, 'former-qin', 384, 'eastern-jin', 420, 'liu-song', 479, 'southern-qi', 502, 'liang', 553, 'western-wei', 557, 'northern-zhou', 581, 'sui'),
  SHU: h(-1000, 'ba-shu', -316, 'qin-state', -221, 'qin', -206, 'han', 9, 'xin', 24, 'chengjia', 37, 'eastern-han', 190, 'late-han-warlords', 214, 'shu-han', 263, 'cao-wei', 266, 'western-jin', 304, 'cheng-han', ...SHU_TAIL.slice(6)),
  BA: h(-1000, 'ba-shu', -316, 'qin-state', -221, 'qin', -206, 'han', 9, 'xin', 24, 'chengjia', 37, 'eastern-han', 190, 'late-han-warlords', 214, 'shu-han', ...SHU_TAIL),
  BADW: h(-1000, 'ba-shu', -316, 'qin-state', -221, 'qin', -206, 'han', 9, 'xin', 24, 'chengjia', 37, 'eastern-han', 190, 'late-han-warlords', 214, 'shu-han', ...SHU_TAIL),
  BADE: h(-1000, 'chu', -278, 'qin-state', -221, 'qin', -206, 'eighteen-kingdoms', ...HAN, 190, 'late-han-warlords', 210, 'shu-han', 219, 'eastern-wu', 280, 'western-jin', 317, 'eastern-jin', ...LATE_SOUTH),

  // ---- the south-west
  YL: h(-1000, null, -400, 'southwest-yi', -300, 'yelang', -111, 'han', 9, 'xin', 24, 'eastern-han', ...NANZHONG_RISING),
  ZT: h(-1000, null, -400, 'southwest-yi', -111, 'han', 9, 'xin', 24, 'eastern-han', ...NANZHONG),
  YX: h(-1000, null, -400, 'southwest-yi', -111, 'han', 9, 'xin', 24, 'eastern-han', ...NANZHONG_RISING),
  DIAN: h(-1000, null, -400, 'dian', -109, 'han', 9, 'xin', 24, 'eastern-han', ...NANZHONG_RISING),
  YNWE: h(-1000, null, -400, 'southwest-yi', -109, 'han', 9, 'xin', 24, 'eastern-han', ...NANZHONG),
  YNWW: h(-1000, null, -400, 'southwest-yi', 69, 'eastern-han', ...NANZHONG),

  // ---- Lingnan and Vietnam
  NH: h(...LINGNAN),
  GL: h(...LINGNAN),
  XJ: h(...LINGNAN),
  HP: h(...LINGNAN),
  HAINAN: h(-1000, null, -111, 'han', -46, null),
  JZ: h(...JIAO),
  JZN: h(...JIAO),
  RN: h(-1000, null, -500, 'sa-huynh', -111, 'han', 9, 'xin', 24, 'eastern-han', 190, 'late-han-warlords', 210, 'eastern-wu', 280, 'western-jin', 317, 'eastern-jin', 347, 'lin-yi'),
  XL: h(-1000, null, -500, 'sa-huynh', -111, 'han', 9, 'xin', 24, 'eastern-han', 190, null, 192, 'lin-yi'),

  // ---- Manchuria and Korea
  // Goguryeo ruled the Songhua country from Gwanggaeto's time (the Moduru epitaph names a governor of Northern Buyeo); about 410
  BUYEO: h(-1000, null, -200, 'buyeo', 410, 'goguryeo'),
  YILOU: h(-1000, null, -200, 'yilou'),
  GGR: h(-1000, null, -108, 'han', -37, 'goguryeo'),
  YALUS: h(-1000, 'mumun', -400, 'gojoseon', -300, 'yan', -222, 'qin-state', -221, 'qin', -208, null, -194, 'gojoseon', -108, 'han', 9, 'xin', 24, 'eastern-han', 190, 'gongsun-liaodong', 238, 'cao-wei', 266, 'western-jin', 313, 'goguryeo'),
  NWK: h(-1000, 'mumun', -400, 'gojoseon', -108, 'han', 9, 'xin', 24, 'eastern-han', 190, 'gongsun-liaodong', 238, 'cao-wei', 266, 'western-jin', 313, 'goguryeo'),
  HWH: h(-1000, 'mumun', -300, 'gojoseon', -108, 'han', 9, 'xin', 24, 'eastern-han', 190, 'gongsun-liaodong', 238, 'cao-wei', 266, 'western-jin', 314, 'goguryeo', 369, 'baekje', 392, 'goguryeo'),
  // the commandery posts east of the ridge were given up in 30 CE (Hou Hanshu 85); the chiefs ran them from the fall of Xin
  OKJ: h(-1000, null, -200, 'okjeo-ye', -108, 'han', 9, 'xin', 24, 'okjeo-ye', 56, 'goguryeo'),
  YE: h(-1000, 'mumun', -200, 'okjeo-ye', -108, 'han', 9, 'xin', 24, 'okjeo-ye', 404, 'goguryeo', 505, 'silla'),
  HANR: h(-1000, 'mumun', -200, 'samhan', 250, 'baekje', 475, 'goguryeo', 551, 'baekje', 553, 'silla'),
  CHUNG: h(-1000, 'mumun', -200, 'samhan', 346, 'baekje'),
  JEOLLA: h(-1000, 'mumun', -200, 'samhan', 369, 'baekje'),
  JINHAN: h(-1000, 'mumun', -200, 'samhan', 356, 'silla'),
  GAYA: h(-1000, 'mumun', -200, 'samhan', 300, 'gaya', 562, 'silla'),

  // ---- Japan. Yamato's looser reach is in LOOSE below
  KYN: h(-1000, 'jomon', -800, 'wa', 300, null, 528, 'yamato'),
  KYS: h(-1000, 'jomon', -300, 'wa', 300, null),
  CHU: h(-1000, 'jomon', -600, 'wa', 300, null, 400, 'yamato'),
  SHI: h(-1000, 'jomon', -600, 'wa', 300, null, 400, 'yamato'),
  KIN: h(-1000, 'jomon', -600, 'wa', 300, 'yamato'),
  TOK: h(-1000, 'jomon', -300, 'wa', 300, null, 528, 'yamato'),
  KAN: h(-1000, 'jomon', -300, 'wa', 300, null),
  TOH: h(-1000, 'jomon', -300, 'wa', 300, null),
  TON: h(-1000, 'jomon'),

  // ---- the Mekong, the Irrawaddy and Tibet
  FCORE: h(-1000, null, 100, 'funan'),
  FMID: h(-1000, null, 225, 'funan', 550, 'chenla'),
  CHN: h(-1000, null, 550, 'chenla'),
  PYU: h(-1000, null, -200, 'pyu'),
  ZZ: h(-1000, null, 100, 'zhangzhung'),

  // ---- the Liao steppe, the Vietnamese coast below Xianglin, Taiwan and the islands
  XLM: h(-1000, 'upper-xiajiadian', -600, null),
  SAH: h(-1000, null, -500, 'sa-huynh', 192, null),
  TW: h(-1000, 'austronesians'),
  SUM: h(-1000, 'austronesians'),
  BOR: h(-1000, 'austronesians'),
  PHI: h(-1000, 'austronesians'),
  SUL: h(-1000, 'austronesians'),
  MAL: h(-1000, 'austronesians'),
  NTT: h(-1000, 'austronesians'),
  JAV: h(-1000, 'austronesians'),
  // Purnavarman's inscriptions, dated by their script to about the middle of the fifth century
  WJ: h(-1000, 'austronesians', 450, 'tarumanagara'),
};

// ---------------------------------------------------------------- held loosely

interface Loose {
  from: number;
  to: number;
  cells?: string[];
  rings?: Pt[][];
}

/** tributaries, protectorates and alliances, drawn lighter as outer rings */
const LOOSE: Record<string, Loose[]> = {
  // the Protector General of the Western Regions, from 60 BCE. Wang Mang kept the post on until the oasis
  // kingdoms killed the protector in 13 and destroyed the relief army in 16 (Hanshu 96B)
  han: [{ from: -60, to: 8, rings: [WESTERN_REGIONS] }],
  xin: [{ from: 9, to: 15, rings: [WESTERN_REGIONS] }],
  // Ban Chao's protectorate, given up in 107, and his son Ban Yong's return in the 120s
  'eastern-han': [
    { from: 91, to: 106, rings: [WESTERN_REGIONS] },
    { from: 124, to: 149, rings: [WESTERN_REGIONS] },
  ],
  // Fan Shiman's conquests down the peninsula in the early third century
  funan: [{ from: 225, to: 549, rings: [ISTHMUS] }],
  // after Dai fell in 376, Fu Jian made Liu Weichen of the Tiefu his Western Chanyu over the tribes west of the Yellow
  // River, at Dailai in the Ordos, until the Fei river (Jinshu 130; Zizhi tongjian 104)
  'former-qin': [{ from: 376, to: 383, cells: ['ORD', 'YZW'] }],
  // Wan Duogui took Shanshan in 445, and in 448 the Wei sent Han Ba to rule it and taxed it like a commandery
  // (Weishu 102). we don't know when the hold lapsed: when Song Yun came through in 519 a Tuyuhun prince ruled
  // there, and 470 is a guess, from the years the Rouran were pressing on Dunhuang
  'northern-wei': [{ from: 445, to: 470, rings: [SHANSHAN, CHARCHAN] }],
  // Song Yun, who set out in the winter of 518-19, found a Tuyuhun prince ruling Shanshan in 519 with three
  // thousand men to hold off the western peoples (Luoyang qielan ji 5). he doesn't say who ruled Charchan, his
  // next stop; that rests on Suishu 83 (and Beishi 96), which count Shanshan and Qiemo among the Tuyuhun's lands,
  // where the Sui set up commanderies after beating them in 609. 500 is a guess: they held Shanshan by 519, they
  // were on the road to it from the 440s, and Nan Qi shu 59 has its people broken and scattered by the Dingling
  // late in the fifth century
  tuyuhun: [{ from: 500, to: 600, rings: [SHANSHAN, CHARCHAN] }],
  // chiefs who built keyhole-shaped tombs on the Yamato pattern and, by the fifth century, served its king
  yamato: [
    { from: 300, to: 399, cells: ['CHU', 'SHI', 'KYN', 'TOK'] },
    { from: 400, to: 527, cells: ['KYN', 'TOK', 'KAN', 'TOH'] },
    { from: 528, to: 600, cells: ['KAN', 'TOH'] },
  ],
};

// ---------------------------------------------------------------- held beyond the cells

/**
 * land outside the cell network that went with one of its cells: whoever held that cell held this
 * too, as firmly. drawn as ordinary rings
 */
const ANNEX: { from: number; to: number; cell: string; rings: Pt[][] }[] = [
  // Zhang Jun of the Former Liang made Gaochang a commandery in 327, and it was ruled from the Gansu corridor
  // (Former Liang, Former Qin, Later Liang, Western and Northern Liang) until the Wei took the corridor in 439.
  // Dunhuang was the road to it, so it goes with whoever held Dunhuang. no source dates Gaochang's changes of
  // hands, so 398-399 with Duan Ye's Northern Liang and 420 with Juqu Mengxun are guesses from Dunhuang. the case
  // against 398 is Jinshu 122: Lü Guang had posted his son Lü Fu at Gaochang as Protector General of the Western
  // Regions, and that garrison could have held the town for the Later Liang after Dunhuang went over. it stops at
  // 438: the Wei never held Gaochang, and when the Northern Liang fell its governor Kan Shuang kept the town for
  // himself, while Juqu Wuhui held on at Dunhuang
  { from: 327, to: 438, cell: 'DH', rings: [TURFAN_E] },
];

// ---------------------------------------------------------------- phases from the cells

const FIRST = -1000;
const LAST = 600;

function holderIn(list: [number, Holder][], y: number): Holder {
  let who: Holder = null;
  for (const [from, w] of list) {
    if (from > y) break;
    who = w;
  }
  return who;
}

interface Run {
  from: number;
  to: number;
  key: string;
  cells: string[];
  loose: Loose[];
  annex: Pt[][];
}

/** every year, who held which cells; a polity gets a new phase whenever its cells or its loose reach change */
const RUNS = (() => {
  const runs = new Map<string, Run[]>();
  for (let y = FIRST; y <= LAST; y++) {
    if (y === 0) continue;
    const held = new Map<string, string[]>();
    for (const [cell, list] of Object.entries(HELD)) {
      const who = holderIn(list, y);
      if (who) held.set(who, [...(held.get(who) ?? []), cell]);
    }
    for (const [id, cells] of held) {
      const loose = (LOOSE[id] ?? []).filter((l) => l.from <= y && y <= l.to);
      const annexed = ANNEX.filter((a) => a.from <= y && y <= a.to && cells.includes(a.cell));
      const annex = annexed.flatMap((a) => a.rings);
      const key = `${cells.join(' ')} | ${loose.map((l) => LOOSE[id].indexOf(l)).join(' ')} | ${annexed.map((a) => ANNEX.indexOf(a)).join(' ')}`;
      const list = runs.get(id) ?? [];
      const last = list[list.length - 1];
      if (last && last.key === key && last.to === (y === 1 ? -1 : y - 1)) last.to = y;
      else list.push({ from: y, to: y, key, cells, loose, annex });
      runs.set(id, list);
    }
  }
  return runs;
})();

const perimeter = (rings: Pt[][]) =>
  rings.reduce((s, r) => s + r.reduce((t, p, i) => t + Math.hypot(p[0] - r[(i + 1) % r.length][0], p[1] - r[(i + 1) % r.length][1]), 0), 0);

/**
 * a set of cells as outer rings. a set that would surround someone else's land is cut in two
 * through the middle of the hole, north-south or east-west, whichever draws the shorter line,
 * and the cut shows as a frontier. only the late Han warlords, round Cao Cao's first domain,
 * ever need it, and theirs was a land of many frontiers
 */
function outline(cells: string[]): Pt[][] {
  const rings = NET.merge(cells);
  const hole = rings.find((r) => signedArea(r) < 0);
  if (!hole) return rings;
  const cuts: Pt[][][] = [];
  for (const k of [0, 1]) {
    const mid = hole.reduce((s, p) => s + p[k], 0) / hole.length;
    const a = cells.filter((c) => NET.seeds[c][k] < mid);
    const b = cells.filter((c) => NET.seeds[c][k] >= mid);
    if (a.length && b.length) cuts.push([...outline(a), ...outline(b)]);
  }
  if (!cuts.length) throw new Error(`east-asia: cannot cut ${cells.join(' ')} round its hole`);
  return cuts.reduce((best, c) => (perimeter(c) < perimeter(best) ? c : best));
}

/**
 * names are keyed by the year a name takes effect and last until the next key; null goes back
 * to the polity's own name. a name key starts a new phase even where the land didn't change,
 * since a change of name or standing is something the globe should show
 */
function phasesOf(id: string, notes: Record<number, string>, names: Record<number, string | null> = {}): PolityPhase[] {
  const held = RUNS.get(id);
  if (!held) throw new Error(`east-asia: ${id} never holds any land`);
  const keys = Object.keys(names).map(Number).sort((a, b) => a - b);
  const runs: Run[] = [];
  for (const r of held) {
    let from = r.from;
    for (const k of keys.filter((k) => k > r.from && k <= r.to)) {
      runs.push({ ...r, from, to: k === 1 ? -1 : k - 1 });
      from = k;
    }
    runs.push({ ...r, from });
  }
  for (const k of keys) {
    if (!runs.some((r) => r.from === k)) throw new Error(`east-asia: ${id} has a name for ${k}, outside its years`);
  }
  for (const y of Object.keys(notes)) {
    if (!runs.some((r) => r.from === Number(y))) throw new Error(`east-asia: ${id} has a note for ${y}, where no phase starts`);
  }
  return runs.map((r) => {
    const outer = r.loose.flatMap((l) => [...(l.rings ?? []), ...(l.cells ? outline(l.cells) : [])]);
    const note = notes[r.from];
    const key = keys.filter((k) => k <= r.from).pop();
    const name = key == null ? null : names[key];
    return { from: r.from, to: r.to, rings: [...outline(r.cells), ...r.annex], ...(outer.length ? { outer } : {}), ...(note ? { note } : {}), ...(name ? { name } : {}) };
  });
}

// ---------------------------------------------------------------- the polities

/**
 * a polity before its phases are worked out; notes are keyed by the year a phase starts, and
 * names (see phasesOf) by the year a phase name takes effect
 */
type Entry = Omit<WorldPolity, 'phases'> & { notes?: Record<number, string>; names?: Record<number, string | null>; labels?: PinnedLabel[] };

/**
 * where to write a polity's name for the phases inside [from, to], when the computed centre of
 * its largest piece of land is far from the state the name means
 */
interface PinnedLabel {
  from: number;
  to: number;
  at: Pt;
}

function pinLabels(phases: PolityPhase[], labels: PinnedLabel[] = []): PolityPhase[] {
  return phases.map((ph) => {
    const pin = labels.find((l) => ph.from >= l.from && ph.to <= l.to);
    return pin ? { ...ph, label: pin.at } : ph;
  });
}

const ZHOU_WORLD: Entry[] = [
  {
    id: 'western-zhou',
    name: 'Western Zhou',
    family: 'chinese',
    kind: 'kingdom',
    rank: 1,
    summary:
      "The Zhou kings ruled from their twin capitals on the Feng river, near modern Xi'an, and planted kinsmen and allies as lords across the Yellow River plain, from Yan near Beijing to Lu and Qi in Shandong. In 771 BCE a rebel lord and the Quanrong killed King You, and in 770 the court fled east to Luoyang. Much of what we know comes from the inscriptions cast inside their bronze ritual vessels.",
    sources: ['Sima Qian, Shiji 4', 'E. Shaughnessy, Sources of Western Zhou History (1991)', 'Li Feng, Landscape and Power in Early China (2006)'],
    notes: { [-1000]: 'the royal domain in the Wei valley, and the lords it planted across the plain' },
  },
  {
    id: 'eastern-zhou',
    name: 'the Zhou royal domain',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'After 771 BCE the Zhou kings lived on at Luoyang, honoured by every lord as the Son of Heaven and obeyed by almost none of them. Their domain shrank to a pocket of land round the city, and in 256 BCE Qin took even that and, Sima Qian says, carried off the nine bronze cauldrons that stood for the right to rule.',
    sources: ['Sima Qian, Shiji 4', 'Zuozhuan', 'Hsu Cho-yun, Ancient China in Transition (1965)'],
    notes: { [-770]: 'King Ping moves the court east to Luoyi', [-635]: 'King Xiang gives the land north of the river to Jin, a reward for restoring him to his throne' },
  },
  {
    id: 'central-states',
    name: 'the central states',
    family: 'chinese',
    kind: 'city-states',
    rank: 3,
    summary:
      'Between the great powers lay dozens of older, smaller states: Zheng, Song, Wey, Lu, Chen, Cai and many more, each a walled capital with its farmland and its proud genealogy. They gave the age many of its diplomats and thinkers (Confucius was a man of Lu), and their bigger neighbours swallowed them one by one. Wey lasted longest, as a Qin dependency, until 209 BCE.',
    sources: ['Zuozhuan', 'Sima Qian, Shiji 33, 37, 38 and 42', 'Hsu Cho-yun, Ancient China in Transition (1965)'],
    notes: {
      [-770]: 'Zheng, Song, Wey, Lu, Chen, Cai and their neighbours on the plain',
      [-688]: 'Chu takes Shen and Deng, south of the Funiu hills',
      [-655]: 'Jin swallows Guo and Yu',
      [-640]: 'Qin takes Liang and Rui, west of the Yellow River',
      [-632]: "Jin takes Wey's land north of the river, and Chu the little states of the upper Huai",
      [-541]: 'Jin takes the country round Handan',
      [-493]: 'Cai moves its court to Zhoulai on the Huai, under Wu protection',
      [-478]: 'Chu destroys Chen',
      [-453]: 'the Wei family takes the country round Daliang',
      [-447]: 'Chu destroys Cai',
      [-375]: 'Han destroys Zheng and moves its capital there',
      [-286]: 'Qi destroys Song',
      [-256]: 'Chu annexes Lu',
    },
  },
  {
    id: 'jin',
    name: 'the state of Jin',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Jin grew from a fief in the Fen valley of southern Shanxi into the strongest state of the north, and under Duke Wen, who beat Chu at Chengpu in 632 BCE, it led the alliance of the central states. Its great ministerial families slowly ate it from the inside, and in 453 BCE three of them, Han, Wei and Zhao, destroyed a fourth and divided the country between them.',
    sources: ['Zuozhuan', 'Sima Qian, Shiji 39', 'Li Feng, Early China (2013)'],
    notes: {
      [-770]: 'the Fen valley in southern Shanxi',
      [-655]: 'Duke Xian takes Guo and Yu',
      [-635]: 'King Xiang gives Duke Wen the land north of the river, for restoring him to his throne',
      [-632]: "Duke Wen beats Chu at Chengpu, and takes Wey's land north of the river",
      [-593]: 'the Red Di of Shangdang are destroyed',
      [-541]: 'the Di of the Taiyuan basin are beaten at Dalu, and Handan comes under Jin',
      [-475]: 'Zhao Xiangzi takes Dai, beyond the Wutai hills',
    },
  },
  {
    id: 'qi',
    name: 'the state of Qi',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Qi held the rich north of Shandong, with salt from the sea and iron from the hills, and its capital Linzi was one of the biggest cities of its day. Duke Huan was the first of the hegemons in the seventh century BCE, and the Jixia academy at Linzi later drew thinkers from every state. It was the last of the Warring States to fall, surrendering to Qin without a fight in 221 BCE.',
    sources: ['Sima Qian, Shiji 32 and 46', 'Zhanguo ce', 'Li Feng, Early China (2013)'],
    notes: {
      [-770]: 'the north of Shandong, from the Yellow River to the hills',
      [-567]: 'Qi annexes Lai, out on the peninsula',
      [-379]: 'the coast round Langya, given up by Yue',
      [-286]: 'Qi destroys Song, and alarms everyone else',
      [-284]: "Yan's general Yue Yi takes Linzi; only Ju and Jimo hold out",
      [-279]: 'Tian Dan breaks out of Jimo and wins the country back',
    },
  },
  {
    id: 'chu',
    name: 'the state of Chu',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Chu was the great power of the south, centred on the middle Yangzi and the lakes of Hubei, and its rulers called themselves kings when the northern lords were still dukes. Its culture had a flavour all its own, from its lacquerware to the shamanic poems of the Chuci, and its armies pushed north to the Huai and east to the sea. Qin drove it from its capital Ying in 278 BCE and conquered the rest in 223.',
    sources: ['Sima Qian, Shiji 40', 'Zuozhuan', 'C. Cook and J. Major (eds), Defining Chu (1999)'],
    notes: {
      [-1000]: 'a small fief in the hills of the Ju and Zhang, between the Han and the gorges; where its capital Danyang stood is argued over',
      [-880]: 'Xiong Qu campaigns down the Yangzi to E and makes his son Hong its king',
      [-688]: 'King Wen moves to Ying and takes Shen and Deng',
      [-632]: 'the little states of the upper Huai',
      [-611]: 'Chu destroys Yong in the Hanzhong hills and reaches down the Huai',
      [-519]: 'Wu wins at Jifu and takes Zhoulai on the Huai',
      [-508]: 'Wu wins at Yuzhang and takes Chao',
      [-478]: 'Chen is destroyed, and Chu settles round the lakes of Jiangxi and Hunan',
      [-473]: 'Goujian of Yue destroys Wu and hands the land on the Huai to Chu',
      [-447]: 'Chu destroys Cai at Xiacai',
      [-381]: "Wu Qi's campaigns carry Chu south into Hunan",
      [-334]: 'Chu breaks Yue and takes the old lands of Wu',
      [-312]: 'Qin takes Hanzhong after the battle of Danyang',
      [-301]: 'Qi, Wei and Han take the Nanyang basin after the battle of Chuisha',
      [-284]: "Pengcheng and the land north of the Huai, as Qi's hold on Song collapses",
      [-278]: 'Bai Qi of Qin takes Ying, and the court flees east to Chen',
      [-256]: 'Chu annexes Lu, and moves its capital on to Shouchun in 241',
    },
  },
  {
    id: 'qin-state',
    name: 'the state of Qin',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Qin began as horse-breeders on the western edge of the Zhou world and was made a state in 770 BCE for escorting the king east. The reforms of Shang Yang in the 350s turned it into a machine for farming and war, with ranks earned by enemy heads taken in battle, and over the next century it ground down every rival. Between 230 and 221 BCE King Zheng conquered the other six states one after another.',
    sources: ['Sima Qian, Shiji 5 and 6', 'Book of Lord Shang', 'Y. Pines et al. (eds), Birth of an Empire (2014)'],
    notes: {
      [-770]: 'Qin is made a state, with a claim to the old Zhou lands in the west',
      [-762]: 'Duke Wen builds his seat where the Qian meets the Wei',
      [-750]: 'Duke Wen drives the Rong out of the old Zhou lands west of Mount Qi',
      [-688]: 'Duke Wu reaches the eastern end of the Wei valley',
      [-640]: 'Duke Mu takes Liang and Rui, west of the Yellow River',
      [-451]: 'Qin walls Nanzheng, in the Hanzhong basin',
      [-441]: 'Nanzheng revolts, and Hanzhong goes back to Shu',
      [-408]: "Wei's general Wu Qi takes the land west of the river",
      [-330]: 'Wei hands back the land west of the river, and Shangjun two years later',
      [-316]: 'Qin conquers Ba and Shu',
      [-312]: 'Hanzhong is taken from Chu after the battle of Danyang',
      [-307]: 'Gan Mao takes Yiyang, opening the road to Luoyang',
      [-290]: 'Wei cedes Hedong, and Bai Qi takes Wan',
      [-278]: 'Bai Qi takes Ying, the Chu capital',
      [-272]: 'the Yiqu Rong are destroyed',
      [-256]: 'Shangdang is held after the slaughter at Changping, and the last Zhou king surrenders his lands',
      [-249]: 'the Taiyuan basin is taken from Zhao',
      [-241]: "Qin cuts its eastern commandery out of Wei's land",
      [-230]: 'Han falls',
      [-228]: 'Handan falls; a Zhao prince holds out in Dai',
      [-226]: 'Ji, the Yan capital, falls',
      [-225]: 'Daliang is flooded and taken',
      [-223]: 'Chu falls',
      [-222]: 'Liaodong, Dai and the lords of Yue are mopped up',
    },
  },
  {
    id: 'yan',
    name: 'the state of Yan',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Yan was the northernmost of the Zhou states, with its capital at Ji near modern Beijing, and for centuries it was a quiet backwater. Around 300 BCE its general Qin Kai drove back the Donghu and carried its walls out past Liaodong, and in 284 its armies came within a whisker of conquering Qi. Crown Prince Dan sent an assassin against the king of Qin in 227, and that only hastened the end.',
    sources: ['Sima Qian, Shiji 34, 86 and 110', 'Zhanguo ce'],
    notes: {
      [-770]: 'Ji and the plain at the foot of the Yan mountains',
      [-475]: 'the coastal plain east to the Luan, where the Yan tombs at Jiagezhuang near Tangshan begin',
      [-300]: "Qin Kai's campaigns carry Yan's frontier out past Liaodong",
      [-284]: 'Yue Yi takes Linzi and almost all of Qi',
      [-279]: 'Qi takes its land back',
      [-226]: 'Ji falls to Qin and the king flees to Liaodong',
    },
  },
  {
    id: 'wu',
    name: 'the state of Wu',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Wu was a kingdom of the lower Yangzi whose rulers claimed descent from a Zhou prince, though its people cut their hair short and tattooed their bodies, as northern writers never tired of mentioning. It burst into the wider world in the sixth century, sacked the Chu capital in 506 BCE under King Helü, and was destroyed in 473 by its southern neighbour Yue.',
    sources: ['Sima Qian, Shiji 31 and 41', 'Zuozhuan', 'E. Brindley, Ancient China and the Yue (2015)'],
    notes: {
      [-585]: 'King Shoumeng, the first Wu king the northern states take notice of',
      [-519]: 'Wu beats Chu at Jifu and takes Zhoulai, far up the Huai',
      [-512]: 'Wu destroys Xu and pushes north of the Yangzi',
      [-508]: 'Wu beats Chu at Yuzhang and takes Chao',
      [-493]: 'the Cai court moves to Zhoulai, under Wu protection',
    },
  },
  {
    id: 'yue',
    name: 'the state of Yue',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Yue was the kingdom south of Wu, round modern Shaoxing. Its king Goujian, beaten by Wu in 494 BCE, is remembered for tasting gall every day to keep his hatred fresh, and in 473 he destroyed Wu and moved his court north to Langya on the Shandong coast. After Chu broke it in the fourth century, Yue fell apart into small lordships along the coast.',
    sources: ['Sima Qian, Shiji 41', 'E. Brindley, Ancient China and the Yue (2015)'],
    notes: {
      [-537]: 'Kuaiji and the plain south of Hangzhou bay',
      [-473]: 'Goujian destroys Wu and takes its lands, then moves his court to Langya',
      [-379]: 'Yue gives up Langya and the north',
      [-334]: 'Chu kills the Yue king and takes the old lands of Wu; Yue lords hold on round Kuaiji',
    },
  },
  {
    id: 'zhao',
    name: 'the state of Zhao',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      "Zhao was one of the three states carved out of Jin, ruling from Jinyang and then Handan, and it faced the steppe as well as its Chinese rivals. Around 307 BCE King Wuling put his army into nomad trousers and taught it to fight from horseback, and Zhao pushed north to the great bend of the Yellow River. At Changping in 260 Qin destroyed its army; the Shiji's figure of 400,000 prisoners put to death is surely too high, but the defeat was real.",
    sources: ['Sima Qian, Shiji 43 and 73', 'Zhanguo ce', 'N. Di Cosmo, Ancient China and Its Enemies (2002)'],
    notes: {
      [-453]: 'the Zhao family takes the north of Jin',
      [-300]: "King Wuling's horsemen take the Yinshan country and the great bend of the river",
      [-296]: 'Zhao conquers Zhongshan',
      [-249]: 'Qin takes the Taiyuan basin',
      [-228]: 'Handan falls; Prince Jia holds out in Dai until 222',
    },
  },
  {
    id: 'wei',
    name: 'the state of Wei',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Wei was another of the states made from Jin, and under Marquis Wen around 400 BCE it was the first to remake itself as a state of tax-paying farmers and conscript armies. It moved its capital from Anyi to Daliang in the 360s, lost ground to Qin and Qi for a century, and fell in 225 BCE when the Qin general Wang Ben turned the waters of the Yellow River into Daliang.',
    sources: ['Sima Qian, Shiji 44', 'Zhanguo ce', 'M. Lewis, Sanctioned Violence in Early China (1990)'],
    notes: {
      [-453]: 'Anyi in the Fen valley, and the country round Ye and Daliang',
      [-408]: 'Wu Qi takes the land west of the river from Qin',
      [-406]: 'Yue Yang conquers Zhongshan after a three-year campaign',
      [-380]: 'Zhongshan breaks free',
      [-330]: 'the land west of the river goes back to Qin',
      [-290]: 'Hedong is ceded to Qin',
      [-284]: "a share of Song's land, as Qi collapses",
      [-241]: 'Qin takes Chaoge and the land north of the river',
    },
    // the land west of the river, taken from Qin, is the biggest single piece of Wei from 408 to
    // 331, and the computed centre wrote Wei's name in Qin's old country. it stays in the east
    labels: [{ from: -408, to: -331, at: [114.45, 34.86] }],
  },
  {
    id: 'han-state',
    name: 'the state of Han',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Han was the smallest of the three states carved out of Jin, and it sat squarely in Qin\'s path between the Wei valley and the plain, losing a little land almost every decade. It conquered Zheng in 375 BCE and moved its capital there, produced the great legalist thinker Han Fei, and in 230 was the first of the six to fall to Qin.',
    sources: ['Sima Qian, Shiji 45', 'Han Feizi', 'Zhanguo ce'],
    notes: {
      [-453]: 'Pingyang, Shangdang and the hills round Yiyang',
      [-375]: 'Han conquers Zheng and moves its capital to Xinzheng',
      [-307]: 'Qin takes Yiyang and the hills round it',
      [-301]: 'Wan, taken from Chu at Chuisha',
      [-290]: 'Bai Qi takes Wan',
      [-256]: 'Shangdang, Pingyang and the land north of the river are lost to Qin',
    },
  },
  {
    id: 'zhongshan',
    name: 'Zhongshan',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Zhongshan was a kingdom of the Xianyu, a Di people, in the hills on the western edge of the Hebei plain, and it took on its neighbours\' ways so thoroughly that its kings were buried with bronzes as fine as any in China. Wei conquered it in 406 BCE, it rose again around 380, and Zhao swallowed it for good in 296.',
    sources: ['Sima Qian, Shiji 43', 'Zhanguo ce', 'Hebei Provincial Institute of Cultural Relics, Cuo mu (1995)'],
    notes: { [-414]: 'Duke Wu, the first ruler of Zhongshan the records name', [-380]: 'Zhongshan is restored after a generation under Wei' },
  },
];

const NEIGHBOURS: Entry[] = [
  {
    id: 'rong-di',
    name: 'the Rong and Di peoples',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'Rong and Di were the names Zhou writers gave to the peoples around and among their states who did not share their rites: hill farmers, herders and, later, horsemen. They were many peoples, and often allies and in-laws as well as enemies (Duke Wen of Jin had a Rong mother and spent twelve years of exile among the Di). Over five centuries the Chinese states absorbed or conquered them, until Qin destroyed the Yiqu, the last strong Rong kingdom, in 272 BCE.',
    sources: ['Zuozhuan', 'Sima Qian, Shiji 110', 'N. Di Cosmo, Ancient China and Its Enemies (2002)'],
    notes: {
      [-1000]: 'the hills of Shanxi and the edges of the Wei valley',
      [-770]: 'the Rong move into the old Zhou heartland as the court flees east',
      [-762]: 'Duke Wen of Qin builds his seat where the Qian meets the Wei',
      [-750]: 'Qin drives the Rong from the lands west of Mount Qi',
      [-688]: 'Qin drives the Rong from the lower Wei valley',
      [-593]: 'Jin destroys the Red Di of Shangdang',
      [-541]: 'the Di of the Taiyuan basin are beaten at Dalu',
      [-475]: 'Zhao Xiangzi, a minister of Jin, takes Dai, and Yan reaches the Luan',
      [-453]: 'Zhao absorbs the hills west of the Fen',
      [-414]: 'the Xianyu found the kingdom of Zhongshan',
      [-408]: 'Wei takes the plateau north of the Luo',
      [-300]: 'the walls of Zhao and Yan push north',
    },
  },
  {
    id: 'linhu-loufan',
    name: 'the Linhu and Loufan',
    family: 'steppe',
    kind: 'peoples',
    rank: 3,
    summary:
      "The Linhu, the 'forest Hu', and the Loufan were the herding peoples beyond Zhao's northern frontier, in the Ordos and round the great bend of the Yellow River. It was to fight them, the Shiji says, that King Wuling of Zhao put his soldiers into nomad trousers around 307 BCE, and by 300 he had driven them from the Yinshan country and set up the Yunzhong and Yanmen commanderies. Cemeteries such as Maoqinggou and Taohongbala, with their bronze belt plaques and sacrificed horses and sheep, are usually linked to them, and the Loufan lived on in the Ordos until the Han general Wei Qing drove them out in 127 BCE.",
    sources: ['Sima Qian, Shiji 43 and 110', 'N. Di Cosmo, Ancient China and Its Enemies (2002)'],
    notes: {
      [-500]: 'the Ordos and the great bend of the Yellow River',
      [-300]: "King Wuling's horsemen take the Yinshan country; the Loufan hold on in the Ordos",
    },
  },
  {
    id: 'eastern-yi',
    name: 'the Eastern Yi',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'The Yi of the east and of the Huai river were the peoples of the Shandong coast and the Huai valley, whom the Zhou fought, married into and slowly absorbed. Some had states of their own, like Lai on the Shandong peninsula and Xu on the Huai, and by the fifth century BCE they had all been taken into Qi, Chu, Wu and Yue.',
    sources: ['Zuozhuan', 'Sima Qian, Shiji 32', 'Li Feng, Landscape and Power in Early China (2006)'],
    notes: {
      [-1000]: 'the Shandong coast and the Huai valley',
      [-770]: 'the plain north of the Huai comes under the central states',
      [-611]: 'Chu reaches the Huai',
      [-567]: 'Qi conquers Lai',
      [-512]: 'Wu destroys Xu',
    },
  },
  {
    id: 'upper-xiajiadian',
    name: 'the Upper Xiajiadian culture',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      "Upper Xiajiadian is the archaeologists' name, after a village near Chifeng, for the herders and farmers of the Liao and Laoha valleys between about 1000 and 600 BCE. Their chiefs were buried with bronze daggers, helmets and horse gear, and the great tomb at Nanshangen in Ningcheng held Zhou ritual vessels as well. Many scholars link these people with the Shanrong, the Mountain Rong of the Zhou texts, though nothing in the graves can prove it.",
    sources: ['G. Shelach, Prehistoric Societies on the Northern Frontiers of China (2009)', 'N. Di Cosmo, Ancient China and Its Enemies (2002)'],
    notes: { [-1000]: 'the Liao and Laoha valleys and the Xilamulun' },
  },
  {
    id: 'baiyue',
    name: 'the Hundred Yue',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'Baiyue, the Hundred Yue, was the Chinese catch-all for the many peoples of the south and the south-east coast, rice farmers and boat people who tattooed themselves and spoke languages unrelated to Chinese. Wu and Yue grew out of them, and Chu, Qin and Han absorbed them piece by piece; their descendants include many of the peoples of southern China and northern Vietnam today.',
    sources: ['Sima Qian, Shiji 41, 113 and 114', 'E. Brindley, Ancient China and the Yue (2015)'],
    notes: {
      [-1000]: 'from the lower Yangzi to Lingnan',
      [-585]: 'Wu takes shape round Lake Tai',
      [-537]: 'Yue takes shape south of Hangzhou bay',
      [-512]: 'Wu reaches up the Yangzi',
      [-478]: 'Chu settles round the lakes of Jiangxi and Hunan',
      [-381]: 'Chu pushes south into Hunan',
      [-214]: 'Qin conquers Lingnan',
      [-202]: 'the Han make Wuzhu king of Minyue',
    },
  },
  {
    id: 'ba-shu',
    name: 'Ba and Shu',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      "Shu was a kingdom on the Chengdu plain with a bronze culture all its own: the masks and bronze trees of Sanxingdui and Jinsha, with their great staring eyes, look like nothing else in ancient China. Ba was its neighbour downriver, round modern Chongqing, famous for its boatmen and its war dances. Qin conquered both in 316 BCE, and once the Dujiangyan weir had tamed the Min river the Chengdu plain became the granary that fed Qin's wars.",
    sources: ['Chang Qu, Huayang guozhi', 'Sima Qian, Shiji 70', 'S. Sage, Ancient Sichuan and the Unification of China (1992)'],
    notes: {
      [-1000]: 'the Chengdu plain and the Yangzi valley below it',
      [-770]: 'Shu reaches over the Micang hills to Hanzhong',
      [-451]: 'Qin walls Nanzheng and holds the Hanzhong basin',
      [-441]: 'Nanzheng revolts against Qin, and Shu holds Hanzhong again',
    },
  },
  {
    id: 'qiang',
    name: 'the Qiang',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'Qiang was the Chinese name for the herding peoples of the high country west of the Wei and Tao valleys, round Lake Kokonor and down into western Sichuan. They had no single ruler, which made them hard to conquer and hard to make peace with, and their long revolts in the second century CE cost the Eastern Han dearly.',
    sources: ['Hou Hanshu 87', 'Hanshu 69', 'R. de Crespigny, Northern Frontier (1984)'],
    notes: {
      [-1000]: 'the Huang valley, Kokonor, Amdo and the Sichuan highlands',
      [-60]: "Zhao Chongguo's soldier-farmers settle the Huang valley",
      [4]: 'Wang Mang sets up a commandery by Lake Kokonor',
      [24]: 'the Qiang take the Huang valley back as Xin falls',
      [37]: 'Ma Yuan restores the Han settlements',
      [329]: 'the Tuyuhun take Amdo',
      [400]: 'the Tuyuhun take the shores of Kokonor',
    },
  },
  {
    id: 'di',
    name: 'the Di',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'The Di lived in the hills round the upper Han and Jialing rivers, farmers and weavers with a language of their own. In 296 the Yang family made Chouchi, a flat-topped mountain with a spring on its summit, the seat of a little kingdom, and though the mountain itself fell to the Song in 442 and to the Northern Wei the next year, the family ruled on nearby at Wuxing until 506. Their kinsmen the Fu founded the Former Qin.',
    sources: ['Yu Huan, Weilüe (in Sanguozhi 30)', 'Songshu 98', 'Weishu 101'],
    notes: {
      [-1000]: 'the hills of Wudu, round the upper Jialing',
      [296]: 'Yang Maosou makes Chouchi the seat of a kingdom',
      [386]: 'the Yang family returns as the Former Qin collapses',
    },
  },
  {
    id: 'southwest-yi',
    name: 'the peoples of the south-west',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'Sima Qian describes the south-west beyond Sichuan as a world of dozens of peoples: some farmed and lived in walled towns, others followed their herds with their hair in braids. The Han called them all the Southwestern Yi, and conquered or enrolled most of them in the 110s and 100s BCE while looking for an overland road to India.',
    sources: ['Sima Qian, Shiji 116', 'Hanshu 95', 'Hou Hanshu 86'],
    notes: {
      [-400]: 'the chiefdoms between Sichuan, Lake Dian and the Mekong',
      [-300]: 'Yelang emerges as the greatest of them',
      [-111]: 'Han commanderies at Zhuti and Yuexi',
      [-109]: 'the Kunming people round Lake Erhai come under Yizhou commandery',
    },
  },
  {
    id: 'yelang',
    name: 'Yelang',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Yelang was the largest of the kingdoms of the south-west, on the plateau of modern Guizhou. Sima Qian tells how its lord asked a Han envoy whether Han or Yelang was the bigger, and 'Yelang thinks itself great' has been the Chinese way of teasing a small place's high opinion of itself ever since. It became a Han commandery in 111 BCE, and the emperor made its lord a king.",
    sources: ['Sima Qian, Shiji 116', 'Hanshu 95'],
    notes: { [-300]: 'the Zangke river country on the Guizhou plateau' },
  },
  {
    id: 'dian',
    name: 'Dian',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Dian was a kingdom round Lake Dian, by modern Kunming, and its tombs at Shizhaishan are full of bronze drums and cowrie containers topped with tiny scenes of daily life: weaving, sacrifice, battle, a market. Its king submitted to the Han in 109 BCE and was given a golden seal, which archaeologists found in his tomb in 1956.',
    sources: ['Sima Qian, Shiji 116', 'Hanshu 95', 'A. Yao, The Ancient Highlands of Southwest China (2016)'],
    notes: { [-400]: 'the lakes round Kunming' },
  },
];

const QIN_HAN: Entry[] = [
  {
    id: 'qin',
    name: 'the Qin Empire',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    summary:
      'In 221 BCE King Zheng of Qin took the title First Emperor and set about making one country out of seven, with one script, one set of weights and measures, and roads and walls to bind it together. His armies pushed into the Ordos and over the Nanling mountains into Lingnan, but the empire barely outlived him: revolt broke out within a year of his death in 210. The word China itself most likely comes from Qin, by way of Sanskrit.',
    sources: ['Sima Qian, Shiji 6', 'D. Bodde, in The Cambridge History of China, vol. 1 (1986)', 'M. Lewis, The Early Chinese Empires (2007)'],
    notes: {
      [-221]: 'the six kingdoms are now provinces of one empire',
      [-214]: 'Meng Tian takes the Ordos, and Qin armies cross the Nanling into Lingnan',
      [-208]: 'revolt sweeps the east; Qin holds the west and the road through Nanyang',
    },
  },
  {
    id: 'eighteen-kingdoms',
    name: 'the Eighteen Kingdoms',
    family: 'chinese',
    kind: 'confederation',
    rank: 2,
    summary:
      'When the Qin broke apart, the rebels of 209 BCE raised up the old royal houses again, and in 206 Xiang Yu, the strongest of them, redrew the map as eighteen kingdoms for his generals and allies. The arrangement satisfied nobody. Within months they were at war, and four years of fighting ended with Liu Bang, King of Han, as emperor.',
    sources: ['Sima Qian, Shiji 7, 8 and 16', 'Hanshu 1'],
    notes: {
      [-208]: 'Chu, Zhao, Yan, Qi, Wei and Han rise again',
      [-206]: 'Xiang Yu shares out the empire, Guanzhong included',
      [-205]: 'Liu Bang takes Guanzhong and the middle of the plain',
    },
  },
  {
    id: 'western-chu',
    name: 'Western Chu',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Western Chu was the kingdom Xiang Yu kept for himself when he divided the empire in 206 BCE, the old lands of Chu and Liang from Pengcheng to Kuaiji. He was a brilliant general and won almost every battle against Liu Bang except the last, at Gaixia in 202, after which he cut his own throat by the Wu river.',
    sources: ['Sima Qian, Shiji 7', 'Hanshu 31'],
    notes: { [-206]: 'Xiang Yu rules from Pengcheng' },
  },
  {
    id: 'han',
    name: 'Han China',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    knownFrom: -30,
    summary:
      "Liu Bang, a village official turned rebel, founded the Han and built Chang'an as its capital, and under Emperor Wu (141 to 87 BCE) it reached from Korea to central Vietnam and out into the Tarim basin. Its silk travelled west from hand to hand, and in Rome Virgil and Horace wrote of the Seres, the silk people at the far edge of the world. Neither empire knew the other as a state; to the Han, the lands of the Romans were a rumour from somewhere beyond Parthia.",
    sources: ['Sima Qian, Shiji', 'Hanshu', 'Virgil, Georgics 2.121', 'M. Loewe, in The Cambridge History of China, vol. 1 (1986)'],
    notes: {
      [-206]: 'Liu Bang is made King of Han, with Hanzhong and Sichuan',
      [-205]: 'he takes Guanzhong and the middle of the plain',
      [-202]: 'Xiang Yu dies at Gaixia and Liu Bang becomes emperor',
      [-127]: 'Wei Qing drives the Xiongnu from the Ordos',
      [-121]: 'Huo Qubing takes the Gansu corridor',
      [-111]: 'Nanyue, Minyue and the south-west fall to Emperor Wu',
      [-109]: 'the king of Dian submits, and Yizhou commandery is set up round Lake Dian',
      [-108]: 'Gojoseon falls and four commanderies are set up in Korea',
      [-60]: 'a Protector General of the Western Regions is appointed',
      [-46]: 'Hainan is given up after years of revolt',
      [-37]: 'Goguryeo, by tradition founded this year, holds the Hun river valley',
      [4]: 'Wang Mang, as regent, founds a commandery by Lake Kokonor',
    },
  },
  {
    id: 'xin',
    name: 'the Xin dynasty',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    knownFrom: -30,
    summary:
      "Wang Mang, regent for two child emperors in turn, took the throne himself in 9 CE and named his dynasty Xin, 'New'. He tried to remake the empire on the model of the ancient classics, taking land into state hands and reissuing the coinage again and again, and then the Yellow River changed its course and drowned the plain. Rebels killed him in his palace in 23.",
    sources: ['Hanshu 99', 'H. Bielenstein, in The Cambridge History of China, vol. 1 (1986)'],
    notes: { [9]: 'Wang Mang takes the throne, and keeps a Protector General in the Tarim', [16]: 'the oasis kingdoms of the Tarim break away' },
  },
  {
    id: 'eastern-han',
    name: 'Eastern Han',
    aka: 'the Seres, and the Sinae of the southern sea',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    knownFrom: -30,
    summary:
      'Restored by Liu Xiu from a new capital at Luoyang, the Han ruled for two more centuries, and its general Ban Chao brought the Tarim back under Han protection; his envoy Gan Ying got as far as the Persian Gulf in 97 CE before turning back. The Hou Hanshu records that in 166 an embassy from Andun, king of Da Qin (Antoninus, which in 166 meant Marcus Aurelius), arrived by sea through Rinan with ivory, rhinoceros horn and tortoiseshell. They were probably merchants, but it is as close as the two empires ever came to meeting.',
    sources: ['Hou Hanshu 1 and 88', 'Ptolemy, Geography 7.3', 'R. de Crespigny, Fire over Luoyang (2016)', 'J. Hill, Through the Jade Gate to Rome (2009)'],
    notes: {
      [24]: 'the Han is restored; Liu Xiu takes the throne in 25',
      [37]: 'Gongsun Shu falls and Sichuan is won back',
      [40]: 'the Trưng sisters drive the Han governor out of Jiaozhi',
      [43]: 'Ma Yuan crushes the rising',
      [69]: 'the Ailao submit and the Yongchang commandery is founded',
      [91]: 'Ban Chao is made Protector General of the Western Regions',
      [107]: 'the Western Regions are given up',
      [124]: "Ban Chao's son Ban Yong restores Han power in the Tarim",
      [140]: 'the Southern Xiongnu revolt, and the Ordos commanderies are pulled back inside the wall',
      [150]: 'Han influence in the Tarim fades',
      [196]: 'Cao Cao brings the emperor to Xu and rules in his name',
      [200]: 'Cao Cao beats Yuan Shao at Guandu and holds the plain',
      [205]: 'Hebei, Bing and Qingzhou, after the fall of Ye in 204',
      [208]: 'the Wuhuan are crushed and Jingzhou surrenders; then the fleet burns at the Red Cliffs',
      [210]: 'Jiangling, lost to Zhou Yu at the end of 209, passes to Liu Bei',
      [211]: 'Guanzhong, after the battle at the Tong pass',
      [215]: 'Zhang Lu surrenders Hanzhong, and the far west follows',
      [219]: 'Liu Bei takes Hanzhong',
    },
  },
  {
    id: 'chengjia',
    name: 'Chengjia',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'When Wang Mang fell, Gongsun Shu, his governor in Sichuan, made himself emperor at Chengdu in 25 CE and called his state Chengjia. Behind the mountain walls of Sichuan he held out for a dozen years, until the Eastern Han armies broke in and he died of his wounds in 36.',
    sources: ['Hou Hanshu 13', 'Chang Qu, Huayang guozhi'],
    notes: { [24]: 'Gongsun Shu holds Sichuan and Hanzhong, and takes the title emperor in 25' },
  },
];

const SOUTH_AND_EAST: Entry[] = [
  {
    id: 'nanyue',
    name: 'Nanyue',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Nanyue was founded by Zhao Tuo, a Qin general from the north who, as the empire collapsed, closed the mountain passes, killed the officials loyal to Qin and made himself king of the south at Panyu, modern Guangzhou. He ruled for nearly seventy years, took up Yue ways and called himself emperor when it suited him, and Vietnamese tradition remembers his line as the Triệu dynasty. When his great-great-grandson\'s court split over submitting to the Han, Emperor Wu\'s armies took Panyu in 111 BCE.',
    sources: ['Sima Qian, Shiji 113', 'Hanshu 95', 'K. W. Taylor, The Birth of Vietnam (1983)'],
    notes: { [-204]: 'Zhao Tuo, master of the south since Qin fell, takes the title king', [-179]: 'Zhao Tuo conquers Âu Lạc in the Red River delta' },
  },
  {
    id: 'minyue',
    name: 'Minyue',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Minyue was a Yue kingdom of the mountains and harbours of modern Fujian. Its king Wuzhu had helped Liu Bang against Xiang Yu and was confirmed as king in 202 BCE; his successors fought their Yue neighbours and played the Han court off against Nanyue, until they rebelled once too often. The Han conquered Minyue in 110 and moved its people north, leaving the land nearly empty.',
    sources: ['Sima Qian, Shiji 114', 'Hanshu 95'],
    notes: { [-202]: 'Wuzhu, king of Minyue, rules from Dongye' },
  },
  {
    id: 'dong-ou',
    name: "Dong'ou",
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Dong'ou, the Eastern Ou, was a small Yue kingdom round the Ou river at modern Wenzhou, whose ruler Yao was recognised as king by the Han in 192 BCE. Squeezed by Minyue, its people asked in 138 to be moved inside the empire, and the Han resettled them between the Yangzi and the Huai.",
    sources: ['Sima Qian, Shiji 114', 'Hanshu 95'],
    notes: { [-192]: 'Yao is recognised as king by the Han' },
  },
  {
    id: 'van-lang',
    name: 'Văn Lang',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'Vietnamese tradition tells of Văn Lang, the land of the eighteen Hùng kings in the Red River delta, but the stories were written down many centuries later and their dates cannot be right. What the ground shows is the Đông Sơn culture, rice farmers and seafarers whose great bronze drums, decorated with boats, birds and feathered dancers, travelled across south-east Asia.',
    sources: ['Đại Việt sử ký toàn thư', 'K. W. Taylor, The Birth of Vietnam (1983)', 'C. Higham, Early Mainland Southeast Asia (2014)'],
    notes: { [-700]: 'the Đông Sơn chiefdoms of the Red River and the Ma' },
  },
  {
    id: 'au-lac',
    name: 'Âu Lạc',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Âu Lạc was the kingdom of An Dương Vương, who by tradition united the Âu and Lạc peoples in 257 BCE and built the spiral citadel of Cổ Loa near modern Hanoi, whose earthen walls still stand. The legend says a magic crossbow kept Zhao Tuo at bay until the king's daughter married Zhao Tuo's son, who stole its trigger, and around 179 BCE Âu Lạc fell to Nanyue.",
    sources: ['Đại Việt sử ký toàn thư', 'K. W. Taylor, The Birth of Vietnam (1983)', 'N. Kim, The Origins of Ancient Vietnam (2015)'],
    notes: { [-257]: 'An Dương Vương rules from Cổ Loa' },
  },
  {
    id: 'trung-sisters',
    name: 'the Trưng sisters',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      'In 40 CE Trưng Trắc and her sister Trưng Nhị, daughters of a Lạc lord, rose against the Han governor of Jiaozhi, sixty-five towns rallied to them, and Trưng Trắc ruled as queen at Mê Linh. The general Ma Yuan crushed the rising in 43. The Han records say the sisters were beheaded, while Vietnamese tradition says they drowned themselves, and they are among the most honoured figures in Vietnamese history.',
    sources: ['Hou Hanshu 24 and 86', 'K. W. Taylor, The Birth of Vietnam (1983)'],
    notes: { [40]: 'the sisters drive out the Han governor' },
  },
  {
    id: 'van-xuan',
    name: 'Vạn Xuân',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "In 541 Lý Bí, a landowner of the Red River delta, drove the Liang governor out of Jiaozhou, and in 544 he proclaimed himself emperor of Vạn Xuân, 'Ten Thousand Springs'. Liang armies drove him into the hills within two years, but his successors held the delta until the Sui took it back in 602.",
    sources: ['Đại Việt sử ký toàn thư', 'K. W. Taylor, The Birth of Vietnam (1983)'],
    notes: { [544]: 'Lý Bí proclaims his own kingdom' },
  },
  {
    id: 'sa-huynh',
    name: 'the Sa Huỳnh culture',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      "Sa Huỳnh is the archaeologists' name, after a coastal village in Quảng Ngãi, for the Iron Age people of the central and southern Vietnamese coast, who buried their dead in big pottery jars set in the dunes. They wore ear pendants of Taiwan jade, among them a double-headed animal kind also found in the Philippines and Thailand, and most scholars think they were ancestors of the Cham, who spoke an Austronesian language, though the link is still argued over.",
    sources: ['C. Higham, Early Mainland Southeast Asia (2014)', 'H.-C. Hung et al., "Ancient jades map 3,000 years of prehistoric exchange in Southeast Asia", PNAS 104 (2007)', 'A. Hardy et al. (eds), Champa and the Archaeology of Mỹ Sơn (2009)'],
    notes: {
      [-500]: 'jar burials along the coast from the Hoành Sơn to the Đồng Nai',
      [-111]: 'the Han take the coast down to Quảng Ngãi as their Rinan commandery',
    },
  },
  {
    id: 'lin-yi',
    name: 'Linyi',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Linyi was the Chinese name for the first state of the Cham coast, founded around 192 CE when Qu Lian, the son of a local official, killed the Han magistrate of Xianglin, the southernmost county of the empire. It grew rich on the sea trade and raided Rinan and Jiaozhou for centuries, and by the fifth century its kings had Sanskrit names and worshipped Shiva. It is the kingdom later known as Champa.',
    sources: ['Jinshu 97', 'Shuijing zhu 36', 'A. Hardy et al. (eds), Champa and the Archaeology of Mỹ Sơn (2009)'],
    notes: { [192]: 'Qu Lian kills the Han magistrate of Xianglin', [347]: 'King Fan Wen takes Rinan up to the Hoành Sơn pass' },
  },
  {
    id: 'funan',
    name: 'Funan',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Funan was the name Chinese envoys gave to the first great state of the Mekong delta, whose port at Óc Eo traded with India, China and, at many removes, Rome: a gold medallion of Antoninus Pius has been dug up there. Its founding legend tells of an Indian Brahmin, Kaundinya, who married a local queen. Two envoys from Wu, Kang Tai and Zhu Ying, visited in the 240s, and Funan sent embassies to China until Chenla overran its heartland.',
    sources: ['Liangshu 54', 'Jinshu 97', 'P. Pelliot, "Le Fou-nan", BEFEO 3 (1903)', 'M. Vickery, Society, Economics, and Politics in Pre-Angkor Cambodia (1998)'],
    notes: {
      [100]: 'the port of Óc Eo and the lower Mekong',
      [225]: "Fan Shiman's conquests reach the Tonle Sap and down the Malay peninsula",
      [550]: 'Chenla takes the middle Mekong',
    },
  },
  {
    id: 'chenla',
    name: 'Chenla',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Chenla was the Chinese name for a Khmer kingdom of the middle Mekong, once a vassal of Funan, which under Bhavavarman and his successors, from the later sixth century, overran its old overlord. Its many small kingdoms were the ground from which Angkor would later rise.',
    sources: ['Suishu 82', 'M. Vickery, Society, Economics, and Politics in Pre-Angkor Cambodia (1998)'],
    notes: { [550]: 'Bhavavarman overruns the middle Mekong' },
  },
  {
    id: 'austronesians',
    name: 'the Austronesian-speaking peoples',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      "By 1000 BCE farmers and seafarers speaking Austronesian languages, whose ancestors had sailed south from Taiwan, had settled the Philippines and much of eastern Indonesia, among Negrito hunter-gatherers in the Philippines and peoples who spoke Papuan languages in Halmahera and Timor; in Borneo, Java and Sumatra they mixed with older peoples, and how early they arrived there is less clear. Their boats carried jade from Taiwan across the South China Sea, and later bronze drums from the Red River delta, and by about the turn of the era Indian pottery and glass beads were reaching harbours at Buni in western Java and Sembiran on Bali. Ptolemy's Iabadiou is probably Java, though no Greek or Roman writer knew the people themselves. The oldest inscriptions in Indonesia, from around 400, are Sanskrit verses cut on stone sacrificial posts for a king called Mulavarman at Kutai, in eastern Borneo.",
    sources: [
      'P. Bellwood, Prehistory of the Indo-Malaysian Archipelago (2007)',
      'H.-C. Hung et al., "Ancient jades map 3,000 years of prehistoric exchange in Southeast Asia", PNAS 104 (2007)',
      'I W. Ardika and P. Bellwood, "Sembiran: the beginnings of Indian contact with Bali", Antiquity 65 (1991)',
      'J. G. de Casparis, Indonesian Palaeography (1975)',
      'Ptolemy, Geography 7.2',
    ],
    notes: { [-1000]: 'farmers and seafarers from Taiwan to Timor', [450]: 'Tarumanagara takes shape in western Java' },
  },
  {
    id: 'tarumanagara',
    name: 'Tarumanagara',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Tarumanagara is the first kingdom on Java we can name, known from the Sanskrit inscriptions of its king Purnavarman, cut on boulders near Bogor and on a stone at Tugu by Jakarta. At Ciaruteun a pair of his footprints is carved into the rock beside verses likening them to Vishnu's, and the Tugu stone tells of a canal dug in twenty-one days. The script dates the inscriptions to about the middle of the fifth century, and many scholars identify the kingdom with the Duoluomo that sent envoys to China in the sixth and seventh centuries.",
    sources: ['J. Ph. Vogel, "The earliest Sanskrit inscriptions of Java" (1925)', 'G. Coedès, The Indianized States of Southeast Asia (1968)'],
    notes: { [450]: "the Ciliwung and Citarum country, by Purnavarman's inscriptions; their script dates them to about 450, and the kingdom may be older" },
  },
  {
    id: 'pyu',
    name: 'the Pyu city-states',
    family: 'east-asian',
    kind: 'city-states',
    rank: 3,
    summary:
      'The Pyu built great walled cities of brick in the dry zone of central Burma, at Beikthano, Halin and later Sri Ksetra, each wall enclosing palaces, rice fields and Buddhist monuments. They wrote their own language in an Indian script, and centuries later the Tang court heard their musicians.',
    sources: ['J. Stargardt, The Ancient Pyu of Burma (1990)', 'E. Moore, Early Landscapes of Myanmar (2007)'],
    notes: { [-200]: 'walled cities in the dry zone of the Irrawaddy' },
  },
  {
    id: 'zhangzhung',
    name: 'Zhangzhung',
    family: 'east-asian',
    kind: 'confederation',
    rank: 3,
    summary:
      'Tibetan tradition remembers Zhangzhung as the ancient kingdom of western Tibet, round Mount Kailash and the upper Sutlej, and the homeland of the Bon religion. The written sources come centuries after the events, but archaeology on the plateau shows walled settlements and rich burials from the early centuries CE. The Tibetan empire absorbed it in the seventh century.',
    sources: ['Old Tibetan Chronicle', 'J. V. Bellezza, Zhang Zhung: Foundations of Civilization in Tibet (2008)'],
    notes: { [100]: 'the high plateau round Mount Kailash and the upper Sutlej' },
  },
];

const KOREA_JAPAN: Entry[] = [
  {
    id: 'mumun',
    name: 'the Mumun farmers',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      "Mumun, 'plain pottery', is the archaeologists' name for Korea's first farming age, from about 1500 to 300 BCE, when villages of pit-houses and longhouses grew rice and millet across the peninsula. At Songguk-ri, a big village of round houses from about 850 BCE, a leading man was buried in a stone cist with a bronze dagger of the Liaoning type, and dolmens by the tens of thousands went up across the peninsula. We don't know what these people called themselves or what language they spoke.",
    sources: ['S. M. Nelson, The Archaeology of Korea (1993)', 'G. Barnes, State Formation in Korea (2001)', 'M. Bale and Ko Min-jung, "Craft production and social change in Mumun pottery period Korea", Asian Perspectives 45 (2006)'],
    names: { [-300]: 'the farmers of southern Korea' },
    notes: {
      [-1000]: 'rice and millet villages across the peninsula',
      [-400]: 'Gojoseon rises in the north-west',
      [-300]: 'Gojoseon takes Hwanghae; in the south, clay-rimmed pottery and then iron bring the Mumun period to an end',
    },
  },
  {
    id: 'gojoseon',
    name: 'Gojoseon',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 2,
    summary:
      "Joseon, now called Gojoseon, 'Old Joseon', is the earliest Korean state the Chinese records name, and its ruler took the title king around 320 BCE; where its early centre lay is still argued over. Around 194 BCE Wiman, a refugee from Yan, seized the throne at Wanggeom, near modern Pyongyang, and when his grandson Ugeo blocked the southern peoples from dealing with the Han, Emperor Wu invaded. Wanggeom fell in 108 BCE.",
    sources: ['Sima Qian, Shiji 115', 'Hanshu 95', 'Yu Huan, Weilüe (in Sanguozhi 30)', 'M. Byington (ed.), The Han Commanderies in Early Korean History (2013)'],
    notes: {
      [-400]: 'the Taedong valley and the land towards the Yalu',
      [-300]: 'Yan takes two thousand li of its western land, the Weilüe says',
      [-194]: 'Wiman seizes the throne and takes in the borderland the Han have left empty',
    },
  },
  {
    id: 'buyeo',
    name: 'Buyeo',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Buyeo was a kingdom of farmers and horse-breeders on the Songhua plain of Manchuria, and both Goguryeo and Baekje later claimed descent from it. The Chinese histories admired its order and its harvests, and noted that its people loved white clothes and that a bad harvest could cost the king his throne or his life. Raided by the Murong Xianbei in 285 and 346, it fell under Goguryeo, which ruled the Songhua plain by about 410 and took in the last of the Buyeo royal line in 494.',
    sources: ['Sanguozhi 30', 'Hou Hanshu 85', 'Gwanggaeto stele (414)', 'M. Byington, The Ancient State of Puyŏ in Northeast Asia (2016)'],
    notes: { [-200]: 'the Songhua plain round modern Jilin' },
  },
  {
    id: 'yilou',
    name: 'the Yilou',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'The Yilou lived in the forests east of Buyeo, down to the coast of the Sea of Japan, in pit houses dug deep against the cold, and they were feared for their poisoned arrows. Later Chinese writers called the peoples of the same country the Wuji and then the Mohe, ancestors of the Jurchen.',
    sources: ['Sanguozhi 30', 'Hou Hanshu 85', 'Weishu 100', 'Bei Qi shu 7', 'Suishu 81'],
    names: { [475]: 'the Wuji', [563]: 'the Mohe' },
    notes: {
      [-200]: 'the forests of the Ussuri and the coast',
      [475]: 'the Weishu calls the peoples of this country the Wuji, whose envoys reach the Wei court in the 470s',
      [563]: 'the Mohe send tribute to the Northern Qi',
    },
  },
  {
    id: 'okjeo-ye',
    name: 'Okjeo and Dongye',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'Okjeo and Dongye were the peoples of the north-east coast of Korea, fishing and farming villages under their own chiefs, with no king. The Han ruled them for a while from Lelang and gave the posts up in 30 CE, and Goguryeo made Okjeo pay tribute in cloth, salt and fish.',
    sources: ['Sanguozhi 30', 'Hou Hanshu 85'],
    notes: {
      [-200]: 'the coast east of the mountains',
      [24]: 'the chiefs run their own valleys again as Xin falls',
      [56]: 'Goguryeo takes Okjeo',
    },
  },
  {
    id: 'samhan',
    name: 'the Samhan',
    family: 'east-asian',
    kind: 'confederation',
    rank: 3,
    summary:
      "Samhan, 'the Three Han', is the name for the leagues of small statelets in southern Korea: Mahan in the west with fifty-four, Jinhan in the east with twelve and Byeonhan on the south coast with twelve, according to the Sanguozhi. Byeonhan's iron was traded to Lelang and to the Wa across the strait, and out of these leagues grew Baekje, Silla and Gaya.",
    sources: ['Sanguozhi 30', 'Hou Hanshu 85', 'Ki-baik Lee, A New History of Korea (1984)'],
    names: { [-200]: 'the chiefdoms of southern Korea', [-108]: null },
    notes: {
      [-200]: "chiefdoms of the south; the Hanshu calls the land Jin, though some copies of the Shiji read 'the many states'",
      [-108]: 'Mahan, Jinhan and Byeonhan take shape after Gojoseon falls',
      [250]: 'Baekje rises on the Han river',
      [300]: 'the Byeonhan states grow into Gaya',
      [346]: 'Baekje takes the Geum valley',
      [356]: 'Saro becomes the kingdom of Silla',
    },
  },
  {
    id: 'goguryeo',
    name: 'Goguryeo',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Goguryeo grew up in the steep valleys of the Hun and Yalu rivers, founded by tradition by Jumong in 37 BCE. It survived the sack of its capital by the Wei in 244 and by the Former Yan in 342, took Lelang in 313, and under King Gwanggaeto (391 to 412) and his son Jangsu became the great power of north-east Asia, moving its capital to Pyongyang in 427.',
    sources: ['Kim Busik, Samguk sagi', 'Sanguozhi 30', 'Weishu 100', 'Gwanggaeto stele (414)', 'Moduru epitaph'],
    notes: {
      [-37]: "Jumong's kingdom at Jolbon, by tradition",
      [56]: 'Okjeo is made to pay tribute',
      [313]: 'Micheon takes Lelang',
      [314]: 'Daifang falls too',
      [369]: 'Baekje drives Goguryeo out of Hwanghae',
      [392]: 'Gwanggaeto takes Hwanghae back',
      [404]: 'Liaodong, and the east coast down to the Taebaek mountains',
      [410]: "the Buyeo country, about now: the Moduru epitaph names Gwanggaeto's governor of Northern Buyeo, and the last Buyeo king submits in 494",
      [475]: 'Jangsu takes the Baekje capital on the Han river',
      [505]: 'Silla takes the east coast',
      [551]: 'Silla and Baekje take the Han valley',
    },
  },
  {
    id: 'baekje',
    name: 'Baekje',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Baekje began as one of the Mahan statelets on the Han river, by tradition founded in 18 BCE by a son of Jumong, and became a kingdom in the third century. Under Geunchogo (346 to 375) it reached from Hwanghae to the south coast and killed a Goguryeo king in battle in 371. It traded with the southern Chinese courts and passed Chinese writing and Buddhism on to Japan.',
    sources: ['Kim Busik, Samguk sagi', 'Songshu 97', 'Nihon shoki', 'J. Best, A History of the Early Korean Kingdom of Paekche (2006)'],
    notes: {
      [250]: 'the kingdom at Wiryeseong, on the Han',
      [346]: 'Geunchogo takes the Geum valley',
      [369]: 'Geunchogo reaches the south coast, by the traditional date, and pushes into Hwanghae',
      [392]: 'Gwanggaeto takes Hwanghae back',
      [475]: 'Goguryeo sacks Wiryeseong and the court moves to Ungjin',
      [551]: 'the lower Han valley is won back',
      [553]: 'Silla seizes the Han valley',
    },
  },
  {
    id: 'silla',
    name: 'Silla',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Silla grew from Saro, one of the Jinhan statelets, in the basin round modern Gyeongju; tradition puts its founding in 57 BCE, but it became a real kingdom under Naemul (356 to 402). For a long time the weakest of the three kingdoms, it adopted Buddhism, a law code and a Chinese-style court in the early sixth century, seized the Han river valley in 553 and conquered Gaya in 562.',
    sources: ['Kim Busik, Samguk sagi', 'Iryeon, Samguk yusa', 'Ki-baik Lee, A New History of Korea (1984)'],
    notes: {
      [356]: 'Naemul rules Saro as king',
      [505]: 'Silla takes the east coast from Goguryeo',
      [553]: 'the Han river valley',
      [562]: 'Gaya is conquered',
    },
  },
  {
    id: 'gaya',
    name: 'Gaya',
    family: 'east-asian',
    kind: 'confederation',
    rank: 3,
    summary:
      'Gaya was a league of small kingdoms on the lower Nakdong river, led first by Geumgwan Gaya at modern Gimhae and later by Daegaya at Goryeong. Its iron, its armour and its harbours made it a prize between Baekje, Silla and the Wa, and Silla absorbed it piece by piece between 532 and 562.',
    sources: ['Kim Busik, Samguk sagi', 'Iryeon, Samguk yusa', 'Nihon shoki'],
    notes: { [300]: 'the Byeonhan states become the Gaya league' },
  },
  {
    id: 'jomon',
    name: 'the Jōmon peoples',
    family: 'east-asian',
    kind: 'peoples',
    rank: 3,
    summary:
      'The Jōmon were the hunters, fishers and gatherers of the Japanese islands, named after the cord-marked patterns on their pottery, some of the oldest pottery anywhere. Many lived in settled villages for thousands of years, mostly on nuts, fish and game, and in Hokkaido and the far north their way of life carried on long after rice reached the south, in what archaeologists call the Epi-Jōmon culture.',
    sources: ['J. Habu, Ancient Jomon of Japan (2004)', 'K. Mizoguchi, The Archaeology of Japan (2013)'],
    names: { [-300]: 'the Epi-Jōmon peoples' },
    notes: {
      [-1000]: 'the whole archipelago',
      [-800]: 'rice farmers settle northern Kyushu',
      [-600]: 'rice farming spreads along the Inland Sea',
      [-300]: 'farming reaches the Kanto and Tohoku; in the far north the Epi-Jōmon carry the old way on, and Okhotsk seal hunters settle the north coast from about the fifth century',
    },
  },
  {
    id: 'wa',
    name: 'the Wa',
    family: 'east-asian',
    kind: 'peoples',
    rank: 2,
    summary:
      'Wa was the Chinese name for the people of the Japanese islands in the Yayoi period, when rice farming, bronze and iron came over from Korea. A Wa envoy reached the Han court in 57 CE and took home a gold seal that a farmer found in northern Kyushu in 1784, and in 239 Himiko, queen of Yamatai and overlord of some thirty little states, sent tribute to the Wei. Whether Yamatai lay in Kyushu or in the Nara basin is still argued over.',
    sources: ['Hou Hanshu 85', 'Sanguozhi 30', 'J. Piggott, The Emergence of Japanese Kingship (1997)', 'K. Mizoguchi, The Archaeology of Japan (2013)'],
    notes: {
      [-800]: 'rice farmers in northern Kyushu, by the radiocarbon dates; older books say 300 BCE',
      [-600]: 'western Japan and the Kinai',
      [-300]: 'the Kanto and southern Tohoku',
    },
  },
  {
    id: 'yamato',
    name: 'Yamato',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 2,
    summary:
      "From the late third century the chiefs of the Nara basin built huge keyhole-shaped burial mounds, and chiefs from Kyushu to the Kanto copied them, the sign of a league with the Yamato king at its head. In the fifth century the 'five kings of Wa' asked the Song court for titles over Japan and southern Korea, and swords found in Saitama and Kumamoto both name the same great king, Wakatakeru. Over the sixth century Yamato turned its alliances into rule.",
    sources: ['Songshu 97', 'Nihon shoki', 'J. Piggott, The Emergence of Japanese Kingship (1997)', 'G. Barnes, State Formation in Japan (2007)'],
    notes: {
      [300]: 'the great tombs of the Nara basin, with allies along the Inland Sea',
      [400]: 'the Inland Sea under Yamato, with allies from Kyushu to the Kanto',
      [528]: 'the revolt of Iwai in Tsukushi is crushed, and Kyushu and the Tokai are ruled more directly',
    },
  },
];

const DIVIDED: Entry[] = [
  {
    id: 'late-han-warlords',
    name: 'the late Han warlords',
    family: 'chinese',
    kind: 'confederation',
    rank: 2,
    summary:
      'In 189 the general Dong Zhuo seized the capital and the boy emperor, and the provinces stopped obeying anyone. For thirty years the empire was carved up among governors and generals: Yuan Shao in the north, Yuan Shu on the Huai, Liu Biao in Jingzhou, Liu Zhang in Sichuan, Ma Teng and Han Sui in the far west and many more. The Han throne lasted until 220 as a prize to be held, while the map slowly resolved into the states of Cao Cao, Sun Quan and Liu Bei.',
    sources: ['Sanguozhi', 'Hou Hanshu', 'R. de Crespigny, Fire over Luoyang (2016)'],
    notes: {
      [190]: 'the provinces go their own ways after Dong Zhuo seizes the court',
      [196]: 'Cao Cao takes the emperor to Xu, and Sun Ce takes the land south of the Yangzi',
      [200]: 'Cao Cao beats Yuan Shao at Guandu',
      [205]: "Cao Cao takes Ye in 204 and the rest of Hebei from Yuan Shao's sons",
      [208]: 'Liu Biao dies and Cao Cao marches south, to defeat at the Red Cliffs',
      [210]: 'Liu Bei and Sun Quan share out the south',
      [211]: 'Cao Cao beats Ma Chao and Han Sui at the Tong pass',
      [214]: 'Liu Bei takes Chengdu; Zhang Lu still holds Hanzhong',
    },
  },
  {
    id: 'gongsun-liaodong',
    name: 'the Gongsun of Liaodong',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Gongsun Du, a man of Liaodong made governor there in 189, ruled the north-east like a king, and his sons and grandson kept it for half a century, carving the Daifang commandery out of the south of Lelang. Gongsun Yuan flirted with Wu across the sea and called himself King of Yan, and in 238 Sima Yi marched an army from Luoyang, took Xiangping after a long siege and put its men to the sword.',
    sources: ['Sanguozhi 8 and 30', 'R. de Crespigny, Imperial Warlord (2010)'],
    notes: { [190]: 'Gongsun Du rules Liaodong and Lelang from Xiangping' },
  },
  {
    id: 'cao-wei',
    name: 'Cao Wei',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    knownFrom: -30,
    summary:
      'Cao Cao took charge of the last Han emperor in 196 and by his death in 220 had reunited the north. His son Cao Pi made the emperor abdicate and founded the Wei dynasty, the strongest of the Three Kingdoms, with the old heartland and most of the people. The Sima family took over the court from 249, and in 266 Sima Yan replaced the Cao with his own Jin dynasty.',
    sources: ['Sanguozhi 1-4', 'R. de Crespigny, Imperial Warlord (2010)', 'A. Dien and K. Knapp (eds), The Cambridge History of China, vol. 2 (2019)'],
    notes: {
      [220]: "Cao Pi makes the last Han emperor abdicate, and his father's lands become the Wei",
      [229]: 'Zhuge Liang takes Wudu and Yinping',
      [238]: 'Sima Yi destroys the Gongsun in Liaodong',
      [263]: 'Wei conquers Shu',
    },
  },
  {
    id: 'shu-han',
    name: 'Shu Han',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'Liu Bei, a distant kinsman of the Han emperors, spent most of his life as a general without a home before he took Sichuan in 214, and after Cao Pi ended the Han he declared himself its rightful emperor at Chengdu. His chancellor Zhuge Liang led five campaigns north over the Qinling and never broke through. Shu was the smallest of the Three Kingdoms, and it surrendered to Wei in 263.',
    sources: ['Sanguozhi 31-35 and 43', 'Chang Qu, Huayang guozhi', 'A. Dien and K. Knapp (eds), The Cambridge History of China, vol. 2 (2019)'],
    notes: {
      [210]: 'Liu Bei holds Jiangling and the south of Jingzhou',
      [214]: 'Liu Bei takes Chengdu',
      [215]: 'Changsha goes to Sun Quan by treaty',
      [219]: 'Hanzhong is won, then Guan Yu is killed and Jingzhou lost',
      [223]: 'Liu Bei dies, and Yong Kai, Gao Ding and Zhu Bao take the south out of Shu; Lü Kai holds Yongchang',
      [225]: "Zhuge Liang's southern campaign wins Nanzhong back",
      [229]: 'Zhuge Liang takes Wudu and Yinping',
    },
  },
  {
    id: 'eastern-wu',
    name: 'Eastern Wu',
    aka: 'the Sinae',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    knownFrom: 150,
    summary:
      "The Sun family built their state south of the Yangzi: Sun Ce conquered it in the 190s, and his brother Sun Quan ruled it for half a century, as king from 221 and emperor from 229, with his capital at Jianye. Wu looked to the sea, sending envoys to Funan and Linyi, and the Liangshu tells of a Roman merchant, Qin Lun, who reached Jiaozhi in 226 and was sent on to Sun Quan's court. Jin conquered Wu in 280.",
    sources: ['Sanguozhi 46-48', 'Liangshu 54', 'R. de Crespigny, Generals of the South (1990)'],
    notes: {
      [196]: 'Sun Ce takes the land south of the Yangzi',
      [200]: 'Sun Quan succeeds his murdered brother; Yuzhang is taken',
      [210]: 'Shi Xie of Jiaozhou submits to Sun Quan',
      [215]: 'Changsha, by treaty with Liu Bei',
      [219]: 'Lü Meng takes Jingzhou from Guan Yu',
    },
  },
  {
    id: 'western-jin',
    name: 'Western Jin',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    knownFrom: -30,
    summary:
      "Sima Yan founded the Jin in 266 and conquered Wu in 280, reuniting China for the first time in ninety years, but the peace barely outlasted him. After his death in 290 the princes of the Sima family fought the War of the Eight Princes, raising Xiongnu and Xianbei troops to do it, and those allies took the empire for themselves. Luoyang fell in 311 and Chang'an in 316.",
    sources: ['Jinshu', 'M. Lewis, China between Empires (2009)', 'A. Dien and K. Knapp (eds), The Cambridge History of China, vol. 2 (2019)'],
    notes: {
      [266]: 'Sima Yan founds the Jin',
      [280]: 'Wu falls and China is one again',
      [296]: 'the Di of Chouchi break away',
      [304]: 'Liu Yuan of the Xiongnu rises at Lishi, and Li Xiong takes Chengdu',
      [308]: 'Liu Yuan takes Pingyang',
      [310]: 'the land beyond the Yanmen pass is given to the Tuoba',
      [311]: 'Luoyang falls and the emperor is taken prisoner',
      [313]: 'Lelang falls to Goguryeo',
      [314]: 'Daifang falls to Goguryeo, and the Cheng take Hanzhong',
    },
  },
  {
    id: 'eastern-jin',
    name: 'Eastern Jin',
    aka: 'the Sinae',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    knownFrom: 150,
    summary:
      'When the north fell, Sima Rui, a Jin prince at Jiankang, was proclaimed emperor, and great numbers of northern officials and families fled south to join him. For a century the Eastern Jin held the Yangzi valley and the far south, run by the great émigré clans such as the Wang and the Xie, while its generals marched north again and again; its greatest day was the battle of the Fei river in 383, which broke the Former Qin. The general Liu Yu took the throne in 420.',
    sources: ['Jinshu', 'Tian Yuqing, Dong Jin menfa zhengzhi (1989)', 'A. Dien and K. Knapp (eds), The Cambridge History of China, vol. 2 (2019)'],
    notes: {
      [317]: 'Sima Rui proclaims the Jin restored at Jiankang',
      [323]: 'Shandong and the land north of the Huai fall to the Later Zhao',
      [347]: 'Huan Wen conquers the Cheng Han in Sichuan, while Linyi takes Rinan',
      [350]: 'the Later Zhao collapses, and Henan and the Huai come back to Jin',
      [358]: 'the Former Yan takes Shandong and most of Henan',
      [365]: 'Luoyang and Nanyang fall to the Former Yan',
      [373]: 'the Former Qin takes Sichuan',
      [379]: 'Xiangyang and Pengcheng fall to the Former Qin',
      [384]: 'after the Fei river, Jin armies retake Henan, Shandong and Sichuan',
      [399]: 'Luoyang is lost to the Later Qin, and Shandong to the Southern Yan',
      [405]: 'Qiao Zong makes Sichuan his own kingdom',
      [410]: 'Liu Yu destroys the Southern Yan',
      [413]: 'Sichuan is won back',
      [416]: "Liu Yu's northern expedition takes Luoyang",
      [417]: "Chang'an falls and the Later Qin is destroyed",
      [419]: "Chang'an is lost to the Xia at the end of 418",
    },
  },
  {
    id: 'han-zhao',
    name: 'Han Zhao',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      "Liu Yuan, a Xiongnu noble brought up at the Jin court, declared himself King of Han in 304, claiming descent from a Han princess, and his armies took Luoyang in 311 and Chang'an in 316, carrying two Jin emperors into captivity. His kinsman Liu Yao moved the capital to Chang'an and renamed the state Zhao in 319, but in 329 he lost everything to Shi Le, who had once fought for the same Han court.",
    sources: ['Jinshu 101-103', 'Weishu 95', 'A. Dien and K. Knapp (eds), The Cambridge History of China, vol. 2 (2019)'],
    notes: {
      [304]: 'Liu Yuan rises at Lishi',
      [308]: 'Liu Yuan takes Pingyang and calls himself emperor',
      [311]: 'Shi Le and Liu Yao take Luoyang and the Hebei plain',
      [317]: "Chang'an falls at the end of 316, and Jinyang to Shi Le",
      [319]: "Shi Le breaks away; Liu Yao rules from Chang'an and calls the state Zhao",
    },
  },
  {
    id: 'later-zhao',
    name: 'Later Zhao',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      "Shi Le was a Jie tribesman who had been sold as a slave in his youth and rose to be the most feared general in the north, and in 319 he made himself King of Zhao at Xiangguo. After he crushed Liu Yao in 329 he ruled almost all of north China. His nephew Shi Hu built palaces at Ye on a staggering scale, and after Shi Hu's death in 349 the state fell apart in civil war and massacre.",
    sources: ['Jinshu 104-107', 'Weishu 95'],
    notes: {
      [319]: 'Shi Le makes himself King of Zhao at Xiangguo',
      [323]: 'Henan, Shandong and the Huai frontier',
      [329]: 'Liu Yao is captured and Guanzhong taken',
    },
  },
  {
    id: 'cheng-han',
    name: 'Cheng Han',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Li Te led a band of Ba and Di refugees from the famine-struck north-west into Sichuan, and his son Li Xiong took Chengdu in 304 and founded the state of Cheng, later renamed Han. Li Xiong ruled lightly and Sichuan prospered, but his successors fought among themselves, and in 347 the Jin general Huan Wen came up the Yangzi and ended it.',
    sources: ['Jinshu 120-121', 'Chang Qu, Huayang guozhi'],
    notes: { [304]: 'Li Xiong takes Chengdu', [314]: 'Hanzhong and the Ba country' },
  },
  {
    id: 'former-liang',
    name: 'Former Liang',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Zhang Gui went out to govern the Gansu corridor for the Jin in 301, and when the dynasty fell in the north his family simply carried on, loyal in name to the Jin in the south and ruling from Guzang for more than seventy years. Their country was a refuge for scholars and a stopping place for Buddhist missionaries from Central Asia, and the Former Qin conquered it in 376.',
    sources: ['Jinshu 86', 'M. Lewis, China between Empires (2009)'],
    notes: { [317]: "Zhang Shi rules Liangzhou from Guzang in the Jin emperor's name", [327]: 'Zhang Jun makes Gaochang, in the Turfan oasis, a commandery' },
  },
  {
    id: 'dai',
    name: 'Dai',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Dai was the state of the Tuoba, a Xianbei people who had settled round Shengle, near modern Hohhot. The Jin made their chief Yilu Duke and then Prince of Dai in return for help against the Xiongnu, and his successors ruled the land beyond the Yanmen pass until the Former Qin destroyed them in 376. Ten years later the boy Tuoba Gui revived the state and soon renamed it Wei.',
    sources: ['Weishu 1', 'A. Eisenberg, Kingship in Early Medieval China (2008)'],
    notes: { [310]: 'Tuoba Yilu is given the land beyond the Yanmen pass by the Jin' },
  },
  {
    id: 'former-yan',
    name: 'Former Yan',
    family: 'chinese',
    kind: 'kingdom',
    rank: 2,
    summary:
      'The Murong were a Xianbei people of Liaoxi who took up Chinese ways early, and Murong Huang proclaimed himself King of Yan in 337, building his capital at Longcheng a few years later. When the Later Zhao collapsed his son Murong Jun swept south, killed Ran Min and moved the court to Ye, and for a decade the Former Yan held the whole north-east. It fell to the Former Qin in 370.',
    sources: ['Jinshu 108-111', 'Weishu 95'],
    names: { [311]: 'the Murong Xianbei', [337]: null },
    notes: {
      [311]: 'Murong Hui, the Xianbei chief of Liaoxi, rules on his own account',
      [319]: 'Murong Hui takes Liaodong',
      [337]: 'Murong Huang proclaims himself King of Yan',
      [350]: 'Murong Jun crosses into the plain and takes Ji',
      [352]: 'Ran Min is killed and Ye taken',
      [358]: 'Shandong, the Shanxi hills and most of Henan',
      [365]: 'Luoyang and Nanyang',
    },
  },
  {
    id: 'ran-wei',
    name: 'Ran Wei',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Ran Min, a Chinese general adopted into the Later Zhao royal family, seized Ye in 350, ordered the slaughter of the Jie and other northern peoples in the city, and declared himself emperor of Wei. He was a ferocious fighter with no allies, and in 352 the Former Yan captured and beheaded him.',
    sources: ['Jinshu 107', 'Zizhi tongjian'],
    notes: { [350]: 'Ran Min takes Ye and proclaims himself emperor' },
  },
  {
    id: 'former-qin',
    name: 'Former Qin',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 2,
    knownFrom: -30,
    summary:
      "The Former Qin was founded at Chang'an in 351 by the Fu family, chiefs of the Di. Fu Jian, who took the throne in 357, ruled with the help of a brilliant Chinese minister, Wang Meng, and between 370 and 376 conquered the Former Yan, the Former Liang and Dai, uniting the north for the first time since 316. In 383 he marched south with a huge army to finish the job, was routed on the Fei river, and his empire flew apart within two years.",
    sources: ['Jinshu 112-115 and 130', 'Zizhi tongjian 104', 'M. Rogers, The Chronicle of Fu Chien (1968)'],
    notes: {
      [350]: 'the Fu family takes Guanzhong',
      [358]: 'Hedong and Pingyang',
      [370]: 'Wang Meng conquers the Former Yan',
      [371]: 'Chouchi and the Di of Wudu',
      [373]: 'Sichuan and Hanzhong are taken from Jin',
      [376]: 'the Former Liang and Dai are conquered, and the north is one; Liu Weichen of the Tiefu holds the Ordos for Fu Jian',
      [379]: 'Xiangyang and Pengcheng',
      [384]: 'after the rout on the Fei river, the east and Sichuan are lost in a year',
      [386]: "Chang'an is lost; Fu Deng fights on in Longxi until 394",
    },
  },
];

const NORTH_AND_SOUTH: Entry[] = [
  {
    id: 'later-yan',
    name: 'Later Yan',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Murong Chui, a Former Yan prince who had fled to the Former Qin, turned on his protectors after the Fei river and refounded Yan in 384, with its capital at Zhongshan. He was the ablest general of his generation, but his son was beaten by the Tuoba at Canhe in 395, and by 398 the Northern Wei had taken the whole Hebei plain. The family held on in Liaoxi until 407.',
    sources: ['Jinshu 123-124', 'Weishu 95'],
    notes: {
      [384]: 'Murong Chui refounds Yan',
      [394]: 'Murong Chui destroys the Western Yan and takes the Shanxi hills',
      [396]: 'the Northern Wei take the Shanxi hills',
      [398]: 'Zhongshan and Ye fall to the Wei; the court flees to Longcheng',
      [404]: 'Goguryeo takes Liaodong',
    },
  },
  {
    id: 'later-qin',
    name: 'Later Qin',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Yao Chang, a Qiang general in the Former Qin army, rebelled after the Fei river, had his old master Fu Jian killed and took Chang'an in 386. His son Yao Xing ruled the north-west for twenty years and brought the Kuchean monk Kumarajiva to Chang'an, where his translations shaped Chinese Buddhism for centuries. Liu Yu of the Jin conquered the state in 417.",
    sources: ['Jinshu 116-119', 'Huijiao, Gaoseng zhuan'],
    notes: {
      [384]: 'Yao Chang rebels in Beidi',
      [386]: "Yao Chang takes Chang'an",
      [394]: 'Fu Deng, the last of the Former Qin, is killed in Longxi',
      [399]: 'Luoyang is taken from the Jin',
      [400]: 'the Western Qin submits',
      [403]: 'Guzang, from the last king of the Later Liang',
      [406]: 'Guzang is handed to the Southern Liang',
      [407]: 'Helian Bobo rebels in the north',
      [409]: 'the Western Qin breaks free again',
      [416]: "Liu Yu's armies take Luoyang",
    },
  },
  {
    id: 'western-qin',
    name: 'Western Qin',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'The Western Qin was the state of the Qifu, a Xianbei people settled in the hills round Lanzhou and Linxia. Qifu Guoren declared himself independent in 385 as the Former Qin collapsed; his family submitted to the Later Qin for some years, broke free again, and were destroyed by the Xia in 431.',
    sources: ['Jinshu 125', 'Weishu 99'],
    notes: {
      [386]: 'Qifu Guoren has declared his independence at Yuanchuan',
      [409]: 'Qifu Qiangui breaks free of the Later Qin',
      [414]: 'the Southern Liang is conquered',
      [417]: 'Longxi, after the fall of the Later Qin',
      [428]: 'the Xia take Longxi',
    },
  },
  {
    id: 'later-liang',
    name: 'Later Liang',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Lü Guang was a Former Qin general sent to conquer the oasis kingdoms of the Tarim, who came back in 385 with a long train of camels laden with treasure and the monk Kumarajiva, to find his master dead. He took Guzang and founded the Later Liang, but his state broke apart under him, and in 403 his nephew Lü Long surrendered to the Later Qin.',
    sources: ['Jinshu 122', 'Huijiao, Gaoseng zhuan'],
    notes: { [386]: 'Lü Guang takes Guzang', [397]: 'the Northern and Southern Liang break away' },
    // in 397 the breakaways cut the kingdom in two and the Dunhuang end was the bigger piece: the
    // name stays by Guzang, the capital
    labels: [{ from: 397, to: 397, at: [102.2, 38.09] }],
  },
  {
    id: 'western-yan',
    name: 'Western Yan',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      "The Western Yan was the state of another branch of the Murong, who rose against the Former Qin near Chang'an in 384. Their people wanted to go home to the east, and after a murderous run of short-lived leaders they settled at Zhangzi in the Shanxi hills, until their cousin Murong Chui of the Later Yan destroyed them in 394.",
    sources: ['Zizhi tongjian', 'M. Lewis, China between Empires (2009)'],
    notes: { [386]: 'Murong Yong settles at Zhangzi and takes the Shanxi hills' },
  },
  {
    id: 'southern-liang',
    name: 'Southern Liang',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'The Southern Liang was the kingdom of the Tufa, a branch of the Xianbei, in the Huang valley round modern Xining. Its kings fought each of their neighbours in turn, held Guzang for a few years, and were conquered by the Western Qin in 414.',
    sources: ['Jinshu 126', 'Weishu 99'],
    notes: { [397]: 'Tufa Wugu breaks away from the Later Liang', [406]: 'Guzang, given by the Later Qin', [412]: 'Guzang falls to the Northern Liang' },
  },
  {
    id: 'northern-liang',
    name: 'Northern Liang',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'The Northern Liang was set up in 397 by Chinese and Lushuihu rebels against the Later Liang and taken over in 401 by Juqu Mengxun, who ruled the Gansu corridor for thirty years. He was a great patron of Buddhism, and the cave temples and translations of his reign carried Central Asian Buddhism into China. The Northern Wei conquered it in 439, the last of the Sixteen Kingdoms to fall.',
    sources: ['Jinshu 129', 'Weishu 99'],
    notes: {
      [397]: 'Duan Ye is proclaimed Duke of Jiankang, in the Zhangye valley',
      [398]: 'Dunhuang and Jinchang, by modern Guazhou, go over to Duan Ye',
      [400]: 'Li Gao breaks away at Dunhuang',
      [401]: 'Juqu Mengxun kills Duan Ye, and Jiuquan goes over to Li Gao',
      [412]: 'Juqu Mengxun takes Guzang',
      [420]: 'the Western Liang is conquered',
      [439]: 'the Wei take Guzang, and Juqu Wuhui holds on at Dunhuang until 442',
    },
  },
  {
    id: 'southern-yan',
    name: 'Southern Yan',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      "When the Northern Wei overran the Hebei plain, Murong De, a younger brother of Murong Chui, led part of the Later Yan south across the Yellow River and in 398 founded the Southern Yan, soon ruling from Guanggu in Shandong. His nephew's raids into Jin territory brought Liu Yu down on him, and Guanggu fell in 410.",
    sources: ['Jinshu 127-128', 'Songshu 1'],
    notes: { [399]: 'Murong De moves the court to Guanggu' },
  },
  {
    id: 'western-liang',
    name: 'Western Liang',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'Li Gao, a Chinese official of Dunhuang, declared his own state in 400 at the far end of the Gansu corridor and later moved his capital to Jiuquan. His small kingdom was a centre of Chinese learning on the edge of the desert, and it fell to the Northern Liang in 420 and 421.',
    sources: ['Jinshu 87', 'Weishu 99'],
    notes: { [400]: 'Li Gao rules at Dunhuang, and from 405 at Jiuquan', [401]: 'Jiuquan comes over from the Northern Liang' },
  },
  {
    id: 'xia',
    name: 'Xia',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      "Helian Bobo, a Xiongnu chief of the Tiefu, broke from the Later Qin in 407 and named his state after the legendary first Chinese dynasty. He built the white-walled city of Tongwan in the Ordos, testing the rammed earth by stabbing it with an awl and, the Jinshu says, killing the builders if the awl went in, and in 418 he took Chang'an. His sons lost everything to the Northern Wei and, in 431, to the Tuyuhun.",
    sources: ['Jinshu 130', 'Weishu 95'],
    notes: {
      [407]: 'Helian Bobo breaks from the Later Qin',
      [417]: 'Anding and the Beidi plateau',
      [419]: "Chang'an falls at the end of 418",
      [427]: 'the Wei take Tongwan',
      [428]: 'Longxi, from the Western Qin',
    },
  },
  {
    id: 'northern-yan',
    name: 'Northern Yan',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      "In 407 the Later Yan's last ruler was murdered at Longcheng and the throne passed to Gao Yun, a man of Goguryeo descent, and then to the Chinese general Feng Ba. The Feng family ruled the Liaoxi country until 436, when the Northern Wei closed in and the last king fled to Goguryeo.",
    sources: ['Jinshu 125', 'Weishu 97'],
    notes: { [407]: 'Gao Yun, and then Feng Ba, rule at Longcheng' },
  },
  {
    id: 'western-shu',
    name: 'Western Shu',
    family: 'chinese',
    kind: 'kingdom',
    rank: 3,
    summary:
      'In 405 mutinous troops at Chengdu made the Jin officer Qiao Zong their leader, and he ruled Sichuan as an independent king with the Later Qin behind him. Liu Yu sent an army up the Yangzi in 413 and the little kingdom fell.',
    sources: ['Jinshu 100', 'Zizhi tongjian'],
    notes: { [405]: 'Qiao Zong takes Chengdu' },
  },
  {
    id: 'tuyuhun',
    name: 'the Tuyuhun',
    family: 'east-asian',
    kind: 'kingdom',
    rank: 3,
    summary:
      "The Tuyuhun took their name from a Xianbei prince who fell out with his brother, the story goes, when their horses fought, and led his people from Liaodong all the way west to the high pastures round Lake Kokonor. Ruling over the local Qiang, his descendants held the roads between China, Tibet and the Tarim for three hundred years and were famous for their horses.",
    sources: ['Jinshu 97', 'Songshu 96', 'Weishu 101', 'Suishu 83'],
    notes: {
      [329]: "Yeyan names his people after his grandfather, Tuyuhun",
      [400]: 'the shores of Kokonor',
      [450]: 'the Qaidam, and the road to Shanshan',
      [500]: 'Shanshan, where Song Yun found a Tuyuhun prince in 519, and Charchan beyond it; when they took them is a guess',
    },
  },
  {
    id: 'northern-wei',
    name: 'Northern Wei',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    knownFrom: -30,
    summary:
      'Tuoba Gui revived the Tuoba state of Dai in 386, renamed it Wei and took the Hebei plain from the Later Yan, and his grandson Tuoba Tao finished conquering the north in 439. The Wei ruled from Pingcheng, near modern Datong, where they carved the Buddhist caves at Yungang, until Emperor Xiaowen moved the court to Luoyang in 494 and told his Xianbei nobles to take Chinese names and dress. The Türks later called China Tabgach, after the Tuoba, and the name reached Byzantium as Taugast.',
    sources: ['Weishu', 'Theophylact Simocatta, History 7.9', 'S. Pearce, A. Spiro and P. Ebrey (eds), Culture and Power in the Reconstitution of the Chinese Realm, 200-600 (2001)'],
    notes: {
      [386]: 'Tuoba Gui revives Dai and renames it Wei',
      [396]: 'the Shanxi hills, from the Later Yan',
      [398]: 'Zhongshan and Ye fall, and the court settles at Pingcheng',
      [423]: 'Luoyang and Hulao are taken from the Liu Song',
      [427]: 'Tongwan, the Xia capital',
      [431]: 'Guanzhong and Longxi, as the Xia collapses',
      [436]: 'the Northern Yan',
      [439]: 'the Northern Liang, and the north is one',
      [445]: 'Wan Duogui takes Shanshan, with Charchan',
      [471]: "the hold on Shanshan has lapsed, though we don't know quite when",
      [467]: 'Pengcheng and the land north of the Huai',
      [469]: 'Shandong',
      [498]: 'Emperor Xiaowen takes Nanyang from the Southern Qi',
      [500]: 'Shouchun, handed over by its Qi governor',
      [505]: 'Hanzhong, Yiyang and the Chouchi country',
      [524]: 'the frontier garrisons rise in revolt',
      [526]: 'Shouchun falls to the Liang',
    },
  },
  {
    id: 'liu-song',
    name: 'Liu Song',
    aka: 'the Sinae',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    knownFrom: 150,
    summary:
      "Liu Yu rose from the ranks to become the Jin's greatest general, retook Luoyang and Chang'an, and in 420 took the throne himself as the first emperor of Song. His son Emperor Wen's thirty-year reign was the high point of the southern dynasties, but a war with the Northern Wei in 450 brought Wei cavalry to the banks of the Yangzi, and the family's murderous feuds wrecked the dynasty within thirty years.",
    sources: ['Songshu', 'Nanshi', 'A. Dien and K. Knapp (eds), The Cambridge History of China, vol. 2 (2019)'],
    notes: {
      [420]: 'Liu Yu takes the throne',
      [423]: 'Luoyang and Hulao fall to the Wei',
      [467]: 'Pengcheng and the land north of the Huai go over to the Wei',
      [469]: 'Shandong falls',
    },
  },
  {
    id: 'southern-qi',
    name: 'Southern Qi',
    aka: 'the Sinae',
    family: 'chinese',
    kind: 'empire',
    rank: 2,
    knownFrom: 150,
    summary:
      'Xiao Daocheng, a Song general, deposed the last Song emperor in 479 and founded the Qi. It lasted only twenty-three years, long enough for a brilliant literary court at Jiankang and a run of violent young emperors, and it lost Nanyang and Shouchun to the Northern Wei.',
    sources: ['Nan Qi shu', 'Nanshi'],
    notes: { [479]: 'Xiao Daocheng takes the throne', [498]: 'Nanyang is lost to the Wei', [500]: 'Shouchun is lost to the Wei' },
  },
  {
    id: 'liang',
    name: 'Liang',
    aka: 'the Sinae',
    family: 'chinese',
    kind: 'empire',
    rank: 2,
    knownFrom: 150,
    summary:
      'Xiao Yan, Emperor Wu of Liang, reigned for forty-seven years from 502, a devout Buddhist who four times gave himself to a monastery and had to be ransomed back by his ministers. His long peace ended in 548, when the turncoat general Hou Jing besieged Jiankang and the old emperor died his prisoner, and in the chaos that followed the Western Wei took Sichuan and Jiangling.',
    sources: ['Liangshu', 'Nanshi', 'A. Dien and K. Knapp (eds), The Cambridge History of China, vol. 2 (2019)'],
    notes: {
      [502]: 'Xiao Yan takes the throne',
      [505]: 'Hanzhong and Yiyang fall to the Wei',
      [526]: 'Shouchun is retaken',
      [535]: 'Hanzhong is retaken',
      [544]: 'Lý Bí, who drove the governor out of Jiaozhou in 541, proclaims his own state',
      [550]: "in Hou Jing's war the north bank goes to the Northern Qi and Xiangyang to the Western Wei",
      [553]: 'the Western Wei take Sichuan and Hanzhong',
      [554]: 'Jiangling falls to the Western Wei',
    },
  },
  {
    id: 'chen',
    name: 'Chen',
    aka: 'the Sinae',
    family: 'chinese',
    kind: 'empire',
    rank: 2,
    knownFrom: 150,
    summary:
      'Chen Baxian, the general who had crushed Hou Jing, founded the Chen in 557. It was the weakest of the southern dynasties, holding little more than the land south of the Yangzi, and in 589 the Sui crossed the river and reunited China after nearly three centuries of division.',
    sources: ['Chenshu', 'Nanshi'],
    notes: {
      [557]: 'Chen Baxian takes the throne',
      [573]: 'the land north of the Yangzi is won back from the Northern Qi',
      [579]: 'the Northern Zhou takes it again',
    },
  },
  {
    id: 'eastern-wei',
    name: 'Eastern Wei',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 2,
    knownFrom: -30,
    summary:
      'In 534 the Northern Wei split in two. The general Gao Huan set up a puppet emperor at Ye and ruled the east through him, while the west went to his rival Yuwen Tai, and the two fought each other almost every year.',
    sources: ['Weishu 12', 'Bei Qi shu'],
    notes: { [535]: 'Gao Huan rules the east from Ye in the name of a Wei emperor', [537]: 'Hedong and Hongnong fall to the west' },
  },
  {
    id: 'western-wei',
    name: 'Western Wei',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 2,
    knownFrom: -30,
    summary:
      "The western half of the divided Wei was ruled from Chang'an by the general Yuwen Tai through a puppet emperor. Poorer and smaller than the east, it built the militia system that would later serve the Sui and Tang, and it took Sichuan and Jiangling from the collapsing Liang.",
    sources: ['Zhoushu', 'Beishi'],
    notes: {
      [535]: "Yuwen Tai rules from Chang'an",
      [537]: 'Hedong and Hongnong',
      [550]: 'Xiangyang, under a Liang prince who has submitted',
      [553]: 'Sichuan and Hanzhong, from the Liang',
      [554]: 'Jiangling, from the Liang',
    },
  },
  {
    id: 'northern-qi',
    name: 'Northern Qi',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 2,
    knownFrom: -30,
    summary:
      "Gao Huan's son Gao Yang dropped the pretence in 550 and made himself emperor of Qi at Ye. The Northern Qi was rich and strong, but its later emperors were notorious for cruelty or neglect, and the Northern Zhou conquered it in 577.",
    sources: ['Bei Qi shu', 'Beishi'],
    notes: { [550]: 'Gao Yang takes the throne', [573]: 'the land between the Huai and the Yangzi is lost to the Chen' },
  },
  {
    id: 'northern-zhou',
    name: 'Northern Zhou',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 2,
    knownFrom: -30,
    summary:
      "Yuwen Tai's sons ended the Western Wei in 557 and named their state Zhou, after the ancient dynasty. Emperor Wu conquered the Northern Qi in 577 and united the north, and four years later Yang Jian, the father-in-law of his son, took the throne as the first emperor of Sui.",
    sources: ['Zhoushu', 'Beishi'],
    notes: {
      [557]: 'the Yuwen take the throne',
      [577]: 'the Northern Qi is conquered',
      [579]: 'the land north of the Yangzi is taken from the Chen',
    },
  },
  {
    id: 'sui',
    name: 'Sui',
    aka: 'the Seres',
    family: 'chinese',
    kind: 'empire',
    rank: 1,
    knownFrom: -30,
    summary:
      'Yang Jian seized the Northern Zhou throne in 581 and founded the Sui, and in 589 his armies crossed the Yangzi, took Jiankang and reunited China for the first time since the early fourth century. Under his son the dynasty overreached, with vast canals and failed wars in Korea, and the Tang replaced it in 618.',
    sources: ['Suishu', 'A. Wright, The Sui Dynasty (1978)'],
    notes: { [581]: 'Yang Jian takes the throne', [589]: 'Jiankang falls and China is one again' },
  },
];

const ENTRIES: Entry[] = [...ZHOU_WORLD, ...NEIGHBOURS, ...QIN_HAN, ...SOUTH_AND_EAST, ...KOREA_JAPAN, ...DIVIDED, ...NORTH_AND_SOUTH];

for (const id of RUNS.keys()) {
  if (!ENTRIES.some((e) => e.id === id)) throw new Error(`east-asia: ${id} holds land but has no entry`);
}

export const polities: WorldPolity[] = ENTRIES.map(({ notes, names, labels, ...rest }) => ({ ...rest, phases: pinLabels(phasesOf(rest.id, notes ?? {}, names ?? {}), labels) }));

// ---------------------------------------------------------------- places

export const places: WorldPlace[] = [
  // ---- the Zhou and the Warring States
  { id: 'hao', at: [108.74, 34.22], names: [{ name: 'Hao' }], spans: [[-1000, -771]], rank: 1, kind: 'city', modern: "south-west of Xi'an", note: 'The Western Zhou capital on the Feng river, until the Quanrong sacked it in 771 BCE.' },
  { id: 'luoyang', at: [112.62, 34.72], names: [{ name: 'Chengzhou' }, { name: 'Luoyang', from: -400, note: 'the Warring States name, kept by Qin and Han; the date is approximate' }], rank: 1, kind: 'city', note: 'The eastern capital, which the Duke of Zhou founded as Chengzhou: home of the Zhou kings after 770 BCE, then of the Eastern Han, the Wei and the Western Jin, and of the Northern Wei from 494.' },
  { id: 'linzi', at: [118.35, 36.85], names: [{ name: 'Yingqiu' }, { name: 'Linzi', from: -859, note: "Duke Xian moves from Bogu and rules from Linzi, Sima Qian says" }], rank: 2, kind: 'city', note: 'The capital of Qi, whose streets, the Zhanguo ce says, were so crowded that carriage hubs knocked together. Calling it Yingqiu before 859 BCE follows the traditional identification (Hanshu 28); some now put Yingqiu at the walled Western Zhou site of Chenzhuang in Gaoqing.' },
  { id: 'qufu', at: [116.99, 35.6], names: [{ name: 'Qufu' }], rank: 2, kind: 'city', note: 'The capital of Lu and the home of Confucius, who died here in 479 BCE.' },
  { id: 'xinzheng', at: [113.73, 34.39], names: [{ name: 'Xinzheng' }], spans: [[-770, null]], rank: 3, kind: 'city', note: 'The capital of Zheng, and of Han after it conquered Zheng in 375 BCE.' },
  { id: 'anyi', at: [111.2, 35.08], names: [{ name: 'Anyi' }], rank: 3, kind: 'city', modern: 'Xia county', note: "The first capital of Wei, and later the seat of the Hedong commandery." },
  { id: 'daliang', at: [114.35, 34.79], names: [{ name: 'Daliang' }], spans: [[-361, -225]], rank: 2, kind: 'city', modern: 'Kaifeng', note: "Wei's capital from the 360s BCE, until the Qin general Wang Ben flooded it with the waters of the Yellow River in 225 BCE." },
  { id: 'handan', at: [114.45, 36.58], names: [{ name: 'Handan' }], rank: 2, kind: 'city', note: 'The capital of Zhao from 386 BCE, which held out against a Qin siege from 259 to 257 and fell in 228.' },
  { id: 'jinyang', at: [112.47, 37.71], names: [{ name: 'Jinyang' }], spans: [[-500, null]], rank: 3, kind: 'city', modern: 'Taiyuan', note: 'The Zhao stronghold where, in 453 BCE, the besieged Zhao won over their attackers\' allies and destroyed the Zhi.' },
  { id: 'ji', at: [116.35, 39.89], names: [{ name: 'Ji' }], rank: 2, kind: 'city', modern: 'Beijing', note: 'The capital of Yan, and later the seat of You province on the northern frontier.' },
  { id: 'ying', at: [112.18, 30.42], names: [{ name: 'Ying' }, { name: 'Jiangling', from: -278, note: "after Qin took Ying, its new commandery seat close by was called Jiangling" }], spans: [[-689, null]], rank: 1, kind: 'city', modern: 'Jingzhou', note: 'The Chu capital for four hundred years, until Bai Qi took it in 278 BCE.' },
  { id: 'yong', at: [107.38, 34.51], names: [{ name: 'Yong' }], spans: [[-677, null]], rank: 3, kind: 'city', modern: 'Fengxiang', note: "Qin's capital from 677 to 383 BCE, whose altars Qin and Han emperors still came to use." },
  { id: 'wu-city', at: [120.62, 31.32], names: [{ name: 'Wu' }], spans: [[-514, null]], rank: 2, kind: 'city', modern: 'Suzhou', note: 'The capital King Helü built in 514 BCE; Suzhou still stands on the same ground.' },
  { id: 'kuaiji', at: [120.58, 30.0], names: [{ name: 'Kuaiji' }, { name: 'Shanyin', from: -222, note: 'Qin makes it Shanyin county; Kuaiji becomes the name of the commandery, governed from Wu until 129 CE' }, { name: 'Kuaiji', from: 589, note: 'the Sui fold Shanyin and its neighbours into one county and call it Kuaiji' }], spans: [[-490, null]], rank: 2, kind: 'city', modern: 'Shaoxing', note: "Goujian's capital, founded in 490 BCE, then the seat of Kuaiji commandery from 129 CE and a favourite retreat of the Jin aristocracy; Wang Xizhi dated his Orchid Pavilion preface of 353 at 'Shanyin in Kuaiji'." },
  { id: 'shouchun', at: [116.78, 32.58], names: [{ name: 'Zhoulai' }, { name: 'Xiacai', from: -493, note: 'Cai moves its court here under Wu protection' }, { name: 'Shouchun', from: -241, note: 'Chu moves its capital here, under the town\'s Warring States name' }], rank: 3, kind: 'fort', modern: 'Shou county', note: 'Zhoulai, a little state on the Huai, then Xiacai, the last seat of Cai, and the last Chu capital from 241 BCE; for centuries after, the key fortress of the Huai frontier. Zhoulai and Xiacai are put either here or at Fengtai, across the river, the same spot at this scale.' },
  { id: 'chen-huaiyang', at: [114.88, 33.73], names: [{ name: 'Chen' }], rank: 2, kind: 'city', modern: 'Huaiyang', note: "The capital of the state of Chen until Chu destroyed it in 478 BCE, then Chu's own capital from 278, when Bai Qi took Ying, until the court moved to Juyang in 253; in 209 Chen Sheng made it the capital of his rising, which he called Zhang Chu." },

  // ---- Qin and Han
  { id: 'xianyang', at: [108.81, 34.39], names: [{ name: 'Xianyang' }], spans: [[-350, -206]], rank: 1, kind: 'city', note: "Qin's capital from 350 BCE and the First Emperor's; Xiang Yu burned it in 206, and Sima Qian says the fire lasted three months." },
  { id: 'chang-an', at: [108.87, 34.31], names: [{ name: "Chang'an" }], spans: [[-202, null]], rank: 1, kind: 'city', modern: "Xi'an", note: 'Liu Bang\'s capital from 202 BCE and the greatest city of the Western Han, later the capital of the Former and Later Qin and the Western Wei.' },
  { id: 'pengcheng', at: [117.18, 34.26], names: [{ name: 'Pengcheng' }], rank: 2, kind: 'city', modern: 'Xuzhou', note: "Xiang Yu's capital, near Liu Bang's home country, and the hinge of every war fought along the Huai." },
  { id: 'wan', at: [112.53, 33.0], names: [{ name: 'Wan' }], rank: 3, kind: 'city', modern: 'Nanyang', note: 'The iron-working town of the Nanyang basin, on the road from the plain to the Han river.' },
  { id: 'xiangyang', at: [112.14, 32.02], names: [{ name: 'Xiangyang' }], spans: [[-202, null]], rank: 3, kind: 'fort', note: 'The great fortress on the Han river; the Former Qin took it in 379 after a long siege.' },
  { id: 'dunhuang', at: [94.66, 40.14], names: [{ name: 'Dunhuang' }], spans: [[-111, null]], rank: 2, kind: 'city', note: 'The last Han town before the desert, where the roads to the Tarim divided; the first Buddhist caves nearby were cut, by tradition, in 366.' },
  { id: 'jiuquan', at: [98.5, 39.74], names: [{ name: 'Jiuquan' }], spans: [[-121, null]], rank: 3, kind: 'city', note: 'A garrison town of the Gansu corridor, and the capital of the Western Liang from 405.' },
  { id: 'guzang', at: [102.64, 37.93], names: [{ name: 'Guzang' }], spans: [[-121, null]], rank: 2, kind: 'city', modern: 'Wuwei', note: 'The seat of the Wuwei commandery, and capital of the Former Liang, the Later Liang and for a time the Northern Liang.' },
  { id: 'chengdu', at: [104.07, 30.66], names: [{ name: 'Chengdu' }], rank: 1, kind: 'city', note: 'Capital of Shu, walled by Qin in 311 BCE, and later of Gongsun Shu, of Liu Bei\'s Shu Han and of the Cheng Han.' },
  { id: 'panyu', at: [113.27, 23.13], names: [{ name: 'Panyu' }], spans: [[-214, null]], rank: 1, kind: 'port', modern: 'Guangzhou', note: 'Founded by the Qin army of the south in 214 BCE and capital of Nanyue; the tomb of its second king, found in 1983, held a suit of jade.' },
  { id: 'hepu', at: [109.2, 21.66], names: [{ name: 'Hepu' }], spans: [[-111, null]], rank: 3, kind: 'port', note: 'A Han port from which, the Hanshu says, ships sailed for months to Huangzhi, probably in south India, trading silk and gold for pearls and glass.' },
  { id: 'shizhaishan', at: [102.64, 24.67], names: [{ name: 'Shizhaishan' }], spans: [[-400, 100]], rank: 3, kind: 'site', modern: 'Jinning', note: 'The hill cemetery of the kings of Dian beside Lake Dian, where the gold seal of the King of Dian was found in 1956.' },

  // ---- the divided centuries
  { id: 'xu', at: [113.94, 34.12], names: [{ name: 'Xu' }, { name: 'Xuchang', from: 221, note: "renamed 'Xu flourishes' after Cao Pi took the throne" }], rank: 2, kind: 'city', note: 'Where Cao Cao kept the last Han emperor from 196 until 220.' },
  { id: 'ye', at: [114.38, 36.3], names: [{ name: 'Ye' }], spans: [[-650, 580]], rank: 2, kind: 'city', note: "Cao Cao's base after 204 and capital of the Later Zhao, the Former Yan, the Eastern Wei and the Northern Qi, until Yang Jian razed it in 580." },
  { id: 'jiankang', at: [118.78, 32.05], names: [{ name: 'Jinling' }, { name: 'Moling', from: -210, note: 'the First Emperor, the story goes, renamed it to break its air of royalty' }, { name: 'Jianye', from: 212, note: 'Sun Quan built a fortress on Stone Hill and renamed the town' }, { name: 'Jiankang', from: 313, note: 'renamed to avoid the personal name of the Jin emperor Sima Ye' }], spans: [[-333, null]], rank: 1, kind: 'city', modern: 'Nanjing', note: 'Capital of Wu and then of every southern dynasty from the Eastern Jin to the Chen.' },
  { id: 'wuchang', at: [114.89, 30.39], names: [{ name: 'E' }, { name: 'Wuchang', from: 221, note: "Sun Quan moved his court here and renamed it 'Wu flourishes'" }], rank: 3, kind: 'city', modern: 'Ezhou', note: 'A river port on the middle Yangzi and twice the capital of Wu.' },
  { id: 'pingyang', at: [111.52, 36.08], names: [{ name: 'Pingyang' }], rank: 3, kind: 'city', modern: 'Linfen', note: 'The first capital of Han in the Warring States, and of the Han Zhao from 309 to 318.' },
  { id: 'xiangping', at: [123.17, 41.27], names: [{ name: 'Xiangping' }], spans: [[-300, null]], rank: 2, kind: 'city', modern: 'Liaoyang', note: 'The seat of Liaodong, from which the Gongsun ruled the north-east until Sima Yi took it in 238.' },
  { id: 'shengle', at: [111.82, 40.38], names: [{ name: 'Shengle' }], spans: [[258, null]], rank: 3, kind: 'city', modern: 'Horinger', note: 'The Tuoba seat from 258, on the plain below the Yinshan.' },
  { id: 'longcheng-liaoxi', at: [120.45, 41.57], names: [{ name: 'Longcheng' }], spans: [[341, null]], rank: 3, kind: 'city', modern: 'Chaoyang', note: 'Built by Murong Huang in 341, capital of the Former Yan and later of the Northern Yan.' },
  { id: 'tongwan', at: [108.85, 37.99], names: [{ name: 'Tongwan' }], spans: [[413, null]], rank: 3, kind: 'city', note: "Helian Bobo's white-walled capital in the Ordos, built from 413." },
  { id: 'pingcheng', at: [113.3, 40.08], names: [{ name: 'Pingcheng' }], spans: [[-202, null]], rank: 1, kind: 'city', modern: 'Datong', note: 'The Northern Wei capital from 398 to 494; the Yungang caves were carved into the cliffs just west of it.' },

  // ---- Korea and Manchuria
  { id: 'wanggeom', at: [125.75, 39.02], names: [{ name: 'Wanggeom' }, { name: 'Lelang', from: -108, note: 'the seat of the Han commandery of Lelang' }, { name: 'Pyongyang', from: 313, note: 'Goguryeo takes the city, and makes it the capital in 427' }], spans: [[-300, null]], rank: 1, kind: 'city', modern: 'Pyongyang', note: 'The Gojoseon royal city on the Taedong, then for four centuries the Han and Wei outpost in Korea, and Goguryeo\'s capital from 427.' },
  { id: 'jolbon', at: [125.42, 41.32], names: [{ name: 'Jolbon' }], spans: [[-37, null]], rank: 3, kind: 'fort', modern: 'Huanren', note: "Goguryeo's first stronghold by tradition, a walled mountaintop above the Hun river." },
  { id: 'gungnae', at: [126.18, 41.13], names: [{ name: 'Gungnae' }], spans: [[3, null]], rank: 2, kind: 'city', modern: "Ji'an", note: "Goguryeo's capital from 3 CE by tradition until 427; the stele of King Gwanggaeto, raised in 414, still stands here." },
  { id: 'hwando', at: [126.12, 41.16], names: [{ name: 'Hwando' }], spans: [[198, null]], rank: 3, kind: 'fort', note: 'The mountain fortress above Gungnae, sacked by the Wei general Guanqiu Jian in 244 and by the Former Yan in 342.' },
  { id: 'wiryeseong', at: [127.12, 37.53], names: [{ name: 'Wiryeseong' }], spans: [[250, 475]], rank: 2, kind: 'city', modern: 'Seoul', note: 'The Baekje capital on the Han river; tradition dates it to 18 BCE, and the great earthen walls at Pungnap went up in the third century.' },
  { id: 'ungjin', at: [127.12, 36.46], names: [{ name: 'Ungjin' }], spans: [[475, null]], rank: 3, kind: 'city', modern: 'Gongju', note: "Baekje's refuge capital from 475 to 538, where the tomb of King Muryeong was found untouched in 1971." },
  { id: 'saro', at: [129.21, 35.83], names: [{ name: 'Saro' }], spans: [[-57, null]], rank: 2, kind: 'city', modern: 'Gyeongju', note: 'The seat of the Silla kings, whose tombs under great round mounds held crowns of gold hung with jade.' },
  { id: 'geumgwan', at: [128.88, 35.23], names: [{ name: 'Geumgwan' }], spans: [[-100, null]], rank: 3, kind: 'port', modern: 'Gimhae', note: 'The harbour kingdom at the mouth of the Nakdong that led the Gaya league, trading iron to the Wa and to Lelang.' },

  // ---- Japan
  { id: 'yoshinogari', at: [130.38, 33.33], names: [{ name: 'Yoshinogari' }], spans: [[-400, 300]], rank: 2, kind: 'site', note: 'A Yayoi town ringed by ditches and watchtowers, much like the stockaded settlements of the Wa that the Chinese histories describe.' },
  { id: 'makimuku', at: [135.84, 34.55], names: [{ name: 'Makimuku' }], spans: [[180, 350]], rank: 2, kind: 'site', note: "A large planned settlement at the foot of Mount Miwa, beside the Hashihaka tomb, which some scholars think was Himiko's." },
  { id: 'mozu', at: [135.49, 34.56], names: [{ name: 'Mozu' }], spans: [[400, null]], rank: 3, kind: 'site', modern: 'Sakai', note: 'The fifth-century tomb field of the Yamato kings near Osaka Bay; the Daisen mound is close to half a kilometre long.' },
  { id: 'inariyama', at: [139.48, 36.13], names: [{ name: 'Inariyama' }], spans: [[470, null]], rank: 3, kind: 'site', modern: 'Gyoda', note: 'A Kanto chief\'s tomb whose iron sword, inlaid in gold and dated 471, names the great king Wakatakeru.' },

  // ---- Vietnam and the mainland south-east
  { id: 'co-loa', at: [105.87, 21.11], names: [{ name: 'Cổ Loa' }], spans: [[-257, null]], rank: 2, kind: 'fort', modern: 'Hanoi', note: 'The spiral citadel of An Dương Vương, whose three rings of earthen ramparts still stand.' },
  { id: 'luy-lau', at: [106.07, 21.04], names: [{ name: 'Luy Lâu' }], spans: [[-111, null]], rank: 2, kind: 'city', modern: 'Thuận Thành', note: 'The seat of the Jiaozhi commandery, where Shi Xie governed for forty years and Buddhist monks were teaching by the second century.' },
  { id: 'simhapura', at: [108.23, 15.83], names: [{ name: 'Simhapura' }], spans: [[350, null]], rank: 3, kind: 'city', modern: 'Trà Kiệu', note: 'The Cham capital near the valley of Mỹ Sơn, where King Bhadravarman founded the first sanctuary to Shiva around 400.' },
  { id: 'oc-eo', at: [105.15, 10.25], names: [{ name: 'Óc Eo' }], spans: [[100, null]], rank: 2, kind: 'port', note: "Funan's port on the Gulf of Thailand, where Indian beads, Chinese mirrors and a gold medallion of Antoninus Pius have been dug up." },
  { id: 'angkor-borei', at: [104.98, 10.99], names: [{ name: 'Angkor Borei' }], spans: [[100, null]], rank: 3, kind: 'city', note: 'A walled town on the Mekong plain, joined to Óc Eo by a canal and perhaps a Funan capital.' },
  { id: 'beikthano', at: [95.38, 20.0], names: [{ name: 'Beikthano' }], spans: [[-200, 400]], rank: 3, kind: 'city', modern: 'Taungdwingyi', note: "'Vishnu city', one of the oldest Pyu walled towns, its brick walls enclosing palace, monasteries and fields." },
];

// ---------------------------------------------------------------- checks

export const checks: WorldCheck[] = [
  { year: -800, at: [108.74, 34.22], expect: 'western-zhou', why: 'Hao, the Zhou capital, before the flight east' },
  { year: -700, at: [118.35, 36.85], expect: 'qi', why: 'Linzi, capital of Qi' },
  { year: -480, at: [120.62, 31.32], expect: 'wu', why: 'the Wu capital, seven years before Yue destroyed it' },
  { year: -470, at: [120.62, 31.32], expect: 'yue', why: 'Goujian holds the old Wu capital' },
  { year: -320, at: [104.07, 30.66], expect: 'ba-shu', why: 'Shu, four years before the Qin conquest' },
  { year: -310, at: [104.07, 30.66], expect: 'qin-state', why: 'Chengdu, walled by Qin in 311' },
  { year: -280, at: [112.18, 30.42], expect: 'chu', why: 'Ying, two years before Bai Qi took it' },
  { year: -275, at: [112.18, 30.42], expect: 'qin-state', why: 'Ying, three years after the fall' },
  { year: -240, at: [114.45, 36.58], expect: 'zhao', why: 'Handan, still holding out' },
  { year: -220, at: [108.81, 34.39], expect: 'qin', why: "Xianyang, the First Emperor's capital" },
  { year: -200, at: [105.87, 21.11], expect: 'au-lac', why: 'Cổ Loa, before Nanyue took it' },
  { year: -150, at: [105.87, 21.11], expect: 'nanyue', why: 'the Red River delta under Nanyue' },
  { year: -120, at: [113.27, 23.13], expect: 'nanyue', why: 'Panyu, the Nanyue capital' },
  { year: -100, at: [113.27, 23.13], expect: 'han', why: 'Panyu, eleven years after the Han conquest' },
  { year: -150, at: [125.75, 39.02], expect: 'gojoseon', why: "Wanggeom, Wiman's capital" },
  { year: -100, at: [125.75, 39.02], expect: 'han', why: 'Lelang, eight years after the Han conquest' },
  { year: -50, at: [84.0, 39.5], expect: 'han', why: 'the Tarim under the Protector General' },
  { year: 41, at: [106.07, 21.04], expect: 'trung-sisters', why: 'Luy Lâu during the rising of the Trưng sisters' },
  { year: 100, at: [112.62, 34.72], expect: 'eastern-han', why: 'Luoyang, the Eastern Han capital' },
  { year: 250, at: [118.78, 32.05], expect: 'eastern-wu', why: 'Jianye, the Wu capital' },
  { year: -755, at: [107.15, 34.38], expect: 'qin-state', why: 'Duke Wen built his seat at the Qian-Wei confluence in 762' },
  { year: 224, at: [102.7, 25.0], expect: null, why: 'Yizhou commandery under Yong Kai, between Liu Bei\'s death and Zhuge Liang\'s southern campaign' },
  { year: 224, at: [99.16, 25.11], expect: 'shu-han', why: 'Yongchang, which Lü Kai held for Shu through the rising' },
  { year: 380, at: [108.87, 34.31], expect: 'former-qin', why: "Chang'an under Fu Jian, three years before the Fei river" },
  { year: 300, at: [105.15, 10.25], expect: 'funan', why: 'Óc Eo, the Funan port' },
  { year: 450, at: [113.3, 40.08], expect: 'northern-wei', why: 'Pingcheng, the Northern Wei capital' },
  { year: 330, at: [89.53, 42.85], expect: 'former-liang', why: 'Gaochang, three years after Zhang Jun made it a commandery' },
  { year: 430, at: [89.53, 42.85], expect: 'northern-liang', why: 'Gaochang under Juqu Mengxun, after the Western Liang fell' },
  { year: 450, at: [88.4, 39.1], expect: 'northern-wei', why: 'Shanshan, two years after the Wei sent Han Ba to rule it' },
  { year: 450, at: [129.21, 35.83], expect: 'silla', why: 'Saro, the Silla capital' },
  { year: 480, at: [135.84, 34.55], expect: 'yamato', why: 'the Nara basin, heart of Yamato' },
  { year: 476, at: [106.8, -6.6], expect: 'tarumanagara', why: "Ciaruteun, near Bogor, where Purnavarman's footprints are carved" },
  { year: 449, at: [106.8, -6.6], expect: 'austronesians', why: 'western Java, the year before the globe draws Tarumanagara' },
  { year: -500, at: [121.0, 23.8], expect: 'austronesians', why: 'Taiwan, where the Austronesian languages began' },
  { year: 300, at: [121.0, 16.0], expect: 'austronesians', why: 'northern Luzon' },
];
