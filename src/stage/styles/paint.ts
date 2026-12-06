import { ROLES, type Paint, type Role } from '../kit/types';
import { PIGMENTS, type PigmentName } from '../paint/pigments';

/**
 * a style's paint written in pigment names, so a misspelt colour fails the typecheck rather than
 * reaching the screen as magenta. makePaint turns it into the kit's Paint (CSS colours).
 */
export type RolePigments = Readonly<Record<Role, PigmentName>>;

export interface PaintSpec {
  readonly mode: Paint['mode'];
  readonly roles: RolePigments;
  readonly body: PigmentName;
  readonly ink: PigmentName;
  readonly incise: PigmentName;
  readonly incision: number;
  readonly rim: PigmentName | '';
  readonly rimWidth: number;
  readonly shade: PigmentName | '';
  readonly paper: PigmentName;
  readonly outline: number;
}

/** the everyday colours of things, which most looks start from and change a few of */
export const NATURAL: RolePigments = {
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

/** every role in one pigment, then the few that differ */
export function allRoles(p: PigmentName, over: Partial<RolePigments> = {}): RolePigments {
  const out = {} as Record<Role, PigmentName>;
  for (const r of ROLES) out[r] = over[r] ?? p;
  return out;
}

export function withRoles(base: RolePigments, over: Partial<RolePigments>): RolePigments {
  return { ...base, ...over };
}

export function makePaint(s: PaintSpec): Paint {
  const roles = {} as Record<Role, string>;
  for (const r of ROLES) roles[r] = PIGMENTS[s.roles[r]];
  return {
    mode: s.mode,
    roles,
    body: PIGMENTS[s.body],
    ink: PIGMENTS[s.ink],
    incise: PIGMENTS[s.incise],
    incision: s.incision,
    rim: s.rim ? PIGMENTS[s.rim] : '',
    rimWidth: s.rim ? s.rimWidth : 0,
    shade: s.shade ? PIGMENTS[s.shade] : '',
    paper: PIGMENTS[s.paper],
    outline: s.outline,
  };
}

/** a pigment as three numbers 0 to 1, for a shader's uniform (display colour, as drawn) */
export function rgb(name: PigmentName): [number, number, number] {
  const hex = PIGMENTS[name].replace('#', '');
  const n = parseInt(hex.length === 3 ? hex.replace(/(.)/g, '$1$1') : hex, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** several pigments as one flat array, for a palette uniform (uniform vec3 name[n]) */
export function rgbList(names: readonly PigmentName[]): number[] {
  return names.flatMap((n) => rgb(n));
}
