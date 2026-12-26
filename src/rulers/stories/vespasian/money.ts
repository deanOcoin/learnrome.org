import { fadeIn, fadeOut, fig, k, keys, pushIn, quote, say, stage } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { EMPEROR, land, TITUS_TOGA } from './look';

/**
 * the money: Rome broke, the Capitol burned, Nero's lake drained for an amphitheatre (his son
 * struck it on a coin when it opened); then the tax on urine, and the coin held under a son's nose.
 */

// the lake goes as the amphitheatre comes, while the caption tells it
const RISE = 8.2;

export const MONEY: readonly Scene[] = [
  stage('colosseum', 17.6, {
    chapter: 'Money doesn’t smell',
    // no hills behind: the amphitheatre would cut their band down to two stubs at its sides, like
    // a pot's handles, and Titus's coin has none
    set: land({ ground: { kind: 'none' } }, true),
    // first Nero's palace over its lake; then, as on the coin of 80, the amphitheatre seen from
    // above and in front, its seats full, where the water was
    camera: { ...pushIn({ pos: [0, 15.5, 0], look: [0, 13.5, -44], t1: 17.6, by: 0.05, fov: 40 }), keep: [47, 47] },
    cast: [
      // Nero's palace over its lake, the water rippling, then gone
      fig('palace', [2, 0, -70], { h: 16, show: [k(0, 1), ...fadeOut(RISE + 1.2, 1.6)] }),
      // the lake as an engraver cuts water, row on row of waves from the palace's foot to the
      // front of the field, each row wide enough to run off both edges of the coin
      ...[-66, -60, -54, -48, -42].map((z, i) =>
        fig({ kit: 'wave', seed: 3 + i }, [(i % 2) * 5.5 - 2.75, 0.2, z], { h: 4.2, flat: true, pose: 'roll', show: [k(0, 1), ...fadeOut(RISE + 1.4, 1.8)], crowd: { n: 14, shape: 'line', gap: [11, 0], jitter: 0, seed: 4 + i } }),
      ),
      // standing a little above the bed, its middle where the camera looks, so its rim and its
      // lowest arcade keep the same distance from the beads
      fig('vespasian-amphitheatre', [0.6, 1.25, -44], { h: 24.5, grow: [k(0, 0.9), k(RISE - 0.6, 0.9), k(RISE + 2.4, 1, 'out')], show: [k(0, 0), ...fadeIn(RISE - 0.6, 2.2)] }),
    ],
    captions: [
      say(0.6, 6.8, "A great stretch of Rome lay inside Nero's Golden House. It had its own lake. Vespasian drains it."),
      say(7.8, 6, 'Where the water was, he starts a public amphitheater. The spoils of Jerusalem pay for it.'),
      say(14.0, 3.6, 'We know it as the Colosseum.'),
    ],
    still: 12,
    sources: ['Suetonius, Vespasian 9.1 and Nero 31', 'Martial, On the Spectacles 2', 'the amphitheater’s dedication, as reconstructed by Géza Alföldy (CIL VI 40454a)'],
  }),

  stage('urine', 19, {
    // rome before the amphitheatre opens (80) and Domitian's palace (92): the skyline's republic
    set: land({ ground: { kind: 'none' }, far: [{ kind: 'city', z: -260, h: 26, v: { city: 'rome', era: 'republic' }, seed: 3 }] }, true),
    // the joke's beat: the two of them, then in close on the two heads and the coin between them
    camera: {
      keys: [
        k(0, { pos: [0.1, 1.5, 0.4], look: [0.1, 1.2, -6.3], fov: 40 }),
        k(8.6, { pos: [0.1, 1.5, 0.1], look: [0.1, 1.22, -6.3], fov: 40 }, 'inOut'),
        k(13.4, { pos: [0.1, 1.52, -3.3], look: [0.1, 1.45, -6.3], fov: 40 }, 'inOut'),
        k(19, { pos: [0.1, 1.52, -3.5], look: [0.1, 1.45, -6.3], fov: 40 }, 'inOut'),
      ],
      keep: [2.3, 2.3],
    },
    cast: [
      // the fullers' jars at the street corner, where the city's urine was gathered
      fig('amphora', [1.75, 0, -7.0], { h: 1.2 }),
      fig({ kit: 'amphora', seed: 2 }, [2.2, 0, -7.4], { h: 1.3, face: -1 }),
      fig({ kit: 'amphora', seed: 3 }, [-1.85, 0, -7.2], { h: 1.15 }),
      // the father holds the coin up under his son's nose: the son stands close enough that the
      // coin's last place, at the end of his father's reach, is at his face
      fig(EMPEROR, [-0.5, 0, -6.3], { face: 1, pose: keys<string>([0, 'stand'], [9.2, 'point']) }),
      fig(TITUS_TOGA, [0.58, 0, -6.3], { face: -1 }),
      fig({ kit: 'coin', v: { beard: 'none', hair: 'bald', crown: 'laurel', nose: 'hooked', age: 'old', face: 'round', metal: 'bronze' } }, keys<Vec3>([0, [0.12, 1.5, -6.25]], [9.2, [0.12, 1.5, -6.25]], [10.2, [0.33, 1.56, -6.25], 'out']), {
        h: 0.16,
        flat: true,
        from: 9.0,
      }),
    ],
    captions: [
      say(0.8, 6.8, 'He devises new taxes to fill the treasury. He even taxes the urine fullers collect from public toilets.'),
      say(7.8, 6.2, "Titus complains. His father puts a coin from the first payment under his son's nose. Any smell?"),
      quote(14.6, 4.2, 'And yet it comes from urine.', 'Vespasian, when Titus says it doesn’t (Suetonius, Vespasian 23.3)'),
    ],
    still: 15.5,
    sources: ['Suetonius, Vespasian 16 and 23.3', 'Cassius Dio 66.14.5'],
  }),
];
