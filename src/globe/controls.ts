// how the planet answers a hand. one finger or the mouse grabs the surface and it follows
// exactly; a flick keeps it spinning and it slows like something with weight; the wheel or a
// pinch zooms toward what's under the pointer; two fingers twist and tilt; right-drag (or ctrl)
// turns and tilts with a mouse. a tap waits a moment before it counts, so the first half of a
// double tap never selects anything. a finger that taps and comes straight back down zooms as it
// slides, for a phone held in one hand; a key pushes the globe the way a flick would

import { Quaternion, Vector3 } from 'three';
import { frameAt, raySphere, toLonLat, toVec } from './geo';
import type { GlobeCamera } from './camera';

// a thumb on a phone from far out: the planet turns at one rate for every pixel, the rate at the
// middle of the view. holding the ground under the thumb, as a mouse does, turned it by a great arc
// for each pixel near the limb, and one casual swipe sent Europe off the screen. from this distance
// out (earth radii), where the planet is mostly in view
export const ARC_FROM = 0.8;
// and the middle of the view is kept off the poles, with a give past that springs back: degrees of
// latitude, and how far past it a drag can stretch. east and west stay free: the world layer has
// Han China, the Kushans and the Americas, and a thumb must reach them as a mouse does
export const BAND = { lon0: -180, lon1: 180, lat0: -50, lat1: 70 };
export const BAND_GIVE = 9;
// a flick under a thumb from far out coasts less far: at most this arc once the thumb has lifted
// (radians), over a coast that slows at this rate. the drag itself follows the thumb; it was the
// coast after one quick flick across a phone (280 px in 80 ms) that carried Europe off past the
// Atlantic to Brazil, and the event's place with it. east and west stay free: this is how far one
// flick goes, not where it may go
export const ARC_SPIN_MS = 300;
export const ARC_COAST = (12 * Math.PI) / 180;
const ARC_SPIN_MAX = ARC_COAST / ARC_SPIN_MS;

// and from the whole world out, where the planet is a phone's width across, a thumb drawn across
// the screen's narrow side turns it this far at most (radians). the middle's own rate there is
// about 0.27 degrees a pixel, and the drag of that flick alone turned the globe 76 degrees
export const ARC_SWEEP = (60 * Math.PI) / 180;

/** radians a pixel of a thumb's drag from far out: the middle of the view's own rate, held to ARC_SWEEP across the narrow side */
export function arcRate(distance: number, focalPx: number, side: number): number {
  return Math.min(distance / focalPx, ARC_SWEEP / Math.max(1, side));
}

/** how far a coast that starts at this rate (radians a ms) and slows at this one turns the globe in all */
export function coastArc(rate: number, ms: number): number {
  return rate * ms;
}

/** the rate a thumb's flick from far out coasts at: a little under the hand's, and never past ARC_COAST in all */
export function arcSpinRate(rate: number): number {
  return Math.min(ARC_SPIN_MAX, rate * 0.8);
}

export interface Band {
  lon0: number;
  lon1: number;
  lat0: number;
  lat1: number;
}

/** the band, widened to take in where a drag began (a view the app flew outside it is not pulled back by a touch) */
export function bandFrom(lon: number, lat: number): Band {
  return { lon0: Math.min(BAND.lon0, lon), lon1: Math.max(BAND.lon1, lon), lat0: Math.min(BAND.lat0, lat), lat1: Math.max(BAND.lat1, lat) };
}

/** a degree past the band shows as less than one, up to BAND_GIVE at the most */
export function give(x: number, lo: number, hi: number): number {
  const soft = (over: number) => BAND_GIVE * (1 - Math.exp(-over / BAND_GIVE));
  return x < lo ? lo - soft(lo - x) : x > hi ? hi + soft(x - hi) : x;
}

/** where the view's middle shows for where the thumb has taken it, as [lon, lat] */
export function inBand(lon: number, lat: number, b: Band): [number, number] {
  return [give(lon, b.lon0, b.lon1), give(lat, b.lat0, b.lat1)];
}

export interface ControlEvents {
  change: () => void;
  interact: () => void;
  hover: (x: number, y: number) => void;
  leave: () => void;
  tap: (x: number, y: number) => void;
  doubleTap: (x: number, y: number) => void;
  /** a press became a drag (true), and the drag ended (false): for the pointer's shape */
  drag?: (on: boolean) => void;
}

interface Ptr {
  x: number;
  y: number;
  x0: number;
  y0: number;
  t0: number;
  button: number;
}

const TAP_SLOP = 6;
const DOUBLE_MS = 300;

export class Controls {
  private ptrs = new Map<number, Ptr>();
  private grab: Vector3 | null = null;
  private mode: 'none' | 'rotate' | 'turn' | 'pinch' | 'zoom' = 'none';
  private spin: { axis: Vector3; rate: number } | null = null; // radians per ms
  private samples: { t: number; q: Quaternion }[] = [];
  private pinch0 = { d: 0, mx: 0, my: 0, dist: 0, tilt: 0, my0: 0 };
  private pinchA = 0; // finger angle at the last move; twist is applied a step at a time
  private multi = false; // a second finger came down during this gesture
  private lastTap = { t: 0, x: 0, y: 0 };
  private pendingTap = 0;
  private waiting: { x: number; y: number } | null = null; // a tap not yet counted
  private lastDouble = 0;
  private lastUpWasTap = false;
  private dragOn = false;
  // a wheel notch's zoom not yet paid out (the log of its factor), and the point it holds still
  private owed = { z: 0, x: 0, y: 0 };
  // the camera's distance when a press came down, which a one-thumb zoom scales from
  private dist0 = 0;
  // a thumb's drag from far out (ARC_FROM): where it has taken the view's middle, before the band's
  // give, and the band it is held to
  private arc: { raw: Vector3; band: Band } | null = null;
  // a flick's coast that is held to the band, and where a drag let go past the band springs back to
  private spinBand: Band | null = null;
  private spinMs = 420;
  private spring: Vector3 | null = null;
  enabled = true;
  /** off under reduced motion: a wheel's zoom and a key's push land at once */
  glide = true;

  constructor(
    private el: HTMLElement,
    private cam: GlobeCamera,
    private on: ControlEvents
  ) {
    el.addEventListener('pointerdown', this.down);
    el.addEventListener('pointermove', this.move);
    el.addEventListener('pointerup', this.up);
    el.addEventListener('pointercancel', this.up);
    el.addEventListener('pointerleave', this.leave);
    el.addEventListener('wheel', this.wheel, { passive: false });
    el.addEventListener('contextmenu', this.noMenu);
    // a mouse double-click is the browser's to judge: it knows the speed set in the OS
    el.addEventListener('dblclick', this.dbl);
  }

  dispose() {
    this.el.removeEventListener('pointerdown', this.down);
    this.el.removeEventListener('pointermove', this.move);
    this.el.removeEventListener('pointerup', this.up);
    this.el.removeEventListener('pointercancel', this.up);
    this.el.removeEventListener('pointerleave', this.leave);
    this.el.removeEventListener('wheel', this.wheel);
    this.el.removeEventListener('contextmenu', this.noMenu);
    this.el.removeEventListener('dblclick', this.dbl);
    clearTimeout(this.pendingTap);
  }

  /** count the waiting tap now */
  private flushTap() {
    const w = this.waiting;
    this.waiting = null;
    clearTimeout(this.pendingTap);
    if (w) this.on.tap(w.x, w.y);
  }

  private local(e: PointerEvent | WheelEvent | MouseEvent) {
    const r = this.el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  /** where a screen point lands on the planet, or null past the limb */
  hit(x: number, y: number): Vector3 | null {
    const { origin, dir } = this.cam.ray(x, y);
    const t = raySphere(origin, dir);
    return t < 0 ? null : origin.addScaledVector(dir, t).normalize();
  }

  /** move the whole rig rigidly about the planet's centre */
  private rotateRig(q: Quaternion) {
    const v = this.cam.view;
    const { north, east } = frameAt(v.target);
    const fwd = north.multiplyScalar(Math.cos(v.heading)).addScaledVector(east, Math.sin(v.heading));
    v.target.applyQuaternion(q).normalize();
    fwd.applyQuaternion(q);
    const f2 = frameAt(v.target);
    // near a pole the frame spins fast; keep heading continuous rather than snapping north
    v.heading = Math.atan2(fwd.dot(f2.east), fwd.dot(f2.north));
  }

  /** keep the surface point g under the screen point (x, y) */
  private pin(g: Vector3, x: number, y: number): Quaternion | null {
    this.cam.update();
    const c = this.hit(x, y);
    if (!c) return null;
    const q = new Quaternion().setFromUnitVectors(c, g);
    this.rotateRig(q);
    return q;
  }

  private down = (e: PointerEvent) => {
    if (!this.enabled) return;
    const { x, y } = this.local(e);
    this.el.setPointerCapture(e.pointerId);
    this.ptrs.set(e.pointerId, { x, y, x0: x, y0: y, t0: performance.now(), button: e.button });
    this.spin = null;
    this.spinBand = null;
    this.spring = null;
    this.arc = null;
    this.owed.z = 0;
    this.samples = [];
    // a tap still waiting to count: a press right beside it is probably the second half of a
    // double tap, so it's held back; anything else counts it now, before this press moves things
    let again = false;
    if (this.waiting) {
      if (Math.hypot(x - this.waiting.x, y - this.waiting.y) < 30) {
        clearTimeout(this.pendingTap);
        this.waiting = null;
        again = e.pointerType !== 'mouse';
      } else this.flushTap();
    }
    this.on.interact();
    if (this.ptrs.size === 1) {
      const turn = e.button === 2 || e.ctrlKey || (e.shiftKey && e.pointerType === 'mouse');
      // the second press of a double tap, while it stays down, is a zoom under one thumb (move).
      // lifted where it landed it is the double tap it always was
      this.mode = again ? 'zoom' : turn ? 'turn' : 'rotate';
      this.grab = turn ? null : this.hit(x, y);
      this.dist0 = this.cam.view.distance;
      if (this.mode === 'rotate' && e.pointerType === 'touch' && this.cam.view.distance > ARC_FROM) {
        const [lon, lat] = toLonLat(this.cam.view.target);
        this.arc = { raw: this.cam.view.target.clone(), band: bandFrom(lon, lat) };
      }
    } else if (this.ptrs.size === 2) {
      const [a, b] = [...this.ptrs.values()];
      this.mode = 'pinch';
      this.multi = true;
      this.pinchA = Math.atan2(b.y - a.y, b.x - a.x);
      this.pinch0 = {
        d: Math.hypot(b.x - a.x, b.y - a.y),
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
        my0: (a.y + b.y) / 2,
        dist: this.cam.view.distance,
        tilt: this.cam.view.tilt,
      };
      this.grab = this.hit(this.pinch0.mx, this.pinch0.my);
    }
  };

  private move = (e: PointerEvent) => {
    const { x, y } = this.local(e);
    const p = this.ptrs.get(e.pointerId);
    if (!p) {
      if (e.pointerType === 'mouse') this.on.hover(x, y);
      return;
    }
    const px = p.x;
    const py = p.y;
    p.x = x;
    p.y = y;
    if (!this.enabled) return;
    if (!this.dragOn && Math.hypot(x - p.x0, y - p.y0) >= TAP_SLOP) {
      this.dragOn = true;
      this.on.drag?.(true);
    }
    if (this.mode === 'rotate' && this.arc) {
      // the view's middle turns by the drag at the middle's own rate, and shows through the band's give
      const k = arcRate(this.cam.view.distance, this.cam.focalPx(), Math.min(this.cam.width, this.cam.height));
      const axis = this.cam.up.clone().multiplyScalar(x - px).add(this.cam.right.clone().multiplyScalar(y - py));
      const ang = axis.length() * k;
      if (ang > 0) {
        const a = this.arc;
        a.raw.applyQuaternion(new Quaternion().setFromAxisAngle(axis.normalize(), -ang)).normalize();
        // past the band's give the thumb only stretches it further: kept within reach of it, so the
        // view's middle never wraps round the planet behind the band
        const [lon, lat] = toLonLat(a.raw);
        // a band round the whole planet holds no longitude: clamping it would stop a drag at the date line
        const rl = a.band.lon1 - a.band.lon0 >= 360 ? lon : Math.min(Math.min(179, a.band.lon1 + 60), Math.max(Math.max(-179, a.band.lon0 - 60), lon));
        const rt = Math.min(Math.min(89, a.band.lat1 + 60), Math.max(Math.max(-89, a.band.lat0 - 60), lat));
        toVec(rl, rt, a.raw);
        const [sl, st] = inBand(rl, rt, a.band);
        const q = new Quaternion().setFromUnitVectors(this.cam.view.target, toVec(sl, st));
        this.rotateRig(q);
        this.sample(q);
      }
      this.on.change();
    } else if (this.mode === 'rotate') {
      if (this.grab) {
        const q = this.pin(this.grab, x, y);
        if (q) this.sample(q);
        else this.grab = null;
      } else {
        // off the limb: turn by the drag, scaled to how much planet is on screen
        const k = 0.004 * Math.min(1.5, this.cam.view.distance);
        const axis = this.cam.up.clone().multiplyScalar(x - px).add(this.cam.right.clone().multiplyScalar(y - py));
        const ang = axis.length() * k;
        if (ang > 0) {
          const q = new Quaternion().setFromAxisAngle(axis.normalize(), -ang);
          this.rotateRig(q);
          this.sample(q);
        }
        this.grab = this.hit(x, y);
      }
      this.on.change();
    } else if (this.mode === 'turn') {
      const v = this.cam.view;
      v.heading -= (x - px) * 0.006;
      v.tilt += (y - py) * 0.006;
      this.on.change();
    } else if (this.mode === 'zoom') {
      // down the screen comes closer, as on the maps a phone already has, about the point tapped
      this.cam.view.distance = this.dist0 * Math.exp((p.y0 - y) / 140);
      if (this.grab) this.pin(this.grab, p.x0, p.y0);
      this.on.change();
    } else if (this.mode === 'pinch' && this.ptrs.size >= 2) {
      const [a, b] = [...this.ptrs.values()];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const v = this.cam.view;
      v.distance = this.pinch0.dist * (this.pinch0.d / Math.max(10, d));
      // the map turns with the fingers. applied as a step, because pin() below carries the
      // heading along as the globe moves and an absolute value would undo that mid-pan
      let turn = ang - this.pinchA;
      if (turn > Math.PI) turn -= 2 * Math.PI;
      else if (turn < -Math.PI) turn += 2 * Math.PI;
      this.pinchA = ang;
      v.heading -= turn;
      // both fingers sliding up together tips the view toward the horizon
      const together = Math.abs(d - this.pinch0.d) < 40;
      if (together) v.tilt = this.pinch0.tilt - ((my - this.pinch0.my0) / Math.max(200, this.cam.height)) * 2.2;
      if (this.grab) this.pin(this.grab, mx, my);
      this.on.change();
    }
  };

  private sample(q: Quaternion) {
    const t = performance.now();
    this.samples.push({ t, q: q.clone() });
    while (this.samples.length && t - this.samples[0].t > 90) this.samples.shift();
  }

  private up = (e: PointerEvent) => {
    const p = this.ptrs.get(e.pointerId);
    if (!p) return;
    this.ptrs.delete(e.pointerId);
    try {
      this.el.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    const moved = Math.hypot(p.x - p.x0, p.y - p.y0);
    const quick = performance.now() - p.t0 < 450;
    if (this.ptrs.size === 0) {
      if (this.dragOn) {
        this.dragOn = false;
        this.on.drag?.(false);
      }
      // the last finger of a pinch lifting is the end of the pinch, never a tap or a flick
      const multi = this.multi;
      this.multi = false;
      const tap = !multi && moved < TAP_SLOP && quick && p.button === 0;
      this.lastUpWasTap = tap;
      if (tap) {
        const now = performance.now();
        clearTimeout(this.pendingTap);
        if (now - this.lastTap.t < DOUBLE_MS && Math.hypot(p.x - this.lastTap.x, p.y - this.lastTap.y) < 30) {
          this.waiting = null;
          this.lastTap.t = 0;
          this.lastDouble = now;
          this.on.doubleTap(p.x, p.y);
        } else {
          this.lastTap = { t: now, x: p.x, y: p.y };
          this.waiting = { x: p.x, y: p.y };
          this.pendingTap = window.setTimeout(() => this.flushTap(), DOUBLE_MS);
        }
      } else if (!multi && this.mode === 'rotate') {
        // let go past the band: it springs back, and does not coast on out
        const back = this.arc ? this.backToBand(this.arc.band) : null;
        if (back) this.springTo(back);
        else this.fling();
      }
      this.mode = 'none';
      this.grab = null;
      this.arc = null;
    } else if (this.ptrs.size === 1) {
      // lifting one finger of two goes back to dragging from where the other one is
      const [rest] = [...this.ptrs.values()];
      this.mode = 'rotate';
      this.grab = this.hit(rest.x, rest.y);
    }
  };

  // a finger lifting also "leaves"; only a mouse going away should clear what it was hovering
  private leave = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && !this.ptrs.size) this.on.leave();
  };

  private fling() {
    const s = this.samples;
    if (s.length < 2) return;
    const dt = performance.now() - s[0].t;
    if (dt <= 0 || performance.now() - s[s.length - 1].t > 60) return;
    const total = new Quaternion();
    for (const x of s) total.premultiply(x.q);
    const angle = 2 * Math.acos(Math.min(1, Math.abs(total.w)));
    if (angle < 1e-4) return;
    const axis = new Vector3(total.x, total.y, total.z).normalize();
    if (total.w < 0) axis.negate();
    this.spin = { axis, rate: angle / dt };
    // a thumb's flick from far out coasts a shorter way, held to the band
    this.spinMs = this.arc ? ARC_SPIN_MS : 420;
    this.spinBand = this.arc ? this.arc.band : null;
    if (this.arc) this.spin.rate = arcSpinRate(this.spin.rate);
    // the loop may have parked between the last move and the finger lifting: wake it, or the
    // fling would wait for whatever next woke it, and then jump
    this.on.change();
  }

  /** advance inertia and a wheel's zoom; true while either still moves */
  step(dtMs: number): boolean {
    if (this.ptrs.size) return false;
    if (this.owed.z) {
      // most of what is left each frame, and the last sliver whole
      const pay = Math.abs(this.owed.z) < 0.004 ? this.owed.z : this.owed.z * (1 - Math.exp(-dtMs / 60));
      this.owed.z -= pay;
      this.zoomAt(Math.exp(pay), this.owed.x, this.owed.y);
    }
    if (this.spin) {
      const ang = this.spin.rate * dtMs;
      this.rotateRig(new Quaternion().setFromAxisAngle(this.spin.axis, ang));
      this.spin.rate *= Math.exp(-dtMs / this.spinMs);
      if (this.spin.rate < 2e-6) this.spin = null;
      // a coast held to the band stops at its edge and settles back onto it
      const back = this.spinBand ? this.backToBand(this.spinBand) : null;
      if (back) {
        this.spin = null;
        this.springTo(back);
      }
      if (!this.spin) this.spinBand = null;
      this.on.change();
    }
    if (this.spring) {
      const q = new Quaternion().setFromUnitVectors(this.cam.view.target, this.spring);
      const left = 2 * Math.acos(Math.min(1, Math.abs(q.w)));
      if (left < 2e-4 || !this.glide) {
        this.rotateRig(q);
        this.spring = null;
      } else this.rotateRig(new Quaternion().slerp(q, 1 - Math.exp(-dtMs / 140)));
      this.on.change();
    }
    return !!this.spin || this.owed.z !== 0 || !!this.spring;
  }

  /** the nearest point of the band to the view's middle, or null while it is inside */
  private backToBand(b: Band): Vector3 | null {
    const [lon, lat] = toLonLat(this.cam.view.target);
    const cl = Math.min(b.lon1, Math.max(b.lon0, lon));
    const ct = Math.min(b.lat1, Math.max(b.lat0, lat));
    return Math.abs(cl - lon) > 0.05 || Math.abs(ct - lat) > 0.05 ? toVec(cl, ct) : null;
  }

  private springTo(to: Vector3) {
    this.spring = to;
    this.on.change();
  }

  stopSpin() {
    this.spin = null;
    this.spinBand = null;
    this.spring = null;
    this.owed.z = 0;
  }

  /**
   * a push from the keyboard, in screen directions (1, 0 looks further right): the globe turns as
   * under a flick and coasts to rest. a held key's repeats keep it at the same pace
   */
  push(dx: number, dy: number) {
    const axis = this.cam.up.clone().multiplyScalar(dx).addScaledVector(this.cam.right, dy);
    if (!axis.lengthSq()) return;
    // one press goes a sixth of the window's height over the ground, and no more than a seventh
    // of the way to the pole from far out, where the window holds the whole planet
    const reach = Math.min(0.25, (this.cam.height / 6 / this.cam.focalPx()) * this.cam.view.distance);
    if (this.glide && !this.ptrs.size) {
      this.spin = { axis: axis.normalize(), rate: reach / 420 };
      this.spinMs = 420;
      this.spinBand = null;
    } else {
      // under a hand the coast would wait for the hand to lift (step), so the turn lands at once,
      // and the hand holds what the turn brought under it: the point it had would pull it back
      const q = new Quaternion().setFromAxisAngle(axis.normalize(), reach);
      this.rotateRig(q);
      this.grab?.applyQuaternion(q);
    }
    this.on.change();
  }

  /** zoom by a factor toward a screen point, keeping it fixed under the pointer */
  zoomAt(factor: number, x: number, y: number) {
    const g = this.hit(x, y);
    this.cam.view.distance *= factor;
    if (g) this.pin(g, x, y);
    this.on.change();
  }

  private wheel = (e: WheelEvent) => {
    if (!this.enabled) return;
    e.preventDefault();
    this.spin = null;
    this.on.interact();
    const { x, y } = this.local(e);
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
    // a trackpad pinch arrives as a ctrl-wheel with small deltas; give it more bite
    const k = e.ctrlKey ? 0.012 : 0.0016;
    const z = Math.max(-0.6, Math.min(0.6, e.deltaY * unit * k));
    // a trackpad's steps are small and stay under the fingers. a mouse wheel's notch is a sixth
    // of the distance in one event, which drawn in one frame was a jump: it is paid out over the
    // next few (step), toward the same point. not during a drag, when nothing is paid out
    if (!this.glide || this.ptrs.size || (Math.abs(z) < 0.05 && !this.owed.z)) return this.zoomAt(Math.exp(z), x, y);
    this.owed = { z: Math.max(-1.6, Math.min(1.6, this.owed.z + z)), x, y };
    this.on.change();
  };

  // a slower double-click than the touch rule allows: the first click may already have counted
  // as a tap (as it always did), but the second one zooms rather than selecting again
  private dbl = (e: MouseEvent) => {
    if (!this.enabled || !this.lastUpWasTap || performance.now() - this.lastDouble < 500) return;
    clearTimeout(this.pendingTap);
    this.waiting = null;
    this.lastTap.t = 0;
    this.lastDouble = performance.now();
    const { x, y } = this.local(e);
    this.on.doubleTap(x, y);
  };

  private noMenu = (e: Event) => e.preventDefault();
}
