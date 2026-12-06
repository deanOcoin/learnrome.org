/**
 * the stories' pigments: the colours of drawings, not of the interface.
 *
 * the interface takes its colours only from @theme in src/index.css (invariant 5). a story's
 * art needs skies, skins, cloths and stones by the dozen, which have no place among the
 * interface's tokens, so they live here, named, and stories and styles refer to them by name.
 * this file and the styles' paints are the only places a colour value may be written outside
 * index.css.
 */

export const PIGMENTS = {
  // grounds of the ancient looks
  terracotta: '#c0703a',
  'terracotta-light': '#d88f55',
  'black-glaze': '#16110d',
  marble: '#e9e3d6',
  'marble-shadow': '#9c958a',
  plaster: '#e6d9bf',
  'pompeii-red': '#8e2b1f',
  'pompeii-yellow': '#d4a23c',
  papyrus: '#d9c49a',
  parchment: '#e4d3ad',
  ink: '#1d1712',
  'sepia-wash': '#7a5a3a',
  blueprint: '#1d3a5f',
  'blueprint-line': '#d7e6f2',
  limestone: '#cfc4ae',

  // metals
  gold: '#d4a440',
  'gold-dark': '#8a6420',
  bronze: '#a8703a',
  silver: '#c9ccd1',
  iron: '#5d6168',

  // dyes and cloth
  'imperial-purple': '#5b2a5e',
  tyrian: '#7a1f4a',
  'legion-red': '#9a2a22',
  saffron: '#e0a028',
  linen: '#e8dfcc',
  wool: '#bfae8e',
  'toga-white': '#efe9db',
  woad: '#2f4e7a',
  'egyptian-blue': '#2c5aa0',
  lapis: '#24418f',
  malachite: '#2f7d5a',
  ochre: '#c58a35',
  umber: '#5b4330',
  sienna: '#8f4b2a',
  leather: '#7a5230',

  // the world
  sky: '#7fa7c9',
  'sky-dusk': '#e8935a',
  night: '#0c1424',
  sea: '#285a78',
  'sea-dark': '#123247',
  river: '#3f6e84',
  sand: '#d8c08c',
  dune: '#c9a465',
  grass: '#6f8a45',
  'dry-grass': '#a89a5c',
  olive: '#6b7440',
  cypress: '#26402c',
  pine: '#2f4a32',
  earth: '#6d5238',
  mud: '#4d3b2a',
  stone: '#8d8577',
  snow: '#eef2f5',
  ash: '#6b6560',
  smoke: '#3c3936',
  fire: '#ffb347',
  ember: '#ff6a1f',
  flame: '#ffd27a',
  rose: '#c2405a',
  wine: '#5e1a26',
  skin: '#b98260',
  'skin-light': '#d2a27e',
  'skin-dark': '#7d5038',
  hair: '#2b1d14',
  'hair-fair': '#a8814a',
  'hair-grey': '#9a958e',
  horse: '#5a3b26',
  'horse-light': '#a5825a',
  'horse-black': '#1f1a17',
  elephant: '#77706a',
} as const;

export type PigmentName = keyof typeof PIGMENTS;

export function isPigment(name: string): name is PigmentName {
  return Object.prototype.hasOwnProperty.call(PIGMENTS, name);
}

/** the colour of a named pigment; an unknown name is a mistake in a story, drawn loud so it's seen */
export function pigment(name: string): string {
  return isPigment(name) ? PIGMENTS[name] : '#ff00ff';
}
