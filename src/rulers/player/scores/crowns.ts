import type { Score } from '../score';

export const CROWNS: Record<string, Score> = {
  alexander: [
    ['pot', 'theme', 0.8, ['toll', 1]],
    ['pella', 'hearth', 0.68, ['answer', 5, 's'], ['drum', 2]], // the third messenger brings news of the boy
    ['horse-fair', 'hearth', 0.75, ['pluck', 1]],
    ['shadow', 'hearth', 0.48, ['hush', 0]],
    // carry this note from the turn toward the sun to the horse's last appearance
    ['sun', 'hearth', 0.65, ['bell', 3.2, 's']],
    ['gallop', 'triumph', 0.88, ['rise', 1]],
    ['mieza', 'temple', 0.6, ['pluck', 1]],
    ['chaeronea', 'legions', 0.83, ['drum', 1], ['crash', 8.4, 's']], // the first man falls
    ['aigai', 'throne', 0.78, ['hush', 9.4, 's'], ['drum', 11.6, 's']], // the knife, then the first salute
    ['diogenes', 'throne', 0.55, ['pluck', 2], ['answer', 13.8, 's']], // the sun reaches him again
    ['thebes', 'ashes', 0.71, ['toll', 2]],

    ['hellespont', 'sea', 0.8, ['bell', 1], ['rise', 2]],
    ['spear', 'sea', 0.86, ['drum', 6.55, 's']], // the point hits the sand
    ['granicus', 'legions', 0.9, ['drum', 4.6, 's'], ['crash', 12.2, 's']], // the ford and the rescue
    ['gordion', 'temple', 0.64, ['bell', 1]],
    ['gordion-cut', 'temple', 0.48, ['crash', 0, 's']], // the cut between scenes is the sword stroke
    ['floor', 'temple', 0.62, ['pluck', 1]],
    ['issus', 'legions', 0.87, ['rise', 2], ['hush', 3]],
    ['tent', 'throne', 0.6, ['pluck', 1], ['answer', 2]],
    ['tyre', 'siege', 0.91, ['crash', 2], ['toll', 10.8, 's']], // the first fire on the walls
    ['egypt', 'temple', 0.75, ['bell', 1], ['pluck', 2]],
    ['alexandria', 'temple', 0.66, ['answer', 2]],

    ['road-to-gaugamela', 'shadows', 0.72, ['hush', 1], ['rise', 11, 's']], // the eclipse, then the battlefield on the map
    ['chariots', 'legions', 0.9, ['drum', 3, 's']],
    ['charge', 'legions', 1, ['crash', 9.4, 's']], // through the gap in the line
    ['babylon', 'triumph', 0.85, ['bell', 1], ['hush', 2]],
    ['persepolis', 'ashes', 0.72, ['drum', 4, 's'], ['toll', 8.6, 's']], // the fire spreads across the roof
    ['darius', 'ashes', 0.59, ['pluck', 1]],
    ['east', 'shadows', 0.67, ['rise', 1], ['bell', 2]],
    ['cleitus', 'shadows', 0.82, ['hush', 9.2, 's'], ['toll', 10.4, 's']], // his fall, then the king alone
    ['hydaspes', 'siege', 0.78, ['crash', 9.75, 's']], // lightning reveals the island
    ['porus', 'siege', 0.92, ['drum', 0], ['hush', 1], ['answer', 2]],
    ['bucephala', 'hearth', 0.48, ['pluck', 3.6, 's'], ['bell', 9, 's']],
    ['hyphasis', 'ashes', 0.65, ['hush', 1]],
    ['indus', 'sea', 0.69, ['rise', 1]],
    ['malli', 'siege', 0.91, ['drum', 9.1, 's'], ['hush', 11.7, 's']], // landing, then the arrow
    ['gedrosia', 'ashes', 0.74, ['toll', 1]],
    ['water', 'ashes', 0.45, ['pluck', 0]],
    ['poured', 'silence', 0, ['bell', 1.3, 's'], ['answer', 5.4, 's']], // first and last drops on the sand
    ['susa', 'throne', 0.7, ['answer', 2]],
    ['hephaestion', 'ashes', 0.73, ['toll', 0], ['pluck', 1]],
    ['babylon-end', 'ashes', 0.56, ['drum', 2], ['hush', 3]],
    ['count', 'ashes', 0.64, ['toll', 0]],

    ['successors', 'legions', 0.68, ['drum', 6.4, 's']], // ipsus
    ['gades', 'throne', 0.55, ['pluck', 2]],
    ['magnus', 'throne', 0.72, ['answer', 1]],
    ['nose', 'throne', 0.61, ['bell', 3.6, 's'], ['hush', 2]],
    ['caracalla', 'theme', 0.7, ['drum', 0], ['toll', 1]],
  ],

  augustus: [
    ['tomb', 'theme', 0.68, ['bell', 0], ['drum', 1]],
    ['apollonia', 'hearth', 0.63, ['hush', 2], ['answer', 3]],
    ['lists', 'shadows', 0.69, ['drum', 1]],
    ['cicero', 'shadows', 0.78, ['toll', 1]],
    ['philippi', 'legions', 0.8, ['hush', 1], ['pluck', 2]],
    ['blockade', 'sea', 0.72, ['drum', 1]],
    ['lucky', 'sea', 0.53, ['pluck', 0], ['answer', 1]],
    ['battle', 'sea', 0.94, ['rise', 1], ['toll', 2]],
    ['senate', 'throne', 0.79, ['answer', 2]],
    ['door', 'throne', 0.75, ['bell', 0]],
    // the wipe runs over the last 2.6 seconds of brick, so crest halfway across the street
    ['brick', 'temple', 0.56, ['pluck', 1], ['rise', 12.7, 's']],
    ['marble', 'temple', 0.81, ['answer', 1]],
    ['ara', 'temple', 0.66, ['pluck', 1], ['drum', 2]], // varus first appears as consul
    ['frontiers', 'legions', 0.87, ['drum', 2], ['crash', 19.6, 's']], // germany changes hands
    ['legions', 'ashes', 0.81, ['hush', 1], ['toll', 18.2, 's']], // the last eagle vanishes
    ['nola', 'hearth', 0.54, ['answer', 2], ['pluck', 3]],
    ['august', 'temple', 0.61, ['toll', 0]],
    ['ankara', 'theme', 0.69, ['bell', 1]], // the bronze note from the tomb
  ],

  aurelian: [
    ['obverse', 'theme', 0.78, ['bell', 0]],
    ['reverse', 'throne', 0.74, ['drum', 0]],
    ['three', 'throne', 0.57, ['answer', 1]],
    ['hilt', 'legions', 0.63, ['pluck', 0]],
    ['hailed', 'legions', 0.84, ['drum', 0, 's']], // the die strikes
    ['italy', 'legions', 0.95, ['crash', 4.4, 's'], ['rise', 11.4, 's']], // placentia and ticinum
    ['walls', 'hearth', 0.67, ['answer', 2]],
    ['antioch', 'throne', 0.65, ['bell', 0]],
    ['augusta', 'throne', 0.8, ['drum', 0]],
    ['east', 'legions', 0.73, ['rise', 1]],
    ['immae', 'legions', 0.94, ['crash', 7, 's']], // the light cavalry wheels
    ['euphrates', 'legions', 0.85, ['hush', 2]],
    ['gaul', 'shadows', 0.66, ['pluck', 1], ['rise', 12.2, 's']], // both halves light up together
    ['triumph', 'triumph', 0.9, ['hush', 2]],
    ['sol', 'temple', 0.79, ['bell', 1]],
    ['thrace', 'shadows', 0.52, ['drum', 0]],
    ['list', 'shadows', 0.75, ['pluck', 2]],
    ['road', 'shadows', 0.9, ['hush', 5.9, 's']], // the third sword is drawn behind his back
    ['divus', 'theme', 0.73, ['toll', 0, 's'], ['bell', 1]],
  ],

  caligula: [
    ['boots', 'silence', 0, ['pluck', 0], ['bell', 1]],
    ['rhine', 'theme', 0.72, ['answer', 1]],
    ['chaerea', 'hearth', 0.49, ['drum', 0]],
    ['accession', 'triumph', 0.83, ['bell', 1]],
    ['illness', 'shadows', 0.71, ['toll', 1]],
    ['bridge', 'sea', 0.76, ['rise', 1]],
    ['bridge-why', 'sea', 0.56, ['answer', 0]],
    ['north', 'legions', 0.79, ['pluck', 1]],
    ['beach', 'legions', 0.91, ['hush', 1]],
    ['shells', 'court', 0.69, ['bell', 0], ['answer', 2]],
    ['incitatus', 'court', 0.62, ['hush', 1]],
    ['consul', 'court', 0.71, ['answer', 1]],
    ['dance', 'court', 0.63, ['hush', 0], ['answer', 8.6, 's']], // the dancer bursts in from the wing
    ['watchword', 'shadows', 0.72, ['drum', 0], ['pluck', 1]], // chaerea's beat from the rhine
    ['passage', 'shadows', 0.92, ['rise', 2], ['hush', 15.2, 's']], // let the curtain hide the killing
    ['after', 'silence', 0, ['pluck', 4.4, 's'], ['toll', 1]], // the boots again
    ['claudius', 'theme', 0.58, ['pluck', 4.2, 's'], ['drum', 10, 's']], // one soldier points, another cheers
  ],

  caracalla: [
    ['chisel', 'theme', 0.73, ['drum', 1, 's'], ['hush', 2]],
    ['cloak', 'hearth', 0.58, ['pluck', 1]],
    ['mother', 'shadows', 0.85, ['pluck', 2], ['hush', 13.8, 's']], // geta drops to his knees
    ['erased', 'ashes', 0.71, ['toll', 6.2, 's'], ['drum', 8.4, 's']], // the name is gone and the recutting begins
    ['citizens', 'throne', 0.86, ['rise', 6.5, 's'], ['pluck', 2]], // the edict reaches the outermost provinces
    ['baths', 'throne', 0.68, ['bell', 1]],
    ['march', 'legions', 0.7, ['rise', 1]],
    ['phalanx', 'legions', 0.84, ['drum', 0], ['pluck', 1]],
    ['tomb', 'ashes', 0.57, ['toll', 1], ['hush', 2]], // answer the last question in alexander's story
    ['alexandria', 'ashes', 0.83, ['crash', 0]],
    ['parthia', 'legions', 0.71, ['drum', 1]],
    ['road', 'shadows', 0.62, ['bell', 1]],
    ['roadside', 'shadows', 0.82, ['hush', 5.8, 's'], ['drum', 7.8, 's']], // the soldier disappears, then breaks into a run
    ['after', 'theme', 0.52, ['bell', 1]],
  ],

  claudius: [
    ['curtain', 'theme', 0.73, ['hush', 7.8, 's'], ['drum', 13.2, 's']], // the guard stops, then his fellows cheer
    ['litter', 'shadows', 0.65, ['answer', 1]],
    ['study', 'hearth', 0.64, ['pluck', 1]],
    ['letters', 'hearth', 0.6, ['answer', 1]],
    ['channel', 'legions', 0.77, ['drum', 1], ['rise', 2]],
    ['camulodunum', 'legions', 0.88, ['bell', 1]],
    ['triumph', 'triumph', 0.79, ['pluck', 1]],
    ['portus', 'sea', 0.78, ['rise', 1]],
    ['lake', 'sea', 0.73, ['drum', 1], ['hush', 2]],
    ['wedding', 'court', 0.72, ['answer', 1], ['drum', 2]],
    ['dinner', 'shadows', 0.68, ['toll', 0], ['pluck', 1]],
    ['agrippina', 'shadows', 0.66, ['drum', 9.6, 's']], // nero takes his place beside them
    ['mushroom', 'shadows', 0.79, ['hush', 2]],
    ['heaven', 'court', 0.65, ['bell', 0], ['answer', 1]],
    ['pumpkin', 'court', 0.57, ['pluck', 1]],
    ['books', 'theme', 0.58, ['pluck', 1], ['bell', 10, 's']], // his study, then the curtain closes
  ],

  cleopatra: [
    ['ptolemies', 'theme', 0.68, ['bell', 1]],
    ['tongues', 'temple', 0.59, ['pluck', 1], ['answer', 2]],
    ['exile', 'shadows', 0.69, ['toll', 1]],
    ['sack', 'shadows', 0.59, ['drum', 8.1, 's'], ['answer', 2]], // the sack lands before caesar sees inside
    ['siege', 'siege', 0.83, ['drum', 10.4, 's']], // the relief force reaches the nile
    ['nile', 'sea', 0.76, ['pluck', 1]],
    ['to-tarsus', 'sea', 0.61, ['drum', 0]],
    ['barge', 'sea', 0.88, ['rise', 2]],
    ['tribunal', 'court', 0.64, ['pluck', 6.2, 's']], // the last onlookers leave antony
    ['pearl', 'court', 0.75, ['bell', 6, 's'], ['answer', 9.4, 's']], // she drops the pearl, the judge points
    ['donations', 'throne', 0.84, ['rise', 1]],
    ['actium', 'siege', 0.72, ['drum', 0]],
    ['sails', 'siege', 0.91, ['crash', 1.4, 's'], ['hush', 1]], // the first volley reaches the ships
    ['flight', 'sea', 0.62, ['drum', 1]],
    ['tomb', 'ashes', 0.8, ['hush', 2], ['toll', 13.8, 's']], // the ropes bring antony up to the window
    ['doors', 'ashes', 0.56, ['hush', 3.6, 's'], ['bell', 1]], // the doors open on the painted kings
    ['egypt', 'ashes', 0.65, ['pluck', 0], ['drum', 7.8, 's']], // caesarion's note from the nile
    ['dendera', 'theme', 0.67, ['bell', 0], ['answer', 12.5, 's']], // the scroll rolls shut
  ],

  commodus: [
    ['front-row', 'theme', 0.72, ['drum', 1], ['pluck', 2]],
    ['danube', 'legions', 0.66, ['toll', 0]],
    ['camp', 'legions', 0.55, ['answer', 1]],
    ['consuls', 'court', 0.73, ['bell', 1]],
    ['riot', 'siege', 0.79, ['drum', 7, 's'], ['hush', 12.4, 's']], // the cavalry halts, then both sides disperse
    ['colossus', 'triumph', 0.84, ['rise', 11.4, 's']], // the camera tilts up the statue
    ['colonia', 'triumph', 0.71, ['answer', 1]],
    ['walkway', 'court', 0.78, ['drum', 1]],
    ['secutor', 'court', 0.79, ['bell', 10.6, 's']], // the opponent kneels on cue
    ['ostrich', 'shadows', 0.7, ['hush', 6.6, 's'], ['pluck', 16.4, 's']], // he holds up the head, dio raises the laurel
    ['list', 'shadows', 0.74, ['drum', 7.6, 's']], // marcia holds the list up to the light
    ['cup', 'shadows', 0.85, ['pluck', 2]],
    ['bath', 'silence', 0, ['toll', 7.4, 's']], // the wrestler disappears into the steam
    ['after', 'legions', 0.76, ['rise', 10.6, 's']], // severus sets out
    ['memory', 'theme', 0.5, ['answer', 1]],
  ],

  'constantine-i': [
    ['ride', 'theme', 0.75, ['rise', 2]],
    ['york', 'legions', 0.87, ['toll', 1], ['drum', 6.6, 's']], // the ranks cheer
    ['six', 'shadows', 0.7, ['drum', 11, 's'], ['toll', 14.8, 's']], // a sixth crown, then one disappears
    ['italy', 'legions', 0.85, ['drum', 1]],
    // one note for the sign, whether in a dream or in broad daylight
    ['dream', 'temple', 0.58, ['bell', 3, 's']],
    ['march', 'temple', 0.68, ['hush', 1]],
    ['sign', 'temple', 0.92, ['bell', 5.2, 's'], ['rise', 9.4, 's'], ['hush', 2]],
    ['bridge', 'siege', 0.97, ['crash', 9.4, 's'], ['toll', 12.8, 's']], // the bridge tips and the rider goes under
    ['arch', 'throne', 0.78, ['bell', 1]],
    ['recut', 'throne', 0.55, ['answer', 7.2, 's']], // hadrian's beard is gone
    ['letter', 'throne', 0.67, ['pluck', 1]],
    ['licinius', 'legions', 0.84, ['drum', 1], ['rise', 16.4, 's']], // east and west in a single color
    ['nicaea', 'temple', 0.77, ['bell', 2]],
    ['crispus', 'ashes', 0.74, ['toll', 4.2, 's'], ['hush', 2]], // the statue starts to come down
    ['founding', 'triumph', 0.73, ['bell', 2.8, 's'], ['rise', 1]],
    ['forum', 'triumph', 0.87, ['bell', 1]],
    ['deathbed', 'temple', 0.55, ['pluck', 1], ['bell', 7.4, 's']], // the bishop raises his hand
    ['mosaic', 'temple', 0.62],
    ['gift', 'theme', 0.75, ['toll', 0]],
  ],

  'constantine-xi': [
    ['walls', 'theme', 0.69, ['toll', 1], ['drum', 2]],
    ['what-is-left', 'throne', 0.52, ['pluck', 0]],
    ['mistra', 'throne', 0.74, ['bell', 1], ['drum', 2]],
    ['fortress', 'shadows', 0.61, ['drum', 9.6, 's']], // the warning shot
    ['orban', 'shadows', 0.78, ['pluck', 1], ['crash', 10, 's']], // the trial firing
    ['noose', 'siege', 0.72, ['rise', 7.6, 's']], // the gun reaches the city
    ['guns', 'siege', 0.96, ['drum', 7.4, 's'], ['crash', 8.6, 's']], // muzzle flash, then the stone strikes the wall
    ['count', 'hearth', 0.54, ['pluck', 0], ['answer', 1]],
    ['chain', 'sea', 0.67, ['drum', 2]],
    ['overland', 'sea', 0.86, ['rise', 2]],
    ['service', 'temple', 0.63, ['bell', 1], ['hush', 2]],
    ['assault', 'siege', 1, ['crash', 5.5, 's'], ['drum', 12.3, 's']], // the blast at the gate, then the second jolt
    ['last-seen', 'ashes', 0.78, ['hush', 2], ['toll', 13.6, 's']], // he fades into the smoke
    ['mehmed', 'temple', 0.57, ['pluck', 4.2, 's']], // mehmed stops the soldier
    ['marble', 'temple', 0.65, ['bell', 12.5, 's']], // the sleeper in profile
    ['dome', 'theme', 0.77, ['toll', 1]],
  ],
};
