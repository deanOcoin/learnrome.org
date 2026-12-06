import { describe, expect, it } from 'vitest';
import { isPigment, pigment, PIGMENTS } from './pigments';

// the names the first stories were written against: a pigment is never renamed or removed, so
// a story written today still finds its colours tomorrow
const FIRST = [
  'terracotta', 'terracotta-light', 'black-glaze', 'marble', 'marble-shadow', 'plaster', 'pompeii-red',
  'pompeii-yellow', 'papyrus', 'parchment', 'ink', 'sepia-wash', 'blueprint', 'blueprint-line', 'limestone',
  'gold', 'gold-dark', 'bronze', 'silver', 'iron', 'imperial-purple', 'tyrian', 'legion-red', 'saffron', 'linen',
  'wool', 'toga-white', 'woad', 'egyptian-blue', 'lapis', 'malachite', 'ochre', 'umber', 'sienna', 'leather',
  'sky', 'sky-dusk', 'night', 'sea', 'sea-dark', 'river', 'sand', 'dune', 'grass', 'dry-grass', 'olive', 'cypress',
  'pine', 'earth', 'mud', 'stone', 'snow', 'ash', 'smoke', 'fire', 'ember', 'flame', 'rose', 'wine', 'skin',
  'skin-light', 'skin-dark', 'hair', 'hair-fair', 'hair-grey', 'horse', 'horse-light', 'horse-black', 'elephant',
];

describe('the pigments', () => {
  it('keeps every name it ever had', () => {
    for (const n of FIRST) expect(isPigment(n), n).toBe(true);
  });

  it('names each in kebab-case and writes each as #rrggbb', () => {
    for (const [name, v] of Object.entries(PIGMENTS)) {
      expect(name).toMatch(/^[a-z]+(-[a-z0-9]+)*$/);
      expect(v, name).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('draws an unknown name loud', () => {
    expect(pigment('no-such-colour')).toBe('#ff00ff');
    expect(pigment('gold')).toBe(PIGMENTS.gold);
    // and no real pigment is the loud one
    expect(Object.values(PIGMENTS)).not.toContain('#ff00ff');
  });
});
