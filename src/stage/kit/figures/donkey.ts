import type { KitArt, Pen } from '../types';
import { drawBeast, gaitPose, neckHead, standPose, type BeastBody, type BeastDef, type BeastPose, type Gait, type LegDef } from './beasts';
import { circle, curve, mix, oval, poly, smooth, strip, type P, type Q } from './geom';

/**
 * the donkey and the mule, the beasts every road in the empire was walked with: two stories had to
 * draw their own (Augustus's Victor, Philip's donkey laden with gold), so here they are for every
 * story. the long ears are the whole point; the mule is the same beast on a horse's legs.
 */

function leg(root: P, upper: number, lower: number, pastern: number, front: boolean, r: readonly [number, number, number, number], restX: number): LegDef {
  return { root, upper, lower, pastern, bend: front ? -1 : 1, r, foot: 'hoof', restX, front };
}

const BODY: BeastBody = {
  centre: [0, -88],
  legs: [
    leg([-38, -78], 36, 30, 12, false, [12, 4.2, 2.9, 3.6], -40),
    leg([36, -76], 33, 30, 12, true, [8.6, 4, 2.9, 3.6], 38),
    leg([-38, -78], 36, 30, 12, false, [12, 4.2, 2.9, 3.6], -40),
    leg([36, -76], 33, 30, 12, true, [8.6, 4, 2.9, 3.6], 38),
  ],
};

const DONKEY: BeastDef = {
  body: BODY,
  // a straight back that never quite dips, the croup higher than the withers, a round belly
  outline: [
    [38, -113],
    [14, -107],
    [-12, -106],
    [-34, -110],
    [-48, -107],
    [-57, -95],
    [-57, -80],
    [-47, -67],
    [-26, -62],
    [0, -58],
    [22, -60],
    [38, -66],
    [49, -78],
    [51, -94],
    [47, -108],
  ],
  neckPivot: [42, -104],
  // thick and carried low and forward, the mane cropped upright
  neck: [
    [-12, -10],
    [4, -18],
    [20, -24],
    [31, -27],
    [39, -15],
    [28, 2],
    [12, 14],
    [-6, 13],
  ],
  poll: [30, -24],
  // a long, heavy head
  head: [
    [-6, -5],
    [6, -6],
    [20, 0],
    [32, 10],
    [40, 19],
    [43, 27],
    [37, 32],
    [25, 29],
    [12, 21],
    [-2, 13],
    [-8, 4],
  ],
  role: 'beast',
  tail: { root: [-55, -102], len: 46, w: [3.4, 2.6, 2.2, 2], up: -8, tuft: true },
  eye: [9, 4],
};

const WALK: Gait = { duty: 0.62, stride: 48, lift: 10, offsets: [0, 0.25, 0.5, 0.75], bob: 1.4, pitch: 0.8 };

type Load = 'none' | 'panniers' | 'pack' | 'saddle';

function draw(pen: Pen, pose: BeastPose, o: { load: Load; bray: number; mule: boolean }): void {
  const { neckXf } = neckHead(DONKEY, pose);
  const colour = pen.paint.mode === 'flat' || pen.paint.mode === 'painted';
  drawBeast(pen, DONKEY, pose, {
    afterBody: (xf, headXf) => {
      // the dark stripe down the back and across the shoulders that most donkeys carry
      if (colour && !o.mule) {
        pen.part(strip([xf([40, -111]), xf([10, -106]), xf([-20, -106]), xf([-46, -106])], [2.4, 2.6, 2.6, 2]), 'dark', { alpha: 0.35 });
        pen.part(strip([xf([40, -110]), xf([43, -96]), xf([45, -84])], [2.4, 2, 1.2]), 'dark', { alpha: 0.3 });
      }
      // the mane cropped short and upright along the neck's crest
      const mane = new Path2D();
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const b = mix(neckXf([-10, -11]), neckXf([29, -26]), t);
        const tip = mix(neckXf([-12, -17]), neckXf([26, -33]), t);
        strip([b, tip], [3, 1.4], mane);
      }
      pen.part(mane, 'hair');
      // the ears, long and set high: the far one first and a little back
      const earLen = o.mule ? 0.8 : 1;
      const ear = (dx: number, lean: number) => {
        const base: [number, number] = [-2 + dx, -3];
        const tip: [number, number] = [-6 + dx - lean, -3 - 28 * earLen];
        return smooth([headXf(base), headXf([base[0] - 4.6, base[1] - 10 * earLen]), headXf([tip[0] - 1, tip[1] + 2]), headXf(tip), headXf([tip[0] + 3.2, tip[1] + 4]), headXf([base[0] + 5, base[1] - 8 * earLen]), headXf([base[0] + 4.4, base[1]])]);
      };
      const far = ear(7, 7);
      pen.part(far, 'beast');
      if (colour) pen.part(far, 'dark', { alpha: 0.22 });
      // the head again over the far ear
      const head = smooth(DONKEY.head.map((q) => headXf(q)));
      pen.part(head, 'beast');
      const near = ear(0, 0);
      pen.part(near, 'beast');
      if (colour) {
        // the dark tips and the pale inside of the near ear
        pen.part(smooth([headXf([-7, -27 * earLen]), headXf([-6, -31 * earLen]), headXf([-3, -27 * earLen])]), 'dark', { alpha: 0.6 });
        pen.part(smooth([headXf([0, -6]), headXf([-3, -16 * earLen]), headXf([-4, -22 * earLen]), headXf([1, -14 * earLen])]), 'pale', { alpha: 0.5 });
      }
      // the pale muzzle and belly, the ring round the eye
      if (pen.paint.mode !== 'silhouette') {
        pen.part(smooth([headXf([28, 14]), headXf([40, 18]), headXf([43, 27]), headXf([37, 32]), headXf([25, 29]), headXf([24, 20])]), 'pale');
        pen.part(circle(...headXf([9, 4]), 3.4), 'pale');
      }
      pen.part(circle(...headXf([9, 4]), 1.9), 'dark');
      pen.part(oval(...headXf([38, 22]), 1.6, 1, 30), 'dark');
      if (o.bray > 0) {
        // the jaw drops and the lips draw back: the bray
        pen.part(smooth([headXf([42, 26]), headXf([30, 30]), headXf([26, 38]), headXf([36, 41]), headXf([44, 34])]), 'dark');
        pen.part(poly([headXf([40, 27]), headXf([44, 29]), headXf([41, 31])]), 'pale');
      } else pen.line(curve([headXf([42, 28]), headXf([34, 30]), headXf([28, 29])]), { w: 0.8, alpha: 0.6 });
      if (pen.paint.mode !== 'line') pen.line(head, { w: 1, alpha: 0.35 });
      if (colour) pen.part(smooth([xf([-40, -70]), xf([-20, -63]), xf([10, -60]), xf([30, -64]), xf([10, -66]), xf([-20, -67])]), 'pale', { alpha: 0.25 });
      load(pen, xf, o.load);
    },
  });
}

function load(pen: Pen, xf: (p: P) => P, kind: Load): void {
  if (kind === 'none') return;
  const ink = pen.paint.mode !== 'silhouette';
  if (kind === 'saddle') {
    // a saddle cloth with a fringe and the girth under the belly
    const cloth = smooth([xf([30, -112]), xf([-26, -110]), [...xf([-30, -82]), 1] as Q, [...xf([28, -84]), 1] as Q]);
    pen.part(cloth, 'cloth');
    if (ink) pen.line(cloth, { w: 0.8, alpha: 0.6 });
    pen.part(strip([xf([-29, -82]), xf([28, -84])], [2, 2]), 'accent');
    pen.part(strip([xf([20, -108]), xf([22, -60])], [3, 3]), 'leather');
    return;
  }
  // the pack saddle's wooden frame on the back, the girth under the belly
  pen.part(strip([xf([20, -108]), xf([21, -60])], [3, 3]), 'leather');
  if (kind === 'panniers') {
    // the far basket shows above the back, the near one hangs at the flank
    const farB = smooth([xf([20, -128]), xf([-24, -126]), [...xf([-22, -108]), 1] as Q, [...xf([18, -110]), 1] as Q]);
    pen.part(farB, 'wood');
    pen.part(farB, 'dark', { alpha: 0.25 });
    const nearB = smooth([xf([24, -116]), xf([-28, -114]), xf([-30, -96]), [...xf([-24, -78]), 1] as Q, [...xf([18, -80]), 1] as Q, xf([26, -98])]);
    pen.part(nearB, 'wood');
    if (ink) {
      // the weave: rows and ribs
      const w = new Path2D();
      for (let i = 1; i < 4; i++) curve([xf([25 - i * 0.4, -116 + i * 9]), xf([0, -114 + i * 9.6]), xf([-29 + i * 0.6, -114 + i * 9])], w);
      for (let i = 1; i < 6; i++) curve([xf([24 - i * 9, -114]), xf([22 - i * 8.6, -80])], w);
      pen.line(w, { w: 0.6, alpha: 0.45 });
      pen.line(nearB, { w: 0.9, alpha: 0.6 });
    }
    // what is in them: a heap showing over the rim
    pen.part(smooth([xf([22, -117]), xf([12, -126]), xf([-4, -128]), xf([-20, -124]), xf([-27, -115])]), 'plant');
    pen.part(strip([xf([-2, -132]), xf([-2, -110])], [2.4, 2.4]), 'rope');
    return;
  }
  // a pack: two sacks across the back, roped on
  const s1 = smooth([xf([30, -112]), xf([18, -132]), xf([0, -134]), xf([-6, -120]), xf([-4, -96]), xf([28, -94])]);
  const s2 = smooth([xf([-2, -110]), xf([-12, -134]), xf([-32, -132]), xf([-42, -118]), xf([-36, -94]), xf([-4, -96])]);
  pen.part(s2, 'cloth2');
  if (ink) pen.line(s2, { w: 0.8, alpha: 0.6 });
  pen.part(s1, 'cloth2');
  if (ink) pen.line(s1, { w: 0.8, alpha: 0.6 });
  const rope = new Path2D();
  strip([xf([12, -132]), xf([14, -92])], [1.8, 1.8], rope);
  strip([xf([-22, -132]), xf([-20, -92])], [1.8, 1.8], rope);
  pen.part(rope, 'rope');
}

function inBox(pen: Pen, h: number, aspect: number, s: number, f: () => void): void {
  const ctx = pen.ctx;
  ctx.save();
  // a hoof is drawn a little below the foot's point: lift it onto the ground line
  ctx.translate(0.5 * aspect * 100, 100);
  ctx.scale(s / h, s / h);
  ctx.translate(0, -3.6);
  f();
  ctx.restore();
}

function art(id: string, h: number, s: number, mule: boolean, about: string): KitArt {
  return {
    id,
    kind: 'animal',
    h,
    aspect: 1.36,
    anchor: [0.5, 1],
    poses: { stand: 1, walk: 8, bray: 1 },
    options: { load: ['none', 'panniers', 'pack', 'saddle'] },
    about,
    draw(pen, o) {
      const kind = (['none', 'panniers', 'pack', 'saddle'] as const).find((k) => k === o.v.load) ?? 'none';
      inBox(pen, h, 1.36, s, () => {
        const ph = o.frames > 0 ? o.frame / o.frames : 0;
        const pose =
          o.pose === 'walk'
            ? gaitPose(BODY, WALK, ph, { flow: 0.15 })
            : o.pose === 'bray'
              ? standPose(BODY, { neck: -18, head: -34 })
              : standPose(BODY);
        draw(pen, pose, { load: kind, bray: o.pose === 'bray' ? 1 : 0, mule });
      });
    },
  };
}

export const DONKEY_ART = art(
  'donkey',
  1.75,
  1,
  false,
  'a donkey: the long ears, the cropped mane, the dark cross on the back; load hangs panniers, a pack of sacks or a saddle cloth on him; bray throws the head up and opens the mouth',
);

export const MULE_ART = art(
  'mule',
  2.25,
  1.28,
  true,
  "a mule, a donkey's ears on a horse's frame: the army's baggage beast (Marius's soldiers were called his mules); load as the donkey's",
);
