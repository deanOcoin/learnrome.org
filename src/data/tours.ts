// ids missing from the loaded corpus are skipped at runtime, the validators assert completeness

import type { Tour } from '../types';

export const TOURS: Tour[] = [
  {
    // the way in for a first visit ('Start at the beginning'): in time order, past the events that
    // carry the best of the rulers' stories, and its first stops show how the app works as it goes
    id: 'whole-thing',
    title: 'The whole story in fifteen minutes',
    pitch: 'From the first huts above the Tiber to the fall of Constantinople, in time order, with the rulers’ stories on the way. If you’re new, start here.',
    minutes: 15,
    eventIds: [
      'iron-age-villages-1000bce', 'rome-founding-753bce', 'expulsion-509bce',
      'gallic-sack-390bce', 'alexander-336bce', 'hydaspes-326bce', 'pyrrhus-280bce',
      'cannae-216bce', 'carthage-corinth-146bce', 'gracchus-tiberius-133bce',
      'sulla-march-88bce', 'rubicon-49bce', 'assassination-44bce', 'actium-31bce',
      'first-settlement-27bce', 'fire-64ce', 'four-emperors-69ce', 'trajan-parthia-114ce',
      'hadrian-117ce', 'antonine-plague-165ce', 'citizenship-212ce', 'crisis-begins-235ce',
      'aurelian-270ce', 'diocletian-284ce', 'constantinople-330ce', 'adrianople-378ce',
      'theodosius-division-395ce', 'alaric-sack-410ce', 'odoacer-476ce', 'east-continues-1453',
    ],
    // one idea a stop, in the order a newcomer meets them, and each true of what is on the screen
    // at that stop, on a desktop and on a phone (checked against both: a line that asks for
    // something the screen isn't showing teaches that the lines can't be trusted)
    notes: {
      'iron-age-villages-1000bce': 'The globe turns to each place in its year. Next takes you through the story.',
      'rome-founding-753bce': 'The gold on the globe is Rome. Every other color is someone else.',
      'expulsion-509bce': 'Thirty-four rulers have an animated story. Watch one and the path waits for you here.',
      'gallic-sack-390bce': 'Drag the timeline to go anywhere in time. This bar brings you back.',
      'alexander-336bce': 'In the reading, Short or Full sets how much you read, and the line under its date says how sure we are of it.',
      'hydaspes-326bce': 'The dim lands, like the far north of Europe, are the ones the Mediterranean world hadn’t heard of yet.',
      'pyrrhus-280bce': 'Press any power on the globe to read its history. Roads, rivers and cities answer a press too.',
      'cannae-216bce': 'The key says what each color and line on the globe means.',
    },
    // the lines about the globe: a phone folds its reading to a peek for them
    globe: ['iron-age-villages-1000bce', 'rome-founding-753bce', 'hydaspes-326bce', 'pyrrhus-280bce', 'cannae-216bce'],
    // the line about the reading: a short phone, which folds its reading at every other stop, keeps it up here
    reading: ['alexander-336bce'],
    // the edge of the known world has to be on screen when its line is read
    wide: ['hydaspes-326bce'],
  },
  {
    id: 'taking-mediterranean',
    title: 'How Rome took the Mediterranean',
    pitch: 'From the fall of Tarentum in 272 to 146 BCE, the years when the map changes most.',
    minutes: 12,
    eventIds: [
      'tarentum-272bce', 'first-punic-264bce', 'sicilia-province-241bce', 'sardinia-seizure-238bce',
      'barcid-spain-237bce', 'hannibal-alps-218bce', 'trasimene-217bce',
      'cannae-216bce', 'capua-syracuse-215bce', 'scipio-spain-209bce',
      'zama-202bce', 'peace-201bce', 'cynoscephalae-197bce', 'magnesia-190bce',
      'pydna-168bce', 'eleusis-168bce', 'third-punic-149bce', 'carthage-corinth-146bce',
    ],
  },
  {
    id: 'republic-death',
    title: 'How the Republic died',
    pitch: 'From 200 to 27 BCE: how a system that had worked for centuries slowly stopped working.',
    minutes: 20,
    eventIds: [
      'latifundia-crisis-180bce', 'pergamon-133bce', 'gracchus-tiberius-133bce',
      'gracchus-gaius-123bce', 'cimbri-teutones-113bce', 'jugurthine-112bce',
      'marius-reform-107bce', 'social-war-91bce', 'sulla-march-88bce',
      'sulla-dictator-82bce', 'sulla-resigns-79bce', 'spartacus-73bce',
      'pompey-crassus-70bce', 'pompey-east-66bce', 'catiline-63bce',
      'pompey-disbands-62bce', 'triumvirate-60bce', 'gallic-wars-58bce',
      'carrhae-53bce', 'alesia-52bce', 'rubicon-49bce', 'pharsalus-48bce',
      'thapsus-cato-46bce', 'dictator-perpetuo-44bce', 'assassination-44bce',
      'second-triumvirate-43bce', 'philippi-42bce', 'actium-31bce', 'first-settlement-27bce',
    ],
  },
  {
    id: 'governed',
    title: 'How Rome was governed',
    pitch: 'Assemblies, magistrates, provinces and taxes: the machinery that ran the place.',
    minutes: 14,
    eventIds: [
      'numa-religion-715bce', 'servius-tullius-578bce', 'expulsion-509bce', 'consuls-509bce',
      'plebs-secession-494bce', 'twelve-tables-451bce', 'state-cult-400bce',
      'licinio-sextian-367bce', 'alliance-system-300bce', 'lex-hortensia-287bce',
      'sicilia-province-241bce', 'publicani-140bce', 'catiline-63bce',
      'first-settlement-27bce', 'second-settlement-23bce', 'praetor-edict-130ce',
      'citizenship-212ce', 'provinces-dioceses-295ce', 'bureaucracy-tax-300ce',
    ],
  },
  {
    id: 'life',
    title: 'Life in the empire',
    pitch: 'Slavery, the grain dole, baths, roads, law, religion and cities: how people lived.',
    minutes: 18,
    eventIds: [
      'client-patron-460bce', 'patria-potestas-440bce', 'farming-soldier-350bce',
      'roads-italy-220bce', 'denarius-211bce', 'latifundia-crisis-180bce',
      'slavery-captives-195bce', 'greek-absorption-160bce', 'insulae-urban-100bce',
      'household-slavery-80bce', 'games-politics-70bce', 'grain-dole-58bce',
      'cicero-thought-55bce', 'concrete-engineering-20bce', 'women-legal-18bce',
      'imperial-cult-12bce', 'annona-fleet-30ce', 'chariot-racing-50ce',
      'fire-64ce', 'freedmen-class-65ce', 'romanization-west-75ce', 'vesuvius-79ce',
      'baths-daily-life-80ce', 'provincial-elite-140ce', 'mystery-religions-150ce',
      'christian-growth-170ce',
    ],
  },
  {
    id: 'nearly-ends',
    title: 'The empire nearly ends, and then doesn’t',
    pitch: 'From 224 to 305 CE. Probably the least known stretch of the whole story, and one of the most dramatic.',
    minutes: 12,
    eventIds: [
      'sassanids-224ce', 'crisis-begins-235ce', 'cyprian-plague-249ce',
      'persecution-decius-250ce', 'walls-cities-250ce', 'abritus-251ce',
      'trade-strain-260ce', 'valerian-260ce', 'gallic-empire-260ce',
      'palmyra-267ce', 'army-transformation-270ce', 'aurelian-270ce',
      'diocletian-284ce', 'tetrarchy-293ce', 'abdication-305ce',
    ],
  },
  {
    id: 'why-west-fell',
    title: 'Why the west fell',
    pitch: 'From 376 to 476 and a little after, told as the argument historians are still having about it.',
    minutes: 16,
    eventIds: [
      'goths-admitted-376ce', 'adrianople-378ce', 'foederati-382ce',
      'theodosius-division-395ce', 'stilicho-395ce', 'rhine-crossing-406ce',
      'vandals-spain-409ce', 'britain-exit-410ce', 'alaric-sack-410ce',
      'visigoth-settlement-418ce', 'vandals-africa-429ce', 'aetius-433ce',
      'catalaunian-451ce', 'attila-dies-453ce', 'vandal-sack-455ce',
      'puppet-emperors-455ce', 'expedition-468ce', 'odoacer-476ce',
      'east-continues-1453', 'nepos-480ce', 'why-west-fell-565ce',
    ],
  },
  {
    id: 'greece-and-rome',
    title: 'Greece and Rome',
    pitch: 'From the first Greeks on Italy’s coast to a Roman capital in a Greek city: what Rome took from the Greeks, and what it did to them.',
    minutes: 19,
    eventIds: [
      'pithekoussai-770bce', 'homer-750bce', 'syracuse-733bce',
      'alphabet-700bce', 'cleisthenes-508bce', 'parthenon-447bce',
      'socrates-399bce', 'chaeronea-338bce', 'alexander-336bce',
      'alexandria-331bce', 'alexander-death-323bce',
      'library-alexandria-285bce', 'pyrrhus-280bce', 'livius-andronicus-240bce',
      'capua-syracuse-215bce', 'cynoscephalae-197bce', 'freedom-greeks-196bce',
      'pydna-168bce', 'polybius-167bce', 'greek-absorption-160bce',
      'philosophers-155bce', 'carthage-corinth-146bce', 'sulla-athens-86bce',
      'actium-31bce', 'horace-augustus-12bce', 'nero-greece-66ce',
      'panhellenion-131ce', 'constantinople-330ce',
    ],
  },
];
