import type { QA } from '../../types';

/** what a reader asks once the procession has passed: did he live, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Numa really exist?',
    a: "We can't know. Nothing written survives from his time, Rome's first histories were written nearly five centuries after him, and the accounts we have, by Livy, Dionysius and Plutarch, come later still. Livy's kings come in a suspiciously neat order, a fighter, then a man of peace, then a fighter again, and Numa reads like the opposite of Romulus. What is real is everything filed under his name. The pontiffs, the flamens, the Vestals and the Salii all existed, some for a thousand years. Romans liked to credit what had grown slowly to one wise founder.",
    events: ['numa-religion-715bce', 'augury-priesthoods-650bce'],
  },
  {
    q: 'Was Numa a pupil of Pythagoras?',
    a: "Many Romans liked to think so, but the dates rule it out. Livy points out that Pythagoras taught at Croton, at the far end of Italy, more than a century after Numa, and Dionysius of Halicarnassus does the same sums. Plutarch weighs the story and won't quite give it up. It suited later Romans, who liked to think their old religion held a Greek philosopher's wisdom. It surfaced again over the books dug up in 181 BCE, which one Roman writer, Valerius Antias, called Pythagorean.",
    events: ['numa-religion-715bce'],
  },
  {
    q: 'What were the books dug up in 181 BCE?',
    a: "Almost certainly not Numa's. Livy says seven were in Latin on the law of the priests and seven in Greek on philosophy, and that they looked surprisingly new for books five centuries old. Most historians take them for a forgery, perhaps by someone with Pythagorean ideas to sell, planted where Numa was said to lie. Nobody now knows what they said. The praetor offered to swear they should be neither read nor kept, and the senate had them burned, five years after it had crushed the worship of Bacchus as a threat to the state.",
    events: ['numa-religion-715bce'],
  },
  {
    q: 'Were the doors of Janus ever shut again?',
    a: "Rarely. Livy counts just two closings after Numa, in 235 BCE after the first war with Carthage, and after Actium, when Augustus shut them in 29 BCE. Augustus boasts that they had been shut only twice before he was born and three times in his reign. The senate also voted him an Altar of Peace, whose friezes show the flamens Numa is said to have founded, in their pointed caps. Nero shut the doors too, and put the closed shrine on his coins.",
    events: ['first-punic-264bce', 'actium-31bce', 'numa-religion-715bce'],
  },
  {
    q: "Is our calendar really Numa's?",
    a: "Partly. The year he is credited with had twelve lunar months and 355 days, kept in line with the sun by an extra month that the pontiffs put in when they chose. By the late Republic they chose for political reasons, and the year had drifted months out of step. Julius Caesar replaced it in 46 BCE with a year of 365 days and a quarter, which Pope Gregory trimmed in 1582. The names came through all of it: January, February, and September to December, still numbered from March.",
    events: ['calendar-46bce', 'numa-religion-715bce'],
  },
  {
    q: 'What happened to the Vestals and the other priests?',
    a: "They lasted longer than almost anything else in Rome. The Vestals kept their fire for more than a thousand years, guarded wills and treaties, and stood so high that Octavian's seizure of Antony's will from them was a scandal. The end came with the Christian emperors. Gratian gave up the old title of pontifex maximus and in 382 took away the Vestals' funds, and in 392 Theodosius banned pagan worship. Their fire went out within a few years. The word pontiff lives on, and popes have long put Pontifex Maximus on their coins and buildings.",
    events: ['pagan-ban-392ce', 'will-seized-32bce', 'numa-religion-715bce'],
  },
  {
    q: 'Did Numa really bargain with Jupiter?',
    a: "So the story goes, in Ovid and Plutarch. Numa calls Jupiter down to learn how to turn aside his thunderbolts. The god asks for a head. Numa offers an onion's. A human one, says Jupiter. The hair, then, Numa agrees. A life, says Jupiter. A fish's, says Numa, and the god laughs and lets it stand. Behind the joke is a real rite. The charm against lightning, Plutarch says, was still made in his day with onions, hair and small fish. The legend has a darker sequel. Livy reports that Tullus Hostilius, the warlike king after Numa, tried a rite to Jupiter from Numa's notes, got it wrong, and was struck by lightning with his house.",
    events: ['augury-priesthoods-650bce', 'tullus-alba-673bce', 'numa-religion-715bce'],
  },
];
