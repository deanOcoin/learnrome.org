import { isPigment, pigment } from '../paint/pigments';
import type { Paint, Pen, Role } from './types';

/**
 * a pen over a context already scaled to units (the box is 100 units tall). the paint decides
 * every colour, so a drawer written once serves every style.
 */
export function makePen(ctx: CanvasRenderingContext2D, paint: Paint, u: number): Pen {
  const colour = (role: Role, pig?: string): string => {
    // fire stays light in a silhouette, as a lamp in the dark does
    if (paint.mode === 'silhouette') return role === 'fire' ? paint.roles.fire : paint.body;
    if (pig && isPigment(pig)) return pigment(pig);
    return paint.roles[role];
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
        ctx.lineWidth = 1.1;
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
      ctx.lineWidth = o?.w ?? 0.8;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke(path);
      ctx.restore();
    },
    glow(x, y, r, c, alpha = 1) {
      if (r <= 0) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= alpha;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  };
}
