// borders, outlines and the paths armies and peoples took, drawn on the sphere with a width
// measured in screen pixels so they stay crisp at every distance

import { DoubleSide, Mesh, NormalBlending, Scene, ShaderMaterial, Vector4, type IUniform } from 'three';
import { LINE_FRAG, LINE_GAPS, LINE_VERT } from './shaders';
import { joinLines, lineBuffers, lineGeometry, type LineBuffers } from './mesh';
import { cssLinear } from './palette';
import type { LonLat } from './geo';

export interface LineStyle {
  colour: string; // css variable
  width: number; // css px
  opacity: number;
  dash?: [number, number]; // css px on, off
  lit?: boolean; // dims on the night side
  rim?: number; // css px of dark edge either side, for a pale line over pale land
}

/** a stretch of a set that never changes: built the first time its key is asked for, then joined in as it is */
export interface LinePart {
  key: string;
  lines: () => LonLat[][];
}

// the parts a set keeps built. every arc of Rome's borders must fit, or a scrub builds them over and over
export const KEEP_PARTS = 500;

export class LineSet {
  mesh: Mesh | null = null;
  readonly mat: ShaderMaterial;
  length = 0;
  opacity = 0;
  target = 0;
  private order: number;

  constructor(
    private scene: Scene,
    shared: Record<string, IUniform>,
    public style: LineStyle,
    order = 0,
    // 'screen' lines are drawn onto the finished frame, which holds display-encoded colour;
    // 'overlay' lines go into the territory target, which is mixed into the land in linear light
    target: 'screen' | 'overlay' = 'screen'
  ) {
    this.mat = new ShaderMaterial({
      defines: target === 'screen' ? { ENCODE: '' } : {},
      vertexShader: LINE_VERT,
      fragmentShader: LINE_FRAG,
      uniforms: {
        uViewport: shared.uViewportCss,
        uCamPos: shared.uCamPos,
        uSun: shared.uSun,
        uPxPerRad: shared.uPxPerRad,
        uWidth: { value: style.width },
        uRim: { value: style.rim ?? 0 },
        uLift: { value: 1.0 },
        uColor: { value: cssLinear(style.colour) },
        uOpacity: { value: 0 },
        uDash: { value: style.dash ?? [0, 0] },
        uProgress: { value: 1 },
        uLength: { value: 1 },
        uLit: { value: style.lit === false ? 0 : 1 },
        uTail: { value: 0 },
        // the time lens's circle, shared; which side of it this set draws on (0: both)
        uLens: shared.uLens ?? { value: new Vector4() },
        uLensSide: { value: 0 },
        // the names this set is cut under (labels.ts gaps), shared; 1 for the works' own lines
        uGaps: shared.uGaps ?? { value: Array.from({ length: LINE_GAPS }, () => new Vector4()) },
        uGapOn: { value: 0 },
      },
      transparent: true,
      blending: NormalBlending,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
      // a strip's winding flips with the line's direction on screen; the shader culls the far
      // side of the planet itself
      side: DoubleSide,
    });
    this.order = order;
  }

  set(lines: LonLat[][], opacity = this.style.opacity) {
    this.drawn = null;
    this.replace(lineGeometry(lines), opacity);
  }

  // a set drawn from many stable parts (the world's borders, one part per polity phase; Rome's, one per arc) keeps
  // each part's buffers, so a change of year joins what it has instead of densifying every
  // border on Earth again. a phase's borders and an arc never change, so a part can't go stale
  private drawn: string[] | null = null;
  private parts = new Map<string, LineBuffers | null>();

  setParts(parts: LinePart[], opacity = this.style.opacity) {
    // years often have the same borders. keep their joined buffers on the gpu
    const drawn = this.drawn;
    if (drawn && drawn.length === parts.length && parts.every((p, i) => p.key === drawn[i])) {
      this.target = this.mesh ? opacity : 0;
      return;
    }
    this.drawn = parts.map((p) => p.key);
    const bufs: LineBuffers[] = [];
    for (const p of parts) {
      let b = this.parts.get(p.key);
      if (b === undefined) b = lineBuffers(p.lines());
      else this.parts.delete(p.key);
      this.parts.set(p.key, b);
      if (b) bufs.push(b);
    }
    while (this.parts.size > KEEP_PARTS) this.parts.delete(this.parts.keys().next().value as string);
    this.replace(joinLines(bufs), opacity);
  }

  /** build a part's buffers ahead of the year that joins it in (a story warming its years) */
  warm(key: string, lines: () => LonLat[][]) {
    if (this.parts.has(key)) return;
    this.parts.set(key, lineBuffers(lines()));
    while (this.parts.size > KEEP_PARTS) this.parts.delete(this.parts.keys().next().value as string);
  }

  /** opacity and how much of the line is drawn, at once and with no fade: a story sets them every frame */
  hold(opacity: number, progress = 1) {
    this.opacity = this.target = opacity;
    this.mat.uniforms.uOpacity.value = opacity;
    this.mat.uniforms.uProgress.value = progress;
    if (this.mesh) this.mesh.visible = opacity > 0.002 && progress > 0;
  }

  private replace(built: ReturnType<typeof joinLines>, opacity: number) {
    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh = null;
    }
    this.target = built ? opacity : 0;
    if (!built) return;
    this.length = built.length;
    this.mat.uniforms.uLength.value = Math.max(1e-6, built.length);
    this.mesh = new Mesh(built.geom, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = this.order;
    this.scene.add(this.mesh);
  }

  restyle(style: Partial<LineStyle>) {
    this.style = { ...this.style, ...style };
    if (style.colour) this.mat.uniforms.uColor.value = cssLinear(style.colour);
    if (style.width != null) this.mat.uniforms.uWidth.value = style.width;
    if (style.dash) this.mat.uniforms.uDash.value = style.dash;
  }

  animate(dt: number, rate = 0.25): boolean {
    if (Math.abs(this.opacity - this.target) < 0.002) {
      this.opacity = this.target;
      this.mat.uniforms.uOpacity.value = this.opacity;
      return false;
    }
    this.opacity += (this.target - this.opacity) * (1 - Math.exp(-dt / rate));
    this.mat.uniforms.uOpacity.value = this.opacity;
    return true;
  }

  dispose() {
    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
    }
    this.mat.dispose();
  }
}
