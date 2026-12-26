import type { Score } from '../score';

export const ROADS: Record<string, Score> = {
  pyrrhus: [
    ['tile', 'theme', 0.62, ['pluck', 5.6, 's']],
    ['cousin', 'throne', 0.76, ['rise', 6.6, 's']], // he turns from the statue to lead the march
    ['cineas', 'court', 0.67, ['pluck', 1], ['answer', 2]],
    ['tarentum', 'legions', 0.76, ['rise', 1]],
    ['heraclea', 'legions', 0.96, ['crash', 7.6, 's']], // the horse shies
    ['cows', 'court', 0.65, ['pluck', 3.8, 's'], ['answer', 6.4, 's']], // the ox, then the trunk
    ['senate', 'court', 0.5, ['drum', 9.6, 's']],
    ['fabricius', 'court', 0.68, ['drum', 10.6, 's'], ['answer', 2]],
    ['asculum', 'triumph', 0.84, ['hush', 2], ['toll', 3]],
    ['sicily', 'sea', 0.76, ['rise', 7.6, 's'], ['pluck', 2]],
    ['maleventum', 'siege', 0.92, ['crash', 7.4, 's'], ['drum', 11.6, 's']], // beasts turn, ranks break
    ['home', 'shadows', 0.57, ['drum', 13.2, 's']],
    ['roof', 'shadows', 0.82, ['drum', 4.4, 's'], ['pluck', 2]], // the same note as the opening lift
    ['throw', 'silence', 0, ['crash', 1.5, 's']], // the tile reaches his head just before the caption
    ['fall', 'ashes', 0.48, ['toll', 8, 's']],
    ['funeral', 'ashes', 0.77, ['pluck', 1]],
    ['phrase', 'theme', 0.56, ['answer', 1]],
  ],
  romulus: [
    ['firelight', 'theme', 0.64, ['pluck', 0]],
    ['adrift', 'hearth', 0.46],
    ['she-wolf', 'hearth', 0.74, ['bell', 4.7, 's'], ['answer', 11, 's']],
    ['herdsman', 'hearth', 0.6, ['drum', 1]],
    ['vultures', 'temple', 0.72, ['pluck', 6.8, 's'], ['bell', 9.6, 's']], // each twin raises a hand
    ['furrow', 'temple', 0.86, ['rise', 1]],
    ['leap', 'temple', 0.52, ['hush', 7.05, 's']], // his feet touch the ground
    ['alone', 'silence', 0, ['toll', 0]],
    ['asylum', 'throne', 0.66, ['answer', 1]],
    ['games', 'shadows', 0.76, ['crash', 7.8, 's']],
    ['between', 'legions', 0.87, ['hush', 1], ['bell', 12.8, 's']], // the second line lowers its weapons
    ['storm', 'legions', 0.74, ['crash', 8.6, 's'], ['hush', 12.6, 's']], // flash, then an empty mound
    ['quirinus', 'temple', 0.8, ['bell', 2, 's'], ['hush', 1]],
    ['huts', 'hearth', 0.68, ['pluck', 1]],
    ['name', 'theme', 0.53, ['bell', 0]], // the same coin closes both stories
  ],
  'romulus-augustulus': [
    ['lamp', 'theme', 0.6, ['pluck', 0], ['bell', 8.6, 's']],
    ['attila', 'shadows', 0.55, ['drum', 1]],
    ['nepos', 'throne', 0.7, ['rise', 8.4, 's']],
    ['throne', 'throne', 0.59, ['bell', 0], ['pluck', 1]],
    ['thirds', 'shadows', 0.68, ['hush', 10, 's'], ['drum', 12.4, 's']], // his father turns away, the soldiers cheer another man
    ['coup', 'shadows', 0.9, ['toll', 8.2, 's'], ['drum', 11.2, 's']],
    ['doors', 'shadows', 0.75, ['drum', 2.6, 's'], ['hush', 2]],
    ['bay', 'sea', 0.62, ['answer', 1]],
    ['regalia', 'sea', 0.72, ['drum', 5.2, 's'], ['rise', 7.2, 's']], // the chest shuts and the ship leaves
    ['east', 'sea', 0.78, ['bell', 5.6, 's'], ['hush', 1]],
    ['coin', 'theme', 0.53, ['bell', 1], ['answer', 2]],
  ],
  'septimius-severus': [
    ['tondo', 'theme', 0.55, ['pluck', 0], ['hush', 1]],
    ['lepcis', 'hearth', 0.71, ['drum', 2]],
    ['auction', 'shadows', 0.81, ['toll', 1], ['pluck', 12.5, 's']],
    ['march', 'legions', 0.83, ['drum', 0], ['hush', 1]],
    ['guard', 'legions', 0.69, ['rise', 7.4, 's'], ['drum', 12.5, 's']], // the order, then the line closes
    ['rivals', 'legions', 0.87, ['drum', 5.6, 's'], ['rise', 11.6, 's']],
    ['lugdunum', 'siege', 0.95, ['drum', 4.6, 's'], ['crash', 7.4, 's']], // the horse pitches over, he comes up fighting
    ['east', 'triumph', 0.78, ['hush', 1]],
    ['arch', 'triumph', 0.67, ['bell', 1]],
    ['painter', 'hearth', 0.67, ['pluck', 1]], // all four faces still here
    ['britain', 'legions', 0.62, ['rise', 1]],
    ['litter', 'legions', 0.52, ['toll', 2]],
    ['york', 'ashes', 0.7, ['hush', 2], ['toll', 3]],
    ['scraped', 'theme', 0.52, ['hush', 7.4, 's'], ['pluck', 9.6, 's']], // let the face fade in the hush
  ],
  sulla: [
    ['board', 'theme', 0.67, ['drum', 1], ['bell', 2]],
    ['ring', 'shadows', 0.56, ['bell', 10.4, 's']], // the picture fits the ring
    ['italy', 'legions', 0.77, ['rise', 13.4, 's']],
    ['march', 'legions', 0.88, ['crash', 8.2, 's']], // the first roof catches
    ['east', 'ashes', 0.63, ['toll', 0]],
    ['athens', 'ashes', 0.72, ['drum', 6.4, 's'], ['hush', 2]],
    ['library', 'temple', 0.62, ['answer', 1]],
    ['return', 'legions', 0.72, ['rise', 11.6, 's']],
    ['colline', 'siege', 0.94, ['drum', 2, 's'], ['bell', 2]],
    ['lists', 'shadows', 0.73, ['drum', 0], ['hush', 11.1, 's'], ['pluck', 2]], // the finger stops on his own name
    ['dictator', 'throne', 0.9, ['drum', 0]],
    ['abdication', 'throne', 0.52, ['hush', 0], ['answer', 8, 's']],
    ['puteoli', 'hearth', 0.59, ['pluck', 2]],
    ['epitaph', 'theme', 0.47, ['toll', 0], ['answer', 1]],
  ],
  'tarquin-the-proud': [
    ['tomb', 'theme', 0.77, ['answer', 1], ['hush', 2]],
    ['throne', 'shadows', 0.67, ['drum', 2]],
    ['street', 'shadows', 0.89, ['hush', 8.2, 's'], ['toll', 13.4, 's']], // the wheels stop, then turn again
    ['temple', 'throne', 0.78, ['rise', 1]],
    ['sibyl', 'court', 0.7, ['pluck', 8.2, 's'], ['answer', 12.6, 's']],
    ['sibyl-paid', 'court', 0.57, ['pluck', 2.4, 's'], ['hush', 1]], // the same price, the same note
    ['gabii', 'shadows', 0.62],
    ['poppies', 'shadows', 0.75, ['pluck', 1.85, 's'], ['toll', 13.064, 's']], // first and last cuts in the garden
    ['wives', 'hearth', 0.64, ['pluck', 2]],
    ['lucretia', 'silence', 0],
    ['oath', 'ashes', 0.72, ['rise', 9.2, 's']],
    ['gates', 'throne', 0.8, ['drum', 6.2, 's'], ['toll', 13, 's']],
    ['consuls', 'throne', 0.95, ['rise', 1]],
    ['coda', 'theme', 0.54, ['pluck', 0]],
  ],
  'theodosius-i': [
    ['base', 'theme', 0.74, ['bell', 2]],
    ['adrianople', 'throne', 0.65, ['toll', 1, 's'], ['rise', 12.4, 's']],
    ['edict', 'temple', 0.72, ['bell', 1], ['drum', 2]],
    ['goths', 'legions', 0.7, ['rise', 1], ['pluck', 2]],
    ['circus', 'siege', 0.8, ['drum', 7.6, 's'], ['hush', 12.4, 's']], // soldiers enter, dust rises
    ['door', 'temple', 0.55, ['hush', 8.8, 's']], // the cross goes up and the walk stops
    ['penance', 'temple', 0.73, ['bell', 1]],
    ['raising', 'triumph', 0.89, ['drum', 1.6, 's'], ['rise', 12.4, 's']], // capstans start, stone stands upright
    ['temples', 'temple', 0.58, ['hush', 4.2, 's']],
    ['west', 'legions', 0.66, ['toll', 0], ['rise', 11.8, 's']],
    ['frigidus', 'legions', 0.97, ['crash', 2], ['rise', 3]],
    ['milan', 'ashes', 0.69, ['toll', 0], ['pluck', 1]],
    ['sons', 'ashes', 0.65, ['hush', 1]],
    ['wreath', 'theme', 0.54, ['bell', 0]],
  ],
  tiberius: [
    ['cliff', 'theme', 0.57, ['bell', 2]],
    ['general', 'legions', 0.71, ['rise', 1]],
    ['rhodes', 'sea', 0.56, ['pluck', 0], ['answer', 1]],
    ['adoption', 'throne', 0.67, ['toll', 0]],
    ['senate', 'throne', 0.73, ['hush', 2], ['pluck', 3]],
    ['rhine', 'legions', 0.8, ['drum', 2.6, 's'], ['hush', 12.2, 's']],
    ['ashes', 'ashes', 0.6, ['toll', 0]],
    ['camp', 'shadows', 0.71, ['drum', 6.4, 's']],
    ['capri', 'shadows', 0.51, ['pluck', 1]],
    ['letter', 'shadows', 0.89, ['pluck', 8.4, 's'], ['drum', 15, 's']], // first senator leaves, guards enter
    // one distant note for each signal, then leave the second line bare
    ['beacon', 'silence', 0, ['bell', 0.8, 's'], ['bell', 2.6, 's'], ['bell', 4.4, 's']],
    ['trials', 'shadows', 0.66, ['toll', 1]],
    ['misenum', 'shadows', 0.76, ['drum', 2], ['hush', 11.6, 's']], // the light goes out in his window
    ['treasury', 'theme', 0.56, ['bell', 1]],
  ],
  titus: [
    ['hook', 'theme', 0.7, ['drum', 1.5, 's']],
    ['judaea', 'siege', 0.8, ['rise', 8.4, 's']],
    ['temple', 'siege', 0.94, ['crash', 2], ['hush', 3]],
    ['berenice', 'sea', 0.53, ['pluck', 11, 's']], // she stops at the ship
    ['cloud', 'sea', 0.8, ['rise', 1]],
    ['deck', 'siege', 0.92, ['drum', 3.2, 's'], ['hush', 2]], // first stone in the water, then the order to sail on
    ['stabiae', 'shadows', 0.7, ['drum', 1], ['hush', 2]],
    ['campania', 'ashes', 0.83, ['toll', 4.2, 's']],
    ['fire', 'ashes', 0.92, ['drum', 0], ['toll', 1]],
    ['arena', 'throne', 0.75, ['bell', 1]],
    ['games', 'throne', 0.93, ['drum', 0]],
    ['lostday', 'silence', 0, ['pluck', 0]],
    ['death', 'hearth', 0.66, ['hush', 1]],
    ['sky', 'hearth', 0.49, ['toll', 1]],
    ['spoils', 'theme', 0.73, ['bell', 0], ['pluck', 1]],
  ],
  trajan: [
    ['column', 'theme', 0.86, ['bell', 0]],
    ['rhine', 'throne', 0.59, ['pluck', 0], ['drum', 1]],
    ['walks-in', 'throne', 0.8, ['rise', 1]],
    ['danube', 'temple', 0.76, ['bell', 0], ['rise', 1]],
    ['first-war', 'legions', 0.84, ['drum', 9.5, 's']],
    ['tapae', 'legions', 0.76, ['hush', 1]],
    ['submission', 'triumph', 0.68, ['bell', 1]],
    ['bridge', 'triumph', 0.94, ['pluck', 0], ['rise', 2]],
    ['second-war', 'legions', 0.78, ['crash', 1], ['bell', 14, 's']],
    ['pursuit', 'legions', 0.96, ['hush', 1]],
    ['treasure', 'throne', 0.64, ['pluck', 0], ['bell', 1]],
    ['east', 'sea', 0.85, ['rise', 12.5, 's']],
    ['gulf', 'sea', 0.59, ['pluck', 1]],
    ['revolt', 'siege', 0.91, ['drum', 1.2, 's'], ['rise', 10.2, 's']],
    ['hatra', 'siege', 0.77, ['crash', 8.9, 's']], // first volley reaches the riders
    ['selinus', 'ashes', 0.63, ['toll', 7.5, 's']],
    ['given-back', 'ashes', 0.82, ['hush', 8.6, 's'], ['pluck', 2]], // the empire shrinks on the map
    ['urn', 'theme', 0.59, ['bell', 9, 's']], // the column again, lit at its foot
  ],
  valerian: [
    ['relief', 'theme', 0.76, ['bell', 1], ['drum', 2]],
    ['hailed', 'legions', 0.84, ['answer', 1]],
    ['east', 'legions', 0.92, ['crash', 5.4, 's']],
    ['cyprian', 'temple', 0.62, ['drum', 1], ['hush', 2]],
    ['edessa', 'shadows', 0.74, ['drum', 3.6, 's'], ['toll', 1]],
    ['parley', 'shadows', 0.86],
    ['grip', 'silence', 0, ['crash', 0, 's']], // hard cut to the hand on your wrist
    ['kaaba', 'throne', 0.74, ['bell', 0]],
    ['footstool', 'shadows', 0.56, ['hush', 1]],
    ['shushtar', 'ashes', 0.71, ['toll', 1]],
    ['broken', 'ashes', 0.79, ['drum', 4.2, 's'], ['pluck', 1]],
    ['cliff', 'theme', 0.49, ['bell', 0]],
  ],
  vespasian: [
    ['mules', 'theme', 0.78, ['answer', 2]],
    ['recital', 'court', 0.62, ['hush', 10.4, 's'], ['drum', 13.2, 's']], // eyes shut, startled awake
    ['judaea', 'legions', 0.76, ['rise', 7, 's']],
    ['josephus', 'legions', 0.56, ['bell', 6.6, 's']],
    // the mint strikes three heads in quick succession
    ['galba', 'shadows', 0.57, ['drum', 0, 's']],
    ['otho', 'shadows', 0.7, ['drum', 0, 's']],
    ['vitellius', 'shadows', 0.85, ['drum', 0, 's']],
    ['east', 'triumph', 0.88, ['bell', 0.8, 's'], ['rise', 11.4, 's']],
    ['healing', 'temple', 0.68, ['pluck', 5.2, 's'], ['bell', 2]],
    ['jerusalem', 'ashes', 0.82, ['crash', 1]],
    ['capta', 'ashes', 0.7, ['bell', 1]], // stay with the woman on the coin through the triumph
    ['colosseum', 'throne', 0.82, ['rise', 10.6, 's'], ['bell', 2]],
    ['urine', 'court', 0.7, ['pluck', 10.2, 's'], ['answer', 2]], // the coin reaches his nose
    ['standing', 'hearth', 0.6, ['pluck', 1], ['hush', 8.4, 's']],
    ['divus', 'theme', 0.75, ['bell', 1]],
  ],
};
