// 96-180 CE, Nerva to Marcus Aurelius

import type { RomeEvent } from '../../types';

export const HIGH_EMPIRE_EVENTS: RomeEvent[] = [
  {
    id: 'nerva-trajan-96ce',
    year: 96,
    yearEnd: 98,
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Nerva Adopts Trajan at Sword-Point',
    headline:
      'A stopgap emperor, besieged by his own guard, adopts the general with the biggest army, and later generations dress up the surrender as a principle.',
    tags: ['succession', 'constitutional'],
    body: `After Domitian's assassination in September 96, the conspirators put forward Marcus Cocceius Nerva, a childless senator in his sixties who had twice been consul. Everyone could accept him, precisely because he threatened no one. He recalled the exiles and swore he would never execute a senator, yet not one soldier owed him any personal loyalty. In 97 the Praetorian Guard, the emperor's bodyguard, mutinied. The guardsmen were still attached to Domitian's memory, and under their prefect Casperius Aelianus they besieged the palace and forced Nerva to hand over Domitian's killers, and then to thank the executioners in public.

A humiliated emperor needed an heir the army couldn't ignore. Within weeks Nerva announced from the Capitol that he was adopting Marcus Ulpius Traianus, the man we call Trajan. He was governor of Upper Germany and commander of the Rhine legions, born in Spain, and no relation whatever. Nerva died in January 98. Trajan didn't hurry to Rome. He settled the frontier's business first and summoned Aelianus to him, after which we hear nothing more of the prefect.

Later, in his Panegyricus, Pliny retold the episode as wisdom, the best man in the world chosen over any accident of birth. His version stuck, and Machiavelli and Gibbon built their "adoptive emperors" on it. The event itself, though, was a surrender to the one man Nerva couldn't resist.`,
    whyItMatters: `Augustus never solved the problem of succession, and it had just killed one emperor and nearly broken his replacement. What patched it up was a lucky fit between necessity and rhetoric. Adoption gave Rome four capable rulers in a row, but it only worked because for eighty years no reigning emperor had a surviving son to force the issue. The second century's famous stability rests on that accident of biology, plus the cover Pliny's rhetoric supplied, which let each coerced or childless choice look like merit freely rewarded. The year 180 will show us which of the two was really doing the work.`,
    control: {},
    sources: [
      {
        author: 'Pliny the Younger',
        work: 'Panegyricus',
        note: "Pliny delivered it to Trajan's face in 100 CE, and the 'best man' idea starts here. Bear in mind that he was praising a living ruler who could end his career.",
      },
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "For these years Dio survives only in a Byzantine epitome, a later abridgement. It's Dio who records the guard mutiny that Pliny politely leaves out.",
      },
    ],
    connects: ['domitian-81ce', 'four-emperors-69ce', 'augustus-dies-14ce'],
  },
  {
    id: 'plutarch-lives-100ce',
    year: 100,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: "Plutarch's Parallel Lives",
    headline:
      'A Greek priest of Apollo in a small Boeotian town writes the great men of Greece and Rome in pairs, and gives later Europe most of its picture of both.',
    tags: ['culture'],
    body: `Plutarch lived nearly all his life in Chaeronea, the small Boeotian town beside the battlefield where Philip II had beaten Athens and Thebes, and he said he stayed so that it would not become any smaller. He had studied at Athens and lectured at Rome, he held Roman citizenship as Lucius Mestrius Plutarchus, and for many years he was one of the two priests of Apollo at Delphi. Around 100 CE, in his fifties, he began a series of lives in pairs, a Greek beside a Roman, for his friend Sosius Senecio, a consul and a companion of Trajan: Theseus with Romulus, Lycurgus with Numa, Pericles with Fabius Maximus, Demosthenes with Cicero, Alexander with Caesar. Twenty-three pairs survive, most with a short comparison at the end weighing the two men against each other.

He was writing lives, he warned his readers, not histories, and a joke or a chance remark often shows a man's character better than battles where thousands die. So he collected the stories: Caesar quoting a Greek comedy at the Rubicon, Pyrrhus and the victory that ruined him, Cleopatra carried in to Caesar in a laundry sack. Many of the stories in this app come to us through him. He read Latin late and slowly, and says he understood Roman affairs from the events more than from the words.`,
    whyItMatters: `The *Parallel Lives* take for granted something that would have startled Cato, that Greeks and Romans belonged to one civilization with two histories, and that a Greek statesman and a Roman one could be measured on the same scale. That was the settlement between Rome and Greece in Trajan's day, and Plutarch wrote it down. Thomas North's English translation of 1579 was Shakespeare's source for *Julius Caesar*, *Antony and Cleopatra* and *Coriolanus*, and whole speeches pass with few changes from North's prose into Shakespeare's verse. For centuries educated Europeans met their Greek and Roman heroes in Plutarch first.`,
    control: {},
    spatialFocus: ['achaea'],
    markers: [
      { type: 'political', label: 'Chaeronea', at: [22.85, 38.5] },
      { type: 'political', label: 'Delphi', at: [22.5, 38.48] },
    ],
    sources: [
      {
        author: 'Plutarch',
        work: 'Lives of Alexander 1 and Demosthenes 2',
        note: 'His own words on writing lives instead of histories, on staying in Chaeronea, and on coming to Latin late.',
      },
      {
        author: 'C. P. Jones',
        work: 'Plutarch and Rome',
        note: "Shows how at home he was among Trajan's senators, and how Greek he stayed.",
      },
      {
        author: 'Thomas North',
        work: 'The Lives of the Noble Grecians and Romanes',
        note: "The English translation of 1579, made from Amyot's French, that Shakespeare read.",
      },
    ],
    connects: ['nero-greece-66ce', 'chaeronea-338bce', 'alexander-336bce'],
  },

  {
    id: 'dacian-wars-101ce',
    year: 101,
    yearEnd: 106,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Trajan Breaks Dacia and Takes Its Gold',
    headline:
      "Two wars destroy Decebalus's mountain kingdom, and the bullion pays for a forum, a column, and a hundred and twenty-three days of games.",
    tags: ['military', 'economic'],
    body: `Trajan crossed the Danube in 101 to settle a humiliation he had inherited. Domitian's peace of 89 had left the Dacian king Decebalus with Roman engineers, Roman deserters and a yearly subsidy, which looked uncomfortably like tribute paid to the strongest kingdom on Rome's border. The first war (101–102) was hard going. There was a bloody win at Tapae, and a Dacian counterattack into Moesia over the winter was beaten off at heavy cost. Decebalus submitted and kept his throne as a client king, and then immediately rearmed. The second war (105–106) was a war of extermination. Apollodorus of Damascus bridged the Danube at Drobeta on stone piers, and for a thousand years it was the longest bridge in the world. The Roman columns converged on the Dacian capital, Sarmizegetusa, and took it. Decebalus fled, and as the Roman cavalry closed in he cut his own throat. The trooper who reached him first, Tiberius Claudius Maximus, carried the head to Trajan, and later put the whole story on his tombstone, which still survives.

So, in a way, does the accounting. Part of the royal treasure was recovered from a hiding place under a diverted river, after a courtier gave away the secret. The sources give figures of millions of pounds of gold and silver, which nobody believes literally, but even heavily discounted the haul reset Rome's finances. It paid for 123 days of games and ten thousand gladiators, for Trajan's Forum with its market complex, and for the Column. The Column's spiral frieze, two hundred meters long, is our best picture of the Roman army at work, and it's also a victory film in which no Roman is ever shown losing.

Dacia became a province, Rome's first significant holding north of the Danube, and it was settled thickly with colonists from all over the empire. The Romance language spoken in Romania today is the long echo of that. In the same year, 106, the last king of the client kingdom of Nabataea died, and Rome simply absorbed his kingdom as Arabia Petraea.`,
    whyItMatters: `Dacia showed that conquest could still pay, and it was the last time in Roman history that it clearly did. The gold mattered less than the lesson Trajan drew from it. He came to believe that a decisive, profitable, permanent conquest was something he could do again, and he carried that belief east, with very different results. The year 106 is also a short course in how the empire really grew. Taking Dacia meant mobilizing well over a hundred thousand men and ended in a king's suicide, while Arabia was taken with a governor's letter. Most of Rome's map was put together the second way. I suspect the Column remembers the first because paperwork doesn't carve well.`,
    control: { dacia: 'provincial', 'arabia-petraea': 'provincial' },
    markers: [{ type: 'battle', label: 'Sarmizegetusa', at: [22.79, 45.52] }],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "The main narrative, surviving in epitome. The treasure figures go back to Trajan's doctor Crito, and they're plainly inflated.",
      },
      {
        author: 'Apollodorus of Damascus (attributed)',
        work: "Trajan's Column frieze",
        note: "State art, a newsreel in stone cut by the winners. Even so, it's still the most detailed source we have for the army on campaign.",
      },
      {
        author: 'Julian Bennett',
        work: 'Trajan: Optimus Princeps',
        note: "A modern biography. Bennett reads the war as strategic necessity rather than glory-hunting, a question the ancient sources don't settle.",
      },
    ],
    connects: ['domitian-81ce', 'nerva-trajan-96ce', 'danube-frontier-16bce'],
  },

  {
    id: 'army-life-120ce',
    year: 120,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Twenty-Five Years in Boots',
    headline:
      'The frontier army is a career, a pension plan and a citizenship machine, and its paperwork survives right down to the socks.',
    tags: ['social', 'daily-life'],
    body: `A legionary in Hadrian's day signed up at about twenty, for twenty-five years. He was paid three hundred denarii a year in three instalments, minus deductions for his rations, his boots, the burial club and a compulsory savings account kept in the camp strongroom. He was far more likely to come from a frontier province than from Italy. He lived in an eight-man mess room in a stone fortress, and spent most of his service digging, building, escorting and patrolling. Many soldiers went a whole career without fighting a pitched battle. An auxiliary, a non-citizen in one of the supporting regiments, served the same term for less pay. On discharge he received a folding bronze diploma that made him and his children Roman citizens.

The Vindolanda tablets, from a fort south of where the Wall would later run, preserve the texture of this life. There are strength reports with sick lists, requests for more beer for the lads, a note about a parcel of socks and underpants, and Claudia Severa's invitation to her friend Sulpicia Lepidina to come to her birthday party, the oldest known Latin written in a woman's hand. Soldiers couldn't legally marry, but a village grew up around every fort anyway, full of unofficial wives, children, veterans and taverns, and discharge made the family legitimate after the fact.

Retirement brought cash or land, and instant respectability, since veterans filled the town councils of the colonies. The army was the state's biggest expense, and it was also the best machine Rome had for making new Romans, selling citizenship for the price of a quarter of a century.`,
    whyItMatters: `Augustus built the standing army as a pension scheme, to keep soldiers loyal to the emperor rather than to their generals. A century later it had grown into something nobody designed: a frontier society that ran in families, recruited locally, married locally and was invested in its own stretch of river. That rootedness is why the frontiers held with so few men, because the garrison was defending home. It also carried a quiet risk. An army that identifies with its province more than with Italy will, under enough strain, back its own province's candidate for emperor. The second century collected the benefit, and the third would pay the cost.`,
    misconception: {
      claim: 'The Roman legions were filled with Italians, Romans from Rome.',
      correction:
        "By the second century Italy supplied almost no legionaries. Recruits came overwhelmingly from the provinces, and more and more from the camps themselves. The army guarding the Rhine and the Danube was mostly born on the Rhine and the Danube, and the emperor it served was, as often as not, Spanish.",
    },
    control: {},
    nonTerritorial: true,
    spatialFocus: ['germania-superior', 'pannonia', 'britannia-south'],
    sources: [
      {
        author: 'The Vindolanda garrison',
        work: 'Writing tablets (Tab. Vindol.)',
        note: 'Quartermasters and officers writing to each other with no thought that anyone would read them centuries later. That makes them the rarest kind of source, one with no agenda.',
      },
      {
        author: 'Vegetius',
        work: 'De Re Militari',
        note: "A fourth-century writer looking back at an idealized past. He describes the army as it ought to have been, which isn't quite the same as the army that existed.",
      },
      {
        author: 'Adrian Goldsworthy',
        work: 'The Complete Roman Army',
      },
    ],
    connects: ['standing-army-25bce', 'marius-reform-107bce', 'dacian-wars-101ce'],
  },

  {
    id: 'trajan-parthia-114ce',
    year: 114,
    yearEnd: 117,
    era: 'principate',
    weight: 3,
    reliability: 'well-attested',
    title: 'Trajan Reaches the Persian Gulf',
    headline:
      "Trajan annexes Armenia, Mesopotamia and Assyria and takes Ctesiphon, but Rome's largest map lasts three years and is already coming apart when he dies.",
    tags: ['military'],
    body: `The trouble started in Armenia. Since Nero's day a compromise had held there: Parthia chose Armenia's king and Rome crowned him. In 113 the Parthian king Osroes deposed the Roman-approved candidate and installed his own nephew without asking. Trajan was sixty, the conqueror of Dacia, with a full treasury and a professional army at the peak of its strength. He turned down every settlement he was offered and marched. In 114 he annexed Armenia outright as a province, and its uncrowned king, Parthamasiris, died in Roman custody in circumstances Rome never satisfactorily explained. In 115 the army moved down into northern Mesopotamia, organizing provinces as it went, and a fleet was built on the Euphrates and hauled overland to the Tigris. In 116 the Parthian capital, Ctesiphon, fell almost without a fight. Osroes fled, and his daughter and his golden throne were captured. Trajan sailed down to the Persian Gulf at Charax, the only Roman emperor who would ever stand on its shore. Watching a merchant ship set out for India, he said openly that he would have crossed too, if he were as young as Alexander.

Behind him, the conquest caught fire. Through 116 the new provinces revolted one city after another. Seleucia had to be retaken and burned, and the desert fortress of Hatra held out against a siege the emperor directed himself, in murderous heat. At the same time the Jewish communities of the diaspora, living outside Judaea, rose in Cyrenaica, Egypt and Cyprus (115–117), in a war of massacre and counter-massacre that wrecked the rear areas and tied down troops the front badly needed. Trajan gave in to the arithmetic without ever admitting it. Rather than garrison what he couldn't hold, he crowned a puppet king, Parthamaspates, at Ctesiphon and struck coins reading REX PARTHIS DATUS, 'a king given to the Parthians.' Annexation had become theater.

He never made it home. A stroke killed him at Selinus in Cilicia in August 117, on his way to a triumph he didn't live to celebrate. His adoption of Hadrian was announced only as he died, and people at the time noted that the papers were signed by his wife, Plotina. Hadrian, who was commanding in Syria, gave up Mesopotamia and Assyria within weeks.

For roughly three years the empire stood at its greatest extent, some five million square kilometers by the usual reckoning. Parts of that map existed only on paper, since Mesopotamia was in revolt within months of being drawn. The eastern war was the clearest test the empire ever ran of its own limits. Rome could beat Parthia in the field almost at will, but holding the Tigris meant garrisons, and garrisons meant stripping troops from the Rhine and the Danube, and the revolts had shown exactly what that cost. For the next five hundred years emperors would keep fighting along this same corridor, and nearly all of them ended up making Hadrian's choice.`,
    whyItMatters: `I think the three-year map is the most instructive object in Roman history, because it pulls apart two things that usually blur together, winning campaigns and digesting provinces. Rome's army could reach almost anywhere. Keeping an administration there was another matter, and Mesopotamia, far from the sea, expensive to garrison and right next door to the rival's heartland, sat on the wrong side of that line. Trajan's war set the pattern of Roman–Persian conflict for four centuries: capitals sacked, border towns traded back and forth, no decision ever reached, and two empires bleeding each other over a corridor neither could keep. When the familiar 'greatest extent' map is shown as if it simply were the empire, the caption hides the lesson. The normal empire was the one Hadrian drew, and this one lasted about three years.`,
    misconception: {
      claim: 'The famous map of Rome at its greatest extent shows the empire as it was for centuries.',
      correction:
        "That map existed for about three years, from 114 to 117, and parts of it only on paper, since Mesopotamia revolted within months of annexation. Hadrian gave up the new eastern provinces almost immediately. The empire that lasted had the Rhine–Danube–Euphrates shape, and the poster map is more like a photograph of a wave at its highest point.",
    },
    // Trajan's provinces of 116: Mesopotamia (Nisibis and the north), Assyria (Adiabene) and the
    // Tigris down to the Gulf, with Dura (his arch stood there) and the mountains of Corduene
    control: {
      armenia: 'transient',
      mesopotamia: 'transient',
      osroene: 'transient',
      assyria: 'transient',
      'mesopotamia-north': 'transient',
      corduene: 'transient',
      'middle-euphrates': 'transient',
    },
    markers: [{ type: 'political', label: 'Ctesiphon', at: [44.58, 33.09] }],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "Survives in epitome. Dio gives us the Alexander story and puts the whole war down to glory-hunting, which is a moralist's verdict more than an analysis.",
      },
      {
        author: 'Julian Bennett',
        work: 'Trajan: Optimus Princeps',
        note: "Argues, against Dio's vanity theory, that the war had a strategic and commercial logic, namely control of the caravan routes. The evidence doesn't settle it either way.",
      },
    ],
    connects: ['dacian-wars-101ce', 'carrhae-53bce', 'antony-parthia-36bce'],
  },

  {
    id: 'hadrian-117ce',
    year: 117,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Hadrian Trades Conquest for Frontiers',
    headline:
      "The new emperor abandons Trajan's eastern provinces within weeks, rides out the execution of four senior generals, and spends twenty years drawing the empire's final shape.",
    tags: ['military', 'succession'],
    body: `Hadrian's first act as emperor, in the summer of 117, was to give back the largest conquest Rome had ever made. Mesopotamia and Assyria were left to Parthia, Armenia went back to a client king, and Osroene was left as a buffer under its own dynasty. His biographer has him quoting old Cato on the Macedonians: a people who couldn't be held should be let go. It was a sensible decision, made by a man whose own position was anything but secure. His adoption had been announced only as Trajan died, signed by the empress, and rumor said it was signed only after his death. Within a year four ex-consuls (Trajan's senior marshals, the men best placed to object) were executed for an alleged plot while Hadrian was conveniently somewhere else. He swore he hadn't ordered it. The Senate put his oath on record and never forgave him.

What followed had no precedent: a reign spent mostly on the road, inspecting rather than conquering. He went to Britain, where he ordered the Wall, and to the German frontier, fenced with an oak palisade. In Africa, his speech reviewing the drill of the garrison at Lambaesis survives, carved in stone. Greece was showered with buildings. In Egypt his young favorite Antinous drowned in the Nile, and Hadrian's grief was made official as a new god and a new city. The army, with no wars to fight, was kept sharp by constant exercise and by the emperor's habit of turning up unannounced.

Underneath the policy was a theory, that the empire was full. The land worth taxing lay inside it, and beyond it lay only cost. So the frontiers were made visible in stone, turf and timber, as statements that expansion was over. The coinage began to celebrate the provinces by name, as a family of lands rather than a list of captures.`,
    whyItMatters: `Hadrian turned the empire from a work in progress into a finished piece. Between Augustus and Diocletian no change of policy had bigger consequences, and it was made by an emperor who never fought a war of conquest. Fixed frontiers changed how the state worked. The army became a garrison, conquest stopped paying for government, and military glory, the currency every emperor since Augustus had traded on, went out of circulation. That's partly why the Senate hated him, and why insecure successors kept reaching for small wars. But his strategic judgment held up. The shape Hadrian drew in 117 is, give or take small adjustments, the shape the empire kept for three centuries, and the lands he gave back never stopped being battlefields, which is the best evidence that he priced them correctly.`,
    control: {
      armenia: 'client',
      mesopotamia: 'rival-parthia',
      osroene: 'client',
      assyria: 'rival-parthia',
      'mesopotamia-north': 'rival-parthia',
      corduene: 'rival-parthia',
      'middle-euphrates': 'rival-parthia',
    },
    sources: [
      {
        author: 'Historia Augusta',
        work: 'Life of Hadrian',
        note: "The collection is partly fiction, but this life draws on lost earlier work, most likely Marius Maximus's biographies and perhaps Hadrian's own memoir, and is sober by comparison, though it's a generous comparison.",
      },
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "Survives in epitome. It preserves the rumor about the succession and the Senate's lasting grievance over the four executed ex-consuls.",
      },
      {
        author: 'Anthony Birley',
        work: 'Hadrian: The Restless Emperor',
      },
    ],
    connects: ['trajan-parthia-114ce', 'teutoburg-9ce', 'nerva-trajan-96ce'],
  },

  {
    id: 'hadrians-wall-122ce',
    year: 122,
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'A Frontier You Can Touch',
    headline:
      'Eighty miles of stone and turf from the Tyne to the Solway announce, in the most durable material Rome had, that the empire has stopped growing.',
    tags: ['military', 'infrastructure'],
    body: `In 122, after inspecting Britain himself, Hadrian ordered a wall built from the Tyne to the Solway. It ran for eighty Roman miles and stood about fifteen feet high in its stone sections. There was a fortlet every mile, with two turrets between each pair, full forts were later moved onto the line itself, and behind it all ran a great flat-bottomed earthwork known as the vallum. Three legions built it in about six years and signed their work with inscribed stones. Nothing so elaborate was ever built on any other Roman frontier.

As a fortification it makes little sense, and that's the clue to what it was for. The garrison lived in open forts, not up on the parapet, and there were gates through the barrier every single mile. No army defends eighty miles of curtain wall against a serious assault. It worked as a way of controlling movement, funneling everyday traffic through supervised crossings where people could be taxed, disarmed and watched, while patrols and outpost forts operated well to the north. It was a police instrument, and also a statement, visible for miles in dressed stone, about where Rome had decided to stop. The only ancient sentence about its purpose, that it 'separated the Romans from the barbarians,' comes from a biography written two centuries later.

It was one of a family of such statements, along with the oak palisade in Germany and the desert barriers called clausurae in Africa. Across the empire, the Hadrianic frontier was being made physical.`,
    whyItMatters: `An empire builds walls when it has decided its wars are now a matter of policing. The Wall made the edge of the empire physical, and so something people could think about; a soldier could actually touch the end of the Roman world. It also changed the meaning of 'barbarian' from 'not yet conquered' to 'permanently outside,' a category with a long and ugly future. And it shows how easily strategy gets misread as fear. North of the Wall, Rome stayed aggressive, kept up its patrols, and now and then expanded. The barrier was an administrative decision about where taxable civilization ended, set down in stone so that no ambitious governor could pretend he didn't know.`,
    misconception: {
      claim: "Hadrian's Wall marks the border between England and Scotland, built to keep the Scots out.",
      correction:
        "The Wall lies entirely within England, some forty miles south of the modern border at its eastern end, and it's centuries older than either England or Scotland. It worked as a customs and movement-control line, with gates every mile, on a frontier Rome patrolled far to its north, so the picture of a desperate defense against invading hordes doesn't really fit.",
    },
    control: {},
    markers: [{ type: 'founding', label: "Hadrian's Wall", at: [-2.5, 55.0] }],
    sources: [
      {
        author: 'Historia Augusta',
        work: 'Life of Hadrian',
        note: 'Gives us the only ancient statement of what the Wall was for, written more than two hundred and fifty years after the fact, in a source that makes things up freely elsewhere.',
      },
      {
        author: 'David Breeze and Brian Dobson',
        work: "Hadrian's Wall",
        note: 'The standard modern account. Its argument about how the Wall worked is built from archaeology, because no ancient writer bothered to explain it.',
      },
    ],
    connects: ['hadrian-117ce', 'britain-43ce', 'army-life-120ce'],
  },

  {
    id: 'praetor-edict-130ce',
    year: 130,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: "The Praetor's Edict Frozen at Last",
    headline:
      "Hadrian has the jurist Julianus fix the praetor's yearly edict for good, and from now on Roman law grows in the hands of professors instead of magistrates.",
    tags: ['legal'],
    body: `Around 130 Hadrian commissioned the jurist Salvius Julianus to produce a definitive text of the praetor's edict. For over four centuries each new urban praetor, the magistrate who ran the civil courts in Rome, had posted a list when he took office, setting out the legal actions and defenses he would grant that year. Most of it he inherited from his predecessors and adjusted at the edges. The venerable Twelve Tables get the fame, but this rolling document was where Roman private law lived. Contract, property, inheritance and fraud were built up one remedy at a time, as magistrate after magistrate decided which wrongs deserved an action. Julianus's consolidated version, the Edictum Perpetuum, ended that slow accumulation, and from then on change came from the emperor.

The growth moved to the jurists, a tiny profession of legal thinkers who wrote commentaries, gave opinions on real cases and argued with each other in their books. Some were licensed to answer with the emperor's authority. Gaius's Institutes, a student textbook from the 160s that survives almost whole, shows the method. You learned to reason through distinctions, between persons, things and actions, setting case against case. Memorizing statutes had little to do with it. The giants, Papinian and Ulpian, were a generation or two ahead.

Rome didn't have a comprehensive code until the very end. What it had was a method, and when Justinian's compilers built their Digest four centuries later, they put it together almost entirely from these jurists' books. That is how Roman law reached medieval Europe and, through Europe, half the legal systems on earth.`,
    whyItMatters: `Of all the things Rome left behind, roads and borders included, the most durable was a way of reasoning about obligations between strangers. The edict's history shows how Roman institutions really changed: slowly, piece by piece, in professional hands rather than by legislation, and tidied up only when an emperor wanted the growth under his own control. Hadrian's freeze looks like a technicality, but it was a constitutional change. The law-making power of the old republican magistrates, already hollowed out, passed formally to the palace, while the real intellectual authority moved to a profession the palace employed. The empire ended, and the habit of arguing from case to principle turned out to be the part nobody could sack.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    sources: [
      {
        author: 'Gaius',
        work: 'Institutes',
        note: 'A textbook for beginners, and our clearest window into classical law precisely because it simplifies things for students.',
      },
      {
        author: 'Justinian',
        work: 'Digest',
        note: 'A sixth-century compilation. Nearly everything the classical jurists wrote survives only in the excerpts its committee chose, and the committee edited them as well.',
      },
    ],
    connects: ['twelve-tables-451bce', 'hadrian-117ce'],
  },
  {
    id: 'panhellenion-131ce',
    year: 131,
    yearEnd: 132,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Athens and the Panhellenion',
    headline:
      'Hadrian finishes the temple of Olympian Zeus at Athens more than six centuries after it was begun, and makes the city the seat of a league of all the Greeks.',
    tags: ['culture', 'religious'],
    body: `No emperor gave Greece as much as Hadrian did. As a boy he was so devoted to Greek studies that people called him Graeculus, the little Greek. Before he became emperor he served as archon of Athens, its chief magistrate, and he was the first emperor to wear a full beard, a Greek philosopher's beard to most eyes, though his biographer says it hid blemishes on his face. As emperor he came back to Athens again and again, was initiated into the Mysteries at Eleusis, and built in the city on a scale it had not seen since Pericles: a library with a hundred columns, an aqueduct, a whole new quarter. An arch marked where the new quarter began, inscribed on one side "This is Athens, the old city of Theseus" and on the other "This is the city of Hadrian, and not of Theseus."

In the winter of 131 to 132 he dedicated the temple of Olympian Zeus. The tyrant Peisistratus and his sons had begun it in the sixth century BCE, a Seleucid king had paid a Roman architect to carry it on, and Sulla had taken some of its columns to Rome. Hadrian finished it, more than six hundred years after it was started, with a gold and ivory Zeus inside and statues of himself all around. At the same time he founded the Panhellenion, a league of the Greek cities of the empire with its seat at Athens. To join, a city had to prove it was Greek by descent, from Athens, Sparta or another old city, and cities from Crete, Cyrene and the coast of Asia Minor sent delegates to meet there, honor the emperor as Zeus of all the Greeks, and hold games.

It was the high point of the Greek revival under Rome. A generation later the Athenian millionaire Herodes Atticus, a consul at Rome and a tutor of the young Marcus Aurelius, gave the city a marble stadium and the concert hall below the Acropolis where plays are still staged, and Marcus paid salaries from the imperial treasury to professors of philosophy at Athens.`,
    whyItMatters: `Under Rome, being Greek had come to mean a pedigree that a city could document and an emperor could reward, and the Panhellenion shows the cities competing hard to prove theirs. It also shows how Rome now ruled the east, as a Greek-speaking empire that honored the classical past and paid for it. Hadrian's Athens is a step on the road to Constantinople. Two centuries later the capital moved to a Greek city, and the eastern half of the empire went on, in Greek, for nearly a thousand years after the west was lost.`,
    misconception: {
      claim: 'Under Roman rule Greek culture faded away.',
      correction:
        'Old Greece itself was poorer and emptier than in its great days, as Strabo and Pausanias noticed, but the Greek world was not. The cities of Asia Minor and Alexandria grew rich under the emperors, Greek was the language of the whole eastern half of the empire, and Plutarch, Epictetus, Galen and Lucian all wrote under Roman rule.',
    },
    control: {},
    spatialFocus: ['achaea', 'asia'],
    markers: [{ type: 'founding', label: 'Athens', at: [23.73, 37.97] }],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History 69.16',
        note: 'Survives in a Byzantine summary, and its one sentence on the Panhellenion is nearly all any ancient historian says about it.',
      },
      {
        author: 'Pausanias',
        work: 'Description of Greece 1.18',
        note: "Saw the finished temple and Hadrian's buildings a generation later.",
      },
      {
        author: 'Historia Augusta',
        work: 'Life of Hadrian 1, 13, 19, 26',
        note: 'The nickname, the archonship and the beard. A late and unreliable collection, though this life is one of its soberer ones.',
      },
      {
        author: 'A. J. Spawforth and S. Walker',
        work: 'The World of the Panhellenion (Journal of Roman Studies, 1985 and 1986)',
        note: 'Pieced the league together from inscriptions, since the historians barely mention it.',
      },
    ],
    connects: ['hadrian-117ce', 'sulla-athens-86bce', 'plutarch-lives-100ce'],
  },

  {
    id: 'bar-kokhba-132ce',
    year: 132,
    yearEnd: 136,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Bar Kokhba and the Erasure of Judaea',
    headline:
      "The last Jewish revolt runs a working state for three years, until Rome grinds it down village by village and then erases the province's very name.",
    tags: ['military', 'religious'],
    body: `In 132 Judaea rose for the third time in sixty-five years. Its leader was Simon bar Kosiba, whom his supporters, among them the great rabbi Akiba, hailed as 'bar Kokhba,' son of the star, a messianic title. Our sources disagree about what set it off. Dio blames Hadrian's decision to rebuild Jerusalem as a Roman colony called Aelia Capitolina, with a temple of Jupiter on the Temple Mount, while the Historia Augusta blames a ban on circumcision. Either one was combustible, and together they were explosive. The rebels overran the countryside, minted their own coins dated to 'the redemption of Israel,' and ran courts, land leases and supply depots. We have their documents, recovered from caves in the Judaean desert, including dispatches from Simon himself. They're terse and businesslike, and now and then he threatens his own commanders.

Rome's answer was to strangle the revolt slowly. Hadrian brought Julius Severus all the way from Britain, and Severus refused pitched battles. He took the strongpoints one by one and starved out the rest. Dio's tally of fifty fortresses razed, 985 villages destroyed and 580,000 dead has the suspiciously round completeness of propaganda, but the archaeology of burned villages supports the scale. The last stronghold, Betar, fell in 135. Roman losses were heavy enough that Hadrian's report to the Senate left out the customary opening, 'I and the legions are well.'

The aftermath was designed as an erasure. Jews were barred from the district of Jerusalem on pain of death, and the province was renamed Syria Palaestina, deliberately cutting the people's name off from the land. The center of Jewish life moved to Galilee and the diaspora. Out of the wreckage the rabbis rebuilt Judaism around text, law and community instead of Temple and territory. It became a religion you could carry with you, because the kind tied to one place had just been made impossible.`,
    whyItMatters: `Rome's usual response to a provincial revolt stopped at defeat, punishment and taxation. Here, and only here, it went on to attack identity, renaming a land to undo a people's claim to it. That escalation tells you how hard the problem was. An empire that genuinely tolerated almost any cult couldn't absorb a monotheism with a promised land, because the loyalty that faith demanded was exactly the kind Rome required for itself. The consequences ran in two directions for two thousand years. Judaism, cut off from Jerusalem, became rabbinic, centered on texts and hardened by life in the diaspora. Christianity watched Judaea's fate from outside after the revolt (bar Kokhba's followers had treated Christians as defectors) and finished separating itself. This is where the two religions' paths through the empire part for good.`,
    control: { judaea: 'contested' },
    markers: [{ type: 'siege', label: 'Betar', at: [35.14, 31.73] }],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'The main narrative, surviving in epitome. His casualty figures are suspiciously round, though the destruction layer the archaeologists find is real enough.',
      },
      {
        author: 'Simon bar Kosiba',
        work: 'Letters from the Judaean desert caves',
        note: 'The leader in his own words: supply orders and discipline problems, with no messianic language anywhere. The gap between his letters and his title is the whole source problem in miniature.',
      },
      {
        author: 'Eusebius',
        work: 'Ecclesiastical History',
        note: 'Hostile Christian tradition, written two centuries later. Eusebius remembers the revolt mostly for its persecution of Christians who refused to join it.',
      },
    ],
    connects: ['jerusalem-70ce', 'jewish-revolt-66ce', 'judaea-province-6ce', 'hadrian-117ce'],
  },

  {
    id: 'antoninus-138ce',
    year: 138,
    yearEnd: 161,
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Antoninus Pius: The Empire on Autopilot',
    headline:
      'Antoninus Pius reigns for twenty-three years without a war of conquest, a purge or a journey, and the least eventful reign in Roman history is his real achievement.',
    tags: ['constitutional', 'succession'],
    body: `Antoninus came to power in 138 through an arrangement made by the dying Hadrian, who adopted him on condition that he in turn adopt the teenage Marcus Aurelius and the child Lucius Verus. The succession was planned two reigns deep. He then reigned twenty-three years, longer than anyone since Augustus, without ever leaving Italy. He earned the name 'Pius' by making a resentful Senate declare the hated Hadrian a god. He governed by letter, kept taxes level, paid for disaster relief out of the fisc (the emperor's own treasury), and died leaving a reported 2.7 billion sesterces in the treasury. Judaea, garrisoned, renamed and exhausted, settled back into provincial routine.

Almost nothing happened, and the sources very nearly starve. Dio's account is thin, and the Historia Augusta's life runs to a few pages. Even a collection notorious for invention found little here worth inventing. What fills the gap is the age's portrait of itself, Aelius Aristides's speech To Rome (around 155). In it the empire is one vast city, its wars are rumors from distant edges, the sea is safe and the roads are open. He was one of the people the empire served best, of course, but the complacency is itself evidence. Nobody talks that way in interesting times.

The quiet had a cost nobody could see at the time. Beyond the Danube, peoples were reorganizing. On the near side, a whole generation of soldiers and commanders had never fought a major war, and a government tuned for routine was about to face two wars and a plague at once.`,
    whyItMatters: `This reign shows what Augustus's machine had become: a government so well established that it could run for a generation with the emperor as little more than a signature. That's a real achievement, since most ancient states couldn't survive an idle ruler, and it's why the second century glows when we look back on it. But it rested on things that were running down. The calm had been bought with Hadrian's fixed frontiers and Trajan's treasure, and the bill for all the deferred maintenance (military, financial and demographic) was handed in full to the very successors Hadrian had chosen so carefully.`,
    control: { judaea: 'provincial' },
    sources: [
      {
        author: 'Historia Augusta',
        work: 'Life of Antoninus Pius',
        note: 'How short it is tells us something. The storytellers behind the collection had nothing scandalous to work with.',
      },
      {
        author: 'Aelius Aristides',
        work: 'To Rome',
        note: "A speech of praise by one of the empire's most comfortable citizens. It's the view from the villas, and we hear nothing from the villages.",
      },
    ],
    connects: ['hadrian-117ce', 'bar-kokhba-132ce', 'nerva-trajan-96ce'],
  },

  {
    id: 'antonine-wall-142ce',
    year: 142,
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Twenty Years Further North',
    headline:
      'The new emperor moves the British frontier north to the Forth and the Clyde, gaining a cheap victory and a shorter wall that Rome holds for barely a generation.',
    tags: ['military', 'infrastructure'],
    body: `Between 139 and 142 Antoninus Pius, who never saw Britain, had its frontier moved. His governor, Lollius Urbicus, campaigned through southern Scotland and built the Antonine Wall, a turf rampart on a stone base running some forty Roman miles from the Forth to the Clyde. That's half the length of Hadrian's line, and with forts packed in roughly every two miles it had a denser garrison per mile than the older wall ever did. Hadrian's Wall was left standing but opened up. For this Antoninus took the only battlefield acclamation of his twenty-three-year reign, the formal salute to a victorious commander.

Why move a frontier that a dead emperor had only just finished? The fullest ancient explanation is a single sentence, that he conquered the Britons through his legate, so the reasoning is all modern inference. The best inference is political: a new emperor with no military record needed one victory, and Britain offered the cheapest respectable war in the empire. The shorter line made strategic sense, though the longer supply routes and the unpacified hills behind it argued the other way.

It lasted barely twenty years. In the early 160s the garrison marched back to Hadrian's line for good. Caledonia, the far north of the island, was invaded again and again and never held. Ireland, which Agricola had once claimed a single legion could take, was never even attempted. This was as far north as the tide ever ran.`,
    whyItMatters: `The two walls, twenty years and about a hundred miles apart, make a natural experiment in what frontiers were really for. On geometry alone the Forth–Clyde line was better, being shorter and so cheaper to man. Rome still went back, because frontiers ran on supply, recruitment, local politics and the garrison's roots, and none of those show up on a map. The episode also puts a price on something constitutional. Even under the most peaceable emperor Rome ever had, a ruler's legitimacy still required some military glory. Antoninus bought his at the empire's remotest edge for almost nothing. Successors in weaker positions would have to shop in far more expensive markets.`,
    misconception: {
      claim: 'Rome conquered Britain.',
      correction:
        'Most of it, yes. Rome held roughly the southern two-thirds of the island, for less than four centuries. Scotland was invaded repeatedly and never held (the Antonine advance lasted about twenty years), and Ireland was never attempted at all.',
    },
    control: { 'britannia-north': 'provincial' },
    markers: [{ type: 'founding', label: 'Antonine Wall', at: [-3.95, 55.98] }],
    sources: [
      {
        author: 'Historia Augusta',
        work: 'Life of Antoninus Pius',
        note: "A single sentence, 'he conquered the Britons through his legate Lollius Urbicus,' is the fullest ancient explanation we have.",
      },
      {
        author: 'David Breeze',
        work: 'The Antonine Wall',
        note: 'The standard account. Breeze argues for the political reading of the advance from the silence of the sources.',
      },
    ],
    connects: ['hadrians-wall-122ce', 'antoninus-138ce', 'britain-43ce'],
  },

  {
    id: 'provincial-elite-140ce',
    year: 140,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Two Provincials',
    headline:
      'For a town councilor in Gaul the empire is a career ladder, for a Syrian villager it is a tax bill and a rumor, and both lives are typical.',
    tags: ['daily-life', 'culture'],
    body: `Picture two subjects of Rome under Antoninus Pius. The first is a decurion, a town councilor, at Lugdunum. He's a Latin-speaking citizen who wears the toga on council days, one of a hundred councilors who run the city. Rank cost him an entrance fee and keeps on costing. Councilors paved streets, paid for games and endowed baths out of their own pockets, competitively, because the inscription recording the gift was the whole point. His ambitions run upward, to a priesthood of the imperial cult at the federal altar of the Three Gauls and equestrian rank for his son. Rome asks for his loyalty and his money, and pays him in status.

The second is a tenant farmer in the Orontes valley. He speaks Aramaic. The administration above him works in Greek, and the army above that in Latin, and he needs neither language. He'll never see Rome or an emperor. He meets the empire as the census registrar, the tax paid in grain, a requisitioned mule, and soldiers on the road, who were enough of a menace that petitions against their demands survive from villages like his. He lives by local custom and the farming year, and the authorities he answers to are the village elders and the temple.

Both men are the empire working as it was designed to. Rome governed sixty million people with a few hundred senior officials by renting local elites. Towns ran themselves, and their councils collected the taxes and were personally liable for any shortfall, a detail that would matter enormously later on. Below that thin crust most of life stayed local, and Rome asked remarkably little of it: cash, calm, and no rival loyalties.`,
    whyItMatters: `The empire was less a state in our sense than a system of subcontracted rule, and that one fact explains both why it lasted and how shallow it was. It lasted because winning over ambitious local elites made every provincial notable an investor in Roman order, and that's how one city ruled the Mediterranean without a huge bureaucracy or a police force. It was shallow because Romanization, the taking up of Roman language and habits, was a game elites played for prizes, and it thinned out quickly below the council class and outside the towns. Keep both lives in mind and later history becomes clearer. The part that could flourish, decay or fall was the crust of councils, careers and cities. The village underneath would outlast the empire and barely notice.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['gallia-lugdunensis', 'syria'],
    sources: [
      {
        author: 'Greg Woolf',
        work: 'Becoming Roman',
        note: 'Argues that Gallic elites Romanized themselves, competing with each other for local advantage. On his reading Rome offered the prizes and never needed to apply pressure.',
      },
      {
        author: 'Anonymous',
        work: 'Municipal benefaction inscriptions (CIL XIII)',
        note: 'The councilor class wrote its own record in stone, and those inscriptions are boasts more than documents. The villager left no record at all, which tells us something too.',
      },
    ],
    connects: ['romanization-west-75ce', 'imperial-cult-12bce', 'client-patron-460bce'],
  },

  {
    id: 'mystery-religions-150ce',
    year: 150,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Religions of Choice',
    headline:
      'Alongside the civic cults, the initiatory religions of Isis, Mithras and the Great Mother offer membership, meaning and a personal stake in the afterlife, which the state never did.',
    tags: ['religious'],
    body: `Roman civic religion was a contract carried out in public. Magistrates sacrificed on the community's behalf, correct ritual mattered more than inner belief, and in return the state could expect harvests, victories and the gods' goodwill. None of it was personal. By the second century, religions of a different shape were flourishing alongside it, cults you joined as an individual, by choice and initiation. Isis offered professional clergy, daily services and rebirth. Mithras was worshipped only by men, in cave-like chapels, and his cult was organized in seven grades and favored by soldiers, customs officers and imperial slaves. The Great Mother had been brought to Rome back in 204 BCE. And you could belong to several at once: an initiate of Isis still sacrificed to the civic gods. None of the cults on offer demanded exclusive loyalty, except one that was still too small to notice.

What the mysteries offered, in cities full of strangers, was belonging and drama. There were small congregations that knew your name, and the ritual itself. Apuleius's narrator describes his Isis initiation as approaching the boundary of death and seeing the sun at midnight, and then says he can say no more. There were shared meals, burial, and a ladder of spiritual rank open to men who would never hold civic office. The empire created the demand: soldiers, traders and freedmen far from their ancestral altars needed gods that traveled.

The mysteries filled a niche inside the civic system and posed no threat to it. But the niche itself, religion that was personal, chosen and focused on salvation, was new at this scale, and mapping it explains the era's most important newcomer better than any persecution story can.`,
    whyItMatters: `The mysteries show a real change in what people wanted from religion. Moving around the empire created a demand for an identity you chose, and civic religion, tied to place and ancestry, couldn't meet it. That demand is the key to what came next. Christianity grew inside exactly this niche, competing with the mysteries but with one feature none of them had: it demanded exclusive loyalty. That turned membership into identity, and it meant every convert stayed a convert. The comparison also clears away a misleading picture of 'paganism' as a single thing that Christianity fought and beat. It was really a loose collection of civic duties and optional devotions, which is why it had no way of fighting back.`,
    misconception: {
      claim: "Mithraism was Christianity's great rival and nearly became the world religion instead.",
      correction:
        "It's a romantic idea, and an old one, but a mithraeum, the cult's chapel, held only a few dozen people. The cult shut out women, half the population, looked for no converts and saw no conflict with the civic gods, so it could never have replaced anything, and it never tried. The famous line that the world came within a hair of being Mithraist is a nineteenth-century flourish with no evidence behind it.",
    },
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium', 'aegyptus', 'syria'],
    sources: [
      {
        author: 'Apuleius',
        work: 'Metamorphoses (The Golden Ass)',
        note: "A novel. Our fullest insider account of an initiation comes wrapped in fiction and comic irony, and the narrator swears he's leaving the secrets out.",
      },
      {
        author: 'Mary Beard, John North, and Simon Price',
        work: 'Religions of Rome',
        note: "Takes apart the old picture of 'oriental cults' answering a spiritual crisis in paganism. That crisis, they argue, is mostly a modern projection.",
      },
    ],
    connects: ['state-cult-400bce', 'imperial-cult-12bce', 'freedmen-class-65ce'],
  },

  {
    id: 'parthian-war-161ce',
    year: 161,
    yearEnd: 166,
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: "Verus's Parthian War",
    headline:
      'Rome wins its most complete victory over Parthia, and the returning army carries home in its baggage the worst enemy the empire ever imported.',
    tags: ['military'],
    body: `In 161, just as Marcus Aurelius and Lucius Verus began the first joint reign in Roman history, Parthia for once struck first. King Vologases IV invaded Armenia and installed his own candidate, then wiped out a legion at Elegeia, where the governor of Cappadocia died with it, and raided Syria. Marcus sent his co-emperor east. Verus presided from Antioch while the professionals did the fighting. Statius Priscus stormed into Armenia and took its capital in 163, and Avidius Cassius led the main army down the Euphrates. In 165–166 Cassius sacked both Seleucia and Ctesiphon and burned the Parthian palace.

Seleucia was a Greek-speaking city of hundreds of thousands, and it had opened its gates. It was sacked anyway, and people at the time flinched at that. Later moralists made the plague its punishment. The story went that a soldier opened a golden casket in the temple of Apollo and let the pestilence out. The actual disease came home with the army, along the roads, in 166.

Verus celebrated a triumph alongside Marcus in 166, loaded with victory titles. The Historia Augusta paints him as a wastrel who partied through a war his generals won. That's senatorial gossip, though the generals certainly did win it. On its own terms the result was the best Rome ever achieved against Parthia. The enemy capital was burned, Armenia was restored, and the frontier was nudged permanently forward to footholds like Dura-Europos on the middle Euphrates.`,
    whyItMatters: `The war shows Trajan's pattern repeating itself. Parthia could always be beaten and never removed, and even total victory bought only a few border towns. The war's real historical weight, though, was biological. The roads, garrisons and grain fleets that made the empire one market also made it one pool of disease, and within two years a campaign in Mesopotamia had become a demographic event from the Nile to the Rhine. The experiment with two emperors mattered too. Marcus and Verus showed that the empire could be run by two Augusti, two senior emperors, at once, and the precedent was filed away until the state's problems outgrew one man again.`,
    // what the war kept: Dura-Europos and the middle Euphrates, Roman from 165 until Shapur took
    // Dura in 256. Edessa's king came back as Rome's client, and Nisibis stayed Parthian
    control: { 'middle-euphrates': 'provincial' },
    sources: [
      {
        author: 'Lucian',
        work: 'How to Write History',
        note: 'A satire on the flattering instant histories this war produced, which tells us the propaganda was thick enough to be worth mocking.',
      },
      {
        author: 'Historia Augusta',
        work: 'Life of Lucius Verus',
        note: "Hostile gossip about Verus's winters in Antioch, though even this source concedes the war was won.",
      },
    ],
    connects: ['trajan-parthia-114ce', 'hadrian-117ce', 'antoninus-138ce'],
  },

  {
    id: 'antonine-plague-165ce',
    year: 165,
    yearEnd: 180,
    era: 'principate',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Antonine Plague',
    headline:
      'A pestilence from the Parthian war travels at the speed of Roman roads and shipping, and the state that meets the next century is a demographically different empire.',
    tags: ['social', 'economic'],
    body: `In 165–166 a disease new to the Mediterranean appeared in the army in Mesopotamia and came home with it. The physician Galen, who treated it and left Rome in 166 to get away from it, recorded its course. First came a fever, then a black rash of pustules that dried into scabs over about two weeks. It was most likely an ancestor of smallpox, though a diagnosis made at this distance can never be certain. Within two years it had spread from Egypt to the Rhine. It came back in waves for fifteen years and more, and during a later outbreak Dio reports two thousand deaths a day in Rome alone. Modern estimates of the death toll run from a few percent of the empire's population to a quarter of it. Even the low end means millions of people, the deadliest single event in Mediterranean history up to that time. People living through it had no name for it. Galen calls it 'the great plague.'

The plague took the shape of the empire. For three centuries Rome had been building connections: roads engineered for speed in all weather, grain fleets on schedules, garrisons rotating between frontiers, and crowded cities linked to one another. Together they made, for the first time, one continuous pool of disease from the Clyde to the Nile, full of people who had never met this pathogen. Army camps were perfect incubators, and the epidemic reached the recruiting grounds at exactly the moment the Danube frontier began to give way.

The traces it left are administrative, and that's how we know it went deep. Tax registers from Egypt show villages losing a third of their taxpayers or emptying altogether, and the scribes' categories are 'dead' and 'fled.' At Soknopaiou Nesos in the Fayum, a register from a single later winter records a third of the adult men dying in two months. Recruitment was so strained that Marcus enrolled slaves, gladiators and city policemen. The silver coinage was quietly thinned to pay for war on a shrunken tax base. Building inscriptions, a good rough measure of how much a town had to spare, dip across the west. None of this adds up to a death toll, and the minimalist historians are right that ancient rhetoric exaggerates. But the strain shows up in exactly the dull documents that don't exaggerate.

The empire survived the wound, and populations do rebuild, but that takes generations, far longer than any budget cycle. What changed was the margin. A state whose taxes, rents and legions all came, in the end, from human bodies had lost a substantial share of those bodies in two years. Every institution that depended on them, from the army's manpower to the cities' finances and the currency, now ran closer to the edge, and that is where the next shock would find it.`,
    whyItMatters: `Ask when the good times ended for Rome and popular history usually points to a bad emperor. I think the better answer is a virus. Ancient states ran on people, as taxpayers, tenants and recruits, so a sudden wave of deaths cut into everything at once. Revenue, rents and the army's manpower all fell in the same two years, and there was no policy that could answer it. In terms of population, the crisis of the third century begins here, even though the politics held for another generation, because thinner margins turned survivable problems into cascading ones. The plague also teaches us something about evidence. Our narrative sources give it a few sentences while the tax rolls are full of it, which is a standing reminder that ancient historians wrote about what interested them, and that wasn't always what mattered.`,
    control: {},
    spatialFocus: ['mesopotamia', 'latium'],
    sources: [
      {
        author: 'Galen',
        work: 'Clinical notices scattered across his works',
        note: 'An eyewitness physician who recorded symptoms. He kept no statistics, so every figure for the death toll is a modern inference from tax rolls and papyri.',
      },
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'Gives a later outbreak two sentences. Ancient narrative history had no category for pandemics, which is why this event was underrated for centuries.',
      },
      {
        author: 'Kyle Harper',
        work: 'The Fate of Rome',
        note: 'The maximalist case, which makes disease and climate prime movers of Roman history. His critics think he pushes thin evidence hard, and the argument is still very much alive.',
      },
    ],
    connects: ['parthian-war-161ce', 'annona-fleet-30ce', 'roads-italy-220bce'],
  },

  {
    id: 'christian-growth-170ce',
    year: 170,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Compound Interest: Christianity Before Constantine',
    headline:
      'With no mass conversions and few martyrs, a small cult grows a few percent a year through households, women and charity until the arithmetic makes it enormous.',
    tags: ['religious', 'social'],
    body: `Around 170, Christians were perhaps one Roman in several hundred, invisible in most places and concentrated in the Greek-speaking cities of the east. Instead of preaching to crowds, they grew by conversion along existing ties: a household following its converted head, spouses, fellow tradesmen, networks of patrons. The converts we can see are mostly modest town people (artisans, traders and householders), with women strikingly prominent. The pagan critic Celsus sneered that the movement recruited wool-workers, cobblers, women and children, and without meaning to he filed the best demographic report we have.

Three things did the compounding. The first was exclusivity. Joining meant leaving the civic gods, a high cost that bought high commitment, and none of the mystery cults asked for that much or held on to people so well. The second was charity run as an institution, supporting widows, orphans, prisoners and the sick, including nursing through epidemics when others fled. It was visible and practical, and it won converts. The third was an identity bigger than any one city. Letters, traveling teachers and shared scriptures rode Roman roads and the Greek language, so a Christian arriving in a strange city found people already obliged to him.

Before 250, persecution was real but local and sporadic. Pliny, governing Bithynia around 112, had to ask Trajan what the crime even was. The emperor told him to punish those who were denounced, to seek no one out and to accept no anonymous accusations, and that set the tone for a century. Martyrdoms were remembered and retold far beyond their number, and the memory did more work than the dying.`,
    whyItMatters: `You don't need a miracle or a bloodbath to explain this growth. A few percent a year, compounded over two and a half centuries, turns a house-church into millions. What matters is the shape of the growth. Because it spread through households and institutions instead of crowds, Christianity built structure as it grew, with funds, offices, bishops and networks of letters. When an emperor finally converted, he found an organization ready to be joined to power, the only empire-wide institution apart from the Roman state itself. That inheritance was compounding here, a century and a half ahead of time, in rooms our narrative sources never thought worth describing.`,
    misconception: {
      claim: 'Christianity spread because of relentless Roman persecution, or as a movement of slaves and the destitute.',
      correction:
        'Both are understandable guesses, but empire-wide persecution only began in 250 CE, and before that enforcement was local, rare and often reluctant. The converts we can actually see are mostly modest tradespeople and householders in the towns, with women prominent, which looks nothing like a slave uprising. Steady compounding through families and networks did the work, and no drama was needed.',
    },
    control: {},
    nonTerritorial: true,
    spatialFocus: ['asia', 'syria', 'aegyptus'],
    sources: [
      {
        author: 'Pliny the Younger',
        work: 'Letters 10.96–97',
        note: "A governor genuinely unsure what the crime is, and an emperor telling him not to go looking for it. It may be the empire's best-documented shrug.",
      },
      {
        author: 'Celsus',
        work: 'The True Word (preserved in Origen, Against Celsus)',
        note: 'A hostile pamphlet that survives only inside the reply written against it. Its sneers at wool-workers and women are the nearest thing we have to a census.',
      },
      {
        author: 'Rodney Stark',
        work: 'The Rise of Christianity',
        note: "A sociologist's arithmetic rather than ancient data. His model shows the growth was possible without mass conversion, though it can't show that it happened this way.",
      },
    ],
    connects: ['fire-64ce', 'jerusalem-70ce', 'mystery-religions-150ce'],
  },

  {
    id: 'marcomannic-166ce',
    year: 166,
    yearEnd: 180,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Germans at Aquileia',
    headline:
      'For the first time in nearly three centuries a foreign army stands in Italy, and the philosopher-emperor spends his last fourteen years in a camp on the Danube.',
    tags: ['military'],
    body: `In 166–167, with the eastern army still marching home and the plague running ahead of it, the middle Danube gave way. Raiders crossed into Pannonia, and then, around 170, came the real invasion. The Marcomanni and Quadi cut up a Roman force, crossed the Julian Alps, destroyed Opitergium and laid siege to Aquileia. They were the first foreign enemy on Italian soil since the Cimbri and Teutones, nearly three centuries before. In the same years other peoples raided down through the Balkans as far as Eleusis, outside Athens. What really shook Rome was the pattern. The pressure came all along the river at once, from tribes Rome had subsidized for generations, and they in turn were being pushed by movements deeper in the interior that Rome could sense but couldn't see.

Marcus Aurelius answered by mobilizing everything a stretched state had. Two new legions were raised in Italy, and slaves, gladiators and police were enrolled. Rather than raise taxes in the middle of a plague, he had the palace treasures auctioned in the Forum for two months. Some defeated bands were settled inside the empire as farmers and recruits, a policy with a long future, although after one group rose up at Ravenna, Marcus stopped settling them in Italy itself. Early in the reign Rome had also cut its losses at the far end of the empire, giving up the Antonine Wall for good and sending the British garrison back to Hadrian's line.

The emperor spent most of the rest of his reign on the river, with his headquarters at Carnuntum and Sirmium, grinding the tribes into submission. In 175 he was interrupted by the eastern revolt of Avidius Cassius, who had been proclaimed emperor on a false report of Marcus's death. A centurion murdered Cassius within three months. By 180 the Marcomanni and Quadi had been beaten into treaties and Roman garrisons stood across the Danube. The biographer claims Marcus meant to create two new provinces, Marcomannia and Sarmatia, though historians still argue about that. In between the staff work he wrote private notes to himself, in Greek. We know them as the Meditations, and they never mention a single battle.`,
    whyItMatters: `The Marcomannic wars were a dress rehearsal for the third century. Wars on two frontiers at once, plague and financial strain made exactly the combination that would hit the empire in 235–284, but this time the state was still strong enough to win. The lasting changes mattered more than the victory. The Danube replaced the Rhine as the empire's most important frontier and stayed that way for the rest of its history. Settling defeated barbarians inside the frontier as soldiers and farmers turned from a stopgap into a policy. And the emperor's job changed, from a civil magistrate in Rome to a field commander living where the army lived. Marcus was the last emperor who felt that as a sacrifice; after him it was simply what the office meant.`,
    control: { pannonia: 'contested', noricum: 'contested', 'britannia-north': 'lost' },
    markers: [{ type: 'siege', label: 'Aquileia', at: [13.37, 45.77] }],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "Survives in epitome. It already includes the 'rain miracle' that saved a legion, which pagans credited to an Egyptian magician and Christians to Christian prayers, so the miracle was being argued over as it happened.",
      },
      {
        author: 'Marcus Aurelius',
        work: 'Meditations',
        note: "The war's most famous document has no war in it. It's a private spiritual exercise rather than a diary, and using it as history is a bit like reconstructing a battle from the chaplain's prayers.",
      },
      {
        author: 'Historia Augusta',
        work: 'Life of Marcus Aurelius',
        note: 'The source of the Marcomannia-province claim, which may have been invented after the fact. The collection makes things up freely.',
      },
    ],
    connects: ['antonine-plague-165ce', 'danube-frontier-16bce', 'antonine-wall-142ce'],
  },

  {
    id: 'marcus-death-180ce',
    year: 180,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Marcus Dies, Commodus Chooses Rome',
    headline:
      "The last of the adoptive emperors is succeeded by his eighteen-year-old son, which shows that the celebrated 'principle' was only ever the absence of sons.",
    tags: ['succession'],
    body: `Marcus Aurelius died on 17 March 180, aged fifty-eight, in camp on the Danube, possibly of the plague that was still circling his armies. The sources disagree on whether it was at Vindobona or Sirmium. The succession had been settled for years. His son Commodus was the one boy to survive out of about fourteen children. He was made Caesar, the heir's title, at five, and full co-Augustus at sixteen, and he was the first Roman emperor ever born to a reigning one. Within months the new emperor made terms with the Marcomanni and Quadi, with subsidies, levies and a cleared strip along the bank. He dropped any thought of new provinces across the Danube and went home to Rome and a triumph. The Danube provinces settled back into garrison routine.

People at the time were divided about the peace, and historians still are. Was it the sensible end of a commitment nobody could win, or the throwing away of a conquest that was nearly complete? Dio, who lived through what came next, chose an image that became the epitaph for the whole era: the empire passing from a kingdom of gold to one of iron and rust.

The deeper reckoning was about the dynasty. Nerva, Trajan, Hadrian and Antoninus had each adopted an heir, and none of them had a surviving son to pass over. Marcus was the first of the five to face the real choice, and no Roman emperor ever safely set aside a legitimate adult son, because a displaced heir was a civil war waiting to happen. He gave Commodus the best tutors alive and a decade of apprenticeship, and named him. It was biology that ended the experiment, though philosophy got the blame.`,
    whyItMatters: `The year 180 shows what the second century's stability had really rested on, which was a run of childlessness managed by capable men, with no institution behind it. As soon as the dynastic lottery produced a legitimate son, the celebrated adoptive 'system' vanished without anyone breaking it. There had never been a system, only Augustus's old unsolved problem enjoying eighty years of good luck. Gibbon called this the end of the happiest age in human history. I'd put it a little differently: what 180 revealed was that the happiness had no mechanism behind it. The next contested succession would be settled, like every one after it, by the Guard and the armies, and the price of the throne would now be spoken out loud.`,
    misconception: {
      claim: "The Five Good Emperors chose the best man on principle, and Marcus Aurelius betrayed the system by naming his son.",
      correction:
        "It's how the story is usually told, but none of the first four had a surviving son to pass over, so adoption was necessity dressed up as virtue. Marcus was the first who faced the real choice, and passing over a legitimate adult heir would have left a rallying point for civil war. What ended in 180 was a lucky streak, and there was never a system for him to betray.",
    },
    control: { pannonia: 'provincial', noricum: 'provincial' },
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: "A senator who lived under Commodus, so an eyewitness, but one with scores to settle. 'Iron and rust' is his verdict, and we shouldn't mistake it for a neutral measurement.",
      },
      {
        author: 'Herodian',
        work: 'History of the Empire from the Death of Marcus',
        note: 'Starts his whole history at this moment so that everything after it reads as decline. Choosing where to begin is itself an argument.',
      },
    ],
    connects: ['augustus-dies-14ce', 'nerva-trajan-96ce', 'marcomannic-166ce', 'antonine-plague-165ce'],
  },
];
