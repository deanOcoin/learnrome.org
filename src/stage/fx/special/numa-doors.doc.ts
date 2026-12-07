import type { FxDoc } from '../kinds';

/** what checkStory and the authoring guide know of the numa-doors effect (its maker is numa-doors.ts) */
export const DOC: FxDoc = {
  about:
    "a pair of doors swinging shut in real depth: two leaves (a kit drawing anchored at its hinge) hung either side of a doorway whose foot is at `at`, standing open toward the viewer until the effect's `from`, then turning closed over `time` seconds. made for the shrine of Janus, shut for peace",
  p: {
    width: 'metres across the doorway, 1.8',
    height: 'metres from its sill to its lintel, 2.4',
    open: 'degrees each leaf stands open toward the viewer before it closes, 75',
    time: 'seconds the doors take to close, 1.8',
    art: 'the kit drawing of one leaf, its hinge on its left edge, numa-door',
  },
};
