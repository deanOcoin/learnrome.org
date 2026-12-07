import type { QA } from '../../types';

/** what a reader asks after the story: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Theodosius make Christianity the religion of the Roman state?',
    a: "Yes, and he often loses the credit to Constantine, who legalised and favoured Christianity in 313. It was Theodosius's edict of 380 that made one kind of Christianity, the faith of the council of Nicaea, the religion of the state. Its first targets were other Christians, the Arians who held most churches in the east, and in 381 his council at Constantinople restated the creed. The worship of the old gods stayed lawful for another decade, until his laws of 391 and 392 closed the temples and forbade every offering, down to incense for the household gods.",
    events: ['thessalonica-380ce', 'milan-313ce', 'nicaea-325ce', 'pagan-ban-392ce'],
  },
  {
    q: 'How could a bishop make an emperor do penance?',
    a: "Because Theodosius believed it mattered. He had been baptised, which most emperors before him put off until they were dying, so being kept from communion shut him out of the church and, as he understood it, out of salvation. Ambrose had used the same lever two years before. In 388 Christians burned a synagogue at Callinicum on the Euphrates, and the emperor ordered their bishop to pay for a new one. Ambrose refused to go on with the service until he cancelled the order, and he did. Medieval churchmen pointed back to Milan when they faced down kings.",
    events: ['bishops-elite-350ce'],
  },
  {
    q: 'Did seven thousand people really die at Thessalonica?',
    a: "We can't be sure. The figure comes from Theodoret, a bishop writing in the 440s, half a century later, and the least careful of our sources, who gives it only as hearsay. That there was a massacre is not in doubt, since Ambrose's own letter, written at the time, speaks of it. The scene at the church door is Theodoret's too. Ambrose's letter, written in his own hand for the emperor alone, asks for penance and describes no meeting at a door, and many historians think the confrontation never happened.",
    events: ['bishops-elite-350ce'],
  },
  {
    q: 'What became of the Goths he settled in 382?',
    a: "They fought for him, and paid for it. At the Frigidus in 394 they were sent in first and lost heavily, and one of their young commanders, Alaric, drew his own conclusions. Months after Theodosius died, Alaric led them in revolt, bargained with both imperial courts for land and titles, and in 410 took and sacked Rome itself. In 418 the western government settled them in Aquitaine, where they became the Visigoths, whose kingdom later moved into Spain and lasted until the Arab conquest of 711.",
    events: ['foederati-382ce', 'alaric-sack-410ce', 'visigoth-settlement-418ce'],
  },
  {
    q: 'Was the Frigidus the last stand of the old gods?',
    a: "Christian writers of the next generation told it that way, and many historians now, Alan Cameron among them, see a civil war over the throne with the religion added afterwards. Eugenius was himself a Christian, a former teacher raised up by the general Arbogast after Valentinian II's death, though leading pagan senators backed him and he was friendlier to them than Theodosius had been. Christian writers made the wind a sign from God. Claudian, a pagan poet at the western court, praised the same wind for fighting on Theodosius's side, and Augustine quoted him for it.",
    events: ['pagan-ban-392ce', 'theodosius-division-395ce'],
  },
  {
    q: 'Did the Roman Empire split in two when he died?',
    a: "Not as anyone saw it in 395. Sharing the work between emperors was old practice, done in 286, 337 and 364, and after his death there was still one empire, with laws issued in both emperors' names and one citizenship. What was new was that both heirs were boys, steered by rival ministers, Stilicho in the west and Rufinus in the east, each guarding his own half. No one ever ruled both again. The east, the richer half, lasted until 1453, while the last emperor in the west was deposed in 476.",
    events: ['theodosius-division-395ce', 'stilicho-395ce', 'odoacer-476ce', 'east-continues-1453'],
  },
  {
    q: 'What is left of Theodosius today?',
    a: "The obelisk, first of all. It still stands where the Hippodrome was, in Istanbul's Sultanahmet Square, on its carved base, with the ground risen round it. In Madrid a great silver dish, made for his tenth year as emperor in 388, shows him enthroned between two younger emperors. Pieces of the column he set up in his own forum are built into the walls of an Ottoman bath at Beyazit. And the creed said in most churches today is the one credited to his council at Constantinople in 381.",
    events: ['thessalonica-380ce', 'constantinople-330ce'],
  },
];
