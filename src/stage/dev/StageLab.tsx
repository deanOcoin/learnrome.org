import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { demoStory } from '../demo/demo';
import { Stage, type StageStats } from '../engine/Stage';
import type { Story, StyleId, WeatherSpec } from '../script';
import { STYLES } from '../styles';
import { captionsAt, chapterAt, sceneAt, type CaptionAt } from '../timeline/layout';

/**
 * the stage's workbench (?dev=stage): the demo story, or ?story=<ruler id> once stories exist,
 * with a scrubber, scenes and chapters, a look for every scene, screen shapes, the captions laid
 * over the picture, and the numbers. dev only: App imports it under import.meta.env.DEV.
 *
 * the address sets it up for screenshots: t=12.5 (seconds) paused=1 aspect=wide|portrait|landscape|fill
 * style=<style id> bare=1 (the picture alone, filling the window) small=1 (a phone's settings)
 * reduced=1 (stills) weather=<kind> (that weather in every scene). window.__stage = { seek(t), render(), state(), prepare(i) } in dev.
 */

type Aspect = 'fill' | 'wide' | 'portrait' | 'landscape';
const ASPECTS: readonly { id: Aspect; label: string; ratio: number | null }[] = [
  { id: 'fill', label: 'Fill', ratio: null },
  { id: 'wide', label: '16:9', ratio: 16 / 9 },
  { id: 'portrait', label: 'Phone upright', ratio: 9 / 19.5 },
  { id: 'landscape', label: 'Phone sideways', ratio: 19.5 / 9 },
];

// a ruler's story, when one exists: src/rulers/stories/<id>/index.ts exporting `story` (or default)
const STORIES = import.meta.glob('../../rulers/stories/*/index.ts');

async function loadStory(id: string | null): Promise<Story> {
  if (id) {
    const key = Object.keys(STORIES).find((k) => k.includes(`/stories/${id}/`));
    if (key) {
      // a story module's default is a RulerStory ({ story, qa }); a bare Story is taken too
      const m = (await STORIES[key]()) as { story?: Story; default?: Story | { story: Story } };
      const d = m.default;
      const s = m.story ?? (d && 'scenes' in d ? d : d?.story);
      if (s) return s;
    }
  }
  return demoStory();
}

// the extension that lost the context, kept to give it back (dev only)
let lossExt: { loseContext(): void; restoreContext(): void } | null = null;

interface Clock {
  t0: number;
  since: number;
  playing: boolean;
}

export default function StageLab() {
  const q = useMemo(() => new URLSearchParams(window.location.search), []);
  const bare = q.get('bare') === '1';
  const small = q.get('small') === '1' || Math.min(window.innerWidth, window.innerHeight) < 600;
  const reduced = q.get('reduced') === '1';
  const [story, setStory] = useState<Story | null>(null);
  const [aspect, setAspect] = useState<Aspect>((q.get('aspect') as Aspect) || 'fill');
  const [style, setStyle] = useState<string>(q.get('style') ?? '');
  const [t, setT] = useState(Number(q.get('t') ?? 0) || 0);
  const [playing, setPlaying] = useState(q.get('paused') !== '1');
  const [stats, setStats] = useState<StageStats | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const clock = useRef<Clock>({ t0: Number(q.get('t') ?? 0) || 0, since: performance.now(), playing: q.get('paused') !== '1' });
  const [boxSize, setBoxSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    let live = true;
    // weather=<kind> lays that weather over every stage scene, to look at each kind
    const weather = q.get('weather') as WeatherSpec['kind'] | null;
    void loadStory(q.get('story')).then((s) => {
      if (!live) return;
      setStory(weather ? { ...s, scenes: s.scenes.map((x) => (x.kind === 'stage' ? { ...x, set: { ...x.set, weather: { kind: weather, amount: 0.9 } } } : x)) } : s);
    });
    return () => {
      live = false;
    };
  }, [q]);

  const length = story ? (stage.current?.layout.length ?? 0) : 0;

  const now = useCallback(() => {
    const c = clock.current;
    return c.playing ? c.t0 + (performance.now() - c.since) / 1000 : c.t0;
  }, []);

  // one stage for the lab's life; a new story is loaded into it
  useEffect(() => {
    if (!story || !canvas.current) return;
    const s = new Stage({
      canvas: canvas.current,
      small,
      reducedMotion: reduced,
      onError: (e) => setFailed(String(e)),
      onLost: () => setFailed('the context was lost'),
      onRestored: () => setFailed(null),
    });
    stage.current = s;
    s.load(story);
    if (style) s.setStyle(style as StyleId);
    void s.prepare(0);
    void s.prepare(1);
    let raf = 0;
    let lastUi = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const len = s.layout.length;
      let tt = now();
      if (len > 0 && tt > len) {
        // round again from the start
        clock.current = { t0: 0, since: performance.now(), playing: clock.current.playing };
        tt = 0;
      }
      s.render(tt);
      const n = performance.now();
      if (n - lastUi > 120) {
        lastUi = n;
        setT(tt);
        setStats(s.stats());
      }
    };
    raf = requestAnimationFrame(loop);
    if (import.meta.env.DEV) {
      (window as unknown as { __stage: unknown }).__stage = {
        seek(to: number) {
          clock.current = { t0: to, since: performance.now(), playing: false };
          setPlaying(false);
          s.render(to);
          setT(to);
        },
        render() {
          s.render(now());
        },
        prepare: (i: number) => s.prepare(i),
        // the stage itself, for poking at in the console
        stage: s,
        timeFrames: (t0: number, dt: number, n: number) => s.timeFrames(t0, dt, n),
        // lose the context and get it back, as a gpu reset would
        loseContext() {
          const gl = canvas.current?.getContext('webgl2');
          lossExt = gl?.getExtension('WEBGL_lose_context') ?? null;
          lossExt?.loseContext();
          return !!lossExt;
        },
        restoreContext() {
          lossExt?.restoreContext();
        },
        async prepareAt(to: number) {
          const at = sceneAt(s.layout, to);
          await s.prepare(at.index);
          if (at.into) await s.prepare(at.into.from);
        },
        state() {
          const tt = now();
          const at = sceneAt(s.layout, tt);
          return { t: tt, length: s.layout.length, scene: at.index, into: at.into ?? null, ready: s.isReady(at.index), progress: s.progress(at.index), stats: s.stats(), scenes: s.layout.scenes.map((x) => x.id) };
        },
      };
    }
    return () => {
      cancelAnimationFrame(raf);
      s.dispose();
      stage.current = null;
    };
    // the style is applied by its own effect; small and reduced are fixed for the page
  }, [story]);

  useEffect(() => {
    stage.current?.setStyle(style ? (style as StyleId) : undefined);
  }, [style]);

  // the canvas box: the chosen screen shape, as large as fits
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const fit = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      const r = ASPECTS.find((a) => a.id === aspect)?.ratio ?? null;
      let w = W;
      let h = H;
      if (r) {
        if (W / H > r) w = Math.round(H * r);
        else h = Math.round(W / r);
      }
      setBoxSize({ w, h });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspect]);

  useEffect(() => {
    stage.current?.resize();
  }, [boxSize]);

  const seek = (to: number) => {
    clock.current = { t0: Math.max(0, to), since: performance.now(), playing: clock.current.playing };
    setT(to);
  };
  const toggle = () => {
    const c = clock.current;
    const tt = now();
    clock.current = { t0: tt, since: performance.now(), playing: !c.playing };
    setPlaying(!c.playing);
  };

  const layout = stage.current?.layout;
  const at = layout ? sceneAt(layout, t) : null;
  const chapter = layout ? chapterAt(layout, t) : null;
  const caps = story && layout ? captionsAt(story, layout, t) : [];
  const scene = story && at && at.index >= 0 ? story.scenes[at.index] : null;

  const picture = (
    <div ref={area} className="relative flex min-h-0 flex-1 items-center justify-center bg-space">
      <div ref={box} className="relative overflow-hidden" style={{ width: boxSize.w, height: boxSize.h }}>
        {scene?.kind === 'globe' && (
          <div className="absolute inset-0 flex items-center justify-center bg-sea">
            <p className="text-[13px] text-ink-dim">The globe draws here</p>
          </div>
        )}
        <canvas ref={canvas} className="absolute inset-0 block h-full w-full" />
        {scene?.kind === 'card' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[18%] flex flex-col items-center gap-2 px-6 text-center text-ink">
            {scene.card.title && <h2 className="text-[26px] font-semibold">{scene.card.title}</h2>}
            {scene.card.lines?.map((l) => (
              <p key={l} className="text-[15px] text-ink-dim">
                {l}
              </p>
            ))}
            {scene.card.figure && (
              <p className="mt-2 text-[15px]">
                <span className="text-[34px] font-semibold text-accent">{scene.card.figure.value}</span> {scene.card.figure.label}
              </p>
            )}
          </div>
        )}
        <Captions caps={caps} small={boxSize.w < 600} />
        {failed && <p className="absolute left-3 top-3 rounded bg-panel px-2 py-1 text-[12px] text-ink">The stage stopped: {failed}</p>}
      </div>
    </div>
  );

  if (bare) return <div className="flex h-dvh w-full flex-col bg-space">{picture}</div>;

  return (
    <div className="flex h-dvh w-full bg-space text-ink">
      <div className="flex min-w-0 flex-1 flex-col">
        {picture}
        <div className="flex items-center gap-3 border-t border-line bg-panel px-4 py-2">
          <button type="button" onClick={toggle} className="w-16 rounded border border-line px-2 py-1 text-[13px]">
            {playing ? 'Pause' : 'Play'}
          </button>
          <input
            type="range"
            min={0}
            max={Math.max(0.01, length)}
            step={0.01}
            value={Math.min(t, length)}
            onChange={(e) => seek(Number(e.target.value))}
            className="flex-1"
            aria-label="Story time"
          />
          <span className="w-28 text-right font-mono text-[12px] text-ink-dim">
            {t.toFixed(2)} / {length.toFixed(1)} s
          </span>
        </div>
      </div>
      <aside className="flex w-72 shrink-0 flex-col gap-4 overflow-auto border-l border-line bg-panel p-4 text-[13px]">
        <Section title="Look">
          <select value={style} onChange={(e) => setStyle(e.target.value)} className="w-full rounded border border-line bg-panel-2 px-2 py-1">
            <option value="">The story's own</option>
            {Object.keys(STYLES).map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </Section>
        <Section title="Screen">
          <div className="flex flex-wrap gap-1">
            {ASPECTS.map((a) => (
              <button
                type="button"
                key={a.id}
                onClick={() => setAspect(a.id)}
                className={`rounded border px-2 py-1 ${aspect === a.id ? 'border-accent text-accent' : 'border-line text-ink-dim'}`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </Section>
        <Section title="Chapters">
          {layout?.chapters.map((c) => (
            <button type="button" key={c.index} onClick={() => seek(c.start)} className={`block w-full text-left ${chapter?.index === c.index ? 'text-accent' : 'text-ink-dim'}`}>
              {c.title}
            </button>
          ))}
        </Section>
        <Section title="Scenes">
          {layout?.scenes.map((s) => (
            <button type="button" key={s.id} onClick={() => seek(s.start + 0.01)} className={`flex w-full justify-between text-left ${at?.index === s.index ? 'text-accent' : 'text-ink-dim'}`}>
              <span>{s.id}</span>
              <span className="font-mono text-[11px]">{s.into ? s.into.kind : ''}</span>
            </button>
          ))}
        </Section>
        <Section title="Numbers">
          {stats && (
            <dl className="grid grid-cols-2 gap-x-2 font-mono text-[11px] text-ink-dim">
              <dt>fps</dt>
              <dd>{stats.fps}</dd>
              <dt>js ms</dt>
              <dd>{stats.ms}</dd>
              <dt>pixel ratio</dt>
              <dd>{stats.dpr}</dd>
              <dt>buffer</dt>
              <dd>
                {stats.width}x{stats.height}
              </dd>
              <dt>draw calls</dt>
              <dd>{stats.calls}</dd>
              <dt>triangles</dt>
              <dd>{stats.triangles}</dd>
              <dt>copies</dt>
              <dd>{stats.copies}</dd>
              <dt>textures</dt>
              <dd>
                {stats.textures} ({stats.textureMB} MB)
              </dd>
              <dt>sprites</dt>
              <dd>
                {stats.sprites}, {stats.pending} to draw
              </dd>
              <dt>programs</dt>
              <dd>{stats.programs}</dd>
              <dt>scenes built</dt>
              <dd>{stats.built.join(', ')}</dd>
            </dl>
          )}
        </Section>
      </aside>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-1.5 text-[12px] font-semibold text-ink-dim">{title}</h2>
      {children}
    </section>
  );
}

// *emphasis* as the app writes it, never markup
function inline(text: string): ReactNode[] {
  return text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <span key={i}>{part}</span>));
}

function Captions({ caps, small }: { caps: readonly CaptionAt[]; small: boolean }) {
  const titles = caps.filter((c) => c.caption.kind === 'title');
  const rest = caps.filter((c) => c.caption.kind !== 'title');
  return (
    <>
      <div className="pointer-events-none absolute left-[5%] top-[7%] flex flex-col gap-1">
        {titles.map((c) => (
          <p key={c.key} className={`${small ? 'text-[17px]' : 'text-[24px]'} font-semibold text-ink`} style={{ opacity: c.o }}>
            {inline(c.caption.text)}
          </p>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[7%] flex flex-col items-center gap-1.5 px-[6%]">
        {rest.map((c) => (
          <p
            key={c.key}
            className={`max-w-[46rem] rounded-md bg-space/55 px-3 py-1.5 text-center ${small ? 'text-[14px]' : 'text-[18px]'} ${c.caption.kind === 'aside' ? 'text-ink-dim' : 'text-ink'}`}
            style={{ opacity: c.o }}
          >
            {inline(c.caption.text)}
            {c.caption.kind === 'quote' && c.caption.who && <span className="mt-0.5 block text-[12px] text-ink-dim">{c.caption.who}</span>}
          </p>
        ))}
      </div>
    </>
  );
}
