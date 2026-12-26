import {
  Color,
  DepthTexture,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NoToneMapping,
  OrthographicCamera,
  PlaneGeometry,
  RedFormat,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  UnsignedIntType,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import '../fx/builtin';
import type { Story, StyleId } from '../script';
import { isPigment } from '../paint/pigments';
import { buildPostShader } from '../styles/post';
import { rgb } from '../styles/paint';
import { styleOf } from '../styles';
import type { StyleDef } from '../styles/types';
import { heldFloor } from '../timeline/held';
import { layoutStory, sceneAt, type Layout } from '../timeline/layout';
import { frameInsets } from '../styles/frame';
import { Adapt } from './adapt';
import { SceneRig, seedOf, styleOfScene, type Env } from './build';
import { lighten, pig } from './colour';
import { SCREEN_VERT } from './glsl';
import { COMPOSITE_FRAG, DEPTH_FRAG, PASS_FRAG, TRANSITION_CODE } from './passes';
import { Sprites } from './sprites';

/**
 * the stage: a story drawn with three.js as a lit diorama of cut-outs. it has no loop of its own:
 * the player owns the clock and calls render(t) once a frame, and the same t always draws the
 * same picture. one renderer for the player's whole session; dispose() gives the context back.
 *
 *   const stage = new Stage({ canvas, small, reducedMotion, onLost, onRestored, onError });
 *   stage.load(story);
 *   await stage.prepare(0);           // the first scene's textures, a slice at a time
 *   stage.render(t);                  // every frame, from the player's clock
 */
export interface StageOpts {
  readonly canvas: HTMLCanvasElement;
  /** a phone: no antialiasing, a lower pixel-ratio cap, no bloom, fewer particles */
  readonly small?: boolean;
  /** stills, cuts, no particles or shake */
  readonly reducedMotion?: boolean;
  readonly onLost?: () => void;
  readonly onRestored?: () => void;
  /** a frame threw: called once, and the stage draws nothing more */
  readonly onError?: (e: unknown) => void;
  /** a scene's textures: slices done of total */
  readonly onProgress?: (scene: number, done: number, total: number) => void;
}

export interface StageStats {
  readonly fps: number;
  /** milliseconds of javascript in the last render */
  readonly ms: number;
  readonly dpr: number;
  readonly width: number;
  readonly height: number;
  readonly calls: number;
  readonly triangles: number;
  readonly textures: number;
  readonly programs: number;
  /** estimated texture memory of the cut-outs, every scene the stage holds */
  readonly textureMB: number;
  /** the part of it the scene on screen holds (its budget: about 150 MB, 80 on a phone) */
  readonly sceneMB: number;
  /** the side of the largest frame the scene's budget left its drawings, pixels (0: none needed) */
  readonly cap: number;
  /** scenes being drawn again at a new size, after a large resize */
  readonly renewing: number;
  readonly sprites: number;
  /** sprites still being drawn */
  readonly pending: number;
  readonly scene: number;
  readonly built: readonly number[];
  readonly copies: number;
  readonly lost: boolean;
  readonly broken: boolean;
}

export interface RenderOpts {
  /** a still under reduced motion: no transition, no motion of the camera's own */
  readonly still?: boolean;
}

interface Waiter {
  readonly i: number;
  readonly resolve: () => void;
}

const BLACK = new Color(0, 0, 0);

/**
 * texture budgets, bytes. a scene's drawings are sized to fit its own (the biggest drawn smaller
 * first, build.ts), so a scene stays near it whatever it asks for: Trajan's column, a hundred
 * carvings, measured 110 to 320 MB before; a held drawing's frames have one of their own. a phone
 * gets about half
 */
const SCENE_BUDGET = 150e6;
const SCENE_BUDGET_SMALL = 80e6;
const HOLD_BUDGET = 40e6;
const HOLD_BUDGET_SMALL = 18e6;
const SPRITE_BUDGET = 64e6;
const SPRITE_BUDGET_SMALL = 24e6;

// a resize this large (a phone turned, a window halved) draws the scene's textures again at the new
// size: in the meantime the old ones keep drawing, so nothing blinks. judged on the canvas's css
// size, never the pixel ratio: the frame rate steps that down a quarter at a time on a slow device,
// and a rebuild then (the scene's drawings again, its neighbours dropped) is the last thing it needs
interface Size {
  readonly h: number;
  readonly aspect: number;
}
function large(from: Size, to: Size): boolean {
  return Math.abs(Math.log(to.h / from.h)) > Math.log(1.3) || Math.abs(Math.log(to.aspect / from.aspect)) > Math.log(1.35);
}

export class Stage {
  private renderer: WebGLRenderer;
  private canvas: HTMLCanvasElement;
  private small: boolean;
  private reduced: boolean;
  private story: Story | null = null;
  private layoutCache: Layout | null = null;
  private override: StyleId | undefined;
  private rigs = new Map<number, SceneRig>();
  // a scene drawn again at a new size, building while the old rig keeps drawing; it takes over
  // once its textures are ready
  private fresh = new Map<number, SceneRig>();
  // the css size each rig was made at (large(), renew())
  private madeAt = new WeakMap<SceneRig, Size>();
  // each rig's number with the sprite cache, and the scene it draws (for ranking what to build)
  private users = new Map<number, number>();
  private nextUser = 1;
  private sprites: Sprites;
  /** bytes of texture one scene may take */
  private budget: number;
  private adaptive: Adapt;
  private resizeDue = false;
  private clearStage = false;
  private current = 0;
  private waiters: Waiter[] = [];
  private timer = 0;
  private lost = false;
  private broken = false;
  private reported = false;
  private disposed = false;
  private w = 1;
  private h = 1;
  private bw = 1;
  private bh = 1;
  private seed = 0;
  // targets
  private rtScene!: WebGLRenderTarget;
  private rtDepth!: WebGLRenderTarget;
  private rtA!: WebGLRenderTarget;
  private rtB!: WebGLRenderTarget;
  private floatDepth = false;
  // passes
  private passScene = new Scene();
  private passCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private passMesh: Mesh;
  private depthMat: ShaderMaterial;
  private compMat: ShaderMaterial;
  private passMat: ShaderMaterial;
  private postMats = new Map<string, ShaderMaterial>();
  private brokenPosts = new Set<string>();
  // each pass's uniforms as the style wrote them, and which passes carry this story's tune
  private postDefaults = new Map<string, Map<string, unknown>>();
  private tuned = new Set<string>();
  // timing
  private lastStart = 0;
  private lastMs = 0;
  private fpsEma = 0;
  private uploading = false;
  private redraw = false;

  constructor(private o: StageOpts) {
    this.canvas = o.canvas;
    this.small = !!o.small;
    this.reduced = !!o.reducedMotion;
    this.renderer = new WebGLRenderer({
      canvas: o.canvas,
      alpha: true,
      premultipliedAlpha: true,
      // every scene is drawn into a target and the screen gets one full-screen pass, so the
      // screen's own multisampling would smooth nothing; cut-outs are smoothed by their alpha
      antialias: false,
      stencil: false,
      depth: false,
      powerPreference: 'high-performance',
      // the lab takes screenshots of a canvas that has already been shown
      preserveDrawingBuffer: import.meta.env.DEV,
    });
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.setClearColor(BLACK, 0);
    this.renderer.info.autoReset = false;
    this.renderer.debug.onShaderError = (gl, program, vs, fs) => {
      // a style's pass that will not compile falls back to the frame as drawn (see post());
      // the log says why, in development
      if (import.meta.env.DEV) console.warn('stage: a shader did not compile', gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs), gl.getProgramInfoLog(program));
    };
    this.floatDepth = this.renderer.extensions.has('EXT_color_buffer_float');
    const max = Math.min(4096, this.renderer.capabilities.maxTextureSize);
    this.sprites = new Sprites(this.renderer, max, Math.min(2048, max), this.small ? SPRITE_BUDGET_SMALL : SPRITE_BUDGET);
    this.budget = this.small ? SCENE_BUDGET_SMALL : SCENE_BUDGET;
    const device = window.devicePixelRatio || 1;
    this.adaptive = new Adapt(device, this.small ? 1.5 : 2, 1, performance.now());

    this.passMesh = new Mesh(new PlaneGeometry(2, 2));
    this.passMesh.frustumCulled = false;
    this.passScene.add(this.passMesh);
    this.depthMat = new ShaderMaterial({
      vertexShader: SCREEN_VERT,
      fragmentShader: DEPTH_FRAG,
      uniforms: { tDepthRaw: { value: null }, uNear: { value: 0.05 }, uFar: { value: 4000 } },
      depthTest: false,
      depthWrite: false,
    });
    this.compMat = new ShaderMaterial({
      vertexShader: SCREEN_VERT,
      fragmentShader: COMPOSITE_FRAG,
      uniforms: {
        tA: { value: null },
        tB: { value: null },
        uP: { value: 0 },
        uKind: { value: 0 },
        uDip: { value: new Vector3() },
        uPaper: { value: new Vector3(...pig('parchment')) },
        uAspect: { value: 1 },
        uSeed: { value: 0 },
        uHole: { value: 0 },
        uFade: { value: 0 },
        uRound: { value: 0 },
        uFloor: { value: 0 },
        uFloorBase: { value: 0 },
        uFloorCol: { value: new Vector3(...pig('black-glaze')) },
      },
      depthTest: false,
      depthWrite: false,
      // the canvas is premultiplied: what this pass writes is what the page composites
      transparent: false,
    });
    this.passMat = new ShaderMaterial({ vertexShader: SCREEN_VERT, fragmentShader: PASS_FRAG, uniforms: { tScene: { value: null } }, depthTest: false, depthWrite: false });
    this.makeTargets();

    o.canvas.addEventListener('webglcontextlost', this.onLost, false);
    o.canvas.addEventListener('webglcontextrestored', this.onRestored, false);
    this.resize();
  }

  /* ------------------------------------------------------------ the story */

  load(story: Story): void {
    this.dropAll();
    this.story = story;
    this.tuned.clear();
    this.seed = seedOf(story.id);
    this.layoutCache = layoutStory(story, { styleInto: (s) => styleOf(s).into });
    this.current = 0;
    this.broken = false;
    this.reported = false;
  }

  /** the lab's look for every scene; undefined goes back to the story's own */
  setStyle(id: StyleId | undefined): void {
    if (id === this.override) return;
    this.override = id;
    this.dropAll();
    if (this.story) this.layoutCache = layoutStory(this.story, { styleInto: (s) => styleOf(id ?? s).into });
  }

  /** the story's clock: scenes, chapters and length */
  get layout(): Layout {
    return this.layoutCache ?? { length: 0, scenes: [], chapters: [] };
  }

  /** build a scene's textures ahead of time, a few milliseconds a slice; resolves when it can draw */
  prepare(i: number): Promise<void> {
    const story = this.story;
    if (!story || i < 0 || i >= story.scenes.length || this.disposed) return Promise.resolve();
    const rig = this.rig(i);
    if (rig.ready()) return this.compile(rig);
    return new Promise<void>((resolve) => {
      this.waiters.push({ i, resolve: () => void this.compile(rig).then(resolve) });
      this.schedule();
    });
  }

  isReady(i: number): boolean {
    const r = this.rigs.get(i);
    return !!r && r.ready();
  }

  /** 0 to 1: how much of a scene's textures is built */
  progress(i: number): number {
    const r = this.rigs.get(i);
    if (!r) return 0;
    const p = this.sprites.progress(r.env.user);
    return p.total ? p.done / p.total : 1;
  }

  /* ------------------------------------------------------------ drawing */

  render(t: number, opts?: RenderOpts): void {
    if (!this.story || this.lost || this.broken || this.disposed) return;
    const start = performance.now();
    try {
      // resizing clears the canvas, so do it just before drawing the replacement frame
      if (this.resizeDue) this.resize();
      this.frame(t, !!opts?.still);
    } catch (e) {
      this.broken = true;
      if (!this.reported) {
        this.reported = true;
        this.o.onError?.(e);
      }
      return;
    }
    const ms = performance.now() - start;
    if (this.lastStart) {
      const gap = start - this.lastStart;
      if (gap > 0 && gap < 250) this.fpsEma = this.fpsEma ? this.fpsEma * 0.92 + (1000 / gap) * 0.08 : 1000 / gap;
    }
    this.lastStart = start;
    this.lastMs = ms;
    this.resizeDue = this.adaptive.frame(start, ms, this.clearStage || this.uploading || this.sprites.pending > 0);
    this.uploading = false;
  }

  private frame(t: number, still: boolean): void {
    const story = this.story!;
    this.redraw = false;
    const at = sceneAt(this.layout, t);
    if (at.index < 0) return;
    if (at.index !== this.current) {
      this.current = at.index;
      this.keepNear(at.index);
    }
    this.renderer.info.reset();
    this.renew(at.index);
    const into = !still && at.into ? at.into : null;
    // the stage as a whole: past a scene's budget, the scene before this one goes once this one has
    // arrived (it comes back if a seek goes back to it), and with it every texture only it held.
    // the next, being built for what comes, stays. at a quarter again the budget, a heavy scene
    // (Elagabalus's run backwards, 147 MB) stayed in memory through the light one after it
    if (!at.into && this.sprites.bytes > this.budget) {
      const prev = this.rigs.get(at.index - 1);
      if (prev) {
        this.drop(prev);
        this.rigs.delete(at.index - 1);
      }
    }
    const a = this.rig(at.index);
    // the next scene starts building as soon as this one shows
    if (at.index + 1 < story.scenes.length) this.rig(at.index + 1);
    if (this.sprites.pending) this.schedule();
    // the globe draws the whole shot. clear the stage once, keeping the next scene warm
    if (!into && a.spec.kind === 'globe' && !a.spec.over?.length) {
      if (!this.clearStage) {
        this.renderer.setRenderTarget(null);
        this.renderer.setClearColor(BLACK, 0);
        this.renderer.clear(true, false, false);
        this.clearStage = true;
      }
      return;
    }
    this.clearStage = false;
    const calm = this.reduced || still;
    // first person on an upright screen: what is held stands on a floor at the picture's foot,
    // as tall as the scene's captions need (held.ts, which the player reads too)
    const fa = this.floorOf(a);
    this.drawScene(a, at.u, t, calm, this.rtA, fa);
    let b: SceneRig | null = null;
    if (into) {
      b = this.rig(into.from);
      this.drawScene(b, into.fromU, t, calm, this.rtB, this.floorOf(b));
    }
    const u = this.compMat.uniforms;
    u.tA.value = this.rtA.texture;
    u.tB.value = b ? this.rtB.texture : this.rtA.texture;
    u.uKind.value = into ? TRANSITION_CODE[into.kind] : 0;
    u.uP.value = into ? into.p : 1;
    const dip = into?.colour ? pig(into.colour) : into?.kind === 'flash' ? lighten(pig('flame'), 0.75) : into?.kind === 'ink' ? pig('ink') : pig('black-glaze');
    (u.uDip.value as Vector3).set(dip[0], dip[1], dip[2]);
    // a page turned is parchment, or the colour the story names; in a coin's look it is the coin's
    // own metal, and a coin into a coin turns over on its axis instead
    const page = into?.kind === 'turn' ? (into.colour ? pig(into.colour) : this.metalOf(a) ?? pig('parchment')) : pig('parchment');
    (u.uPaper.value as Vector3).set(page[0], page[1], page[2]);
    const coins = !!b && into?.kind === 'turn' && a.style.frame === 'roundel' && b.style.frame === 'roundel';
    // the coin's radius as the look draws its round field (frame.ts), in screen heights
    u.uRound.value = coins ? (this.h / 2 - frameInsets('coin', this.w, this.h).top) / this.h : 0;
    const fb = b ? this.floorOf(b) : 0;
    u.uFloor.value = b ? fb + (fa - fb) * (into?.p ?? 1) : fa;
    u.uFloorBase.value = u.uFloor.value > 0 ? frameInsets(a.style.id, this.w, this.h).bottom / this.h : 0;
    if (u.uFloor.value > 0) {
      const fc = floorColour(b && !a.floored ? b : a);
      (u.uFloorCol.value as Vector3).set(fc[0], fc[1], fc[2]);
    }
    u.uAspect.value = this.w / this.h;
    u.uSeed.value = (this.seed % 97) * 0.37;
    u.uHole.value = b ? b.hole + (a.hole - b.hole) * (into?.p ?? 1) : a.hole;
    u.uFade.value = 0;
    this.pass(this.compMat, null);
  }

  // the share of the height the floor a scene's held drawing stands on takes; 0 for most scenes
  private floorOf(rig: SceneRig): number {
    if (!rig.floored || !(this.h > 0)) return 0;
    return heldFloor(this.w, this.h, rig.spec, frameInsets(rig.style.id, this.w, this.h)) / this.h;
  }

  private drawScene(rig: SceneRig, u: number, t: number, calm: boolean, target: WebGLRenderTarget, floor = 0): void {
    const r = this.renderer;
    rig.update(u, { aspect: this.w / this.h, height: this.h, calm, floor });
    r.setRenderTarget(this.rtScene);
    r.setClearColor(BLACK, 0);
    r.clear(true, true, false);
    r.render(rig.scene, rig.camera);
    const overlay = rig.kind === 'globe';
    const def = rig.style;
    const post = this.post(def, overlay);
    if (post !== this.passMat && usesDepth(def)) {
      this.depthMat.uniforms.tDepthRaw.value = this.rtScene.depthTexture;
      this.depthMat.uniforms.uNear.value = rig.camera.near;
      this.depthMat.uniforms.uFar.value = rig.camera.far;
      this.pass(this.depthMat, this.rtDepth);
    }
    const pu = post.uniforms;
    pu.tScene.value = this.rtScene.texture;
    if (pu.tDepth) pu.tDepth.value = this.rtDepth.texture;
    if (pu.uRes) pu.uRes.value = [this.bw, this.bh];
    if (pu.uTime) pu.uTime.value = t;
    if (pu.uSeed) pu.uSeed.value = (this.seed % 1000) / 10;
    if (pu.uAspect) pu.uAspect.value = this.w / this.h;
    this.pass(post, target);
    this.checkPost(def, overlay, post);
  }

  private pass(mat: ShaderMaterial, target: WebGLRenderTarget | null): void {
    this.passMesh.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.passScene, this.passCam);
  }

  // the style's finishing pass, built by the styles' own buildPostShader
  private post(def: StyleDef, overlay: boolean): ShaderMaterial {
    const key = `${def.id}|${overlay ? 'o' : ''}`;
    if (this.brokenPosts.has(key)) return this.passMat;
    let m = this.postMats.get(key);
    if (!m) {
      try {
        // a phone gets the cheap glow: with none its fires and lamps barely showed
        const s = buildPostShader(def, { bloom: this.small ? 'cheap' : true, overlay });
        m = new ShaderMaterial({ vertexShader: s.vertexShader, fragmentShader: s.fragmentShader, uniforms: s.uniforms, depthTest: false, depthWrite: false });
      } catch (e) {
        if (import.meta.env.DEV) console.warn(`stage: the ${def.id} pass could not be built`, e);
        this.brokenPosts.add(key);
        return this.passMat;
      }
      this.postMats.set(key, m);
      this.postDefaults.set(key, new Map(Object.entries(m.uniforms).map(([k, u]) => [k, cloneValue(u.value)])));
    }
    if (!this.tuned.has(key)) {
      this.tune(m, key);
      this.tuned.add(key);
    }
    return m;
  }

  // the story's own settings for a pass (Story.tune): a number, a vector or a pigment's colour by
  // uniform name; every other uniform back to what the style wrote, so one story's bronze never
  // reaches the next story's coins
  private tune(m: ShaderMaterial, key: string): void {
    const defaults = this.postDefaults.get(key);
    const tune = this.story?.tune ?? {};
    for (const [name, u] of Object.entries(m.uniforms)) {
      const want = tune[name];
      if (want === undefined) {
        if (defaults?.has(name)) u.value = cloneValue(defaults.get(name));
      } else if (typeof want === 'string') {
        if (isPigment(want)) u.value = rgb(want);
      } else {
        u.value = typeof want === 'number' ? want : [...want];
      }
    }
  }

  // the metal of a coin look's pass (as the story tuned it), a little into its shadow: the colour a
  // coin's turn shows. null for a look that is not a coin
  private metalOf(rig: SceneRig): [number, number, number] | null {
    if (rig.style.frame !== 'roundel') return null;
    const u = this.postMats.get(`${rig.style.id}|`)?.uniforms;
    const m = u?.uMetal?.value as number[] | undefined;
    const d = u?.uMetalDark?.value as number[] | undefined;
    if (!m || !d || m.length < 3 || d.length < 3) return null;
    return [m[0] * 0.55 + d[0] * 0.45, m[1] * 0.55 + d[1] * 0.45, m[2] * 0.55 + d[2] * 0.45];
  }

  // a pass whose program failed to link draws nothing: use the frame as drawn from then on
  private checkPost(def: StyleDef, overlay: boolean, mat: ShaderMaterial): void {
    if (mat === this.passMat) return;
    const prog = (this.renderer.properties.get(mat) as { currentProgram?: { diagnostics?: { runnable: boolean } } }).currentProgram;
    if (prog?.diagnostics && !prog.diagnostics.runnable) {
      const key = `${def.id}|${overlay ? 'o' : ''}`;
      this.brokenPosts.add(key);
      this.postMats.delete(key);
      mat.dispose();
    }
  }

  /* ------------------------------------------------------------ scenes, textures */

  private rig(i: number): SceneRig {
    let r = this.rigs.get(i);
    if (r) return r;
    r = this.make(i);
    this.rigs.set(i, r);
    return r;
  }

  // a scene made into a rig at the size of the moment, its textures asked for
  private make(i: number): SceneRig {
    const story = this.story!;
    const user = this.nextUser++;
    this.users.set(user, i);
    const env: Env = {
      sprites: this.sprites,
      user,
      budget: this.budget,
      holdBudget: this.small ? HOLD_BUDGET_SMALL : HOLD_BUDGET,
      small: this.small,
      reduced: this.reduced,
      renderer: this.renderer,
      pxH: this.bh,
      aspect: this.w / this.h,
      seed: this.seed,
      style: (id) => styleOf(id),
    };
    const r = new SceneRig(env, story.scenes[i], i, styleOfScene(story.scenes[i], story.style, this.override));
    this.madeAt.set(r, { h: this.h, aspect: this.w / this.h });
    this.schedule();
    return r;
  }

  // keep the scene on screen and its neighbours; everything further goes, textures and all
  private keepNear(i: number): void {
    for (const map of [this.rigs, this.fresh]) {
      for (const [k, r] of [...map]) {
        if (Math.abs(k - i) <= 1) continue;
        this.drop(r);
        map.delete(k);
      }
    }
  }

  private drop(r: SceneRig): void {
    r.dispose();
    this.users.delete(r.env.user);
  }

  // after a large resize: the scene on screen is built again at the new size behind the one
  // drawing, and takes over when its textures are in; its neighbours go, and come back at the new
  // size when they are wanted. a rig built at the size of the moment is left as it is
  private renew(i: number): void {
    const now: Size = { h: this.h, aspect: this.w / this.h };
    const moved = (r: SceneRig) => large(this.madeAt.get(r) ?? now, now);
    for (const [k, r] of [...this.rigs]) {
      if (!moved(r)) continue;
      if (k !== i) {
        const f = this.fresh.get(k);
        if (f) {
          this.drop(f);
          this.fresh.delete(k);
        }
        this.drop(r);
        this.rigs.delete(k);
        continue;
      }
      let f = this.fresh.get(k);
      if (f && moved(f)) {
        this.drop(f);
        this.fresh.delete(k);
        f = undefined;
      }
      if (!f) {
        f = this.make(k);
        this.fresh.set(k, f);
      }
    }
    this.swap();
  }

  // a scene built again at the new size takes over from the old one once its textures are in
  private swap(): void {
    for (const [k, f] of [...this.fresh]) {
      if (!f.ready()) continue;
      const old = this.rigs.get(k);
      if (old) this.drop(old);
      this.rigs.set(k, f);
      this.fresh.delete(k);
      void this.compile(f);
      this.redraw = true;
    }
  }

  /**
   * the picture last drawn is out of date though the time has not moved (a scene built again at a
   * new size has taken over): whoever owns the clock draws once more, even paused
   */
  get stale(): boolean {
    return this.redraw;
  }

  private async compile(rig: SceneRig): Promise<void> {
    try {
      await this.renderer.compileAsync(rig.scene, rig.camera);
    } catch {
      // compiling ahead only saves a stall; the first frame compiles anyway
    }
  }

  private schedule(): void {
    if (this.timer || this.disposed || this.lost) return;
    this.timer = window.setTimeout(this.tick, 0);
  }

  // a few milliseconds of drawing textures, then the page gets its frame back
  private tick = () => {
    this.timer = 0;
    if (this.disposed || this.lost) return;
    const before = this.sprites.pending;
    const current = this.current;
    const wanted = new Set(this.waiters.map((w) => w.i));
    let left = false;
    try {
      left = this.sprites.pump(this.small ? 5 : 7, (s) => {
        let best = Infinity;
        for (const u of s.users) {
          const i = this.users.get(u);
          if (i !== undefined) best = Math.min(best, Math.abs(i - current) * 2 + (wanted.has(i) ? 0 : 1));
        }
        return best;
      });
    } catch (e) {
      // a drawing that fails is left out inside pump(); this only keeps the slices coming
      if (import.meta.env.DEV) console.warn('stage: building textures failed', e);
      left = this.sprites.pending > 0;
    }
    if (this.sprites.pending !== before) this.uploading = true;
    if (this.fresh.size) this.swap();
    for (const w of [...this.waiters]) {
      const rig = this.rigs.get(w.i);
      const p = rig ? this.sprites.progress(rig.env.user) : { done: 0, total: 0 };
      this.o.onProgress?.(w.i, p.done, p.total);
      if (!rig || rig.ready()) {
        this.waiters.splice(this.waiters.indexOf(w), 1);
        w.resolve();
      }
    }
    if (left) this.timer = window.setTimeout(this.tick, 4);
  };

  private dropAll(): void {
    for (const r of this.rigs.values()) r.dispose();
    for (const r of this.fresh.values()) r.dispose();
    this.rigs.clear();
    this.fresh.clear();
    this.users.clear();
    for (const w of this.waiters) w.resolve();
    this.waiters = [];
  }

  /* ------------------------------------------------------------ size, loss, the end */

  resize(): void {
    if (this.disposed) return;
    const w = Math.max(1, this.canvas.clientWidth || this.canvas.width);
    const h = Math.max(1, this.canvas.clientHeight || this.canvas.height);
    this.resizeDue = false;
    this.clearStage = false;
    const dpr = this.adaptive.dpr;
    this.w = w;
    this.h = h;
    this.renderer.setDrawingBufferSize(w, h, dpr);
    this.bw = this.canvas.width;
    this.bh = this.canvas.height;
    this.rtScene.setSize(this.bw, this.bh);
    this.rtDepth.setSize(this.bw, this.bh);
    this.rtA.setSize(this.bw, this.bh);
    this.rtB.setSize(this.bw, this.bh);
  }

  private makeTargets(): void {
    const opts = { depthBuffer: false, stencilBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, type: UnsignedByteType, generateMipmaps: false };
    const depth = new DepthTexture(1, 1, UnsignedIntType);
    this.rtScene = new WebGLRenderTarget(1, 1, { ...opts, depthBuffer: true, depthTexture: depth });
    // half floats keep near depths apart, where the styles' outlines and reliefs need them
    this.rtDepth = new WebGLRenderTarget(1, 1, { ...opts, type: this.floatDepth ? HalfFloatType : UnsignedByteType, format: this.floatDepth ? RedFormat : RGBAFormat });
    this.rtA = new WebGLRenderTarget(1, 1, opts);
    this.rtB = new WebGLRenderTarget(1, 1, opts);
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    if (this.disposed) return;
    this.lost = true;
    clearTimeout(this.timer);
    this.timer = 0;
    this.o.onLost?.();
  };

  // the context is back: every gpu thing is rebuilt from the story and the scene on screen
  private onRestored = () => {
    if (this.disposed) return;
    this.lost = false;
    this.dropAll();
    this.sprites.dispose();
    for (const m of this.postMats.values()) m.dispose();
    this.postMats.clear();
    this.postDefaults.clear();
    this.tuned.clear();
    this.brokenPosts.clear();
    for (const rt of [this.rtScene, this.rtDepth, this.rtA, this.rtB]) rt.dispose();
    this.makeTargets();
    this.resize();
    if (this.story) void this.prepare(this.current);
    this.o.onRestored?.();
  };

  /**
   * for the lab: draw n frames from t0, dt apart, waiting for the gpu after each, and say how long
   * a frame took (milliseconds: mean and worst). nothing a player needs
   */
  timeFrames(t0: number, dt: number, n: number): { mean: number; worst: number } {
    const gl = this.renderer.getContext();
    const px = new Uint8Array(4);
    let sum = 0;
    let worst = 0;
    for (let i = 0; i < n; i++) {
      const a = performance.now();
      this.render(t0 + i * dt);
      // reading a pixel back waits for the gpu to finish the frame (finish() alone does not, in Chrome)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const ms = performance.now() - a;
      sum += ms;
      worst = Math.max(worst, ms);
    }
    return { mean: Math.round((sum / Math.max(1, n)) * 100) / 100, worst: Math.round(worst * 100) / 100 };
  }

  stats(): StageStats {
    const info = this.renderer.info;
    let copies = 0;
    for (const r of this.rigs.values()) copies += r.counts().copies;
    return {
      fps: Math.round(this.fpsEma * 10) / 10,
      ms: Math.round(this.lastMs * 100) / 100,
      dpr: this.adaptive.dpr,
      width: this.bw,
      height: this.bh,
      calls: info.render.calls,
      triangles: info.render.triangles,
      textures: info.memory.textures,
      programs: info.programs?.length ?? 0,
      textureMB: Math.round(this.sprites.bytes / 1e5) / 10,
      sceneMB: (() => {
        const r = this.rigs.get(this.current);
        return r ? Math.round(this.sprites.bytesOf(r.env.user) / 1e5) / 10 : 0;
      })(),
      cap: (() => {
        const c = this.rigs.get(this.current)?.cap ?? Infinity;
        return Number.isFinite(c) ? c : 0;
      })(),
      renewing: this.fresh.size,
      sprites: this.sprites.size,
      pending: this.sprites.pending,
      scene: this.current,
      built: [...this.rigs.keys()].sort((a, b) => a - b),
      copies,
      lost: this.lost,
      broken: this.broken,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    clearTimeout(this.timer);
    this.dropAll();
    this.sprites.dispose();
    for (const m of this.postMats.values()) m.dispose();
    this.postMats.clear();
    this.postDefaults.clear();
    this.tuned.clear();
    this.depthMat.dispose();
    this.compMat.dispose();
    this.passMat.dispose();
    this.passMesh.geometry.dispose();
    for (const rt of [this.rtScene, this.rtDepth, this.rtA, this.rtB]) rt.dispose();
    this.renderer.dispose();
    // dispose() alone keeps the context until garbage collection, and a page past its limit
    // loses its oldest context, which is the globe's
    this.renderer.forceContextLoss();
    this.canvas.removeEventListener('webglcontextlost', this.onLost, false);
    this.canvas.removeEventListener('webglcontextrestored', this.onRestored, false);
  }
}

// the floor first person stands on upright: the look's own ground colour at its deepest (a
// blueprint's navy, a pot's dark clay), or the glaze's black where the look has none. a film's is
// its own bar, the black its subtitles sit in on a wide screen: the glaze's warm brown stood out
// as a lighter band under a night scene (the Rubicon, the Hydaspes)
function floorColour(rig: SceneRig): readonly [number, number, number] {
  if (rig.style.frame === 'letterbox') return pig('letterbox');
  const field = rig.style.world.field;
  if (!field) return pig('black-glaze');
  const f = pig(field);
  return [f[0] * 0.16, f[1] * 0.16, f[2] * 0.16];
}

// whether a style's pass reads depth (an outline, a relief), so the depth pass can be skipped
function usesDepth(def: StyleDef): boolean {
  return /tDepth|depthAt|nearAt|embossDepth/.test(def.post.frag);
}

// a uniform's value copied, so restoring a default never shares an array with a tuned one
function cloneValue(v: unknown): unknown {
  return Array.isArray(v) ? [...v] : v;
}
