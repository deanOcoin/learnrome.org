// what the shell, the reader and search need to talk about the globe's card without loading the
// globe: no imports, so it is safe in the first-paint bundle

/** something the globe can describe without a pointer: a world place or a horizon zone, by id */
export type CardTarget = { kind: 'place'; id: string } | { kind: 'zone'; id: string };

/** the id of the reader's "On the globe" box, which describes the globe's picture in words */
export const ON_THE_GLOBE_ID = 'on-the-globe';
