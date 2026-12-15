// what the shell, the reader and search need to talk about the globe's card without loading the
// globe: no imports, so it is safe in the first-paint bundle

/**
 * something the globe can describe without a pointer, by id: a world place, a horizon zone, a
 * work (a road, a wall, a wonder) or a piece of the land's own furniture (a river, a sea, a range)
 */
export type CardTarget = { kind: 'place'; id: string } | { kind: 'zone'; id: string } | { kind: 'work'; id: string } | { kind: 'nature'; id: string };

/** the id of the reader's "On the globe" box, which describes the globe's picture in words */
export const ON_THE_GLOBE_ID = 'on-the-globe';
