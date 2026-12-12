import type { QA } from '../../types';

/** what a reader asks after the story: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Zenobia really walk in his triumph in chains of gold?',
    a: "Eutropius, writing about a century later, says Tetricus and Zenobia walked before his chariot. The chains of gold, with a jester carrying the one at her neck, and the jewels she could hardly carry come from the Historia Augusta, which invents freely. It also gives her a villa near Tibur, where she lived on as a Roman matron, and Eutropius says her descendants were still in Rome in his day. Zosimus tells it differently. In his account she died on the road to Rome, of illness or by refusing food.",
    events: ['palmyra-267ce', 'aurelian-270ce'],
  },
  {
    q: 'Why did Rome need a wall in 271?',
    a: "Because the Juthungi had just shown that raiders could cross the Alps and come within reach of the city. Rome had long outgrown its old republican wall, and for centuries the empire's frontiers had been its defense. Aurelian's wall ran for nineteen kilometers, with a square tower every hundred Roman feet, about thirty meters, and gates on the main roads. At first it was built to stop raiding bands rather than an army with siege engines. Probus finished it, and later emperors doubled its height. Much of it still stands, and the Porta San Sebastiano, where the Appian Way leaves the city, still shows its towers.",
    events: ['walls-cities-250ce', 'aurelian-270ce', 'milvian-312ce'],
  },
  {
    q: 'Did Aurelian give us Christmas?',
    a: "Probably not directly, though the idea is popular. He did build Sol Invictus a temple and give the god a college of priests and games every four years. The first record of a feast of the Unconquered on 25 December is an almanac made in Rome in 354, which also lists the birth of Christ that day, and the same almanac puts the Sun's games in October. Some scholars think the Church chose the date to take over the pagan feast. Others think Christians reached it by their own reckoning, counting nine months on from the date they gave the conception. The question is still argued.",
    events: ['aurelian-270ce'],
  },
  {
    q: 'Why did the workers of the mint rise against him?',
    a: "The coin had been debased for decades, and the workers at Rome's mint, led by its finance officer Felicissimus, seem to have been skimming the silver too. When Aurelian moved against them in 271 they rose, and the fighting in the city cost, Aurelius Victor says, nearly seven thousand of his soldiers. It is the only figure for the dead of his reign. Historians doubt that mint workers alone could do that, and some think senators were behind the revolt. He executed several senators. Then he reformed the coinage, and his new radiate carried the mark XXI, which most read as twenty parts to one of silver.",
    events: ['debasement-215ce', 'aurelian-270ce'],
  },
  {
    q: 'Why did he give up Dacia?',
    a: "Trajan's province north of the Danube, won in two wars, had become a salient the empire could no longer hold against Goths and Carpi. Sometime in the early 270s Aurelian brought the army and the officials back across the river, with the civilians who would come, and carved a new Dacia out of Moesia on the south bank, so the name lived on. It was the first major province Rome gave up on purpose, and it shortened the frontier. How many Latin speakers stayed behind is still argued, because the answer bears on where the Romanian language took shape.",
    events: ['aurelian-270ce', 'dacian-wars-101ce'],
  },
  {
    q: 'What happened to Palmyra?',
    a: "It surrendered in 272 and was spared, with a Roman garrison left behind. In 273 it rose again and killed the garrison. Aurelian came back at once, and this time his soldiers sacked it, Zosimus says. The city never recovered its caravan trade. Under Diocletian it became a fortress on the desert frontier, with a legionary camp in the old town. Its great colonnaded street still stands, among the finest ruins of the Roman east, though in 2015 fighters of the Islamic State blew up the temples of Bel and Baalshamin and the monumental arch.",
    events: ['palmyra-267ce'],
  },
  {
    q: 'Who ruled after him?',
    a: "A run of short reigns. Tacitus, an elderly general, ruled about six months and his half-brother Florian about three. The old story that the senate chose him after six months without an emperor is now doubted. Probus, another Danube soldier, held the throne for six years, finished the walls and fought on every frontier until his own troops killed him in 282. In 284 the army chose Diocletian, who took Aurelian's work much further, with four emperors instead of one, a new tax system and a court that kept the ruler at a distance. The empire Aurelian put back together lasted another two centuries in the west.",
    events: ['diocletian-284ce', 'dominus-court-290ce'],
  },
];
