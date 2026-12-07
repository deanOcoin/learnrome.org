import type { PerspectiveCamera } from 'three';
import type { CameraSpec, Vec3 } from '../script';
import { fbm1 } from '../timeline/noise';
import { cameraAt, numberAt } from '../timeline/tracks';

/**
 * the camera at a moment: the eased keys, the keep box held on any screen, the first-person rig's
 * rhythm and the shake, all from scene time alone (the same time, the same view).
 */

const DEG = Math.PI / 180;
/** the widest vertical field of view the stage draws, degrees */
const MAX_FOV = 100;

/** a rig's rhythm: steps (or strides, or swells) a second and how far each part of the body moves */
interface Rhythm {
  readonly hz: number;
  /** metres up and down */
  readonly bob: number;
  /** metres side to side */
  readonly sway: number;
  /** degrees */
  readonly roll: number;
  readonly pitch: number;
}

type RigKind = NonNullable<CameraSpec['rig']>['kind'];

const RIGS: Readonly<Record<RigKind, Rhythm>> = {
  stand: { hz: 0.2, bob: 0.006, sway: 0.006, roll: 0.15, pitch: 0.12 },
  kneel: { hz: 0.18, bob: 0.005, sway: 0.004, roll: 0.1, pitch: 0.1 },
  walk: { hz: 1.85, bob: 0.032, sway: 0.022, roll: 0.55, pitch: 0.3 },
  run: { hz: 2.7, bob: 0.065, sway: 0.035, roll: 1.1, pitch: 0.8 },
  ride: { hz: 1.05, bob: 0.05, sway: 0.03, roll: 0.8, pitch: 1.1 },
  gallop: { hz: 2.05, bob: 0.12, sway: 0.035, roll: 1.2, pitch: 2.4 },
  boat: { hz: 0.15, bob: 0.2, sway: 0.08, roll: 3.0, pitch: 1.3 },
};

export interface View {
  readonly pos: Vec3;
  readonly look: Vec3;
  /** the vertical field of view drawn, degrees, after the keep box */
  readonly vfov: number;
  /** the field of view the story asked for at 16:9 */
  readonly baseFov: number;
  /** radians, about the view's own axes */
  readonly roll: number;
  readonly pitch: number;
  readonly yaw: number;
  /** metres, in the view's own axes (right, up) */
  readonly ox: number;
  readonly oy: number;
  /** what a held drawing does against the view: a horse's head nodding, hands rising */
  readonly holdY: number;
  readonly holdRoll: number;
  /** the size a held drawing is drawn at against its 16:9 size */
  readonly holdScale: number;
}

export interface ViewOpts {
  readonly aspect: number;
  /** no shake and no rig motion: reduced motion and stills */
  readonly calm: boolean;
  /**
   * the share of the screen's width the look's own frame covers, both sides together: a keep box
   * must show inside the frame, not under it
   */
  readonly side?: number;
}

export function viewAt(spec: CameraSpec, u: number, o: ViewOpts): View {
  const k = cameraAt(spec.keys, u);
  const dx = k.look[0] - k.pos[0];
  const dy = k.look[1] - k.pos[1];
  const dz = k.look[2] - k.pos[2];
  const d = Math.max(0.01, Math.hypot(dx, dy, dz));
  const base = k.fov;
  const tb = Math.tan((base * DEG) / 2);
  // the keep box: what must show on any screen, at the look point. left out, it is the middle
  // 60% of the 16:9 width, which is what a phone held upright is given
  const keepW = spec.keep ? spec.keep[0] : 0.6 * 2 * d * tb * (16 / 9);
  const keepH = spec.keep ? spec.keep[1] : 0;
  const aspect = Math.max(0.2, o.aspect);
  // a box the story gave is kept inside the look's frame: a stone frame covers about a quarter of
  // an upright phone's width, and the guards at a keep box's edges stood under it. the default
  // box is only the middle of the picture, so it is left as it was, and so is the height (a
  // tall screen has height to spare; on a wide one keep heights were set against the film's bars)
  const side = spec.keep ? Math.min(0.5, Math.max(0, o.side ?? 0)) : 0;
  let tv = tb;
  tv = Math.max(tv, keepW / (2 * d * aspect * (1 - side)));
  tv = Math.max(tv, keepH / (2 * d));
  // past a wide lens the picture bends at its edges: the camera steps back instead, along its
  // line of sight, until the box fits
  const tmax = Math.tan((MAX_FOV * DEG) / 2);
  let pos = k.pos;
  if (tv > tmax) {
    const back = tv / tmax;
    pos = [k.look[0] - dx * back, k.look[1] - dy * back, k.look[2] - dz * back];
    tv = tmax;
  }
  const vfov = (2 * Math.atan(tv)) / DEG;
  // held drawings keep their share of the screen's width, so a phone sees the whole horse's head
  const holdScale = Math.min(1, (Math.tan((vfov * DEG) / 2) * aspect) / (tb * (16 / 9)));

  let roll = k.roll * DEG;
  let { ox, oy, pitch, yaw, holdY, holdRoll } = STILL_RIG;
  const rig = spec.rig;
  if (rig && !o.calm) {
    const m = rigMotion(rig.kind, rig.amount ?? 1, u);
    ({ ox, oy, pitch, yaw, holdY, holdRoll } = m);
    roll += m.roll;
  }
  const shake = o.calm ? 0 : numberAt(spec.shake, u, 0);
  if (shake > 0) {
    // a hand-held camera under the drums: smooth noise, quicker than the eye can follow
    yaw += fbm1(u * 9, 11) * 1.4 * DEG * shake;
    pitch += fbm1(u * 9, 23) * 1.1 * DEG * shake;
    roll += fbm1(u * 6, 37) * 0.9 * DEG * shake;
    ox += fbm1(u * 11, 41) * 0.04 * shake;
    oy += fbm1(u * 11, 43) * 0.04 * shake;
  }
  return { pos, look: k.look, vfov, baseFov: base, roll, pitch, yaw, ox, oy, holdY, holdRoll, holdScale };
}

interface RigMotion {
  readonly ox: number;
  readonly oy: number;
  readonly roll: number;
  readonly pitch: number;
  readonly yaw: number;
  readonly holdY: number;
  readonly holdRoll: number;
}

const STILL_RIG: RigMotion = { ox: 0, oy: 0, roll: 0, pitch: 0, yaw: 0, holdY: 0, holdRoll: 0 };

/** what a rig does to the view at scene time t: the walker's or rider's or boat's rhythm */
function rigMotion(kind: RigKind, a: number, t: number): RigMotion {
  const r = RIGS[kind] ?? RIGS.stand;
  const w = Math.PI * 2 * r.hz;
  switch (kind) {
    case 'walk':
    case 'run': {
      // the head dips at each footfall (a cusp) and rises mid-stride; it sways once in two steps
      const s = Math.abs(Math.sin((w * t) / 2));
      const oy = (s - 0.64) * r.bob * a;
      return {
        ox: Math.sin((w * t) / 2) * r.sway * a,
        oy,
        roll: Math.sin((w * t) / 2) * r.roll * DEG * a,
        pitch: Math.sin(w * t) * r.pitch * DEG * a * 0.5,
        yaw: 0,
        holdY: -oy * 0.6,
        holdRoll: -Math.sin((w * t) / 2) * r.roll * DEG * a * 0.5,
      };
    }
    case 'ride':
    case 'gallop': {
      // a horse's gait: a stride with a second beat inside it, the rider pitching with it
      const g = Math.sin(w * t) * 0.65 + Math.sin(w * t * 2 + 0.8) * 0.35;
      const oy = g * r.bob * a;
      return {
        ox: Math.sin(w * t * 0.5) * r.sway * a,
        oy,
        pitch: Math.sin(w * t + 0.6) * r.pitch * DEG * a * 0.5,
        roll: Math.sin(w * t * 0.5) * r.roll * DEG * a,
        yaw: 0,
        // the horse's head nods against the rider's view
        holdY: Math.sin(w * t + 1.9) * r.bob * a * 0.55 - oy * 0.35,
        holdRoll: Math.sin(w * t * 0.5 + 0.4) * r.roll * DEG * a * 0.4,
      };
    }
    case 'boat': {
      const oy = (Math.sin(w * t) + 0.4 * Math.sin(w * t * 1.7 + 1)) * r.bob * a;
      return {
        ox: Math.sin(w * t * 0.6 + 0.3) * r.sway * a,
        oy,
        roll: Math.sin(w * t * 0.8 + 0.5) * r.roll * DEG * a,
        pitch: Math.sin(w * t * 1.3) * r.pitch * DEG * a,
        yaw: 0,
        holdY: -oy * 0.15,
        holdRoll: 0,
      };
    }
    default: {
      // standing or kneeling: breath, and the small drift of a held head
      return {
        ox: fbm1(t * 0.3, 5) * r.sway * a,
        oy: Math.sin(w * t) * r.bob * a,
        roll: fbm1(t * 0.25, 9) * r.roll * DEG * a,
        pitch: Math.sin(w * t + 1) * r.pitch * DEG * a,
        yaw: 0,
        holdY: Math.sin(w * t + 0.5) * r.bob * a * 0.8,
        holdRoll: 0,
      };
    }
  }
}

const lifts = new Map<RigKind, number>();

/**
 * the most a rig lifts what the viewer holds above where it rests (metres at a metre away, for an
 * amount of 1): the room a held drawing needs under its edge, so its rise never opens a gap
 * between it and the bottom of the picture (a boat's swell lifted the deck clear of it)
 */
export function holdLift(kind: RigKind, amount = 1): number {
  let k = lifts.get(kind);
  if (k === undefined) {
    // sampled over long enough for the boat's two swells to line up
    k = 0;
    for (let i = 0; i <= 6000; i++) k = Math.max(k, rigMotion(kind, 1, i * 0.01).holdY);
    lifts.set(kind, k);
  }
  return k * Math.max(0, amount);
}

/**
 * put a three.js camera where the view says. `shift` is the lens's slide on an upright screen
 * (lensShift), unless the scene wants none: a coin's round field is centred on the screen, and a
 * card's emblem is placed for the words under it
 */
export function applyView(cam: PerspectiveCamera, v: View, aspect: number, shift = lensShift(aspect)): void {
  cam.position.set(v.pos[0], v.pos[1], v.pos[2]);
  cam.up.set(0, 1, 0);
  cam.lookAt(v.look[0], v.look[1], v.look[2]);
  if (v.ox || v.oy) {
    // move in the view's own plane so a bob never changes where it looks
    cam.translateX(v.ox);
    cam.translateY(v.oy);
  }
  if (v.roll) cam.rotateZ(v.roll);
  if (v.pitch) cam.rotateX(v.pitch);
  if (v.yaw) cam.rotateY(v.yaw);
  cam.fov = v.vfov;
  cam.aspect = aspect;
  cam.updateProjectionMatrix();
  if (shift) {
    // an upright phone has height to spare: the lens slides so the look point sits a little
    // below the middle and the spare height goes more to the sky than to bare ground
    cam.projectionMatrix.elements[9] = shift;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  cam.updateMatrixWorld(true);
}

/** how far the picture slides down on a screen taller than it is wide (screen heights x2) */
export function lensShift(aspect: number): number {
  return aspect >= 1 ? 0 : Math.min(0.24, (1 / aspect - 1) * 0.1);
}
