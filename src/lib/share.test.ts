// sharing never throws, never copies behind a dismissed sheet, and says which thing happened

import { describe, expect, it, vi } from 'vitest';
import { canShareHere, clipboardAllowed, eventAddress, rulerAddress, share, shareSaid } from './share';

const what = { title: 'Trajan', url: 'https://learnrome.org/rulers/trajan/' };
const named = (name: string) => Object.assign(new Error(name), { name });
// a page whose host sends Permissions-Policy: clipboard-write=(), and one whose host does not
const denied = { featurePolicy: { allowsFeature: (f: string) => f !== 'clipboard-write' } };
const allowed = { featurePolicy: { allowsFeature: () => true } };

describe('share', () => {
  it('uses the device’s own sheet where there is one', async () => {
    const nav = { share: vi.fn(async () => {}), canShare: vi.fn(() => true), clipboard: { writeText: vi.fn(async () => {}) } };
    expect(await share(what, nav)).toBe('shared');
    expect(nav.share).toHaveBeenCalledWith({ title: 'Trajan', url: what.url });
    expect(nav.clipboard.writeText).not.toHaveBeenCalled();
  });

  it('sends a line of text only when it is given one', async () => {
    const nav = { share: vi.fn(async () => {}) };
    await share({ ...what, text: 'The empire at its widest.' }, nav);
    expect(nav.share).toHaveBeenCalledWith({ title: 'Trajan', text: 'The empire at its widest.', url: what.url });
  });

  it('a sheet put away is not an error, and nothing is copied after it', async () => {
    const nav = { share: vi.fn(async () => Promise.reject(named('AbortError'))), clipboard: { writeText: vi.fn(async () => {}) } };
    expect(await share(what, nav)).toBe('dismissed');
    expect(nav.clipboard.writeText).not.toHaveBeenCalled();
  });

  it('copies the address where there is no sheet, or the sheet cannot take it', async () => {
    const none = { clipboard: { writeText: vi.fn(async () => {}) } };
    expect(await share(what, none)).toBe('copied');
    expect(none.clipboard.writeText).toHaveBeenCalledWith(what.url);

    const cannot = { share: vi.fn(async () => {}), canShare: () => false, clipboard: { writeText: vi.fn(async () => {}) } };
    expect(await share(what, cannot)).toBe('copied');
    expect(cannot.share).not.toHaveBeenCalled();

    const refused = { share: vi.fn(async () => Promise.reject(named('NotAllowedError'))), clipboard: { writeText: vi.fn(async () => {}) } };
    expect(await share(what, refused)).toBe('copied');

    const throws = {
      share: vi.fn(async () => {}),
      canShare: () => {
        throw new TypeError('no');
      },
      clipboard: { writeText: vi.fn(async () => {}) },
    };
    expect(await share(what, throws)).toBe('copied');
  });

  it('does nothing, quietly, where neither exists or both refuse', async () => {
    expect(await share(what, {})).toBe('none');
    expect(await share(what, null)).toBe('none');
    expect(await share(what, { clipboard: {} })).toBe('none');
    const refused = { clipboard: { writeText: vi.fn(async () => Promise.reject(named('NotAllowedError'))) } };
    expect(await share(what, refused)).toBe('none');
    const both = { share: vi.fn(async () => Promise.reject(new Error('x'))), clipboard: { writeText: vi.fn(async () => Promise.reject(new Error('y'))) } };
    expect(await share(what, both)).toBe('none');
  });

  it('knows whether a press could do anything', () => {
    expect(canShareHere({ share: async () => {} })).toBe(true);
    expect(canShareHere({ clipboard: { writeText: async () => {} } })).toBe(true);
    expect(canShareHere({})).toBe(false);
    expect(canShareHere(null)).toBe(false);
  });

  it('says so only when the address was copied, and claims nothing when nothing was done', () => {
    expect(shareSaid('copied')).toBe('Link copied');
    expect(shareSaid('shared')).toBeNull();
    expect(shareSaid('dismissed')).toBeNull();
    expect(shareSaid('none')).toBeNull();
    expect(shareSaid(null)).toBeNull();
  });

  describe('where the host denies the page the clipboard', () => {
    it('reads the page’s own policy, and takes only a plain no for one', () => {
      expect(clipboardAllowed(denied)).toBe(false);
      expect(clipboardAllowed({ permissionsPolicy: denied.featurePolicy })).toBe(false);
      // either name saying no is a no
      expect(clipboardAllowed({ permissionsPolicy: allowed.featurePolicy, featurePolicy: denied.featurePolicy })).toBe(false);
      expect(clipboardAllowed(allowed)).toBe(true);
      // cannot tell: no such object, nothing to ask, or it throws
      expect(clipboardAllowed(null)).toBe(true);
      expect(clipboardAllowed({})).toBe(true);
      expect(clipboardAllowed({ featurePolicy: {} })).toBe(true);
      expect(
        clipboardAllowed({
          featurePolicy: {
            allowsFeature: () => {
              throw new Error('no');
            },
          },
        })
      ).toBe(true);
    });

    it('offers no button when there is no share sheet either', () => {
      const nav = { clipboard: { writeText: async () => {} } };
      expect(canShareHere(nav, denied)).toBe(false);
      expect(canShareHere(nav, allowed)).toBe(true);
      expect(canShareHere(nav, null)).toBe(true);
      // a share sheet is not the clipboard: the button stays
      expect(canShareHere({ ...nav, share: async () => {} }, denied)).toBe(true);
    });

    it('never asks the clipboard, and ends quietly', async () => {
      const nav = { clipboard: { writeText: vi.fn(async () => {}) } };
      expect(await share(what, nav, denied)).toBe('none');
      expect(nav.clipboard.writeText).not.toHaveBeenCalled();
      // a sheet that refuses does not fall through to a clipboard the host has denied
      const refused = { share: vi.fn(async () => Promise.reject(named('NotAllowedError'))), clipboard: { writeText: vi.fn(async () => {}) } };
      expect(await share(what, refused, denied)).toBe('none');
      expect(refused.clipboard.writeText).not.toHaveBeenCalled();
      // and the sheet itself still works
      const sheet = { share: vi.fn(async () => {}), clipboard: { writeText: vi.fn(async () => {}) } };
      expect(await share(what, sheet, denied)).toBe('shared');
    });

    it('a copy refused all the same ends quietly too, with nothing said', async () => {
      // the policy could not be read (or said yes) and the browser refused the write anyway
      const nav = { clipboard: { writeText: vi.fn(async () => Promise.reject(named('NotAllowedError'))) } };
      const outcome = await share(what, nav, allowed);
      expect(outcome).toBe('none');
      expect(shareSaid(outcome)).toBeNull();
    });

    it('has no other way of copying in it', async () => {
      const fs = 'node:fs';
      const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (path: URL, encoding: 'utf8') => string };
      const source = readFileSync(new URL('./share.ts', import.meta.url), 'utf8');
      expect(source).not.toMatch(/execCommand/);
    });
  });

  it('gives the static pages’ addresses on the reader’s own origin', () => {
    expect(eventAddress('cannae-216bce', 'https://learnrome.org')).toBe('https://learnrome.org/events/cannae-216bce/');
    expect(rulerAddress('trajan', 'http://localhost:4239')).toBe('http://localhost:4239/rulers/trajan/');
  });
});
