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

  // the styles' own materials (src/stage/styles): what each look is made of

  // cinema: a warm near-black for silhouettes, the low sun on their edges, the film's grade
  silhouette: '#15110e',
  'rim-light': '#ffb066',
  'grade-shadow': '#1e3346',
  'grade-highlight': '#ffd3a1',
  letterbox: '#060505',

  // attic pottery: the orange clay, the glaze's sheen, the thinned glaze and the added colours
  'attic-clay': '#c8662f',
  'attic-clay-light': '#dc8a52',
  'clay-wash': '#b45a2b',
  'dilute-glaze': '#8a4a22',
  'glaze-sheen': '#5a4c44',
  'added-red': '#7c2a1f',
  'added-white': '#eadfc4',

  // marble, carved
  'marble-light': '#f6f1e6',
  'marble-warm': '#eee4d0',
  'marble-mid': '#d8d0c2',
  'marble-cool': '#d9dad6',
  'marble-vein': '#8d8983',
  'marble-deep': '#5f5a55',

  // floor mosaic: the stones a mosaicist cut, and the mortar between them
  'tessera-white': '#e6e0cf',
  'tessera-cream': '#d8c79f',
  'tessera-flesh': '#cf9a7a',
  'tessera-yellow': '#d2ad55',
  'tessera-ochre': '#b97f3a',
  'tessera-red': '#9a3a24',
  'tessera-brown': '#6a452e',
  'tessera-green': '#5d6a44',
  'tessera-blue-grey': '#55636b',
  'tessera-grey': '#8b857c',
  'tessera-black': '#1f1c1a',
  grout: '#9c927f',

  // a church vault: glass smalti and gold leaf under glass
  'smalt-gold': '#d6a536',
  'smalt-gold-light': '#f6d679',
  'smalt-gold-dark': '#8d6119',
  'smalt-white': '#efe9db',
  'smalt-flesh': '#d8a585',
  'smalt-brown': '#6a3e26',
  'smalt-blue': '#1c3a8a',
  'smalt-blue-light': '#3e6fc1',
  'smalt-green': '#2c7a48',
  'smalt-emerald': '#1a5236',
  'smalt-purple': '#55245c',
  'smalt-red': '#9c1d22',
  'smalt-silver': '#b9bcc0',
  'smalt-black': '#141212',
  'grout-dark': '#3b332a',

  // a painted wall: earth pigments on lime plaster
  'lime-white': '#eee6d3',
  'plaster-shadow': '#b9a888',
  'pompeii-black': '#1d1814',
  cinnabar: '#b33a28',
  'red-ochre': '#9b4a2e',
  'yellow-ochre': '#c99a45',
  'green-earth': '#7c8a5b',
  'fresco-flesh': '#c68b62',
  'fresco-grey': '#8e8a7f',
  'fresco-line': '#4a2418',

  // a struck coin: the die's levels (the metal comes in the finishing pass), the case it lies in
  'die-high': '#d9d9d9',
  'die-mid': '#ababab',
  'die-low': '#7a7a7a',
  'die-field': '#8f8f8f',
  'gold-light': '#f6dc8f',
  'silver-dark': '#6e7179',
  'bronze-dark': '#5a3618',
  patina: '#4c6a55',
  velvet: '#120f0d',
  'velvet-light': '#2a211b',

  // papyrus: the sheet, the reed pen's black, the rubric's red, the painter's colours
  'papyrus-dark': '#b89c66',
  'papyrus-fibre': '#c6ab74',
  'lamp-black': '#1b1612',
  'red-ink': '#9c2f1f',
  'egyptian-red': '#a8462a',
  'egyptian-yellow': '#d9aa4c',
  'egyptian-white': '#efe7d3',

  // pen and ink on parchment: the four tones the hatching reads
  'iron-gall': '#2b2119',
  'parchment-dark': '#c5b089',
  'hatch-light': '#c9b38c',
  'hatch-mid': '#958067',
  'hatch-dark': '#5a4939',

  // a lit stage
  'curtain-red': '#7d111b',
  'curtain-dark': '#33060b',
  'curtain-light': '#b8343e',
  footlight: '#ffcf7d',
  'stage-board': '#5a3a22',
  fringe: '#c99a3a',

  // shadow puppets: the lamp-lit cloth, the leather, the frame
  screen: '#e6ad5c',
  'screen-hot': '#ffe6ae',
  'screen-edge': '#8f4c1c',
  puppet: '#1a120e',
  'frame-wood': '#3b2415',
  'frame-wood-light': '#6b4528',

  // an architect's sheet
  'blueprint-dark': '#132b49',
  'blueprint-grid': '#3d6290',
  'blueprint-faint': '#9ab8d6',

  // cut stone
  'limestone-light': '#e0d6c0',
  'limestone-dark': '#8b806b',
  'stone-stain': '#a3957b',
  lichen: '#8e9a6c',
  'groove-shadow': '#4a4236',

  // a block print: the ink, the paper, the tone block and one red
  'print-ink': '#16120f',
  'print-paper': '#ebe2c9',
  'print-tone': '#a86f3a',
  'print-red': '#a3301f',
} as const;

export type PigmentName = keyof typeof PIGMENTS;

export function isPigment(name: string): name is PigmentName {
  return Object.prototype.hasOwnProperty.call(PIGMENTS, name);
}

/** the colour of a named pigment; an unknown name is a mistake in a story, drawn loud so it's seen */
export function pigment(name: string): string {
  return isPigment(name) ? PIGMENTS[name] : '#ff00ff';
}
