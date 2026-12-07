import type { FxDoc } from '../kinds';

/** what checkStory and the authoring guide know of the trajan-column effect (its maker is trajan-column.ts) */
export const DOC: FxDoc = {
  about:
    "Trajan's Column standing at `at`: pedestal, laurel, a shaft whose band winds up 23 times carved with the Dacian wars (the kit's own drawings bent round it), capital and statue. the band's floor at winding w and angle a stands at y = 6.7 + 1.13 * (w + a / 2pi); a camera climbs it by circling and rising together",
  p: {
    radius: 'metres, 1.85',
    shaft: 'the shaft\'s height in metres, 26 (its foot is 6.7 m up)',
    turns: 'windings of the band, 23',
    pedestal: 'true to stand it on its pedestal, true',
    statue: 'true for Trajan on the top, true',
    px: 'texture pixels a metre of carving gets, 280 (150 on a phone)',
    fog: 'true to fade it with the scene\'s fog, true',
  },
};
