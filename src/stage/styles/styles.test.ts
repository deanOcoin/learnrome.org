import { describe, expect, it } from 'vitest';
import { ROLES } from '../kit/types';
import { isPigment, PIGMENTS } from '../paint/pigments';
import type { StyleId, TransitionKind } from '../script';
import { frameInsets } from './frame';
import { GLSL_LIB } from './glsl';
import { STYLE_IDS, STYLES } from './index';
import { rgb, rgbList } from './paint';
import { buildPostShader, CONTRACT_UNIFORMS } from './post';
import type { StyleDef } from './types';

// every look the script can ask for: a StyleId added to script.ts without a style fails the
// typecheck here, and the runtime check below compares this list with STYLES
const EVERY: Readonly<Record<StyleId, true>> = {
  cinema: true,
  'vase-black': true,
  'vase-red': true,
  relief: true,
  mosaic: true,
  'gold-mosaic': true,
  fresco: true,
  coin: true,
  papyrus: true,
  ink: true,
  theatre: true,
  shadow: true,
  blueprint: true,
  stone: true,
  woodcut: true,
};

const TRANSITIONS: readonly TransitionKind[] = ['cut', 'dip', 'fade', 'wipe', 'iris', 'ink', 'flash', 'turn'];
const WORDS: readonly StyleDef['words'][] = ['plain', 'serif', 'carved', 'hand'];
const FRAMES: readonly StyleDef['frame'][] = ['none', 'meander', 'border', 'roundel', 'scroll', 'proscenium', 'letterbox'];
const COLOURS = new Set<string>(Object.values(PIGMENTS));

const defs = Object.entries(STYLES) as [StyleId, StyleDef][];

// the glsl with comments taken out, so the checks below read only code
function code(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

describe('the styles', () => {
  it('has a style for every StyleId, and nothing else', () => {
    expect(Object.keys(STYLES).sort()).toEqual(Object.keys(EVERY).sort());
    expect([...STYLE_IDS].sort()).toEqual(Object.keys(EVERY).sort());
  });

  it.each(defs)('%s is complete', (id, def) => {
    expect(def.id).toBe(id);
    expect(def.about.length).toBeGreaterThan(20);
    expect(def.about).not.toMatch(/\u2014/);
    expect(WORDS).toContain(def.words);
    expect(FRAMES).toContain(def.frame);
    expect(TRANSITIONS).toContain(def.into);
    expect(['natural', 'flat']).toContain(def.world.sky);
    expect(['natural', 'line', 'none']).toContain(def.world.ground);
    if (def.world.sky === 'flat') {
      expect(def.world.field, `${id}: a flat sky needs a field`).toBeDefined();
      expect(isPigment(def.world.field ?? ''), `${id}: field ${def.world.field}`).toBe(true);
    }
    for (const k of ['grain', 'vignette', 'bloom'] as const) {
      const v = def.post[k];
      if (v !== undefined) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });

  it.each(defs)('%s paints every role, in pigments', (id, def) => {
    const p = def.paint;
    expect(['silhouette', 'flat', 'painted', 'line']).toContain(p.mode);
    for (const r of ROLES) {
      expect(p.roles[r], `${id}: role ${r}`).toBeTruthy();
      expect(COLOURS.has(p.roles[r]), `${id}: role ${r} is ${p.roles[r]}, not a pigment`).toBe(true);
    }
    for (const k of ['body', 'ink', 'incise', 'paper'] as const) expect(COLOURS.has(p[k]), `${id}: ${k}`).toBe(true);
    for (const k of ['rim', 'shade'] as const) if (p[k]) expect(COLOURS.has(p[k]), `${id}: ${k}`).toBe(true);
    expect(p.incision).toBeGreaterThanOrEqual(0);
    expect(p.incision).toBeLessThanOrEqual(1);
    expect(p.rimWidth).toBeGreaterThanOrEqual(0);
    expect(p.outline).toBeGreaterThanOrEqual(0);
    if (p.mode === 'silhouette' || p.mode === 'painted') {
      // a lit edge needs a width, and a width needs a colour
      expect(Boolean(p.rim)).toBe(p.rimWidth > 0);
    }
  });

  it('keeps neighbours in the lab apart: no two styles share a paint and a field', () => {
    const seen = new Set<string>();
    for (const [, def] of defs) {
      const key = `${def.paint.mode}|${def.paint.body}|${def.paint.roles.skin}|${def.world.field ?? ''}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });
});

describe('the finishing passes', () => {
  it.each(defs)('%s defines post, and only post, the way the engine calls it', (id, def) => {
    const src = code(def.post.frag);
    expect(src.match(/vec4\s+post\s*\(\s*vec2\s+uv\s*\)/g)?.length, id).toBe(1);
    expect(src).not.toMatch(/void\s+main\s*\(/);
    expect(src).not.toMatch(/gl_FragColor/);
    expect(src).not.toMatch(/#version|precision\s+(high|medium|low)p/);
  });

  it.each(defs)('%s is safe to compile on any GPU', (id, def) => {
    for (const src of [code(def.post.frag), code(GLSL_LIB)]) {
      // three defines texture2D as texture and declares luminance(): neither may be ours
      expect(src, id).not.toMatch(/\btexture\s*\(/);
      expect(src, id).not.toMatch(/\bluminance\s*\(/);
      // pow of a negative base is undefined: every pow guards its base
      for (const m of src.matchAll(/\bpow\s*\(([^,]*)/g)) expect(m[1], `${id}: ${m[0]}`).toMatch(/^\s*(max|abs|clamp)\s*\(/);
      // braces and brackets balance
      const count = (c: string) => src.split(c).length - 1;
      expect(count('{'), id).toBe(count('}'));
      expect(count('('), id).toBe(count(')'));
      // loops run a fixed small count
      for (const m of src.matchAll(/for\s*\(\s*int\s+\w+\s*=\s*(-?\d+)\s*;\s*\w+\s*<=?\s*(\d+)/g)) {
        expect(Number(m[2]) - Number(m[1]), `${id}: ${m[0]}`).toBeLessThanOrEqual(16);
      }
      // no Greek letters in code (check-hidden-text)
      expect(src).not.toMatch(/[\u0370-\u03ff\u1f00-\u1fff]/);
    }
  });

  it.each(defs)('%s declares every uniform it reads', (id, def) => {
    const shader = buildPostShader(def);
    const src = code(shader.fragmentShader);
    const declared = new Set([...src.matchAll(/uniform\s+\w+\s+(\w+)/g)].map((m) => m[1]));
    const used = new Set([...src.matchAll(/\b(u[A-Z]\w*|t[A-Z]\w*)\b/g)].map((m) => m[1]));
    for (const u of used) expect(declared.has(u), `${id}: ${u} is used but not declared`).toBe(true);
    // and each style uniform reaches the material
    for (const u of declared) expect(Object.keys(shader.uniforms), `${id}: ${u}`).toContain(u);
  });

  it.each(defs)('%s gets exactly the contract uniforms plus its own', (id, def) => {
    const shader = buildPostShader(def);
    const own = Object.keys(def.post.uniforms ?? {});
    expect(Object.keys(shader.uniforms).sort()).toEqual([...CONTRACT_UNIFORMS, ...own].sort());
    for (const k of own) {
      const v = def.post.uniforms?.[k];
      expect(shader.uniforms[k].value, `${id}: ${k}`).toEqual(typeof v === 'number' ? v : [...(v as readonly number[])]);
    }
    expect(shader.fragmentShader.match(/void\s+main\s*\(/g)?.length).toBe(1);
    expect(shader.vertexShader).toMatch(/gl_Position/);
  });

  it('takes the colours of its uniforms from the pigments, in 0 to 1', () => {
    for (const [id, def] of defs) {
      for (const [k, v] of Object.entries(def.post.uniforms ?? {})) {
        const xs = typeof v === 'number' ? [v] : v;
        for (const x of xs) {
          expect(Number.isFinite(x), `${id}: ${k}`).toBe(true);
          if (typeof v !== 'number') expect(x >= 0 && x <= 1, `${id}: ${k}`).toBe(true);
        }
      }
    }
  });

  it('leaves the glow out when asked, and keeps the frame clear for overlays', () => {
    const def = STYLES.cinema;
    expect(buildPostShader(def).fragmentShader).toMatch(/LR_BLOOM = 0\.35/);
    expect(buildPostShader(def, { bloom: false }).fragmentShader).toMatch(/LR_BLOOM = 0\.0/);
    expect(buildPostShader(def, { overlay: true }).fragmentShader).toMatch(/vec4\(col \* a, a\)/);
    expect(buildPostShader(def).fragmentShader).toMatch(/vec4\(col, 1\.0\)/);
  });

  it('refuses a style that claims an engine uniform, or an array it does not declare', () => {
    const bad = { ...STYLES.cinema, post: { ...STYLES.cinema.post, uniforms: { uTime: 1 } } };
    expect(() => buildPostShader(bad)).toThrow();
    const arr = { ...STYLES.cinema, post: { ...STYLES.cinema.post, uniforms: { uList: [1, 2, 3, 4, 5, 6] } } };
    expect(() => buildPostShader(arr)).toThrow();
  });
});

describe('the frames', () => {
  it.each(defs)('%s says how much of the picture its frame covers', (id, def) => {
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
      [844, 390],
    ]) {
      const f = frameInsets(id, w, h);
      for (const k of ['top', 'right', 'bottom', 'left'] as const) {
        expect(f[k], `${id} ${w}x${h} ${k}`).toBeGreaterThanOrEqual(0);
        expect(Number.isFinite(f[k])).toBe(true);
      }
      // what is left for the picture and its words is most of the screen (a coin is a circle in it)
      const most = def.frame === 'roundel' ? 0.4 : 0.7;
      expect(w - f.left - f.right, `${id} ${w}x${h}`).toBeGreaterThan(w * most);
      expect(h - f.top - f.bottom, `${id} ${w}x${h}`).toBeGreaterThan(h * most);
      if (def.frame === 'none') expect(f).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
    }
  });
});

describe('paint helpers', () => {
  it('reads a pigment as three numbers', () => {
    expect(rgb('ink').every((x) => x >= 0 && x <= 1)).toBe(true);
    expect(rgbList(['ink', 'gold'])).toHaveLength(6);
  });

  it('keeps the glow off every frame: a look with a glow and a frame marks its picture in alpha', () => {
    for (const id of STYLE_IDS) {
      const def = STYLES[id];
      if (!(def.post.bloom ?? 0) || def.frame === 'none') continue;
      // post() is the frag's last function, so its return is the last one
      const returns = [...def.post.frag.matchAll(/return vec4\(([^;]*)\);/g)].map((m) => m[1]);
      expect(returns.at(-1), `${id}: post() should return its picture (1) and frame (0) in alpha`).not.toMatch(/,\s*1\.0\s*$/);
    }
    // and the pass uses it
    const frag = buildPostShader(STYLES.cinema).fragmentShader;
    expect(frag).toMatch(/lrBloom\(vUv\) \* LR_BLOOM \* clamp\(c\.a, 0\.0, 1\.0\)/);
  });
});
