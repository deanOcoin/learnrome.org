import type { QA } from '../../types';

/** what a reader asks after the story: what came next, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  // Trajan's questions already ask why he gave the east back; this one follows the land afterwards
  {
    q: 'Did Rome ever win back the lands he gave up?',
    a: "Parts of them, more than once, but never the whole. Lucius Verus's generals sacked Ctesiphon in 165, and Septimius Severus sacked it again in 198 and made northern Mesopotamia a province, which Rome held, lost and took back for a century and a half. Carus took Ctesiphon in 283 and died beyond the Tigris. Julian beat the Persians under its walls in 363 but could not take it, and died on the retreat; his successor Jovian brought the army home by handing Persia Nisibis and the lands beyond the Tigris. The plain down to the Gulf that Trajan had reached was never Roman again.",
    events: ['hadrian-117ce', 'parthian-war-161ce', 'severus-193ce', 'jovian-cession-363ce'],
  },
  {
    q: "Did Hadrian's Wall keep the Scots out of England?",
    a: "No. There was no Scotland or England for centuries yet, and the Wall lies wholly inside modern England. It had a gate every mile, and its garrison lived in forts rather than on the parapet, so it worked less as a defence against invasion than as a way to control who crossed, to watch, disarm and tax them, while Roman patrols ranged far to the north. Twenty years later Antoninus Pius pushed the frontier north to a turf wall between the Forth and the Clyde, then gave it up.",
    events: ['hadrians-wall-122ce', 'antonine-wall-142ce'],
  },
  {
    q: 'Was Hadrian really the first emperor with a beard?',
    a: "The first to wear a full one, yes. Every emperor from Augustus to Trajan is shown shaved, as a Roman gentleman was, though Nero let some whiskers grow. Hadrian's beard looked Greek, the beard of a philosopher, and suited a man who had been archon of Athens and was teased as the little Greek. His biographer says it covered blemishes on his face. Either way it set the fashion: nearly every emperor for the next two centuries wore one, until Constantine shaved again.",
    events: ['panhellenion-131ce', 'hadrian-117ce'],
  },
  {
    q: 'What happened in Judaea after the war?',
    a: "Rome set out to erase it. The province was renamed Syria Palaestina, and Jews were barred from Jerusalem, now the Roman colony of Aelia Capitolina, on pain of death. The countryside of Judaea was emptied, and the centre of Jewish life moved north to Galilee and out into the diaspora. There the rabbis rebuilt Judaism around study, law and the synagogue, a faith that no longer needed the Temple or the land, and the Christians, whom bar Kosiba's men had treated as traitors, went their own way.",
    events: ['bar-kokhba-132ce', 'jerusalem-70ce'],
  },
  {
    q: 'Who came after Hadrian?',
    a: "Antoninus, a rich and steady senator of fifty-one. His first choice of heir, Lucius Aelius, died at the start of 138, and Hadrian then adopted Antoninus on condition that he adopt two boys in turn: the teenage Marcus, later Marcus Aurelius, and Aelius's young son, Lucius Verus. So the succession was planned two reigns deep. The senate, which had hated Hadrian since four ex-consuls were put to death in 118, wanted to refuse him the honours of a god. Antoninus made them grant it, and that, the story goes, is how he earned his name, Pius.",
    events: ['antoninus-138ce', 'marcus-death-180ce'],
  },
  {
    q: "What is left of Hadrian's buildings?",
    a: "A great deal. The Pantheon still stands whole, a church since 609, with Agrippa's name still on the front and its dome still the largest ever built of unreinforced concrete. Long stretches of the Wall run over the crags of Northumberland. The villa at Tibur is a park of ruins, its long pool, the Canopus, ringed again with statues. In Athens his arch stands beside fifteen columns of the temple of Olympian Zeus that he finished. In Rome his tomb is Castel Sant'Angelo, and his temple of Venus and Rome is a broken platform by the Colosseum.",
    events: ['concrete-engineering-20bce', 'panhellenion-131ce', 'hadrians-wall-122ce'],
  },
  {
    q: 'Did Hadrian really have Apollodorus killed?',
    a: "We only have Dio's word for it, and Dio, writing a century later, was no friend to Hadrian's memory. His story ties the killing to the old insult about pumpkins and to the temple's too-tall goddesses, which is neat enough to make historians wary. Some think Apollodorus may still have been at work under Hadrian, and the jibe about the goddesses may be no more than a joke the city told about a building it found clumsy. What is not in doubt is that Hadrian could be dangerous: the four ex-consuls of 118, and at the end his ninety-year-old brother-in-law, were put to death.",
    events: ['hadrian-117ce', 'dacian-wars-101ce'],
  },
];
