// the checks the globe's loaders make before they trust an answer, and the rule for asking
// again. real tiles are read from public/earth; everything hostile is made here

import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Breaker, LoadError, MAX_TRIES, checkTile, fetchBytes, fetchJson, readCapped, retryIn, webpSize } from './fetching';
import { watchGlobe, globeIsUp } from './watchdog';

// the app's types know nothing of node, so its modules are named in variables
let read: (path: string) => Uint8Array;
beforeAll(async () => {
  const [fs, url] = ['node:fs', 'node:url'];
  const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (p: string) => Uint8Array };
  const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
  read = (path) => new Uint8Array(readFileSync(fileURLToPath(new URL(`../../public/${path}`, import.meta.url))));
});

const text = (s: string) => new TextEncoder().encode(s);
const HTML = text('<!doctype html><title>Sign in to the network</title><p>captive portal</p>');
// a png's signature and the start of its header, claiming 8192 by 8192
const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 32, 0, 0, 0, 32, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0]);

const kindOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (e) {
    return e instanceof LoadError ? e.kind : 'other';
  }
  return 'none';
};

describe('a tile is checked before it is decoded', () => {
  it('reads the size of real tiles from their first bytes', () => {
    for (const p of ['earth/c/0/0/0.webp', 'earth/c/0/1/0.webp', 'earth/c/4/17/5.webp', 'earth/c/6/70/18.webp']) {
      expect(webpSize(read(p).subarray(0, 30)), p).toEqual([512, 512]);
    }
    for (const p of ['earth/t/0/0/0.webp', 'earth/t/5/30/10.webp']) expect(webpSize(read(p)), p).toEqual([512, 768]);
    expect(kindOf(() => checkTile(read('earth/c/0/0/0.webp'), 512, 512))).toBe('none');
    expect(kindOf(() => checkTile(read('earth/t/0/0/0.webp'), 512, 768))).toBe('none');
  });

  it('refuses a body that is not a WebP: an error page, a PNG, a file cut short, nothing', () => {
    expect(webpSize(HTML)).toBeNull();
    expect(webpSize(PNG)).toBeNull();
    expect(webpSize(read('earth/c/0/0/0.webp').subarray(0, 24))).toBeNull();
    expect(webpSize(new Uint8Array(0))).toBeNull();
    // the right container around something that isn't an image
    const junk = read('earth/c/0/0/0.webp').slice(0, 40);
    junk.set(text('JUNK'), 12);
    expect(webpSize(junk)).toBeNull();
    for (const b of [HTML, PNG, junk, new Uint8Array(0)]) expect(kindOf(() => checkTile(b, 512, 512))).toBe('content');
  });

  it('refuses a WebP whose header claims another size, before anything is decoded', () => {
    // a real tile's header rewritten to say 8192 by 8192: 256 MB once decoded
    const big = read('earth/c/0/0/0.webp').slice(0, 64);
    big.set([0x00, 0x20, 0x00, 0x20], 26);
    expect(webpSize(big)).toEqual([8192, 8192]);
    expect(kindOf(() => checkTile(big, 512, 512))).toBe('content');
    // and a colour tile is not a terrain tile
    expect(kindOf(() => checkTile(read('earth/c/0/0/0.webp'), 512, 768))).toBe('content');
  });

  it('reads the lossless and the extended headers too', () => {
    const riff = (fourcc: string, rest: number[]) => new Uint8Array([...text('RIFF'), 0, 0, 0, 0, ...text('WEBP'), ...text(fourcc), 0, 0, 0, 0, ...rest, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    // lossless: 0x2f, then 511 and 767 in 14 bits each
    const bits = 511 | (767 << 14);
    expect(webpSize(riff('VP8L', [0x2f, bits & 255, (bits >> 8) & 255, (bits >> 16) & 255, (bits >> 24) & 255]))).toEqual([512, 768]);
    // extended: flags, three reserved bytes, then 16383 and 8191 in 24 bits each
    expect(webpSize(riff('VP8X', [0, 0, 0, 0, 0xff, 0x3f, 0, 0xff, 0x1f, 0]))).toEqual([16384, 8192]);
  });
});

describe('whether a failed tile is asked for again', () => {
  const status = (s: number) => new LoadError('status', s);

  it('follows the table', () => {
    const table: [string, unknown, boolean][] = [
      ['404', status(404), false],
      ['403', status(403), false],
      ['400', status(400), false],
      ['410', status(410), false],
      ['408 request timeout', status(408), true],
      ['429 too many requests', status(429), true],
      ['500', status(500), true],
      ['502', status(502), true],
      ['503', status(503), true],
      ['no answer in time', new LoadError('timeout'), true],
      ['the connection dropped', new LoadError('network'), true],
      ['a body that is not the tile', new LoadError('content'), false],
      ['a WebP the decoder refused', new LoadError('decode'), true],
      ['anything else', new Error('x'), true],
    ];
    for (const [name, err, again] of table) expect(retryIn(err, 1) !== null, name).toBe(again);
  });

  it('waits 1.5, 3, 6 and 12 seconds, then gives up', () => {
    const waits = [1, 2, 3, 4, 5].map((n) => retryIn(status(503), n));
    expect(waits).toEqual([1500, 3000, 6000, 12000, null]);
    expect(retryIn(new LoadError('timeout'), MAX_TRIES)).toBeNull();
  });
});

describe('the breaker', () => {
  it('pauses a source after twenty failures in a row, then lets one request test it', () => {
    const b = new Breaker(20, 30_000);
    for (let i = 0; i < 19; i++) expect(b.fail(1000 + i)).toBe(false);
    expect(b.allow(1019, 6)).toBe(6);
    expect(b.fail(1020)).toBe(true);
    // failures still coming back from requests already out don't restart the pause
    expect(b.fail(1500)).toBe(false);
    expect(b.allow(2000, 6)).toBe(0);
    expect(b.allow(31_019, 6)).toBe(0);
    expect(b.allow(31_020, 6)).toBe(1);
    // the test request fails: another pause
    expect(b.fail(31_500)).toBe(true);
    expect(b.allow(40_000, 6)).toBe(0);
    expect(b.allow(61_500, 6)).toBe(1);
    // it lands: open again
    b.ok();
    expect(b.allow(61_600, 6)).toBe(6);
  });

  it('a success between failures starts the count again', () => {
    const b = new Breaker(20, 30_000);
    for (let round = 0; round < 10; round++) {
      for (let i = 0; i < 19; i++) expect(b.fail(i)).toBe(false);
      b.ok();
    }
    expect(b.allow(0, 6)).toBe(6);
  });
});

describe('size and time limits on a fetch', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  const streamOf = (chunks: Uint8Array[], pulls = { n: 0 }) =>
    new ReadableStream<Uint8Array>({
      pull(c) {
        const next = chunks[pulls.n++];
        if (next) c.enqueue(next);
        else c.close();
      },
    });

  it('refuses a body by its stated length without reading it', async () => {
    const res = new Response(streamOf([new Uint8Array(10)]), { headers: { 'content-length': '2000000' } });
    await expect(readCapped(res, 1024 * 1024)).rejects.toMatchObject({ kind: 'content' });
    expect(res.bodyUsed).toBe(false);
  });

  it('refuses a body with no stated length once it has read too much, and stops reading', async () => {
    const pulls = { n: 0 };
    const chunks = Array.from({ length: 100 }, () => new Uint8Array(1000));
    const res = new Response(streamOf(chunks, pulls));
    expect(res.headers.get('content-length')).toBeNull();
    await expect(readCapped(res, 4500)).rejects.toMatchObject({ kind: 'content' });
    // five chunks cross the limit; the other ninety-five were never asked for
    expect(pulls.n).toBeLessThan(10);
  });

  it('returns a body under the limit whole, however it arrives', async () => {
    const whole = read('earth/c/0/0/0.webp');
    const parts = [whole.subarray(0, 7), whole.subarray(7, 9000), whole.subarray(9000)];
    const got = await readCapped(new Response(streamOf(parts)), 1024 * 1024);
    expect(got.byteLength).toBe(whole.byteLength);
    expect(Array.from(got.subarray(8990, 9010))).toEqual(Array.from(whole.subarray(8990, 9010)));
    expect(webpSize(got)).toEqual([512, 512]);
  });

  it('says what kind of failure it was', async () => {
    vi.stubGlobal('fetch', async () => new Response('no', { status: 404 }));
    await expect(fetchBytes('/x', 1000, 1000)).rejects.toMatchObject({ kind: 'status', status: 404 });
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(fetchBytes('/x', 1000, 1000)).rejects.toMatchObject({ kind: 'network' });
    vi.stubGlobal('fetch', async () => new Response(new Uint8Array(5000)));
    await expect(fetchBytes('/x', 1000, 1000)).rejects.toMatchObject({ kind: 'content' });
  });

  // answers the way a browser does when the request is aborted
  const hanging = (calls: { n: number }) => (_url: string, init?: RequestInit) =>
    new Promise<Response>((_, no) => {
      calls.n++;
      init?.signal?.addEventListener('abort', () => no(new DOMException('aborted', 'AbortError')));
    });

  it('an answer that never comes is a failed try after the time limit', async () => {
    vi.useFakeTimers();
    const calls = { n: 0 };
    vi.stubGlobal('fetch', hanging(calls));
    const got = fetchBytes('/earth/c/0/0/0.webp', 20_000, 1000).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(19_000);
    expect(calls.n).toBe(1);
    await vi.advanceTimersByTimeAsync(1_100);
    const e = await got;
    expect(e).toBeInstanceOf(LoadError);
    expect((e as LoadError).kind).toBe('timeout');
    expect(retryIn(e, 1)).toBe(1500);
  });

  it('a body that stops arriving is cut off too, and one that trickles has a ceiling', async () => {
    vi.useFakeTimers();
    // headers at once, then a chunk every 5 seconds for ever
    vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
      let timer: ReturnType<typeof setTimeout>;
      const body = new ReadableStream<Uint8Array>({
        start(c) {
          init?.signal?.addEventListener('abort', () => {
            clearTimeout(timer);
            c.error(new DOMException('aborted', 'AbortError'));
          });
        },
        pull(c) {
          return new Promise<void>((done) => {
            timer = setTimeout(() => {
              c.enqueue(new Uint8Array(1));
              done();
            }, 5_000);
          });
        },
      });
      return new Response(body);
    });
    let settled: unknown = null;
    fetchBytes('/x', 20_000, 1_000_000).catch((e: unknown) => (settled = e));
    // still arriving, so the 20 second silence limit doesn't apply
    await vi.advanceTimersByTimeAsync(60_000);
    expect(settled).toBeNull();
    // four times the limit is the most any answer gets
    await vi.advanceTimersByTimeAsync(21_000);
    expect((settled as LoadError | null)?.kind).toBe('timeout');
  });

  const isOk = (v: unknown): v is { ok: true } => !!v && (v as { ok?: unknown }).ok === true;
  const opts = { waitMs: 15_000, maxBytes: 64 * 1024, gaps: [0, 1000, 3000] };

  it('the manifest survives one bad answer: a 503, then the real thing', async () => {
    vi.useFakeTimers();
    let n = 0;
    vi.stubGlobal('fetch', async () => (++n === 1 ? new Response('busy', { status: 503 }) : new Response('{"ok":true}')));
    const got = fetchJson('/earth/manifest.json', isOk, opts);
    await vi.advanceTimersByTimeAsync(1_100);
    await expect(got).resolves.toEqual({ ok: true });
    expect(n).toBe(2);
  });

  it('three tries a second and three seconds apart, then it fails', async () => {
    vi.useFakeTimers();
    const at: number[] = [];
    vi.stubGlobal('fetch', async () => {
      at.push(Date.now());
      return new Response('<!doctype html>', { status: 200 });
    });
    const t0 = Date.now();
    const got = fetchJson('/earth/manifest.json', isOk, opts).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await got).toBeInstanceOf(Error);
    expect(at.map((t) => t - t0)).toEqual([0, 1000, 4000]);
  });

  it('a manifest that never answers fails within the three time limits, and one that is too large is refused', async () => {
    vi.useFakeTimers();
    const calls = { n: 0 };
    vi.stubGlobal('fetch', hanging(calls));
    let settled: unknown = null;
    fetchJson('/earth/manifest.json', isOk, opts).catch((e: unknown) => (settled = e));
    await vi.advanceTimersByTimeAsync(3 * 15_000 + 4_000 + 500);
    expect(calls.n).toBe(3);
    expect((settled as LoadError | null)?.kind).toBe('timeout');

    vi.stubGlobal('fetch', async () => new Response(`{"ok":true,"pad":"${'x'.repeat(70_000)}"}`));
    const big = fetchJson('/earth/manifest.json', isOk, { ...opts, gaps: [0] }).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(100);
    expect(((await big) as LoadError).kind).toBe('content');
  });

  it('stops trying once nobody is waiting', async () => {
    let n = 0;
    vi.stubGlobal('fetch', async () => {
      n++;
      return new Response('busy', { status: 503 });
    });
    let gone = false;
    const got = fetchJson('/earth/manifest.json', isOk, { ...opts, gaps: [0, 5, 5], stopped: () => gone }).catch((e: unknown) => e);
    gone = true;
    await got;
    expect(n).toBeLessThanOrEqual(1);
  });
});

describe('the watchdog on a globe that never comes up', () => {
  afterEach(() => vi.useRealTimers());

  const fakePage = () => {
    const listeners = new Set<() => void>();
    const page = {
      visibilityState: 'visible' as DocumentVisibilityState,
      addEventListener: (_: string, fn: () => void) => void listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => void listeners.delete(fn),
    };
    const show = (v: DocumentVisibilityState) => {
      page.visibilityState = v;
      for (const fn of [...listeners]) fn();
    };
    return { page: page as unknown as Document, show, listeners };
  };

  it('calls it failed after 45 seconds without a first frame', () => {
    vi.useFakeTimers();
    const { page } = fakePage();
    const failed = vi.fn();
    watchGlobe(failed, 45_000, page);
    vi.advanceTimersByTime(44_000);
    expect(failed).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1_500);
    expect(failed).toHaveBeenCalledTimes(1);
  });

  it('stands down when the globe reports in, or when the shell stops waiting', () => {
    vi.useFakeTimers();
    const { page, listeners } = fakePage();
    const failed = vi.fn();
    watchGlobe(failed, 45_000, page);
    vi.advanceTimersByTime(20_000);
    globeIsUp();
    vi.advanceTimersByTime(60_000);
    expect(failed).not.toHaveBeenCalled();
    expect(listeners.size).toBe(0);

    const stop = watchGlobe(failed, 45_000, page);
    stop();
    vi.advanceTimersByTime(60_000);
    expect(failed).not.toHaveBeenCalled();
    // a report with nobody waiting is nothing
    globeIsUp();
  });

  it('does not count time in a hidden tab, where no frame can be drawn', () => {
    vi.useFakeTimers();
    const { page, show } = fakePage();
    const failed = vi.fn();
    show('hidden');
    watchGlobe(failed, 45_000, page);
    vi.advanceTimersByTime(300_000);
    expect(failed).not.toHaveBeenCalled();
    show('visible');
    vi.advanceTimersByTime(30_000);
    show('hidden');
    vi.advanceTimersByTime(300_000);
    expect(failed).not.toHaveBeenCalled();
    show('visible');
    vi.advanceTimersByTime(44_000);
    expect(failed).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1_500);
    expect(failed).toHaveBeenCalledTimes(1);
  });
});
