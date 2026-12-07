import type { QA } from '../../types';

/** what a reader asks once the lamp is out: who tells us, what was true, what came next */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was Tiberius really as bad as Tacitus and Suetonius make him?',
    a: "Both wrote long after he died, Tacitus about eighty years on and Suetonius not much later, and both drew on the memory of the senatorial class that his treason trials had frightened and thinned. Tacitus reads nearly every act of his as hypocrisy, even the competent ones. Velleius Paterculus, who served under him, praises him to the skies, and he was a flatterer. Modern historians such as Barbara Levick see a cautious, capable administrator caught in a role he never wanted. The provinces were well governed and the treasury full. Suetonius quotes him telling governors who urged heavier taxes that a good shepherd shears his flock, he doesn't skin it.",
    events: ['tiberius-14ce'],
  },
  {
    q: 'Did Tiberius have Germanicus poisoned?',
    a: "Nobody has ever shown it. Germanicus died at Antioch in October 19, convinced that Piso, the governor of Syria, had poisoned him, and rumour blamed Tiberius and his mother Livia. Piso was tried before the senate and killed himself before the verdict. The senate's own decree on him survives, cut in bronze, found in Spain in the 1980s. It condemns Piso above all for defying Germanicus and stirring up civil war in Syria, and Tacitus admits the charge of poisoning could not be proved. Most historians think Germanicus simply died of an illness.",
    events: ['tiberius-14ce'],
  },
  {
    q: 'Who was Sejanus, and what did he want?',
    a: "Lucius Aelius Sejanus was a knight from Volsinii in Etruria, made prefect of the Praetorian Guard at the start of the reign. By about 23 he had brought its cohorts into one fortified camp on the edge of the city, the first time the whole guard was quartered in Rome itself. In 25 he asked to marry Livilla, the widow of Tiberius's son Drusus, and was refused. Tacitus is sure he wanted the throne. Others think he hoped to be guardian of the young heirs and rule through them. After his fall his former wife Apicata accused him and Livilla of poisoning Drusus.",
    events: ['standing-army-25bce', 'tiberius-14ce'],
  },
  {
    q: 'How did Tiberius really die?',
    a: "We can't be sure. Tacitus says he seemed to have died at Misenum, then revived and asked for food, and the prefect Macro had him smothered under heaps of bedclothes. Suetonius offers several versions: slow poison given by Gaius, food refused him in a fever, a pillow pressed over his face. He also passes on Seneca's quieter account, in which the old man took off his ring, put it back on, called for his servants and, when none came, got up and fell dead beside his couch. He was seventy-seven, and many historians think illness and age are enough.",
    events: ['caligula-37ce'],
  },
  {
    q: 'Why did Rome give up on Germany?',
    a: "Because Tiberius weighed the cost. After Varus lost three legions in 9 CE, Germanicus spent three seasons beyond the Rhine with eight legions. He recovered two of the eagles and beat Arminius in open battle, but storms in the North Sea wrecked much of his fleet in 16, and no taxable province came out of it. Tiberius recalled him, saying the German tribes could be left to their own quarrels. Within a few years Arminius was murdered by his own kinsmen. The lower Rhine stayed the frontier for four centuries.",
    events: ['teutoburg-9ce', 'germania-campaigns-12bce'],
  },
  {
    q: 'Can you still see where he lived on Capri?',
    a: "Yes. The ruins of the Villa Jovis still crown Monte Tiberio, the island's eastern height, above a cliff that drops some three hundred metres to the sea. You can still see its great vaulted cisterns, which collected rainwater for a house with no spring, and see what is thought to be the base of the lighthouse that Suetonius says an earthquake threw down a few days before Tiberius died. Tacitus says he had twelve villas on the island. The lurid stories told about it come from Suetonius, writing long afterwards from gossip.",
  },
  {
    q: 'Who came after Tiberius?',
    a: "Gaius, the son of Germanicus, whom the soldiers had nicknamed Caligula, little boot. Tiberius's will named him and Tiberius Gemellus, the old man's own grandson, as joint heirs, but the senate set the will aside and gave all the powers to Gaius, who was twenty-four and adored as his father's son. Within a year Gemellus had been made to die. The treasury Tiberius had filled was spent, and four years later Gaius was killed by officers of the guard that Sejanus had gathered into its camp.",
    events: ['caligula-37ce', 'claudius-41ce'],
  },
];
