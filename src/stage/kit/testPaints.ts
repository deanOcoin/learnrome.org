import { pigment } from '../paint/pigments';
import type { Paint, Role } from './types';

/**
 * four plain paints for the kit's gallery and tests, one per mode. the styles make the real
 * ones (src/stage/styles); these only let a drawer be seen in every mode while it's written.
 */
const ROLE_PIGMENTS: Readonly<Record<Role, string>> = {
  skin: 'skin',
  hair: 'hair',
  cloth: 'linen',
  cloth2: 'ochre',
  cloak: 'legion-red',
  metal: 'iron',
  gold: 'gold',
  leather: 'leather',
  wood: 'umber',
  stone: 'stone',
  marble: 'marble',
  plant: 'olive',
  water: 'river',
  fire: 'flame',
  dark: 'black-glaze',
  pale: 'linen',
  accent: 'legion-red',
  beast: 'horse',
  beast2: 'horse-light',
  sail: 'linen',
  rope: 'wool',
  earth: 'earth',
};

function roles(): Record<Role, string> {
  const out = {} as Record<Role, string>;
  for (const k of Object.keys(ROLE_PIGMENTS) as Role[]) out[k] = pigment(ROLE_PIGMENTS[k]);
  return out;
}

export const TEST_PAINTS: Readonly<Record<Paint['mode'], Paint>> = {
  silhouette: {
    mode: 'silhouette',
    roles: roles(),
    body: pigment('black-glaze'),
    ink: pigment('ink'),
    incise: pigment('flame'),
    incision: 0.35,
    rim: pigment('fire'),
    rimWidth: 0.9,
    shade: pigment('black-glaze'),
    paper: pigment('papyrus'),
    outline: 0,
  },
  flat: {
    mode: 'flat',
    roles: roles(),
    body: pigment('black-glaze'),
    ink: pigment('ink'),
    incise: pigment('terracotta'),
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: pigment('umber'),
    paper: pigment('plaster'),
    outline: 0.6,
  },
  painted: {
    mode: 'painted',
    roles: roles(),
    body: pigment('black-glaze'),
    ink: pigment('ink'),
    incise: pigment('terracotta'),
    incision: 0,
    rim: pigment('flame'),
    rimWidth: 0.8,
    shade: pigment('umber'),
    paper: pigment('plaster'),
    outline: 0,
  },
  line: {
    mode: 'line',
    roles: roles(),
    body: pigment('ink'),
    ink: pigment('ink'),
    incise: pigment('ink'),
    incision: 0,
    rim: '',
    rimWidth: 0,
    shade: pigment('sepia-wash'),
    paper: pigment('papyrus'),
    outline: 0,
  },
};
