import { useEffect, useMemo, useRef, useState } from 'react';
import { KIT } from '../kit';
import { rasterize } from '../kit/raster';
import { TEST_PAINTS } from '../kit/testPaints';
import type { KitArt, Paint } from '../kit/types';
import { isPigment, pigment } from '../paint/pigments';
import type { StyleId } from '../script';
import { STYLES } from '../styles';

/**
 * every drawing in the kit, in every paint, frame by frame. dev only (?dev=kit), never bundled.
 *
 * the address narrows it for screenshots:
 *   only=legionary,horse   these ids          kind=figure   one kind
 *   paint=silhouette|flat|painted|line|all    px=160        the box's height in pixels
 *   paint=style:<id>       a real style's paint (style:vase-black, style:fresco...)
 *   pose=walk              that pose where the art has it   light=-1   lit from the left
 */
type Mode = Paint['mode'];
const MODES: readonly Mode[] = ['silhouette', 'flat', 'painted', 'line'];

// what each paint is seen against, so a lit edge or an ink line shows as it will on the stage
const GROUND: Readonly<Record<Mode, string>> = {
  silhouette: 'sky-dusk',
  flat: 'plaster',
  painted: 'night',
  line: 'papyrus',
};

function params() {
  const q = new URLSearchParams(window.location.search);
  const only = (q.get('only') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const paint = q.get('paint') ?? 'all';
  const style = paint.startsWith('style:') && paint.slice(6) in STYLES ? (paint.slice(6) as StyleId) : null;
  const modes = style ? [STYLES[style].paint.mode] : paint === 'all' ? MODES : MODES.filter((m) => m === paint);
  return {
    style,
    only,
    kind: q.get('kind') ?? '',
    modes: modes.length ? modes : MODES,
    px: Math.min(600, Math.max(24, Number(q.get('px')) || 160)),
    pose: q.get('pose') ?? '',
    light: (q.get('light') === '-1' ? -1 : 1) as -1 | 1,
  };
}

export default function KitGallery() {
  const p = useMemo(params, []);
  const arts = useMemo(
    () => [...KIT.values()].filter((a) => (!p.only.length || p.only.includes(a.id)) && (!p.kind || a.kind === p.kind)),
    [p],
  );
  return (
    <div className="h-dvh overflow-auto p-6 text-ink" style={{ background: pigment('night') }}>
      <h1 className="mb-1 text-[20px] font-semibold">The kit</h1>
      <p className="mb-5 text-[13px] text-ink-dim">
        {arts.length} of {KIT.size} drawings. Narrow with only, kind, paint, px, pose and light in the address.
      </p>
      <div className="flex flex-col gap-6" data-kit-gallery>
        {arts.map((art) => (
          <ArtCard key={art.id} art={art} p={p} focused={p.only.length > 0} />
        ))}
      </div>
    </div>
  );
}

function ArtCard({ art, p, focused }: { art: KitArt; p: ReturnType<typeof params>; focused: boolean }) {
  const poses = Object.keys(art.poses);
  const first = p.pose && art.poses[p.pose] ? p.pose : poses[0];
  // every pose in every paint when looking closely, else the first pose in each paint and the
  // others in the first paint only, so the whole kit fits on a page
  const rows: { pose: string; mode: Mode }[] = [];
  for (const mode of p.modes) rows.push({ pose: first, mode });
  for (const pose of poses) {
    if (pose === first) continue;
    for (const mode of focused ? p.modes : p.modes.slice(0, 1)) rows.push({ pose, mode });
  }
  return (
    <section className="rounded-xl border border-line p-4" data-art={art.id}>
      <h2 className="text-[15px] font-semibold">
        {art.id} <span className="font-normal text-ink-dim">{art.kind}, {art.h} m, poses {poses.map((k) => `${k} ${art.poses[k]}`).join(', ')}</span>
      </h2>
      <p className="mb-3 text-[12.5px] text-ink-dim">{art.about}</p>
      {art.options && (
        <p className="mb-3 text-[12px] text-ink-dim">
          options: {Object.entries(art.options).map(([k, vs]) => `${k} (${vs.join(' | ')})`).join('; ')}
        </p>
      )}
      <div className="flex flex-col gap-2">
        {rows.map((r) => (
          <Strip key={`${r.pose}-${r.mode}`} art={art} pose={r.pose} mode={r.mode} px={p.px} light={p.light} style={p.style} />
        ))}
      </div>
    </section>
  );
}

function Strip({ art, pose, mode, px, light, style }: { art: KitArt; pose: string; mode: Mode; px: number; light: -1 | 1; style: StyleId | null }) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    try {
      // what a first-person viewer holds takes the style's held paint, as the stage draws it
      const real = style ? (art.kind === 'hold' ? (STYLES[style].held ?? STYLES[style].paint) : STYLES[style].paint) : null;
      const r = rasterize(art, { pose, paint: real ?? TEST_PAINTS[mode], px, light });
      // the anchor and a person's height beside it, to judge placement and size by eye
      const ctx = r.canvas.getContext('2d');
      if (ctx) {
        const perMetre = r.boxH / art.h;
        for (let i = 0; i < r.frames; i++) {
          const ax = i * r.cellW + r.pad + art.anchor[0] * r.boxW;
          const ay = r.pad + art.anchor[1] * r.boxH;
          ctx.fillStyle = pigment('rose');
          ctx.fillRect(ax - 3, ay - 0.5, 6, 1);
          ctx.fillRect(ax - 0.5, ay - 3, 1, 6);
          if (i === 0 && art.kind !== 'far') {
            ctx.fillStyle = pigment('egyptian-blue');
            ctx.fillRect(r.pad * 0.3, ay - 1.8 * perMetre, 1.5, 1.8 * perMetre);
          }
        }
      }
      r.canvas.style.maxWidth = '100%';
      r.canvas.style.height = 'auto';
      el.replaceChildren(r.canvas);
      setError('');
    } catch (e) {
      el.replaceChildren();
      setError(e instanceof Error ? `${e.name}: ${e.message}` : String(e));
    }
  }, [art, pose, mode, px, light, style]);
  return (
    <div className="flex items-start gap-3">
      <div className="w-28 shrink-0 pt-1 text-[12px] text-ink-dim">
        {pose}
        <br />
        {style ?? mode}
      </div>
      <div className="min-w-0 rounded-md p-1" style={{ background: pigment(groundOf(mode, style)) }}>
        <div ref={host} data-strip={`${art.id}:${pose}:${mode}`} />
        {error && <p className="p-2 text-[12px] text-ink">drawing failed: {error}</p>}
      </div>
    </div>
  );
}

// a real style's field when it has one (a vase's clay), else what its paint mode is seen against
function groundOf(mode: Mode, style: StyleId | null): string {
  const field = style ? STYLES[style].world.field : undefined;
  return field && isPigment(field) ? field : GROUND[mode];
}
