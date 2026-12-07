import { pigment, type PigmentName } from '../../paint/pigments';
import type { Paint, Role } from '../types';

/**
 * coats in the looks that paint in a palette of their own. a black, white or grey horse and the
 * grey elephant carry nature's colours as pigments, which a colour look shows as they are: on a
 * red-figure pot a grey elephant is out of place and a black horse sinks into the glaze, and a
 * fresco has no such grey. in these looks a coat the palette lacks is drawn in the paint's own
 * colours instead, as the painters did; a coat it has (a white horse on a fresco, whose lime white
 * is linen's twin, a black one in a mosaic) keeps its pigment, so what is drawn already stays so.
 *
 * the looks are known by the colour their paint gives an animal (its beast role): red-figure's
 * clay, fresco's red ochre, papyrus's sepia, the mosaics' brown stones. the monochrome looks
 * (ink, woodcut, stone, relief, coin) turn every colour into their own tones by its lightness, so a
 * coat's lightness is what carries there, and it is left alone; so are the silhouettes and lines.
 */

export interface CoatRoles {
  readonly coat: Role;
  readonly points: Role;
}

export interface Coats {
  readonly grey: CoatRoles;
  readonly elephant: Role;
  readonly black?: CoatRoles;
  readonly white?: CoatRoles;
}

// red-figure: everything left in the clay, the darker coats under a wash, manes in thinned glaze
const CLAY: Coats = {
  grey: { coat: 'marble', points: 'hair' },
  elephant: 'beast',
  black: { coat: 'beast2', points: 'hair' },
  white: { coat: 'pale', points: 'pale' },
};
// a wall or a vault has its own grey (the fresco's, the stones'), and its own white and black
const GREYS: Coats = { grey: { coat: 'metal', points: 'dark' }, elephant: 'metal' };
// papyrus has no grey: a pale horse in the papyrus's dark tone with black points, an elephant in the sepia wash
const PAPYRUS: Coats = { grey: { coat: 'stone', points: 'dark' }, elephant: 'beast' };

const BY_BEAST: readonly (readonly [PigmentName, Coats])[] = [
  ['attic-clay', CLAY],
  ['red-ochre', GREYS],
  ['tessera-brown', GREYS],
  ['smalt-brown', GREYS],
  ['sepia-wash', PAPYRUS],
];

/** the coats this paint redraws in its own colours, or null where nature's pigments stand */
export function coatsOf(paint: Paint): Coats | null {
  if (paint.mode !== 'flat' && paint.mode !== 'painted') return null;
  const beast = paint.roles.beast.toLowerCase();
  for (const [name, coats] of BY_BEAST) if (pigment(name).toLowerCase() === beast) return coats;
  return null;
}
