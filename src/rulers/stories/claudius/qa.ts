import type { QA } from '../../types';

/** what a reader asks once the curtain is drawn: what came next, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was Claudius really the fool hiding behind a curtain?',
    a: "It suited a great many people to say so. He limped, stammered and drooled when he was angry, and his family kept him out of sight; he was given no real office until Caligula made him consul at forty-six. He spent the lost years reading and writing, and as emperor he proved hard-working and capable. Later he claimed in short speeches, Suetonius says, that he had played the fool on purpose to survive Caligula. Nobody believed him. Even the curtain may be the family's joke. Barbara Levick, his modern biographer, suspects he knew more of the plot than the story allows, since within hours he was in the guard's camp, and the guard was paid.",
    events: ['claudius-41ce', 'caligula-37ce'],
  },
  {
    q: 'What happened in Britain after he left?',
    a: "The war went on for decades. The British leader Caratacus fought on in the west until 51, when the queen of the Brigantes handed him over. Brought to Rome in chains, he spoke so well, Tacitus says, that Claudius pardoned him. At Camulodunum a colony of veterans was settled on British land, and a great temple to the deified Claudius went up, paid for by the Britons. In 60 or 61 Boudica's rebels burned the town, and the temple with its last defenders inside. Rome held the south of the island for more than three and a half centuries, and never the far north.",
    events: ['britain-43ce', 'boudica-60ce'],
  },
  {
    q: 'Did Agrippina really poison him?',
    a: "Tacitus and Dio say so, and Suetonius says all agree it was poison, if not on who gave it. Tacitus names the people involved. Locusta, a known poisoner, made the dose; Halotus, the eunuch who tasted the emperor's food, served it; and when it seemed to fail, the doctor Xenophon finished it with a feather. But these writers worked fifty years and more after the event, they disagree on the details, and Claudius was sixty-three and had been seriously ill that year, so some historians accept a natural death. Everyone agrees the timing suited Agrippina. Britannicus was a few months short of fourteen, and would soon have put on a man's toga.",
    events: ['claudius-41ce'],
  },
  {
    q: "Did gladiators really say 'We who are about to die salute you'?",
    a: "As far as we know, only once. Suetonius and Dio both tie the line to this one show on the Fucine lake in 52, and the fighters there were condemned criminals, some 19,000 of them by Tacitus's count. Nothing suggests it was a regular salute in the arena. They took the emperor's reply, 'Or not', as a pardon, and he had to limp along the shore, threatening and coaxing, before they would fight. The draining went badly too. At the second opening the water burst out so hard that it nearly swept away the banquet laid beside the outlet.",
  },
  {
    q: 'What became of Britannicus and Nero?',
    a: "Britannicus never reached fourteen. In February 55, at a family dinner, he drank, collapsed and died, and Tacitus says Nero had him poisoned, with Locusta again making the dose. Nero ruled for nearly fourteen years. He had his mother Agrippina killed in 59, rebuilt Rome after the fire of 64 and took a vast new palace for himself out of the ruins, and in 68, deserted by the guard and the armies, he killed himself. He was the last of Augustus's family to rule, and the title passed to Galba, an outsider.",
    events: ['fire-64ce', 'nero-death-68ce'],
  },
  {
    q: 'What is left of his harbour, his lake and his aqueducts?',
    a: "Far more than of his books. The two aqueducts he finished in 52, the Aqua Claudia and the Anio Novus, still stride on their arches across the countryside southeast of Rome, and their channels ride over the Porta Maggiore, whose inscription carries his name. His harbour at Ostia silted up long ago and now lies inland, by Fiumicino airport, part of it under the airport's grounds. The Fucine lake was only partly drained in his day. It was finally emptied in the 1870s, by a tunnel driven along the line of his, and the Roman tunnel can still be visited.",
    events: ['annona-fleet-30ce'],
  },
  {
    q: 'Did his freedmen and wives really rule for him?',
    a: "That is what the ancient writers believed, and Suetonius says he behaved less like their emperor than their servant. His secretaries, Narcissus over his letters and Pallas over his accounts, were former slaves, grew enormously rich, and held power senators thought no former slave should have. Modern historians see the start of a civil service in them, run from the emperor's own household because he trusted it more than the aristocracy. The policies look like his own, though. Over loud objections he brought Gallic nobles into the senate, arguing that Rome had always grown by taking in outsiders, and his speech for it survives on bronze at Lyon.",
    events: ['freedmen-class-65ce', 'claudius-41ce'],
  },
];
