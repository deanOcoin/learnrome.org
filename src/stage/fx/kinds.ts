/**
 * the effects a story can name in a scene's fx list, with what each takes in `p`. three-free, so
 * checkStory and the authoring guide can read it in node; the drawings are in builtin.ts.
 * a new effect adds its line here and its maker in builtin.ts (or registers itself with
 * registerFx); a story naming a kind that is not here fails its check.
 */
export interface FxDoc {
  readonly about: string;
  /** p's keys, each with a line on what it does and its default */
  readonly p: Readonly<Record<string, string>>;
}

const BUILTIN: Readonly<Record<string, FxDoc>> = {
  fire: {
    about: 'flames with their glow and rising embers, at `at` (the base of the fire)',
    p: { size: 'metres tall, 2', width: 'metres across, size * 0.8', embers: '0 to 1, 0.6', glow: '0 to 1, 1' },
  },
  smoke: {
    about: 'soft billows rising and spreading from `at`, drifting downwind',
    p: { size: 'metres across a billow at the source, 2', rise: 'metres a second, 1.2', wind: 'metres a second along x, 0.6', amount: '0 to 1, 0.7', colour: 'a pigment, smoke', height: 'metres it climbs before it thins, 30' },
  },
  'dust-cloud': {
    about: "an army's dust: a long low cloud kicked up along a line through `at`",
    p: { width: 'metres along x, 40', size: 'metres, 3', amount: '0 to 1, 0.7', colour: 'a pigment, dune', drift: 'metres a second along x, 1' },
  },
  arrows: {
    about: 'volleys of arrows along arcs from `from` to `to` (vec3s in p)',
    p: { from: 'vec3, where they leave', to: 'vec3, where they land', n: 'arrows a volley, 40', spread: 'metres, 6', flight: 'seconds in the air, 1.8', height: 'metres of arc, 12', every: 'seconds between volleys, 3', volleys: 'how many, 3' },
  },
  'light-shaft': {
    about: 'shafts of light falling from `at` (high up) at an angle: through a cloud gap, a temple door',
    p: { angle: 'degrees from straight down, 25', length: 'metres, 60', width: 'metres, 12', strength: '0 to 1, 0.5', colour: 'a pigment, flame', shafts: 'how many, 5' },
  },
  flash: {
    about: 'a burst of light at `at` (or over the whole view with screen: true), peaking at `from`',
    p: { size: 'metres, 20', strength: '0 to 2, 1', decay: 'seconds, 0.6', colour: 'a pigment, flame', screen: 'true for the whole view' },
  },
  lightning: {
    about: 'a forked bolt from the clouds down to `at`, with the sky lighting up behind it',
    p: { height: 'metres the bolt falls, 120', every: 'seconds between strikes, 4', strength: '0 to 1, 1', colour: 'a pigment, snow' },
  },
  splash: {
    about: 'water thrown up at `at` at the effect\'s `from`, falling back with a spreading ring',
    p: { size: 'metres, 3', drops: 'how many, 60', colour: 'a pigment, sea' },
  },
  sign: {
    about: "a glowing drawing in the sky (Constantine's sign): a kit art by id in p.art, or the chi-rho",
    p: { art: 'a kit art id; the chi-rho when left out', size: 'metres tall, 30', strength: '0 to 1, 1', colour: 'a pigment, flame', glow: '0 to 1, 1' },
  },
  glow: {
    about: 'a soft light at `at`: a lamp, a torch, a halo',
    p: { size: 'metres, 3', strength: '0 to 2, 1', colour: 'a pigment, fire', flicker: '0 to 1, 0.3' },
  },
  ripples: {
    about: 'rings spreading on still water round `at` (an oar, a dropped stone)',
    p: { size: 'metres, 4', every: 'seconds between rings, 1.2', colour: 'a pigment, silver' },
  },
};

/** every effect kind, for checkStory */
// an effect made for one story lives in fx/special/: its maker in <kind>.ts (it calls registerFx)
// and its documentation in <kind>.doc.ts (exporting DOC), found here by vite's glob so a story's
// writer adds an effect without touching this file
const SPECIAL = import.meta.glob<{ DOC: FxDoc }>('./special/*.doc.ts', { eager: true });

export const FX_DOCS: Readonly<Record<string, FxDoc>> = {
  ...BUILTIN,
  ...Object.fromEntries(Object.entries(SPECIAL).map(([path, m]) => [path.slice('./special/'.length, -'.doc.ts'.length), m.DOC])),
};

export const FX_KINDS: readonly string[] = Object.keys(FX_DOCS);
