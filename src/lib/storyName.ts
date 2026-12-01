// what a power's panel types into search for it. only the panel's chunk uses this: a module both
// lazy screens shared would get a chunk of its own and a line in the first-paint bundle

// words that say what kind of power it was, not which: searched for, "empire" lists every empire
// in the story, and "the Seleucid Empire" needs both words in one sentence of the reading
const GENERIC = new Set(
  (
    'the of and in at under after a an kingdom kingdoms empire empires dynasty peoples people culture cultures ' +
    'state states city cities league republic republics tribes horde khaganate principalities kings ' +
    'communities colonies lands coast islanders fortresses royal domain farmers herders chiefdoms warlords ' +
    // and the counted and the placed, which name nothing on their own: "eighteen" finds the centuries
    'central eighteen hundred'
  ).split(' ')
);

/**
 * a power's name without the generic words, in the name's own spelling ("the Seleucid Empire" is
 * "Seleucid", "the kingdom of Kush" is "Kush"). empty when nothing distinctive is left
 */
export function seedFor(name: string): string {
  const kept = name
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((w) => w && !w.toLowerCase().split('-').every((part) => GENERIC.has(part)));
  return kept.join(' ');
}
