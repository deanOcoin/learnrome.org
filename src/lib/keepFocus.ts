// what holds the keyboard's place is about to leave the page (a row, a history, a path's bar), and
// the focus would fall to the page itself, where Space plays the story

// the reading; at a phone's peek, where the reading is inert, the sheet's own toggle; where the
// reading is folded away, play or the menu
const KEEPERS = ['[data-reader-scroll]', '[data-sheet-toggle]', '[data-play]', '[data-menu]'];

/**
 * hands the focus to the first of these that takes it, or to `first` before them. `ring` false: the
 * reader came by mouse, and gets no ring round the whole reading for it (Safari draws one anyway)
 */
export function keepFocus({ first, ring }: { first?: string; ring?: false } = {}) {
  const to: FocusOptions & { focusVisible?: boolean } = { preventScroll: true };
  if (ring === false) to.focusVisible = false;
  for (const sel of first ? [first, ...KEEPERS.filter((s) => s !== first)] : KEEPERS) {
    const el = document.querySelector<HTMLElement>(sel);
    el?.focus(to);
    if (el && document.activeElement === el) return;
  }
}
