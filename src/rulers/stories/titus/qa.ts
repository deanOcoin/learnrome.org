import type { QA } from '../../types';

/** what a reader asks after the story: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Titus order the Temple burned?',
    a: "We can't be sure. Josephus, who watched from the Roman camp, says Titus argued in his council for sparing the Temple, and that when a soldier threw a burning brand through a window, he ran in shouting for the fire to be put out and nobody heard him. But Josephus owed his freedom and his pension to Titus and his father, and wrote under them. Sulpicius Severus, a Christian writer of about 400 who seems to have used a lost part of Tacitus, says Titus wanted the Temple destroyed, to root out the Jewish and the Christian religions together. Many historians think that the likelier story.",
    events: ['jerusalem-70ce', 'jewish-revolt-66ce'],
  },
  {
    q: 'How many people died in the siege of Jerusalem?',
    a: "Josephus says 1,100,000 died in the siege, and that 97,000 were taken prisoner in the whole war. Tacitus says 600,000 people were shut inside. No historian today accepts numbers like these. Jerusalem probably held well under 200,000 people even with the pilgrims who, Josephus says, had come for Passover and were trapped there. But the destruction was real and total, from famine, the fighting, the killing of those who slipped out, and the sale of the survivors as slaves. Titus commanded it as his father's general, nine years before he became emperor. His own reign saw no war but Agricola's push into Scotland.",
    events: ['jerusalem-70ce', 'jewish-revolt-66ce'],
  },
  {
    q: 'Did everyone in Pompeii die instantly?',
    a: "No. The eruption gave most people the better part of a day. Ash and pumice fell on Pompeii for hours, collapsing roofs, and most of its ten to twelve thousand people seem to have got away. Those who stayed, or turned back, were killed when the column collapsed into surges of burning gas in the night and the next morning. The famous bodies are plaster, poured by excavators into the hollows the dead left in the hardened ash. About 1,150 victims have been found at Pompeii so far, and some 300 skeletons in the boat sheds on Herculaneum's shore, where people had sheltered by the sea.",
    events: ['vesuvius-79ce'],
  },
  {
    q: 'When exactly did Vesuvius erupt?',
    a: "The traditional date is 24 August 79, from the manuscripts of Pliny's letter, but the manuscripts disagree, and some give dates in the autumn. The finds lean later: pomegranates and other autumn fruit in the ruins, the new wine already sealed in its jars, braziers in use. In 2018 archaeologists found a note in charcoal on a wall in Pompeii dated the sixteenth day before the Kalends of November, 17 October, probably of 79, and many now prefer 24 October. Either way, Titus had been emperor only a few months.",
    events: ['vesuvius-79ce'],
  },
  {
    q: 'Who paid for the Colosseum?',
    a: "Jerusalem, in large part. Vespasian began the amphitheatre on the bed of the lake in Nero's Golden House, handing the ground back to the public, and Titus opened it in 80. Its dedication, pieced together by the scholar Géza Alföldy from the holes left by its bronze letters, said the emperor had it built from the spoils of war, and the war was the Jewish one. Many of its labourers were probably Jewish captives. It held about 50,000 people, a third of what the Circus Maximus held. The name Colosseum came centuries later, probably from Nero's colossal statue nearby.",
    events: ['jerusalem-70ce', 'chariot-racing-50ce'],
  },
  {
    q: 'Did his brother Domitian kill him?',
    a: "Probably not, though Romans whispered it. Suetonius says Titus died of a fever, and that Domitian, before his brother had breathed his last, ordered everyone to leave him as though he were already dead. Cassius Dio has Domitian ride straight to Rome to be hailed by the guard, and reports that some said he had his brother packed into a chest of snow while he still lived, as if to cool the fever. Domitian had long complained that their father meant him to share the power. A Jewish legend in the Talmud tells it another way, with a gnat that flew up Titus's nose and gnawed at his brain for seven years, in punishment for the Temple.",
    events: ['domitian-81ce'],
  },
  {
    q: "What became of the Temple's treasures?",
    a: "Josephus says Vespasian kept the Temple's gold vessels in his new Temple of Peace in Rome, and its law scroll and purple curtains in the palace. In 455 the Vandals carried the treasures off from Rome to Carthage. Procopius says Belisarius brought them back to Constantinople in 534, and that Justinian, warned that they brought misfortune to any city that held them, sent them to the churches of Jerusalem. There the trail goes cold. Stories that they lie in the Vatican's cellars have no evidence behind them.",
    events: ['vandal-sack-455ce', 'jerusalem-70ce'],
  },
];
