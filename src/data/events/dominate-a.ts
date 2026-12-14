// 284-324 CE, Diocletian to Constantine's sole rule

import type { RomeEvent } from '../../types';

export const DOMINATE_A_EVENTS: RomeEvent[] = [
  {
    id: 'diocletian-284ce',
    year: 284,
    era: 'dominate',
    weight: 3,
    reliability: 'well-attested',
    title: 'Diocletian Takes the Throne',
    headline:
      'A Dalmatian soldier of no family is acclaimed by an army that has already used up dozens of emperors like him, and he holds power for twenty-one years, rebuilding the state from the tax rolls up.',
    tags: ['constitutional', 'military'],
    body: `On November 20, 284, outside Nicomedia in Asia Minor, the army of the dead emperor Numerian acclaimed a Dalmatian officer named Diocles. He was a career soldier of obscure and possibly servile origins who had risen to command the imperial bodyguard. In front of the assembled troops he swore he'd had no part in Numerian's death, then drew his sword and killed the praetorian prefect Aper, the man the army blamed for it, on the spot. He took the grander name Diocletian, beat Numerian's brother Carinus at the river Margus the following year, and was master of the empire. Nothing about the scene was new. For fifty years soldier-emperors had been made by exactly this ritual, about one every two years, and it usually ended with the new man murdered by the next one. What sets Diocletian apart is everything he did afterward. He reigned for twenty-one years, reshaped nearly every institution the Roman state had, and became the first emperor in its history to lay the office down of his own free will and outlive it.

The crisis he ended had also made him. Over the third century the senators lost their old monopoly on military command, and the Danube provinces, militarized, Latin-speaking and poor, became in effect the empire's officer academy. Diocletian came out of that world with no ancestors worth naming and no illusions about how emperors died. From Aurelian and Probus he inherited an empire whose borders had been roughly pieced back together, though the machinery underneath (succession, coinage, provincial command, taxation) was the same machinery that had been failing for five decades.

His first big structural decision came within a year, and it tells you a good deal about how his mind worked. Rather than trust his own luck on two frontiers at once, he took a colleague, his old comrade-in-arms Maximian, first as Caesar and then as full co-Augustus in the west. Rome had had co-emperors before, as a courtesy inside a ruling family. This was something else, a deliberate division of a job too big for one man, and it was the seed of the full tetrarchy of 293.

The rest of the program unfolded over two decades, and each piece has its own entry in this timeline. The provinces were halved in size and doubled in number, with soldiers and civilians answering to separate hierarchies. A new census brought a tax levied in grain, cloth and labor, because the silver coinage was past saving. The court became a ceremonial monarchy of jeweled robes and prostration. An edict tried to fix the price of everything, and at the end came the last and largest persecution of the Christians. The pieces were uneven (the price edict failed completely), but together they made a different Roman state, bigger, heavier, more bureaucratic and more openly autocratic, and on the whole it worked.

It helps to set what he achieved against what he started with. Between 235 and 284 perhaps two emperors died of natural causes. Diocletian ruled for twenty-one years, faced no successful challenge to his own throne, retired when he chose to, and died in bed. The state he rebuilt fought on in the west for another century and a half, and in the east for more than a thousand years. Historians reach for the word 'refounding,' and I don't think that's much of an exaggeration. We should remember, though, how thin our sources are. No Tacitus covers this reign, and much of what survives is hostile pamphlet and compressed epitome.`,
    whyItMatters: `Every emperor since Septimius Severus had treated the crisis as a string of emergencies, paying the soldiers more, killing the rival of the moment and marching off to the latest breach in the frontier. Diocletian was the first ruler since Augustus to look at the empire's troubles as faults in its design. Frontier armies kept making and unmaking emperors, so he multiplied the emperors and stationed one on each frontier. Governors kept rebelling, so he shrank the provinces until no governor commanded enough to matter. And since the coinage could no longer be trusted, he taxed the real economy instead. Almost every institution of the late empire, and through it of Byzantium, comes out of this one reign and its readiness to redesign where earlier emperors had tried to restore.

His reign also corrects the most stubborn wrong picture people have of Rome, the long, steady slide from a golden age down to 476. What actually happened was a near-total collapse followed by a deliberate and successful reconstruction, and the empire that came out of it was a second state, quite different from the Principate it replaced. The one flaw Diocletian couldn't engineer away was succession, and that flaw took his system apart within months of his retirement.`,
    misconception: {
      claim:
        'The Roman Empire declined steadily from its golden age until it finally fell.',
      correction:
        "The empire nearly came apart in the fifty years before 284, and then Diocletian and Constantine deliberately rebuilt it into a state that lasted nearly two more centuries in the west and over a millennium in the east. So the line from Marcus Aurelius to 476 looks less like a slope and more like a collapse, then a reconstruction, then a second and different empire.",
    },
    control: {},
    spatialFocus: ['bithynia-pontus'],
    connects: ['crisis-begins-235ce', 'aurelian-270ce', 'army-transformation-270ce'],
    sources: [
      {
        author: 'Aurelius Victor',
        work: 'De Caesaribus',
        note: "A short, moralizing epitome (a potted summary of history) from the 360s. No full narrative of Diocletian's reign survives, so we piece it together from summaries like this one.",
      },
      {
        author: 'Lactantius',
        work: 'On the Deaths of the Persecutors',
        note: 'A Christian pamphlet written to show persecutors coming to horrible ends. It makes Diocletian the villain of the age, and much of his bad reputation goes back to it.',
      },
      {
        author: 'Stephen Williams',
        work: 'Diocletian and the Roman Recovery',
      },
    ],
  },
  {
    id: 'dominus-court-290ce',
    year: 290,
    dateNote: 'c. 290s',
    era: 'dominate',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Diadem, Purple, Prostration',
    headline:
      'The emperor stops pretending to be a magistrate, so visitors now kneel to kiss the hem of a jeweled robe and everything the ruler touches becomes officially sacred.',
    tags: ['constitutional', 'culture'],
    body: `At some point in the 290s, the polite fiction that had framed Roman monarchy since Augustus was formally put away. Diocletian was styled *dominus noster*, 'our lord,' and those admitted to his rare appearances performed the *adoratio*, kneeling to kiss the hem of the purple. Where earlier emperors had worn a general's cloak or a senator's toga, he wore gold-embroidered robes and gemmed shoes. He appeared seldom, screened by curtains, chamberlains and eunuchs, and his bedchamber, his treasury and even his letters became *sacrum*, sacred. Augustus had made a show of being a citizen, walking to the Senate, turning down crowns and calling himself first among equals. Now that show was dropped, and the emperors presented themselves as Jovius and Herculius, earthly agents of Jupiter and Hercules.

It looks like vanity, but the point was survival. A century of assassinations had taught a hard lesson. Emperors who were greeted like magistrates got treated like magistrates, and anyone standing close enough could replace them. Ceremony put distance around the ruler, and distance bred awe, which was a kind of armor. Roughly, it even worked. Emperors murdered by their own intimates were routine in the third century and rare in the fourth.

Historians later named the whole late empire after this change, calling it the Dominate, the age of the lord, as against the Principate, the age of the first citizen. The label overstates the break, since emperor-worship in the provinces went back to Augustus, but it does mark a real change in what the office claimed to be.`,
    whyItMatters: `The republican mask had always been worn for an audience, a senatorial aristocracy whose cooperation Augustus needed and whose pride he took care to spare. By 290 that audience no longer had to be won over. The men who mattered now were soldiers, bureaucrats and provincial taxpayers, and they were better governed by majesty than by modesty, and the new ceremony tells us quite precisely where power had moved. People sometimes read it as decadence, which gets cause and effect backward. The theater of sacred monarchy was the empire drawing the practical conclusion from fifty years of murdered emperors. Constantine kept every bit of it and added the diadem, and he passed the whole apparatus on to Byzantium and, through Byzantium, to every European court where people ever knelt before a ruler.`,
    misconception: {
      claim:
        'Diocletian turned Rome into an Oriental despotism, importing Persian court ritual wholesale.',
      correction:
        "Nearly every element had a Roman precedent: emperor-worship in the provinces since Augustus, the *dominus* style under Domitian and Aurelian, and solar theology already on the coins. Diocletian turned a long drift into a system, and he did it for practical reasons. It's much harder to imagine murdering a distant, sacred emperor than a fellow magistrate who happens to hold the office this year.",
    },
    control: {},
    connects: ['diocletian-284ce', 'imperial-cult-12bce', 'first-settlement-27bce'],
    sources: [
      {
        author: 'Eutropius',
        work: 'Breviarium',
        note: "He says Diocletian was the first to demand adoration and wear gems, where earlier emperors had been greeted like magistrates. It's a brief epitome, though, and it squeezes a gradual change into a single reign.",
      },
      {
        author: 'Peter Brown',
        work: 'The World of Late Antiquity',
      },
    ],
  },
  {
    id: 'tetrarchy-293ce',
    year: 293,
    era: 'dominate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Four Emperors by Design',
    headline:
      'Diocletian installs two junior Caesars under two Augusti, which puts a legitimate emperor within reach of every major frontier and of every army that might otherwise make its own.',
    tags: ['constitutional', 'succession'],
    body: `In 293 Diocletian finished the structure he had been putting together since 285. He had already raised his comrade Maximian to co-Augustus, with responsibility for the west. Now each Augustus adopted a junior colleague as Caesar, Constantius under Maximian and Galerius under Diocletian, and tied them by marriage into the senior men's families. So there were four emperors in one college, with laws issued in all four names and Diocletian's seniority holding it together. Their working capitals sat near the frontiers, at Trier for the Rhine, Milan for the Alpine passes, Sirmium for the Danube and Nicomedia for the east. Rome stayed the ceremonial capital and the home of the Senate, but for the first time in its history no emperor lived there.

The design answered a precise diagnosis. Most third-century usurpations had less to do with treason than with geography. A distant army facing invasion needed imperial authority on the spot, someone to pay it, command it and reward it, and when no emperor could come, the soldiers made their own. That is how the Gallic Empire began. One man can't stand on the Rhine and the Euphrates at once, so Diocletian stopped fighting that logic and built it into the system, putting an emperor wherever the armies kept inventing one.

The scheme also slipped in a succession plan, the part the empire had always been missing. The Caesars were grown men and proven generals, chosen on merit and marked out as heirs, so birth played no part in handing on power. Their legitimacy came from the gods instead. Diocletian and Galerius ruled as Jovius, under Jupiter, and Maximian and Constantius as Herculius, under Hercules.

While he ruled, it worked. The breakaway regime of Carausius and Allectus in Britain was crushed by 296, Persia was broken in 298, and the frontiers held. For twenty years no tetrarch made war on another, and the empire hadn't known that kind of peace at home for a century. Whether this was really a system, or one man's prestige dressed up as a system, was the question 305 would answer.`,
    whyItMatters: `The tetrarchy amounts to a constitutional admission that the empire had outgrown a single ruler. Its later collapse showed the other side of that truth. Roman legitimacy had never stopped running through blood, and armies preferred their commander's son to a stranger promoted on merit. Still, look at what survived the wreck. From 285 onward the empire is almost never ruled by one man alone. Colleges of emperors, co-Augusti and formal divisions between east and west become normal, and the arrangements of 364 and 395 descend directly from this design. The textbook shorthand says Diocletian split the empire, and I think it's truer to say he taught it to be plural. That habit, more than any battle, is why there was still an eastern empire standing to outlive the west.`,
    control: {},
    connects: ['diocletian-284ce', 'crisis-begins-235ce', 'gallic-empire-260ce'],
    sources: [
      {
        author: 'Lactantius',
        work: 'On the Deaths of the Persecutors',
        note: "He claims the four courts meant four times the armies and officials, with 'more men receiving than paying.' That's hostile exaggeration, though it points at the real cost of the system.",
      },
      {
        author: 'Panegyrici Latini',
        work: 'Panegyrics to Maximian and Constantius',
        note: "Court flattery, delivered to the emperors' faces, so it's useless as a verdict on the regime. As a record of official tetrarchic ideology it's invaluable.",
      },
      {
        author: 'Roger Rees',
        work: 'Diocletian and the Tetrarchy',
      },
    ],
  },
  {
    id: 'provinces-dioceses-295ce',
    year: 293,
    yearEnd: 305,
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Provinces Doubled',
    headline:
      'Some fifty provinces become about a hundred, grouped into twelve dioceses, and for the first time the men who govern Roman subjects do not command Roman troops.',
    tags: ['constitutional', 'legal'],
    body: `Over the tetrarchic years the map of government was redrawn. Provinces were cut into halves and thirds, from roughly fifty to about a hundred, and grouped into twelve new dioceses under vicars. The vicars answered to the praetorian prefects, once guard commanders and now the chief civil ministers. After four centuries of the conqueror's privilege, Italy lost its ancient immunity and was carved into provinces and taxed like everywhere else. A bare register copied around 314, the Verona List, preserves the new geography.

The sharper change was how power was split inside the new map. Civilian governors judged and taxed but commanded no soldiers. New military commanders, the *duces*, led the frontier troops across provincial boundaries and governed nothing. Nearly every third-century usurper had been a governor-general, one man holding an army, a treasury and a tax base. Now a rebellion needed two officials to conspire together, men who shared neither an office nor a career ladder.

All of this made the state much heavier. The Principate had run an empire of fifty million people with a few hundred senior officials and the unpaid work of local elites, and the new structure needed tens of thousands of salaried functionaries. Lactantius sneered that soon there would be more men receiving taxes than paying them. That's a pamphleteer's arithmetic, but the machine really had grown heavier, and somebody had to carry it.`,
    whyItMatters: `As a way of preventing coups, the redesign broadly worked. The fourth century still had civil wars between rival emperors, but the classic third-century pattern, a provincial governor raised to the purple by his own garrison, became rare, because governors no longer had garrisons. The cost stayed for good. The state now weighed more on each taxpayer, and it pressed down on a tax base the crisis had already bruised. Italy's quiet demotion did something subtler than raise money, too. Once the homeland was just a set of provinces like any other, the empire stopped being Rome's possessions and became a state with interchangeable parts, and that is what made it thinkable to move its working center to Milan, Trier and finally Constantinople.`,
    control: {},
    connects: ['tetrarchy-293ce', 'diocletian-284ce', 'crisis-begins-235ce'],
    sources: [
      {
        author: 'Anonymous',
        work: 'Laterculus Veronensis (the Verona List)',
        note: 'A bare list of provinces from about 314, giving us the skeleton of the administration with no story attached.',
      },
      {
        author: 'A. H. M. Jones',
        work: 'The Later Roman Empire',
        note: "Still the standard modern reconstruction. Jones also shows that the 'bloated bureaucracy' was tiny by modern standards, so the complaint only makes sense measured against what Rome had run on before.",
      },
    ],
  },
  {
    id: 'galerius-mesopotamia-298ce',
    year: 298,
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Galerius Breaks Persia',
    headline:
      'Beaten once near Carrhae, Galerius destroys the Persian king’s army in Armenia, captures his household, and dictates a peace on the Tigris that holds for forty years.',
    tags: ['military'],
    // Nisibis and the Roman north held, and the five regions beyond the Tigris under Roman suzerainty:
    // Corduene and Zabdicene are corduene; Arzanene and Moxoene lie in armenia, client with it
    control: {
      'mesopotamia-north': 'provincial',
      osroene: 'provincial',
      armenia: 'client',
      corduene: 'client',
    },
    body: `In 296 or 297 the Persian king Narses attacked Roman Armenia and Mesopotamia. The Caesar Galerius was caught with too small a force and beaten in the open country between Carrhae and Callinicum, on the same ground where Crassus had been destroyed three and a half centuries earlier. There's a famous story that Diocletian received the defeated Caesar by making him walk a mile in his purple robes in front of the imperial carriage. It comes from later epitomes and may be embroidered, though the humiliation of the campaign was real enough. In 298 Galerius came back with an army of Danubian veterans, struck through the Armenian highlands and took Narses's camp by surprise. The royal treasury, the harem and the king's wives were all captured, and Narses himself fled wounded.

The Peace of Nisibis, agreed in 299, was the most favorable settlement Rome ever imposed on Persia. Rome kept Mesopotamia and the fortress city of Nisibis, gained five satrapies beyond the Tigris, and had Armenia confirmed under its client king Tiridates. Nisibis became the only legal crossing point for trade with the east, a place where Rome could both tax that trade and keep an eye on it.

What followed was four decades of quiet on the empire's most expensive frontier. Those were exactly the decades that made room for the tetrarchic reconstruction, for Constantine's civil wars and for the founding of a new capital in the east.`,
    whyItMatters: `Peace in the east is the unglamorous foundation under everything the reformed empire built. Valerian had died a Persian captive because Rome faced usurpers and Persia at the same time, and after 298 the tetrarchs never had to. Forty years without a Persian war quietly paid for every reform of this era. But a settlement this humiliating was never going to be permanent. Persia treated Nisibis as an open wound, and when a strong Sassanid king finally met a distracted Rome, the war of revenge came, and with it, in 363, the surrender of everything Galerius had taken.`,
    connects: ['sassanids-224ce', 'valerian-260ce', 'tetrarchy-293ce'],
    sources: [
      {
        author: 'Eutropius',
        work: 'Breviarium',
        note: "A fourth-century epitome that packs the defeat, the carriage story and the victory into a few sentences, and it's anecdotal by design.",
      },
      {
        author: 'David Potter',
        work: 'The Roman Empire at Bay',
      },
    ],
  },
  {
    id: 'bureaucracy-tax-300ce',
    year: 300,
    dateNote: 'c.',
    era: 'dominate',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Taxation in Kind',
    headline:
      'With the silver coinage ruined, the state learns to tax wheat, cloth and labor directly, measured by a census that counts every field, vine and body in the empire.',
    tags: ['economic', 'legal'],
    nonTerritorial: true,
    spatialFocus: ['aegyptus', 'syria', 'gallia-lugdunensis'],
    control: {},
    body: `By around 300 the Roman state had stopped pretending its money worked. Soldiers and officials were paid largely in rations and issued goods, the *annona*, and to supply them Diocletian turned what emergency requisitioning had improvised into a system. A new empire-wide census graded land into fiscal units by what it grew, whether vines, grain or olives, and counted people alongside it as head-units. Each year the government announced the *indictio*, the levy, setting so much wheat, so much cloth and so many recruits according to need. It was the nearest thing antiquity ever produced to an imperial budget, and its fifteen-year assessment cycle became so basic that documents were dated by indiction for the next thousand years.

On the ground it reached into people's lives in a way the Principate's taxes never had. Lactantius describes fields measured clod by clod, vines and trees counted, and men beaten until they declared what they owned. He's a hostile witness, but Egyptian papyri show the same machinery from the inside, with its declarations, surveyors, registers and receipts. Because the tax fell on registered land and registered people, a farmer who moved away became a problem for the treasury. The fourth-century laws that gradually tied tenant farmers, the *coloni*, to the plots where the census had counted them grew out of this bookkeeping.

As for fairness, it cut both ways. Assessing land and people by what they could produce, predictably and to a budget, was arguably more rational than the Republic's grasping tax farming. It was also heavier, and much harder to escape.`,
    whyItMatters: `This is the fiscal invention that let the state survive its own currency. When trust in coin failed, Rome learned to requisition the real economy and keep it on a ledger, and it was that ledger, more than any recovery on the battlefield, that paid for the fourth-century restoration. The people at the bottom paid for it in freedom. Tying the assessment to the land began tying people to the land, so the hemmed-in peasantry of the late empire grew out of tax administration and owed very little to ideology or conquest. If you're looking for a single starting point for the medieval countryside, with peasants tied to their plots and status passed down with the tenancy, the census ledger of about 300 is a fair candidate.`,
    connects: ['debasement-215ce', 'diocletian-284ce', 'provinces-dioceses-295ce'],
    sources: [
      {
        author: 'Lactantius',
        work: 'On the Deaths of the Persecutors',
        note: "His scene of the census as torture is polemic from an enemy of the regime, though the papyri confirm the machinery he's caricaturing.",
      },
      {
        author: 'A. H. M. Jones',
        work: 'The Later Roman Empire',
        note: 'The standard reconstruction of the system. Jones stresses how much regional variation hides under the tidy labels iugatio and capitatio, the land units and head units.',
      },
    ],
  },
  {
    id: 'prices-edict-301ce',
    year: 301,
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Edict on Maximum Prices',
    headline:
      'Diocletian caps the price of over a thousand goods and wages on pain of death, blames inflation on greed, and watches the markets empty.',
    tags: ['economic', 'legal'],
    control: {},
    body: `In 301 a currency edict changing the official values of the coins failed to stop prices rising, so Diocletian published maximum prices for more than a thousand items across the whole empire. The list runs from wheat, wine and beef to purple silk, with Gallic beer and Egyptian beer priced separately. It covers transport by wagon, camel and ship, the daily wage of a farm laborer, and the monthly fee of a teacher of rhetoric. Exceeding the maximum, or hoarding goods to get around it, carried the death penalty. The preamble blames the whole crisis on the bottomless *avaritia*, the greed, of profiteers who preyed on soldiers. The text was carved in stone in forum after forum across the eastern provinces, where fragments of it still survive.

It failed almost at once. Lactantius reports blood spilled over small, cheap items, goods taken off sale, prices climbing worse than before, and in the end the law quietly allowed to lapse. The diagnosis was wrong. What drove prices up was the coinage itself, which the state's own mints had spent decades filling with billon, a cheap alloy with only a little silver in it. And one tariff for the whole empire ignored the cost of transport, so a maximum that was workable beside an Egyptian granary could be ruinous in a Gallic town.

There's a lovely irony in those stones. The law failed, and yet the edict is the largest single collection of prices and wages antiquity ever left us, right down to the cost of a haircut and a pair of soldier's boots.`,
    whyItMatters: `The edict shows, with rare clarity, how far the strongest state the ancient Mediterranean ever produced could reach, and where it stopped. It could publish one law from Britain to Egypt and carve it in stone in a hundred cities, and it still couldn't repeal arithmetic. It also shows how that state thought. It read a monetary failure as a moral one, because greed can be punished, whereas debasement would have had to be admitted. The failure taught the practical lesson behind the era's two real fixes, which were shifting taxation onto goods and labor and Constantine rebuilding trust with gold instead of decrees. After 301 the Roman state stopped ordering its money to work and started finding ways around it.`,
    connects: ['debasement-215ce', 'bureaucracy-tax-300ce', 'diocletian-284ce'],
    sources: [
      {
        author: 'Diocletian and colleagues',
        work: 'Edict on Maximum Prices (epigraphic fragments)',
        note: 'The preamble is moral propaganda. The price list attached to it is the best evidence for prices and wages to survive from antiquity.',
      },
      {
        author: 'Lactantius',
        work: 'On the Deaths of the Persecutors',
        note: "He's hostile to everything Diocletian did, but on the edict's failure he's borne out by the way it silently stopped being enforced.",
      },
    ],
  },
  {
    id: 'great-persecution-303ce',
    year: 303,
    era: 'dominate',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Great Persecution',
    headline:
      'On a February morning in 303 the church facing Diocletian’s palace is torn down, the first act in the empire’s last and largest attempt to erase Christianity.',
    tags: ['religious'],
    markers: [{ type: 'political', label: 'Nicomedia', at: [29.92, 40.76] }],
    control: {},
    body: `On February 23, 303, soldiers demolished the Christian church that stood in full view of Diocletian's palace at Nicomedia. An edict came the next day. Churches were to be destroyed, scriptures handed over and burned, and Christians stripped of their rank and their legal protections. More edicts followed through the year, each harsher than the last. Clergy were arrested until, Eusebius says, the prisons had no room left for real criminals, and then they were forced to sacrifice. In 304 a fourth edict ordered every inhabitant of the empire to sacrifice to the gods on pain of death. It was the first empire-wide persecution since Valerian's, half a century earlier, and it was far more systematic.

Lactantius blames Galerius for pushing a reluctant Diocletian into it, with the oracle of Apollo consulted for divine cover. He's a hostile witness with heroes to protect, and in any case the regime's own logic didn't need a villain. The tetrarchy had staked its legitimacy on Jupiter and Hercules putting a broken world back together, so the favor of the gods was a matter of state security. And here was a parallel structure of loyalty with a bishop in every city, one of its churches staring across the street at the palace, and for a regime of restorers it had become too visible to ignore.

Enforcement showed how uneven the empire really was. In Gaul and Britain, Constantius pulled down some buildings and killed almost no one, or so Lactantius and Eusebius claim, both of them keen to keep the hands of Constantine's father clean. In the east and Africa it was ferocious, with executions, sentences to the mines and, just as consequential in the long run, mass compliance. Many clergy handed over their scriptures to survive, and the bitter argument over what to do about these *traditores* ('those who handed over') split African Christianity into the Donatist schism for the next century.

It ended with an admission. In 311 the dying Galerius issued an edict of grudging toleration, conceding that the coercion had produced neither worshippers of the gods nor obedient Christians, and he asked the Christians to pray for him. Persecution sputtered on under Maximinus Daia in the east until 313, and then it stopped for good.`,
    whyItMatters: `The persecution is the best measure we have of where Christianity really stood by 300. The strongest Roman state ever assembled spent a decade trying to destroy the church and couldn't even dent its growth, and the rulers knew it, which is exactly what Galerius's edict concedes in writing. Everything Constantine did next starts from that proof that the church couldn't be broken. A community that imperial power couldn't crush was worth enlisting instead. The bitterest legacy fell inside the church itself. The fight over who had lapsed under pressure outlasted the persecution by a hundred years, and it taught the newly favored church of the fourth century its ugliest habit, which was calling on the power of the state against fellow Christians.`,
    misconception: {
      claim: 'Rome persecuted Christians constantly for three hundred years.',
      correction:
        "It's a common picture, and the martyr stories make it easy to believe. Until 250, though, persecution was local and sporadic, usually driven by mobs or by individual governors, and the empire-wide campaigns of Decius, Valerian and Diocletian together cover only a few years out of three centuries. The Great Persecution was the exceptional climax, barely enforced in Gaul and Britain and given up as a failure within a decade in the east.",
    },
    connects: ['christian-growth-170ce', 'persecution-decius-250ce', 'diocletian-284ce'],
    sources: [
      {
        author: 'Lactantius',
        work: 'On the Deaths of the Persecutors',
        note: 'He was close to an eyewitness at Nicomedia, and his book is openly a revenge pamphlet in which every persecutor dies horribly, right on schedule.',
      },
      {
        author: 'Eusebius',
        work: 'Ecclesiastical History; Martyrs of Palestine',
        note: "He tells the church's story as a triumph and catalogs the martyrs, yet he's honest enough to record the mass apostasy alongside the heroism.",
      },
    ],
  },
  {
    id: 'abdication-305ce',
    year: 305,
    era: 'dominate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Diocletian Plants Cabbages',
    headline:
      'On May 1, 305, the most powerful man in the world resigns on schedule, retires to a fortified palace on the Dalmatian coast, and watches his system tear itself apart within the year.',
    tags: ['succession', 'constitutional'],
    markers: [{ type: 'political', label: 'Nicomedia', at: [29.92, 40.76] }],
    control: {},
    body: `On May 1, 305, in matching ceremonies at Nicomedia and Milan, Diocletian and a visibly reluctant Maximian laid down the purple. It was the first voluntary resignation of power in Roman imperial history. The Caesars Constantius and Galerius were promoted to Augusti, and two new Caesars were installed, Severus and Maximinus Daia, both of them Galerius's men. Standing in the crowd at Nicomedia, passed over, was Constantine, son of the new senior Augustus Constantius. Passed over in Italy was Maxentius, son of Maximian. Lactantius paints the scene on the parade ground, with the army craning toward Constantine until the moment Daia's name was read out. He's a partisan witness, but there's no doubt about the exclusions, and the armies noticed them.

It took fourteen months to unravel. In July 306 Constantius died at York, and his troops immediately proclaimed his son, so the dynastic instinct the tetrarchy had been built to get around came back in a single afternoon. Weeks later Maxentius seized Rome with the Praetorian Guard, and his father Maximian came out of retirement to back him. Severus marched on Rome, but his soldiers, veterans of Maximian's campaigns, deserted to their old commander, and Severus was captured and later killed. By 308 there were six or more claimants to a college built for four. At the conference of Carnuntum that year, Diocletian came as a private citizen and turned down every plea to take power again. Tradition preserves his answer to Maximian. Anyone who could see the cabbages he had planted with his own hands at Salona, he said, would never ask him to trade them for power. The story is late and polished, but the refusal is fact.

He lived roughly six more years in the great fortified palace he had built on the Dalmatian shore, long enough to see the persecution he had launched abandoned and his tetrarchy replaced by dynasts fighting their way toward sole rule. The palace outlasted all of it. In later centuries houses filled its walls, and it became the core of the modern city of Split.`,
    whyItMatters: `The abdication was the tetrarchy's boldest claim, that supreme power could pass by rule instead of by death. Its immediate collapse is the clearest demonstration in Roman history of the empire's one unsolved constitutional problem. The machinery of government had been rebuilt, and it worked. There was simply no machinery for succession, because in the only constituency that counted, the army, legitimacy had never stopped being dynastic. Promotion on merit managed exactly one succession, and only while the man who designed it stood beside it. Everything that follows begins in the gap this failure opened, from Constantine's rise as a snubbed son to the return of open hereditary monarchy and the dynasty that ruled until 363.`,
    connects: ['tetrarchy-293ce', 'diocletian-284ce', 'augustus-dies-14ce'],
    sources: [
      {
        author: 'Lactantius',
        work: 'On the Deaths of the Persecutors',
        note: "He claims Galerius bullied an ailing Diocletian into retiring. It's a hostile reading, and it cuts against the 'voluntary abdication' framing this event carries.",
      },
      {
        author: 'Anonymous',
        work: 'Epitome de Caesaribus',
        note: "The source of the cabbages anecdote. It's late, anonymous and fond of a good story.",
      },
      {
        author: 'Timothy Barnes',
        work: 'The New Empire of Diocletian and Constantine',
      },
    ],
  },
  {
    id: 'milvian-312ce',
    year: 312,
    era: 'dominate',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Milvian Bridge',
    headline:
      'Constantine storms down Italy, meets Maxentius at the Tiber on October 28, 312, and takes Rome under a sign he would later say came from the Christian God.',
    tags: ['military', 'religious', 'succession'],
    markers: [{ type: 'battle', label: 'Milvian Bridge', at: [12.47, 41.94] }],
    control: {},
    body: `In 312 Constantine crossed the Alps with a picked army, took Susa, Turin and Verona in quick succession, and marched on Rome. Maxentius had held Italy and Africa for six years, and he could have waited behind the Aurelian Walls, since sieges of Rome had already broken two tetrarchic armies. Instead he consulted the Sibylline Books, received the oracle that 'the enemy of the Romans' would perish that day, and led his army out to fight with the Tiber at its back, by the Milvian Bridge on the city's northern approach. His line collapsed, the pontoon bridge behind it gave way, and Maxentius drowned in the river in his armor. The next day his head was carried into Rome on a spear. One of Constantine's first acts in the city was to disband the Praetorian Guard for good. The corps that had made and unmade emperors for three centuries ended there, and its fortified camp was demolished.

Then there's the sign, and here we have to handle the sources as evidence, one witness at a time. Lactantius, writing within a few years, says Constantine was told in a dream the night before the battle to mark a heavenly monogram on his soldiers' shields. Eusebius wrote a life of the emperor after his death, a quarter-century later, and reports what Constantine had told him under oath. He describes a cross of light over the sun, seen by the whole army on the march, with the words 'by this, conquer.' That story is missing from Eusebius's own earlier history of the period. A pagan panegyrist of 313 credits an unnamed 'divine mind.' The Arch of Constantine, dedicated by the Senate in 315, says only *instinctu divinitatis*, 'by the prompting of divinity,' and the vagueness looks deliberate. A panegyric of 310 had already given Constantine a vision, of Apollo. What we have is layer on layer of retellings, each more Christian than the last.

What followed is certain. From 312 onward Constantine's patronage flowed openly to the church, in restitution, legal privileges for the clergy, and the basilica that became the Lateran cathedral, built on the razed barracks of Maxentius's horse guard. Whatever happened before the battle, we can trace its consequences in the buildings and the laws.`,
    whyItMatters: `As a battle, the Milvian Bridge decided only which emperor held Italy. It changed the Mediterranean world because the winner publicly credited his victory to the Christian God and governed accordingly. Christians were perhaps a tenth of the empire's population, and what Constantine handed them was the patronage machine itself, with its money, buildings, legal standing and access. One convert at the top of a patronage state outweighed three centuries of growth from below. The layered accounts of the vision teach a second lesson, about evidence. Conversion stories are composed backward, by the winners, and the emperor's own version grew a cross in the sky only after decades, and in front of an audience of bishops. The honest summary is that we know exactly what Constantine did, and can only guess at what he saw.`,
    misconception: {
      claim:
        'Constantine saw the cross, converted on the spot, and made the empire Christian.',
      correction:
        "The two main accounts conflict. The earlier one describes a private dream, and the vision in the sky appears only in a life written after his death. Constantine was baptized on his deathbed in 337, and Christianity became the state religion under Theodosius in 380, sixty-eight years after the battle.",
    },
    connects: ['abdication-305ce', 'great-persecution-303ce', 'christian-growth-170ce'],
    sources: [
      {
        author: 'Lactantius',
        work: 'On the Deaths of the Persecutors',
        note: 'The earliest account of the sign. His version has a dream and a mark on the shields, and no vision in the sky.',
      },
      {
        author: 'Eusebius',
        work: 'Life of Constantine',
        note: "A bishop's panegyric written after the emperor's death, and our only source for the cross in the sky. It doesn't appear in Eusebius's own earlier Ecclesiastical History.",
      },
      {
        author: 'Timothy Barnes',
        work: 'Constantine and Eusebius',
      },
    ],
  },
  {
    id: 'solidus-312ce',
    year: 312,
    dateNote: 'c.',
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Solidus',
    headline:
      'Constantine mints a gold coin at seventy-two to the pound and never cheapens it, and the solidus holds its weight longer than the western empire holds together.',
    tags: ['economic'],
    control: {},
    body: `Around 312 Constantine fixed a new gold coin, the solidus, at seventy-two to the Roman pound, about four and a half grams each. It replaced Diocletian's aureus, which was heavier and minted less consistently. What made the solidus the most successful currency in western history was less its standard than the discipline behind it. It was never debased. It kept its full weight and purity through the fall of the western empire and far beyond, and carried on essentially unchanged as the Byzantine nomisma into the eleventh century. It was struck, weighed and trusted from Gaul to the ports of the Indian Ocean, where a sixth-century merchant could report that the gold coin of the Romans was honored by kings who had never seen Rome.

All that gold had to come from somewhere. The war chests of defeated rivals fed the mints, new taxes were made payable in gold, among them a hated levy on merchants, and once Constantine had won the east, the treasures piled up in the pagan temples were inventoried and melted down. The state paid its cash gifts to the troops and its senior salaries in solidi, and more and more it demanded its taxes the same way.

The achievement had a social limit. The base-metal small change that ordinary people were paid in and shopped with went right on inflating. So the economy split into two tiers, with stable gold above and sinking bronze below, and a state and an elite that had escaped the third-century inflation floated on top of wage-earners who hadn't.`,
    whyItMatters: `Debasement had been a slow tax on trust, and Constantine restored trust only where the state needed it, in army pay, high finance and tax collection. That selectiveness is what's worth arguing about. The monetary recovery was real, but it was concentrated at the top, and that shape mattered for centuries. Reliable gold became the backbone of the eastern empire's long survival. If you want a single answer to why Constantinople could always hire another army or ransom its way out of another siege long after the west, short of gold, could not, this is a plausible one. I'd count a coin that outlasted the state that minted it by six hundred years as one of the quietest and largest facts of the era.`,
    connects: ['debasement-215ce', 'prices-edict-301ce', 'milvian-312ce'],
    sources: [
      {
        author: 'Anonymous',
        work: 'De Rebus Bellicis',
        note: "A reform pamphlet from the late fourth century that blames Constantine's release of the temple gold for making the rich richer and grinding down the poor. It's a hostile audit of the reform, written from inside the empire.",
      },
      {
        author: 'Kenneth W. Harl',
        work: 'Coinage in the Roman Economy',
      },
    ],
  },
  {
    id: 'milan-313ce',
    year: 313,
    era: 'dominate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Edict of Milan',
    headline:
      'Constantine and Licinius grant every cult the freedom to worship and order confiscated Christian property returned, offering toleration to all and compensation to one.',
    tags: ['religious', 'legal'],
    markers: [{ type: 'political', label: 'Milan', at: [9.19, 45.46] }],
    control: {},
    body: `Early in 313 Constantine met Licinius at Milan, sealed the alliance by marrying his half-sister Constantia to Licinius, and agreed on a common religious policy. The text we have survives as a letter from Licinius to his governors, posted at Nicomedia that June. Christians and everyone else were to be free to practice their religion without restriction, in carefully neutral wording that invokes 'whatever divinity sits in heaven.' Every church, meeting house and property confiscated in the persecution was to go back to the Christian communities at once, and the treasury would compensate anyone who had bought them.

Almost everything about the traditional name is wrong. Technically it wasn't an edict. It was issued from Nicomedia, not Milan, and it didn't legalize Christianity, because the dying Galerius had already conceded toleration in 311. What was really new lay elsewhere. The restitution clause treated churches as corporate bodies that could own property, recover it and go to court over it, which gave Christianity a skeleton inside Roman law. The neutrality was new as well, an empire choosing, for the moment, to have no official object of worship at all.

The even-handedness lasted about as long as the ink took to dry. Within a few years Constantine had exempted the clergy from costly civic duties, recognized the bishops' courts and begun pouring imperial money into basilicas, a kind of patronage no other faith received.`,
    whyItMatters: `The restitution clause matters more than the toleration clause, and the difference is worth dwelling on. A belief that is merely legal survives. An institution with a legal body, one that owns property, receives bequests and stands in court, gathers power. You can already see the legal skeleton of the medieval church in this document. The sequence also shows how slowly Christianization really happened, though popular history squeezes it into a single stroke. Toleration was wrung from a dying persecutor in 311, favor came from a victorious convert in 313, and establishment came under Theodosius in 380. Three generations separate 'legal' from 'official,' and most of the empire's inhabitants lived their whole lives inside that gap.`,
    misconception: {
      claim:
        'The Edict of Milan made Christianity the official religion of the Roman Empire.',
      correction:
        "The document granted free worship to every religion and gave confiscated Christian property back, which is toleration and favor, and Nicene Christianity only became the state religion under Theodosius in 380, sixty-seven years later. The text itself is a letter of Licinius issued from Nicomedia, and Galerius had already called off the persecution in 311, though Maximinus Daia kept it alive in the east until 313.",
    },
    connects: ['milvian-312ce', 'great-persecution-303ce', 'christian-growth-170ce'],
    sources: [
      {
        author: 'Lactantius',
        work: 'On the Deaths of the Persecutors',
        note: 'He preserves the Latin text of the Nicomedia letter, and what we know of the "edict" rests on him and on Eusebius’s Greek version.',
      },
      {
        author: 'Eusebius',
        work: 'Ecclesiastical History',
        note: 'He gives a Greek translation, framed in his own way as a triumph of providence.',
      },
    ],
  },
  {
    id: 'constantine-sole-324ce',
    year: 324,
    era: 'dominate',
    weight: 2,
    reliability: 'well-attested',
    title: 'Constantine Alone',
    headline:
      'Constantine destroys Licinius at Adrianople and Chrysopolis, and for the first time in forty years one man rules the whole empire, a Christian who is laying out a new capital on the Bosporus.',
    tags: ['succession', 'military', 'constitutional'],
    markers: [{ type: 'battle', label: 'Chrysopolis', at: [29.02, 41.02] }],
    control: {},
    body: `The partnership made at Milan went bad the way shared supreme power always had. A first war in 316 stripped Licinius of most of the Balkans, and a second, in 324, finished him. Constantine presented it as a rescue. Licinius, who ruled the Christian-dense east, had drifted into a low-grade repression, purging Christians from his palace and army and restricting the councils of bishops. Or so our sources claim, and they are Constantine's sources. The campaign was short and complete. Licinius was beaten at Adrianople in July, his fleet lost the Hellespont to Constantine's eldest son Crispus, and in September the last Licinian army broke at Chrysopolis, on the Asian shore of the Bosporus. Constantia negotiated her husband's surrender on the promise of a comfortable retirement. Within a year he was hanged on a charge of treason. For the first time since 285, the empire had a single ruler.

Sole rule quickly took the shape Diocletian would have recognized as the very disease he had tried to cure, which was dynasty. Constantine's sons were made Caesars, and the tetrarchic college of tested generals gave way to a family firm. The theology changed too. Jupiter and Hercules were retired in favor of the Christian God, whose favor the house now claimed as its right to rule. Within weeks of Chrysopolis, Constantine walked the line of the walls for a new city on the site of Byzantium, above the strait where the war had ended. Within a year he had summoned every bishop in the empire to Nicaea to settle the faith he had just adopted. Unification, a new capital and a general council of the church all came inside about eighteen months, a coherent program carried out at speed.

That unity rested on one man, though, and nothing in the structure held it in place. At Constantine's death in 337 the empire was divided again among his sons, and after 395 the halves never came back together. The empire had already learned to be plural, and one man's victories couldn't undo that.`,
    whyItMatters: `Chrysopolis ended the forty-year experiment with a college of emperors promoted on merit, and it ended it with the oldest answer there was, a dynasty, now joined to a new religion. That union, tested at Nicaea and housed at Constantinople, became the template for the Byzantine millennium and, beyond it, for Christian monarchy across Europe, with rulers made legitimate by the church their office protected. The move east deserves just as much weight, because it followed the money. The east had the taxpayers, the cities and the recruits, and Constantine's choice of capital confirmed that economic fact. When the halves separated for good in 395, the half holding the treasury, the short frontier and the capital was the one he had picked. That's why an event in 324 belongs in any honest explanation of 476.`,
    connects: ['milvian-312ce', 'milan-313ce', 'abdication-305ce'],
    sources: [
      {
        author: 'Eusebius',
        work: 'Life of Constantine',
        note: "He turns a power struggle between two ambitious emperors into a holy war of liberation, and Licinius's persecution may have grown in the telling.",
      },
      {
        author: 'Zosimus',
        work: 'New History',
        note: "A pagan historian writing around 500 who blames Constantine for nearly everything that came after. He gives us the hostile counter-tradition to Eusebius, and he's no more neutral than Eusebius is.",
      },
      {
        author: 'Averil Cameron',
        work: 'The Later Roman Empire',
      },
    ],
  },
];
