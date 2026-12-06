import type { Coin } from '../../../rulers/types';
import { pigment } from '../../paint/pigments';

/**
 * a ruler's coin: a struck profile head with a beaded rim and a worn surface, drawn by code.
 *
 * the rulers list imports this on its own (40 to 64 px a coin), so it brings in no other kit
 * code: its paths and colours are its own, from the pigments table. the kit's 'coin' emblem
 * uses the same shapes with a pen, so the coin in a story matches the coin in the list.
 */

type Pt = readonly [number, number];

/** a coin's shapes in a 100 by 100 box: the flan, the relief, its details */
export interface CoinShapes {
  readonly flan: Path2D;
  readonly field: Path2D;
  readonly beads: readonly Pt[];
  /** everything raised: head, neck, hair, beard, crown */
  readonly relief: Path2D;
  readonly face: Path2D;
  readonly hair: Path2D | null;
  readonly beard: Path2D | null;
  readonly crown: Path2D | null;
  /** fine lines struck into the relief: locks of hair, the eye, the ear, leaves */
  readonly lines: Path2D;
  /** the lettering round the edge, as marks */
  readonly legend: Path2D;
  readonly seed: number;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rand(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// a smooth closed (or open) curve through points
function curve(pts: readonly Pt[], closed: boolean, path: Path2D = new Path2D()): Path2D {
  const n = pts.length;
  if (n < 2) return path;
  const get = (i: number) => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  path.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    path.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) path.closePath();
  return path;
}

function dot(x: number, y: number, r: number, path: Path2D): void {
  path.moveTo(x + r, y);
  path.arc(x, y, r, 0, Math.PI * 2);
  path.closePath();
}

/** the shapes of a coin, from its features */
export function coinShapes(coin: Coin): CoinShapes {
  const seed = hash(JSON.stringify(coin));
  const r = rand(seed);
  const woman = coin.woman === true;
  const age = coin.age ?? 'grown';
  const face = coin.face ?? (age === 'old' ? 'heavy' : 'lean');
  const nose = coin.nose ?? 'straight';
  // the head's frame: pivot (top of the neck) and scale, facing right as Roman coins mostly do
  // tall crowns (a crest, a trunk, rays) need the head a little smaller to stay inside the beads
  const tall = coin.crown === 'helmet' || coin.crown === 'elephant' || coin.crown === 'radiate';
  const k = tall ? 1.36 : 1.52;
  const ox = 47.4;
  const oy = tall ? 57 : 54;
  const P = (x: number, y: number): Pt => [ox + x * k, oy + y * k];
  const C = (pts: readonly Pt[], closed = true, path?: Path2D) => curve(pts.map(([x, y]) => P(x, y)), closed, path);

  // the flan: never quite round
  const flan = new Path2D();
  const rim: Pt[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const rr = 47 + (r() - 0.5) * 1.6;
    rim.push([50 + Math.cos(a) * rr, 50 + Math.sin(a) * rr]);
  }
  curve(rim, true, flan);
  const field = new Path2D();
  dot(50, 50, 40.5, field);
  const beads: Pt[] = [];
  const nb = 46;
  for (let i = 0; i < nb; i++) {
    const a = (i / nb) * Math.PI * 2;
    beads.push([50 + Math.cos(a) * 43.4, 50 + Math.sin(a) * 43.4]);
  }

  // the face in profile
  const noseP: Pt[] =
    nose === 'hooked'
      ? [
          [10.8, -9.4],
          [13.2, -7.6],
          [13.8, -4.8],
          [12.2, -3.8],
        ]
      : nose === 'snub'
        ? [
            [10.6, -9],
            [12, -6.6],
            [12.8, -5],
            [11.8, -4.2],
          ]
        : [
            [10.8, -9.4],
            [12.6, -6.8],
            [13.8, -4.8],
            [12.1, -4],
          ];
  const heavy = face === 'heavy';
  const round = face === 'round';
  const chin: Pt[] = woman
    ? [
        [10.2, 0.4],
        [10.4, 1.8],
        [8.6, 3.4],
      ]
    : age === 'old'
      ? [
          [10.2, 0.8],
          [10.8, 2.6],
          [9, 4.6],
        ]
      : [
          [10.3, 0.6],
          [11.1, 2.2],
          [9.4, 4],
        ];
  const jaw: Pt[] = heavy
    ? [
        [5, 6],
        [1, 4.4],
      ]
    : round
      ? [
          [5, 4.8],
          [0.8, 2.8],
        ]
      : [
          [5, 3.8],
          [0.8, 1.4],
        ];
  const neckW = heavy ? 1.25 : woman ? 0.85 : 1;
  // head and neck as one outline, so no line crosses the throat: the jaw is a struck line
  const bustPts: Pt[] = [
    [-6.6 * Math.min(1, neckW), 1.6],
    [-9, -3.5],
    [-10.4, -10],
    [-8.8, -16.8],
    [-3.6, -20.8],
    [3, -21.2],
    [8.2, -18.2],
    [10.6, -13.6],
    [11.2, -10.8],
    ...noseP,
    [11.3, -3.7],
    [11.8, -2.6],
    [11, -1.7],
    [11.5, -0.9],
    ...chin,
    [jaw[0][0] + 0.6, jaw[0][1] + 1.4],
    [5.4 * neckW, 9],
    [7.4 * neckW, 15.6],
    [-1, 18],
    [-9.4 * neckW, 15.6],
    [-8.6 * neckW, 8],
  ];
  const faceP = C(bustPts);

  const lines = new Path2D();
  // eye, brow, ear, mouth
  C(
    [
      [6.8, -9.2],
      [8.2, -9.8],
      [9.6, -9],
    ],
    false,
    lines,
  );
  C(
    [
      [6.4, -11.4],
      [8.6, -12],
      [10.4, -11.4],
    ],
    false,
    lines,
  );
  dot(...P(8.4, -9.1), 0.9, lines);
  C(
    [
      [9.6, -1.7],
      [11, -1.6],
    ],
    false,
    lines,
  );
  if (age === 'old' || heavy) {
    C(
      [
        [9.8, -5.6],
        [8.4, -2.6],
        [9, 0.6],
      ],
      false,
      lines,
    );
    C(
      [
        [6, 5],
        [2, 7],
        [-2, 7.4],
      ],
      false,
      lines,
    );
  }
  if (face === 'lean' && !woman)
    C(
      [
        [6.6, -6.4],
        [5.6, -3],
        [6.4, 0],
      ],
      false,
      lines,
    );

  // hair
  let hair: Path2D | null = null;
  // locks of hair: short comma strokes laid round the skull, inside the hair
  const lockLines = (reach = 1) => {
    const n = 15;
    for (let i = 0; i < n; i++) {
      const a = (-0.12 + (i / (n - 1)) * 1.05 * reach) * Math.PI;
      for (const rr of [8.6, 11.4]) {
        if (rr === 8.6 && (i < 2 || i > n - 3)) continue;
        const x = 1 - Math.cos(a) * rr * 0.96;
        const y = -10.6 - Math.sin(a) * rr;
        if (x > 9 && y > -14) continue;
        const tx = x + Math.sin(a) * 2.2 - Math.cos(a) * 0.8;
        const ty = y - Math.cos(a) * 2.2 + 0.6;
        C(
          [
            [x, y],
            [(x + tx) / 2 + 0.5, (y + ty) / 2 - 0.4],
            [tx, ty],
          ],
          false,
          lines,
        );
      }
    }
  };
  const ear = () =>
    C(
      [
        [0.6, -10.6],
        [-1.4, -9.6],
        [-1.1, -6.6],
        [0.4, -5.8],
      ],
      false,
      lines,
    );
  switch (coin.hair) {
    case 'short':
    case 'curls': {
      const pts: Pt[] = [];
      const n = coin.hair === 'curls' ? 16 : 11;
      for (let i = 0; i <= n; i++) {
        const a = -0.18 * Math.PI + (i / n) * 1.22 * Math.PI;
        const rr = (coin.hair === 'curls' ? 13.2 : 12.4) + (coin.hair === 'curls' && i % 2 ? 1.8 : 0);
        pts.push([1.2 - Math.cos(a) * rr * 0.96, -10.6 - Math.sin(a) * rr]);
      }
      hair = C([...pts.reverse(), [-7.8, -1.4], [-6.4, -7.6], [-3, -12.4], [1.6, -14.8], [6, -15.4], [9.6, -14]]);
      lockLines();
      ear();
      break;
    }
    case 'long':
      hair = C([
        [9.4, -16],
        [4.4, -21.8],
        [-3, -22.6],
        [-9.8, -18.6],
        [-12, -10],
        [-11.8, 0],
        [-11, 8.6],
        [-7, 10],
        [-5.4, 1],
        [-3, -6],
        [-1.4, -12],
        [3.4, -14.8],
        [9.2, -14],
      ]);
      lockLines();
      break;
    case 'bun':
      hair = C([
        [9.4, -15.6],
        [4.4, -21.4],
        [-3, -22.2],
        [-9.6, -18.4],
        [-14.6, -12],
        [-16, -5],
        [-12.6, -1],
        [-8.6, -3],
        [-5, 0],
        [-3, -6],
        [-1.4, -12],
        [3.4, -14.8],
        [9.2, -14],
      ]);
      lockLines();
      break;
    case 'veiled':
      hair = C([
        [9.4, -16.6],
        [4, -22.4],
        [-4, -23.6],
        [-11.6, -18],
        [-13.6, -6],
        [-14.6, 8],
        [-13, 17],
        [-6.6, 17],
        [-6, 6],
        [-4.6, -4],
        [0.2, -13.4],
        [6, -15.6],
      ]);
      C(
        [
          [5, -18.6],
          [-4, -19.6],
          [-10, -12],
          [-11, 10],
        ],
        false,
        lines,
      );
      break;
    case 'bald':
      hair = C([
        [-10, -12],
        [-10.6, -4],
        [-8.2, -1.2],
        [-6.4, -4],
        [-6.4, -9.6],
        [-3.6, -11.4],
      ]);
      ear();
      break;
    default:
      ear();
  }

  // beard
  let beard: Path2D | null = null;
  const tash = () =>
    C(
      [
        [11.8, -3.8],
        [12.4, -2.6],
        [11.8, -0.6],
        [10.4, -0.8],
        [10.6, -2.4],
        [9.8, -3.4],
      ],
      true,
      beard ?? undefined,
    );
  switch (coin.beard) {
    case 'short':
      beard = C([
        [11, 0.4],
        [11.8, 2.6],
        [10, 5.2],
        [5, 5.6],
        [0.4, 2.4],
        [-0.8, -3.4],
        [1, -4.6],
        [3, -1.6],
        [7, 0.2],
        [8.8, -0.9],
      ]);
      tash();
      break;
    case 'full':
      beard = C([
        [11.4, -1.4],
        [12.6, 2.8],
        [11.6, 7.4],
        [6, 9],
        [0.4, 5],
        [-0.8, -3.6],
        [1.2, -4.6],
        [3, -1],
        [7.2, -0.8],
        [9.6, -2.4],
      ]);
      tash();
      break;
    case 'philosopher':
      beard = C([
        [11.4, -1.4],
        [13, 4],
        [12.6, 11.6],
        [9.6, 16],
        [5, 12.6],
        [0.4, 6],
        [-0.8, -3.6],
        [1.2, -4.6],
        [3, -1],
        [9.6, -2.4],
      ]);
      tash();
      break;
    case 'stubble':
      beard = null;
      break;
    default:
      beard = null;
  }
  if (beard) {
    const rows = coin.beard === 'philosopher' ? 4 : coin.beard === 'full' ? 3 : 2;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < 4; i++) {
        const x = 2.4 + i * 2.3 + j * 0.6;
        const y = 0.6 + j * 2.8 + i * 0.4;
        C(
          [
            [x, y],
            [x + 0.9, y + 0.8],
            [x + 0.4, y + 1.9],
          ],
          false,
          lines,
        );
      }
  }
  // the line of the jaw, which the profile's edge does not show
  if (coin.beard === 'none' || coin.beard === 'stubble') C([chin[chin.length - 1], jaw[0], jaw[1]], false, lines);
  const stubble = new Path2D();
  if (coin.beard === 'stubble') {
    for (let i = 0; i < 26; i++) {
      const t = r();
      const x = 1 + t * 9.6;
      const y = -2 + r() * 5 + t * 2;
      dot(...P(x, y), 0.35, stubble);
    }
  }

  // crowns, wreaths, helmets and the beasts' scalps
  let crown: Path2D | null = null;
  const ties = (path: Path2D) => {
    C(
      [
        [-10.6, -9.6],
        [-13.6, -5],
        [-14.8, 0.6],
      ],
      false,
      lines,
    );
    curve(
      [
        [-10.6, -9.6],
        [-14, -5],
        [-15.2, 1],
        [-13.8, 1.4],
        [-12.6, -4.4],
        [-10, -8.8],
      ].map(([x, y]) => P(x, y)),
      true,
      path,
    );
    curve(
      [
        [-10.6, -9.6],
        [-12.2, -3],
        [-11.6, 3],
        [-10.2, 3],
        [-10.6, -3],
        [-9.6, -9],
      ].map(([x, y]) => P(x, y)),
      true,
      path,
    );
  };
  switch (coin.crown) {
    case 'laurel': {
      crown = new Path2D();
      for (let i = 0; i < 12; i++) {
        const a = (-0.1 + (i / 11) * 0.98) * Math.PI;
        const cx = 1 - Math.cos(a) * 12;
        const cy = -11.4 - Math.sin(a) * 10.8;
        const tx = cx - Math.sin(a) * 4.6 + 1.2;
        const ty = cy + Math.cos(a) * 1.8 - 2.6;
        const mx = (cx + tx) / 2;
        const my = (cy + ty) / 2;
        curve([P(cx, cy), P(mx + 1.1, my - 0.8), P(tx, ty), P(mx - 1.1, my + 0.8)], true, crown);
      }
      ties(crown);
      break;
    }
    case 'diadem':
    case 'pearls': {
      crown = new Path2D();
      curve(
        [
          [10.4, -15.6],
          [2, -18.4],
          [-9.4, -15.2],
          [-11, -11],
          [-9.6, -9.6],
          [-8.2, -13],
          [2, -15.8],
          [10.2, -13.4],
        ].map(([x, y]) => P(x, y)),
        true,
        crown,
      );
      ties(crown);
      if (coin.crown === 'pearls') for (let i = 0; i < 7; i++) dot(...P(9 - i * 3, -15.8 - Math.sin((i / 6) * Math.PI) * 1.8), 1.1, lines);
      break;
    }
    case 'radiate': {
      crown = new Path2D();
      for (let i = 0; i < 9; i++) {
        const a = (0.04 + (i / 8) * 0.8) * Math.PI;
        const b1 = P(1 - Math.cos(a - 0.08) * 11.4, -11.4 - Math.sin(a - 0.08) * 10.4);
        const b2 = P(1 - Math.cos(a + 0.08) * 11.4, -11.4 - Math.sin(a + 0.08) * 10.4);
        const tip = P(1 - Math.cos(a) * 19.6, -11.4 - Math.sin(a) * 18);
        crown.moveTo(...b1);
        crown.lineTo(...tip);
        crown.lineTo(...b2);
        crown.closePath();
      }
      curve(
        [
          [10.4, -15.6],
          [2, -18.4],
          [-9.4, -15.2],
          [-11, -11],
          [-9.6, -9.6],
          [-8.2, -13],
          [2, -15.8],
          [10.2, -13.4],
        ].map(([x, y]) => P(x, y)),
        true,
        crown,
      );
      ties(crown);
      break;
    }
    case 'helmet':
      crown = C([
        [11.6, -12.4],
        [11, -18],
        [5, -23.4],
        [-3, -24.6],
        [-10, -20.4],
        [-12.4, -12.6],
        [-13, -6],
        [-15.4, -3.4],
        [-12.6, -2.4],
        [-9, -5.6],
        [-6.2, -10],
        [1.6, -12.6],
        [11.2, -11],
      ]);
      C(
        [
          [7, -23],
          [8, -29],
          [2, -33.4],
          [-8, -32.6],
          [-15.6, -26],
          [-19.6, -14],
          [-16, -12],
          [-12.6, -20],
          [-6, -25.4],
          [2, -25.6],
        ],
        true,
        crown,
      );
      C(
        [
          [10.4, -15],
          [15.4, -14.4],
          [14, -12.4],
          [10, -12.6],
        ],
        true,
        crown,
      );
      for (let i = 0; i < 5; i++)
        C(
          [
            [4 - i * 3.6, -25.8],
            [1 - i * 4.4, -30 + i * 0.6],
            [-4 - i * 3.6, -26 + i * 2.6],
          ],
          false,
          lines,
        );
      break;
    case 'lion':
      // the lion's scalp of Herakles, its paws knotted at the throat
      crown = C([
        [11.6, -12.8],
        [15, -16.4],
        [13, -21.6],
        [6, -25.4],
        [-2, -26],
        [-10, -22],
        [-12.8, -13],
        [-14.4, -2],
        [-16.4, 9],
        [-11, 10.6],
        [-6.4, 2],
        [-5.4, -8],
        [-1, -13.4],
        [6, -14.4],
      ]);
      C(
        [
          [2, 9.6],
          [9, 9],
          [11, 12],
          [4, 13.4],
          [-2, 12],
        ],
        true,
        crown,
      );
      dot(...P(9, -19.6), 1, lines);
      for (let i = 0; i < 4; i++)
        C(
          [
            [-11 + i, -16 + i * 6],
            [-13.4 + i, -12 + i * 6],
          ],
          false,
          lines,
        );
      break;
    case 'elephant':
      // the elephant's scalp Alexander wears on Ptolemy's coins: trunk raised, tusk, the ear
      crown = C([
        [10.6, -14.6],
        [14.4, -19],
        [15.6, -26],
        [13.4, -32],
        [10, -33.4],
        [11.6, -29],
        [11.4, -24.4],
        [7.4, -22.6],
        [-2, -23.6],
        [-10, -20],
        [-12.6, -12],
        [-12, -4],
        [-7.4, -6],
        [-3.6, -13],
        [4, -15.6],
      ]);
      C(
        [
          [-1, -18],
          [-9.6, -20],
          [-15, -12],
          [-14, 2],
          [-8, 6],
          [-6.4, -4],
          [-3, -12],
        ],
        true,
        crown,
      );
      C(
        [
          [12, -21],
          [18.6, -17.4],
          [19.6, -15.6],
          [12.6, -18.6],
        ],
        true,
        crown,
      );
      C(
        [
          [-2, -16],
          [-8, -16],
          [-12, -10],
          [-11, -2],
        ],
        false,
        lines,
      );
      break;
    case 'crown': {
      crown = C([
        [10.4, -13.6],
        [10.8, -21],
        [-10, -19.8],
        [-10.6, -12.6],
        [0, -14.8],
      ]);
      C(
        [
          [-0.6, -21],
          [-0.6, -27],
          [-3.2, -24.6],
          [2, -24.6],
        ],
        false,
        lines,
      );
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) dot(...P(-1 - i * 2.4, -11.6 + j * 2.8), 0.95, crown);
      for (let i = 0; i < 4; i++) dot(...P(7.6 - i * 5.2, -17.2), 1.2, lines);
      break;
    }
    default:
      break;
  }

  const relief = new Path2D();
  relief.addPath(faceP);
  if (hair) relief.addPath(hair);
  if (beard) relief.addPath(beard);
  if (crown) relief.addPath(crown);

  // the lettering round the rim, as struck marks: groups like words, the bottom left clear
  const legend = new Path2D();
  let a = Math.PI * 0.62;
  const end = Math.PI * 2.38;
  while (a < end) {
    const word = 3 + Math.floor(r() * 5);
    for (let i = 0; i < word && a < end; i++) {
      const x0 = 50 + Math.cos(a) * 34.4;
      const y0 = 50 + Math.sin(a) * 34.4;
      const x1 = 50 + Math.cos(a) * 38.6;
      const y1 = 50 + Math.sin(a) * 38.6;
      legend.moveTo(x0, y0);
      legend.lineTo(x1, y1);
      if (r() > 0.55) {
        const b = a + 0.035;
        legend.lineTo(50 + Math.cos(b) * 38.6, 50 + Math.sin(b) * 38.6);
      }
      a += 0.07;
    }
    a += 0.1;
  }

  lines.addPath(stubble);
  return { flan, field, beads, relief, face: faceP, hair, beard, crown, lines, legend, seed };
}

const METALS = {
  gold: { base: 'gold', dark: 'gold-dark', light: 'flame', deep: 'umber' },
  silver: { base: 'silver', dark: 'iron', light: 'snow', deep: 'smoke' },
  bronze: { base: 'bronze', dark: 'umber', light: 'terracotta-light', deep: 'mud' },
} as const;

/**
 * a coin at px by px, its top left at the context's origin. grey: flat and grey, for the rulers
 * who did little (the list's grey rows)
 */
export function drawCoinPortrait(ctx: CanvasRenderingContext2D, px: number, coin: Coin, o?: { readonly grey?: boolean }): void {
  const sh = coinShapes(coin);
  const grey = o?.grey === true;
  const m = METALS[coin.metal ?? 'gold'];
  const base = pigment(grey ? 'ash' : m.base);
  const dark = pigment(grey ? 'smoke' : m.dark);
  const light = pigment(grey ? 'marble-shadow' : m.light);
  const deep = pigment(grey ? 'smoke' : m.deep);
  const k = px / 100;
  // lines stay at least about a pixel wide when the coin is small
  const lw = (w: number) => Math.max(w, 0.9 / k);
  ctx.save();
  ctx.scale(k, k);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // the flan's edge, then its face, lit from the top left
  ctx.save();
  ctx.translate(0.8, 1.2);
  ctx.globalAlpha = grey ? 0.25 : 0.45;
  ctx.fillStyle = deep;
  ctx.fill(sh.flan);
  ctx.restore();
  if (grey) {
    ctx.fillStyle = base;
    ctx.fill(sh.flan);
  } else {
    const g = ctx.createRadialGradient(36, 30, 4, 50, 50, 52);
    g.addColorStop(0, light);
    g.addColorStop(0.45, base);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.fill(sh.flan);
  }
  // the field sits a little lower than the rim
  ctx.save();
  ctx.globalAlpha = grey ? 0.12 : 0.22;
  ctx.fillStyle = dark;
  ctx.fill(sh.field);
  ctx.restore();

  // the beaded border
  const beadR = 1.75;
  for (const [x, y] of sh.beads) {
    if (!grey) {
      ctx.fillStyle = deep;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(x + 0.45, y + 0.55, beadR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = grey ? light : base;
    ctx.beginPath();
    ctx.arc(x, y, beadR, 0, Math.PI * 2);
    ctx.fill();
    if (!grey) {
      ctx.fillStyle = light;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(x - 0.5, y - 0.6, beadR * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // the legend, struck in
  ctx.strokeStyle = grey ? dark : deep;
  ctx.globalAlpha = (grey ? 0.35 : 0.5) * Math.min(1, Math.max(0.35, (px - 24) / 50));
  ctx.lineWidth = lw(1.05);
  ctx.stroke(sh.legend);
  ctx.globalAlpha = 1;

  // the relief: its shadow, its lit edge, then the metal of the head
  if (!grey) {
    ctx.save();
    ctx.translate(1.5, 1.7);
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = deep;
    ctx.fill(sh.relief, 'nonzero');
    ctx.restore();
    ctx.save();
    ctx.translate(-0.9, -1);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = light;
    ctx.fill(sh.relief, 'nonzero');
    ctx.restore();
  }
  // the relief's edge, stroked under its fill so only the outer half shows: one clean outline
  // round head and neck together
  ctx.save();
  ctx.strokeStyle = grey ? dark : deep;
  ctx.globalAlpha = grey ? 0.7 : 0.75;
  ctx.lineWidth = lw(1.6);
  ctx.stroke(sh.relief);
  ctx.restore();
  if (!grey) {
    const g = ctx.createLinearGradient(30, 20, 70, 85);
    g.addColorStop(0, light);
    g.addColorStop(0.35, base);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = light;
  }
  ctx.fill(sh.relief, 'nonzero');
  // hair, beard and crown a shade apart from the face, so they read at 40 px
  ctx.save();
  ctx.globalAlpha = grey ? 0.28 : 0.3;
  ctx.fillStyle = dark;
  if (sh.hair) ctx.fill(sh.hair);
  if (sh.beard) ctx.fill(sh.beard);
  ctx.restore();
  if (sh.crown) {
    ctx.save();
    ctx.globalAlpha = grey ? 0.35 : 0.45;
    ctx.fillStyle = grey ? dark : light;
    ctx.fill(sh.crown);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = grey ? dark : deep;
    ctx.lineWidth = lw(0.7);
    ctx.stroke(sh.crown);
    ctx.restore();
  }
  // hair and beard edged where they meet the face; the fine lines fade on a small coin,
  // where they would only be noise
  const fine = Math.min(1, Math.max(0.3, (px - 30) / 50));
  ctx.strokeStyle = grey ? dark : deep;
  ctx.globalAlpha = (grey ? 0.5 : 0.55) * (0.5 + fine * 0.5);
  ctx.lineWidth = lw(0.7);
  if (sh.hair) ctx.stroke(sh.hair);
  if (sh.beard) ctx.stroke(sh.beard);
  ctx.globalAlpha = (grey ? 0.6 : 0.75) * fine;
  ctx.lineWidth = Math.max(0.8, 0.7 / k);
  ctx.stroke(sh.lines);
  ctx.globalAlpha = 1;

  // wear: the high points rubbed bright, small knocks and a scratch or two
  if (!grey) {
    const r = rand(sh.seed ^ 0x5bd1e995);
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.ellipse(56, 46, 6, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(44, 28, 6.4, 3.4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = deep;
    for (let i = 0; i < 18; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * 41;
      ctx.beginPath();
      ctx.arc(50 + Math.cos(a) * d, 50 + Math.sin(a) * d, 0.3 + r() * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = deep;
    ctx.lineWidth = lw(0.5);
    for (let i = 0; i < 2; i++) {
      const x = 22 + r() * 56;
      const y = 22 + r() * 56;
      const a = r() * Math.PI;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * (6 + r() * 8), y + Math.sin(a) * (6 + r() * 8));
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
