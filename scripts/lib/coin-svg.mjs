// a ruler's coin as an svg file, for the static pages. the app strikes each coin into a canvas
// (drawCoinPortrait, src/stage/kit/figures/coin.ts); here the same drawing runs against a
// stand-in canvas that writes every fill and stroke down as svg, so the coin on a page is the
// coin in the app. only what the coin drawer uses is here: anything else stops the build rather
// than drawing something else. no text from the roster reaches the file, only numbers and the
// pigments' colours, and both are checked on the way in.

// a number as the file writes it: two places for a transform, a width or an opacity, one for a
// point on a shape, which the coin draws in a box a hundred wide (a tenth is a ninth of a pixel
// on the largest coin the pages show)
function num(n, places = 2) {
  if (typeof n !== 'number' || !Number.isFinite(n)) throw new Error(`coin-svg: ${JSON.stringify(n)} is not a number`);
  const f = 10 ** places;
  const r = Math.round(n * f) / f;
  return Object.is(r, -0) ? '0' : String(r);
}
const pt = (n) => num(n, 1);

function colour(c) {
  if (typeof c !== 'string' || !/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(c)) throw new Error(`coin-svg: ${JSON.stringify(c)} is not a colour`);
  return c.toLowerCase();
}

const JOINS = new Set(['miter', 'round', 'bevel']);
const CAPS = new Set(['butt', 'round', 'square']);
const TAU = Math.PI * 2;
const near = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;

/** Path2D as far as the coin uses it, kept as svg path data and a list of what made it */
export class Path {
  constructor(from) {
    if (typeof from === 'string') throw new Error('coin-svg: a path from text is not drawn here');
    this.d = '';
    this.ops = [];
    this.at = null;
    this.from = null;
    if (from !== undefined) this.addPath(from);
  }
  moveTo(x, y) {
    this.d += `M${pt(x)} ${pt(y)}`;
    this.ops.push('M');
    this.at = [x, y];
    this.from = [x, y];
  }
  lineTo(x, y) {
    if (!this.at) return this.moveTo(x, y);
    this.d += `L${pt(x)} ${pt(y)}`;
    this.ops.push('L');
    this.at = [x, y];
  }
  bezierCurveTo(a, b, c, d, x, y) {
    if (!this.at) this.moveTo(a, b);
    this.d += `C${pt(a)} ${pt(b)} ${pt(c)} ${pt(d)} ${pt(x)} ${pt(y)}`;
    this.ops.push('C');
    this.at = [x, y];
  }
  quadraticCurveTo(a, b, x, y) {
    if (!this.at) this.moveTo(a, b);
    this.d += `Q${pt(a)} ${pt(b)} ${pt(x)} ${pt(y)}`;
    this.ops.push('Q');
    this.at = [x, y];
  }
  closePath() {
    if (!this.at) return;
    this.d += 'Z';
    this.ops.push('Z');
    this.at = this.from;
  }
  arc(x, y, r, a0, a1, ccw = false) {
    this.ellipse(x, y, r, r, 0, a0, a1, ccw);
  }
  // as the canvas draws it: a line to where the arc starts (none if it is there already), then
  // the arc, a whole turn or more being the whole ellipse. written in quarters at most, so no svg
  // arc is ever ambiguous
  ellipse(x, y, rx, ry, rot, a0, a1, ccw = false) {
    if (!(rx >= 0 && ry >= 0)) throw new Error('coin-svg: an ellipse with a negative radius');
    [x, y, rot, a0, a1].forEach((v) => num(v));
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const point = (a) => [x + rx * Math.cos(a) * cos - ry * Math.sin(a) * sin, y + rx * Math.cos(a) * sin + ry * Math.sin(a) * cos];
    let sweep = ccw ? a0 - a1 : a1 - a0;
    sweep = sweep >= TAU ? TAU : ((sweep % TAU) + TAU) % TAU;
    const start = point(a0);
    if (!this.at) this.moveTo(...start);
    else if (!near(this.at, start)) this.lineTo(...start);
    const dir = ccw ? -1 : 1;
    const n = Math.max(1, Math.ceil(sweep / (Math.PI / 2) - 1e-9));
    for (let i = 1; i <= n; i++) {
      const [px, py] = point(a0 + (dir * sweep * i) / n);
      this.d += `A${num(rx)} ${num(ry)} ${pt((rot * 180) / Math.PI)} 0 ${ccw ? 0 : 1} ${pt(px)} ${pt(py)}`;
    }
    // a whole circle is kept as one, so it can be written as a circle
    this.ops.push(sweep === TAU && rx === ry ? { x, y, r: rx } : 'A');
    this.at = point(a0 + dir * sweep);
  }
  addPath(p) {
    if (!(p instanceof Path)) throw new Error('coin-svg: addPath takes a path');
    this.d += p.d;
    this.ops.push(...p.ops);
    if (p.at) {
      this.at = p.at;
      this.from = p.from;
    }
  }
  /** the circle this path is, if it is one and nothing else */
  circle() {
    const o = this.ops.at(-1) === 'Z' ? this.ops.slice(0, -1) : this.ops;
    return o.length === 2 && o[0] === 'M' && typeof o[1] === 'object' ? o[1] : null;
  }
}

class Gradient {
  constructor(kind, at) {
    at.forEach((v) => num(v));
    this.kind = kind;
    this.at = at;
    this.stops = [];
  }
  addColorStop(offset, c) {
    if (!(offset >= 0 && offset <= 1)) throw new Error(`coin-svg: a stop at ${offset}`);
    this.stops.push([offset, colour(c)]);
  }
}

/** CanvasRenderingContext2D as far as the coin uses it: every fill and stroke is kept, to be written at the end */
class Context {
  constructor() {
    this.parts = [];
    this.defs = [];
    this.stack = [];
    this.path = new Path();
    this.m = [1, 0, 0, 1, 0, 0];
    this.globalAlpha = 1;
    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.lineJoin = 'miter';
    this.lineCap = 'butt';
  }
  save() {
    const { m, globalAlpha, fillStyle, strokeStyle, lineWidth, lineJoin, lineCap } = this;
    this.stack.push({ m: [...m], globalAlpha, fillStyle, strokeStyle, lineWidth, lineJoin, lineCap });
  }
  restore() {
    const s = this.stack.pop();
    if (s) Object.assign(this, s);
  }
  transform(a, b, c, d, e, f) {
    const [A, B, C, D, E, F] = this.m;
    this.m = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F];
  }
  scale(x, y) {
    this.transform(x, 0, 0, y, 0, 0);
  }
  translate(x, y) {
    this.transform(1, 0, 0, 1, x, y);
  }
  beginPath() {
    this.path = new Path();
  }
  moveTo(x, y) {
    this.path.moveTo(x, y);
  }
  lineTo(x, y) {
    this.path.lineTo(x, y);
  }
  bezierCurveTo(a, b, c, d, x, y) {
    this.path.bezierCurveTo(a, b, c, d, x, y);
  }
  quadraticCurveTo(a, b, x, y) {
    this.path.quadraticCurveTo(a, b, x, y);
  }
  arc(...a) {
    this.path.arc(...a);
  }
  ellipse(...a) {
    this.path.ellipse(...a);
  }
  closePath() {
    this.path.closePath();
  }
  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    return new Gradient('radial', [x0, y0, r0, x1, y1, r1]);
  }
  createLinearGradient(x0, y0, x1, y1) {
    return new Gradient('linear', [x0, y0, x1, y1]);
  }
  // a gradient is laid out in the space of the shape it fills, as the canvas lays it out at the
  // moment of the fill: the shape carries the transform, and the gradient sits inside it
  paint(style) {
    if (!(style instanceof Gradient)) return colour(style);
    const id = `g${this.defs.length}`;
    const stops = style.stops.map(([o, c]) => `<stop offset="${num(o)}" stop-color="${c}"/>`).join('');
    const [a, b, c, d, e, f] = style.at.map((v) => num(v));
    this.defs.push(
      style.kind === 'radial'
        ? `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" fx="${a}" fy="${b}" fr="${c}" cx="${d}" cy="${e}" r="${f}">${stops}</radialGradient>`
        : `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${a}" y1="${b}" x2="${c}" y2="${d}">${stops}</linearGradient>`
    );
    return `url(#${id})`;
  }
  // paint is asked for only when the shape shows, so no gradient is written that nothing uses
  keep(path, paint) {
    if (!path.d || this.globalAlpha <= 0) return;
    const alpha = this.globalAlpha < 1 ? ` opacity="${num(this.globalAlpha)}"` : '';
    this.parts.push({ m: this.m.map((v) => num(v)).join(' '), d: path.d, circle: path.circle(), paint: `${paint()}${alpha}` });
  }
  fill(a, b) {
    const path = a instanceof Path ? a : this.path;
    const rule = typeof a === 'string' ? a : (b ?? 'nonzero');
    if (rule !== 'nonzero' && rule !== 'evenodd') throw new Error(`coin-svg: a fill rule called ${JSON.stringify(rule)}`);
    this.keep(path, () => `fill="${this.paint(this.fillStyle)}"${rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}`);
  }
  stroke(a) {
    const path = a instanceof Path ? a : this.path;
    if (!JOINS.has(this.lineJoin) || !CAPS.has(this.lineCap)) throw new Error('coin-svg: a line join or cap the canvas does not have');
    this.keep(path, () => `fill="none" stroke="${this.paint(this.strokeStyle)}" stroke-width="${num(this.lineWidth)}" stroke-linejoin="${this.lineJoin}" stroke-linecap="${this.lineCap}"`);
  }
  // the shapes in the order they were drawn. a shape drawn more than once (the head is filled
  // and stroked four times over) is written once among the definitions and used after that, a
  // whole circle is a circle, and shapes drawn under one transform share a group
  svg() {
    const uses = new Map();
    for (const p of this.parts) if (!p.circle && p.d.length > 120) uses.set(p.d, (uses.get(p.d) ?? 0) + 1);
    const shared = new Map([...uses].filter(([, n]) => n > 1).map(([d], i) => [d, `p${i}`]));
    const shape = (p) =>
      p.circle
        ? `<circle cx="${pt(p.circle.x)}" cy="${pt(p.circle.y)}" r="${num(p.circle.r)}" ${p.paint}/>`
        : shared.has(p.d)
          ? `<use href="#${shared.get(p.d)}" ${p.paint}/>`
          : `<path d="${p.d}" ${p.paint}/>`;
    const out = [];
    for (let i = 0; i < this.parts.length; ) {
      const m = this.parts[i].m;
      let j = i;
      while (j < this.parts.length && this.parts[j].m === m) j++;
      const run = this.parts.slice(i, j).map(shape).join('\n');
      out.push(m === '1 0 0 1 0 0' ? run : `<g transform="matrix(${m})">\n${run}\n</g>`);
      i = j;
    }
    const defs = [...this.defs, ...[...shared].map(([d, id]) => `<path id="${id}" d="${d}"/>`)];
    return `${defs.length ? `<defs>\n${defs.join('\n')}\n</defs>\n` : ''}${out.join('\n')}`;
  }
}

// the drawer sees the context through this: a method or a setting the stand-in does not have
// stops the build by name, rather than leaving the page's coin quietly unlike the app's (a shadow
// or a clip the svg never draws). a value the canvas would ignore is ignored here too
const SETTINGS = new Set(['globalAlpha', 'fillStyle', 'strokeStyle', 'lineWidth', 'lineJoin', 'lineCap']);
const OWN = new Set(['path', 'm']);
function strict(ctx) {
  return new Proxy(ctx, {
    get(target, key, receiver) {
      if (typeof key === 'string' && !(key in target)) throw new Error(`coin-svg: the coin drawer uses ctx.${key}, which the pages' svg canvas does not draw (scripts/lib/coin-svg.mjs)`);
      return Reflect.get(target, key, receiver);
    },
    set(target, key, value, receiver) {
      if (!SETTINGS.has(key) && !OWN.has(key)) throw new Error(`coin-svg: the coin drawer sets ctx.${String(key)}, which the pages' svg canvas does not draw (scripts/lib/coin-svg.mjs)`);
      if (key === 'globalAlpha' && !(typeof value === 'number' && value >= 0 && value <= 1)) return true;
      if (key === 'lineWidth' && !(typeof value === 'number' && value > 0 && Number.isFinite(value))) return true;
      return Reflect.set(target, key, value, receiver);
    },
  });
}

/**
 * the svg of a coin px pixels square: draw is drawCoinPortrait, coin the ruler's features, grey
 * the flat grey coin of a ruler in grey. the drawer makes its shapes with Path2D, so for the
 * length of the call Path2D is the stand-in above
 */
export function coinSvg(draw, coin, px, grey) {
  if (!Number.isInteger(px) || px < 8 || px > 512) throw new Error(`coin-svg: a coin ${px} pixels wide`);
  const ctx = new Context();
  const had = Object.hasOwn(globalThis, 'Path2D');
  const was = globalThis.Path2D;
  globalThis.Path2D = Path;
  try {
    draw(strict(ctx), px, coin, { grey: grey === true });
  } finally {
    if (had) globalThis.Path2D = was;
    else delete globalThis.Path2D;
  }
  if (!ctx.parts.length) throw new Error('coin-svg: the coin drew nothing');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}">\n${ctx.svg()}\n</svg>\n`;
}
