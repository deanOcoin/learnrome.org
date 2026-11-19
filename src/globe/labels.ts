// names on the globe are real text in the DOM, so they're crisp at any size, use the app's
// typefaces and never smear when the planet turns. each frame they're projected, culled at the
// horizon, gated by zoom and packed greedily by priority so nothing overprints anything else

import { Vector3 } from 'three';
import { toVec, type LonLat } from './geo';
import type { GlobeCamera } from './camera';

export type LabelKind = 'region' | 'polity' | 'place' | 'marker' | 'movement' | 'arrow';

export interface LabelSpec {
  id: string;
  at: LonLat;
  text: string;
  kind: LabelKind;
  /** higher wins a collision */
  priority: number;
  /** surface px per degree needed before it shows */
  minZoom?: number;
  maxZoom?: number;
  muted?: boolean;
  /** extra class: rank-1, glyph-battle, ... */
  variant?: string;
  /** svg markup drawn before the text */
  glyph?: string;
  /** degrees, for arrowheads */
  angleFrom?: LonLat;
  /** always shown, still takes space */
  pinned?: boolean;
}

interface Live {
  spec: LabelSpec;
  el: HTMLDivElement;
  pos: Vector3;
  w: number;
  h: number;
  shown: boolean;
}

export class LabelLayer {
  private live = new Map<string, Live>();
  /** what was drawn last frame, for hit-testing names under the pointer */
  private drawn: { id: string; kind: LabelKind; rect: [number, number, number, number] }[] = [];
  /** screen rectangles the chrome sits in (the year, the key, the buttons): names keep clear */
  avoid: [number, number, number, number][] = [];
  private measure: Live[] = [];
  private scratch = { x: 0, y: 0, front: false, facing: 0 };
  private tmp = new Vector3();

  constructor(private root: HTMLElement) {}

  set(specs: LabelSpec[]) {
    const keep = new Set(specs.map((s) => s.id));
    for (const [id, l] of this.live) {
      if (!keep.has(id)) {
        l.el.remove();
        this.live.delete(id);
      }
    }
    for (const s of specs) {
      const cur = this.live.get(s.id);
      if (cur && cur.spec.text === s.text && cur.spec.variant === s.variant && cur.spec.muted === s.muted && cur.spec.glyph === s.glyph) {
        cur.spec = s;
        toVec(s.at[0], s.at[1], cur.pos);
        continue;
      }
      cur?.el.remove();
      const el = document.createElement('div');
      el.className = `gl-label gl-${s.kind}${s.variant ? ` ${s.variant}` : ''}${s.muted ? ' gl-muted' : ''}`;
      el.setAttribute('aria-hidden', 'true');
      if (s.glyph) el.insertAdjacentHTML('beforeend', s.glyph);
      if (s.text) {
        const t = document.createElement('span');
        t.className = 'gl-t';
        t.textContent = s.text;
        el.appendChild(t);
      }
      el.style.opacity = '0';
      this.root.appendChild(el);
      const l: Live = { spec: s, el, pos: toVec(s.at[0], s.at[1]), w: 0, h: 0, shown: false };
      this.live.set(s.id, l);
      this.measure.push(l);
    }
  }

  update(cam: GlobeCamera) {
    // one layout read for everything new
    if (this.measure.length) {
      for (const l of this.measure) {
        l.w = l.el.offsetWidth;
        l.h = l.el.offsetHeight;
      }
      this.measure = [];
    }
    const camPos = cam.position;
    const focal = cam.focalPx();
    const W = cam.width;
    const H = cam.height;
    const cands: { l: Live; x: number; y: number; fade: number }[] = [];
    for (const l of this.live.values()) {
      const p = cam.project(l.pos, this.scratch);
      if (!p.front || p.x < -60 || p.y < -30 || p.x > W + 60 || p.y > H + 30) {
        this.hide(l);
        continue;
      }
      const s = l.spec;
      const dist = this.tmp.copy(l.pos).sub(camPos).length();
      const zoom = (focal / Math.max(1e-6, dist)) * (Math.PI / 180);
      if (!s.pinned && ((s.minZoom != null && zoom < s.minZoom) || (s.maxZoom != null && zoom > s.maxZoom))) {
        this.hide(l);
        continue;
      }
      // ease out toward the limb, where the planet foreshortens everything
      const fade = Math.min(1, Math.max(0, (p.facing - 0.04) / 0.16));
      if (fade <= 0.02 && !s.pinned) {
        this.hide(l);
        continue;
      }
      cands.push({ l, x: p.x, y: p.y, fade });
    }
    cands.sort((a, b) => (b.l.spec.pinned ? 1e6 : 0) + b.l.spec.priority - ((a.l.spec.pinned ? 1e6 : 0) + a.l.spec.priority));
    const placed: [number, number, number, number][] = [...this.avoid];
    this.drawn = [];
    const pad = 3;
    for (const c of cands) {
      const { l } = c;
      const s = l.spec;
      let x = c.x;
      let y = c.y;
      let rect: [number, number, number, number];
      if (s.kind === 'place' || s.kind === 'marker') {
        // the point sits on the location, the name to its right
        rect = [x - 5, y - l.h / 2, x + l.w, y + l.h / 2];
      } else if (s.kind === 'arrow') {
        rect = [x - 6, y - 6, x + 6, y + 6];
      } else {
        rect = [x - l.w / 2, y - l.h / 2, x + l.w / 2, y + l.h / 2];
      }
      const hit = placed.some((r) => rect[0] - pad < r[2] && rect[2] + pad > r[0] && rect[1] - pad < r[3] && rect[3] + pad > r[1]);
      // a name the window edge would cut in half reads worse than no name at all
      const cut = rect[0] < pad || rect[1] < pad || rect[2] > cam.width - pad || rect[3] > cam.height - pad;
      if ((hit || cut) && !s.pinned) {
        this.hide(l);
        continue;
      }
      placed.push(rect);
      this.drawn.push({ id: s.id, kind: s.kind, rect });
      if (s.kind === 'arrow' && s.angleFrom) {
        const from = cam.project(toVec(s.angleFrom[0], s.angleFrom[1], this.tmp), { x: 0, y: 0, front: false, facing: 0 });
        const ang = Math.atan2(y - from.y, x - from.x);
        l.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${ang.toFixed(3)}rad)`;
      } else if (s.kind === 'place' || s.kind === 'marker') {
        l.el.style.transform = `translate3d(${(x - 4).toFixed(1)}px, ${(y - l.h / 2).toFixed(1)}px, 0)`;
      } else {
        x -= l.w / 2;
        y -= l.h / 2;
        l.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
      const op = c.fade.toFixed(2);
      if (l.el.style.opacity !== op) l.el.style.opacity = op;
      l.shown = true;
    }
  }

  /** the topmost place name under a screen point, if any */
  hitPlace(x: number, y: number): string | null {
    for (let i = this.drawn.length - 1; i >= 0; i--) {
      const d = this.drawn[i];
      if (d.kind !== 'place') continue;
      const [a, b, c, e] = d.rect;
      if (x >= a - 4 && x <= c + 4 && y >= b - 4 && y <= e + 4) return d.id;
    }
    return null;
  }

  private hide(l: Live) {
    if (l.shown || l.el.style.opacity !== '0') {
      l.el.style.opacity = '0';
      l.shown = false;
    }
  }

  dispose() {
    for (const l of this.live.values()) l.el.remove();
    this.live.clear();
  }
}
