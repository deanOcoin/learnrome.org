import type { QA } from '../../types';

/** what a reader asks after the story: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: "Did Vespasian really say 'money doesn't smell'?",
    a: "Not in those words. Suetonius tells the story: when Titus complained about a tax on urine, the urine collected from public toilets for the fullers and tanners who cleaned cloth and hides with it, Vespasian held a coin from the first payment under his son's nose and asked whether it smelled. Titus said no. 'And yet it comes from urine,' his father said. Cassius Dio has him say, 'See, my son, if it has any smell.' The Latin proverb pecunia non olet, money doesn't smell, grew out of the story later. So did a name for public urinals, still vespasiani in Italian and vespasiennes in French.",
  },
  {
    q: 'Did he really heal a blind man at Alexandria?',
    a: "Tacitus and Suetonius both report it, and Tacitus adds that people who were there still told the story when lying could gain them nothing. In his telling, Vespasian first laughed, then asked doctors, who said the sight was not wholly gone and the hand could be set right, so a success would be his and a failure the sufferers'. Historians read the scene as theatre for a new ruler with no ancestry, staged in Egypt, where kings had long been treated as gods. Egypt mattered for another reason. It fed Rome, and holding its grain gave him a hold on the capital before his armies reached it.",
    events: ['four-emperors-69ce', 'egypt-annexed-30bce'],
  },
  {
    q: 'How many people died in the siege of Jerusalem?',
    a: "Nobody knows. Josephus, who watched the siege from the Roman lines, says 1,100,000 died in it and 97,000 were taken prisoner in the whole war. Tacitus puts the people shut inside at 600,000. Historians think both too high, since estimates of the city's population run well under 200,000, even swollen by pilgrims who came for Passover and were trapped. But the killing was real and terrible. Famine, fighting between the rebel factions, crucifixions in view of the walls and the sack of the city killed a great share of those inside, and many of the survivors were sold as slaves.",
    events: ['jerusalem-70ce', 'jewish-revolt-66ce'],
  },
  {
    q: 'What happened to the Temple’s treasures?',
    a: "They were carried through Rome in the triumph of 71, and the Arch of Titus, put up after Titus died, still shows the great lampstand, the menorah, on its bearers' shoulders. Josephus says Vespasian laid up the gold vessels in his new Temple of Peace, finished in 75, and kept the Law and the purple hangings in the palace. The half-shekel Jews everywhere had paid to the Temple became a Roman tax, paid toward the rebuilding of Jupiter's temple on the Capitol. The coins saying Judaea taken went on being struck under both his sons.",
    events: ['jerusalem-70ce'],
  },
  {
    q: 'Was the Colosseum really paid for by the war?',
    a: "Probably. In 1995 the epigraphist Géza Alföldy read the holes left by the bronze letters of an inscription found in the amphitheatre, and recovered a dedication saying Vespasian had ordered the new amphitheatre built from the spoils of war. The spoils that fit are Jerusalem's. He built it on the bed of the lake in Nero's Golden House, giving the private palace's ground back to the public. He didn't live to see it opened. Titus opened it in 80 with a hundred days of games, and Domitian finished it. It held perhaps fifty thousand people, about a third of the crowd the Circus Maximus held for the races. The name Colosseum came centuries later, probably from Nero's colossal statue nearby.",
    events: ['jerusalem-70ce', 'fire-64ce', 'chariot-racing-50ce'],
  },
  {
    q: 'What came after Vespasian?',
    a: "His sons, as he had planned. Titus ruled for only two years, and in them Vesuvius buried Pompeii and Herculaneum, a fire burned in Rome for three days, and the Colosseum opened. He died of a fever in 81, at the same farmhouse as his father. His younger brother Domitian ruled for fifteen years, well by most measures outside the senate, which hated him. He was murdered in 96, and with him the Flavian dynasty ended after twenty-seven years. The senate installed the elderly Nerva, who adopted the general Trajan.",
    events: ['vesuvius-79ce', 'domitian-81ce', 'nerva-trajan-96ce'],
  },
  {
    q: 'Why did the year of the four emperors matter?',
    a: "It let out what Tacitus called the secret of empire, that an emperor could be made somewhere other than Rome. Galba was made in Spain, Vitellius on the Rhine and Vespasian in the east, each by his own army. Vespasian spent his reign trying to close that door. He had his powers set out in a law, and a bronze tablet with part of it survives in the Capitoline Museums. He also made it plain that his sons would follow him. But the lesson stayed learned, and armies made emperors again in 193 and through most of the third century.",
    events: ['four-emperors-69ce', 'nero-death-68ce'],
  },
];
