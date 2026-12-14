// 264-133 BCE, Punic Wars to the Gracchi

import type { RomeEvent } from '../../types';

export const MIDDLE_REPUBLIC_EVENTS: RomeEvent[] = [
  {
    id: 'first-punic-264bce',
    year: -264,
    yearEnd: -241,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The First Punic War',
    headline:
      'A squabble over Messana pulls Rome into twenty-three years of naval war against Carthage, the kind of war Rome has never fought and simply refuses to lose.',
    tags: ['military'],
    body: `In 264 BCE a Roman army left the Italian peninsula for the first time, and the reason was frankly a bit grubby. A band of Campanian mercenaries called the Mamertines had seized the Sicilian city of Messana, and when they got into trouble they asked both Carthage and Rome to protect them. The Senate hesitated, and you can see why: these were men who had broken their oaths to take the city, and helping them was hard to make respectable. Polybius says it was the assembly that voted for war, with an eye on the plunder. What followed was a twenty-three-year struggle against Carthage, the great naval power of the western Mediterranean, fought mostly at sea, where Rome started with almost nothing.

What Rome did next still astonishes me. Copying a Carthaginian quinquereme that had run aground, the Romans built more than a hundred warships within months, and trained the rowers on benches set up on dry land. Carthaginian crews were the better sailors, so Roman ships carried the corvus, a spiked boarding bridge that turned a sea battle into an infantry fight. With it they won at Mylae in 260 and at Ecnomus in 256, which, counting the men engaged, was one of the largest naval battles ever fought. In 255 a storm off Camarina drowned tens of thousands of men in a single day, quite possibly the worst disaster at sea in history. Rome rebuilt the fleet, and another storm took that one too.

Meanwhile the land war ground on in Sicily for two decades. Rome tried once to end it quickly, when Regulus invaded Africa in 256, and that attempt collapsed when his army was destroyed outside Carthage. By 243 the treasury was empty, so the last fleet was paid for with loans from private citizens, to be repaid only if Rome won. That fleet ended the war off the Aegates Islands in 241. Hamilcar Barca was still unbeaten in his mountain stronghold in Sicily when the peace was signed over his head.`,
    whyItMatters: `What this war really showed was how much punishment the Roman system could take. Carthage fought the way a sensible state fights: it paid mercenaries, protected its trade, and was ready to negotiate once the costs outran the gains. Rome lost something like five hundred warships, losses that would have ended any other ancient state, and simply taxed, borrowed and built again, because the alliance system it had built in Italy could turn manpower and money into fleets whenever they were needed. For the next century rival after rival made Carthage's mistake, and assumed that beating Rome's armies meant beating Rome.`,
    control: { sicilia: 'contested' },
    connects: ['tarentum-272bce', 'pyrrhus-280bce', 'alliance-system-300bce'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories, Book 1',
        note: 'He wrote about a century later to explain Rome to the Greeks, and he admired it. Some scholars accept his figures for the storm losses; others think they run high.',
      },
      {
        author: 'Adrian Goldsworthy',
        work: 'The Fall of Carthage',
        note: 'He shows that the old line "Rome had no navy" goes too far. Rome had long used ships from its Greek allies, and what was new in this war was the scale.',
      },
    ],
  },
  {
    id: 'sicilia-province-241bce',
    year: -241,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Sicilia, the First Province',
    headline:
      'Rome keeps Sicily, and instead of making it an ally it invents a new kind of territory, one that pays.',
    tags: ['military', 'constitutional'],
    body: `On 10 March 241 BCE, off the Aegates Islands west of Sicily, the proconsul Gaius Lutatius Catulus caught a Carthaginian relief fleet and destroyed it. The ships were short of crew and riding low with supplies for Hamilcar's army. Carthage, out of money, authorized Hamilcar to negotiate. The terms were that Carthage would leave Sicily entirely and pay 3,200 talents. So Rome now held a large, rich, populous island that wasn't Italian, and it faced a question its constitution had never had to ask. What do you do with territory you rule but don't absorb?

In Italy, Rome's answer had been alliance, with the obligations paid in soldiers. In Sicily it asked the communities for taxes instead of troops. Sicily became a provincia, a word that first meant a task given to a magistrate, like "the Sicilian command," and now it hardened into a place with borders and a governor. By 227 Rome had created two new praetors to run Sicily and Sardinia year by year. Each held military and judicial power, with no colleague on the spot who could veto him and no assembly of the governed to answer to. The main obligation was a tithe, one-tenth of the grain harvest. It was assessed and collected through fiscal machinery that Rome took over largely intact from Hiero of Syracuse, whose kingdom in eastern Sicily carried on as a loyal ally. In effect, Rome confiscated a Hellenistic king's system and put a magistrate on top of it. The Sicilians weren't consulted, and they weren't offered citizenship or any road toward it.

That difference is the thing to hold on to. Allies gave men and fought Rome's wars, in a partnership they hadn't much choice about, while subjects like the Sicilians gave grain and money to a state that treated them as a source of revenue.`,
    whyItMatters: `Every territory Rome acquired over the next four centuries was poured into the mold made for Sicily in 241, with a governor who held military power, a tax quota, and no formal voice for the governed. That model could be stretched almost without limit, which is how Rome could swallow the Mediterranean at all. It also meant the empire began life as a machine for extracting wealth, run by magistrates who held office for a year, so the abuses that ate away at the late Republic were built in from the first day. Sicilian grain also began feeding the city of Rome itself, and a capital fed from overseas is a new kind of political fact.`,
    control: { sicilia: 'provincial' },
    markers: [{ type: 'battle', label: 'Aegates Islands', at: [12.06, 37.97] }],
    connects: ['first-punic-264bce', 'alliance-system-300bce'],
    sources: [
      { author: 'Polybius', work: 'Histories, Book 1' },
      {
        author: 'Cicero',
        work: 'In Verrem',
        note: 'The clearest description we have of the Sicilian tithe system, but it comes from a prosecution speech written 170 years later, and it reads the mature system back into the early one.',
      },
    ],
  },
  {
    id: 'livius-andronicus-240bce',
    year: -240,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Latin Literature Begins',
    headline:
      'A year after the first war with Carthage ends, a Greek from Tarentum stages the first play in Latin at the Roman Games, and puts the *Odyssey* into Latin verse.',
    tags: ['culture'],
    body: `At the Roman Games of 240 BCE, the year after the First Punic War ended, the Romans watched something new, a play in Latin with a plot. Cicero took care to fix the date, in the consulship of Gaius Claudius and Marcus Tuditanus, against a later poet who had put it decades too late. The author was Lucius Livius Andronicus, a Greek from Tarentum who seems to have come to Rome as a slave in the family whose name he took, and to have taught its sons. He turned Greek tragedies and comedies into Latin for the Roman stage, and acted in them himself. Livy says that when his voice gave out from too many encores, he had a boy sing the songs while he acted them, and that Roman actors kept the custom.

His other great work lasted longer. He put the *Odyssey* into Latin, in the old native verse called the Saturnian, and a few dozen lines of it survive. The first shows how he worked: *Virum mihi, Camena, insece versutum*, "Tell me, Camena, of the man of many turns." Homer had called on the Muse. Livius called instead on a Camena, one of the water goddesses whose spring lay just outside Rome's Porta Capena, so that a Greek poem began on Roman ground.

In 207, in the worst years of the war with Hannibal, the priests asked him for a hymn to be sung through the city by twenty-seven girls, and afterward the writers and actors of Rome were given the temple of Minerva on the Aventine as a place to meet. Others followed him quickly. Naevius, a Campanian who had fought in the first war with Carthage, wrote its epic. Ennius, from the heel of Italy, said he had three hearts because he spoke Greek, Oscan and Latin, and wrote Rome's history in Homer's meter, claiming that Homer's soul had passed into him. Plautus filled the stage with Greek comedies set in Greek towns, full of Roman jokes.`,
    whyItMatters: `Latin literature began as translation, and it never stopped measuring itself against Greek. The Romans never pretended otherwise: their first books were a Greek's Homer and his versions of the Athenian stage. Denis Feeney has argued that this is close to unique, because no other ancient people set out to make a literature of its own by translating someone else's. It set the terms for everything after. Naevius and Ennius told Roman history in forms they borrowed from the Greeks, Cicero wrote philosophy so that Rome would have in Latin what Greece had, Virgil wrote an epic that answers Homer book by book, and Horace boasted that he was the first to bring Greek lyric into Italian measures. The aim was always to take the Greek form and make it say something Roman, as Livius did with his Camena.`,
    control: {},
    spatialFocus: ['latium', 'magna-graecia'],
    markers: [
      { type: 'political', label: 'Rome', at: [12.48, 41.89] },
      { type: 'political', label: 'Tarentum', at: [17.24, 40.47] },
    ],
    sources: [
      {
        author: 'Cicero',
        work: 'Brutus 72–73',
        note: 'Fixes the date of the first play against the poet Accius, who had put it more than forty years later.',
      },
      {
        author: 'Livy',
        work: 'Ab Urbe Condita 7.2 and 27.37',
        note: "The boy who sang for him, and the hymn of 207. Livy's early history of the Roman stage is a reconstruction, and scholars doubt parts of it.",
      },
      {
        author: 'Aulus Gellius',
        work: 'Attic Nights 17.17 and 17.21',
        note: 'Ennius on his three hearts, and a table of dates that puts the first play in 240.',
      },
      {
        author: 'Denis Feeney',
        work: 'Beyond Greek: The Beginnings of Latin Literature',
        note: 'Asks why the Romans did what no other ancient people did, and built a literature by translating another.',
      },
    ],
    connects: ['homer-750bce', 'tarentum-272bce', 'first-punic-264bce'],
  },
  {
    id: 'sardinia-seizure-238bce',
    year: -238,
    era: 'middle-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Rome Seizes Sardinia',
    headline:
      'While Carthage fights its own unpaid mercenaries for survival, Rome takes Sardinia at swordpoint, in a land grab that even Rome’s admirers call unjust.',
    tags: ['military'],
    body: `After the peace of 241, Carthage's unpaid mercenary army mutinied, and the revolt turned into a war of extermination in Africa, the "Truceless War," fought with crucifixions and with men trampled by elephants. In the middle of it the mercenary garrison on Sardinia rebelled too, and invited Rome in. At first Rome said no. Then in 238, with Carthage finally winning in Africa and getting ready to reoccupy the island, Rome changed its mind. It declared the reoccupation an act of war and demanded Sardinia, plus a further 1,200 talents. Carthage was in no condition to fight anyone, and it gave in.

Polybius, who was no enemy of Rome, says the seizure went against all justice. Corsica was joined to Sardinia as a single command, and Roman armies then spent decades subduing the mountains of the interior, a small, ugly war our sources barely bother to describe.

The diplomatic damage never healed. Within a year Hamilcar Barca had sailed for Spain to build Carthage a new empire out of Rome's reach.`,
    whyItMatters: `Polybius counts this seizure among the true causes of the Second Punic War (Saguntum doesn't make his list), and his logic holds. In 238 Carthage learned that keeping its treaties with Rome got it nothing, which made the Barcid project in Spain sensible and revenge respectable. It also punctures the idea of a Roman master plan. This was opportunism, done because it could be, and the empire grew through many moments like it.`,
    control: { 'sardinia-corsica': 'provincial' },
    connects: ['first-punic-264bce', 'sicilia-province-241bce'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories, Books 1 and 3',
        note: 'He calls the seizure unjustifiable outright, so here a pro-Roman writer is undercutting Rome’s own case.',
      },
    ],
  },
  {
    id: 'barcid-spain-237bce',
    year: -237,
    yearEnd: -219,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Barcids Build a Spanish Empire',
    headline:
      'Hamilcar Barca marches an army into Spain and builds Carthage a private empire of silver, and his son grows up inside it, sworn against Rome.',
    tags: ['military', 'economic'],
    body: `In 237 BCE Hamilcar Barca, the general nobody had beaten in Sicily, crossed to Spain and set about rebuilding what the peace of 241 had taken away. Over eighteen years he, his son-in-law Hasdrubal and his son Hannibal conquered and organized southern and eastern Iberia, and it paid them in tribute, in recruits and above all in silver. The mines in the country behind New Carthage were later said to employ forty thousand workers and to bring the treasury a fortune every day. That was enough to refill the coffers of a state that had just paid two war indemnities. Rome was busy with Gauls in the Po valley and pirates in Illyria. It sent the occasional embassy to ask what was going on, and was politely reassured; one envoy was told that the conquests were how Carthage meant to pay Rome its money.

Hasdrubal founded New Carthage, a capital built from scratch with the best harbor on the coast and the mines at its back, and around 226 he agreed with Rome that Carthaginian armies would stay south of the Ebro. Hannibal took command in 221, at about twenty-six, of an army that had known his family for a generation. Then there's the famous oath, the nine-year-old boy swearing at his father's altar never to be a friend to Rome. We have it from Hannibal himself, telling the story decades later at the court of Antiochus. It may be true, and it was certainly useful to him.

In 219 Hannibal besieged and took Saguntum, a Roman "friend" well south of the Ebro. The siege lasted eight months, and in all that time Rome sent protests and no army. Afterward Rome demanded that he be handed over. In the Carthaginian senate the Roman envoy gathered up the folds of his toga and said he carried peace and war in them, and they could choose. Carthage chose Hannibal.`,
    whyItMatters: `Without Spain there would hardly have been a second Punic war worth the name. The indemnities of 241 and 238 were meant to keep Carthage harmless, and Spanish silver undid them, paying for an army Rome neither taxed nor watched. Spain also settled the war's geography before it began. Carthage's real capacity to make war now sat in Iberia, which is why the decisive campaign was fought there and not in Italy, and why it was losing Spain, more than any battle Hannibal lost, that broke Carthage.`,
    control: {
      'hispania-baetica': 'rival-carthage',
      'hispania-tarraconensis': 'rival-carthage',
    },
    connects: ['first-punic-264bce', 'sardinia-seizure-238bce'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories, Books 2–3',
        note: 'He drew on both a pro-Roman and a pro-Carthaginian tradition. His idea that the war grew out of "Barcid wrath" is still argued over.',
      },
      { author: 'Dexter Hoyos', work: "Hannibal's Dynasty" },
    ],
  },
  {
    id: 'roads-italy-220bce',
    year: -220,
    dateNote: 'c.',
    era: 'middle-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Road Network',
    headline:
      'Rome’s roads run dead straight through marsh and mountain, because they are built to move legions and orders rather than goods.',
    tags: ['infrastructure'],
    body: `Around 220 BCE the censor Gaius Flaminius drove the Via Flaminia north across the Apennines to Ariminum on the Adriatic, straight into land recently confiscated from the Gauls. He followed the model of the Via Appia, built a century earlier, with surveyed alignments that paid no attention to terrain, engineered foundations, surfaces you could use in any weather, and milestones counting the distance from Rome. By the end of this era, main roads tied together every region of Italy and every Latin colony planted to hold it.

You can read their purpose in the way they were built. On a Roman road a legion could cover twenty-five kilometers a day in any season, official couriers went much faster, and the colonies sat along the roads like knots in a net. What the roads mostly didn't carry was trade. Hauling bulk goods overland was ruinously expensive in the ancient world, and grain went by sea or river for a small fraction of the cost. So trade went by ship, and the roads carried soldiers, magistrates and news.

That's why, on a map, the network looks like a diagram of control more than a picture of markets. Rome sits at the center with spokes running out to the frontiers, and each ally is wired to the hub and barely at all to its neighbors.`,
    whyItMatters: `The roads are the alliance system set in stone. They let Roman armies gather faster than any coalition of neighbors could, so a rebellion in one region found itself facing legions from three others. And since every ally was connected to Rome and not to the others, the allies never combined against the center. Roads like these are strategy that pays out over two centuries, and when Hannibal tried to pull Italy apart, the net was one of the reasons it held.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium', 'campania', 'cisalpina'],
    misconception: {
      claim: 'Roman roads were built to carry trade and knit the economy together.',
      correction:
        'It’s a natural assumption, but they were military and administrative tools, built for legions, couriers and magistrates. Bulk trade went by water, because hauling by land was so expensive that a cart of grain roughly doubled in cost long before it had crossed Italy. Merchants used the roads, of course, though they weren’t the reason roads got built.',
    },
    connects: ['via-appia-312bce', 'samnite-wars-343bce', 'alliance-system-300bce'],
    sources: [
      { author: 'Livy', work: 'Ab Urbe Condita', note: 'Brief notices of censors building roads, scattered through the books and very terse.' },
      { author: 'Ray Laurence', work: 'The Roads of Roman Italy' },
    ],
  },
  {
    id: 'greek-doctors-219bce',
    year: -219,
    era: 'middle-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Greek Doctors Come to Rome',
    headline:
      'Rome gives its first Greek doctor citizenship and a surgery at public expense, and soon nicknames him the butcher.',
    tags: ['daily-life', 'culture'],
    body: `For centuries Romans treated their sick at home, with herbs, charms and prayers, and with a god borrowed from Greece. In 291 BCE, after a plague, they fetched the healing god Asclepius from his sanctuary at Epidaurus, and the story goes that his sacred snake slipped off the ship and swam to the island in the Tiber, where his temple stood ever after. The first Greek doctor came seventy years later. Pliny the Elder, quoting an early Roman annalist, says that in 219 a man from the Peloponnese called Archagathus arrived, was given citizenship and a shop at the Acilian crossroads bought for him by the state, and was welcomed as a healer of wounds. His enthusiasm for cutting and burning soon earned him a new name, the butcher, and Pliny says it put Romans off doctors altogether.

Cato the Elder thought Greek doctors were a conspiracy. He told his son that they had sworn to kill all barbarians with their medicine, and that they counted Romans as barbarians, and he treated his own household from a notebook of home remedies in which cabbage did a great deal of the work. It made no difference. Rich houses kept Greek doctors among their slaves and freedmen, Asclepiades of Bithynia made his name in Rome around 90 BCE with gentle cures of wine, diet and massage, and Julius Caesar gave Roman citizenship to every doctor practicing in the city, to make them want to stay. Pliny, grumbling in the 70s CE, admits that even Romans who knew no Greek would not trust a doctor who spoke to them in Latin.`,
    whyItMatters: `Medicine is the clearest case of Rome taking a Greek art and leaving it Greek. Romans made Latin versions of Greek rhetoric, philosophy and poetry, but medicine stayed a Greek-speaking profession, staffed largely by Greeks, many of them slaves or freed slaves, for the whole life of the empire. The greatest of them, Galen of Pergamon, came to Rome in 162 CE and served Marcus Aurelius, and his Greek books on the body were the foundation of medicine in Europe and the Islamic world for well over a thousand years. On this one, Cato lost completely.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    markers: [
      { type: 'political', label: 'Rome', at: [12.48, 41.89] },
      { type: 'political', label: 'Epidaurus', at: [23.07, 37.6] },
    ],
    sources: [
      {
        author: 'Pliny the Elder',
        work: 'Natural History 29.12–17',
        note: 'Our only account of Archagathus, taken from the lost annals of Cassius Hemina, inside a long and very hostile digression on Greek doctors.',
      },
      {
        author: 'Livy',
        work: 'Periochae 11',
        note: 'A late summary of the lost book that told how Asclepius came to Rome as a snake.',
      },
      { author: 'Cato the Elder', work: 'On Agriculture 156–157', note: 'Cabbage as a cure for nearly everything.' },
      { author: 'Suetonius', work: 'Julius 42', note: 'Caesar gives citizenship to doctors and teachers.' },
      {
        author: 'Vivian Nutton',
        work: 'Ancient Medicine',
        note: 'The standard modern history, good on how Greek doctors made a living in Rome.',
      },
    ],
    connects: ['state-cult-400bce', 'tarentum-272bce'],
  },
  {
    id: 'hannibal-alps-218bce',
    year: -218,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Hannibal Crosses the Alps',
    headline:
      'Hannibal takes the war to Italy by land, loses half his army in the mountains, and destroys a Roman army before the year is out.',
    tags: ['military'],
    body: `In the spring of 218 BCE Hannibal marched out of New Carthage with, by Polybius's figures, some 90,000 foot and 12,000 horse. He crossed the Ebro and the Pyrenees, ferried his elephants over the Rhone on rafts, slipped past a Roman army sent to stop him, and climbed into the Alps just as autumn was closing the passes. Ambushes, rockfalls, snow and desertion took their toll, and he came down into Cisalpine Gaul with about 20,000 infantry and 6,000 cavalry. Polybius says he read those figures on a bronze inscription that Hannibal himself later set up in Italy. People have argued about which pass he used for two thousand years, and it's still unsettled.

There was a careful logic to the gamble. Rome's strength was Italian manpower, delivered through its alliance system, and a war fought inside Italy might shake the allies loose. The Gauls of the Po valley, whom Rome had crushed only a few years before, were a recruiting ground waiting at the foot of the mountains. They rose, and his army filled up again. The march also wrecked Rome's plan for the war, which had been to fight in Spain and Africa at the same time. The consul Publius Scipio reached the Rhone too late to catch Hannibal, so he sent his army on to Spain under his brother and hurried back to defend Italy with whatever troops he could find.

In December, at the Trebia, Hannibal showed what the rebuilt army could do. He goaded the consul Sempronius Longus into attacking across a freezing river, with his men unfed, onto ground Hannibal had prepared. Hannibal's brother Mago had been hiding in a drainage ditch with two thousand men, and he came out and took the Roman line from behind. Perhaps two-thirds of an army of 40,000 was lost, and northern Italy went with it.`,
    whyItMatters: `The crossing of the Alps is remembered for its spectacle, and behind the spectacle was an argument about where Rome could be hurt. Hannibal's answer was the loyalty of its Italian allies, more than anything in Spain or at sea. Everything he did for the next fifteen years followed from that one judgment, and the war turned into a test of whether Rome's alliance system could survive disaster on the battlefield. Trebia also set the tactical pattern that Trasimene and Cannae would repeat on a growing scale, with Roman aggressiveness turned against the Romans themselves.`,
    control: {},
    markers: [{ type: 'battle', label: 'Trebia', at: [9.6, 45.05] }],
    connects: ['barcid-spain-237bce', 'sardinia-seizure-238bce', 'first-punic-264bce'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories, Book 3',
        note: 'He says he interviewed survivors and retraced the route himself, and his figures rest partly on the inscription Hannibal set up to commemorate the campaign.',
      },
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 21',
        note: 'Vivid and patriotic, but his Alpine geography is muddled and heightened for effect.',
      },
    ],
  },
  {
    id: 'trasimene-217bce',
    year: -217,
    dateNote: 'June 21',
    era: 'middle-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Lake Trasimene and the Fabian Strategy',
    headline:
      'Hannibal hides an entire army in the morning fog above Lake Trasimene, kills a consul by midday, and Rome answers with a strategy of not fighting.',
    tags: ['military'],
    body: `In June 217 BCE the consul Gaius Flaminius was chasing Hannibal through Etruria, and he marched his column along the north shore of Lake Trasimene in thick morning fog. Hannibal had posted his whole army on the hills above the road. When the trap closed, some 15,000 Romans were killed or drowned in about three hours, and Flaminius was among them. A few days later 4,000 cavalry sent ahead by the other consul were caught and destroyed as well. It's still one of the largest ambushes of an entire army in military history.

Rome made Quintus Fabius Maximus dictator, and Fabius did what seemed unthinkable to Romans by refusing to give battle. He shadowed the enemy from high ground, cut off foragers, burned whatever Hannibal could use, and never gave him the fight he wanted. The Romans called him Cunctator, the Delayer, and at first they meant it as an insult. It became a title of honor only after the alternative had been tried.

That alternative was already taking shape. In a political culture where a consul had one year to win glory, patience looked like cowardice, and by 216 Rome was going back to the battlefield with the largest army it had ever raised.`,
    whyItMatters: `Fabius had found the right answer to Hannibal. If you can't outfight a general, you starve him of battles. The Republic's own incentives made that answer impossible to keep up, though, because magistrates who served for a year couldn't run a strategy of self-denial over several years, and the voters wanted a hammer. That's why Trasimene helps explain Cannae. The disaster of 216 had less to do with Roman tactics than with a political system overruling the one strategy that was working.`,
    control: { etruria: 'contested' },
    markers: [{ type: 'battle', label: 'Lake Trasimene', at: [12.1, 43.13] }],
    connects: ['hannibal-alps-218bce', 'gallic-sack-390bce'],
    sources: [
      { author: 'Polybius', work: 'Histories, Book 3' },
      { author: 'Livy', work: 'Ab Urbe Condita, Book 22' },
    ],
  },
  {
    id: 'cannae-216bce',
    year: -216,
    dateNote: 'August 2',
    era: 'middle-republic',
    weight: 3,
    reliability: 'well-attested',
    title: 'Cannae',
    headline:
      'On a single August afternoon Hannibal surrounds and annihilates the largest army Rome has ever fielded, and afterward Rome won’t even receive his envoy.',
    tags: ['military'],
    body: `On 2 August 216 BCE, near the village of Cannae in Apulia, Rome staked everything on sheer numbers. Both consular armies were combined, roughly 80,000 men under the consuls Varro and Paullus, about twice the size of any earlier Roman force, and their orders were to crush Hannibal's 50,000 by weight alone. By evening the Roman army no longer existed. Polybius puts the dead at 70,000 and Livy at over 48,000, and either figure makes it one of the deadliest single days of battle in history, in the same range as the industrial slaughters of the twentieth century. Paullus was killed, along with about eighty men of senatorial rank and twenty-nine military tribunes. Varro got away with what was left.

Staff colleges have studied how it worked ever since. Hannibal put his Gauls and Spaniards in a bowed center that gave ground under the Roman push, a controlled, deliberate collapse that drew the legions forward into a pocket. His veteran African infantry, many of them wearing armor stripped from the dead of Trebia and Trasimene, stood firm on the wings and then wheeled inward. His cavalry had already swept the Roman horse off the field, and now it came back to seal the rear. Eighty thousand men were packed into a killing ground so tight that most of them couldn't raise their arms. This is the double envelopment, the battle of annihilation that every later general has dreamed of repeating.

What Rome did next is the part that decided the war. The Senate refused to ransom the eight thousand prisoners, since men who had surrendered were of no further use to the state. Public mourning was cut short by decree. Two new legions were raised by buying eight thousand slaves and enrolling them. And in the Forum Boarium two Gauls and two Greeks were buried alive, a human sacrifice that Livy, who reports it, calls utterly un-Roman. The state was terrified, and it still didn't negotiate. When Hannibal sent an envoy to discuss terms, Rome wouldn't let him into the city.

Then came the defections Hannibal had built his whole war to produce. Capua, the second city of Italy, went over to him, and so did much of Samnium, Lucania, Bruttium and the Greek south, while Philip V of Macedon signed a treaty with the winner. On the globe you can watch southern Italy turn against Rome. But the inner structure held. Not one Latin colony defected, the roads and fortresses stayed Roman, and the Campanian and Latin core kept sending soldiers. Livy gives the Carthaginian cavalry commander Maharbal a famous reproach, that Hannibal knew how to win a victory and not how to use one. That line is almost certainly literature, and I think the truth was harder on Hannibal than that. He used the victory exactly as he meant to, and the thing it was supposed to break simply didn't break.`,
    whyItMatters: `Cannae is where the alliance system was put to the test, and passed. Hannibal's theory of victory was orthodox and perfectly reasonable. Destroy the field armies and the leading power's coalition falls apart; that is how every Hellenistic war had ended. Rome's coalition bent at the edges and held at the core instead. Within months the state raised new legions from a pool of manpower the Barcids couldn't match, and it refused to negotiate as a matter of policy. After Cannae the war could end only one way, and the whole Mediterranean slowly came to see it. A power that could lose its armies and still not be beaten was never going to be beaten by battles. Cannae also lodged in the Roman imagination as the measure of catastrophe, the disaster that was survived, and out of that memory came a lasting rule that Rome does not negotiate while an enemy stands on Italian soil.`,
    misconception: {
      claim: 'Hannibal threw away the war by failing to march on Rome right after Cannae.',
      correction:
        'It’s the obvious question to ask, but he had no siege train, and Rome was a walled city that could still man its ramparts after Cannae. A failed assault would have thrown the victory away. His real strategy, pulling Rome’s allies away from it, was the sensible one and it half worked. It failed because the Latin core of the alliance held, not because he missed his moment. The "march on Rome" reproach comes from a speech Livy invented for dramatic effect.',
    },
    control: {
      campania: 'contested',
      apulia: 'contested',
      'lucania-bruttium': 'contested',
      'magna-graecia': 'contested',
    },
    markers: [{ type: 'battle', label: 'Cannae', at: [16.13, 41.3] }],
    connects: ['hannibal-alps-218bce', 'trasimene-217bce', 'alliance-system-300bce'],
    sources: [
      { author: 'Polybius', work: 'Histories, Book 3' },
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 22',
        note: 'He puts the blame on Varro, the "popular" consul, and you can see the senatorial spin at the seams. The Maharbal scene is his showpiece.',
      },
      { author: 'Adrian Goldsworthy', work: 'Cannae: Hannibal’s Greatest Victory' },
    ],
  },
  {
    id: 'capua-syracuse-215bce',
    year: -215,
    yearEnd: -211,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Fall of Capua and Syracuse',
    headline:
      'Rome’s two greatest defectors are besieged, starved and broken, as a lesson to anyone else thinking of changing sides.',
    tags: ['military'],
    body: `After Cannae the defections began to have names. Capua, the second city of Italy, negotiated its way over to Hannibal on generous terms, including a promise that no Capuan would ever be forced to serve Carthage. Syracuse, Rome's oldest and richest Sicilian ally, changed sides after the old king Hiero died in 215 and his teenage successor was murdered amid pro-Carthaginian plotting. Tarentum and much of the Greek south followed, and Philip V of Macedon allied himself with the winner. How Rome answered shaped the rest of the war. It kept refusing pitched battle with Hannibal himself, and besieged the defectors methodically, one at a time, starting with the two greatest.

Syracuse fell first. Marcellus laid siege to it from 213, and the defense became a legend because Archimedes ran it. He had torsion artillery graded by range, and a great claw that lifted assault ships by the prow. (The burning mirrors are a later embellishment.) In 212 the Romans climbed a weakly held stretch of wall during a festival, and in the sack Archimedes was killed by a soldier, against Marcellus's orders. The haul of Syracusan art carried back to Rome is where the Roman appetite for Greek plunder began.

Capua was strangled inside a double ring of siege works. In 211 Hannibal tried to break the siege by marching on Rome itself, the moment that gave Latin its bogeyman phrase, "Hannibal at the gates." The armies at Capua didn't move, and neither did Rome. Capua starved and surrendered, and then it was wiped out as a political community. Its senators were executed, its people sold or scattered and its land confiscated, and the city was kept alive only as a farm town run by a Roman prefect.`,
    whyItMatters: `Hannibal's strategy died in these sieges more than in any battle. His whole theory depended on defection being safe, on his being able to protect the allies he pulled away. Capua and Syracuse showed the opposite as publicly as anything could. Rome would spend years and whole armies to destroy a city that defected, and Hannibal, unbeatable in the field, couldn't save either one. After 211 the line of would-be defectors melted away, and Hannibal spent a decade in Italy undefeated and strategically beside the point.`,
    control: { sicilia: 'contested' },
    markers: [{ type: 'siege', label: 'Syracuse', at: [15.29, 37.06] }],
    connects: ['cannae-216bce', 'alliance-system-300bce', 'sicilia-province-241bce', 'syracuse-733bce'],
    sources: [
      { author: 'Livy', work: 'Ab Urbe Condita, Books 25–26' },
      {
        author: 'Plutarch',
        work: 'Life of Marcellus',
        note: 'The Archimedes stories grow with every ancient retelling, and his death scene comes in three different versions.',
      },
    ],
  },
  {
    id: 'denarius-211bce',
    year: -211,
    dateNote: 'c.',
    era: 'middle-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Denarius',
    headline:
      'Broke in the middle of the Hannibalic war, Rome scraps its currency and mints the denarius, the coin the Mediterranean will use for four centuries.',
    tags: ['economic'],
    body: `By 212 BCE the war had wrecked Rome's money. The bronze as, the traditional unit, had been devalued step by step until it weighed a fraction of its old standard, and the silver coins struck on Greek models had failed along with the treasury behind them. Around 211, flush with the plunder of Syracuse, Rome remade its whole coinage around a new silver coin, the denarius. The name means "tenner," since it was worth ten bronze asses, and it was struck alongside fractions like the sestertius. It was meant as an emergency measure, and it lasted more than four hundred years.

The system it anchored was war finance made permanent. Citizens paid tributum, a direct levy for war. The state borrowed from its own contractors and citizens, and it dipped into temple treasuries. And soldiers' pay, the largest expense any ancient state had, now flowed through a single silver unit that people trusted. Wherever the legions went the denarius followed, and markets from Spain to Greece learned to price in it.

Underneath all this was a practical problem. A state that pays its armies in silver needs silver in bulk, and it needs it forever, so the Spanish mines that Rome had won as spoils turned into a fiscal necessity.`,
    whyItMatters: `The denarius shows how a Roman war emergency could harden into a Roman institution. A stopgap outlived its crisis by four centuries and became what held Mediterranean trade together. It also tied the army, the treasury and the mines into one system. From now on the state stayed solvent on the revenue of conquest, which made peace expensive and let expansion pay for itself. So when a later age debased this coin, it was tampering with the empire's central nervous system.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    connects: ['first-punic-264bce', 'cannae-216bce', 'capua-syracuse-215bce'],
    sources: [
      {
        author: 'Michael Crawford',
        work: 'Roman Republican Coinage',
        note: 'He dated the denarius to c. 212–211 from the evidence of coin hoards, overturning the date of 269 given by ancient writers.',
      },
      { author: 'Livy', work: 'Ab Urbe Condita', note: 'Scattered notices on how the war was paid for, including loans and the tributum.' },
    ],
  },
  {
    id: 'scipio-spain-209bce',
    year: -209,
    yearEnd: -206,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Scipio Takes Spain',
    headline:
      'A twenty-six-year-old who has held none of the usual offices storms New Carthage in a day and strips the Barcid empire from Carthage.',
    tags: ['military'],
    body: `In 211 BCE the Roman position in Spain fell apart. The brothers Publius and Gnaeus Scipio, who had fought there since the war began, were defeated and killed within weeks of each other. In 210 the assembly gave the command, with proconsular power, to Publius's son, Publius Cornelius Scipio, who was about twenty-six and had never been praetor or consul. Nothing like it had happened under the constitution before, and it paid off at once. In 209 he crossed half of Spain in forced marches and took New Carthage, the Barcid capital and treasury, in a single day. He sent a wading party through a coastal lagoon that went shallow at low water, something he had quietly learned from local fishermen and publicly credited to the favor of Neptune.

What followed showed the same mix of calculation and theater. He sent the Spanish hostages held in the city home to their tribes, turning Carthage's leverage into Roman patronage, and the tribes began to change sides. He beat Hasdrubal Barca at Baecula in 208, though Hasdrubal slipped away over the Pyrenees to bring Hannibal a second army; he was caught and killed in northern Italy in 207, and his head was thrown into his brother's camp. At Ilipa in 206 Scipio was outnumbered, and on the morning of the battle he reversed his own deployment and enveloped both Carthaginian wings, in a maneuver whose ancestry no one could miss. By the end of 206 Carthaginian Spain, with its mines and recruiting grounds, was gone.

His soldiers had hailed him imperator, and Spanish tribes, as he liked to tell people, had tried to hail him king.`,
    whyItMatters: `Spain is where Carthage really lost the war. Hannibal was still undefeated in Italy and mattered less every year, because the silver and the men that kept Carthage at war came from Iberia. After 206 they stopped coming, and Rome could at last plan an invasion of Africa. Scipio's career matters as much as his campaign. Under pressure that threatened its very survival, Rome gave a special command to a charismatic young man outside every constitutional rule, and it was rewarded for doing so. The Republic remembered that precedent, and the late Republic was built out of commands like this one.`,
    control: {
      'hispania-baetica': 'contested',
      'hispania-tarraconensis': 'contested',
    },
    connects: ['barcid-spain-237bce', 'cannae-216bce'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories, Book 10',
        note: 'He drew on Scipio’s close friend Laelius. He admires Scipio, and openly explains the Neptune story away as pious stagecraft.',
      },
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 26',
        note: 'He keeps the miraculous version of the lagoon crossing, a legend Scipio himself encouraged.',
      },
    ],
  },
  {
    id: 'zama-202bce',
    year: -202,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Zama',
    headline:
      'On African ground, with Numidian cavalry finally riding for Rome, Scipio beats Hannibal with Hannibal’s own playbook.',
    tags: ['military'],
    body: `In 204 BCE Scipio invaded Africa. Within two years he had burned the camps of Carthage's field armies in a night attack, won the battle of the Great Plains, captured the Numidian king Syphax, and put Syphax's rival Masinissa on the Numidian throne. That meant the finest light cavalry in the world, the arm that had closed the ring at Cannae, now rode for Rome. Carthage called Hannibal home from Italy after fifteen years. In 202, somewhere on the plains southwest of Carthage, the war's two great commanders finally met. (Tradition calls the battle Zama, though no one can fix the site the name belongs to.)

Polybius reports a private meeting the day before, in which Hannibal offered terms and Scipio refused them. The scene is too polished to trust entirely, though it's so much in character that I wouldn't throw it out. The battle itself was Scipio's answer to everything Hannibal had ever done. The eighty war elephants charged into lanes Scipio had hidden in his checkerboard of maniples, and either passed harmlessly through or turned back into their own lines. In the center the infantry wore each other down, and Hannibal's Italian veterans nearly held, until the Roman and Numidian cavalry drove off their opposite numbers and came back to take the Carthaginian line from behind. It was the ending of Cannae all over again, with its author on the losing side.

Hannibal escaped, and told Carthage to make peace on whatever terms it could get. On the globe you can see the contested south of Italy fold back into the Roman order and Sicily secured for good, while Numidia enters history as Rome's first great client kingdom.`,
    whyItMatters: `Zama shows how Rome had spent a decade acquiring Hannibal's own tools: veteran infantry that could maneuver, a general allowed to keep his command year after year, and above all the Numidian cavalry, whose change of sides decided the battle before it began. Making Masinissa a client king mattered as much as the battle. Rome learned it could own a kingdom's foreign policy without administering an acre of it, which was empire on the cheap and a model for later. And the same Masinissa, licensed to harass Carthage, would eventually manufacture the third and final war.`,
    control: {
      etruria: 'core',
      campania: 'core',
      apulia: 'core',
      'lucania-bruttium': 'core',
      'magna-graecia': 'core',
      sicilia: 'provincial',
      numidia: 'client',
    },
    markers: [{ type: 'battle', label: 'Zama', at: [9.45, 36.3] }],
    connects: ['scipio-spain-209bce', 'cannae-216bce', 'capua-syracuse-215bce'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories, Book 15',
        note: 'His information came from the Scipionic circle by way of Laelius, and the meeting before the battle may be dramatized.',
      },
      { author: 'Livy', work: 'Ab Urbe Condita, Book 30' },
    ],
  },
  {
    id: 'peace-201bce',
    year: -201,
    era: 'middle-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Peace That Strips Carthage',
    headline:
      'The peace of 201 leaves Carthage rich, disarmed and legally forbidden to defend itself, a treaty with the next war already folded inside it.',
    tags: ['military', 'economic'],
    body: `The terms of 201 BCE ended Carthage as a power and left it alive as a city. It kept its African territory, but it gave up its war elephants and all but ten of its warships; Livy says the rest, perhaps five hundred hulls, were towed out and burned in full view of the city. It owed Rome 10,000 talents over fifty years, half a century of submission on a schedule. And it accepted a clause with a long fuse. Carthage could make no war at all outside Africa, and none inside Africa without Rome's permission, while Rome's new client Masinissa sat on its border with claims left deliberately vague.

Rome kept Spain. The Barcid conquests became two Roman commands, formalized as the provinces of Nearer and Further Spain, and the mines that had funded Hannibal now funded Rome.

Hannibal himself survived. He led Carthage's civic revival as a reforming magistrate, was hounded into exile by Rome, and ended his life two decades later at a foreign court, still advising kings on how to fight Romans.`,
    whyItMatters: `The permission clause turned Carthage's right to defend itself into something Rome owned, and it gave Masinissa a license. Every raid he made forced Carthage to choose between losing territory and breaking the treaty. The Third Punic War is already sketched in this document, waiting only for fifty years and a pretext. Spain mattered just as much, because in keeping it Rome took on an open-ended military commitment, and Spanish wars would grind down Roman manpower and Roman scruples for the next seventy years.`,
    control: {
      'hispania-baetica': 'provincial',
      'hispania-tarraconensis': 'provincial',
    },
    connects: ['zama-202bce', 'scipio-spain-209bce'],
    sources: [
      { author: 'Polybius', work: 'Histories, Book 15' },
      { author: 'Livy', work: 'Ab Urbe Condita, Book 30' },
    ],
  },
  {
    id: 'slavery-captives-195bce',
    year: -195,
    dateNote: 'c.',
    era: 'middle-republic',
    weight: 1,
    reliability: 'reconstructed',
    title: 'War Captives Remake Roman Slavery',
    headline:
      'The wars begin delivering human beings by the tens of thousands, and Roman slavery changes from household fact into industrial system.',
    tags: ['slavery', 'economic'],
    body: `Rome had always had slaves, but in these years the numbers reached a scale it had never known. The Hannibalic war and the eastern wars after it turned enslavement into a branch of military logistics. When Tarentum fell in 209, 30,000 people were sold; the population of Capua's territory was scattered; and a generation later came the figure that still numbs, 150,000 Epirotes enslaved in a single organized operation in 167. These are ancient claims, right in order of magnitude at best, but the direction is certain. Prices fell, supply became regular, and an Italian estate could be stocked with human beings the way it was stocked with tools. Traders followed the legions like a second baggage train, and piracy and slave-dealing merged into one Mediterranean business.

Nobody argued against the institution itself. The enslaved Greeks who wrote philosophy in Roman houses didn't, and neither did the Stoics. When ancient writers argued about slavery, they argued about how slaves should be treated, and whether slavery should exist at all hardly ever came up, since every Mediterranean society practiced it and every war restocked it. What was unusual at Rome was the way out. Manumission, the formal freeing of a slave, was common for urban and skilled slaves, the freed slave became a citizen, and his sons were fully Roman. Greek observers found that openness bizarre.

Most captives went to the land and the mines rather than the city, and that concentration would remake Italy.`,
    whyItMatters: `This is the supply line for the latifundia economy. Without mass enslavement there would have been no plantation farming in Italy, no anxiety about the citizen-farmer being pushed off his land, and no Sicilian countryside packed with enough field slaves to raise rebel armies within a generation. Conquest fed slavery and slavery rewarded conquest, in a loop with nothing inside it to slow it down, because no Roman had an argument for stopping it. The social crisis that ends this era was being put together here, one auction at a time.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['sicilia', 'campania'],
    misconception: {
      claim: 'Roman slavery was racial, like Atlantic slavery, a matter of skin color and lifelong caste.',
      correction:
        'It’s an understandable assumption, but Roman slavery wasn’t about race. Gauls, Greeks, Thracians, Syrians, Africans and fellow Italians were all enslaved, and enslavement was a catastrophe of fortune, usually defeat in war. The line could also be crossed in a way Atlantic slavery never allowed, because a freed Roman slave became a citizen, and his children were indistinguishable at law from other Romans.',
    },
    connects: ['capua-syracuse-215bce', 'zama-202bce', 'sicilia-province-241bce'],
    sources: [
      { author: 'Livy', work: 'Ab Urbe Condita', note: 'He keeps the notices of sales and enslavements, though we have no way to check the numbers.' },
      {
        author: 'Keith Hopkins',
        work: 'Conquerors and Slaves',
        note: 'He models the scale, perhaps two million slaves in Italy by the late Republic, and he’s candid that these estimates rest on thin data.',
      },
    ],
  },
  {
    id: 'cynoscephalae-197bce',
    year: -200,
    yearEnd: -197,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Cynoscephalae: Legion Beats Phalanx',
    headline:
      'In fog on a Thessalian ridge, the legion’s small units wheel onto the phalanx’s back, and Macedon’s military supremacy dies in a morning.',
    tags: ['military'],
    body: `In 200 BCE, months after Zama, Rome declared war on Philip V of Macedon. The assembly, exhausted by the war with Hannibal, actually voted it down the first time and had to be made to vote again, a rare glimpse of ordinary citizens balking at empire. Rome's charges were Philip's opportunistic pact with Hannibal in 215, and appeals from Pergamon, Rhodes and Athens against Macedonian aggression. In 197 the armies of Philip and Titus Quinctius Flamininus ran into each other by accident, in fog, on a ridge in Thessaly called Cynoscephalae ("Dog's Heads"). Both were still in marching order, and neither had chosen to fight that morning.

The fight became the classic demonstration of two military systems. Philip's right wing, in formation and charging downhill, drove the Roman left before it, because head-on and on its chosen ground the pike phalanx was still close to invincible. His left was caught scrambling uphill and out of formation, and the Roman maniples shredded it. Then a tribune whose name we don't know took twenty maniples from the winning Roman right and wheeled them onto the rear of Philip's advancing phalanx. A sixteen-foot pike can't turn around. Eight thousand Macedonians died. The legion's advantage lay in articulation, an army of small units that could think, against a single formation that could only push.

At the Isthmian Games of 196 Flamininus proclaimed the freedom of the Greeks, to a roar the sources insist brought birds down out of the sky, and by 194 the legions really had sailed home. It was freedom Roman-style, real enough but revocable, granted from above by a patron who would be back.`,
    whyItMatters: `The tactical lesson, that flexibility beats mass, mattered less than the strategic one. Two years after the most exhausting war in its history, Rome could send decisive force across the Adriatic, something no Hellenistic monarchy could have done and survived. The settlement also set Rome's method in the east for the next half-century, which was to win, dictate, proclaim liberty and leave, and to run its dominance on obligation and gratitude instead of garrisons. Greeks heard the proclamation as liberation. It worked like the bond between a Roman patron and his clients, scaled up to whole nations, and the patron's word was now law across the eastern Mediterranean.`,
    control: {},
    markers: [{ type: 'battle', label: 'Cynoscephalae', at: [22.57, 39.42] }],
    connects: ['zama-202bce', 'pyrrhus-280bce', 'chaeronea-338bce'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories, Book 18',
        note: 'Here you’ll find his famous set-piece comparison of legion and phalanx. He was a Greek explaining a Greek defeat, and he draws his moral accordingly.',
      },
      { author: 'Plutarch', work: 'Life of Flamininus' },
    ],
  },
  {
    id: 'freedom-greeks-196bce',
    year: -196,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Freedom of the Greeks',
    headline:
      'At the Isthmian Games a herald declares the Greeks free, the crowd makes him read it twice, and Greek cities begin to honor Rome and its general as gods.',
    tags: ['military', 'religious'],
    body: `In 196 BCE, a year after Cynoscephalae, crowds from all over Greece gathered at the Isthmus of Corinth for the Isthmian Games, waiting to hear what Rome would do with the cities it had taken from Philip V. Philip had called three of his fortresses, Demetrias, Chalcis and Corinth, the fetters of Greece, and most people expected Rome simply to keep them. A trumpet called for silence, and a herald read out that the Roman Senate and the general Titus Quinctius Flamininus left the Corinthians, Phocians, Locrians, Euboeans, Magnesians, Thessalians and the rest free, without a garrison and without tribute, under their own laws. Polybius says the crowd could not believe it and made the herald read it again, and that the shout which followed was louder than anyone who wasn't there could imagine. Plutarch adds that ravens flying over the stadium fell out of the sky. Flamininus, who was about thirty and spoke good Greek, was nearly crushed by people trying to take his hand.

The cities had reason to wonder. Rome kept its garrisons in the three fortresses for two more years, until Flamininus took the last of them home in 194. The Greeks answered in the language they had for a benefactor this powerful, the one they had used for their kings. Chalcis gave Flamininus a priest, sacrifices and a hymn, still sung in Plutarch's day three centuries later, to Zeus, to Rome, to Titus and to the good faith of the Romans. Smyrna built a temple to the goddess Roma in 195, by its own later boast the first anywhere. And gold coins were struck in Greece with Flamininus's own face on them, the first living Roman to appear on a coin.`,
    whyItMatters: `This was Rome's way with the Greek east for the next fifty years, and the freedom was real for as long as it was used the way Rome wished. The Greeks found the limits quickly. The Aetolians, who had fought beside Rome and felt cheated of their reward, invited Antiochus III into Greece within four years, and the legions came back. The honors lasted longer than the freedom. Greek cities had worshipped kings since Alexander, and now they turned the same rites on Rome, on its generals and in time on its emperors, so that the imperial cult grew out of a Greek habit, offered to Rome long before any Roman asked for it. Nero chose the same games, two and a half centuries later, to set Greece free all over again.`,
    control: {},
    spatialFocus: ['achaea', 'macedonia'],
    markers: [{ type: 'political', label: 'Isthmia', at: [22.99, 37.92] }],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories 18.44–46',
        note: 'Nearly contemporary, and he knew men who were there. The scene at the games is the center of his account of the peace.',
      },
      { author: 'Livy', work: 'Ab Urbe Condita 33.30–33 and 34.48–52' },
      {
        author: 'Plutarch',
        work: 'Life of Flamininus 10–12, 16',
        note: 'Adds the falling ravens, which he tries to explain, and the hymn still sung to Titus at Chalcis in his own time.',
      },
      {
        author: 'Tacitus',
        work: 'Annals 4.56',
        note: "Smyrna's claim, put to the Senate in 26 CE, to have built the first temple to Rome, in 195 BCE.",
      },
    ],
    connects: ['cynoscephalae-197bce', 'chaeronea-338bce'],
  },
  {
    id: 'magnesia-190bce',
    year: -192,
    yearEnd: -188,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Magnesia and the Treaty of Apamea',
    headline:
      'Rome crosses into Asia for the first time, breaks the greatest king in the Greek world, and then walks away without keeping an acre.',
    tags: ['military'],
    body: `Antiochus III called himself "the Great" with some justice, since he had marched to India and rebuilt the Seleucid empire from end to end. In 192 BCE he crossed into Greece with a vanguard of ten thousand men, at the invitation of the disgruntled Aetolians, and with Hannibal, now exiled from Carthage, as an advisor at his court. Rome drove him out of Greece at Thermopylae in 191, and in 190 a Roman army crossed the Hellespont into Asia for the first time in history. Lucius Scipio was its commander in name, and his brother Africanus, serving as his legate, really steered it. Near Magnesia, in the winter of 190/189, Antiochus's enormous mixed army, with its cataphracts, scythed chariots and contingents from half of Asia, came apart against the legions and the Pergamene cavalry. The king's own cavalry charge succeeded, and he came back from it to find his center gone.

The Treaty of Apamea in 188 set the price of fighting Rome. It was 15,000 talents, the largest war indemnity of recorded antiquity; on top of that his fleet was capped, his war elephants handed over, and every Seleucid claim west of the Taurus mountains given up. Meanwhile the consul Manlius Vulso marched through central Anatolia attacking the Galatians, the Celtic tribes settled there, in a campaign of plunder the Senate had never authorized.

Then Rome did something strange, and kept nothing for itself. The legions sailed home, the freed territory went to Rome's allies Pergamon and Rhodes, and Anatolia became a patchwork of kingdoms (Bithynia, Pontus, Cappadocia and the tribes of Galatia), every one of them now ruling on Roman sufferance. The treaty had one more clause, which said that Hannibal, still advising the king, was to be handed over. He fled east again, and a few years later, cornered at last in Bithynia, he ended his life with poison.`,
    whyItMatters: `Apamea is empire without administration, and Rome chose it on purpose. Giving orders to kings was cheaper than governing provinces, and for fifty years Rome ran the east through clients, arbitration and the memory of Magnesia. Roman power by now worked something like gravity, bending every kingdom's policy toward what the Senate was known to want. That's also why the colors on the globe lag behind the reality. After 188 Rome rules nothing in Asia and decides everything, and when an Anatolian king later leaves his kingdom to Rome in his will, he'll only be making the arrangement honest.`,
    control: {
      'bithynia-pontus': 'rival-hellenistic',
      cappadocia: 'rival-hellenistic',
      cilicia: 'rival-hellenistic',
      galatia: 'rival-celtic',
    },
    markers: [{ type: 'battle', label: 'Magnesia', at: [27.43, 38.62] }],
    connects: ['cynoscephalae-197bce', 'zama-202bce', 'peace-201bce', 'freedom-greeks-196bce'],
    sources: [
      { author: 'Polybius', work: 'Histories, Book 21' },
      {
        author: 'Erich Gruen',
        work: 'The Hellenistic World and the Coming of Rome',
        note: 'He argues that Rome stumbled eastward by answering Greek appeals as they came, with no grand design, which undercuts any picture of a master plan.',
      },
    ],
  },
  {
    id: 'pydna-168bce',
    year: -171,
    yearEnd: -168,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Pydna: Macedon Abolished',
    headline:
      'The phalanx breaks up on rough ground at Pydna, Rome abolishes the monarchy of Alexander’s homeland, and on the way home its army enslaves Epirus.',
    tags: ['military'],
    body: `Perseus, the son of Philip V, had rebuilt Macedon's army and its standing among the Greeks, and for Rome that was enough. It declared war in 171 BCE on pretexts thin even by Roman standards. After three years of bungling, the consul Aemilius Paullus took command, and on 22 June 168 the armies met at Pydna. (A lunar eclipse the night before fixes the date.) Paullus admitted afterward that the first advance of the phalanx was the most frightening thing he had ever seen, and the wall of pikes drove the legions back toward the hills. Then the line crossed broken ground, gaps opened between its blocks, and the legionaries poured into the seams, where at arm's length a sword and a big shield beat a twenty-one-foot pike. The battle lasted about an hour. Over 20,000 Macedonians were killed and 11,000 captured, and Perseus later walked in a Roman triumph and died in captivity.

The settlement abolished the oldest monarchy in the Greek world. Macedon was carved into four republics, free in name, that paid Rome half the old royal tax and were forbidden to trade or intermarry across their new internal borders, so that their independence was dismemberment by design. The Illyrian kingdom, Perseus's ally, was broken up the same season.

The Senate's ugliest order came on the march home in 167, when Paullus's army sacked seventy towns of Epirus in a single coordinated day and enslaved 150,000 people, as punishment, as revenue and as a warning, all in one operation. A thousand prominent Achaeans were deported to Italy without trial. One of them, a cavalry officer named Polybius, spent his detention in the household of Paullus's son, and he is the man who wrote the greatest surviving history of Rome's rise.`,
    whyItMatters: `After Pydna nobody could pretend the Hellenistic world still held independent great powers. From 168 on, kingship itself survived only where Rome found it convenient. The settlement also shows Roman control changing shape. No longer content to win and leave, and not yet willing to govern, Rome began redesigning societies from the outside, and the enslavement of Epirus shows the police phase of its dominance arriving. The deportations matter for another reason. Our best source for this whole century is a hostage the war produced, writing for his captors and around them, which makes him the clearest case in this app of history written from inside the victor’s house.`,
    control: {
      macedonia: 'client',
      epirus: 'client',
      'illyricum-north': 'client',
    },
    markers: [{ type: 'battle', label: 'Pydna', at: [22.61, 40.37] }],
    connects: ['cynoscephalae-197bce', 'magnesia-190bce', 'alexander-death-323bce'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories, Books 29–30',
        note: 'He saw the aftermath firsthand, as one of its victims living among the men responsible for it, and that position shapes every judgment he makes.',
      },
      { author: 'Livy', work: 'Ab Urbe Condita, Books 44–45' },
      { author: 'Plutarch', work: 'Life of Aemilius Paullus' },
    ],
  },
  {
    id: 'eleusis-168bce',
    year: -168,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Day of Eleusis',
    headline:
      'A Roman envoy draws a circle in the sand around a king and tells him to answer before he steps out of it.',
    tags: ['military'],
    body: `In the summer of 168 BCE, days after the news of Pydna reached Egypt, the Seleucid king Antiochus IV stood outside Alexandria with a victorious army, about to swallow the Ptolemaic kingdom. A Roman embassy of three men met him at the suburb of Eleusis. Its leader, Gaius Popillius Laenas, was an ex-consul with no soldiers behind him, and he handed the king a tablet with the Senate's decree on it, telling him to withdraw from Egypt. Antiochus, playing for room, said he would consult his advisors. Popillius drew a circle in the dust around the king's feet with his walking stick and told him to answer before he stepped out of it.

Antiochus had spent years of his youth as a hostage in Rome, and he understood exactly what he was being offered. He could obey, or he could have a war with the state that had just erased Macedon. He said he would do what the Senate asked, and only then did Popillius shake his hand. The king marched his victorious army home through Judaea, where his humiliations would shortly be taken out on Jerusalem.

That same season you can see the method used on friends. Rhodes had dared to offer to mediate the Macedonian war, and it was punished without a declaration of anything. Rome simply made Delos a free port, and Rhodian harbor revenues collapsed. Pergamon's king, suspected of lukewarmness, was kept standing in uncertainty for years. Rome needed no garrisons and no annexations for any of this, only a careful granting and withdrawing of favor, used on allies and enemies alike.

Polybius built his whole history around the question of how Rome came to master the known world in fifty-three years, and he dates the completion of that mastery to this moment. It was the year the last independent great powers learned that a Roman letter outranked their armies.`,
    whyItMatters: `Eleusis is naked power with the administration left out. Rome decided the outcome of a war it wasn't fighting, between two kingdoms it didn't rule, with one old man and a stick. A generation earlier it had taken the largest battle of the age to stop Antiochus's father, and stopping the son took a sentence, because Pydna had just shown what the alternative would cost. From now on the Mediterranean was a system with a single veto, and the obedience was in place well before the formal provinces arrived.`,
    control: {},
    markers: [{ type: 'political', label: 'Eleusis', at: [29.95, 31.2] }],
    connects: ['pydna-168bce', 'magnesia-190bce'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories, Book 29',
        note: 'Nearly contemporary and well placed to know, though the scene has probably been polished in the telling, as perfect anecdotes usually are.',
      },
      { author: 'Livy', work: 'Ab Urbe Condita, Book 45' },
    ],
  },
  {
    id: 'polybius-167bce',
    year: -167,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Polybius, Hostage and Historian',
    headline:
      'A thousand Achaean leaders are shipped to Italy without trial, and one of them, a cavalry commander called Polybius, befriends his captors and writes the history of how they conquered the world.',
    tags: ['culture'],
    body: `After Pydna the Romans went through the Greek cities looking for anyone who had hoped Perseus would win. In the Achaean League, which by then took in the whole Peloponnese, a pro-Roman politician named Callicrates gave them a list, and in 167 BCE a thousand of the league's leading men were shipped to Italy to answer charges that were never brought. They were scattered among the towns of Etruria and kept there for seventeen years. One of them was Polybius of Megalopolis, then in his thirties, the son of one of the league's generals and lately its cavalry commander, who as a young man had carried the ashes of the great Achaean general Philopoemen at his funeral. He was luckier than the rest. Aemilius Paullus's two sons had taken to him over borrowed books, and they got him leave to stay in Rome.

He tells how the friendship began himself. One day the younger son, Scipio, eighteen and blushing, asked why Polybius always talked to his brother and never to him. Did he too think Scipio idle and un-Roman, as people said, because he didn't care to plead in the courts? Polybius promised to help him become worthy of his family, and the young man took his hand in both of his. Scipio Aemilianus grew up to destroy Carthage, with Polybius beside him as it burned.

When the Senate at last debated sending the hostages home, in 150, about three hundred were still alive. Cato the Elder settled it, Plutarch says, by asking whether the Senate had nothing better to do than sit all day deciding whether some old Greeks should be buried by Italian undertakers or Achaean ones. When Polybius wanted to go back and ask for their old honors as well, Cato told him, smiling, that he was like Odysseus going back into the Cyclops' cave for the cap and belt he had left behind.

Polybius spent the rest of a long life on his *Histories*, forty books on how nearly the whole inhabited world had fallen under Roman rule in less than fifty-three years. He walked over the Alps to check Hannibal's route, and sailed down the Atlantic coast of Africa in ships Scipio lent him. After Corinth was sacked in 146 he was sent back to help settle Greece, and the cities of his homeland put up statues to him.`,
    whyItMatters: `Most of what we know about how Rome took the Mediterranean comes from this man, and he wrote it as a Greek who had lost, living among the families who had won. That makes him useful and careful at once. He explained Rome to Greeks, and in his sixth book he explained Rome to itself. Its constitution was strong, he argued, because it mixed the power of one (the consuls), of the few (the Senate) and of the many (the people's assemblies), each holding the others in check. Cicero took the idea up, and so, many centuries later, did the men who wrote modern constitutions. John Adams quotes Polybius's sixth book at length in his defense of the American ones.`,
    control: {},
    spatialFocus: ['achaea', 'latium'],
    markers: [
      { type: 'political', label: 'Megalopolis', at: [22.13, 37.4] },
      { type: 'political', label: 'Rome', at: [12.48, 41.89] },
    ],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories 31.23–25 and Book 6',
        note: 'His own account of how he met Scipio, written with every reason to tell it warmly, and his analysis of the Roman constitution.',
      },
      {
        author: 'Pausanias',
        work: 'Description of Greece 7.10',
        note: 'Tells the deportation from the Achaean side, three centuries later, with Callicrates as the villain.',
      },
      {
        author: 'Plutarch',
        work: 'Life of Cato the Elder 9',
        note: "The undertakers and the Cyclops' cave, a story Polybius himself also told.",
      },
      {
        author: 'F. W. Walbank',
        work: 'Polybius',
        note: 'The great modern authority on him, and on how his years in Rome shaped what he wrote.',
      },
    ],
    connects: ['pydna-168bce', 'eleusis-168bce', 'cynoscephalae-197bce'],
  },
  {
    id: 'delos-166bce',
    year: -166,
    era: 'middle-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Delos, the Free Port',
    headline:
      "Rome hands Apollo's sacred island to Athens as a port without harbor dues, ruins Rhodes with a single decision, and gives the Aegean its greatest slave market.",
    tags: ['economic', 'slavery'],
    body: `After the war with Perseus the Senate punished Rhodes, which had offered to mediate, and it hardly needed an army to do it. It took away the Rhodians' lands on the mainland, and in 166 BCE it gave the small island of Delos, the birthplace of Apollo and one of the holiest places in Greece, to Athens, on condition that its harbor charge no dues. The Delians were moved out, settlers from Athens moved in, and the shipping of the Aegean followed the savings. Rhodian envoys soon told the Senate that their own harbor dues had fallen from a million drachmas a year to a hundred and fifty thousand. When Corinth was destroyed in 146, its merchants moved to Delos too.

The island became the great slave market of the eastern Mediterranean. Strabo says it could take in and ship out tens of thousands of slaves in a single day, and that the dealers had a saying for it: merchant, sail in and unload, everything's sold. Many of those slaves were captives of the pirates of Cilicia, and Strabo thought the Romans looked the other way because the pirates kept the market supplied. Italian traders settled on Delos in such numbers that they formed their own guilds and put up the largest building on the island, a colonnaded square that archaeologists call the Agora of the Italians.

The boom ended in 88. When Mithridates turned on the Romans, his fleet fell on Delos, and Appian says twenty thousand men were killed on the island and in the strongholds near it, most of them Italians. Pirates sacked it again in 69. It never recovered, and by the second century CE, Pausanias says, the island would have been empty if Athens had stopped sending a garrison.`,
    whyItMatters: `Delos shows Roman power reshaping the Greek economy without a soldier in sight. A decision in the Senate moved the trade of the Aegean from one island to another and broke an ally that had done nothing worse than offer advice. It also shows the machinery behind the slave estates of Italy: a market on Greek soil, run largely by Italian businessmen, stocked by war and by pirates. Once the pirates grew strong enough to threaten Rome's own grain, the Romans gave Pompey the whole sea in 67, and he swept them from it in a single summer.`,
    control: {},
    spatialFocus: ['rhodes-aegean', 'achaea'],
    markers: [{ type: 'political', label: 'Delos', at: [25.27, 37.4] }],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories 30.31',
        note: 'The Rhodian envoys and their figures for the harbor dues, from a man who was in Rome at the time.',
      },
      {
        author: 'Strabo',
        work: 'Geography 10.5.4 and 14.5.2',
        note: 'Delos after Corinth, the slave market and the pirates. His numbers are a proverb as much as a count.',
      },
      { author: 'Appian', work: 'Mithridatic Wars 28', note: 'The massacre of 88; the figure of twenty thousand cannot be checked.' },
      { author: 'Pausanias', work: 'Description of Greece 8.33' },
    ],
    connects: ['eleusis-168bce', 'pydna-168bce', 'slavery-captives-195bce'],
  },
  {
    id: 'greek-absorption-160bce',
    year: -160,
    dateNote: 'c.',
    era: 'middle-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Captive Greece Captures Rome',
    headline:
      'Rome conquers the Greek world and is colonized by it in return, as tutors, libraries, marble and philosophy arrive as war booty.',
    tags: ['culture'],
    body: `The loot came first. The Syracusan spoils Marcellus brought home in 211 taught Rome to treat Greek art as a kind of prize. Fulvius Nobilior carted off the Muses of Ambracia, and Aemilius Paullus, making a show of refusing Macedon's treasure, kept only Perseus's royal library, for his sons. Next came people. Greek tutors, doctors, artists and educated captives arrived, and so did a thousand Achaean hostages, Polybius among them. Within a generation the Roman elite was bilingual, and its sons were trained in Greek rhetoric and philosophy as a matter of course.

The friction played out in public, as theater. In 155 Athens sent three philosophers as ambassadors. One of them, Carneades, lectured on justice one day and refuted himself the next, and Cato the Elder pushed the Senate to settle their business and get them out of the city before they finished corrupting the young. Cato's hostility was itself a performance, since his own prose is salted with Greek learning. The real argument was over who would control the borrowing, and on what terms a Roman could be cultivated and still remain Roman. Latin literature itself was born in the middle of this process, and its first monument was a translation of the Odyssey.

Horace later put it in a famous line: captive Greece took her rough conqueror captive.`,
    whyItMatters: `The culture that would later Romanize Gaul and Spain was being assembled here, and it was a hybrid from the start, with Greek forms, the Latin language and Roman purposes. That matters for what came after. Rome could rule the Greek east for centuries partly because its elite had made Greek culture its own instead of suppressing it. And the anxiety on show here, that conquest brings home the conqueror's undoing, became a permanent note in Roman thinking. The Roman debate about decadence began as a debate about Greece.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium', 'achaea'],
    connects: ['pydna-168bce', 'cynoscephalae-197bce', 'capua-syracuse-215bce', 'socrates-399bce', 'livius-andronicus-240bce'],
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Cato the Elder',
        note: 'The anecdotes are moralizing set pieces, and Cato the Greek-hater is partly an image Cato sold of himself.',
      },
      { author: 'Horace', work: 'Epistles 2.1' },
      { author: 'Erich Gruen', work: 'Culture and National Identity in Republican Rome' },
    ],
  },
  {
    id: 'philosophers-155bce',
    year: -155,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Three Philosophers in Rome',
    headline:
      'Athens sends the heads of three schools of philosophy to talk down a fine, and Cato hurries the Senate to send them home before the young men listen any longer.',
    tags: ['culture'],
    body: `In 156 BCE Athens raided Oropus, a small town on its border, and the case was sent to another Greek city to judge, which fined Athens five hundred talents. Athens appealed to Rome, and in 155 it sent the most persuasive men it had, the heads of three of its schools of philosophy: Carneades of the Academy, Plato's old school; Diogenes of Babylon, of the Stoics; and Critolaus, of Aristotle's school. A senator, Gaius Acilius, interpreted for them before the Senate, and the fine came down to a hundred talents.

While they waited, they lectured, and the young men of Rome came in crowds. Carneades, the story goes, spoke one day in praise of justice and the next day against it, and the second speech was the one people remembered: if the Romans wanted to be truly just, he said, they would give back everything they had taken from other peoples and go back to living in huts. Cato, nearly eighty, had heard enough. Plutarch says he urged the Senate to settle the business at once, so that the philosophers could go home and teach the sons of Greeks, and the young men of Rome could listen to their laws and magistrates as before.

The Senate had already tried banning philosophers, six years earlier, and the ban had done nothing. Within a decade the Stoic Panaetius of Rhodes was living with Scipio Aemilianus, and Stoicism, with its stress on duty and self-command, became the working philosophy of Rome's governing class. Cato told his son that Rome would lose its empire once it was infected with Greek learning. Plutarch, writing when Rome stood at its height and its leading men all read Greek, remarks that time had shown the prophecy to be empty.`,
    whyItMatters: `This was the moment Rome's leaders saw what Greek philosophy could do to a Roman argument, and they reacted as they would for two centuries, first trying to keep it out and then taking it in. Carneades had put his finger on the question an empire least likes to hear, whether conquest can ever be just, and Romans kept answering it. Cicero rebuilt the debate a century later in his *Republic*, giving Carneades' case to one speaker and a Roman reply to another. By then a senator was expected to know his philosophy as well as his law, and the Stoicism that came in with Panaetius runs through Seneca and Epictetus to an emperor, Marcus Aurelius, writing his private notes in Greek.`,
    control: {},
    spatialFocus: ['achaea', 'latium'],
    markers: [
      { type: 'political', label: 'Athens', at: [23.73, 37.97] },
      { type: 'political', label: 'Rome', at: [12.48, 41.89] },
    ],
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Cato the Elder 22–23',
        note: "Cato's alarm and his prophecy, told by a Greek who enjoyed proving him wrong.",
      },
      {
        author: 'Lactantius',
        work: 'Divine Institutes 5.14–16',
        note: "Our summary of Carneades' two speeches, taken from the lost part of Cicero's Republic by a Christian writer happy to use a pagan skeptic against Rome.",
      },
      { author: 'Pausanias', work: 'Description of Greece 7.11', note: 'The raid on Oropus and the size of the fine.' },
      {
        author: 'Aulus Gellius',
        work: 'Attic Nights 6.14 and 15.11',
        note: "How each of the three spoke, and the Senate's decree of 161 against philosophers and teachers of rhetoric.",
      },
    ],
    connects: ['greek-absorption-160bce', 'socrates-399bce', 'polybius-167bce'],
  },
  {
    id: 'viriathus-147bce',
    year: -147,
    yearEnd: -139,
    era: 'middle-republic',
    weight: 1,
    reliability: 'contested',
    title: 'Viriathus and the Lusitanian War',
    headline:
      'A shepherd who survived a Roman massacre spends eight years humiliating consular armies, until Rome bribes his own envoys to kill him in his sleep.',
    tags: ['military'],
    body: `In 150 BCE the praetor Servius Sulpicius Galba ended a Lusitanian war by promising the tribes land, dividing the disarmed families into three groups, and then massacring or enslaving them. Prosecuted at Rome, he paraded his weeping children before the assembly and was acquitted. Among the survivors of his massacre was a shepherd named Viriathus, and from 147 he made Rome pay for that acquittal. He lured a praetor's army into a narrow pass and destroyed it, and over eight years of ambush and evasion he beat or humiliated a string of Roman commanders, in a kind of war Rome's legions were never built for, on ground they never controlled.

By 140 he had trapped a consular army so completely that he could dictate terms, and he got a treaty, ratified at Rome, that recognized him as a friend of the Roman people. The next consul, Servilius Caepio, got the Senate to repudiate it, reopened the war, and settled it with money. Three of Viriathus's own envoys took the bribes and stabbed him in his sleep. There's a tale that Caepio then refused them their reward, on the principle that Rome does not pay traitors. That's a later moralist tying a bow on the story. The resistance collapsed, and Lusitania was brought under Roman arms.

Our fullest account is Appian's, written three centuries later, and he paints Viriathus as the noble bandit, the barbarian more honorable than his conquerors. The portrait is a literary type, though the defeats it lists were real.`,
    whyItMatters: `Spain shows what the empire looked like where the elegant dominance Rome practiced in the east ran out. Against peoples with no cities to threaten and nothing to lose, Roman methods sank to massacre, repudiated treaties and assassination, and Romans noticed; the historians of the time tell these stories as indictments. The grind mattered at home too. The Spanish levy became the most hated obligation in Roman life, and the citizen army's willingness to serve, which the Republic stood on, began to crack in these hills a generation before anyone named the crisis.`,
    control: { lusitania: 'provincial' },
    connects: ['peace-201bce', 'scipio-spain-209bce'],
    sources: [
      {
        author: 'Appian',
        work: 'Iberike',
        note: 'Written about 300 years later from sources now lost. His noble-savage Viriathus owes as much to literary convention as to memory.',
      },
      { author: 'Livy', work: 'Periochae 52–54', note: 'Bare summaries, made much later, of books that are now lost.' },
    ],
  },
  {
    id: 'numantia-143bce',
    year: -143,
    yearEnd: -133,
    era: 'middle-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Numantia',
    headline:
      'A Celtiberian hill town of a few thousand defies Rome for a decade, wrecks armies and treaties, and is finally starved into annihilation.',
    tags: ['military'],
    body: `Numantia, a Celtiberian stronghold on the upper Duero with a few thousand inhabitants, became the graveyard of Roman reputations. The worst moment came in 137 BCE. The consul Mancinus, surrounded with 20,000 men, saved his army with a treaty negotiated through his quaestor, a young aristocrat named Tiberius Gracchus, whose family name the Numantines trusted. The Senate repudiated the treaty, and to cancel the oath it handed Mancinus back to Numantia naked and bound. The Numantines refused to take him. Everyone involved in the deal was humiliated except the town.

In the end Rome sent Scipio Aemilianus, the destroyer of Carthage, re-elected consul for the purpose in 134. He wouldn't give the Numantines a battle, and went after the rot in his own campaign instead, throwing the traders, prostitutes and soothsayers out of a demoralized camp and drilling it back into an army. Then he sealed the town inside seven forts and nine kilometers of wall, and waited. Through the winter Numantia starved, and the sources report cannibalism at the end. In the summer of 133 the survivors surrendered or killed themselves, the town was razed, and its people were sold. The Meseta was organized under Roman arms.

That same year in Rome, the tribune Tiberius Gracchus, the man whose Numantine treaty the Senate had torn up, was about to force a different crisis.`,
    whyItMatters: `Numantia measures what empire was costing Rome in the two things it could least afford to spend, legitimacy and manpower. A town of a few thousand tied down the leading power of the Mediterranean for a decade, partly because Roman conscripts hated Spanish service (the levy met open resistance at Rome in these years), and partly because the Senate burned its own credibility repudiating treaties that had saved its armies. The men this war radicalized matter most. The age of Mediterranean conquest closes with its greatest soldier besieging a village, and the next age opens with the humiliated quaestor from Numantia deciding the system itself needed forcing.`,
    control: { 'hispania-interior': 'provincial' },
    connects: ['viriathus-147bce', 'peace-201bce'],
    sources: [
      {
        author: 'Appian',
        work: 'Iberike',
        note: 'Drawn largely from Polybius, who was at Numantia with Scipio, so this late text has an eyewitness account at its core.',
      },
      { author: 'Plutarch', work: 'Life of Tiberius Gracchus', note: 'Useful for the Mancinus affair and what it did to Gracchus.' },
    ],
  },
  {
    id: 'publicani-140bce',
    year: -140,
    dateNote: 'c.',
    era: 'middle-republic',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Tax Farming and the Publicani',
    headline:
      'Rome runs an empire with no revenue service, so it auctions the right to collect taxes to private companies and creates a lobby that profits from conquest.',
    tags: ['economic', 'legal'],
    body: `The Roman state conquered the Mediterranean without ever building a bureaucracy to collect its revenue. Instead, every five years the censors auctioned public business to private contractors, who collected the Sicilian tithe, supplied armies in Spain, ran the state's mines, and built its roads and temples. These contractors, the publicani, organized themselves into companies with tradable shares, the closest thing to corporations that antiquity produced, and they were as old as the wars. During the Hannibalic emergency, supply contractors were already defrauding the state by staging shipwrecks of cargoes that existed only on paper.

You can guess how the incentives worked. A company that bid high for a tax contract made its money back by squeezing, and a governor who objected was interfering with the lawful profits of Roman citizens. Provincial victims had exactly one remedy after 149, when the lex Calpurnia created a standing court for extortion, Rome's first permanent criminal court and a real landmark of law. There provincials could sue former governors before a jury of the governors' peers. They rarely won.

Behind the companies stood a class of rich Romans outside the Senate, since a law of 218 barred senators from state contracts and large-scale shipping. They became the financial wing of the equestrian order, organized, self-aware and invested in empire by the very structure of their business.`,
    whyItMatters: `Handing tax collection to private companies gave Roman expansion a constituency at home with a balance sheet. From here on, wars, annexations and provincial policy all had a lobby whose profits grew with them. It also opened the fault line along which the late Republic would crack. The publicani wanted the provinces squeezed, the senatorial governors wanted them squeezable but orderly, and the courts became the battleground between the two richest classes in the state. When the wealth of Asia was eventually thrown open to the tax contracts, the machine built in Sicily and Spain was waiting, and its political weight helped bend the Republic.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['sicilia', 'asia'],
    connects: ['sicilia-province-241bce', 'denarius-211bce', 'peace-201bce'],
    sources: [
      { author: 'Livy', work: 'Ab Urbe Condita, Book 25', note: 'He tells the story of the wartime supply fraud, the earliest procurement fraud we have on record.' },
      {
        author: 'Cicero',
        work: 'In Verrem',
        note: 'The fullest picture we have of provincial extraction, but it’s a prosecutor’s case, written a century after this period.',
      },
      { author: 'Ernst Badian', work: 'Publicans and Sinners' },
    ],
  },
  {
    id: 'third-punic-149bce',
    year: -149,
    yearEnd: -146,
    era: 'middle-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Third Punic War',
    headline:
      'Cato ends every speech by demanding that Carthage be destroyed, and Rome manufactures a pretext and makes a demand no city could accept.',
    tags: ['military'],
    body: `By the 150s BCE Carthage was rich again and counted for nothing militarily. It finished paying off its indemnity in 151, and under the treaty of 201 its foreign policy still legally belonged to Rome. Masinissa, Rome's Numidian client, understood the arrangement perfectly, and for decades he raided Carthaginian territory, knowing that every Carthaginian appeal to Rome would be judged in his favor. Cato the Elder, sent to arbitrate around 153, came home alarmed by how prosperous Carthage was. He showed the Senate a fresh African fig from a place, he said, three days' sail away, and he began ending every speech, whatever its subject, with the demand that Carthage be destroyed. The familiar Latin tag, Carthago delenda est, is a later distillation, but the refrain itself is well attested. Scipio Nasica ended his own speeches with the opposite view, that Carthage should stand, because fear of a rival kept Rome disciplined.

In 150 Carthage finally fought back against Masinissa. That was war without Roman permission, and the pretext was complete. The consuls landed in 149, and Rome negotiated the way a cat plays with a bird. Carthage surrendered 300 noble children as hostages, and then its entire arsenal, which the Roman figures put at 200,000 sets of arms and 2,000 catapults. Only once the city was disarmed did Rome make its final demand. The Carthaginians were to abandon Carthage entirely and rebuild at least ten miles from the sea, a death sentence for a maritime city. Carthage chose to fight. It held out through three years of siege behind its walls, forging new weapons from scratch, and the sources say the women gave their hair for torsion springs.

In 147 the command went to Scipio Aemilianus, who was elected consul below the legal age by popular demand. He sealed off the harbor with a mole, an embankment built across its entrance, and in the spring of 146 the assault went in.`,
    whyItMatters: `This war was decided entirely in Rome, against an enemy that couldn't threaten it. It was driven by the memory of Hannibal in Cato's generation, by Masinissa's licensed provocations, and by the treaty of 201, whose permission clause was designed to be broken. It's the clearest early case of Roman preventive annihilation, with the security logic of empire turning a disarmed dependent into a threat to Rome's very existence by argument alone. Nasica's counter-argument matters too. The idea that Rome needed an enemy to stay virtuous was being argued before the walls fell, which is why the moral reckoning after 146 began straight away.`,
    control: { 'africa-proconsularis': 'contested' },
    connects: ['peace-201bce', 'zama-202bce'],
    sources: [
      {
        author: 'Appian',
        work: 'Punica',
        note: 'He keeps the narrative of Polybius, who watched the siege at Scipio’s side, so this much later text has an eyewitness at its core.',
      },
      { author: 'Richard Miles', work: 'Carthage Must Be Destroyed' },
    ],
  },
  {
    id: 'carthage-corinth-146bce',
    year: -146,
    era: 'middle-republic',
    weight: 3,
    reliability: 'well-attested',
    title: 'Carthage and Corinth Destroyed',
    headline:
      'In one year Rome erases two of the Mediterranean’s oldest cities, and its own leaders start arguing straight away about what the victory has done to the victors.',
    tags: ['military', 'culture'],
    body: `In the spring of 146 BCE the Romans broke into Carthage's harbor district, and the end took six days and nights of street fighting. They fought house by house up the slope to the citadel of Byrsa, burning buildings and pulling them down onto their defenders as they climbed. Perhaps 50,000 survivors came out to be enslaved, a remnant of a city of hundreds of thousands. The wife of the last commander, Hasdrubal, cursed her husband for surrendering and stepped into the flames with her children. The scene is Appian's and too operatic to verify, and it survives because Romans themselves kept retelling it. The city burned for seventeen days and was razed, and its territory became the province of Africa. Months later, at the other end of the sea, Lucius Mummius stormed Corinth, the richest city of Greece, after the Achaean League's hopeless little war. The men were killed, the women and children sold, and centuries of art went to Italy in bulk. So two of the oldest cities in the Mediterranean were erased in a single campaigning season, as a matter of policy.

Polybius stood beside Scipio Aemilianus and watched Carthage burn, and he recorded what the general did. Scipio wept, quoted Homer's lines on the inevitable fall of Troy, and said that his fear was for Rome, someday. Whether the tears were felt or performed, what matters is that they were preserved, because it means the victors were already moralizing about their victory at the very moment they won it.

Mummius became the Senate's joke instead. He was the new man, the first of his family to reach the consulship, who supposedly told his shipping contractors that any masterpiece lost in transit would have to be replaced. It was easier to sneer than to face the question underneath, which was that Rome had become the warehouse of Greek civilization and had stocked it by demolition.

You can watch Roman territory on the globe consolidate accordingly. Africa and Macedonia became provinces (Macedonia was annexed after a pretender's revolt in 148, with Greece put under its governor's watch), and the era of winning and leaving was over. In the same generation northern Italy stopped being a frontier. Colonies like Aquileia, roads like the Via Postumia and relentless settlement made Cisalpine Gaul, Liguria and the Venetic lands effectively Italian, and the peninsula now ran to the Alps.

Sallust, writing amid the wreckage of the next century, put Rome's moral break exactly here. While Carthage stood, he said, fear of the enemy (metus hostilis) kept Rome honest, and after 146 ambition and greed came off the leash. Modern historians distrust the mechanism, but the dates keep the question alive. Only thirteen years separate this triumph from the year Roman politics turned murderous.`,
    whyItMatters: `In 146 dominance turned into administration. Annexing two provinces in one year ended half a century of commanding the Mediterranean without governing it, and the empire of magistrates, taxes and publicani began in earnest. What matters even more, I think, is the argument the year started among the winners. The idea that this victory had removed the fear that kept the state disciplined was analysis made at the time, argued in the Senate before the war and made canonical by Sallust afterward. The Roman debate about decline, with its worries about luxury, greed and the corrupting east, begins here, among the conquerors at the height of their power, a full century before the emperors. Rome's critique of empire is exactly as old as Rome’s empire.`,
    misconception: {
      claim: 'The Romans sowed Carthage’s ground with salt so nothing would ever grow there.',
      correction:
        'It’s a vivid story, but no ancient source tells it. The salting is a modern embellishment that crept into scholarship in the nineteenth and twentieth centuries. The site was cursed and left derelict, but the land was some of the best in Africa and Rome farmed it, and a century later Rome itself refounded Carthage as a colony, which grew into one of the empire’s greatest cities.',
    },
    control: {
      'africa-proconsularis': 'provincial',
      macedonia: 'provincial',
      achaea: 'provincial',
      epirus: 'provincial',
      cisalpina: 'core',
      liguria: 'core',
      venetia: 'core',
    },
    markers: [
      { type: 'siege', label: 'Carthage', at: [10.32, 36.85] },
      { type: 'siege', label: 'Corinth', at: [22.93, 37.94] },
    ],
    connects: ['third-punic-149bce', 'pydna-168bce', 'eleusis-168bce', 'polybius-167bce'],
    sources: [
      {
        author: 'Appian',
        work: 'Punica',
        note: 'He preserves Polybius’s eyewitness account, the Scipio scene included, though it passed through three centuries and may have been improved on the way.',
      },
      {
        author: 'Sallust',
        work: 'The Conspiracy of Catiline',
        note: 'Sets out the metus hostilis theory of decline. He wrote a century later, during civil war, as a moralist reading his own age back into 146.',
      },
      { author: 'Richard Miles', work: 'Carthage Must Be Destroyed' },
    ],
  },
  {
    id: 'latifundia-crisis-180bce',
    year: -200,
    yearEnd: -130,
    dateNote: 'c.',
    era: 'middle-republic',
    weight: 3,
    reliability: 'reconstructed',
    title: 'Latifundia and the Shrinking Census Class',
    headline:
      'While Rome conquers the Mediterranean, war capital and slave labor rework the Italian countryside, and Romans come to believe their wars are destroying the citizen-farmer who wins them.',
    tags: ['economic', 'slavery', 'social'],
    body: `In the two generations after Hannibal, the profits of conquest were plowed into Italian land, because land was the only investment a Roman senator could respectably hold on a large scale. Every ingredient came out of the wars. There was indemnity silver and booty looking for a home, and slaves made cheap and plentiful by the eastern wars. There were vast tracts of ager publicus, public land confiscated from the Italian communities that had joined Hannibal, open to whoever occupied it. And there was a legal cap of 500 iugera on such occupation, on the books since 367 and ignored by everyone who mattered. The result was the latifundia, ranches and plantation estates worked by slave gangs and run for profit. Cato the Elder's farming manual survives, written around 160, and it's the ledger-book conscience of the era. It ranks crops by their return, lists equipment down to the last basket, and advises selling off the old ox, the sickly sheep, and the old or sickly slave.

The story the Romans told about what this did reaches us through Plutarch and Appian. A smallholder is conscripted for years in Spain, comes home to a farm swallowed up or ruined, and gives up. The rich gather up the land. The census rolls of assidui, the citizens with enough property to serve in the legions, shrink until the state has to lower the qualification again and again, and the free poor drift to Rome. The scene everyone remembers has Tiberius Gracchus traveling through Etruria in the 130s and finding gangs of barbarian slaves where citizen-farmers should have been. It reaches us from his brother's political pamphlet.

Modern scholarship has checked the story and found it softer than it looks. Field surveys keep finding small farms all over second-century Italy. The falling census numbers may partly record people dodging registration rather than vanishing, since being registered made you liable for the levy and the tax. And it has been argued in detail that family farms survived military service better than the tradition claims. The safest version has real slave estates and real displacement, concentrated in particular regions, which politics inflated into a national story of the dying yeoman.

There was nothing soft about what the concentration of slaves did where it was real. In 135 the Sicilian countryside rose in the first great slave war, and tens of thousands of estate slaves formed a rebel kingdom that held out for years on the island that fed Rome. The manpower arithmetic frightened the elite on its own terms, too. Legionaries had to own property and the propertyless couldn't legally serve, so the machine that had beaten Hannibal ran on a class the Romans believed was evaporating.`,
    whyItMatters: `The late Republic grew out of this, and what drove it was belief. Whether or not the smallholder was literally vanishing, the conviction that conquest was devouring the citizen-soldier became the working assumption of Roman politics. It gave the Gracchi their cause and their moral license. It framed the land question so that every ambitious politician for a century had to take a side. And it pointed straight at the solution Rome reached in the end, recruiting the propertyless and letting their generals provide for them, which turned Rome's armies into private followings. What killed the Republic was this arithmetic, far more than any one villain, and Rome's first political murders came thirteen years after Carthage fell, over exactly this land.`,
    misconception: {
      claim: 'Cheap slave labor wiped out Italy’s small farmers, who all fled to Rome as a landless mob.',
      correction:
        'That’s what the ancient sources say, but the archaeology disagrees. Survey evidence shows small farms persisting across second-century Italy, and the shrinking census may partly reflect citizens dodging registration rather than losing their land. The displacement was real but regional and partial; in Rome, though, the story was believed, turned into a weapon and acted on as if it were total.',
    },
    control: {},
    nonTerritorial: true,
    spatialFocus: ['etruria', 'campania', 'sicilia'],
    connects: ['licinio-sextian-367bce', 'farming-soldier-350bce', 'zama-202bce'],
    sources: [
      {
        author: 'Cato the Elder',
        work: 'De Agricultura',
        note: 'An estate manual from the period itself, describing the slave economy from the owner’s side in cold bookkeeping prose.',
      },
      {
        author: 'Appian',
        work: 'Civil Wars, Book 1',
        note: 'The classic account of smallholder decline, written more than 250 years later and colored by Gracchan advocacy.',
      },
      {
        author: 'Nathan Rosenstein',
        work: 'Rome at War',
        note: 'He argues that military service didn’t ruin family farms the way the tradition claims, which cuts directly against the story told here.',
      },
    ],
  },
];
