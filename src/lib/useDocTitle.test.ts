import { describe, expect, it } from 'vitest';
import { docTitle } from './useDocTitle';
import { EVENTS } from '../data/events';

describe('the tab’s name', () => {
  const cannae = EVENTS.find((e) => e.id === 'cannae-216bce')!;
  const app = { opening: false, event: cannae, rulers: null, story: null };
  it('names the open entry as its own page does', () => {
    expect(docTitle(app, null)).toMatch(/^[^*_]*, 216 BCE.* · LearnRome$/);
    expect(docTitle(app, null)).toContain(cannae.title.replace(/[*_]/g, ''));
  });
  it('names a ruler, the rulers, and the page itself under the opening', () => {
    expect(docTitle({ ...app, rulers: { ruler: 'trajan' } }, 'Trajan')).toBe('Trajan · LearnRome');
    expect(docTitle({ ...app, rulers: { ruler: null } }, null)).toBe('Rulers · LearnRome');
    expect(docTitle({ ...app, opening: true }, null)).not.toContain('Cannae');
  });
});
