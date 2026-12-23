// 325-395 CE, Nicaea to Theodosius

import type { RomeEvent } from '../../types';

export const DOMINATE_B_EVENTS: RomeEvent[] = [
  {
    id: 'nicaea-325ce',
    year: 325,
    era: 'dominate',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Council of Nicaea',
    headline:
      "Constantine summons every bishop in the empire to a lakeside palace at the state's expense, presides in purple, and turns a theological formula into a tool of government.",
    tags: ['religious', 'constitutional'],
    body: `In the summer of 325 Constantine brought some 250 to 300 bishops together at Nicaea in Bithynia. Their travel was paid for on the imperial post, the network of roads and relay stations built for armies and tax collectors, and he had called them there to settle a dispute that was tearing apart the church he had legalized twelve years earlier. Arius, a presbyter, or priest, of Alexandria, taught that the Son of God was a created being. As he put it, "there was when he was not." His own bishop had condemned him, and the quarrel had split congregations across the Greek east. Constantine opened the council in person, robed in purple and gold. He urged the bishops toward harmony and steered them to a creed declaring the Son homoousios, "of one substance," with the Father. All but a handful signed. Arius and two holdouts were sent into exile by imperial order, so the state was now enforcing a doctrine of the church.

The awkward part was the winning word itself. Homoousios appears nowhere in scripture. The emperor's circle pressed it on the council, above all his adviser on church matters, Ossius of Corduba, and they did so precisely because it was a formula Arius couldn't sign. The council also cut the date of Easter loose from the Jewish calendar and issued twenty canons of church discipline. Constantine's own letters show that he cared much less about the metaphysics than about a united church praying for a united empire. He called the underlying question a trifle, unworthy of so much quarreling.

He never got that unity. Within a few years Constantine had recalled Arius and exiled Athanasius, the fiercest champion of Nicaea, and on his deathbed in 337 he was baptized by Eusebius of Nicomedia, a bishop of the anti-Nicene party. His son Constantius II backed compromise creeds, and the dispute ran on for the rest of the century. Looking further ahead, one consequence mattered more than any council. The missionary Ulfilas converted the Goths beyond the Danube to the non-Nicene form of the faith, so when the Goths later came into the empire they arrived as foreigners and also, by the standard of 325, as heretics.`,
    whyItMatters: `In the long run the precedent mattered more than the theology. An emperor had summoned the church, paid its way, sat at the center of its debates and enforced its conclusions with exile, and the bishops, only three years after the last persecution, accepted every part of that. From Nicaea on, orthodoxy was a category of imperial law, and arguments over doctrine were a kind of politics with the state as referee. You can follow that pattern through Constantinople in 381, Chalcedon in 451 and a thousand years of the eastern empire. The church gained the machinery of the state, and the price was that its arguments would now be settled, or inflamed, by whoever wore the purple.`,
    misconception: {
      claim: 'The Council of Nicaea decided which books would be in the Bible.',
      correction:
        "The canon of the Bible was never on the agenda, and the story that the council settled it is a modern myth. Nicaea dealt with Arius's teaching about the Son, the date of Easter and church discipline. The canon of scripture took shape gradually over centuries; the closest thing to a decisive list, Athanasius's festal letter naming the 27 New Testament books, came in 367, and no ecumenical council of antiquity ever fixed it.",
    },
    control: {},
    markers: [{ type: 'political', label: 'Nicaea', at: [29.72, 40.43] }],
    sources: [
      {
        author: 'Eusebius',
        work: 'Life of Constantine',
        note: "A bishop's admiring portrait of his patron, written just after the emperor's death. It shows the council as pious harmony and smooths away the arm-twisting.",
      },
      {
        author: 'Socrates Scholasticus',
        work: 'Ecclesiastical History',
        note: 'He wrote a century later and drew on earlier accounts that are now lost.',
      },
      { author: 'Peter Brown', work: 'The Rise of Western Christendom' },
    ],
    connects: ['constantine-sole-324ce', 'milan-313ce', 'christian-growth-170ce'],
  },

  {
    id: 'constantinople-330ce',
    year: 330,
    era: 'dominate',
    weight: 3,
    reliability: 'well-attested',
    title: 'Constantinople Founded',
    headline:
      'Constantine turns the Greek town of Byzantium into a second Rome on the Bosporus, supplied by sea, near both dangerous frontiers, and placed to outlive the west by a thousand years.',
    tags: ['infrastructure', 'constitutional'],
    body: `On 11 May 330 Constantine dedicated his new capital on the site of Byzantium, an old Greek town on the European shore of the Bosporus. He had chosen the spot in 324, after crushing Licinius in battles fought almost within sight of it, and for six years he built at a furious pace. He put up a land wall enclosing several times the area of the old town, an enlarged hippodrome joined to a new imperial palace, a forum with a porphyry column carrying his own statue, and a senate house for a senate of his own creation. Officially the city was New Rome, but everyone called it Constantinople, Constantine's city. To feed it, the grain fleet of Egypt, which had supplied Rome for three and a half centuries, was sent to the Bosporus instead.

The site was an administrator's choice, and there was nothing sentimental about it. It was a peninsula with sea on two sides, so it needed only one short land wall. It commanded the crossing between Europe and Asia and every ship moving between the Black Sea and the Mediterranean. And it lay within reach of both the lower Danube and the road to the Persian frontier, the two fronts that swallowed up the late Roman army. In choosing it, Constantine was carrying an existing drift a step further, onto better ground. Emperors had already been moving closer to their work. Diocletian had ruled from Nicomedia, sixty miles away, and the working capitals of the tetrarchs (Trier, Milan, Sirmium and Nicomedia) followed the frontiers rather than the Forum.

On paper Rome lost nothing. It kept its senate, its prefect, its grain dole from Africa and its prestige. In fact it lost the emperors, who simply stopped coming except as tourists; when Constantius II finally visited in 357, he gaped at the monuments like any provincial. Constantinople's new senators ranked below Rome's at first, and within two generations they were equals. By then the city had grown from a modest town toward a population in the hundreds of thousands, with everything a population like that brings: preachers, mobs, dockworkers and the chariot factions of the hippodrome.

Later legend made the founding a purely Christian act. The truth was mixed, like the man himself. Churches were begun, but the dedication included traditional rites, the city received a Tyche (a pagan guardian goddess), and the statue on the porphyry column showed Constantine wearing the radiate crown of the sun god. What the city really lacked was old temples with old priesthoods. Unlike Rome, it had no ancient cult holding ground, and within a century it read as the Christian capital it had perhaps been meant to become all along.`,
    whyItMatters: `This is the decision that decides 476. When the west collapsed, the empire survived because its center of gravity had moved to a place that couldn't be starved or stormed. It was supplied by sea and walled on its one land approach (impregnably so after 413), it sat on the toll gate between two seas, and it was close enough to manage both the Danube and Persia. The eastern government could lose a field army, as it did at Adrianople, and buy time behind the walls. The western government had no anchor like that, only Ravenna, which protected the court and nothing else. In 330 the empire was still one state, but Constantine had given one half of it a capital that couldn't be killed, and that half was still calling itself Rome in 1453.`,
    misconception: {
      claim: 'Constantine moved the capital, abandoned Rome, and split the empire.',
      correction:
        "Rome hadn't been the emperors' working residence for decades. Diocletian ruled from Nicomedia and visited Rome perhaps once. Constantinople took Nicomedia's place as the eastern seat, Rome kept its senate and privileges, and the empire stayed one state under one law; the split into two courts came sixty-five years later, and even that was an administrative arrangement rather than a secession.",
    },
    control: {},
    markers: [{ type: 'founding', label: 'Constantinople', at: [28.98, 41.01] }],
    sources: [
      {
        author: 'Eusebius',
        work: 'Life of Constantine',
        note: 'He presents the founding as a wholly Christian act, though the dedication ceremonies were more traditional than he lets on.',
      },
      {
        author: 'Zosimus',
        work: 'New History',
        note: "A pagan historian writing around 500 who blamed Constantine for the empire's decline. He's hostile to everything about the man, his city included.",
      },
      { author: 'Averil Cameron', work: 'The Later Roman Empire' },
    ],
    connects: ['constantine-sole-324ce', 'tetrarchy-293ce', 'milvian-312ce'],
  },

  {
    id: 'constantine-sons-337ce',
    year: 337,
    yearEnd: 353,
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Sons of Constantine',
    headline:
      'Constantine dies with three heirs and no plan, the army murders the wider family, the brothers fight, and sixteen years later only Constantius II is left.',
    tags: ['succession', 'military'],
    body: `Constantine died in May 337 and left the empire to three sons, Constantine II, Constantius II and Constans, without ranking them or providing for anyone else. The army settled the matter in its own way. Within months, soldiers in Constantinople massacred nearly every male relative outside the direct line. Two of Constantine's half-brothers and seven nephews died, and people at the time blamed Constantius II, who was on the spot and gained the most. Two small boys from the doomed branch were spared, Gallus and Julian, and the younger of them would remember. The three brothers then divided the empire, and that arrangement lasted three years. In 340 Constantine II invaded Italy, which belonged to his brother Constans, and was killed at Aquileia. In 350 the usurper Magnentius killed Constans in Gaul. Constantius II broke Magnentius at Mursa in 351, in a battle so murderous that people said it had gutted the empire's veteran field armies, and by 353 he ruled the whole empire alone.

Rule by blood had done exactly what it always did. Diocletian's tetrarchy had tried choosing successors by appointment and merit. Constantine went back to blood, and blood produced a family massacre and two civil wars within sixteen years. Yet the massacre also shows how strong the dynasty's hold was. The soldiers killed every possible claimant who wasn't descended from Constantine because the armies would follow no one else, and that loyalty was something Magnentius, for all his victories, could never manufacture.`,
    whyItMatters: `The empire's oldest structural flaw was that it had no legal mechanism for succession, and the flaw survived every reinvention of the office while its cost kept mounting. Mursa killed more trained Roman soldiers than most frontier disasters, in a war that decided nothing except which of Constantine's sons collected the inheritance, and in the decades that followed those veterans weren't standing on the Rhine or the Danube. All through the fourth century, an empire that could still beat any outside enemy kept spending its best armies on itself, and every succession was a throw of the dice with the frontiers as the stake.`,
    control: {},
    sources: [
      {
        author: 'Julian',
        work: 'Letter to the Athenians',
        note: "The surviving nephew's own account, written while he was justifying his revolt against Constantius, so it's an accusation and should be read as one.",
      },
      { author: 'Eutropius', work: 'Breviarium' },
    ],
    connects: ['constantine-sole-324ce', 'tetrarchy-293ce', 'augustus-dies-14ce'],
  },

  {
    id: 'bishops-elite-350ce',
    year: 350,
    dateNote: 'c.',
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Bishops Become the Urban Elite',
    headline:
      'As town councils buckle under taxes and obligations, the bishop, with money, a court, food and God on his side, becomes the most powerful man in most Roman cities.',
    tags: ['religious', 'social'],
    body: `By the middle of the fourth century, power in the Roman city was flowing toward a new office. A bishop controlled church wealth swollen by imperial grants and private legacies. He fed the registered widows, orphans and poor from the church's stores. He judged lawsuits in a church court whose rulings Constantine had made legally binding, and it was faster and cheaper than the governor's. And he could plead with officials on his city's behalf as its recognized spokesman. Clergy were exempt from curial obligations, the crushing civic duties that town councilors owed, and the councils complained bitterly of decurions (the councilors themselves) escaping into ordination. In a great see such as Carthage, Antioch or Alexandria, the bishop commanded crowds bigger than any governor could raise, and no governor wanted to face them.

Something older was being put to new use. The great men of the classical city had shown their generosity through games, baths and feasts for their fellow citizens. The bishop turned that display toward people the old civic ideals had never counted at all, the destitute, who now counted simply because they were poor. "Love of the poor" became the public virtue, and its monuments were granaries and hostels; Basil built a whole charitable complex outside Caesarea that people at the time described as a new city. The mechanics, though, were the oldest in Rome: patron and clients, favors down and loyalty up, with the crowd at the church door as the new clientele. Within a generation Ambrose of Milan would use that leverage on emperors themselves.`,
    whyItMatters: `When the western state dissolved in the fifth century, its cities fell to their bishops, who already ran the food, the courts, the buildings and the loyalties. The medieval bishop's city, and in the end the papacy, carried on the late Roman municipal order under another name. That goes a long way toward explaining how Christianity survived Rome. When everything else stopped working, the church was the one institution in the city that still had money and staff, and that people still trusted.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['africa-proconsularis', 'syria', 'asia'],
    sources: [
      {
        author: 'John Chrysostom',
        work: 'Homilies',
        note: "The Antioch preacher's figures for the church's poor rolls are an insider's claims, made while he was asking for money.",
      },
      { author: 'Peter Brown', work: 'Power and Persuasion in Late Antiquity' },
    ],
    connects: ['milan-313ce', 'christian-growth-170ce', 'client-patron-460bce'],
  },

  {
    id: 'monasticism-360ce',
    year: 360,
    dateNote: 'c.',
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Desert Alternative',
    headline:
      'Egyptian farmers and Syrian villagers walk out of the ancient city into the desert, and their refusal becomes the most admired way of life in the empire.',
    tags: ['religious'],
    body: `By the 360s the deserts of Egypt held thousands of monks, and their fame had spread across the empire. The great example was Antony, a Coptic farmer who around 270 had given away his land and gone off into the wilderness, and who died in 356 at a reported hundred and five. Athanasius's Life of Antony, written within a year or two of his death and quickly translated into Latin, became one of the runaway bestsellers of antiquity. Thirty years later Augustine heard the story told in Milan, and he dated his own crisis of conversion to hearing it. Alongside the hermits, something more organized was growing. From the 320s Pachomius built walled communal monasteries along the Nile, whole villages of monks with rules, wardens and work rosters, while Syria developed its own tradition of spectacular individual austerity. Ancient writers inflated the head counts, but the scale was real, and nothing like it had existed before.

The monk gave up comfort, and he also gave up the ancient city itself: marriage, property, the tax rolls, the curial burdens, the whole machinery of civic obligation. With the persecutions over, the martyr's crown was out of reach, and ascetic discipline took its place as the heroic way to live the faith. The desert didn't stay out of politics for long. Pilgrims came to the holy man to settle their disputes and to find a patron who stood outside every official hierarchy, bishops recruited monks as allies and enforcers, and by the end of the century monks were putting their muscle into demolishing temples in Syria and Egypt.`,
    whyItMatters: `Monasticism looks like withdrawal from the world, yet it worked as a form of power. It was a parallel society with its own economy, discipline and prestige, loyal to the church rather than to the city, and its institutions outlasted the empire that watched them form. When western cities shrank and the tax state vanished, the monastery was the Roman institution that kept working. It fed itself, its monks could read and write, and it was governed by a written constitution. Nearly everything ancient that reached the Middle Ages in the west was copied inside one. It's a lovely irony that the men who walked out of the ancient world ended up carrying it.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['aegyptus', 'syria'],
    sources: [
      {
        author: 'Athanasius',
        work: 'Life of Antony',
        note: "The hagiography, or saint's life, that invented the genre. Its Antony is also a weapon in Athanasius's doctrinal wars, so the biography should be read as advocacy.",
      },
      { author: 'Peter Brown', work: 'The Body and Society' },
    ],
    connects: ['great-persecution-303ce', 'christian-growth-170ce', 'bishops-elite-350ce'],
  },

  {
    id: 'julian-361ce',
    year: 361,
    yearEnd: 363,
    era: 'dominate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Julian, the Last Pagan Emperor',
    headline:
      'A philosopher nephew of Constantine survives the family massacre, secretly gives up Christianity, wins Gaul, takes the throne, and dies in Persia at thirty-one.',
    tags: ['religious', 'military'],
    body: `Julian was one of the two boys spared in the family massacre of 337. He was raised under guard on remote estates, served as a church reader in his teens, and was educated in Greek philosophy. Somewhere around 351 he privately stopped being a Christian and converted to the Neoplatonist paganism he called Hellenism, and for a decade he told almost no one. Constantius II, who was running out of relatives, made him Caesar (junior emperor) in Gaul in 355 and expected a figurehead. The bookish cousin turned out to be a general, and he smashed the Alamanni at Strasbourg in 357. In 360 his troops in Paris proclaimed him Augustus rather than hand over their best units to the east. Civil war was avoided only because Constantius died in Cilicia in November 361, naming Julian as his heir. Sole emperor at twenty-nine, Julian declared his paganism openly and set about reversing fifty years of imperial religion.

He used every method short of persecution. He reopened temples and restored their endowments, brought back the sacrifices, and stripped the church of its subsidies and the clergy of their privileges. He proclaimed toleration and recalled the bishops Constantius had exiled, partly, Ammianus suspected, because he had noticed that no wild beasts are as savage to one another as quarreling Christians. His school edict of 362 barred Christians from teaching the classical authors, on the argument that they shouldn't teach what they didn't believe. Even Ammianus, who admired him, wrote that the measure deserved to be buried in eternal silence. Strangest of all, he tried to build paganism a church, with provincial high priests, moral standards for its clergy and organized charity, and he complained that the Galileans, as he called the Christians, fed everyone else's poor as well as their own. Antioch, comfortable and Christian, mocked his beard and his austerity, and he answered with the Misopogon, a public satire on the city and on himself.

Then he staked it all on Persia. In the spring of 363 he led perhaps 65,000 men down the Euphrates and won a battle under the walls of Ctesiphon, though he couldn't besiege the city. He burned his supply fleet and turned north up the Tigris in the summer heat, harassed on every march. On 26 June, hurrying into a skirmish near Samarra without his armor, he took a spear through the ribs. He died at midnight in his tent, aged thirty-one, discussing the nobility of the soul with two philosophers, and he had named no successor.`,
    whyItMatters: `Julian's reign is the experiment that answers whether Christianization could be reversed, and the answer it gives is no, not by these means, and probably not at all. Imperial favor could run in either direction, as he showed in twenty months, yet two generations of patronage had given the church institutions with no pagan equivalent, which is why he was reduced to inventing pagan ones by imitation. His real difficulty was that nothing on his own side was built like the church. His death made the experiment unrepeatable. Every emperor after him was Christian, and the pagan aristocracy drew the lesson that the throne would not decide the contest.`,
    misconception: {
      claim: 'Julian the Apostate persecuted Christians to bring back paganism.',
      correction:
        'That\'s his reputation, but he pointedly refused to make martyrs, having seen what persecution did for the church. He worked through subsidy, satire and exclusion, re-funding temples, barring Christians from teaching the classics and encouraging feuding bishops to keep feuding. And the famous dying cry "You have won, Galilean" is a Christian invention, first recorded generations later; the eyewitness account has him debating philosophy.',
    },
    control: {},
    markers: [{ type: 'battle', label: 'Samarra — Julian mortally wounded', at: [43.82, 34.2] }],
    sources: [
      {
        author: 'Ammianus Marcellinus',
        work: 'Res Gestae',
        note: 'He was an officer on the Persian campaign and a pagan who admired Julian, yet he condemns the school edict outright. He is that rare source who will criticize his own hero.',
      },
      { author: 'Julian', work: 'Misopogon and Letters' },
      { author: 'G. W. Bowersock', work: 'Julian the Apostate' },
    ],
    connects: ['constantine-sons-337ce', 'nicaea-325ce', 'state-cult-400bce'],
  },

  {
    id: 'jovian-cession-363ce',
    year: 363,
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Jovian Buys the Way Out',
    headline:
      'A guards officer elected emperor in mid-retreat trades Nisibis and the Tigris provinces to Persia so the starving army can march home.',
    tags: ['military'],
    body: `With Julian dead and the army starving on the wrong side of the Tigris, the generals elected Jovian, a thirty-two-year-old commander of the household guard, and Shapur II knew precisely what the situation was worth. His price for thirty years of peace had three parts. Rome would surrender the five regions beyond the Tigris that Galerius had extorted from Persia in 298. It would hand over the fortress cities of Nisibis and Singara intact, though without their inhabitants. And it would abandon its ally, the king of Armenia. Jovian accepted, and the army marched out. Ammianus, who was in its ranks, thought it would have been better to fight ten battles than to give up Nisibis. He watched the city's whole population driven out weeping, clutching what they could carry, while a Persian standard went up over walls that had beaten off three Sassanid sieges in twenty-five years.

The sense of disgrace lasted longer than the strategic damage, which wasn't as bad as it looked. The new line held. Without the forward fortresses the eastern frontier went comparatively quiet for nearly a century and a half, and no Persian army used the retreat to take Syria. Jovian himself signed little else. Hurrying west that winter to secure his throne, he was found dead in his bedroom in February 364, suffocated, it was said, by the fumes of a charcoal brazier in a freshly plastered room.`,
    whyItMatters: `Jovian's cession is about the best proof we have that a humiliating peace that holds can be worth more than a glorious war that won't end. The treaty everyone despised steadied the empire's most expensive frontier for generations, at the very moment the real threat was moving to the Danube. Within thirteen years the Goths would be at the river, and the east's freedom to face them owed something to the surrender of 363. It also shows how empires actually shrink. Sometimes they lose battles, and sometimes someone makes an accountant's decision, at spear-point, about which commitments can no longer be carried.`,
    // Nisibis and Singara (mesopotamia-north) and the regions beyond the Tigris (corduene) go to Persia.
    // Rhesaina, Dara's site, Amida and Edessa stay Roman in osroene, and so does Circesium on the Euphrates
    control: { 'mesopotamia-north': 'rival-parthia', corduene: 'rival-parthia' },
    sources: [
      {
        author: 'Ammianus Marcellinus',
        work: 'Res Gestae',
        note: 'He saw the retreat with his own eyes, and his fury at the treaty is the grief of a man who was there. Set it against the fact that the peace he despised held for over a century.',
      },
      { author: 'Eutropius', work: 'Breviarium', note: 'He also served on the campaign.' },
    ],
    connects: ['julian-361ce', 'galerius-mesopotamia-298ce', 'sassanids-224ce'],
  },

  {
    id: 'valentinian-valens-364ce',
    year: 364,
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Valentinian and Valens Divide the Work',
    headline:
      'The army picks a hard Pannonian officer, the officer picks his brother, and the empire gets the two-court arrangement that 395 will make permanent.',
    tags: ['constitutional', 'succession'],
    body: `Days after Jovian's death in February 364, the assembled officers chose Valentinian, a Pannonian soldier from no famous family, as emperor. The troops at once demanded that he name a colleague. Two emperors had now died on the road within eight months, and an army with no spare emperor was one accident away from civil war. Valentinian gave them his brother Valens, and at Sirmium the two divided the administration. Valens took the east, and Valentinian kept the west and the Rhine for himself, judging it the harder front and himself the better soldier. Each half got its own court, army, treasury and prefects, and laws ran in both their names. Nobody thought anything had been divided except the workload.

The arrangement worked for a decade because both men treated it as one state. Valentinian proved a formidable frontier emperor, refortifying the Rhine and upper Danube from end to end and beating the Alamanni, and a savage one too. He died in 375 of a stroke, brought on while he was bellowing at envoys of the Quadi. Valens, the lesser man, held the easier seat, put down a usurper and skirmished with Persia over Armenia. The brothers' division became the standard pattern. When historians go hunting for the moment the empire split, 364 is the awkward evidence that division was simply how a two-front empire with slow communications was run.`,
    whyItMatters: `The working division of 364 is the answer to anyone who says dividing the empire killed it. Two courts and two armies coexisted without a single battle between them, because resources and legitimacy still flowed across the line, so whatever proved fatal in 395, it wasn't division as such. The settlement of 364 also fixed how the work was shared out, with the east as one command and the long Rhine-Danube line as the other. Every later crisis would land on that seam, and which half a given emergency belonged to, and who paid for it, became the central question of western survival.`,
    control: {},
    sources: [
      {
        author: 'Ammianus Marcellinus',
        work: 'Res Gestae',
        note: "Our main narrative. He admired Valentinian's soldiering and recorded his cruelties just as carefully.",
      },
    ],
    connects: ['jovian-cession-363ce', 'tetrarchy-293ce'],
  },

  {
    id: 'goths-admitted-376ce',
    year: 376,
    era: 'dominate',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Danube Opened',
    headline:
      'Fleeing the Huns, tens of thousands of Goths are ferried across the Danube with imperial permission, then starved and swindled by the officials sent to feed them.',
    tags: ['military', 'social'],
    body: `In 376 a Gothic people, the Tervingi under Fritigern and Alavivus, gathered on the north bank of the lower Danube and asked to be let into the Roman empire. Behind them was something new from the steppe, the Huns, mounted nomads who had shattered the Greuthungi further east and made the old Gothic lands impossible to hold. Valens, tied down in Antioch by the Persian frontier, said yes. The refugees promised recruits for an army short of men, and taxable farmers for Thrace, and admitting displaced barbarians under supervision was established Roman practice, with centuries of precedent behind it. Imperial boats worked the river for days. The officials sent to count the people crossing gave up, and Ammianus reached for Virgil: you might as well try to count the sands of Libya. A second people, the Greuthungi, were refused, and they crossed anyway, unwatched, once the river flotilla had been pulled away to manage the first group.

What came next was crime, committed by the very officials in charge. The Roman commanders on the spot, the comes Lupicinus and the dux Maximus, sold the starving refugees food at extortionate prices. Ammianus records dogs collected from across the province and traded at the rate of one dog for one Goth sold into slavery, and there were children of good family among them. Then Lupicinus invited Fritigern and Alavivus to a banquet at Marcianople and tried to have them killed. Fritigern talked his way out, Alavivus vanishes from the record, and Thrace rose. Lupicinus's scratch force was destroyed, and the rebels armed themselves from Roman dead and Roman arms factories. Escaped slaves, Gothic units already in the army, and miners who knew where the granaries were hidden all came over to them. By 377 the Balkans held an enemy nation that Rome itself had ferried across the river.`,
    whyItMatters: `Letting the Goths in was a defensible decision, and it was the handling that made the catastrophe. Refugee settlement had worked for centuries because Rome dictated the terms from strength, dispersing, disarming and supervising the newcomers, and in 376 it was the execution that failed. The Goths were kept together, half-armed, and then, through starvation and attempted murder, left with nothing to lose inside an undefended interior. This is also the first Roman event caused by the Huns. It's the opening move in a chain (steppe pressure passed through displaced peoples onto the frontier) that runs through Adrianople and the treaty of 382 to the Rhine crossing of 406. The frontier's great breaches were failures of policy before they were military ones.`,
    misconception: {
      claim: 'Rome fell to barbarian invasions, hordes smashing through the frontier.',
      correction:
        "The Goths of 376 didn't smash anything. They were let in by imperial decision, under an established practice for refugees, and they became enemies only after Roman officials starved them, sold them dog meat at the price of their children and tried to assassinate their leaders at a dinner. The century of disasters that followed began with a bungled admission.",
    },
    control: {},
    spatialFocus: ['moesia', 'thracia'],
    sources: [
      {
        author: 'Ammianus Marcellinus',
        work: 'Res Gestae',
        note: "Our only detailed narrative. He steers the blame toward corrupt officials and away from the admission policy itself, which is an argument on his part, and we shouldn't take it as a neutral report.",
      },
      {
        author: 'Peter Heather',
        work: 'The Fall of the Roman Empire',
        note: 'He makes the Huns the prime mover. Other scholars, Kulikowski among them, doubt the Hunnic domino effect and give more weight to Gothic choices.',
      },
    ],
    connects: ['valentinian-valens-364ce', 'abritus-251ce', 'army-transformation-270ce'],
  },

  {
    id: 'adrianople-378ce',
    year: 378,
    era: 'dominate',
    weight: 3,
    reliability: 'well-attested',
    title: 'Adrianople',
    headline:
      'Valens attacks the Gothic wagon camp without waiting for the western army, and by nightfall two-thirds of the eastern field army and the emperor himself are dead.',
    tags: ['military'],
    body: `On 9 August 378, outside Adrianople in Thrace, the emperor Valens attacked the Gothic wagon camp with the eastern field army and was annihilated. His nephew Gratian, the western emperor, was marching to join him with a second army. But faulty scouting had told Valens that only ten thousand Goths were there, and he was stung by the acclaim Gratian had just won on the Rhine, so he decided to keep the victory for himself rather than share it. The army marched eight miles from the city in the August heat and arrived thirsty, unfed and still deploying. Envoys were actually still talking when two units attacked without orders. At that moment the Gothic cavalry, who had been away foraging, came back and caved in the Roman left. The infantry was squeezed into a mass so tight that men couldn't lift their swords, and they were butchered until dark. Perhaps two-thirds of the army died, along with thirty-five tribunes and two senior generals. Valens's body was never found. Ammianus, who closed his history with the battle, wrote that the annals recorded no such slaughter since Cannae.

The disaster was built from small failures stacked on one another. The count was wrong because the Greuthungi horsemen under Alatheus and Saphrax were beyond the scouts' reach. Fritigern spun out the negotiations while riders galloped off to recall that cavalry. The Goths set the dry fields alight to cook the Romans in their armor a little longer. Two stories went around about Valens. In one he was hit by an arrow and lay, an unmarked corpse, among thousands. In the other he was carried, wounded, to a fortified farmhouse, and the Goths, not knowing who lay inside, burned it with everyone in it.

Victory won the Goths remarkably little ground. They tried Adrianople itself, where the imperial treasury was kept, and were bloodily driven off, and they tried Constantinople and recoiled from its walls. Fritigern had already said as much: he kept peace with walls and made war on fields. The Roman response included an atrocity of its own. In the east the general Julius secretly ordered that the Gothic soldiers and hostages spread through the cities of Asia be gathered and massacred as a precaution. In January 379 Gratian appointed Theodosius, a Spanish officer whose father had been executed in a court purge, as emperor of the east. Four more years of grinding small war followed, with no second pitched battle, because Rome could no longer afford to risk one.

Because the Goths could take no city, the real measure of the defeat lies elsewhere. Adrianople destroyed the trained core of the eastern field army: the long-service units and the officer corps, the part of a late Roman army that took a generation to grow. Recruits could be conscripted, but veterans couldn't, and more and more landowners were paying gold to keep their laborers out of the levy. An army that cannot replace its dead must eventually hire its enemy, and in 382 that's what Rome did.`,
    whyItMatters: `Ammianus's own comparison with Cannae is wrong in a way that teaches us something. In 216 BCE Rome lost more men in an afternoon and replaced them, because the Republic's manpower system was like an artesian well, and Hannibal was standing in a hostile country far from home. In 378 the dead were professionals who couldn't be replaced, the enemy was already inside the frontier with nowhere to be expelled to, and the treasury was spent. So Rome did something it had never done after Cannae. It negotiated with an unbeaten enemy on Roman soil and then hired it. The east recovered from Adrianople, but the battle forced the precedent that would kill the west, which was fighting Rome's wars with intact foreign nations under their own kings.`,
    control: { thracia: 'contested', moesia: 'contested' },
    markers: [{ type: 'battle', label: 'Adrianople', at: [26.56, 41.67] }],
    sources: [
      {
        author: 'Ammianus Marcellinus',
        work: 'Res Gestae',
        note: 'The only detailed account, written within living memory. He chose to end his whole history here, Cannae comparison and all, so the framing is his.',
      },
      { author: 'Alessandro Barbero', work: 'The Day of the Barbarians' },
    ],
    connects: ['goths-admitted-376ce', 'valentinian-valens-364ce', 'abritus-251ce'],
  },

  {
    id: 'thessalonica-380ce',
    year: 380,
    era: 'dominate',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Edict of Thessalonica',
    headline:
      'Theodosius, newly baptized after a near-fatal illness, decrees that all peoples shall hold the faith of Nicaea and brands everyone else demented heretics.',
    tags: ['religious', 'legal'],
    body: `On 27 February 380 the emperor Theodosius, with his western colleagues signing alongside him, issued from Thessalonica the edict known by its opening words, Cunctos populos. All peoples under imperial rule, it said, were to practice the religion the apostle Peter had delivered to the Romans, the faith held by Damasus, bishop of Rome, and Peter, bishop of Alexandria. That meant one deity, Father, Son and Holy Spirit, in equal majesty. Those who followed it could call themselves Catholic Christians. The rest were, in the edict's own words, demented and insane. Their meeting places were not to be called churches, and they could expect first divine vengeance and then whatever punishment the emperor's judgment supplied. Sixty-seven years after Constantine legalized Christianity, one particular Christianity had become the established religion of the Roman state.

The circumstances explain the hurry. Theodosius, made emperor after Adrianople to rescue the east, had fallen gravely ill at Thessalonica that winter and accepted baptism. Emperors usually put that step off until the deathbed, since after baptism every sin became a serious accounting problem. The edict never mentions paganism. Its target was other Christians, because the eastern churches, Constantinople above all, had been dominated for decades by the non-Nicene theology favored under Constantius and Valens. Before he had even entered his capital, the new emperor was announcing which side held the throne. He followed through by force. In 381 a council at Constantinople reaffirmed and extended the Nicene creed, and the capital's Arian bishop was thrown out, while imperial troops escorted his replacement to his church through hostile crowds.`,
    whyItMatters: `This finishes what Nicaea started. In 325 the state refereed the church's arguments, and from 380 it defined the truth in law. Wrong belief became a civil condition, a category of person with fewer rights, on a list that imperial laws would keep extending for centuries. The lasting invention was religious uniformity as the business of the state, and the Byzantine east and the medieval west both inherited it. The dates teach something too. The sequence 313, 325, 380, 392 shows Christianization as a ratchet that turned over three generations, a notch at a time, rather than a single Constantinian stroke, and each turn was aimed at other Christians before it was aimed at the old gods.`,
    misconception: {
      claim: 'Constantine made Christianity the official religion of the Roman Empire.',
      correction:
        "Constantine legalized and favored Christianity in 313, and it became the established religion only in 380 under Theodosius, sixty-seven years later. Even then the edict's first targets were other Christians, the Arians who dominated the eastern churches, and paganism, which the edict of 380 doesn't mention, stayed lawful for another decade.",
    },
    control: {},
    markers: [{ type: 'political', label: 'Thessalonica', at: [22.94, 40.64] }],
    sources: [
      {
        author: 'Codex Theodosianus',
        work: 'Book 16.1.2 (Cunctos populos)',
        note: 'The text of the edict itself, preserved in the law code of 438.',
      },
      { author: 'Sozomen', work: 'Ecclesiastical History' },
      { author: 'Peter Brown', work: 'The Rise of Western Christendom' },
    ],
    connects: ['milan-313ce', 'nicaea-325ce', 'adrianople-378ce'],
  },

  {
    id: 'foederati-382ce',
    year: 382,
    era: 'dominate',
    weight: 2,
    reliability: 'contested',
    title: 'The Gothic Settlement',
    headline:
      'Rome ends a war it cannot win by settling an undefeated Gothic nation on Roman soil, under its own chiefs, owing soldiers instead of taxes.',
    tags: ['military', 'constitutional'],
    body: `On 3 October 382, four years after Adrianople, Theodosius's government made peace with the Goths it couldn't destroy. No text of the treaty survives, so its terms have to be pieced together from speeches and later events. The Goths received land to farm in Thrace and along the lower Danube. They kept their own leaders and customs, paid no ordinary tax, and owed military service, which meant fighting for the empire, for pay, as allied contingents under their own commanders whenever they were summoned. They lived inside the empire without being citizens or provincials, and nobody disarmed them. The court orator Themistius sold the arrangement to the senate of Constantinople as a triumph of philanthropy. Better, he said, to fill Thrace with Gothic farmers than with Gothic corpses, which is roughly what a government says when it has run out of soldiers and is calling necessity a policy.

Historians genuinely disagree about how new this was. Rome had settled defeated barbarians inside the frontier for centuries, but those groups arrived broken. They were disarmed and scattered among the provinces, and their men were fed one by one into regular units under Roman officers. The Goths of 382 arrived unbeaten and stayed together, armed and under their own command, a nation-shaped hole in the map of the provinces. The arrangement was tested within a decade. Gothic contingents fought in Theodosius's civil wars, and at the Frigidus in 394 they were put into the first assault and died by the thousand, a spending of their blood that Gothic leaders noticed and resented. One of the men shaped inside this settlement was a young officer named Alaric, and he drew the obvious conclusion about what concentrated, armed and indispensable manpower could demand.`,
    whyItMatters: `This precedent matters even more than Adrianople itself. The treaty set the pattern by which the western empire would eventually be taken apart. When the state can't destroy an armed immigrant nation, it turns that nation into its army and pays it in land and autonomy. Each later crisis was settled on the same terms with weaker leverage (Aquitaine for the Visigoths in 418, Africa conceded to the Vandals), until provinces had become the currency the west paid its own defenders with, and the currency ran out. The east escaped that cycle because it had money and walls. The west was poorer, and the only asset it had left to pay with was its own territory.`,
    control: { thracia: 'provincial', moesia: 'provincial' },
    sources: [
      {
        author: 'Themistius',
        work: 'Orations',
        note: "A court speech celebrating the treaty as imperial wisdom. It's the nearest thing we have to the official press release, and about as reliable as that sounds.",
      },
      { author: 'Peter Heather', work: 'Goths and Romans 332–489' },
      {
        author: 'Michael Kulikowski',
        work: "Rome's Gothic Wars",
        note: 'He doubts the treaty was as novel as tradition holds, and argues that later writers read the arrangements of Alaric\'s era back into 382. So the "nation within" reading is contested.',
      },
    ],
    connects: ['adrianople-378ce', 'goths-admitted-376ce', 'army-transformation-270ce'],
  },

  {
    id: 'pagan-ban-392ce',
    year: 392,
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Sacrifice Banned',
    headline:
      'Theodosius outlaws pagan worship down to household incense, and the oldest religion in Rome begins a death that takes two hundred years.',
    tags: ['religious', 'legal'],
    body: `On 8 November 392 Theodosius banned pagan worship across the board. Public blood sacrifice was already forbidden, and the new law reached into the home. No one, of any rank, could honor the spirits of the household, whether the lar with fire, the genius with wine or the penates with incense. There were to be no garlands, no lamps and no altars anywhere, on pain of heavy fines and confiscation of the property used. The law was the end point of a decade of pressure. Gratian had dropped the ancient imperial title of pontifex maximus and removed the Altar of Victory from the senate house, and when the senator Symmachus asked for it back, with his celebrated plea that so great a mystery cannot be reached by one road only, the answer was no. Laws of 391 had closed the temples to worship. And in Alexandria a Christian crowd led by the bishop had just demolished the Serapeum, one of the most famous sanctuaries in the world.

The death itself was slow and strangely quiet. Enforcement was patchy, especially in the countryside, where the old rites lasted for centuries, and paganus, a country person, became the Christians' word for the holdouts. Most temples were simply locked, quarried for stone or eventually consecrated, rather than burned like the Serapeum. The Parthenon and the Pantheon became churches only in the sixth and seventh centuries, and the philosophy schools of Athens taught until 529. There were no pagan martyr cults and no rebellions in the old gods' name. The battle of the Frigidus in 394, long romanticized as paganism's last armed stand, was at bottom a dynastic usurpation with some religious decoration.`,
    whyItMatters: `The most revealing thing is the silence that followed the law. Ninety years (one long lifetime) separate the Great Persecution, when Christianity was the crime, from 392, when sacrifice was. Yet the old religion, once the state stopped performing it, produced no underground and no martyrs. That tells you what Roman civic religion had really been. It was a system of public ritual built into the state, without a separate community of believers and structures of its own to fall back on. The church under Diocletian had bishops, funds, scriptures and solidarity to survive on, while paganism, stripped of its public ceremonies, had nothing organized left to be. It turned out never to have been the kind of thing that could go into opposition.`,
    control: {},
    sources: [
      {
        author: 'Codex Theodosianus',
        work: 'Book 16.10.12',
        note: 'The text of the law of 392 itself.',
      },
      {
        author: 'Symmachus',
        work: 'Relationes',
        note: "The pagan senator's plea for the Altar of Victory. It is dignified and moving, and it failed.",
      },
      {
        author: 'Alan Cameron',
        work: 'The Last Pagans of Rome',
        note: 'He argues that the heroic "pagan resistance" of late antiquity is mostly a modern romance, and that the aristocracy drifted into the church instead of fighting. That cuts against the last-stand framing this event\'s own drama invites.',
      },
    ],
    connects: ['thessalonica-380ce', 'great-persecution-303ce', 'state-cult-400bce'],
  },

  {
    id: 'theodosius-division-395ce',
    year: 395,
    era: 'dominate',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Death of Theodosius and the Permanent Division',
    headline:
      'Theodosius dies in Milan leaving two boy emperors, and a routine division of administration hardens into two courts that will never again answer to one man.',
    tags: ['constitutional', 'succession'],
    body: `Theodosius I died in Milan on 17 January 395, four months after his victory over the usurper Eugenius at the river Frigidus had briefly made him master of the entire empire, and he was the last man who ever would be. He left it to his sons. Arcadius, about seventeen, was already installed at Constantinople. Honorius, who was ten, had the west, under the guardianship of Stilicho, the half-Vandal generalissimo who had married into the dynasty. Stilicho now claimed that Theodosius had entrusted him with both boys, and no one could check it, because it rested on his own word about a deathbed conversation. Dividing the empire between colleagues was routine. It had been done in 286, 337 and 364, and nothing in January 395 marked this division out as different. Yet no one ever ruled both halves again, and the labels historians attached later, Eastern Empire and Western Empire, are pinned to this date in hindsight.

What made this division stick was that both emperors were children. Earlier divisions had joined grown soldier-emperors who could meet, bargain and campaign together. The courts of 395 were regencies run by ministers (Stilicho in the west, and in the east the prefect Rufinus and then the eunuch chamberlain Eutropius) whose survival depended on keeping their emperor, and their emperor's revenue, to themselves. Cooperation across the line became treason to somebody. The eastern government twice declared Stilicho a public enemy. The two courts feuded over the prefecture of Illyricum and its recruiting grounds. And in 397 the commander of Africa switched his allegiance from Milan's emperor to Constantinople's, cutting off Rome's grain supply until the west sent an expedition and retook its own breadbasket. Through all of it the fiction of unity held. Laws were issued in both emperors' names, consuls were recognized jointly, there was one citizenship, and decades later a single law code was published in both capitals at the same time.

The two halves weren't equal, and everyone in a treasury office knew it. The east held Egypt, Syria and Asia Minor, the richest, most urban and most taxable third of the empire, behind a short frontier on the lower Danube and a capital that couldn't be taken. The west held the entire Rhine and upper Danube line and Britain, along with a thinner economy that ran on less coin and a senatorial aristocracy expert at avoiding tax. In the decades that followed the same storms hit both halves, but the east could pay, deflect the danger and wait behind its walls, while the west had to pay in provinces.`,
    whyItMatters: `Splitting the work was manageable in itself, as 364 shows. What made the division of 395 deadly was that the two halves were unequal and stopped making up for each other's weaknesses. For a century the empire's deepest strength had been its ability to move money and men to whichever front was burning. After 395 each court guarded its own, and at the worst moments they aimed threats at each other instead. The west's structural deficit, a long frontier resting on a weak tax base, had been survivable inside one empire, covered by the eastern surplus. On its own, it proved fatal within two generations. The best way to read 476 is as an insolvency, and 395 is the year the books were separated.`,
    misconception: {
      claim: 'In 395 the Roman Empire split into an Eastern and a Western Empire.',
      correction:
        'No one in 395 saw two states. There was one empire with two co-emperors, an arrangement more than a century old, issuing laws in both names and sharing consuls and citizenship. "Eastern" and "Western Empire" are historians\' shorthand for something visible only in hindsight, which is that no one ever ruled both halves again.',
    },
    control: {},
    spatialFocus: ['cisalpina', 'thracia'],
    sources: [
      {
        author: 'Claudian',
        work: 'Panegyrics and Invectives',
        note: 'Stilicho\'s court poet, who wrote praise and character assassination to order. Much of what we "know" about the eastern ministers Rufinus and Eutropius comes through him, and all of it is poisoned.',
      },
      {
        author: 'Zosimus',
        work: 'New History',
        note: "A pagan writing around 500 who blamed Theodosius and Christianity for the empire's ruin. He is hostile throughout.",
      },
      { author: 'Peter Heather', work: 'The Fall of the Roman Empire' },
    ],
    connects: [
      'valentinian-valens-364ce',
      'adrianople-378ce',
      'foederati-382ce',
      'constantinople-330ce',
    ],
  },
];
