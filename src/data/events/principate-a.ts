// 30 BCE to 14 CE, the Augustan settlement

import type { RomeEvent } from '../../types';

export const PRINCIPATE_A_EVENTS: RomeEvent[] = [
  {
    id: 'egypt-annexed-30bce',
    year: -30,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: "Egypt Becomes the Emperor's Preserve",
    headline:
      "Within weeks of Cleopatra's death, Octavian annexes the richest country in the Mediterranean and shuts senators out of it, because whoever holds Egypt's grain holds Rome.",
    tags: ['economic', 'constitutional'],
    body: `Cleopatra took her own life in August 30 BCE, and within weeks Octavian had taken back Cyprus and annexed Egypt. Rome had two familiar ways of handling a country like this, a client king or an ordinary province for the Senate to staff, and he used neither. He made it something Rome had never had before, a territory governed by a prefect of mere equestrian rank (the wealthy order just below the senators) who answered to him alone. Senators and prominent equestrians weren't even allowed into the country without his personal permission. Below the prefect, the Ptolemaic machine kept running exactly as before, nome by nome and scribe by scribe, a bureaucracy older than Rome itself. Rome simply installed itself at the top of an apparatus that had been extracting the country's wealth for three thousand years. In the temples, the new ruler was carved as pharaoh. The first prefect, Cornelius Gallus, was a poet.

The reasons were practical. No other country shipped grain on Egypt's scale. By the Julio-Claudian period it supplied roughly a third of what fed the city of Rome, and because the harvest depended on the Nile flood, it was dependable in a way the rain-fed provinces weren't. The Ptolemaic treasure Octavian carried home paid his debts and his veterans' discharges, and Suetonius says so much money hit Rome at once that interest rates collapsed and land prices soared. Gallus soon showed how dangerous the post was. He covered Egypt with statues of himself and inscriptions celebrating his victories, and he was recalled, disgraced and driven to suicide by 26 BCE. From then on everyone understood that Egypt was to make no man great except one.

Augustus would later write that he had added Egypt to the empire of the Roman people, yet the Roman people's representatives couldn't so much as visit it. The province paid its grain and taxes into the emperor's own administration, its legions served under equestrian officers instead of senatorial legates, and it worked as the private endowment of the ruling house. It was the first demonstration, and the largest, that under the settlement to come some parts of the empire would belong to the emperor more than others.`,
    whyItMatters: `Egypt is the settlement of 27 BCE with the ceremony stripped away, three years early. The dangerous assets, meaning the grain, the treasure and the legions, went to one man, and the honors went to everyone else. Keeping senators out was a matter of arithmetic. Whoever held Egypt could starve Rome into agreement, so no senator was ever going to be given the chance. That logic held for the whole length of the Principate, and when Vespasian made his bid for empire in 69 CE, his first move was toward Egypt and its grain rather than toward Rome. The annexation also set a precedent that outlived every dynasty, with the emperor as the landowner of provinces whose revenues no public body ever audited. Under the Republic the state's finances had been argued over in the Senate, and now, more and more, they were run like a household's.`,
    misconception: {
      claim: 'After Actium, Egypt became a Roman province like any other.',
      correction:
        "Egypt was annexed at once, in 30 BCE rather than late in the reign, and it was never an ordinary province. No senator could enter it without the emperor's permission, its governor was an equestrian prefect instead of a senatorial proconsul, and its revenues flowed through the emperor's own administration. It was more the emperor's estate than a province, and it stayed that way for centuries.",
    },
    control: { aegyptus: 'provincial', cyprus: 'provincial' },
    markers: [{ type: 'political', label: 'Alexandria', at: [29.92, 31.2] }],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'He wrote more than two centuries later, and his explanation of the ban on senators already assumes the developed imperial system that the ban helped to create.',
      },
      {
        author: 'Strabo',
        work: 'Geography',
        note: "He toured Egypt as the friend and guest of an early prefect, so this is a contemporary insider's view, though hardly a critical one.",
      },
      {
        author: 'Augustus',
        work: 'Res Gestae',
        note: "'I added Egypt to the empire of the Roman people.' This is the official claim of public ownership, made for a country the public's own representatives were barred from entering.",
      },
    ],
    connects: ['actium-31bce', 'deaths-30bce', 'grain-dole-58bce'],
  },

  {
    id: 'first-settlement-27bce',
    year: -27,
    era: 'principate',
    weight: 3,
    reliability: 'well-attested',
    title: 'The First Settlement',
    headline:
      'Octavian hands the state back to the Senate in a stage-managed session, and the Senate begs him to keep the provinces where the legions are, then names him Augustus.',
    tags: ['constitutional'],
    body: `On 13 January 27 BCE, Octavian stood up in the Senate and gave the state back. Every province and every army, and every extraordinary power he had gathered during the civil wars, was returned, he announced, to the discretion of the Senate and the Roman people. The Senate responded as arranged. It begged him to reconsider, and it voted him a ten-year command over Hispania, Gaul and Syria, which happened to be the provinces holding the great majority of Rome's legions. Egypt was already his. The remaining provinces, mostly without armies, went back to proconsuls chosen the old way. Three days later the Senate gave him a new name, Augustus, and the Republic was declared restored. He would call himself princeps, the first citizen.

Cassius Dio, our fullest source, says flatly that the scene was scripted in advance with Octavian's inner circle, and the speech survives only as Dio's own reconstruction. Even so, I wouldn't call the performance simply a lie. Consuls were elected again and the courts sat. The Senate met and debated, governors of the public provinces rotated by lot, and the coinage celebrated the champion of Roman liberty. Men who could remember the proscriptions were entitled to conclude that the forms, at least, had come back, and that the alternative to the forms was more of what the forties had been.

The legal instrument was almost aggressively traditional. It was a provincia, a defined task voted to a magistrate, which is exactly what the Republic had given Pompey against the pirates. Augustus governed his provinces from Rome through legati, deputies of his own choosing, which was Pompey's Spanish arrangement stretched over a third of the world. In effect the provinces were sorted by armament. Wherever legions stood, on the Rhine, in the Spanish wars, in Syria facing Parthia, the governor was Augustus, and the Senate presided over the rest. Africa, which kept a single legion under a proconsul, was the exception that kept the principle decently blurred.

The name came from a motion by Munatius Plancus. Romulus had been considered and dropped, as too kingly, and too closely tied to the killing of a brother. Augustus carried no constitutional meaning at all, and that was what made it perfect. It was a word from the vocabulary of augury and consecration, the language of the gods' signs and of sacred things, and it suggested something enlarged and hallowed, slightly more than human. The honors piled up: an oak-leaf crown over his door for saving citizens, a golden shield in the Senate house proclaiming his virtues, laurels on the doorposts. None of these was an office. The offices he did hold stayed scrupulously ordinary, and he held the consulship year after year, as in theory any nobleman might.

Sulla had shown that power seized by force could be legalized afterward, and Caesar that a visible, permanent supremacy got you killed in a meeting room. The First Settlement combined the two lessons, and what it produced was a supremacy that was total and totally deniable.`,
    whyItMatters: `The real cleverness of the settlement was that the constitutional map and the military map were drawn to coincide. Wherever there were legions, the governor was Augustus, and the Senate got the rest, so the Republic was restored precisely where it had no teeth. Civil war no longer had a legal way in. To march on Rome a man first had to command legions, and to command legions he had to be Augustus's own legate, appointed by him and removable by him. That was the entire constitution, dressed up as an administrative convenience. It also explains why the question "when did the Republic end?" has no clean answer. Nothing was abolished, and people who lived through 27 BCE could disagree in good faith about what they were now living under. It's hard to organize against a system nobody can name, and that ambiguity was deliberate.`,
    control: {},
    spatialFocus: ['latium'],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'The set-piece account, with speeches Dio composed himself. He was a senator of the Severan monarchy, writing more than two centuries later.',
      },
      {
        author: 'Augustus',
        work: 'Res Gestae',
        note: "'I transferred the res publica from my own power to the control of the Senate and people.' This is the founder's own version, inscribed in bronze at his tomb.",
      },
      {
        author: 'Ronald Syme',
        work: 'The Roman Revolution',
        note: 'Reads the settlement as a facade over military despotism. Syme wrote it in 1939 with the dictators of his own day plainly in mind, so his reading has a context of its own.',
      },
    ],
    connects: ['actium-31bce', 'egypt-annexed-30bce', 'assassination-44bce', 'sulla-resigns-79bce'],
  },

  {
    id: 'standing-army-25bce',
    year: -27,
    yearEnd: 14,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Army Made Permanent',
    headline:
      'Augustus fixes the legions at twenty-eight, makes the Praetorian Guard permanent and pays every discharge from a treasury he founded, which leaves him the one patron of the state and of every soldier in it.',
    tags: ['military', 'constitutional'],
    body: `Between Actium and his death, Augustus turned the emergency armies of the civil wars into something Rome had never legally possessed, a permanent, professional, salaried army. Sixty-odd legions were cut down to twenty-eight, about 150,000 citizens, matched by roughly as many auxiliaries from the provinces, and they were stationed along the Rhine, the Danube and the eastern frontier, well away from Italy. Soldiering became a career. Service ran sixteen years at first, soon twenty plus time in reserve, at fixed pay, and it ended with a bounty of 12,000 sesterces or an allotment of land. Nine new Praetorian cohorts, the only substantial armed force in Italy, guarded the princeps. And in 6 CE a treasury just for the army, the aerarium militare, took over the discharge payments.

This answered the Republic's fatal defect. Ever since Marius, soldiers had depended on their generals for their retirement, because the Senate wouldn't legislate it. Armies had become their generals' clients, and roughly once a decade the clients had marched on Rome. Augustus nationalized the relationship, with himself standing in for the nation. The military oath was sworn to him and promotion ran through him. The aerarium militare was seeded with 170 million sesterces of his own money and kept going by new taxes on inheritances and auction sales, which made every veteran's pension a gift from the domus Augusta, the house of Augustus. The senatorial class hated the inheritance tax, and that, I suspect, was part of the point.

The size of the army was also, deliberately, a ceiling. Twenty-eight legions was what the tax base would bear, since the army consumed roughly half of imperial revenue, and it left no strategic reserve at all. The system worked as long as nothing was lost. When three legions vanished in Germany in 9 CE, their numbers were retired forever, and the empire's ambitions shrank to match its army.`,
    whyItMatters: `Augustus ended the century of the warlords by arranging that there could only be one. Everything the Senate had refused the veterans of Marius, Sulla and Pompey (pay, pensions, land, gratitude) now arrived stamped with a single family's name, and loyalty followed the pension. That is the deep structure of the Principate. The emperor's real position was as the army's universal patron, and the constitutional dress around it could be adjusted as long as that relationship held. The same design gave the Praetorians, the one armed force within reach of the capital, a standing veto over politics. They first used it openly in 41 CE, and in 193 they sold it outright.`,
    misconception: {
      claim: 'Rome always had its famous professional standing army.',
      correction:
        "For its first seven centuries Rome had no permanent army at all. Legions were raised for a campaign and, in theory, disbanded after it. The salaried, pensioned career army is an Augustan invention, and its cost, about half of all imperial revenue, governs the rest of Roman history.",
    },
    control: {},
    sources: [
      {
        author: 'Augustus',
        work: 'Res Gestae',
        note: "Itemizes his payments to soldiers and the treasury with an accountant's pride. The picture of the army as his personal benefaction is his own framing.",
      },
      {
        author: 'Tacitus',
        work: 'Annals',
        note: "The mutinies at Augustus's death, with men held past their terms, paid short and promised swamps for farms, show the distance between the scheme and life on the frontier.",
      },
      { author: 'Lawrence Keppie', work: 'The Making of the Roman Army' },
    ],
    connects: ['marius-reform-107bce', 'pompey-disbands-62bce', 'first-settlement-27bce'],
  },

  {
    id: 'augustus-consolidates-25bce',
    year: -25,
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Client-Kingdom Housekeeping',
    headline:
      "A king's death turns Galatia into a province, a scholar raised in Rome gets Mauretania, and Thrace stays loyal, all without committing a single new legion.",
    tags: ['military'],
    body: `In 25 BCE the client-king system needed some housekeeping. Amyntas of Galatia, a royal secretary who had changed sides to Octavian before Actium and been rewarded with a kingdom, died campaigning against the highlanders of the Taurus mountains, and rather than appoint a successor, Augustus took the kingdom as the province of Galatia. In the same season he installed Juba II on the throne of Mauretania. Juba was the son of the Numidian king who had killed himself after Thapsus, and he had been raised in Rome from infancy. He became a scholar who wrote Greek treatises on geography and history, and he was married to Cleopatra Selene, the daughter of Antony and Cleopatra. To the east, the Thracian dynasts were kept loyal as clients watching the road to the Bosporus.

None of this needed a new legion, and that was the method. Where a loyal dynasty functioned, Rome let it govern at its own expense and supply auxiliaries. Where one failed, through death, misrule or extinction, Rome annexed it, as it had once absorbed Pergamon by bequest. Client kingdoms were, in effect, provinces on probation, and their turns came one by one: Galatia's in 25 BCE, Judaea's in 6 CE, Mauretania's in 40 and Thrace's in 46.

Spain was the exception. Augustus settled all this from Tarraco, where he lay ill while his generals fought the last free peoples of the peninsula, the Cantabri, the Astures and the farther Gallaeci of the northwest. He shut the temple of Janus on that war in 25 BCE, but the mountains rose again once he had gone, and Agrippa finished it only in 19 BCE.`,
    whyItMatters: `If you read every colored region of the early empire on the globe as a conquest, you'll misread it. Much of it was acquired by probate and patience. Kingdoms were run at a dynast's expense until the dynasty failed, and then absorbed more or less by default. It was empire at a discount, because the client paid the costs of administration, policed his own hills and could be blamed for his own failures. The people chosen sent a message of their own. Juba and Selene, children of Rome's two most famous defeated enemies, reigned as Augustus's appointees. Rome defeated its enemies, then raised their children and put them to work.`,
    control: {
      galatia: 'provincial',
      'mauretania-caesariensis': 'client',
      'mauretania-tingitana': 'client',
      thracia: 'client',
      // Dio (53.25 to 26) ends the war in the same chapter as Juba's kingdom and Galatia, and then has
      // risings in 24, 22 and 19 (53.29, 54.5, 54.11): fought over until the next entry past Agrippa's
      'asturia-gallaecia': 'contested',
    },
    sources: [
      {
        author: 'Strabo',
        work: 'Geography',
        note: 'A contemporary, describing the client arrangements region by region as current events.',
      },
      { author: 'David Braund', work: 'Rome and the Friendly King' },
      {
        author: 'Cassius Dio',
        work: 'Roman History 53–54',
        note: "He puts the end of the Spanish war beside Juba's kingdom and Galatia, and then has to report one Spanish rising after another.",
      },
    ],
    connects: ['first-settlement-27bce', 'pompey-east-66bce', 'deaths-30bce'],
  },

  {
    id: 'second-settlement-23bce',
    year: -23,
    era: 'principate',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Second Settlement',
    headline:
      "Augustus resigns the consulship he has monopolized and takes instead, for life, two nearly invisible powers: a tribune's sacrosanct authority and a command that outranks every governor.",
    tags: ['constitutional'],
    body: `In 23 BCE Augustus nearly died, and then he rebuilt his position from the ground up. While he was gravely ill he handed his signet ring to Agrippa and his state papers to his fellow consul, and pointedly to no designated heir. Once he recovered he resigned the consulship, which he had held every year since 31, and took in its place the two powers that would define the emperor's position for three centuries. The first was tribunicia potestas, the full authority of a tribune of the plebs without the office itself. That meant personal sacrosanctity (to lay a hand on him was sacrilege), the veto, and the right to convene the Senate and the assemblies and to propose laws. The second was an imperium proconsulare maius, a provincial command that didn't lapse when he entered Rome and didn't yield to any governor it met. Both were his for life.

The consulship had become a liability. Holding one of the two chief magistracies every single year advertised his monopoly, and worse, it halved the supply of the prize the nobility coveted most. A conspiracy that same year, which cost Murena, a consul's kinsman, his life, suggested what blocked ambition could turn into. The new powers carried the same authority without those costs, since they came with no colleague, no election and no year's end. From 23 BCE the count of his tribunician years became the official measure of his reign, stamped on coins and inscriptions, and every emperor after him dated his rule the same way, by the years of a tribune's power.

Every piece had a republican pedigree. The tribunician power descended from the plebeian secession of 494 BCE. It was the office of the Gracchi, the people's protector, the most popularly respectable authority Rome possessed. The overriding proconsular command had its precedents in the extraordinary commissions voted to Pompey against the pirates and against Mithridates. Nothing was invented. What was new was that the powers were combined, detached from any office and made permanent, and no republican power had ever been all three at once. A tribune had served for one year, with colleagues, and only in the city, whereas Augustus would hold this power for life and share it only with a partner of his choosing, first Agrippa and later Tiberius.

The presentation was as deliberate as the substance. The tribunician power stood out in front, showing the emperor as the sacrosanct guardian of the people, while the maius imperium, the actual command of the armies, stayed decently in the background and was rarely named. Cassius Dio, looking back from the third century, drops the pretense and says the arrangements simply were monarchy. Augustus, in the account of his life he left for his tomb, put it otherwise. He exceeded all in influence, he wrote, but held no more formal power than any colleague. In their own way, both statements are accurate.`,
    whyItMatters: `The Second Settlement completed the discovery that a monarchy could be assembled entirely from the Republic's own spare parts. Each power in the bundle had a republican pedigree and republican limits, such as annual terms, colleagues and geographical bounds, and the settlement kept the pedigrees while quietly deleting the limits. That is why no single act ever "ended" the Republic, and why opposition had nothing to aim at. To attack the bundle was to attack the tribunate or a proconsul's command, institutions older than anyone's grievance. It also made the position transferable, because a successor needed only the same powers voted to him again, which is exactly how Tiberius would be made. Notice, though, that no office was ever created. The Principate remained a set of personal grants to a named man, and they expired with him. So Rome got a monarchy without a crown, which meant a monarchy without a law of succession, and the bill for that kept arriving for four centuries.`,
    misconception: {
      claim: 'Augustus abolished the Republic and declared himself emperor.',
      correction:
        "On paper he abolished nothing and declared nothing: consuls, Senate, assemblies and courts all carried on, and the Republic was left standing, hollowed out and worn as a costume. His position was a bundle of familiar republican powers, a tribune's authority and a proconsul's command, voted to him and made lifelong and concurrent. 'Emperor' is our word, grown out of his use of imperator; his own word was princeps, first citizen.",
    },
    control: {},
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'Our main narrative. The chronology of 23 BCE is partly reconstructed, and Dio reads the year through the finished monarchy of his own day.',
      },
      {
        author: 'Augustus',
        work: 'Res Gestae',
        note: 'Claims he exceeded all in influence but held no more formal power than his colleagues, and never once mentions the overriding imperium.',
      },
      {
        author: 'Mary Beard',
        work: 'SPQR',
        note: 'Stresses that the settlements were improvised experiments, stabilized in hindsight, rather than the unrolling of a master plan.',
      },
    ],
    connects: ['first-settlement-27bce', 'plebs-secession-494bce', 'gracchus-tiberius-133bce', 'lex-gabinia-67bce'],
  },

  {
    id: 'concrete-engineering-20bce',
    year: -20,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Concrete Revolution',
    nonTerritorial: true,
    spatialFocus: ['latium', 'campania'],
    headline:
      'A mix of lime, volcanic ash and rubble lets Romans pour harbors into the open sea and vault spaces no cut-stone tradition could span, and architecture moves indoors.',
    tags: ['infrastructure'],
    body: `By the 20s BCE the Roman builder's decisive material had matured. Opus caementicium was lime mortar mixed with pozzolana, the volcanic ash of the Bay of Naples, binding rubble into a kind of artificial stone. It was cheap, semi-skilled workers could raise it, and, to the astonishment of contemporaries, it set underwater. At Caesarea, Herod's engineers were sinking wooden forms into the open sea and pouring a harbor where none had existed. Above all it freed architecture from the straight stone beam. Arches, vaults and eventually domes let Romans enclose space on a scale no column-and-lintel tradition could attempt. You can follow the line from the old vaulted sewers of the Forum to the Pantheon's forty-three-meter dome, still the largest ever built of unreinforced concrete.

Vitruvius, who wrote his handbook of architecture in these years, records the recipes. Faced with fired brick, concrete went up fast and stood up fairly well to fire, and it built warehouses, bath halls, basilicas, amphitheaters, aqueduct arcades and the tenement blocks of the capital. Where you see marble, it's mostly skin. Augustus's boast that he found Rome brick and left it marble describes a veneer over concrete bones.`,
    whyItMatters: `We usually explain Roman power by the legions, but a great deal of it was poured. Concrete made the urban equipment of Roman life, the baths, basilicas, harbors and aqueducts, reproducible almost anywhere by ordinary labor using local aggregate, and that is how provinces from Britain to Syria could be given Rome-shaped cities within a generation or two. Enclosing public space on a vast scale changed what a city was. The crowd indoors, warm, wet, fed and entertained, is a Roman invention with a material basis. When people say Rome's works outlasted Rome, they are mostly describing this substance.`,
    misconception: {
      claim: 'Roman concrete is a lost technology, stronger than anything modern engineering can produce.',
      correction:
        "The chemistry is well understood, and researchers have even identified the rare minerals that let Roman marine concrete keep strengthening in seawater for centuries. Modern structural concrete is far stronger in compression. Roman buildings survive because they were massively overbuilt and contain no steel reinforcement to rust from within, and, less obviously, because we only see the ones that lasted.",
    },
    control: {},
    sources: [
      {
        author: 'Vitruvius',
        work: 'De architectura',
        note: "A working manual dedicated to Augustus. It prescribes best practice, which the surviving buildings don't always follow.",
      },
      { author: 'Lynne Lancaster', work: 'Concrete Vaulted Construction in Imperial Rome' },
    ],
    connects: ['via-appia-312bce', 'insulae-urban-100bce', 'tarquinius-priscus-616bce'],
  },

  {
    id: 'women-legal-18bce',
    year: -18,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Women, Property, and the Marriage Laws',
    nonTerritorial: true,
    spatialFocus: ['latium'],
    headline:
      "Citizen women can own, inherit, divorce and run fortunes, and Augustus's marriage laws amount to the state's own confession that it can't make them behave.",
    tags: ['social', 'legal'],
    body: `A Roman woman never voted, never sat on a jury and never held office. She also never took her husband's name, and by the Augustan age she usually never came under his legal power either. In "free" marriage she remained, in law, part of her father's household, and when he died she became sui iuris, a person in her own right, owning and inheriting property under a guardianship the jurists themselves came to treat as a formality. She could start a divorce and recover her dowry. Wealthy widows and daughters ran estates, lent money and endowed public buildings. Cicero's letters show his wife Terentia managing his finances through his exile, and inscriptions across Italy record women as patrons of towns and guilds.

In 18 BCE Augustus aimed his legislation squarely at this world. His marriage laws made wedlock a civic duty. The unmarried and the childless were penalized in matters of inheritance, and fertility was rewarded, so that a freeborn woman with three children shed her guardian altogether. Adultery was turned from a family matter into a public crime, with a standing court, exile and the forfeiture of property. The elite resisted openly. Equestrians demonstrated against the rules at the games, and the legislation had to be patched for a generation. The final version, the Lex Papia Poppaea of 9 CE, was carried by two consuls who were, as Romans noted with relish, both bachelors. The law's most famous casualties were the emperor's own daughter and granddaughter, each exiled under his statute.`,
    whyItMatters: `Shut out of formal politics but with real capacity in property, Roman women could matter enormously in a system that never gave them a vote. Wealth gave them agency, and marriage was the wiring of political alliance, which made well-connected women the channels of power and sometimes its operators; Julia's marriages were the Augustan succession plan. The marriage laws, meanwhile, are among our best evidence for the limits of imperial power. The man who reorganized the world couldn't make the Roman elite marry and have children on command. The state's reach stopped at the household door, and that's worth remembering whenever the empire looks all-powerful on a map.`,
    misconception: {
      claim: 'Roman women were kept secluded and powerless.',
      correction:
        "In formal politics, yes, they were powerless. But Roman citizen women owned and inherited property, started divorces, appeared in public and in court, and once they were independent of a father they ran their own affairs, with the guardian reduced to rubber-stamping. That is a wider legal capacity than women had in classical Athens, or in much of Europe until the nineteenth century, and the real constraint on them was the lack of any political voice rather than seclusion.",
    },
    control: {},
    sources: [
      {
        author: 'Suetonius',
        work: 'The Deified Augustus',
        note: 'Records the laws and the public protests against them, and is anecdotal by design.',
      },
      {
        author: 'Susan Treggiari',
        work: 'Roman Marriage',
        note: "The standard modern account. Treggiari also warns that nearly all our evidence is elite, and a senator's widow tells us little about a laundress.",
      },
    ],
    connects: ['patria-potestas-440bce', 'twelve-tables-451bce', 'julia-dies-54bce'],
  },

  {
    id: 'danube-frontier-16bce',
    year: -16,
    yearEnd: 6,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Alpine and Danubian Conquests',
    headline:
      "In twenty years of unglamorous campaigning, Augustus's stepsons annex everything from the Alps to the Danube, the military spine the empire will defend for four centuries.",
    tags: ['military'],
    body: `Between 16 BCE and 6 CE, in a series of wars with no famous battles and few remembered names, Rome annexed everything between the Alps and the Danube. Its hands were free, since Agrippa had broken the last free peoples of Spain in 19 BCE, two centuries after the legions first landed there. Augustus's stepsons, Tiberius and his brother Drusus, took the Alpine lands and Raetia in a single season. Noricum, long a friendly kingdom, was absorbed with hardly a recorded fight. Years of grinding campaigns brought Pannonia under control and pushed Roman arms to the middle Danube, and downstream Moesia was organized as a military command covering the river's lower course. The trophy Augustus raised at La Turbie, in the Alps above Monaco, lists forty-five conquered peoples. It was the largest single expansion in Roman history, and almost nobody remembers it.

The point was connection. The conquests gave Italy a mountain shield, opened the land road from northern Italy through the Balkans to the East, and joined the Rhine armies to the Balkan armies along one continuous river line. In 6 CE the system was to be crowned by a pincer attack on Maroboduus's Marcomannic kingdom in Bohemia, and instead Illyricum rose behind the advancing armies. The revolt of the two Batos (both rebel leaders had the same name) took three years to crush, and at its height it tied down ten legions with as many auxiliaries. Suetonius calls it Rome's gravest war since Carthage. Tiberius ground it out. The news of the final surrender reached Rome, Velleius claims, just five days before the news of what had happened to Varus in Germany.

The frontier that emerged, running from the Alps down the Danube to the Black Sea, became the empire's military center of gravity. Within a century the Danube commands held more legions than any other sector, and within three centuries they were making emperors.`,
    whyItMatters: `The famous conquests are Gaul, Britain and Dacia, but strategically this one mattered more than any of them. The Danube line let troops and information move sideways across the empire's entire northern face, and it decided where the Roman army would live. The Illyrian provinces became its recruiting ground, then its officer corps, and then, with Aurelian, Diocletian and Constantine, the throne itself. Nearly every crisis that threatened the empire's existence over the next four centuries broke on this river: the Marcomannic wars, the third-century invasions, Adrianople. And the enormous cost of the Illyrian revolt fed directly into Tiberius's decision, seven years after it ended, that Germania wasn't worth a comparable price. I'd say the empire's final shape was set as much in the Bosnian hills as in the Teutoburg mud.`,
    control: {
      raetia: 'provincial',
      noricum: 'provincial',
      pannonia: 'provincial',
      dalmatia: 'provincial',
      moesia: 'provincial',
      'illyricum-north': 'provincial',
      // Agrippa's war of 19 (Dio 54.11). the bronze from the Bierzo has governors of a province beyond
      // the Douro here by February of 15 BCE
      'asturia-gallaecia': 'provincial',
    },
    sources: [
      {
        author: 'Velleius Paterculus',
        work: 'Roman History',
        note: 'Served through the Illyrian revolt as an officer under Tiberius, so he was an eyewitness. He was also a shameless flatterer of his commander.',
      },
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'The chief narrative for these decades, though it survives with gaps. Even in antiquity these unglamorous wars got thin coverage.',
      },
    ],
    connects: ['standing-army-25bce', 'first-settlement-27bce', 'cimbri-teutones-113bce'],
  },

  {
    id: 'germania-campaigns-12bce',
    year: -12,
    yearEnd: 9,
    era: 'principate',
    weight: 2,
    reliability: 'well-attested',
    title: 'To the Elbe',
    headline:
      "Drusus reaches the Elbe and dies after a fall from his horse, and twenty years of campaigns leave Germania looking like a province in the making, with camps, tolls, altars and a governor holding court, until it isn't.",
    tags: ['military'],
    body: `In 12 BCE Drusus crossed the Rhine and began the conquest of Germania. Four campaigns took him by canal and the North Sea to the Frisian coast, then overland to the Weser and finally to the Elbe. He died in 9 BCE after a fall from his horse. His brother Tiberius took up the command, transplanted forty thousand Sugambri to the Roman bank, and by 7 BCE could claim the country was pacified between the Rhine and the Elbe. A second round of hard fighting, which the Romans called the immensum bellum, the enormous war, filled the years 1 to 5 CE and ended with an army wintering deep inside Germania. By 6 CE Rome treated the conquest as complete and the administration as begun.

Archaeology confirms how seriously Rome meant it. Legionary bases stood far east of the Rhine, at Haltern on the Lippe. At Waldgirmes, deep in Hesse, a full civilian town was going up, with a forum, a basilica and a gilded equestrian statue of Augustus, and no rampart worth the name. An altar of the imperial cult for the German tribes was set up at the Ubian settlement that would become Cologne, on the model of Lugdunum's altar for Gaul. On the river itself, two great military districts, the future provinces of Lower and Upper Germany, anchored eight legions. Publius Quinctilius Varus arrived as governor in 7 CE, held assizes and levied tribute, which is the job description of a peacetime administrator.

The machinery of integration worked on people too. Arminius, the son of a Cheruscan chief, commanded German auxiliaries in Roman service, held citizenship and equestrian rank, and spoke Latin. He was exactly what the empire manufactured everywhere, the local aristocrat won over to Rome's side. In Germania, the co-opting had run ahead of the conquest.`,
    whyItMatters: `These campaigns undo the comfortable story that Germania was unconquerable. It was half-conquered, with garrisons, taxes and towns under construction, a province in every sense except the final one. So what was destroyed in 9 CE was an investment rather than an expedition, which is why the loss proved decisive: Rome walked away from ventures that had failed their audit. The campaigns also show the empire's standard method, which was to conquer, co-opt the local elite and administer through them, and in Arminius that method produced the one man with the training, rank and inside knowledge to dismantle it. Rome's strength and Rome's vulnerability came from the same policy, and nowhere is that clearer than east of the Rhine.`,
    control: {
      'germania-magna': 'transient',
      'germania-inferior': 'provincial',
      'germania-superior': 'provincial',
    },
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'Our main connected narrative, written two centuries later.',
      },
      {
        author: 'C. M. Wells',
        work: 'The German Policy of Augustus',
        note: 'Argued from the forts that Rome was building a real province, and excavations since, above all the town at Waldgirmes, have strengthened the case.',
      },
    ],
    connects: ['danube-frontier-16bce', 'gallic-wars-58bce', 'standing-army-25bce'],
  },

  {
    id: 'imperial-cult-12bce',
    year: -12,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Imperial Cult',
    nonTerritorial: true,
    spatialFocus: ['asia', 'gallia-lugdunensis'],
    headline:
      'Provincial cities compete for the honor of building temples to Rome and Augustus, and worship of the living emperor becomes a technology of loyalty, invented mostly from below.',
    tags: ['religious'],
    body: `In 29 BCE the cities of Pergamon and Nicomedia asked permission to build temples to Octavian. He granted it on terms: the goddess Roma had to share the cult, and Roman citizens living there were to worship the deified Julius instead. In 12 BCE Drusus dedicated an altar of Rome and Augustus at Lugdunum, where representatives of sixty Gallic communities gathered each August for festivals and games and to elect a high priest. In effect it was a provincial assembly organized as a religion. In Italy itself, where a living god would have jarred, the forms were subtler. People made offerings to the emperor's genius, his guardian spirit. Freedmen ran neighborhood shrines of the Lares Augusti, which gave an ambitious class without the full honors of citizenship a civic role. Divinity proper waited until death made it official.

Little of this was imposed. Cities competed for the honor of a temple as they competed for everything, a provincial priesthood was the summit of a local career, and the festivals were paid for and enjoyed locally. The Greek East had honored kings, and even Roman proconsuls, in this way for centuries. The cult spoke an old language, and now it had a single addressee.`,
    whyItMatters: `The cult solved a problem no republican institution had faced, which was how millions of people who would never see Rome could feel part of it. It gave the empire a shared calendar, a festival economy and a career ladder for provincial elites, all aligned on one household, so that loyalty became something visible and sociable that people paid for locally. Asking whether anyone "really believed" the emperor was a god misses how ancient religion worked. Sacrifice was the grammar of respect for overwhelming power, and the work the ritual did was social rather than theological. That is also why refusing it came to matter so much later. When Christians declined the pinch of incense, their contemporaries heard something much graver than private doubt, a resignation from the human community. The Principate's most effective instrument of rule involved no soldiers at all.`,
    control: {},
    sources: [
      {
        author: 'S. R. F. Price',
        work: 'Rituals and Power',
        note: 'The modern reframing. Price suggests we stop asking whether the worship was sincere and ask what the ritual accomplished.',
      },
      {
        author: 'Suetonius',
        work: 'The Deified Augustus',
        note: 'Preserves the policy of no temples to himself except jointly with Roma, and none at all in Rome.',
      },
    ],
    connects: ['state-cult-400bce', 'first-settlement-27bce', 'virgil-program-38bce', 'freedom-greeks-196bce'],
  },
  {
    id: 'horace-augustus-12bce',
    year: -12,
    dateNote: 'c.',
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: "Horace's Letter to the Emperor",
    headline:
      "Augustus complains that Horace never writes to him, and the poem Horace sends back holds Rome's most famous line about the Greeks.",
    tags: ['culture'],
    body: `Around 12 BCE Augustus wrote to Horace with a complaint, and Suetonius quotes it: was the poet afraid it would hurt him with posterity to be seen as the emperor's friend, that he wrote so many verse letters to other people and none to him? Horace answered with a long poem in the form of a letter to Augustus, about Roman poetry and what it owed. In the middle of it come the lines generations of schoolchildren learned by heart, *Graecia capta ferum victorem cepit et artes intulit agresti Latio*: captive Greece took her rough conqueror captive, and brought the arts into rustic Latium. Rome, he goes on, came late to Greek books, and only at peace after the Punic wars did a Roman begin to ask what Sophocles and Aeschylus had to offer.

Horace knew his Greeks at first hand. His father, a freedman, had sent him to study at Athens, and he was there in 44 when Brutus came recruiting. Back in Italy after Philippi, with his farm confiscated, he made his name with satires, and then in his *Odes* did in Latin what Alcaeus and Sappho had done in Greek six hundred years before. His proudest boast was that he was the first to bring their songs into Italian measures. The city around him was dressing itself in Greek too. Augustus's statue from Prima Porta copies the pose and proportions of a famous Greek bronze, the Spear-bearer of Polyclitus, and Greek scholars came to Rome to write. Dionysius of Halicarnassus, who arrived in 30, spent twenty-two years learning Latin and writing a history meant to show Greeks that the Romans had been Greeks all along.`,
    whyItMatters: `Horace's line is quoted so often because it puts the whole relationship into one paradox, and because it was written to the emperor himself, as the view from the top. By now the argument Cato had lost was over. An educated Roman read Greek, quoted Greek and built in Greek forms, and the new regime presented itself as the heir of both. The epic of Rome's beginnings was an answer to Homer, and Rome's early history was being written for Greek readers by a Greek. That double inheritance, Greek and Latin read together, is what the empire's east and west shared for centuries, and what later Europe meant by the classics.`,
    misconception: {
      claim: 'The Romans simply copied Greek culture because they had little of their own.',
      correction:
        'They borrowed openly and said so, but they changed what they took. Roman law owed the Greeks little, concrete and the arch let Romans build what no Greek had, and Quintilian could claim satire as wholly Roman. Even Virgil, who follows Homer closely, wrote a different kind of poem.',
    },
    control: {},
    spatialFocus: ['latium', 'achaea'],
    markers: [
      { type: 'political', label: 'Rome', at: [12.48, 41.89] },
      { type: 'political', label: 'Athens', at: [23.73, 37.97] },
    ],
    sources: [
      {
        author: 'Horace',
        work: 'Epistles 2.1 and Odes 3.30',
        note: 'The letter to Augustus (the lines on captive Greece are 156 to 163) and his boast about Greek song.',
      },
      {
        author: 'Suetonius',
        work: 'Life of Horace',
        note: "Quotes Augustus's letters to the poet, including the complaint that prompted this one.",
      },
      {
        author: 'Dionysius of Halicarnassus',
        work: 'Roman Antiquities 1.4–7',
        note: 'Explains why a Greek spent twenty-two years in Rome writing its early history.',
      },
      {
        author: 'Paul Zanker',
        work: 'The Power of Images in the Age of Augustus',
        note: 'On how Augustan Rome dressed itself in classical Greek forms, from the Prima Porta statue down.',
      },
    ],
    connects: ['virgil-program-38bce', 'greek-absorption-160bce', 'livius-andronicus-240bce'],
  },

  {
    id: 'judaea-province-6ce',
    year: 6,
    era: 'principate',
    weight: 1,
    reliability: 'well-attested',
    title: 'Judaea Becomes a Province',
    headline:
      "Rome deposes Herod's son for misrule, sends an equestrian prefect and counts the population, in a census that plants the resistance theology of the next sixty years.",
    tags: ['constitutional', 'religious'],
    body: `In 6 CE Augustus deposed Herod's son Archelaus, whose decade of misrule in Judaea had brought complaining embassies from his own subjects, and annexed the territory as a province. Like Egypt, it was governed by an equestrian prefect, based at Caesarea on the coast rather than at Jerusalem, with a small force of locally raised auxiliaries. Publius Sulpicius Quirinius, the legate of Syria, then counted and assessed it, as Rome always did with a new acquisition. The census of Quirinius turns up in history twice. Once it's routine provincial bookkeeping, and once it's in the Gospel of Luke, which ties Jesus's birth to it. Matthew, though, sets the nativity under Herod the Great, who had died ten years earlier, and the discrepancy has occupied scholars ever since.

The census also seeded sixty years of trouble. Judas the Galilean raised the cry that registering for Roman taxation was slavery and that God alone was Israel's lord, founding the movement Josephus calls the Fourth Philosophy, the ancestor of the Zealots of 66. By its own standards Rome governed with unusual tact. No sacrifice in the imperial cult was demanded of Jews, the Temple offered sacrifice for the emperor rather than to him, and the prefect ruled through the high-priestly aristocracy. Tact went along with control, though. The prefect appointed the high priests and kept custody of their sacred vestments.`,
    whyItMatters: `In Judaea the imperial machine met the one province its toolkit couldn't digest. Everywhere else the sequence of client king, then prefect, then census, then tax worked because local religion could absorb Roman power into its usual honors. Here an exclusive God made the standard gestures of submission theologically explosive, and the census turned tax registration into a question about who owned Israel. The annexation also shows how thin Roman government really was: one equestrian, a few thousand auxiliaries and a co-opted priesthood, for a notoriously restive country. When that arrangement failed in 66 CE it failed catastrophically, and the road to the Temple's destruction begins with an accountant.`,
    control: { judaea: 'provincial' },
    markers: [{ type: 'political', label: 'Caesarea Maritima', at: [34.89, 32.5] }],
    sources: [
      {
        author: 'Josephus',
        work: 'Jewish Antiquities',
        note: 'Nearly our only narrative source. He was a rebel commander turned Roman client, explaining his people to their conquerors, and his own choices to both.',
      },
      { author: 'E. Mary Smallwood', work: 'The Jews under Roman Rule' },
    ],
    connects: ['pompey-east-66bce', 'augustus-consolidates-25bce', 'imperial-cult-12bce'],
  },

  {
    id: 'teutoburg-9ce',
    year: 9,
    era: 'principate',
    weight: 3,
    reliability: 'well-attested',
    title: 'Teutoburg Forest',
    headline:
      'Arminius, a Roman-trained officer, leads three legions into ambush country and destroys them in four days, and Rome, which could have avenged it, decides Germania is not worth the price.',
    tags: ['military'],
    body: `In September of 9 CE Publius Quinctilius Varus marched three legions, the Seventeenth, Eighteenth and Nineteenth, from their summer stations toward winter quarters, with six auxiliary cohorts, three cavalry squadrons and a long train of baggage and camp families. On the way he detoured to put down a reported rising. The report was the trap. It came from Arminius of the Cherusci, the commander of Varus's own German auxiliaries and a Roman citizen of equestrian rank, who had built a tribal coalition under Rome's nose. He guided the column into wooded, sodden, broken country, then rode off to spring the ambush. Over three or four days of running attacks, through rain and bog and against a turf rampart prepared in advance at Kalkriese, the army was annihilated. Varus fell on his sword. Perhaps twenty thousand died. Captured officers were sacrificed in groves, and all three eagles, the legions' sacred standards, were taken. Within weeks every Roman post east of the Rhine had been abandoned.

There had been warnings. Segestes, who was Arminius's father-in-law and also his enemy, denounced the plot and urged Varus to arrest the conspirators at the dinner table. Varus was an experienced administrator who had governed Syria and once crucified two thousand rebels in Judaea, yet he couldn't believe it of his trusted officer, his dinner guest, Rome's own creation. That disbelief belonged to the whole system. Arminius was exactly what imperial policy built everywhere, the loyal native elite, and he used everything Rome had taught him. He never once let the legions form a line of battle.

Augustus took it like a wound. Suetonius has him unshaven and unshorn for months, beating his head against a door and crying, "Quinctilius Varus, give me back my legions!" The three legion numbers were never used again. In military terms, though, Rome had not been beaten. Tiberius stabilized the Rhine at once, and from 14 to 16 CE Germanicus led eight legions back across the river. He buried the dead on the battlefield, recovered two of the three eagles, and fought Arminius to defeat in the open at Idistaviso. Then Tiberius recalled him. The campaigns were costing more than any taxable Germania could ever repay, and the new emperor, the best general Rome had, canceled the project. The river would be the frontier. Arminius was dead within a few years, murdered by his own kinsmen. Tacitus, who was no flatterer, calls him without doubt the liberator of Germany.

So the Rhine hardened from a pause into a fact, with eight legions in two military districts, watchtowers, fleets and a frontier culture that would last four centuries. Beyond it, Germania Magna stayed outside the empire, where the ambush had left it.`,
    whyItMatters: `The defeat matters less than the decision it triggered. Rome had absorbed far worse, at Cannae and at Arausio, and escalated, because the Republic's competitive politics rewarded conquest and could not stop bidding. The Principate could stop. One man now weighed provinces like investments, and Germania, poor in cities, elites and taxable surplus, failed the audit. The advice Augustus left to be read after his death, to keep the empire within its bounds, made the write-off official policy. To me this is the real turning point. The empire acquired the capacity to say no, and its shape stopped being an accident of ambition. What followed was a durable line between the Latin-speaking, city-building world inside the rivers and a Germanic world outside it, which Rome would raid, trade with, hire and fear, and never govern. Four centuries later, the peoples of that ungoverned world would cross the line in the other direction.`,
    misconception: {
      claim: 'After the Teutoburg disaster, Rome never crossed the Rhine again.',
      correction:
        "Germanicus took eight legions across the Rhine again and again between 14 and 16 CE, devastated the coalition behind the ambush, recovered two of the three lost eagles and beat Arminius in open battle. Punitive expeditions continued for generations, and Rome later held the agri decumates beyond the upper Rhine for a century and a half. What ended in 9 CE was the project of a taxed, governed province of Germania, and even that was Tiberius's choice, made on grounds of cost while Rome could still have pressed on.",
    },
    control: { 'germania-magna': 'rival-germanic' },
    markers: [{ type: 'battle', label: 'Teutoburg Forest', at: [8.4, 52.4] }],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History',
        note: 'The fullest narrative of the battle, written two centuries later. The four-day shape of the disaster is his.',
      },
      {
        author: 'Tacitus',
        work: 'Annals',
        note: 'His scene of Germanicus visiting the bone-strewn battlefield is among the most powerful in Roman literature, but remember it was written a century after the event, and written as literature.',
      },
      {
        author: 'Peter S. Wells',
        work: 'The Battle That Stopped Rome',
        note: 'Synthesizes the Kalkriese archaeology. The title overstates, since Rome stopped by choice, seven years and several battles later.',
      },
    ],
    connects: ['germania-campaigns-12bce', 'danube-frontier-16bce', 'standing-army-25bce'],
  },

  {
    id: 'augustus-dies-14ce',
    year: 14,
    dateNote: 'August 19',
    era: 'principate',
    weight: 3,
    reliability: 'well-attested',
    title: 'The Death of Augustus',
    headline:
      'After forty-four years of supremacy, the man who invented the job dies without leaving any legal way to fill it, an omission that will kill emperors for four hundred years.',
    tags: ['succession', 'constitutional'],
    body: `Augustus died at Nola on 19 August 14 CE, aged seventy-five, in the same room where his father had died. The story goes that he asked his friends whether he had played his part in the mime of life well enough to be applauded off, though it's too polished a story to trust. The transfer of power that followed was the smoothest Rome would see for a long time, and it was smooth precisely because none of it was legal inheritance. Tiberius already held the tribunician power and a commander's imperium by grants arranged years in advance, the armies had sworn their oath to him alongside Augustus, and the Senate had only to vote the remaining honors. The one piece of unfinished business was handled in the dark. Agrippa Postumus, the emperor's last surviving grandson, was killed by his guard on orders no one ever admitted giving.

It was the end of forty years of failed succession planning, all of it conducted through the family because no other instrument existed. Marcellus, his nephew, died at nineteen. Agrippa, the indispensable partner, died in 12 BCE. The adopted grandsons, Gaius and Lucius, died at twenty-three and eighteen. Julia, the daughter through whom every plan ran, was exiled under her father's own adultery law. That left Tiberius, adopted in 4 CE "for the sake of the state," as Augustus pointedly declared, and required in his turn to adopt his nephew Germanicus. Power was being steered two generations ahead through a chain of adoptions, marriages and shared powers, with a private household doing the work of a public constitution.

There was no law of succession because, legally, there was nothing to succeed to. The Principate was a bundle of powers voted to a named man, and they expired at his death. To create an office of emperor, hereditary or elective, would have conceded the monarchy that the whole settlement existed to deny. So every transfer from then on was improvised, with power shared before death where possible, adoption where biology failed, the Senate ratifying afterward and the armies going along for a price. The Rhine and Danube legions mutinied within weeks of the death. The soldiers understood that their contract had been with a person, and the person was gone.

Tacitus opens the Annals here, with senators competing in servility while Tiberius hedges every acceptance, and he adds the detail that, for him, indicts the whole era: how few were still alive, he writes, who had ever seen the Republic. The state Augustus left was stable, solvent and at peace, and it was built around a hole where its most important rule should have been.`,
    whyItMatters: `That missing law of succession was load-bearing. The settlement worked because it denied being a monarchy, the denial ruled out a throne, and without a throne there could be no law of inheritance, so the most dangerous moment in any monarchy's life, the handover, was left permanently unregulated. Count what filled the vacuum over the next four centuries: adoption while it worked, the Praetorians in 41, open auction in 193, and civil war in 69, 193, 238 and beyond. Most Roman emperors died violently, and the pattern begins here, long before any later decadence. Even when Diocletian finally dropped the republican mask, his engineered succession collapsed within a generation. Augustus solved nearly everything else for two hundred years. The one problem he left unsolved, because solving it would have meant confessing what he had built, went on killing his successors.`,
    misconception: {
      claim: 'Tiberius inherited the throne as the next in line.',
      correction:
        "It's natural to put it that way, but there was no throne and no line, because Roman law had no crown to bequeath. Augustus could leave Tiberius money and his name, while the powers had to be granted afresh, and the real preparation was years of shared rule, adoption and army oaths arranged in advance. Transfers with that preparation looked like inheritance, and the ones without it, which was most of them, were settled by the Guard or by civil war.",
    },
    control: {},
    spatialFocus: ['campania'],
    sources: [
      {
        author: 'Tacitus',
        work: 'Annals',
        note: 'The classic hostile account. Tacitus reads the whole Principate backward through the reigns that followed it.',
      },
      {
        author: 'Suetonius',
        work: 'The Deified Augustus',
        note: "The deathbed scenes come from court tradition. They're vivid and quotable, and we can't verify them.",
      },
      {
        author: 'Augustus',
        work: 'Res Gestae',
        note: "His own account, posted at his tomb. It's the self-obituary of a man describing absolute power as a series of honors gratefully received.",
      },
    ],
    connects: ['first-settlement-27bce', 'second-settlement-23bce', 'caesars-will-44bce', 'standing-army-25bce'],
  },
];
