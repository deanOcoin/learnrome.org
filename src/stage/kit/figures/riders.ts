import type { KitArt, Pen } from '../types';
import { drawElephant, elephantPose, horseLook, CAMEL_DEF, camelPose } from './animals';
import { bodyXf, drawBeast, drawHorse, horsePose, type BeastPose, type HorseLook } from './beasts';
import { drawFigure, type Look } from './body';
import { circle, curve, mix, poly, rng, smooth, strip, type P } from './geom';
import { riderLook } from './people';
import { dims, solve, type ArmSpec, type Grip, type Kit, type Limb, type Pose } from './puppet';

/**
 * riders, drawn with their mounts as one: the rider's far leg behind the horse, the horse, then
 * the rider. the rider's hips sit in the saddle wherever the horse's gait puts it, and the
 * hands hold the reins at the horse's mouth or what the rider fights with.
 */

type V = Readonly<Record<string, string | number | boolean>>;
type Rnd = () => number;

function inBox(pen: Pen, h: number, aspect: number, anchor: readonly [number, number], draw: () => void): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(anchor[0] * aspect * 100, anchor[1] * 100);
  ctx.scale(1 / h, 1 / h);
  draw();
  ctx.restore();
}

/** what a rider does with his hands, pose by pose */
type Hands = 'reins' | 'spear' | 'lance' | 'sword' | 'bow' | 'salute';

interface RiderPlan {
  readonly look: Look;
  readonly hands: Hands;
}

const leg = (a: number, b: number, c: number): Limb => ({ a, b, c });

/** a seated pose on a mount: hips at the seat, legs down its sides */
function ridePose(name: string, frame: number, frames: number, seat: P, s: number, pitch: number, plan: RiderPlan, reins: P, kit: Kit): Pose {
  const ph = frames > 0 ? frame / frames : 0;
  const gallop = name === 'gallop' || name === 'run';
  const rear = name === 'rear';
  // rearing, the rider keeps upright and forward, clear of the horse's flung-up neck
  const lean = rear ? 6 : gallop ? 16 + Math.sin(ph * Math.PI * 2) * 2 : name === 'walk' ? 3 : 1;
  const thigh = 62 + pitch * 0.6;
  const legs: [Limb, Limb] = [leg(thigh, thigh - 76, 24), leg(thigh - 4, thigh - 80, 24)];
  const reinsNear: ArmSpec = { world: reins, c: 100 };
  const reinsFar: ArmSpec = { world: [reins[0] + 4, reins[1] + 2], c: 100 };
  let near: ArmSpec = reinsNear;
  let far: ArmSpec = reinsFar;
  let grips: [Grip, Grip] = ['fist', 'fist'];
  let items: [number | null, number | null] = [null, null];
  switch (plan.hands) {
    case 'spear':
      near = gallop || rear ? { to: [10, -64], c: 200, bend: -1 } : { to: [16, -24], c: 90 };
      items = [gallop || rear ? 100 : 176, null];
      break;
    case 'lance':
      if (gallop || rear) {
        // the long lance couched in both hands
        near = { to: [-2, -30], c: 90 };
        far = { to: [40, -36], c: 90 };
        items = [96, null];
      } else {
        near = { to: [16, -24], c: 90 };
        items = [178, null];
      }
      break;
    case 'sword':
      if (rear || gallop) {
        near = { to: [16, -80], c: 175 };
        items = [rear ? 150 : 140, null];
      } else {
        near = { to: [14, -12], c: 40 };
        items = [40, null];
      }
      break;
    case 'bow':
      if (gallop) {
        far = { to: [40, -48], c: 90 };
        near = { to: [2, -58], c: 110 };
        items = [90, 180];
      } else {
        far = { to: [16, -16], c: 40 };
        items = [null, 186];
      }
      break;
    case 'salute':
      // the Capitoline Marcus: the right arm held out, palm down, over the crowd
      near = { a: 102, b: 96, c: 96 };
      grips = ['flat', 'fist'];
      break;
    default:
      break;
  }
  return {
    lean: lean + (rear ? 0 : pitch * 0.3),
    neck: 0,
    head: gallop ? -12 : -4,
    legs,
    arms: [near, far],
    grips: plan.hands === 'salute' ? grips : (['fist', 'fist'] as [Grip, Grip]),
    items: kit.near === 'none' && plan.hands !== 'bow' ? [null, items[1]] : items,
    ground: [seat[0] / s, seat[1] / s],
    lift: 0,
    flow: gallop ? 0.85 : rear ? 0.5 : name === 'walk' ? 0.25 : 0.05,
    phase: ph,
  };
}

interface RiderDef {
  readonly id: string;
  readonly about: string;
  readonly options?: KitArt['options'];
  readonly plan: (v: V, r: Rnd, pose: string) => RiderPlan & { readonly horse: HorseLook; readonly back?: boolean };
}

/** a rider on a horse, as one drawing: stand, walk 8, gallop 8, rear 4 */
function horseRider(def: RiderDef): KitArt {
  const h = 3.6;
  const aspect = 1.1;
  const anchor: readonly [number, number] = [0.48, 1];
  return {
    id: def.id,
    kind: 'rider',
    h,
    aspect,
    anchor,
    poses: { stand: 1, walk: 8, gallop: 8, rear: 4 },
    options: def.options,
    about: def.about,
    draw(pen, o) {
      inBox(pen, h, aspect, anchor, () => {
        const r = rng(o.seed * 4111 + def.id.length * 97 + 5);
        const plan = def.plan(o.v, r, o.pose);
        let hp: BeastPose = horsePose(o.pose, o.frame, o.frames);
        if (plan.hands === 'salute' && o.pose === 'stand') {
          // the statue's horse lifts its near fore
          const feet = hp.feet.map((f, i) => (i === 1 ? { at: [f.at[0] + 18, -26] as P, pa: -20 } : f));
          hp = { ...hp, feet, neck: -6, head: 4 };
        }
        const hd = drawHorse(pen, hp, plan.horse, 'far');
        const d = dims(plan.look.build);
        const kit = plan.look.kit;
        const reins = mix(hd.bit, hd.withers, 0.62);
        const pose = ridePose(o.pose, o.frame, o.frames, [hd.seat[0], hd.seat[1] + 4], d.s, hp.pitch, plan, [reins[0] - 6, reins[1] - 4], kit);
        const body = solve(pose, d);
        const px = 1 / (pen.u / h);
        const ctx = pen.ctx;
        if (plan.back) {
          // the Parthian shot: the rider turned in the saddle to loose behind him
          ctx.save();
          ctx.translate(hd.seat[0], 0);
          ctx.scale(-1, 1);
          ctx.translate(-hd.seat[0], 0);
          drawFigure(pen, body, plan.look, px, 'far-leg');
          ctx.restore();
        } else drawFigure(pen, body, plan.look, px, 'far-leg');
        drawHorse(pen, hp, plan.horse, 'body');
        // the reins, from the bit to the hands
        if (plan.hands !== 'bow' || o.pose !== 'gallop') {
          const rp = new Path2D();
          rp.moveTo(...hd.bit);
          rp.quadraticCurveTo((hd.bit[0] + body.arms[0].fist[0]) / 2, Math.max(hd.bit[1], body.arms[0].fist[1]) + 6, ...body.arms[1].fist);
          pen.line(rp, { w: Math.max(1.4, px * 1.1), alpha: 0.95 });
        }
        if (plan.back) {
          ctx.save();
          ctx.translate(hd.seat[0], 0);
          ctx.scale(-1, 1);
          ctx.translate(-hd.seat[0], 0);
          drawFigure(pen, body, plan.look, px, 'rest');
          ctx.restore();
        } else drawFigure(pen, body, plan.look, px, 'rest');
        drawHorse(pen, hp, plan.horse, 'near');
      });
    },
  };
}

const RIDERS_ON_HORSES: readonly RiderDef[] = [
  {
    id: 'cavalry',
    about: 'a Roman cavalryman: helmet and mail, the flat oval shield, a spear; his horse in a saddle cloth',
    options: { colour: ['bay', 'black', 'white', 'grey'] },
    plan: (v, r) => ({
      hands: 'spear',
      horse: { ...horseLook(v), tack: { cloth: 'cloak', saddle: true } },
      look: riderLook(r, {
        head: 'gallic',
        crest: 'plume',
        crestRole: 'accent',
        armour: 'mail',
        topRole: 'cloak',
        hem: 0.7,
        trousers: 'cloth2',
        feet: 'boot',
        cloak: { kind: 'cape', role: 'cloak', len: 60 },
        shield: 'flat-oval',
        shieldRole: 'accent',
        emblem: 'none',
        kit: { near: 'spear', far: 'shield', shieldOut: 20 },
      }),
    }),
  },
  {
    id: 'companion',
    about: "a Companion of Macedon: Boeotian helmet, linen cuirass, the cloak and the long lance; option alexander, the white-plumed helmet on black Bucephalus with his white star",
    options: { alexander: [false, true] },
    plan: (v, r, pose) => {
      const alex = v.alexander === true;
      return {
        hands: alex && (pose === 'rear' || pose === 'gallop') ? 'sword' : 'lance',
        horse: alex ? { ...horseLook({ colour: 'black' }), star: true, tack: { cloth: 'accent', saddle: false } } : { ...horseLook(v), tack: { cloth: 'pale', saddle: false } },
        look: riderLook(r, {
          build: { tall: 1, broad: 1.02, belly: 0, woman: false, child: false },
          head: alex ? 'phrygian' : 'boeotian',
          headRole: 'gold',
          crest: alex ? 'two' : 'none',
          crestRole: 'pale',
          hair: alex ? 'long' : 'short',
          beard: alex ? 'none' : 'short',
          armour: 'linen',
          armourRole: 'pale',
          pteruges: 'pale',
          top: 'tunic',
          topRole: alex ? 'accent' : 'cloth',
          hem: 0.5,
          cloak: { kind: 'chlamys', role: alex ? 'accent' : 'cloak', len: 60 },
          feet: 'boot',
          kit: { near: alex && (pose === 'rear' || pose === 'gallop') ? 'sword' : 'lance', far: 'none' },
        }),
      };
    },
  },
  {
    id: 'cataphract',
    about: 'a cataphract: rider and horse armoured in scales, the rider masked, the long lance in both hands',
    plan: (_v, r) => ({
      hands: 'lance',
      horse: { ...horseLook({ colour: 'grey' }), armour: true, tack: { cloth: 'cloth2', saddle: true } },
      look: riderLook(r, {
        head: 'conical',
        headRole: 'metal',
        crest: 'none',
        armour: 'scale',
        sleeves: 2,
        manica: 'near',
        trousers: 'metal',
        topRole: 'cloth2',
        hem: 0.9,
        feet: 'boot',
        feetRole: 'metal',
        kit: { near: 'lance', far: 'none' },
      }),
    }),
  },
  {
    id: 'horse-archer',
    about: 'a horse archer of the steppe or of Parthia, shooting at the gallop; option shot back, the Parthian shot over the horse\'s tail',
    options: { shot: ['forward', 'back'], colour: ['grey', 'bay', 'black', 'white'] },
    plan: (v, r, pose) => ({
      hands: 'bow',
      back: v.shot === 'back' && pose === 'gallop',
      horse: { ...horseLook({ colour: typeof v.colour === 'string' ? v.colour : 'grey' }), tack: { cloth: 'cloth2', saddle: true } },
      look: riderLook(r, {
        head: 'fur',
        headRole: 'leather',
        hair: 'long',
        beard: 'moustache',
        top: 'coat',
        topRole: 'cloth',
        hem: 0.9,
        sleeves: 2,
        trousers: 'cloth2',
        belt: 'plain',
        feet: 'boot',
        extras: ['quiver'],
        kit: { near: 'bow', far: 'bow' },
      }),
    }),
  },
  {
    id: 'rider-emperor',
    about: "an emperor on horseback as the Capitoline Marcus Aurelius rides: bearded, cloaked, his right arm held out over the people",
    options: { beard: ['full', 'short', 'none'], crown: ['none', 'laurel'] },
    plan: (v, r, pose) => ({
      hands: pose === 'stand' || pose === 'walk' ? 'salute' : 'sword',
      horse: { ...horseLook({ colour: 'bay' }), tack: { cloth: 'cloth', saddle: false } },
      look: riderLook(r, {
        build: { tall: 1.02, broad: 1.04, belly: 0.2, woman: false, child: false },
        hair: 'curls',
        beard: v.beard === 'short' || v.beard === 'none' ? v.beard : 'full',
        crown: v.crown === 'laurel' ? 'laurel' : 'none',
        topRole: 'pale',
        hem: 1,
        cloak: { kind: 'chlamys', role: 'accent', len: 60 },
        feet: 'shoe',
        kit: { near: pose === 'stand' || pose === 'walk' ? 'none' : 'sword', far: 'none' },
      }),
    }),
  },
];

/* ------------------------------------------------------------------ chariots */

function wheel(pen: Pen, c: P, r: number, turn: number, blades: boolean): void {
  const rim = new Path2D();
  rim.moveTo(c[0] + r, c[1]);
  rim.arc(c[0], c[1], r, 0, Math.PI * 2);
  rim.moveTo(c[0] + r - 4, c[1]);
  rim.arc(c[0], c[1], r - 4, 0, Math.PI * 2, true);
  pen.part(rim, 'wood');
  const sp = new Path2D();
  for (let i = 0; i < 8; i++) {
    const a = turn + (i / 8) * Math.PI * 2;
    sp.moveTo(c[0], c[1]);
    sp.lineTo(c[0] + Math.cos(a) * (r - 3), c[1] + Math.sin(a) * (r - 3));
  }
  pen.line(sp, { w: 2.4, alpha: 1 });
  pen.part(circle(c[0], c[1], 6), 'metal');
  if (blades) {
    // the scythes on the hubs of Persian chariots
    pen.part(poly([[c[0] - 2, c[1] - 3], [c[0] + 70, c[1] - 8], [c[0] + 74, c[1] - 2], [c[0] - 2, c[1] + 3]]), 'metal');
  }
}

const CHARIOT_ART: KitArt = {
  id: 'chariot',
  kind: 'rider',
  h: 3.2,
  aspect: 2.1,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, gallop: 8 },
  options: { kind: ['war', 'scythed', 'racing', 'triumph'] },
  about: 'a chariot with its driver and team: war (two horses), scythed (Persian, blades on the hubs), racing (four, the charioteer in his colours), triumph (four white horses, the general in purple and laurel)',
  draw(pen, o) {
    inBox(pen, 3.2, 2.1, [0.5, 1], () => {
      const kind = typeof o.v.kind === 'string' ? o.v.kind : 'war';
      const four = kind === 'racing' || kind === 'triumph';
      const pose = kind === 'triumph' && o.pose === 'gallop' ? 'walk' : o.pose;
      const r = rng(o.seed * 733 + 11);
      const colour = kind === 'triumph' ? 'white' : 'bay';
      const team = four ? 4 : 2;
      const carX = -150;
      const hp0 = horsePose(pose, o.frame, o.frames);
      const ctx = pen.ctx;
      // the far horses first, a little up and back for depth
      const drawn: { bit: P; withers: P }[] = [];
      for (let i = 0; i < team; i++) {
        const hp = pose === 'stand' ? hp0 : horsePose(pose, (o.frame + (i % 2) * 0.35) % Math.max(1, o.frames), o.frames);
        ctx.save();
        // abreast, so in profile each further horse shows a little ahead and above
        const dx = (team - 1 - i) * -16 + (team - 1) * 8;
        const dy = (team - 1 - i) * -7;
        ctx.translate(70 + dx, dy);
        const look = { ...horseLook({ colour }), tack: kind === 'triumph' ? { cloth: 'accent' as const, saddle: false, fringe: true } : undefined, plume: kind === 'triumph' || kind === 'racing' ? ('accent' as const) : undefined };
        drawHorse(pen, hp, look, 'far');
        const hd = drawHorse(pen, hp, look, 'body');
        drawHorse(pen, hp, look, 'near');
        drawn.push({ bit: [hd.bit[0] + 70 + dx, hd.bit[1] + dy], withers: [hd.withers[0] + 70 + dx, hd.withers[1] + dy] });
        ctx.restore();
      }
      // the pole and yoke
      const yoke: P = [70 + 30, -150];
      const pole = strip([[carX + 20, -62], [yoke[0] - 20, -120], yoke], [5, 4, 4]);
      pen.part(pole, 'wood');
      // the car
      const spin = (o.frames > 0 ? o.frame / o.frames : 0) * Math.PI * 2 * (pose === 'gallop' ? 1 : 0.5);
      const wheelC: P = [carX, -52];
      // the car's far rail shows behind the driver; its side panel goes in front of his legs
      const rail = strip([[carX - 40, -112], [carX - 30, -120], [carX + 24, -118]], [3, 3, 3]);
      pen.part(rail, kind === 'triumph' ? 'gold' : 'wood');
      const car = smooth([[carX - 40, -70], [carX - 44, -112], [carX - 30, -118], [carX + 24, -116], [carX + 36, -96], [carX + 30, -64], [carX - 30, -62]]);
      // the driver
      const d = dims({ tall: 1, broad: 1, belly: kind === 'triumph' ? 0.3 : 0.1, woman: false, child: false });
      const look: Look =
        kind === 'triumph'
          ? riderLook(r, { top: 'tunic', topRole: 'accent', hem: 1.8, drape: 'toga', drapeRole: 'accent', stripe: 'gold', crown: 'laurel', feet: 'shoe', kit: { near: 'sceptre', far: 'none' } })
          : kind === 'racing'
            ? riderLook(r, { head: 'cowl', headRole: 'leather', topRole: 'accent', hem: 0.6, belt: 'cingulum', beltRole: 'leather', feet: 'boot', kit: { near: 'none', far: 'none' } })
            : riderLook(r, { head: kind === 'scythed' ? 'hood' : 'attic', headRole: kind === 'scythed' ? 'cloth2' : 'gold', crest: kind === 'scythed' ? 'none' : 'plume', armour: kind === 'scythed' ? 'scale' : 'linen', armourRole: kind === 'scythed' ? 'metal' : 'pale', topRole: 'cloth', hem: 0.6, sleeves: kind === 'scythed' ? 2 : 1, trousers: kind === 'scythed' ? 'cloth2' : undefined, beard: 'full', kit: { near: 'none', far: 'none' } });
      const reinsTo: P = mix(drawn[drawn.length - 1].bit, drawn[drawn.length - 1].withers, 0.5);
      const leanBack = kind === 'racing' ? -14 : kind === 'triumph' ? 0 : 10;
      const hands: P = [carX + 52, -150];
      const pose2: Pose = {
        lean: leanBack + (pose === 'gallop' ? 6 : 0),
        neck: 0,
        head: -6,
        legs: [leg(10, 6, 0), leg(-12, -12, 0)],
        arms: kind === 'triumph' ? [{ to: [16, -34], c: 120 }, { to: [14, -22], c: 70 }] : [{ world: hands, c: 90 }, { world: [hands[0] + 4, hands[1] + 3], c: 90 }],
        grips: ['fist', 'fist'],
        items: kind === 'triumph' ? [168, null] : [null, null],
        ground: [carX / d.s, -66 / d.s - 94],
        lift: 0,
        flow: pose === 'gallop' ? 0.8 : 0.2,
        phase: o.frames > 0 ? o.frame / o.frames : 0,
      };
      const body = solve({ ...pose2, ground: [carX, -66 - 94] }, d);
      const px = 1 / (pen.u / 3.2);
      drawFigure(pen, body, look, px);
      // the car over the driver's legs, then the wheel
      pen.part(car, kind === 'triumph' ? 'gold' : kind === 'racing' ? 'accent' : 'wood');
      pen.line(car, { w: 1.2, alpha: 0.6 });
      if (kind === 'triumph') {
        const orn = new Path2D();
        curve([[carX - 30, -100], [carX, -108], [carX + 24, -100]], orn);
        curve([[carX - 30, -84], [carX, -90], [carX + 24, -84]], orn);
        pen.line(orn, { w: 1.2, alpha: 0.7 });
      }
      wheel(pen, wheelC, 50, spin, kind === 'scythed');
      if (kind !== 'triumph') {
        const rp = new Path2D();
        rp.moveTo(...body.arms[0].fist);
        rp.quadraticCurveTo((body.arms[0].fist[0] + reinsTo[0]) / 2, Math.max(body.arms[0].fist[1], reinsTo[1]) + 10, ...reinsTo);
        pen.line(rp, { w: Math.max(1.4, px), alpha: 0.9 });
      }
    });
  },
};

/* ------------------------------------------------------------------ the war elephant */

const ELEPHANT_RIDER: KitArt = {
  id: 'elephant-rider',
  kind: 'rider',
  h: 4.8,
  aspect: 1.1,
  anchor: [0.48, 1],
  poses: { stand: 1, walk: 8, gallop: 8, trumpet: 4 },
  options: { kind: ['carthage', 'indian', 'epirus'] },
  about: "a war elephant with its mahout on the neck: Carthage's african with a small tower, an indian with a tall one, or Pyrrhus' from Epirus with Greek soldiers in the tower; gallop is the charge",
  draw(pen, o) {
    inBox(pen, 4.8, 1.1, [0.48, 1], () => {
      const kind = typeof o.v.kind === 'string' ? o.v.kind : 'carthage';
      const african = kind === 'carthage';
      const pose = elephantPose(o.pose, o.frame, o.frames);
      const ed = drawElephant(pen, pose, african ? 'african' : 'indian', o.pose === 'trumpet');
      const xf = ed.xf;
      // a cloth over the back, then the tower
      const cloth = smooth([xf([50, -250]), xf([56, -190]), xf([40, -170]), xf([-40, -170]), xf([-60, -196]), xf([-50, -248])].map((p) => p));
      pen.part(cloth, kind === 'epirus' ? 'accent' : kind === 'indian' ? 'cloth' : 'cloth2');
      pen.line(cloth, { w: 1.2, alpha: 0.5 });
      const towerH = african ? 60 : 84;
      const base = ed.back;
      const tl: P = [base[0] - 44, base[1] - towerH];
      const tower = poly([[base[0] - 46, base[1] + 4], [base[0] + 44, base[1] + 4], [base[0] + 48, base[1] - towerH], [base[0] - 48, base[1] - towerH]]);
      // the soldiers in the tower stand behind its front wall
      const r = rng(o.seed * 59 + 3);
      for (let i = 0; i < 2; i++) {
        const x = base[0] - 18 + i * 34;
        const y = base[1] - towerH - 12 + r() * 4;
        const helm = kind === 'epirus';
        pen.part(circle(x, y, 11), 'skin');
        pen.part(smooth([[x - 12, y - 2], [x - 10, y - 12], [x + 2, y - 16], [x + 12, y - 8], [x + 10, y - 2]]), helm ? 'gold' : 'cloth2');
        if (helm) pen.part(strip([[x, y - 15], [x - 10, y - 30], [x - 22, y - 20]], [3, 7, 3]), 'accent');
        const spear = strip([[x + 8, y + 30], [x + 22, y - 120]], [3, 3], undefined, false);
        pen.part(spear, 'wood');
        pen.part(poly([[x + 20, y - 118], [x + 25, y - 140], [x + 26, y - 117]]), 'metal');
      }
      pen.part(tower, 'wood');
      const planks = new Path2D();
      for (let i = 1; i < 4; i++) {
        planks.moveTo(base[0] - 46, base[1] - (towerH * i) / 4);
        planks.lineTo(base[0] + 46, base[1] - (towerH * i) / 4);
      }
      pen.line(planks, { w: 1, alpha: 0.5 });
      // battlements and shields hung on the wall
      const bat = new Path2D();
      for (let i = 0; i < 4; i++) bat.rect(tl[0] + i * 26 - 4, tl[1] - 10, 14, 12);
      pen.part(bat, 'wood');
      const sh = new Path2D();
      for (let i = 0; i < 2; i++) circle(base[0] - 22 + i * 44, base[1] - towerH * 0.45, 15, sh);
      pen.part(sh, kind === 'epirus' ? 'gold' : 'accent');
      pen.line(sh, { w: 1.2, alpha: 0.6 });
      // the mahout on the neck with his goad
      const m = ed.neck;
      pen.part(strip([[m[0] - 4, m[1] - 4], [m[0] + 10, m[1] + 26], [m[0] + 4, m[1] + 50]], [10, 8, 6]), 'skin');
      const torso = smooth([[m[0] - 12, m[1]], [m[0] - 8, m[1] - 44], [m[0] + 6, m[1] - 48], [m[0] + 12, m[1] - 10], [m[0] + 6, m[1] + 4]]);
      pen.part(torso, 'cloth');
      pen.part(circle(m[0] + 2, m[1] - 58, 10), 'skin');
      pen.part(smooth([[m[0] - 9, m[1] - 60], [m[0] - 4, m[1] - 72], [m[0] + 10, m[1] - 70], [m[0] + 12, m[1] - 62], [m[0], m[1] - 64]]), african ? 'cloth2' : 'pale');
      pen.part(strip([[m[0] + 4, m[1] - 38], [m[0] + 28, m[1] - 30], [m[0] + 50, m[1] - 40]], [6, 5, 3]), 'skin');
      pen.part(strip([[m[0] + 46, m[1] - 52], [m[0] + 58, m[1] - 20]], [2.4, 2.4], undefined, false), 'wood');
      if (pen.paint.mode !== 'line') pen.line(torso, { w: 1, alpha: 0.4 });
    });
  },
};

/* ------------------------------------------------------------------ camel rider */

const CAMEL_RIDER: KitArt = {
  id: 'camel-rider',
  kind: 'rider',
  h: 3.4,
  aspect: 1.15,
  anchor: [0.46, 1],
  poses: { stand: 1, walk: 8, gallop: 8 },
  about: 'a rider on a dromedary, robed and head-wrapped, with a long spear; gallop is the camel at full stretch',
  draw(pen, o) {
    inBox(pen, 3.4, 1.15, [0.46, 1], () => {
      const r = rng(o.seed * 211 + 7);
      const pose = camelPose(o.pose, o.frame, o.frames);
      const look = riderLook(r, {
        head: 'hood',
        headRole: 'pale',
        top: 'robe',
        topRole: 'cloth',
        hem: 1.4,
        sleeves: 2,
        belt: 'sash',
        beltRole: 'accent',
        beard: 'full',
        feet: 'bare',
        kit: { near: 'spear', far: 'none' },
      });
      const d = dims(look.build);
      // the hump's saddle and the neck, where the gait puts them
      const xf = bodyXf(CAMEL_DEF.body, pose);
      const seat = xf([-6, -214]);
      const neckPt = xf([50, -168]);
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      const ride: Pose = {
        lean: o.pose === 'gallop' ? 14 + Math.sin(ph * Math.PI * 2) * 3 : o.pose === 'walk' ? 4 + Math.sin(ph * Math.PI * 4) * 2 : 2,
        neck: 0,
        head: -4,
        legs: [leg(70, -10, 30), leg(64, -16, 30)],
        arms: [{ to: [16, -24], c: 90 }, { world: [neckPt[0] - 20, neckPt[1] - 24], c: 100 }],
        grips: ['fist', 'fist'],
        items: [176, null],
        ground: [seat[0] / d.s, (seat[1] - 6) / d.s],
        lift: 0,
        flow: o.pose === 'walk' ? 0.3 : 0.05,
        phase: ph,
      };
      const body = solve(ride, d);
      const px = 1 / (pen.u / 3.4);
      drawFigure(pen, body, look, px, 'far-leg');
      drawBeast(pen, CAMEL_DEF, pose, {
        afterBody: (xf, headXf) => {
          // the saddle on the hump and a rein to the head
          const sad = smooth([xf([-30, -208]), xf([-20, -222]), xf([10, -222]), xf([22, -206]), xf([10, -196]), xf([-22, -196])]);
          pen.part(sad, 'accent');
          pen.line(sad, { w: 1, alpha: 0.5 });
          const ear = smooth([headXf([0, -4]), headXf([-2, -10]), headXf([-5, -3])]);
          pen.part(ear, 'beast2');
          const rp = new Path2D();
          rp.moveTo(...headXf([20, 8]));
          rp.quadraticCurveTo(neckPt[0], neckPt[1], ...body.arms[1].fist);
          pen.line(rp, { w: Math.max(1.4, px), alpha: 0.9 });
        },
      });
      drawFigure(pen, body, look, px, 'rest');
    });
  },
};

export const RIDERS: readonly KitArt[] = [...RIDERS_ON_HORSES.map(horseRider), CHARIOT_ART, ELEPHANT_RIDER, CAMEL_RIDER];

