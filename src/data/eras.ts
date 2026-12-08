// what each era's name means, in one plain sentence: shown where a reader meets the name (an era
// band on the timeline, the name under the year). the names and years themselves are in types.ts

import type { EraId } from '../types';

export const ERA_MEANS: Readonly<Record<EraId, string>> = {
  regal: 'Villages above the Tiber grow into a city ruled, the Romans said, by seven kings.',
  'early-republic': 'With the kings gone, elected magistrates and the Senate govern, and Rome fights its way to the mastery of Italy.',
  'middle-republic': 'Three wars with Carthage and the wars in the Greek east make Rome the power of the whole Mediterranean.',
  'late-republic': 'Conquest strains the old system: reformers are killed, generals turn their armies on Rome, and it ends with Caesar’s murder.',
  triumviral: 'Caesar’s heirs divide the Roman world, then fight over it until Octavian alone is left.',
  principate: 'Named for the princeps, the first citizen: Augustus and his successors rule as emperors behind the Republic’s forms, and the empire reaches its widest.',
  crisis: 'After Marcus Aurelius the peace frays: soldiers make and unmake emperors, the frontiers break, and for a time the empire splits in three.',
  dominate: 'From Diocletian on, emperors rule openly as lords, share the empire between colleagues, and make it Christian.',
  collapse: 'Two courts now rule two halves, and the western half is lost province by province until its last emperor is deposed.',
  epilogue: 'The eastern empire carries on from Constantinople for almost a thousand years more.',
};
