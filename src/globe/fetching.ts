// what the globe's loaders check before they trust an answer, and how they decide whether to
// ask again. no three.js and no WebGL in here, so every rule can be run by the unit tests

/** the largest real tile is about 56 KB, the star catalogue 73 KB, the manifest 500 bytes */
export const TILE_MAX_BYTES = 1024 * 1024;
export const STARS_MAX_BYTES = 2 * 1024 * 1024;
export const MANIFEST_MAX_BYTES = 64 * 1024;

/** how long an answer may stay silent before the request is given up as a failed try */
export const TILE_WAIT_MS = 20_000;
export const MANIFEST_WAIT_MS = 15_000;

// a tile that fails (a dropped connection, a server hiccup) is tried again after 1.5, 3, 6 and
// 12 seconds, then left to its parent's texture
export const MAX_TRIES = 5;

export type FailKind = 'status' | 'timeout' | 'network' | 'content' | 'decode';

/** why a load failed, so the retry rule can tell a busy server from a file that isn't there */
export class LoadError extends Error {
  constructor(
    readonly kind: FailKind,
    readonly status = 0,
    detail = ''
  ) {
    super(detail || (kind === 'status' ? `http ${status}` : kind));
  }
}

/**
 * how long to wait before asking again, or null to give up. tries is how many times the tile
 * has failed so far, this one included. an answer that asking again won't change is given up
 * at once: a 4xx (the file isn't there; 408 and 429 are the two that mean "later"), and a body
 * that isn't the tile (an error page sent with a 200, a file of the wrong size)
 */
export function retryIn(err: unknown, tries: number): number | null {
  if (tries >= MAX_TRIES) return null;
  if (err instanceof LoadError) {
    if (err.kind === 'content') return null;
    if (err.kind === 'status' && err.status >= 400 && err.status < 500 && err.status !== 408 && err.status !== 429) return null;
  }
  return 1500 * 2 ** (tries - 1);
}

/**
 * stops a source being asked while it keeps failing. after a run of failures with no success
 * between them nothing is sent for a while; then one request at a time tests the water, and the
 * first success opens it again. per tile the tries are already limited, but a reader moving
 * over a failing server meets new tiles all the time, and each open tab used to answer an
 * outage with several times its normal traffic
 */
export class Breaker {
  private run = 0;
  private until = 0;

  constructor(
    private after = 20,
    private pause = 30_000
  ) {}

  ok() {
    this.run = 0;
  }

  /** counts a failure; true when this one started a pause (so the caller can say so, and wake up after it) */
  fail(now: number): boolean {
    this.run++;
    if (this.run < this.after || now < this.until) return false;
    this.until = now + this.pause;
    return true;
  }

  /** how many requests may be out at once: all of them, none during a pause, one after it */
  allow(now: number, max: number): number {
    if (this.run < this.after) return max;
    return now < this.until ? 0 : 1;
  }

  get pauseMs() {
    return this.pause;
  }
}

const ascii = (b: Uint8Array, at: number, s: string) => {
  for (let i = 0; i < s.length; i++) if (b[at + i] !== s.charCodeAt(i)) return false;
  return true;
};

/**
 * the width and height a WebP file says it has, read from its first 30 bytes, or null when the
 * bytes aren't a WebP. nothing is decoded: this is the check made before a decoder is allowed
 * to allocate what the header claims
 */
export function webpSize(b: Uint8Array): [number, number] | null {
  if (b.length < 30 || !ascii(b, 0, 'RIFF') || !ascii(b, 8, 'WEBP')) return null;
  // lossy: a key frame's start code, then two 14-bit sizes (the top two bits are a scale)
  if (ascii(b, 12, 'VP8 ')) {
    if ((b[20] & 1) !== 0 || b[23] !== 0x9d || b[24] !== 0x01 || b[25] !== 0x2a) return null;
    return [(b[26] | (b[27] << 8)) & 0x3fff, (b[28] | (b[29] << 8)) & 0x3fff];
  }
  // lossless: a signature byte, then width - 1 and height - 1 in 14 bits each
  if (ascii(b, 12, 'VP8L')) {
    if (b[20] !== 0x2f) return null;
    const bits = b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24);
    return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
  }
  // extended: the canvas, width - 1 and height - 1 in 24 bits each
  if (ascii(b, 12, 'VP8X')) return [(b[24] | (b[25] << 8) | (b[26] << 16)) + 1, (b[27] | (b[28] << 8) | (b[29] << 16)) + 1];
  return null;
}

/**
 * a tile's bytes must be a WebP of exactly the size the engine draws. a small file can claim
 * 8192 by 8192 and cost hundreds of megabytes once decoded, so the claim is read here first
 */
export function checkTile(bytes: Uint8Array, width: number, height: number) {
  const size = webpSize(bytes);
  if (!size) throw new LoadError('content', 0, 'not a webp image');
  if (size[0] !== width || size[1] !== height) throw new LoadError('content', 0, `image is ${size[0]}x${size[1]}`);
}

/**
 * a response's body, refused once it is larger than max: by its stated length where there is
 * one, and by the bytes that arrive either way (a stated length can be absent, or be the
 * compressed size). onChunk is called as data comes in
 */
export async function readCapped(res: Response, max: number, onChunk?: () => void): Promise<Uint8Array> {
  const tooBig = () => new LoadError('content', 0, `larger than ${max} bytes`);
  if (Number(res.headers.get('content-length')) > max) throw tooBig();
  const reader = res.body?.getReader?.();
  if (!reader) {
    // an engine without readable response bodies: the size is only known at the end
    const all = new Uint8Array(await res.arrayBuffer());
    if (all.byteLength > max) throw tooBig();
    return all;
  }
  const parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) {
      reader.cancel().catch(() => undefined);
      throw tooBig();
    }
    parts.push(value);
    onChunk?.();
  }
  if (parts.length === 1) return parts[0];
  const out = new Uint8Array(n);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.byteLength;
  }
  return out;
}

/**
 * fetch with a time limit and a size limit. an answer that never comes, or stops coming, used
 * to hold its place for ever (and with it the globe's curtain). the limit is on silence, so a
 * slow line that keeps delivering isn't cut off and made to start again; four times the limit
 * is the most any one answer gets. every failure is a LoadError that says what kind it was
 */
export async function fetchBytes(url: string, waitMs: number, maxBytes: number): Promise<Uint8Array> {
  const ac = new AbortController();
  let late = false;
  const stop = () => {
    late = true;
    ac.abort();
  };
  let quiet = setTimeout(stop, waitMs);
  const ceiling = setTimeout(stop, waitMs * 4);
  try {
    const res = await fetch(url, { signal: ac.signal });
    if (!res.ok) throw new LoadError('status', res.status);
    return await readCapped(res, maxBytes, () => {
      clearTimeout(quiet);
      quiet = setTimeout(stop, waitMs);
    });
  } catch (e) {
    // whatever is left of the answer isn't wanted
    ac.abort();
    if (e instanceof LoadError) throw e;
    throw new LoadError(late ? 'timeout' : 'network');
  } finally {
    clearTimeout(quiet);
    clearTimeout(ceiling);
  }
}

/**
 * a small JSON file the page can't do without, checked by valid before it is believed. gaps are
 * the waits before each try: one bad answer used to settle the whole visit
 */
export async function fetchJson<T>(
  url: string,
  valid: (v: unknown) => v is T,
  opts: { waitMs: number; maxBytes: number; gaps: number[]; stopped?: () => boolean }
): Promise<T> {
  let last: unknown = new Error('stopped');
  for (const gap of opts.gaps) {
    if (gap) await new Promise((r) => setTimeout(r, gap));
    if (opts.stopped?.()) break;
    try {
      const v: unknown = JSON.parse(new TextDecoder().decode(await fetchBytes(url, opts.waitMs, opts.maxBytes)));
      if (!valid(v)) throw new LoadError('content', 0, 'malformed');
      return v;
    } catch (e) {
      last = e;
    }
  }
  throw last;
}
