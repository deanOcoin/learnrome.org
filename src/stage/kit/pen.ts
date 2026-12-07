import { isPigment, pigment } from '../paint/pigments';
import type { Paint, Pen, Role } from './types';

/**
 * a pen over a context already scaled to units (the box is 100 units tall). the paint decides
 * every colour, so a drawer written once serves every style.
 *
 * light (glows) goes to its own canvases when they are given: the rasterizer lays it over the
 * drawing after the lit edges and the outline, which would otherwise trace a flame's soft halo in ink.
 */
export interface Light {
  /** light on the drawing: added to it where the drawing is, so it only ever brightens it */
  readonly on: CanvasRenderingContext2D;
  /** light off the drawing: the haze round a flame, laid behind the drawing */
  readonly off: CanvasRenderingContext2D;
}

export function makePen(ctx: CanvasRenderingContext2D, paint: Paint, u: number, light?: Light): Pen {
  const colour = (role: Role, pig?: string): string => {
    if (paint.mode === 'silhouette') {
      // fire stays light in a silhouette, as a lamp in the dark does; and a black-figure painter's
      // added white and red keep their colour where the style gives them one
      if (role === 'fire') return paint.roles.fire;
      if ((role === 'pale' || role === 'accent') && paint.roles[role] !== paint.body) return paint.roles[role];
      return paint.body;
    }
    if (pig && isPigment(pig)) return pigment(pig);
    return paint.roles[role];
  };

  // a line drawn in units grows with the drawing; past a couple of pixels it grows much more
  // slowly, so a building seen close doesn't get outlines as thick as a finger
  const width = (w: number): number => {
    const px = w * u;
    return (px <= 2.5 ? px : 2.5 + (px - 2.5) * 0.3) / u;
  };

  return {
    ctx,
    paint,
    u,
    colour,
    part(path, role, o) {
      ctx.save();
      if (o?.alpha !== undefined) ctx.globalAlpha *= o.alpha;
      if (paint.mode === 'line' && role !== 'fire') {
        ctx.fillStyle = paint.paper;
        ctx.fill(path);
        ctx.strokeStyle = paint.ink;
        ctx.lineWidth = width(1.1);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke(path);
      } else {
        ctx.fillStyle = colour(role, o?.pigment);
        ctx.fill(path);
      }
      ctx.restore();
    },
    line(path, o) {
      const a = o?.alpha ?? 1;
      if (paint.mode === 'silhouette' && paint.incision <= 0) return;
      ctx.save();
      if (paint.mode === 'silhouette') {
        ctx.globalAlpha *= a * paint.incision;
        ctx.strokeStyle = paint.incise;
      } else {
        ctx.globalAlpha *= a;
        ctx.strokeStyle = paint.ink;
      }
      ctx.lineWidth = width(o?.w ?? 0.8);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke(path);
      ctx.restore();
    },
    glow(x, y, r, c, alpha = 1) {
      if (r <= 0) return;
      if (!light) {
        disc(ctx, x, y, r, c, alpha);
        return;
      }
      disc(light.on, x, y, r, c, alpha);
      // off the drawing a glow can't add light: the stage lays a cut-out over the scene, so whatever
      // it holds covers what is behind it, and a flame's own colour over a brighter sky or paper
      // made a dark disc round it. there it is the colour lifted to a pale light, at the alpha that
      // adds the same light over the dark, so it never darkens what it covers. a silhouette stands
      // against the light, so it gets none: the flame's own brightness, and the stage's glow, light it
      if (paint.mode === 'silhouette') return;
      const [pale, k] = lifted(c);
      if (k > 0.01) disc(light.off, x, y, r, pale, alpha * k);
    },
  };
}

function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, alpha: number): void {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha *= alpha;
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  // a canvas gradient mixes colour and alpha separately, so fading to clear black would darken
  // the halo's edge into a ring: fade to the same colour, clear
  grad.addColorStop(0, c);
  grad.addColorStop(1, clearOf(c));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

// how light the haze off a drawing is: about the brightest paper a look lays down (the woodcut's)
const HAZE = 0.9;

/**
 * a glow's colour lifted toward white until it is at least HAZE light, and how much to thin it
 * by so it adds no more light over the dark than the colour did. black gives no light at all
 */
export function lifted(c: string): [string, number] {
  const rgb = channels(c);
  if (!rgb) return [c, 0];
  const l = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
  if (l >= HAZE) return [c, 1];
  const t = (HAZE - l) / (1 - l);
  const up = rgb.map((v) => Math.round(v + (255 - v) * t));
  return [`rgb(${up[0]}, ${up[1]}, ${up[2]})`, l / HAZE];
}

function channels(c: string): [number, number, number] | null {
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c);
  if (hex) return [parseInt(hex[1], 16), parseInt(hex[2], 16), parseInt(hex[3], 16)];
  const rgb = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(c);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

/** the same colour with no alpha: '#rrggbb' and 'rgb(r, g, b)' are what pigments and paints give */
export function clearOf(c: string): string {
  const rgb = channels(c);
  return rgb ? `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)` : 'rgba(0,0,0,0)';
}
