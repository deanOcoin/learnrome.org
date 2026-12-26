import { fadeIn, fadeOut, fig, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { courtier, emperorPanel, empressPanel, FACE, green, guard, JUSTIN, JUSTINIAN_BARE, NEPHEW, PANEL_Z, wall } from './look';

/**
 * the hook: the emperor's face in the glass at Ravenna, and the camera drawing back to find his
 * court round him. then his uncle's walk to the capital, the nephew at the old man's side, and
 * Theodora, in the panel that faces his.
 */

/** one of three young men on the road, walking toward the city at a steady pace */
function walker(seed: number, x0: number, z: number): ReturnType<typeof fig> {
  const at = (x: number): Vec3 => [x, 0, z];
  return fig({ kit: 'citizen', seed }, keys<Vec3>([0, at(x0)], [15, at(x0 + 13.5), 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1 } });
}

export const OPENING: readonly Scene[] = [
  stage('vitale', 16, {
    chapter: 'The emperor in glass',
    set: wall(),
    // from his face, back until the court stands round him, filling the panel as the glass does
    camera: {
      keys: [
        k(0, view([-0.35, FACE, PANEL_Z + 1.75], [-0.35, FACE - 0.02, PANEL_Z], 30)),
        k(1.4, view([-0.35, FACE, PANEL_Z + 1.75], [-0.35, FACE - 0.02, PANEL_Z], 30), 'linear'),
        k(13, view([-0.45, 1.0, PANEL_Z + 4.5], [-0.45, 0.98, PANEL_Z], 36), 'inOut'),
        k(16, view([-0.45, 1.0, PANEL_Z + 4.8], [-0.45, 0.98, PANEL_Z], 36), 'inOut'),
      ],
      keep: [0.8, 1],
    },
    cast: emperorPanel(),
    captions: [
      title(0.6, 3.4, 'San Vitale, Ravenna, 547'),
      say(1.4, 7, "In Ravenna's new church Justinian stands among his court in gold glass. He carries the bread for mass."),
      say(8.8, 7, 'Yet Justinian never saw Ravenna. For thirty-eight years he ruled from Constantinople. Italy knew this face.'),
    ],
    still: 13,
    sources: [
      'the mosaic of Justinian and his court in the apse of San Vitale, Ravenna, about 547',
      'Agnellus of Ravenna, Book of the Pontiffs of Ravenna (the life of Maximian)',
      'Deborah Mauskopf Deliyannis, Ravenna in Late Antiquity (2010)',
    ],
  }),

  stage('walk', 15, {
    chapter: 'The peasant’s nephew',
    into: { kind: 'fade', dur: 1.2 },
    // no ground plane: a raised band of green glass hides where the gold meets the far walls. the
    // city ahead is the land walls of Theodosius, white on gold as Ravenna draws a city; its skyline
    // would show the domed Hagia Sophia, sixty years too soon
    set: wall({ far: [{ kind: 'walls', z: -220, h: 30, seed: 3 }] }),
    // alongside the three on the road at their pace, the city ahead of them
    camera: {
      keys: [k(0, view([-5.6, 0.95, -3.4], [-5.3, 1.05, -8.4], 36)), k(15, view([7.9, 0.95, -3.4], [8.2, 1.05, -8.4], 36), 'linear')],
      keep: [2.6, 2],
    },
    cast: [
      walker(3, -4.4, -8.3),
      walker(7, -5.4, -8.6),
      walker(5, -6.4, -8.1),
      fig('tree-cypress', [-1, 0, -17], { h: 5.2 }),
      fig('tree-olive', [-8.5, 0, -12], { h: 3.4 }),
      fig('tree-cypress', [9.5, 0, -18], { h: 5.6 }),
      fig('tree-cypress', [11.2, 0, -21], { h: 6.4 }),
      ...green(-9.4, 'grass', 0.92),
    ],
    captions: [
      title(0.6, 3.4, 'The road to Constantinople, about 470'),
      say(1.2, 6.8, 'His uncle Justin walks to the capital with two other farm boys, Procopius says. He has a cloak and biscuits.'),
      say(8.4, 6.4, 'From the ranks of the palace guard he rises to command it. In 518, nearly seventy, he becomes emperor.'),
    ],
    still: 5,
    sources: ['Procopius, Secret History 6.1-11', 'John Malalas, Chronicle 17.1', 'Marcellinus Comes, Chronicle, year 518'],
  }),

  stage('uncle', 19.8, {
    into: { kind: 'fade', dur: 1.2 },
    set: wall(),
    // the panel, then in to the old man's hands and the board he signs with, then out for the crown
    camera: {
      keys: [
        k(0, view([-0.25, 1.0, PANEL_Z + 5.0], [-0.25, 0.98, PANEL_Z], 36)),
        k(7.2, view([-0.3, 1.0, PANEL_Z + 4.8], [-0.3, 0.98, PANEL_Z], 36), 'inOut'),
        k(10.6, view([-0.5, 1.12, PANEL_Z + 2.7], [-0.52, 1.1, PANEL_Z], 36), 'inOut'),
        k(13.2, view([-0.5, 1.12, PANEL_Z + 2.6], [-0.52, 1.1, PANEL_Z], 36), 'linear'),
        k(16.6, view([-0.3, 1.05, PANEL_Z + 4.4], [-0.3, 1.03, PANEL_Z], 36), 'inOut'),
        k(19.8, view([-0.3, 1.05, PANEL_Z + 4.3], [-0.3, 1.03, PANEL_Z], 36), 'inOut'),
      ],
      keep: [1.8, 1.6],
    },
    cast: [
      fig(guard(14), [-2.3, 0, PANEL_Z - 0.2], { flat: true }),
      fig(courtier(24), [-1.5, 0, PANEL_Z - 0.1], { flat: true }),
      // line up the nephew's face with his crowned portrait before the glass changes
      fig(JUSTIN, [-0.68, 0, PANEL_Z + 0.1], { flat: true, show: [k(0, 1), ...fadeOut(14.8, 1.2)] }),
      fig(NEPHEW, keys<Vec3>([14.3, [0.12, 0, PANEL_Z + 0.05]], [15.6, [-0.28, 0, PANEL_Z + 0.14], 'inOut']), { flat: true, show: [k(0, 1), ...fadeOut(16.4, 0.8)] }),
      // the board with LEGI cut through it, in the old man's hands while the caption tells of it
      fig('justinian-i-stencil', [-0.68, 1.02, PANEL_Z + 0.2], { flat: true, show: [k(0, 0), ...fadeIn(7.4, 1), ...fadeOut(13.4, 1)] }),
      fig(JUSTINIAN_BARE, [-0.28, 0, PANEL_Z + 0.14], { flat: true, show: fadeIn(15.6, 0.8) }),
      fig(courtier(25, 'scroll'), [0.95, 0, PANEL_Z - 0.1], { flat: true }),
      fig(guard(15, 'red'), [1.75, 0, PANEL_Z - 0.2], { flat: true }),
      ...green(PANEL_Z - 0.6),
    ],
    captions: [
      say(0.8, 6.4, "He brings his sister's son to the capital for schooling. The boy was born near Skopje about 482."),
      say(7.5, 6.4, "Procopius claims Justin can't write. A clerk guides his hand through a wooden stencil to sign his name."),
      say(14.3, 5.3, 'Justin crowns his nephew in 527. In four months Justinian is sole emperor.'),
    ],
    still: 11,
    sources: ['Procopius, Secret History 6.11-19', 'Procopius, Buildings 4.1.17', 'John Malalas, Chronicle 17', 'Chronicon Paschale, year 527'],
  }),

  stage('theodora', 14.4, {
    chapter: 'Theodora',
    into: { kind: 'fade', dur: 1.2 },
    set: wall(),
    // the panel across the apse from his: in toward her face
    camera: {
      keys: [k(0, view([-0.9, 1.0, PANEL_Z + 4.9], [-0.9, 0.98, PANEL_Z], 36)), k(14.4, view([-1.35, FACE - 0.05, PANEL_Z + 2.3], [-1.35, FACE - 0.08, PANEL_Z], 32), 'inOut')],
      keep: [0.9, 1.1],
    },
    cast: empressPanel(),
    captions: [
      say(0.8, 6.6, 'Around 525 he marries a former actress, Theodora. Her father tended the bears at the Hippodrome.'),
      say(7.8, 6.6, "The scandals of her youth come from Procopius's Secret History. He never published that spiteful book."),
    ],
    still: 11,
    sources: ['Procopius, Secret History 9-10 (9.47-51 on the law)', 'Code of Justinian 5.4.23', 'John of Ephesus, Lives of the Eastern Saints 13', 'the mosaic of Theodora and her court in the apse of San Vitale, about 547'],
  }),
];
