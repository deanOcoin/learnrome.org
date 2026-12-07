// 509-264 BCE

import type { RomeEvent } from '../../types';

export const EARLY_REPUBLIC_EVENTS: RomeEvent[] = [
  {
    id: 'consuls-509bce',
    year: -509,
    dateNote: 'traditional',
    era: 'early-republic',
    weight: 2,
    reliability: 'reconstructed',
    title: 'Two Consuls, One Year',
    headline:
      'Rome replaces its king with two consuls who serve one year and can block each other, and keeps one-man rule in reserve for emergencies, capped at six months.',
    tags: ['constitutional'],
    body: `Once the kings were gone, Rome split royal power in two. The top office passed to a pair of consuls, elected for a single year. Each held the full *imperium* a king had held (command in war, jurisdiction, the power of life and death outside the city), and each could block the other completely. A consul could do almost anything except stop his colleague from stopping him. Add the one-year term and you can see what the arrangement was guarding against. Nobody was to hold supreme power alone, or to hold it for long.

There was a deliberate escape hatch, too. When divided command threatened disaster, usually because an enemy was at the gates, a consul could name a dictator: one man with full power, no colleague and no appeal, for six months at most. The Romans used the office dozens of times over the next three centuries, and the dictators went home on schedule. Their story of Cincinnatus is a parable about what the office was for. Called away from his plow, he won his war in sixteen days and was back behind it before a tenth of his term had run.

How much of this appeared all at once in 509 is another matter. The lists of consuls go back to that year, but historians doubt the earliest decades. The office may have grown through intermediate forms (the sources preserve odd titles like *praetor maximus*), and the tidy origin story looks like later Romans projecting their own system backward. What we can be sure of is where it ended up. By the time Rome enters reliable history, paired annual magistrates who can veto each other are how the state works, and they stay that way for four hundred years.

Collegiality (sharing power) and annuality (limiting it to a year) did the work of a constitution Rome never wrote down. Every later office followed the pattern, with censors, praetors and quaestors all serving in colleges, for fixed terms. A Roman could be as ambitious as he liked, but there would always be a colleague beside him and a successor waiting.`,
    whyItMatters: `The consulship was designed by people who assumed the worst about ambition, and it's remarkable that it worked for four centuries. Still, nothing in the Republic's system made concentrated power illegal. Its safeguards were time limits, and the dictatorship kept full one-man rule on the books as a respectable tool for emergencies. So when Sulla and then Caesar wanted absolute power, they didn't have to invent an office. They only had to take the time limit off one that already existed.`,
    misconception: {
      claim: 'Roman dictators were tyrants who seized power illegally.',
      correction:
        "That's how the word sounds to us, but for three centuries the dictatorship was a legal, respected emergency office. A consul named the dictator, the term was capped at six months, and dictators routinely stepped down early. The word only took on its modern meaning after Sulla and Caesar held the office without the time limit.",
    },
    control: {},
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita II',
        note: 'A year-by-year reconstruction, written some five centuries after the fact. Good for the shape of the Roman tradition, but the earliest consular lists may be partly invented.',
      },
      {
        author: 'Polybius',
        work: 'Histories VI',
        note: 'Describes the balanced constitution as it worked in his own day, the second century BCE, but assumes it was always that neat.',
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: "Argues that the consulship probably grew in stages, through transitional forms, and didn't appear complete in 509.",
      },
    ],
    connects: ['expulsion-509bce', 'servius-tullius-578bce'],
  },
  {
    id: 'cleisthenes-508bce',
    year: -508,
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Athens Becomes a Democracy',
    headline:
      'A year after Rome drives out its last king, Athens answers its own tyranny by putting power in the hands of every citizen who comes to the assembly.',
    tags: ['constitutional'],
    body: `In 510 the Athenians, with the help of a Spartan army, drove out Hippias, the last of the family of tyrants who had ruled them on and off for half a century. Two aristocrats then fought over what came next. When one of them, Isagoras, called in the Spartan king Cleomenes and tried to hand the city to three hundred of his friends, the ordinary Athenians rose, shut the Spartans up on the Acropolis for two days and sent them home. The winner was Isagoras's rival Cleisthenes, who, in Herodotus's phrase, had taken the people into his party.

His reform of 508 redrew Athens from the ground up. Every citizen was registered in his village or city ward, his deme, and the demes were grouped into ten new tribes, each with a share of the coast, the city and the inland country, so that no family or district could dominate one. A Council of Five Hundred, fifty from each tribe and new every year, prepared business for the assembly, where every adult male citizen could speak and vote. Athens also had ostracism, first used in 487, a vote to send one over-mighty man into exile for ten years, and by the middle of the fifth century it was paying citizens to sit on juries and choosing most officials by lot.

They came to call it *demokratia*, the power of the people, and they meant it literally. Citizen men decided war and peace by a show of hands, in person, often several thousand at a time on the hill called the Pnyx. Women, slaves and the many foreigners who lived in Athens had no vote at all.`,
    whyItMatters: `Rome and Athens threw off one-man rule within a year or two of each other and then built very different things. Athens gave power to the assembled citizens, chose officials by lot and paid the poor to take part. Rome kept power with elected magistrates and a Senate of former office-holders, and its assemblies voted in blocks, the most important of them weighted by wealth, without debate. Romans knew the difference and preferred their own. Polybius, a Greek who lived among them, admired Rome's mixed constitution and compared the Athenian people to a ship with no captain, and Cicero told a Roman jury that the Greek states had been ruined by the rashness of assemblies that sat down to vote. Two thousand years later the men who wrote the American constitution reached for the same two models, and mostly chose Rome's.`,
    misconception: {
      claim: 'Athenian democracy was government by elected representatives, like ours.',
      correction:
        'It was direct. The citizens themselves voted on laws and wars in the assembly, and most officials were chosen by lot, which Athenians thought fairer than elections because elections favor the rich and the famous. Only the generals and a few experts were elected.',
    },
    control: {},
    markers: [{ type: 'political', label: 'Athens', at: [23.73, 37.97] }],
    sources: [
      {
        author: 'Herodotus',
        work: 'Histories 5.66–78',
        note: 'Written about two generations later; the fullest account of how Cleisthenes came to power, though it says more about the struggle than about how the new system worked.',
      },
      {
        author: 'Aristotle (attributed)',
        work: 'The Athenian Constitution 20–22',
        note: 'Gives the details of the tribes, the demes and the council as Athenians of the 320s understood them.',
      },
      {
        author: 'Polybius',
        work: 'Histories VI',
        note: "A Greek admirer of the Roman constitution, who sets it against Athens to Athens's cost.",
      },
    ],
    connects: ['solon-594bce'],
  },
  {
    id: 'plebs-secession-494bce',
    year: -494,
    dateNote: 'traditional',
    era: 'early-republic',
    weight: 2,
    reliability: 'reconstructed',
    title: 'The Plebs Walk Out',
    headline:
      "Rome's commoners refuse to march until they get officers of their own, and the tribunes are born, protected by an oath that makes them untouchable.",
    tags: ['constitutional', 'social'],
    body: `In 494 the plebeians, the mass of citizens outside the closed circle of patrician aristocrats, staged the first general strike in recorded politics. The grievance was debt. Smallholders who borrowed to get through bad harvests and war years could be bound over to their creditors under an archaic arrangement called *nexum*, working their own land as bondsmen, or worse. With enemies in the field and the levy called, the plebs simply left. They marched out to the Sacred Mount, a few miles from the city, and refused to serve until something changed. Since the army was the citizen body, there was nobody else to call up against them.

The settlement created something no other ancient state had, the tribunes of the plebs. They were officers of the plebeian body itself, standing outside the regular magistracies of the Roman state, and their power rested on a collective oath. Anyone who harmed a tribune was accursed and could be killed with impunity. That protection, called sacrosanctity, let a tribune do with his own body what no law yet allowed. He could step between a magistrate and a citizen. Out of this grew the formal powers, first *auxilium*, the rescue of individuals, and eventually *intercessio*, the veto over public acts.

The details of the story are late and embroidered. The fable of the belly and the limbs, which the envoy Menenius Agrippa supposedly told the strikers, is a Greek rhetorical set piece pasted into the tale, and the tribunes' early powers were surely vaguer than Livy suggests. The institution itself is solid ground, though. For the rest of the Republic's life ten tribunes, elected every year, sat inside the Roman state as a licensed opposition. The plebs kept their own assembly, their own officials and their own temple treasury, a state within the state.`,
    whyItMatters: `Rome's constitution was struck bargain by bargain, under threat, and the tribunate is the classic case of a strike turned into permanent political machinery. That habit of converting conflict into institutions is why Rome survived two centuries of the kind of class struggle that broke Greek cities apart in massacre and counter-massacre. Building obstruction into the state had a long tail, though. The tribune's sacrosanct veto, invented to shield debtors from magistrates, is the same tool Tiberius Gracchus will use in 133 (and see used against him), and the same power Augustus will collect for life. The Republic's most creative safety valve was also the office easiest to exploit.`,
    control: {},
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita II',
        note: 'The Menenius Agrippa fable is a well-worn literary set piece, and the date and details of the secession are what Roman tradition handed down.',
      },
      {
        author: 'Dionysius of Halicarnassus',
        work: 'Roman Antiquities VI',
        note: 'The fullest account that survives, written under Augustus, though he pads it heavily with rhetoric.',
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: "Argues that later annalists read the tribunate's fully developed powers back into its beginnings.",
      },
    ],
    connects: ['consuls-509bce', 'servius-tullius-578bce'],
  },
  {
    id: 'persian-wars-490bce',
    year: -490,
    yearEnd: -479,
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Marathon, Thermopylae and Salamis',
    headline:
      "The Greek cities beat back two Persian invasions, and Herodotus's telling of it, free citizens against a king's subjects, becomes a story Rome borrows for its own wars in the East.",
    tags: ['military'],
    body: `In 490 Darius, king of Persia, sent a fleet across the Aegean to punish Athens and Eretria for helping the Greek cities of Ionia in their revolt against him. Eretria fell. At Marathon, on the coast north-east of Athens, the Athenian army, with a small force from Plataea, charged a larger Persian force across the plain and drove it to its ships. Herodotus counts 6,400 Persian dead and 192 Athenians, who were buried under the mound that still stands on the plain. His famous runner, Pheidippides, ran from Athens to Sparta before the battle to ask for help; the run from Marathon to Athens is a later story.

Ten years later Darius's son Xerxes came himself, with an army that crossed the Hellespont on two bridges of boats and a fleet to shadow it down the coast. Herodotus's figure for it, more than five million with the camp followers, is impossible, and modern guesses run from about a hundred thousand to a few hundred thousand. At the pass of Thermopylae a Greek force under the Spartan king Leonidas held the road for two days, until a local man showed the Persians a mountain path round it. On the third day Leonidas sent most of the army away and stayed to die with his three hundred Spartans and the Thespians and Thebans who remained. Athens was evacuated and burned. Then, in the narrow strait between the island of Salamis and the mainland, the Greek fleet, nearly half of it Athenian, caught the Persian ships in water too tight to maneuver and wrecked them while Xerxes watched from the shore. In 479 the Greeks won on land at Plataea, and Persia never invaded Greece again.

Nearly everything we know comes from Herodotus, who wrote in the next generation and talked to men who had fought. He set out to explain why Greeks and barbarians went to war, and in doing it he invented history as a kind of writing. Cicero called him the father of history, and in the same sentence pointed out how many tall stories he told.`,
    whyItMatters: `The Persian Wars gave the Greeks, and through them the Romans, a picture of the world in which free citizens of the West stand against the subjects of an eastern king. Rome stepped into the Greek part whenever it fought in the East. When a Roman army beat the Seleucid king Antiochus III at Thermopylae in 191, Cato the Elder won the battle by leading a column round by the mountain paths, as the Persians had done. In 2 BCE Augustus flooded a basin across the Tiber and staged a sea battle in which the two fleets were dressed as Athenians and Persians, and the Athenians won again. Roman wars against Parthia, and later against Sasanian Persia, were often told in the same frame, and the habit of casting a war in the East as Marathon over again outlived Rome by a very long way.`,
    misconception: {
      claim: 'Three hundred Spartans held off the whole Persian army alone at Thermopylae.',
      correction:
        'The Greek force at the pass was several thousand strong for the first two days. On the last day the three hundred Spartans fought beside about seven hundred Thespians and four hundred Thebans, and the Thespians, who chose to stay and die, are the ones the story usually forgets.',
    },
    control: {},
    spatialFocus: ['achaea', 'asia'],
    markers: [
      { type: 'battle', label: 'Marathon', at: [23.98, 38.12] },
      { type: 'battle', label: 'Thermopylae', at: [22.56, 38.8] },
      { type: 'battle', label: 'Salamis', at: [23.55, 37.95] },
      { type: 'battle', label: 'Plataea', at: [23.27, 38.22] },
    ],
    sources: [
      {
        author: 'Herodotus',
        work: 'Histories 6–9',
        note: 'Wrote within living memory and talked to veterans, but his numbers for the Persian army are impossible and his speeches are his own.',
      },
      {
        author: 'Aeschylus',
        work: 'The Persians',
        note: 'A play staged in 472 by a man who had fought at Marathon and probably at Salamis, and the only eyewitness account of the sea battle we have, told from the Persian side.',
      },
      {
        author: 'Cicero',
        work: 'De Legibus 1',
        note: 'Calls Herodotus the father of history, and adds that his book is full of fables.',
      },
      {
        author: 'Peter Green',
        work: 'The Greco-Persian Wars',
        note: 'A modern narrative that weighs Herodotus against the ground and the numbers.',
      },
    ],
    connects: ['cleisthenes-508bce'],
  },
  {
    id: 'cumae-474bce',
    year: -474,
    era: 'early-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Sea Battle off Cumae',
    headline:
      "Syracuse's fleet answers Cumae's call and destroys an Etruscan navy in the bay, and the Etruscan hold on Campania begins to fail just as Rome is finding its feet.",
    tags: ['military'],
    body: `Cumae, the old Euboean city on the Bay of Naples, spent its first centuries beside the strongest power in Italy. The Etruscans held the cities of inland Campania, Capua among them, and their fleets worked the sea that still carries the Greeks' name for them, the Tyrrhenian. In 524 Cumae had beaten off an Etruscan army, and the hero of that fight, Aristodemus, later made himself tyrant. He was the man who took in Tarquin the Proud after Rome threw him out, and the last king of Rome died at Cumae in 495 as the tyrant's guest.

In 474 an Etruscan fleet came against Cumae, and the city called on Hiero, tyrant of Syracuse. His ships met the Etruscans off Cumae and destroyed them. Hiero sent bronze Etruscan helmets from the spoils to Olympia, inscribed as a gift from Hiero son of Deinomenes and the Syracusans to Zeus, Etruscan spoils from Cumae. At least two survive, one in the British Museum and one at Olympia. Pindar wrote Hiero a victory ode that sets the battle beside Salamis and Plataea, with the lord of Syracuse hurling the Etruscans' young men from their ships into the sea.

Etruscan power in the south never recovered. Some fifty years later Samnites from the mountains took Capua and then Cumae itself, and the Etruscan cities of the north were left to face Rome without their southern partners.`,
    whyItMatters: `Rome grew up between the Etruscans and the Greeks, and off Cumae the balance between them tipped. The battle didn't make Rome, but it weakened the Etruscan cities just as Rome was beginning to fight them for the Tiber valley, and Veii fell a generation after Capua. Cumae shows up in the early Roman story in other ways too. When famine struck in 492, Rome sent to Cumae for grain, and Aristodemus, Tarquin's host and heir, seized the ships. For the Republic's first century, until the Samnites took it, the Greek city on the bay was Rome's nearest window on the Greek world, and sometimes a refuge for its enemies.`,
    control: {},
    spatialFocus: ['campania'],
    markers: [{ type: 'battle', label: 'Cumae', at: [14.0, 40.83] }],
    sources: [
      {
        author: 'Diodorus Siculus',
        work: 'Library of History 11.51',
        note: 'A short notice by a Sicilian writer of the first century BCE, drawing on earlier Sicilian historians.',
      },
      {
        author: 'Pindar',
        work: 'Pythian 1',
        note: 'A victory ode for Hiero written within a few years of the battle, and the nearest thing to a contemporary account.',
      },
      {
        author: 'Dionysius of Halicarnassus',
        work: 'Roman Antiquities 7',
        note: "Tells the rise and fall of Aristodemus at length, with a historian's taste for a tyrant's story.",
      },
      {
        author: 'Livy',
        work: 'Ab Urbe Condita 2.21 and 2.34',
        note: "Records that Tarquin died at Cumae in 495, and that Aristodemus seized Roman grain ships as the Tarquins' heir.",
      },
    ],
    connects: ['pithekoussai-770bce', 'syracuse-733bce', 'expulsion-509bce'],
  },
  {
    id: 'client-patron-460bce',
    year: -460,
    dateNote: 'c.',
    era: 'early-republic',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Patrons and Clients',
    headline:
      'Roman society runs on a hereditary exchange of protection for loyalty, a bond between unequals that organizes politics, welfare and law long before the state does.',
    tags: ['social', 'daily-life'],
    body: `What organized society in Rome, far more than class, was *clientela*, the hereditary bond between a patron and his clients. The patron was a man of wealth and standing, and he supplied what the early state didn't: someone to speak for you in court, loans that wouldn't ruin you, protection from the powerful, and a place at his morning reception, where favors were asked and granted. The client owed him attendance, deference, support in his feuds and, above all, his vote. The bond was sealed by *fides*, good faith with religious weight, and the Twelve Tables put a patron who cheated his client under a curse.

This is why Roman politics doesn't fit our categories. There were no parties and no platforms, because an election was a contest between networks of obligation, and a candidate brought out his own clients, his family's clients and his allies' clients. Welfare, credit and legal aid all ran through the same private channels, so the poor were tied to the rich one by one instead of standing against them together. The plebeian movement was the great exception, the moment when Romans organized horizontally, against the grain of the system.`,
    whyItMatters: `Clientela solves one of the Republic's deepest political puzzles: why did the Roman poor so reliably vote for aristocrats? And the bond never stopped growing in scale. When generosity is what buys loyalty, public generosity becomes a weapon, and that's the logic behind every gladiatorial show and grain handout still to come. Then, when the smallholders who anchored the system lost their farms, the bond moved to the one patron who could still deliver, the general. A late-Republican legion was a body of clients with weapons, and Marius, Sulla and Caesar were patrons before they were warlords.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    sources: [
      {
        author: 'Dionysius of Halicarnassus',
        work: 'Roman Antiquities II',
        note: "Presents clientela as a formal invention of Romulus. That's a founding myth for something that really grew up over generations.",
      },
      { author: 'Mary Beard', work: 'SPQR' },
    ],
    connects: ['rome-founding-753bce', 'plebs-secession-494bce'],
  },
  {
    id: 'twelve-tables-451bce',
    year: -451,
    yearEnd: -450,
    era: 'early-republic',
    weight: 2,
    reliability: 'reconstructed',
    title: 'The Twelve Tables',
    headline:
      'Rome writes its laws down and posts them in the Forum, so that priests and patricians can no longer keep the rules to themselves.',
    tags: ['legal', 'constitutional'],
    body: `In 451 Rome suspended its normal government and elected a board of ten men, the decemvirs, whose only job was to write the law down. Until then the law was custom, and custom was interpreted by patrician priests, so a plebeian could lose his farm or his freedom under rules he had no way to read. Two years and a political crisis later, the result went up in the Forum on twelve tablets. These were the Twelve Tables, the founding document of Roman law. Schoolboys were still learning them by heart three and a half centuries later, and Cicero had chanted them as a child.

What they contained was nothing like a charter of liberties. The Tables were procedure and private law, and much of it is grim. There are exact scripts for summoning a defendant to court, and rules for seizing debtors, including a notorious clause that let several creditors divide a debtor's body between them (later Romans insisted it was never applied literally). There is death for singing defamatory songs and death for theft at night, along with rules on burials, boundaries and inheritance. One clause banned marriage between patricians and plebeians, which wrote the caste line into statute.

Roman tradition wraps the code in drama. There's an embassy sent to study the laws of Athens, which historians doubt, and a second board of decemvirs that turned tyrannical. It fell when Appius Claudius tried to seize a free girl named Verginia and her father killed her rather than surrender her, a story built to echo Lucretia and the fall of the kings. The tablets themselves were lost, traditionally in the Gallic sack. What we have are quotations in later authors, enough to rebuild perhaps a third of the text.`,
    whyItMatters: `The real change was publication. The rules were harsh, but a harsh rule you can read is a different kind of power from a harsh rule your opponent keeps in his head. It can be cited, argued over and in time amended, and the ban on intermarriage lasted only six years. From this act of posting the rules comes the whole Roman legal tradition: the jurists, the praetor's edict, Justinian's codification and, through that, the civil law of most of Europe. The legion gets most of the attention, but Rome's most widely exported creation is the idea that law is a public text.`,
    misconception: {
      claim: "Rome's first written laws were a bill of rights protecting ordinary citizens.",
      correction:
        "Most of the Twelve Tables is harsh procedure: debt-bondage, capital penalties, even a ban on marriage between patricians and plebeians. What the plebeians won was publication. Once the rules were written down, they could be argued with.",
    },
    control: {},
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita III',
        note: 'The Verginia story is moral drama patterned on Lucretia, and the politics of the decemvirs have been heavily novelized.',
      },
      {
        author: 'Cicero',
        work: 'De Legibus',
        note: 'Mentions memorizing the Tables at school, which shows how much they still mattered three and a half centuries on.',
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: 'Doubts the Athenian embassy, but treats the code itself as authentic and datable.',
      },
    ],
    connects: ['plebs-secession-494bce', 'consuls-509bce', 'solon-594bce'],
  },
  {
    id: 'parthenon-447bce',
    year: -447,
    yearEnd: -432,
    era: 'early-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Parthenon',
    headline:
      "Athens spends its allies' money on a marble temple for Athena, and under Roman rule the Athenians build a small temple to the goddess Roma right in front of it.",
    tags: ['culture', 'religious'],
    body: `In 447 Athens began a new temple to Athena on the Acropolis, on the site of one the Persians had burned in 480. The building took nine years, the sculpture six more, and the money came, in part at least, from the tribute Athens collected from the cities of the Delian League, the alliance against Persia that Athens had turned into an empire. Pericles, the leading politician of the day, drove the program, and his enemies said he was decking the city out like a vain woman in jewels paid for by the allies.

The architects were Ictinus and Callicrates, and the sculptor Phidias oversaw the carving and made the statue inside, Athena in gold and ivory, about twelve meters high. The building is a marvel of small adjustments. Its floor rises gently toward the middle, its columns lean slightly inward and swell very slightly partway up, and hardly a line in it is quite straight, which is why it doesn't look stiff from below. Its sculptures were painted, and a frieze of riders, worshippers and gods ran round the walls inside the colonnade.

Phidias later made the gold and ivory Zeus at Olympia, one of the Seven Wonders. Nearly five hundred years later the emperor Caligula wanted it shipped to Rome and its head replaced with his own. Suetonius says the statue burst out laughing when the workmen came for it, and they ran.`,
    whyItMatters: `The Parthenon is where Greek architecture became a standard, and Rome measured itself against it for the rest of its history. Roman temples were built on Greek forms, the column orders above all, and Roman generals and emperors shipped Greek sculpture home by the boatload. The Romans also put themselves into the picture. Around 20 BCE Athens built a small round temple to Roma and Augustus on the Acropolis a few steps from the Parthenon's front, and in 61 CE bronze letters praising Nero were fixed across the Parthenon's own east front. The building outlived the gods and the empire it was made for: it became a church, then a mosque, and was wrecked by a Venetian shell in 1687.`,
    misconception: {
      claim: 'Greek temples and statues were plain white marble.',
      correction:
        'They were painted. Traces of red, blue and gold survive on the Parthenon sculptures and on many others, and ancient writers took the color for granted. The white ideal came from later admirers who only ever saw the weathered stone.',
    },
    control: {},
    spatialFocus: ['achaea'],
    markers: [{ type: 'founding', label: 'Athens', at: [23.73, 37.97] }],
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Pericles 12–14',
        note: "Written five centuries later; he preserves the quarrel over spending the allies' money, though the speeches are his own.",
      },
      {
        author: 'Suetonius',
        work: 'Caligula 22, 57',
        note: "Tells the story of the laughing Zeus among a list of omens before Caligula's death, without vouching for it.",
      },
      {
        author: 'Mary Beard',
        work: 'The Parthenon',
        note: 'A short history of the building from its making to the arguments over its marbles.',
      },
    ],
    connects: ['persian-wars-490bce', 'cleisthenes-508bce'],
  },
  {
    id: 'lex-canuleia-445bce',
    year: -445,
    era: 'early-republic',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Marriage Across the Orders',
    headline:
      'Five years after the Twelve Tables wrote the caste line into law, a tribune wins patricians and plebeians the right to marry each other, and the line begins to blur.',
    tags: ['legal', 'social'],
    body: `The Twelve Tables had done something remarkable, and ugly. They took the social boundary between patricians and plebeians and made it law, banning marriage across the two orders. In 445 the tribune Gaius Canuleius carried a law that repealed the ban. The stakes had more to do with dynasty than romance, because Roman marriage decided the status of the children. Under the ban a wealthy plebeian family could never turn its money into lineage, and a fading patrician house had no way to refresh itself with plebeian wealth. Legal intermarriage opened up exactly that exchange.

Canuleius had paired the marriage bill with a second demand, that plebeians be eligible for the consulship itself. That one was headed off. Rather than admit a plebeian consul, the patricians invented a substitute office open to both orders, the military tribunes with consular power. The dodge held for most of a century, but all the while the marriage law was doing its quiet work. Leading plebeian and patrician families began to interlock, and the men who later forced the magistracies open were more and more often the cousins and in-laws of the men holding them shut.`,
    whyItMatters: `Marriage is how caste systems come apart. The Lex Canuleia looks minor beside the great constitutional milestones, but it changed what the conflict was about. After 445 the struggle of the orders looks less like an oppressed class against its masters and more like new money negotiating its way in with old blood, at dinner tables as much as in the assemblies. The merged patrician and plebeian nobility that will run the middle Republic begins here, in the marriage contracts.`,
    control: {},
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita IV',
        note: "Canuleius's fiery speech is Livy's own composition, as was normal for historians of his time.",
      },
      { author: 'T. J. Cornell', work: 'The Beginnings of Rome' },
    ],
    connects: ['twelve-tables-451bce', 'plebs-secession-494bce'],
  },
  {
    id: 'patria-potestas-440bce',
    year: -440,
    dateNote: 'c.',
    era: 'early-republic',
    weight: 1,
    reliability: 'reconstructed',
    title: 'The Father Owns the Household',
    headline:
      'In Roman law the eldest living father holds power over everyone in his line, his grown sons own nothing, and adoption can rewrite who belongs to a family.',
    tags: ['daily-life', 'social'],
    body: `In Rome the basic unit of society was the household, the *familia*, rather than the individual. A familia meant everyone and everything under the power of its eldest living male, the paterfamilias. His *patria potestas*, the power of the father, struck even other ancient peoples as extraordinary. In principle it included the power of life and death, and in strict law a son of forty, even a serving consul, owned nothing while his father lived. Whatever he earned belonged to the household, and at most he managed an allowance, a *peculium*, the way a slave might. Custom and family councils softened the extremes, but the legal skeleton was real, and Romans were proud of it.

Marriage came in two forms. In the old one a wife passed into her husband's power as if she were his daughter. Over time, though, Romans came to prefer 'free' marriage, in which she stayed in her birth family, so her property never merged with her husband's and divorce was simple. And because the familia was a legal construct rather than a bloodline, adoption, even of adults, could move a grown man from one family into another completely. A Roman household also included its slaves and its freedmen, who carried the family name out into the streets.`,
    whyItMatters: `Take the Roman household seriously and a good deal of later history falls into place. Adoption made emperors, since Augustus, Trajan, Hadrian and the Antonines all came to power through a legal fiction that existed because family was a matter of law, whatever biology said. Free marriage, meant to protect a father's estate, gave elite Roman women property of their own and real leverage as a side effect, and that's how women formally barred from politics became political operators. The paterfamilias also gave Rome its master image of legitimate power. When Augustus finally accepted the title *pater patriae*, father of the fatherland, everyone understood exactly what he was claiming.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    sources: [
      {
        author: 'Gaius',
        work: 'Institutes',
        note: 'A law textbook from the second century CE, describing early institutions from six centuries’ distance, so the earliest forms have to be reconstructed.',
      },
      { author: 'Mary Beard', work: 'SPQR' },
    ],
    connects: ['twelve-tables-451bce', 'client-patron-460bce'],
  },
  {
    id: 'peloponnesian-war-431bce',
    year: -431,
    yearEnd: -404,
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Peloponnesian War',
    headline:
      'Athens and Sparta fight for twenty-seven years, and an exiled Athenian general writes the war down in a way Roman historians spend centuries trying to match.',
    tags: ['military'],
    body: `From 431 to 404 the two great powers of Greece fought each other, with one uneasy truce in the middle. Sparta, with the best infantry in Greece, led the cities of the Peloponnese. Athens, with its fleet and its empire of tribute-paying allies, ruled the sea. Thucydides, an Athenian who commanded in the war and was exiled for losing a town to the enemy, gave its cause in one line: the growth of Athenian power, and the fear it caused in Sparta.

Pericles's plan was to bring the people of Attica inside the city walls, let the Spartans burn the countryside, and raid theirs by sea. Then in 430 plague broke out in the crowded city and killed perhaps a quarter of the people, Pericles among them. Thucydides caught it and lived, and his description of the sickness and of how people behaved when no law or god seemed to matter any more is one of the most famous passages in ancient prose. In 416 Athens besieged the neutral island of Melos and killed or enslaved its people, and Thucydides gives the Athenian envoys the bleakest words in his book, that the strong do what they can and the weak suffer what they must. In 415 Athens sent a great armada to conquer Syracuse. Two years later it was destroyed, and the prisoners were penned in the city's stone quarries, where many of them died.

Sparta built a fleet with Persian money, won at sea at Aegospotami in 405, and starved Athens into surrender in 404. Xenophon says the walls of Athens were pulled down to the music of flute girls, by allies who thought that day the beginning of freedom for Greece.`,
    whyItMatters: `Rome learned from this war twice over, once from its historian and once from its empire. Thucydides set the standard for history as analysis, with speeches and with causes behind causes, and Roman historians wrote in his shadow. Sallust copied his clipped style, and Lucretius ended his long poem on the nature of things with the plague of Athens, turned from Thucydides into Latin verse. The second lesson was political. In 48 CE the emperor Claudius asked the Senate what had ruined Sparta and Athens, strong as they were in war, if not that they kept the people they conquered apart as foreigners, while Rome's founder had made enemies into citizens on the same day. I think it's still the best short answer to why Rome's empire outlasted theirs.`,
    control: {},
    spatialFocus: ['achaea'],
    markers: [
      { type: 'siege', label: 'Syracuse', at: [15.29, 37.06] },
      { type: 'political', label: 'Athens', at: [23.73, 37.97] },
    ],
    sources: [
      {
        author: 'Thucydides',
        work: 'History of the Peloponnesian War',
        note: 'A participant and the model of the critical historian, though the speeches are his own reconstructions and his account breaks off in 411.',
      },
      {
        author: 'Xenophon',
        work: 'Hellenica',
        note: 'Takes the story on from where Thucydides stops, through the surrender of Athens and beyond.',
      },
      {
        author: 'Tacitus',
        work: 'Annals 11.24',
        note: "Gives Claudius's speech in Tacitus's own words; a bronze tablet found at Lyon preserves part of the original, which rambles more.",
      },
    ],
    connects: ['parthenon-447bce', 'persian-wars-490bce'],
  },
  {
    id: 'state-cult-400bce',
    year: -400,
    dateNote: 'c.',
    era: 'early-republic',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Religion as Procedure',
    headline:
      'Roman state religion is a matter of exact ritual, with no creed and no promise of salvation, and whoever runs the ritual can bring the state to a halt.',
    tags: ['religious'],
    body: `Roman religion worked like a contract. The gods kept the state safe in return for exactly performed ritual, and this *pax deorum*, peace with the gods, was kept up by sacrifices done to the letter. A single stumble in an ancient prayer meant starting the whole ceremony again. There was no scripture and no doctrine to affirm, and nobody asked what you believed. What mattered was that the procedures ran correctly, and the men who ran them were the political class itself, holding priesthoods alongside their magistracies, rather than a separate priestly caste.

Before any public act, whether an assembly, an election or a battle, the auspices were taken. Someone watched the sky, fed the sacred chickens and read the signs. That gave ritual a second life as constitutional machinery. A magistrate who announced bad omens could dissolve an assembly, and a flaw found in the auspices could cancel an election after the fact. Consuls really did resign over a wrongly pitched augural tent. Obstruction by omen was lawful and unanswerable, and anyone who held the right priesthood could use it.`,
    whyItMatters: `A religion of procedure explains two things at once. First, it explains why Rome took in foreign gods so easily. Adding a cult only meant adding rituals, and Rome even formally invited enemy gods to change sides. Second, it explains the later collision with Christianity. Christians refused the procedures, and to Roman magistrates that looked like sabotage of the state's contract with heaven, something much more serious than private dissent. The political use of augury never went away either. When Bibulus tries to paralyze Caesar's legislation in 59 by watching the sky, he's firing a weapon that was loaded in this era.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    sources: [
      {
        author: 'Cicero',
        work: 'De Divinatione',
        note: 'Written by a serving augur who lets his characters argue that divination is false, which shows that Roman religion had room for its own skeptics.',
      },
      { author: 'Mary Beard, John North & Simon Price', work: 'Religions of Rome' },
    ],
    connects: ['numa-religion-715bce', 'augury-priesthoods-650bce', 'consuls-509bce'],
  },
  {
    id: 'socrates-399bce',
    year: -399,
    yearEnd: -387,
    era: 'early-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'Socrates Dies, and Plato Opens the Academy',
    headline:
      'Athens puts its most famous talker to death for impiety, and his pupil Plato opens a school in a grove outside the walls that gives the world the word academy.',
    tags: ['culture', 'religious'],
    body: `In 399, five years after the war was lost, a jury of five hundred Athenian citizens tried Socrates for impiety: for not recognizing the city's gods, for bringing in new divine powers, and for corrupting the young. He was seventy. He had written nothing, kept out of politics as far as a citizen could, and spent his life in the streets and exercise grounds asking people what they meant by justice or courage until they found they didn't know. Behind the charge lay politics. His followers had included Alcibiades, who went over to Sparta in the war, and Critias, the most violent of the Thirty, the oligarchs who ruled Athens after the surrender. He was convicted narrowly, proposed as his penalty that the city give him free meals for life, and was sentenced to death by a wider margin. A month later he drank the hemlock in prison.

His pupil Plato, a young aristocrat who was at the trial, spent the rest of his life writing dialogues in which Socrates goes on talking. Around 387, back from a visit to Syracuse that went badly (one story says the tyrant Dionysius had him sold as a slave), he began teaching by the grove of the hero Akademos outside the city wall. The Academy was less a university than a community of people doing philosophy, mathematics and astronomy together, and it outlived him. Aristotle studied there for twenty years, and later went to Macedon to teach the young Alexander.`,
    whyItMatters: `Rome took its philosophy from Athens, and much of it from this school and the ones that grew beside it. In 155 BCE the head of the Academy, Carneades, came to Rome as an envoy and set the young men of Rome arguing about justice. Cicero heard the Academy's head, Philo, in Rome and studied at Athens in 79, called himself an Academic all his life, and wrote philosophy in Latin in its manner, arguing both sides. Sulla, besieging Athens in 86, cut down the Academy's trees to build his siege engines. And Socrates' death became the pattern for a Roman who would not bend to an emperor: when Nero ordered Seneca to die, Tacitus says, Seneca asked for the poison Athens had given its condemned. The philosophy schools of Athens went on teaching until 529 CE.`,
    misconception: {
      claim: 'Socrates was executed simply for teaching people to think for themselves.',
      correction:
        'The charge was impiety, and behind it lay politics: Athens had just lost a war and lived through a bloody oligarchy led partly by men who had been his followers. He could also have escaped. Plato says his friends arranged it, and he refused.',
    },
    control: {},
    spatialFocus: ['achaea'],
    markers: [{ type: 'founding', label: "Plato's Academy", at: [23.71, 37.99] }],
    sources: [
      {
        author: 'Plato',
        work: 'Apology, Crito and Phaedo',
        note: 'By a devoted pupil who was at the trial, and the Socrates in them speaks for Plato as much as for himself.',
      },
      {
        author: 'Xenophon',
        work: 'Memorabilia',
        note: "A second pupil's account, plainer and more practical, which shows how much of Plato's Socrates is Plato.",
      },
      {
        author: 'Tacitus',
        work: 'Annals 15.64',
        note: 'Has Seneca, ordered to die by Nero, ask for the poison Athens gave those its courts condemned.',
      },
    ],
    connects: ['peloponnesian-war-431bce'],
  },
  {
    id: 'veii-396bce',
    year: -396,
    era: 'early-republic',
    weight: 2,
    reliability: 'reconstructed',
    title: 'The Fall of Veii',
    headline:
      'After a ten-year siege Rome destroys its Etruscan rival twelve miles up the Tiber, and for the first time keeps the conquered land for itself.',
    tags: ['military'],
    body: `Twelve miles north of Rome stood Veii, the southernmost great city of Etruria. It was richer than Rome, walled on a superb defensive site, and for a century it had been Rome's rival for the Tiber crossing and the salt route from the coast. In 396, after a siege that tradition stretches to ten years, the dictator Marcus Furius Camillus took the city, killed or enslaved its people, and ended the rivalry for good. It was the biggest thing Rome had ever done, and Rome did something new with the victory. Instead of settling for plunder and tribute, it annexed the place, and Veii's entire territory became Roman land.

The story comes to us in literary costume. There's a decade-long siege to echo Troy, an omen when the waters of the Alban Lake rose, and a tunnel dug under the walls so that Roman soldiers could burst up inside the citadel's temple. Underneath the costume, two details sound like genuine Roman habits. The army besieging Veii year-round is said to have been the first to receive military pay, the *stipendium*, and a citizen militia couldn't otherwise have wintered in the field. Before the assault, Rome also performed an *evocatio*, formally inviting Veii's patron goddess, Juno Regina, to leave her city for a better temple in Rome. She accepted, as the Romans told it, and her temple stood on the Aventine for centuries.

Rome absorbed Veii as thoroughly as it had conquered it. The captured territory roughly doubled Rome's land. Four new rustic tribes, the voting districts of the countryside, were organized on it, and parcels went out to Roman citizens, while some of the surviving Veientes were eventually made citizens too.`,
    whyItMatters: `Annexation is the innovation that matters here. Ancient city-states raided each other, ransomed each other's people and took tribute, but they didn't normally swallow one another whole. By taking Veii's land, and in time its people, into the Roman state, Rome turned a victory into lasting strength, in land and in farmers who were also soldiers, instead of a one-time payout. That's the seed of the whole imperial method. It's also why the disaster six years later didn't end Roman history, since a Rome twice its former size could survive the Gallic sack and recover.`,
    control: { etruria: 'contested' },
    markers: [{ type: 'siege', label: 'Siege of Veii', at: [12.4, 42.02] }],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita V',
        note: 'The ten-year siege and the tunnel are literary shaping on the Trojan model, but the conquest and the annexation are solid.',
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: "Archaeology confirms Veii's sudden eclipse and the absorption of its territory.",
      },
    ],
    connects: ['ancus-ostia-642bce', 'tarquinius-priscus-616bce', 'state-cult-400bce'],
  },
  {
    id: 'gallic-sack-390bce',
    year: -390,
    dateNote: 'or 387 BCE',
    era: 'early-republic',
    weight: 3,
    reliability: 'contested',
    title: 'The Gauls Sack Rome',
    headline:
      "A Gallic war band routs Rome's army at the Allia, walks into the open city, and leaves only after Rome pays a thousand pounds of gold.",
    tags: ['military'],
    body: `Around 390 BCE a war band of Senones marched south under a chieftain our sources call Brennus. They were Gauls, from the Celtic peoples who had settled the Po valley over the previous century. At the little river Allia, eleven miles from Rome, the Roman levy panicked and broke almost without a fight, and the survivors fled to recently emptied Veii instead of going home. Three days later the Gauls walked into an open, largely abandoned city. The garrison on the Capitoline held out under siege for months while the Gauls burned and looted below, until Rome bought them off with a thousand pounds of gold. At the weighing, tradition says, the Romans complained that the Gallic weights were rigged, and Brennus threw his sword onto the scale with the words *vae victis*, woe to the defeated.

Legends gathered thickly around all of this. Juno's sacred geese wake Marcus Manlius in time to beat off a night attack on the Capitol. The old senators, too proud to flee, sit motionless in their doorways in full regalia until the Gauls kill them. And at the climax Camillus, the conqueror of Veii, arrives with an army at the very moment of the weighing, cancels the ransom and destroys the Gauls. That last part is the sort of story a proud people tells to ease a humiliation, and almost every historian rejects it. The earliest account we have, Polybius's, has the Gauls simply take the gold and go home, distracted by trouble in their own territory.

Archaeology shrinks the material damage further. No general destruction layer marks the date, and the Gauls were raiders after portable wealth, with no interest in holding territory. The city and its institutions carried on. The Romans, though, never remembered it that way. July 18, the *dies Alliensis*, was marked as accursed in the calendar for good, and the rescue of the Capitol by the geese was commemorated every year. For centuries the state kept an emergency levy, the *tumultus Gallicus*, that suspended the normal exemptions the moment Gauls stirred. On two occasions in the third century, at moments of extreme panic about the Gauls, Rome went so far as to bury a Gallic couple and a Greek couple alive in the Forum Boarium. It was human sacrifice, carried out by a state that insisted it never practiced any.

The rebuilding was defensive in every sense. Within a generation Rome ringed itself with the massive circuit misnamed the Servian Wall, eleven kilometers of stone quarried, with grim economy, from the tufa beds of conquered Veii. Military tradition also credits the disaster with pushing the army to change, away from the rigid hoplite line that had shattered at the Allia and toward the flexible manipular legion. However gradual those reforms really were, the Romans remembered them as lessons of the Allia.

Even the date is uncertain. Roman tradition said 390, while Greek chronology implies 387 or 386. What nobody disputed was how unusual the event was. Between the founding legends and the sack of 410 CE, eight hundred years later, this is the only time a foreign enemy held the city of Rome.`,
    whyItMatters: `The sack left Roman policy with a permanent reflex about threats, and that reflex drove expansion. Rome came away from the Allia convinced that treaties were no protection. Safety meant walls and distance, and getting rid of the threat's homeland altogether, because the only safe neighbor was a subject one. The conquest of the Po valley, the special dread kept for enemies from the north, and in the end Caesar's decade in Gaul all drew on this memory. Caesar could sell an aggressive war of choice as pre-emption because every Roman knew what Gauls had once done. That's three and a half centuries of foreign policy built on one bad afternoon, and few defeats in history have had consequences that reached so far.`,
    misconception: {
      claim: 'The Gauls burned Rome to the ground, and the city barely survived.',
      correction:
        "Archaeology shows no citywide destruction layer, and the earliest account has the Gauls take a ransom and leave. It was a humiliating raid, and the city came through it. The lasting damage was to Roman memory, and that memory shaped policy for centuries.",
    },
    control: { cisalpina: 'rival-celtic' },
    markers: [
      { type: 'battle', label: 'Battle of the Allia', at: [12.6, 42.05] },
      { type: 'disaster', label: 'Sack of Rome', at: [12.48, 41.89] },
    ],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita V',
        note: "The geese, the seated senators and Camillus's last-minute rescue are patriotic set pieces, and the rescue contradicts the earlier Greek tradition.",
      },
      {
        author: 'Polybius',
        work: 'Histories II',
        note: "The earliest account that survives. Here the Gauls take the gold and withdraw, and there's no Camillus at all.",
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: "Points out that there's no destruction layer in the archaeology, and reads the sack as a raid that memory made much bigger.",
      },
    ],
    connects: ['veii-396bce', 'servius-tullius-578bce'],
  },
  {
    id: 'licinio-sextian-367bce',
    year: -367,
    era: 'early-republic',
    weight: 2,
    reliability: 'reconstructed',
    title: 'The Licinio-Sextian Laws',
    headline:
      'Plebeians win the consulship, and Rome caps how much public land one man may hold, a limit the rich go on ignoring for more than two centuries.',
    tags: ['constitutional', 'legal'],
    body: `In 367, after years of obstruction that tradition stretches to a full decade of blocked elections, the tribunes Gaius Licinius Stolo and Lucius Sextius Lateranus carried a package of three laws. One eased the debt crisis that had festered since the Gallic sack, by counting interest already paid against the principal. Another opened the consulship itself to plebeians. Sextius took office in 366 as the first plebeian consul, and within a generation one of the two consulships each year was in effect reserved for the plebs. The third limited how much *ager publicus*, the public land Rome confiscated from conquered peoples, any one person could hold. The cap was five hundred iugera, about three hundred acres.

The land law is the one to keep an eye on. Conquered land legally belonged to the Roman people, but in practice it was held by whoever occupied it, and the occupiers were the rich, running herds and estates across tracts of nominally public soil. The cap was meant to push land back into circulation for smallholders. It failed from the first day, because enforcement depended on magistrates drawn from the very class doing the occupying. Tradition even preserves a perfect emblem of the problem: Licinius Stolo himself was later fined for holding a thousand iugera through a legal fiction, dodging his own law.

The patricians took a price for the consulship. They split its judicial duties off into a new office, the praetorship, which at first only they could hold, and they added curule aediles to run the city and its games. It made little difference. Within decades plebeians held every major magistracy, and what still divided the orders was social rather than constitutional.`,
    whyItMatters: `The laws of 367 show the Republic's favorite move in a single frame. It defused a crisis by letting the leading plebeians into high office, and left the way property was held further down exactly as it was. The concession on the consulship worked brilliantly, building the merged nobility that governed Rome for centuries. The land cap, never enforced, sat in the statute books like an unexploded shell. When Tiberius Gracchus took it up in 133, proposing only to enforce a limit two hundred and thirty years old, the landholders understood the danger precisely because the law was legitimate. They answered, for the first time in the Republic's history, with murder.`,
    control: {},
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita VI',
        note: "Historians doubt his decade-long 'anarchy' of blocked elections, but accept the laws themselves as genuine.",
      },
      {
        author: 'Appian',
        work: 'Civil Wars I',
        note: 'Looks back on the land question from the Gracchan crisis it eventually set off, and that later quarrel colors how he tells it.',
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: 'Suspects the 500-iugera figure may have been read back into this period from the later Gracchan debates.',
      },
    ],
    connects: ['gallic-sack-390bce', 'lex-canuleia-445bce', 'plebs-secession-494bce'],
  },
  {
    id: 'farming-soldier-350bce',
    year: -350,
    dateNote: 'c.',
    era: 'early-republic',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Farm, Census, Legion',
    headline:
      'The small farm that feeds a Roman family also decides whether a man has the right, and the duty, to fight for the Republic.',
    tags: ['economic', 'social'],
    body: `The Republic's army was Roman society itself, sorted by the census. Citizens with enough property to arm themselves, the *assidui* or 'settled men', owed military service, and the census class a man's farm put him in decided what equipment he brought and where he stood in the line. Below them were citizens with no property worth counting. These were the *proletarii*, assessed by their offspring alone, and they were left out of the legions except in emergencies. The Romans were quite open about the reasoning, which was that men defend what they own.

For the farmer himself, the whole system was one yearly rhythm. War was seasonal: the levy was raised in summer after the sowing, the campaigns stayed within a few days' march of home, and the men were discharged in time for the harvest. Victory paid in booty and, above all, in land. Conquered territory went to colonies of smallholder-soldiers, and each new settlement was a belt of farms that was also a garrison. The farm kept the soldier, the soldier won more farms, and the farms raised the next census class of soldiers. Landholding, military service and a political voice formed a single circuit, and every part of Rome's constitution assumed it.`,
    whyItMatters: `Farm, census and legion held up the whole Republican structure, and you could tell the story of the Republic's crisis as the story of that link failing. The system worked while wars were short and fought on Italian soil. Once wars went overseas and lasted for years, the same service that had once supported the farm destroyed it. A soldier in Spain couldn't plow, his family sold up to the slave-worked estates of the rich, and the census class that filled the legions shrank just as Rome's commitments grew. Every structural account of the Republic's fall starts from the breaking of this circuit, whether it's the Gracchan land bills, Marius opening the ranks to men without property, or armies loyal to whoever paid them.`,
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium', 'campania'],
    sources: [
      {
        author: 'Polybius',
        work: 'Histories VI',
        note: 'Describes the levy and the census classes as they stood in the second century BCE, so the earlier system has to be worked out backward from him.',
      },
      { author: 'Mary Beard', work: 'SPQR' },
    ],
    connects: ['servius-tullius-578bce', 'licinio-sextian-367bce', 'client-patron-460bce'],
  },
  {
    id: 'samnite-wars-343bce',
    year: -343,
    yearEnd: -290,
    era: 'early-republic',
    weight: 2,
    reliability: 'contested',
    title: 'The Samnite Wars',
    headline:
      'Half a century of grinding war against the highlanders of the Apennines, including one of the most humiliating defeats in Roman history, ends with central Italy in Roman hands.',
    tags: ['military'],
    body: `Between 343 and 290 Rome fought three wars against the Samnites, a tough, Oscan-speaking confederation in the central and southern Apennines. When the fighting began they held more territory than Rome, and probably more manpower too. The prize was Campania, the richest farmland in Italy, whose great city Capua appealed to Rome for protection in 343. Fifty years later Samnium was ringed with Roman colonies and bound into the Roman system, and no Italian people could fight Rome alone any longer. It was the longest, hardest thing the Republic had yet done, and Rome lost battles all the way through.

The worst moment came in 321 at the Caudine Forks, when both consuls led the entire field army into a waterless mountain pass that was then sealed at both ends. The Samnites didn't even need to fight. The trapped army surrendered, and the Samnite commander made every Roman soldier, the consuls first, strip and pass under a yoke of spears while the Samnite army watched. He chose ritual humiliation instead of a massacre. Rome, true to form, treated the peace it had been forced into as void and went back to war.

The third war brought together the desperate coalition that Rome's rise had made the obvious answer, with Samnites, Etruscans, Umbrians and Gauls all on the same side. At Sentinum in 295, after a Roman raid into Etruria had drawn the Etruscans and Umbrians home, the Samnites and Gauls were beaten in the largest battle Italy had seen. There the consul Decius Mus ritually vowed himself and the enemy army to the gods of the underworld and charged to his death. Roman tradition also credited the Samnite mountains with forcing the army's great reform, in which the rigid phalanx gave way to the manipular legion, a checkerboard of small, flexible blocks that could fight on broken ground. The reality was surely more gradual, but I think the memory holds something true, because these wars were Rome's military education.

All of this reaches us through difficult sources. Livy is our only continuous account, and he was writing three centuries later, from patriotic annalists. The First Samnite War may be partly invented, and more than one Roman defeat has plainly been tidied up into a draw.`,
    whyItMatters: `The Samnites out-generaled Rome again and again, and Rome still won. What these wars showed is that Rome had built a system in which defeats didn't pile up. Colonies held down conquered ground, allies replaced every lost levy, and an aristocracy whose whole idea of prestige ran on triumphs would not make peace from weakness. With a system like that, Rome could afford to lose for years as long as it won at the end. Pyrrhus and then Hannibal would each find out, at rising cost, what the Samnites learned first, that beating Roman armies isn't the same as beating Rome.`,
    control: { campania: 'core', samnium: 'core' },
    markers: [{ type: 'battle', label: 'Caudine Forks', at: [14.55, 41.05] }],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita VII–X',
        note: 'The only continuous narrative. The annalists may have duplicated parts of the First Samnite War from other years, and Roman setbacks have visibly been smoothed over.',
      },
      {
        author: 'E. T. Salmon',
        work: 'Samnium and the Samnites',
        note: 'The standard modern account, which reconstructs the Samnite side that the Roman sources erase.',
      },
    ],
    connects: ['veii-396bce', 'gallic-sack-390bce', 'farming-soldier-350bce'],
  },
  {
    id: 'chaeronea-338bce',
    year: -338,
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Chaeronea: Philip Masters Greece',
    headline:
      'Philip II of Macedon beats Athens and Thebes in one battle, and the free cities of Greece become the followers of a king, whose army Rome will one day have to break.',
    tags: ['military'],
    body: `When Philip II became king of Macedon in 359, his kingdom was a poor country on the northern edge of the Greek world, just beaten by the Illyrians. In twenty years he made it the strongest power in the Aegean. He had spent part of his youth as a hostage in Thebes, then the leading military power in Greece, and he built a new army: farmers drilled into a phalanx sixteen deep with the *sarissa*, a pike five meters long or more, and a heavy cavalry of noble Companions to strike where the pikes had pinned the enemy down. He paid for it with the gold of Mount Pangaeum, where he refounded the mining town of Crenides and named it Philippi after himself. His diplomacy ran on the same gold. Cicero quotes his saying that no fortress was too strong to take if a donkey loaded with gold could climb up to it.

Athens watched him take its allies in the north one by one. The orator Demosthenes spent a decade warning the Athenians in speeches against him, the *Philippics*, and in 339 he finally brought Athens and its old enemy Thebes into one alliance. They met Philip at Chaeronea in Boeotia in the late summer of 338. Philip's eighteen-year-old son Alexander led the left wing and broke the Thebans, whose Sacred Band of three hundred died where they stood; their stone lion still marks the grave. More than a thousand Athenians were killed and two thousand taken prisoner. Demosthenes, who fought in the line, ran with the rest.

Philip treated Athens gently and Thebes harshly, and called the Greek cities to Corinth, where they swore to keep the peace and follow him as leader of a war against Persia. They kept their own laws and their own quarrels, and lost the right to make war on Macedon.`,
    whyItMatters: `Chaeronea is where the age of the independent city-state ended in practice and the age of kings began. The Greece Rome met a century later was a world of Macedonian-style monarchies and of cities that had learned to live under them, and the phalanx, Philip's creation, was the army Rome had to break at Cynoscephalae in 197 and Pydna in 168. The town Philip named for himself, Philippi, is where Antony and Octavian beat Caesar's murderers in 42. Rome also took Demosthenes as the model of the orator against a tyrant. When Cicero attacked Mark Antony in a series of speeches in 44 and 43, he and his friend Brutus took to calling them, half in fun, his *Philippics*, and they cost him his life. And the Celts of Gaul struck their first gold coins as copies of Philip's gold staters, so that the laureled Apollo and the two-horse chariot of his coins, stranger with every copy, traveled as far as Britain.`,
    control: {},
    spatialFocus: ['achaea', 'macedonia'],
    markers: [{ type: 'battle', label: 'Chaeronea', at: [22.85, 38.5] }],
    sources: [
      {
        author: 'Diodorus Siculus',
        work: 'Library of History 16',
        note: 'The only connected account of the battle that survives, written three centuries later and thin on tactics.',
      },
      {
        author: 'Demosthenes',
        work: 'Philippics',
        note: "The speeches of Philip's fiercest enemy: vivid on Athenian politics, and partisan on Philip.",
      },
      {
        author: 'Plutarch',
        work: 'Lives of Demosthenes and Pelopidas',
        note: "Tells of Demosthenes running from the field, and of the Sacred Band dying in its ranks.",
      },
      {
        author: 'Cicero',
        work: 'Letters to Atticus 1.16',
        note: "Quotes Philip's saying about the donkey loaded with gold.",
      },
    ],
    connects: ['peloponnesian-war-431bce'],
  },
  {
    id: 'alexander-336bce',
    year: -336,
    yearEnd: -334,
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Alexander Becomes King',
    headline:
      'Philip is murdered at a wedding, his son Alexander becomes king at twenty and crosses into Asia, and in the same years another Alexander, his uncle, lands in Italy and makes peace with Rome.',
    tags: ['succession', 'military'],
    body: `In 336 Philip held a great festival at Aigai, the old royal seat of Macedon, for the wedding of his daughter. As he walked into the theater one of his own bodyguards, Pausanias, stabbed him to death. Aristotle gives the motive as a private grievance; suspicion fell, then and since, on Alexander's mother Olympias, whom Philip had set aside, and even on Alexander. The army acclaimed Alexander king. He was twenty, had been taught for three years by Aristotle, and had commanded the left wing at Chaeronea.

He moved fast and had his rivals at court killed. When Thebes rebelled on a false report of his death, he took it in 335, killed six thousand, sold the rest into slavery and razed the city, sparing only the temples and the house of the poet Pindar. In the spring of 334 he crossed the Hellespont with about thirty-five thousand men, threw a spear into the soil of Asia as his ship came in, and visited Troy to honor Achilles, his hero and, through his mother's family, his ancestor. That May, at the river Granicus, he charged across into the Persian cavalry, had his helmet split by a sword, was saved by his officer Cleitus, and won.

In the same years another Alexander crossed the other way. Alexander of Epirus, Olympias's brother and so the new king's uncle, and since the wedding at Aigai his brother-in-law too, landed in Italy in 334 to fight for Tarentum against the Lucanians and Bruttians. He won battles up and down the south and, Livy and Justin say, made peace with Rome. He was killed in 331, crossing a river the oracle at Dodona had warned him about. The story goes that he said he was going against the Romans as if into the men's rooms of a house, while his nephew had gone against the Persians as if into the women's.`,
    whyItMatters: `Alexander reached Rome long before any Roman reached the places he conquered. Roman generals wanted to be him. Pompey carried the name Magnus, the Great, and liked to be compared with him. Caesar, Suetonius says, groaned at a statue of Alexander in Spain because at the age Alexander had conquered the world he had done nothing memorable. Caracalla raised a phalanx of sixteen thousand men armed like Macedonians. Livy, writing under Augustus, broke off his history to ask whether Alexander could have beaten Rome had he turned west, and decided at length that he could not. And the Romans who did meet the world Alexander made, in Pyrrhus's battles and in the kingdoms of the East, met armies, courts and cities built in his image.`,
    control: {},
    spatialFocus: ['macedonia', 'asia'],
    markers: [
      { type: 'political', label: 'Aigai', at: [22.32, 40.48] },
      { type: 'battle', label: 'Granicus', at: [27.25, 40.23] },
    ],
    sources: [
      {
        author: 'Arrian',
        work: 'Anabasis of Alexander 1',
        note: 'Written under Hadrian from the memoirs of Ptolemy and Aristobulus, who served with Alexander: the soberest account, and an admiring one.',
      },
      {
        author: 'Plutarch',
        work: 'Life of Alexander',
        note: 'More interested in character than in campaigns, and generous with anecdotes of uneven worth.',
      },
      {
        author: 'Livy',
        work: 'Ab Urbe Condita VIII–IX',
        note: 'Tells of Alexander of Epirus in Italy and his peace with Rome, and in Book 9 stops to argue that Alexander the Great would have lost to Rome.',
      },
      {
        author: 'Aulus Gellius',
        work: 'Attic Nights 17.21',
        note: "A collector of learning in the second century CE, who passes on the uncle's remark about the men's rooms and the women's as a saying.",
      },
      {
        author: 'Justin',
        work: 'Epitome of Pompeius Trogus 12.2',
        note: "A late summary of a lost history, careless with dates, which agrees with Livy that the uncle made a treaty with Rome.",
      },
    ],
    connects: ['chaeronea-338bce', 'socrates-399bce'],
  },
  {
    id: 'issus-333bce',
    year: -333,
    dateNote: 'November',
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Issus',
    headline:
      "Alexander meets Darius III himself at Issus, where Asia Minor turns into Syria, and the Persian king runs, leaving his mother, his wife and his children in the conqueror's camp.",
    tags: ['military'],
    body: `After the Granicus Alexander spent a year taking the coast of Asia Minor city by city. Sardis surrendered, Miletus and Halicarnassus were stormed, and at Gordion, the story goes, he cut through the knot that only the future master of Asia could untie. Darius III came west to meet him with the royal army. In November 333 they met on the narrow plain at Issus, between the mountains and the sea in the corner of the Mediterranean, at a little river called the Pinarus.

The narrow ground suited the smaller army. Alexander led his Companion cavalry straight at the part of the line where Darius stood in his chariot, and Darius fled, and his army broke after him. Arrian says a hundred thousand Persians died, which is not believable: the plain is too small for the armies the ancient writers describe. In the Persian camp Alexander found Darius's mother Sisygambis, his wife and his children, and treated them with a courtesy the ancient writers never tire of praising.

He went on south down the coast and took the island city of Tyre after a siege of seven months, by building a causeway out to it. While he was there Darius offered him all the land west of the Euphrates and a daughter in marriage. His general Parmenion said that if he were Alexander he would accept, and Alexander answered that so would he, if he were Parmenion. He took Gaza next, and walked into Egypt without a fight.`,
    whyItMatters: `The most famous picture of the ancient world probably shows this battle. The Alexander Mosaic, found in 1831 in the House of the Faun at Pompeii, is a floor of more than a million tiny stones laid around 100 BCE, copying a Greek painting made within a generation or so of Alexander's death. It shows Alexander bareheaded on his horse, and Darius turning in his chariot to look back as his driver whips the horses away. A rich family in an Italian town two centuries later chose to put it on the floor of their house, which tells you how completely Alexander had become a hero for Italians too. Issus also opened the road south to Egypt, and to the city that would one day be the second of the Roman empire.`,
    control: {},
    spatialFocus: ['cilicia', 'syria'],
    markers: [{ type: 'battle', label: 'Issus', at: [36.21, 36.83] }],
    sources: [
      {
        author: 'Arrian',
        work: 'Anabasis of Alexander 2',
        note: 'Clear on the ground and the order of battle; the Persian casualty figure is the kind his sources liked.',
      },
      {
        author: 'Quintus Curtius Rufus',
        work: 'History of Alexander 3',
        note: 'The earliest surviving history of Alexander in Latin, by a Roman of the first century CE: colorful and moralizing.',
      },
      {
        author: 'Plutarch',
        work: 'Life of Alexander 20–21',
        note: 'For the captured queens, and the courtesy shown them.',
      },
    ],
    connects: ['alexander-336bce', 'persian-wars-490bce'],
  },
  {
    id: 'alexandria-331bce',
    year: -331,
    dateNote: 'or late 332 BCE',
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Alexander Founds Alexandria',
    headline:
      'On a strip of coast west of the Nile delta Alexander marks out a city that becomes the largest Greek city in the world, the seat of the Ptolemies and Cleopatra, and the second city of the Roman empire.',
    tags: ['infrastructure', 'culture'],
    body: `Egypt had hated its Persian masters, and it took Alexander as a liberator. In the winter of 332 to 331 he chose a site on the coast west of the Nile delta, between the sea and Lake Mareotis, beside an Egyptian village called Rhakotis and opposite the island of Pharos. The story goes that when the builders ran out of chalk to mark the lines of the walls, they used barley meal, and birds came and ate it, which the seers read as a sign that the city would feed many peoples. His architect, Deinocrates of Rhodes, laid out a grid of streets round two great avenues.

Alexander then went into the desert to the oracle of the god Amun at Siwa, where the priest greeted him, by the official account, as the god's son. He left Egypt in the spring and never saw his city built, though in the end he came back to it. After his death his general Ptolemy hijacked his body on its way home to Macedon and buried it in Egypt, first at Memphis and then at Alexandria, where his tomb became a place of pilgrimage.

Under Ptolemy and his heirs Alexandria grew into the greatest city of the Greek world, with perhaps half a million people by Roman times, a lighthouse on Pharos that was one of the Seven Wonders, and the Museum and Library, where scholars set out to collect every Greek book there was and edited the text of Homer line by line. Livy, who rarely looks east, notes the city's founding in the same breath as the death of Alexander's uncle in Italy, which he puts in the same year.`,
    whyItMatters: `Rome's story runs through this city again and again. Alexandria is where Caesar was besieged and met Cleopatra, where Antony and Cleopatra died, and where Octavian, having taken it in 30 BCE, went to see Alexander's body. Suetonius says he laid a gold crown on it and, asked whether he would like to see the Ptolemies too, said he had come to see a king, not corpses. Dio adds the story that he touched the face and broke off a piece of the nose. Under Rome the city sent the grain fleets that fed the capital, enough for four months of every year, Josephus says, and it stayed the empire's second city until Constantinople rose. It was also the model for what Alexander's successors did everywhere: a Greek city planted in a conquered land with a king's money behind it, repeated dozens of times from Syria to Afghanistan.`,
    control: {},
    spatialFocus: ['aegyptus'],
    markers: [
      { type: 'founding', label: 'Alexandria', at: [29.92, 31.2] },
      { type: 'political', label: 'Siwa', at: [25.55, 29.2] },
    ],
    sources: [
      {
        author: 'Arrian',
        work: 'Anabasis of Alexander 3',
        note: 'Puts the founding before the journey to Siwa; other writers put it after, which is why the date wobbles between late 332 and the spring of 331.',
      },
      {
        author: 'Plutarch',
        work: 'Life of Alexander 26–27',
        note: 'Tells the omen of the barley meal and the greeting at Siwa, both as stories.',
      },
      {
        author: 'Suetonius',
        work: 'Augustus 18',
        note: "Octavian at Alexander's tomb, and his remark about the Ptolemies.",
      },
      {
        author: 'Strabo',
        work: 'Geography 17.1',
        note: 'Saw Alexandria under Augustus and describes its harbors, its streets and the Museum.',
      },
    ],
    connects: ['issus-333bce'],
  },
  {
    id: 'gaugamela-331bce',
    year: -331,
    dateNote: 'October 1',
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Gaugamela and the Fall of Persia',
    headline:
      'On a plain beyond the Tigris Alexander beats Darius a second time, and within a year Babylon, Susa and Persepolis are his, and Darius is dead at the hands of his own men.',
    tags: ['military'],
    body: `Darius spent two years raising the army of the whole east, from Bactria to the Persian Gulf, and this time he chose his ground: a wide plain at Gaugamela, east of the Tigris, leveled so that his scythed chariots could run. Eleven nights before the battle the moon went into eclipse, which lets us date it to 1 October 331. Babylonian astronomers watched that eclipse too, and their diary for the month, on a clay tablet now in the British Museum, records the battle and the panic in the Persian king's army.

Alexander, heavily outnumbered, led his line off to the right, stretching the Persian line after him until a gap opened near its center, and drove into it with the Companions toward Darius. Darius fled again. Arrian puts the Persian dead at three hundred thousand, which nobody believes, and Curtius gives forty thousand. Babylon opened its gates. Susa surrendered with its treasury. At Persepolis, the ceremonial capital, the army looted the city, and in the spring of 330 the palace burned, whether as revenge for the burning of Athens in 480 or, as one story has it, at a drunken party where an Athenian courtesan named Thais urged the king to set it alight. Darius fled east, and that summer his own nobles, led by Bessus, the satrap of Bactria, stabbed him and left him by the road for Alexander to find.`,
    whyItMatters: `Gaugamela ended the Persian empire, the great power of the world for two centuries, and put Macedonians and Greeks in charge of its lands from Egypt to the mountains of Afghanistan. Rome inherited the two halves of that world very differently. The western half came to Rome when it beat Alexander's successors. The eastern half never did: two centuries after Gaugamela the Parthians, an Iranian people from the edge of the steppe, took Mesopotamia from the Macedonian kings and became Rome's great rival in the East. In 53 BCE they destroyed the army of Crassus at Carrhae, some four hundred kilometers west of the field where Darius had drawn up his.`,
    control: {},
    spatialFocus: ['assyria', 'mesopotamia', 'persis'],
    markers: [
      { type: 'battle', label: 'Gaugamela', at: [43.43, 36.55] },
      { type: 'disaster', label: 'Persepolis', at: [52.89, 29.94] },
    ],
    sources: [
      {
        author: 'Arrian',
        work: 'Anabasis of Alexander 3',
        note: 'The fullest account of the battle, from Ptolemy and Aristobulus; he believes the palace was burned on purpose, and says it was unwise.',
      },
      {
        author: 'Quintus Curtius Rufus',
        work: 'History of Alexander 4–5',
        note: 'Gives the lower casualty figure, and tells the burning of Persepolis as a drunken act.',
      },
      {
        author: 'A. J. Sachs and H. Hunger',
        work: 'Astronomical Diaries and Related Texts from Babylonia, Vol. 1',
        note: 'The Babylonian diary for 331, which records the eclipse, the battle and the flight of the Persian army.',
      },
    ],
    connects: ['issus-333bce', 'alexander-336bce'],
  },
  {
    id: 'hydaspes-326bce',
    year: -326,
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'The Hydaspes and the Turn Back',
    headline:
      'Alexander beats the Indian king Porus and his elephants on the Hydaspes, and that summer, three rivers farther east, his army refuses to go any further.',
    tags: ['military'],
    body: `After Darius's death Alexander spent three years in the hard country of Bactria and Sogdiana, now Afghanistan and Uzbekistan, fighting a war of raids and sieges against the local lords. He killed his friend Cleitus, the man who had saved him at the Granicus, in a drunken quarrel at Maracanda, and married a Sogdian noblewoman, Roxane. In 327 he crossed the mountains into India, the land along the Indus that Persian kings had once claimed. The king of Taxila joined him. Porus, the king beyond the river Hydaspes, did not.

In 326, with the river swollen by rain and snowmelt, Porus held the far bank with an army and, Arrian says, two hundred elephants. Alexander spent nights making feints at different crossings until Porus's men stopped answering them, then crossed upstream in a thunderstorm and attacked. The elephants trampled men on both sides before they were driven back into their own lines. Porus, wounded, a huge man on a huge elephant, was brought to Alexander, who asked how he wished to be treated. Like a king, Porus said, and Alexander gave him back his kingdom and more. Alexander's old horse Bucephalas died after the battle, and he named a city on the river for him, Bucephala.

He marched on east to the Hyphasis, the modern Beas, and there the army stopped. The men had been marching for eight years, they had heard of the kingdoms of the Ganges plain beyond with their thousands of elephants, and the rain had not stopped for seventy days. They would not go on. Alexander shut himself in his tent for three days, then had the omens taken, found them against crossing, and turned back. He set up twelve great altars on the bank to mark the end of the march.`,
    whyItMatters: `The Hyphasis was the eastern edge of Alexander's empire, and no Roman army ever came within two thousand kilometers of it. What his men brought home was knowledge. They gave the Greeks a far fuller picture of India than they had ever had, and with it of the world beyond Persia, the rivers of the Punjab and, from the voyage of his admiral Nearchus back along the coast, the shores of the Persian Gulf. For Roman generals the turn back became a measure: Trajan, at the head of the Gulf in 116, said he would have gone on to India if he were young. Romans did get there in the end, by sea. By the first century CE ships from Egypt were riding the monsoon to India every year, and Roman coins turn up by the thousand in the south of the subcontinent.`,
    control: {},
    markers: [
      { type: 'battle', label: 'Hydaspes', at: [73.73, 32.93] },
      { type: 'political', label: 'Hyphasis', at: [75.1, 31.4] },
    ],
    sources: [
      {
        author: 'Arrian',
        work: 'Anabasis of Alexander 5',
        note: "The best account of the battle, from Ptolemy, who was there; the speeches at the Hyphasis are Arrian's own.",
      },
      {
        author: 'Plutarch',
        work: 'Life of Alexander 60–62',
        note: 'Quotes a letter of Alexander about the crossing that may or may not be genuine.',
      },
      {
        author: 'Diodorus Siculus',
        work: 'Library of History 17',
        note: "Gives the seventy days of rain that broke the army's will.",
      },
    ],
    connects: ['gaugamela-331bce'],
  },
  {
    id: 'alexander-death-323bce',
    year: -323,
    yearEnd: -301,
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Alexander Dies, and His Generals Divide the World',
    headline:
      "Alexander dies in Babylon at thirty-two with no grown heir, and after twenty years of war his generals' battle at Ipsus leaves the kingdoms Rome will spend two centuries conquering.",
    tags: ['succession', 'military'],
    body: `Alexander came back west by a terrible road. He sent part of the army home by sea under his admiral Nearchus and led the rest through the Gedrosian desert, where thousands died of thirst. At Susa in 324 he and some eighty of his officers married Persian noblewomen in a single ceremony. He was planning an expedition round Arabia when, in Babylon, after a long night of drinking, he fell ill, and he died about ten days later, on 10 or 11 June 323, at the age of thirty-two. Poison was rumored at once. Arrian and Plutarch report the rumors and reject them, and a fever, perhaps malaria, is the likeliest cause.

He left no plan for the succession. Asked on his deathbed who should have the kingdom, he is said to have answered, the strongest. His heirs were a half-brother unfit to rule and a son born to Roxane after his death, and both were murdered within fourteen years. His generals, the Successors, fought over the empire for twenty years. Ptolemy took Egypt, and Alexander's body with it. Seleucus won Babylon and the east. Antigonus the One-Eyed, the strongest of them, tried to hold everything, and in 301, at Ipsus in Phrygia, the others combined against him. Seleucus brought nearly five hundred war elephants, which he had from the Indian king Chandragupta in exchange for the easternmost provinces of Alexander's empire, and Antigonus, past eighty, died on the field. Fighting on the losing side was a teenage prince of Epirus named Pyrrhus.

What came out of Ipsus was, broadly, the map Rome would meet: the Ptolemies in Egypt, the Seleucids from Syria to Iran, and soon the descendants of Antigonus in Macedon, with Greek cities, leagues and smaller kingdoms such as Pergamon between them.`,
    whyItMatters: `This is the Greek world Rome actually conquered: three great dynasties and their neighbors, all descended from Alexander's officers, ruling Greek cities and other peoples by the methods he had improvised. Pyrrhus, the boy at Ipsus, was the first of their kind to fight Rome. Rome abolished the Macedonian kingdom in 168, and in 30 BCE, when Cleopatra, the last of Ptolemy's line, died at Alexandria, the last of the Successor kingdoms ended with her. Some of Alexander's historians even claimed that a Roman embassy reached him at Babylon in his last year and that he foresaw Rome's greatness. Arrian reports it, notes that no Roman writer mentions any such embassy, and leaves it there.`,
    misconception: {
      claim: 'Alexander was poisoned.',
      correction:
        'The rumor went round at once, and it suited several of the men fighting over his empire, but Arrian and Plutarch both reject it. The ten days of fever they describe fit an illness, perhaps malaria or typhoid, much better than any poison known at the time.',
    },
    control: {},
    spatialFocus: ['mesopotamia', 'aegyptus', 'syria', 'galatia'],
    markers: [
      { type: 'political', label: 'Babylon', at: [44.42, 32.54] },
      { type: 'battle', label: 'Ipsus', at: [30.53, 38.85] },
    ],
    sources: [
      {
        author: 'Arrian',
        work: 'Anabasis of Alexander 7',
        note: 'Reports the Roman embassy from two lesser historians of Alexander, adding that no Roman writer mentions it.',
      },
      {
        author: 'Plutarch',
        work: 'Lives of Alexander, Demetrius and Pyrrhus',
        note: "Tell the death, the battle of Ipsus, and the young Pyrrhus's part in it.",
      },
      {
        author: 'Diodorus Siculus',
        work: 'Library of History 18–21',
        note: "The fullest account of the Successors' wars, drawing on Hieronymus of Cardia, who served three of them; the books on Ipsus survive only in fragments.",
      },
      {
        author: 'Peter Green',
        work: 'Alexander to Actium',
        note: "A sharp modern history of the world between Alexander's death and Cleopatra's.",
      },
    ],
    connects: ['hydaspes-326bce', 'alexandria-331bce'],
  },
  {
    id: 'via-appia-312bce',
    year: -312,
    era: 'early-republic',
    weight: 1,
    reliability: 'well-attested',
    title: 'The Appian Way and the Appian Water',
    headline:
      "In a single censorship Appius Claudius builds Rome's first great road and its first aqueduct, and the road points straight at the Samnite front.",
    tags: ['infrastructure', 'military'],
    body: `In 312, in the middle of the Second Samnite War, the censor Appius Claudius Caecus began two projects that outlasted every battle of that war. The Via Appia ran a hundred and thirty-two miles from Rome to Capua, engineered flat and straight and carried across the Pontine marshes on a causeway. It was built for one reason, to move legions to the Campanian front in days instead of weeks. The Aqua Appia, Rome's first aqueduct, brought clean water ten miles into the city, almost entirely underground, where an enemy couldn't cut it.

Both were war infrastructure before they were anything else. Roman roads were built for armies and official messengers, graded for marching men and wagons, with little thought for the convenience of trade. The Appia became the template. First you conquer, then you build the road, then you plant colonies along it like knots on a cord. Later generations extended it to Brundisium, the gateway to Greece, and called it the *regina viarum*, the queen of roads. Stretches of its paving still carry traffic.`,
    whyItMatters: `The road made Roman power permanent in a way victories couldn't. An enemy who beat a legion now knew that the next one could arrive before he had time to exploit his win, and that every colony along the road was a fortress that didn't go home for the winter. Conquest, road and colony became the routine by which Italy, and later the provinces, were absorbed. And the aqueduct started the water engineering that would let Rome grow into a city of a million people, far beyond what any local water could have supported.`,
    control: {},
    sources: [
      {
        author: 'Frontinus',
        work: 'De Aquis',
        note: "A practitioner's history of the aqueducts, written around 100 CE by Rome's serving water commissioner.",
      },
      {
        author: 'Livy',
        work: 'Ab Urbe Condita IX',
        note: "Hostile to Appius's populist politics, though nobody disputes the works of his censorship.",
      },
    ],
    connects: ['samnite-wars-343bce', 'tarquinius-priscus-616bce'],
  },
  {
    id: 'alliance-system-300bce',
    year: -300,
    dateNote: 'c.',
    era: 'early-republic',
    weight: 2,
    reliability: 'reconstructed',
    title: 'The Alliance System',
    headline:
      'Rome binds defeated Italy in a web of unequal treaties that demand soldiers instead of tribute, and quietly becomes the largest pool of manpower in the Mediterranean.',
    tags: ['constitutional', 'military'],
    body: `Roman Italy around 300 BCE looked less like an empire on a map than a web of separate deals. Closest in were the full Roman citizens, in Rome's own territory and in citizen colonies. Next came communities holding *civitas sine suffragio*, citizenship without the vote, which carried a citizen's duties without a share in politics. Then there were the Latin colonies, self-governing towns of settlers with in-between rights, planted at strategic points as permanent garrisons. Furthest out stood the *socii*, the allies proper, whether Etruscan, Umbrian, Samnite or Greek. Each was bound to Rome by its own separate treaty, on terms that reflected how it had fought and how it had lost.

Two features made the web very hard to break. First, every treaty ran to Rome alone. The allies had no formal relations with one another, so the system had a hub and spokes but no rim along which resistance could organize. Second, Rome took no regular tribute. What it demanded was troops, each community's quota, mustered on Roman orders and serving under Roman command. Allied elites kept their cities, their laws and their local power, and they learned that Rome would reliably back them against their own restless lower classes. For them, loyalty was the cheapest option available.

The result was a state unlike anything else in the Mediterranean. When Rome counted up the resources of Italy against a Gallic threat in 225, Polybius reports a pool of some seven hundred thousand men able to bear arms, a figure no kingdom on earth could come near. Hellenistic kings hired their armies with silver and felt every loss. Rome had turned the peoples it once defeated into its future levies.`,
    whyItMatters: `This is why Hannibal can't win by winning battles. His whole strategy will rest on a reasonable assumption, that if he crushes Roman armies, Rome's subject allies will defect. The assumption fails because the allies were stakeholders in unequal partnerships, paying no tribute, with elites who owed their local positions to Rome. Because Roman power was allied manpower more than treasure or territory, destroying a Roman army didn't touch the thing that produced Roman armies. The alliance system made Rome the first Mediterranean state that could keep losing and still win, and every rival strategy of the next century broke against that fact.`,
    misconception: {
      claim: 'Rome ruled Italy as an empire, taxing its conquered subjects.',
      correction:
        "Conquered Italians paid Rome no regular tribute at all. What they owed was soldiers. Rome took its profit from victory in manpower, so each conquest enlarged the army rather than the treasury, and the system grew stronger with every war.",
    },
    control: {},
    sources: [
      {
        author: 'Polybius',
        work: 'Histories II',
        note: 'Gives the manpower count of 225 BCE. The exact figures are debated, but the order of magnitude is what matters.',
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: 'Stresses that the "system" grew out of one improvisation after another, and was only made to look like a design later.',
      },
    ],
    connects: ['samnite-wars-343bce', 'veii-396bce', 'via-appia-312bce'],
  },
  {
    id: 'lex-hortensia-287bce',
    year: -287,
    era: 'early-republic',
    weight: 2,
    reliability: 'reconstructed',
    title: 'The Lex Hortensia',
    headline:
      'After one last secession of the plebs, plebiscites become binding on every Roman, and the two-century Conflict of the Orders ends with old and new families merged into one ruling class.',
    tags: ['constitutional', 'legal'],
    body: `In 287, in the worn-out years after the Samnite wars, debt drove the plebs to their old weapon one last time. They seceded again, this time to the Janiculum hill across the Tiber. A plebeian dictator, Quintus Hortensius, was appointed to resolve the crisis, and his law settled the constitutional question that had run underneath Roman politics for two centuries. From then on, resolutions of the plebeian assembly, called plebiscites, would bind the entire Roman people, patricians included, without needing the Senate's approval. On paper this is a revolution. The assembly of the plebs, presided over by tribunes, could now make law for the state.

In practice the revolution had already been absorbed. By 287 the tribunes were ambitious young men from wealthy plebeian families, a long way from the strike leaders of the first secession, and they used the office as a rung on the way to the consulship their fathers and uncles now regularly held. The nobility that governed Rome was patrician and plebeian together, fused by marriage and shared office since 445 and 367. The assemblies themselves were nothing like popular sovereignty in the modern sense. They met only when a magistrate summoned them and voted only on what he put before them, in blocs rather than by head, and without debate.

Historians take 287 as the conventional end of the Conflict of the Orders, and it's a fair convention, since after it no constitutional distinction between the orders mattered. What the long conflict produced was a wider oligarchy with popular machinery attached, and a Senate whose authority rested on prestige and habit instead of law.`,
    whyItMatters: `The Lex Hortensia shows how Rome digested revolution. Every plebeian victory was real, and each one was absorbed by bringing the men who won it into the class they had fought. The result was a remarkably stable oligarchy in popular clothes. But look at what was left lying in the constitution: an assembly that was sovereign in law and kept below the Senate only by custom. For a century and a half nobody tested the gap between the constitution on paper and the real one. When the Gracchi finally did, in 133, both sides found out that Rome had never actually decided who was in charge, and there was no umpire left but violence.`,
    misconception: {
      claim: 'By 287 BCE the plebeians had won equality and Rome became a democracy.',
      correction:
        "It's easy to read the story that way, but rich plebeians won entry into the ruling class while poor ones got debt relief and symbolism. The assemblies voted in blocs, without debate, and only on what magistrates proposed. Rome after 287 was a broader oligarchy of old and new families, stable and nothing like a democracy.",
    },
    control: {},
    sources: [
      {
        author: 'Livy',
        work: 'Periochae XI',
        note: "Livy's full narrative of these years is lost with his missing books, so the end of the Conflict has to be pieced together from late summaries like this one and from the jurists.",
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: 'Points out that the "closed patriciate" the plebs defeated was itself a fairly recent creation.',
      },
    ],
    connects: ['plebs-secession-494bce', 'licinio-sextian-367bce', 'twelve-tables-451bce'],
  },
  {
    id: 'library-alexandria-285bce',
    year: -285,
    dateNote: 'c.',
    era: 'early-republic',
    weight: 2,
    reliability: 'reconstructed',
    title: 'The Library of Alexandria',
    headline:
      "Egypt's new Greek kings set out to own every book in Greek and pay scholars to study them, and Rome will build its own libraries and learning on their model.",
    tags: ['culture'],
    body: `Some time around 285 BCE, in the palace quarter of Alexandria, the Ptolemies founded a shrine of the Muses, the Museum, and beside it a library. Ptolemy I, Alexander's general and now king of Egypt, probably began it on the advice of Demetrius of Phalerum, a pupil of Aristotle's school who had governed Athens for ten years before exile took him to Egypt. His son Ptolemy II, who shared the throne from 285, made it great. The scholars of the Museum were paid by the king, ate together in a common hall and paid no taxes, and a satirical poet of the day, Timon, called the place a birdcage of the Muses, where bookish scribblers were fed to quarrel without end.

The kings wanted every book there was in Greek. Galen, writing four centuries later, says that ships putting in at Alexandria had their books taken off and copied, and the owners were handed the copies, not the originals. He also says that Ptolemy III borrowed Athens's official texts of Aeschylus, Sophocles and Euripides against a deposit of fifteen talents, then kept the originals and let the deposit go. Ancient figures for the collection run from forty thousand rolls to seven hundred thousand, and none of them can be trusted. The Jewish Law was put into Greek in the city in these years, the translation called the Septuagint, though the story of seventy-two elders finishing it in seventy-two days is a legend.

What made the place matter was what the scholars did with the books. Zenodotus, the first librarian, compared the copies of Homer and marked the lines he thought were not genuine. Callimachus, a poet, cataloged the collection by subject and author in 120 books, the *Pinakes*. Eratosthenes, librarian later in the century, worked out the size of the Earth from the angle of the noon sun at Syene and at Alexandria. Euclid taught geometry in the city, and its doctors were the first we know of to study the inside of the human body by dissection.`,
    whyItMatters: `Rome's libraries and Rome's scholarship were built on this model. Julius Caesar planned Rome's first public library and chose the scholar Varro to stock it; Asinius Pollio opened one after Caesar's death, and Augustus added two more, each with a Greek room and a Latin one, the pattern Rome's great libraries kept. Roman schoolmasters taught grammar as Alexandria had worked it out, and Roman poets wanted to be what the Alexandrian poets were, short, learned and polished. Catullus translated a poem of Callimachus, and Virgil's first book imitates Theocritus, who had written for Ptolemy II. The city's fame drew Rome in as well. Caesar fought a war in its streets, and a fire in that war burned books in the warehouses by the harbor.`,
    misconception: {
      claim: 'The Library of Alexandria burned down in one great fire, and most of ancient learning went with it.',
      correction:
        "It faded over centuries. Caesar's fire of 48 BCE burned books stored near the harbor, but Strabo found the Museum at work twenty years later, and emperors went on appointing its scholars. The palace quarter was wrecked in the fighting of the 270s CE, the Serapeum, which had held a daughter library, was destroyed in 391, and the story of Arab conquerors burning the books in 642 first appears some six hundred years after it was supposed to have happened.",
    },
    control: {},
    spatialFocus: ['aegyptus'],
    markers: [{ type: 'founding', label: 'Alexandria', at: [29.92, 31.2] }],
    sources: [
      {
        author: 'Strabo',
        work: 'Geography 17.1.8',
        note: 'Saw the Museum under Augustus: the covered walk, the hall where the scholars ate together, and the priest in charge, by then appointed by the emperor.',
      },
      {
        author: 'Galen',
        work: 'Commentary on Hippocrates, Epidemics 3',
        note: "Tells of the books taken from ships and of Athens's texts kept against a forfeited deposit, four centuries after the fact. Good stories, and possibly no more than that.",
      },
      {
        author: 'Athenaeus',
        work: 'Deipnosophists 1.22',
        note: "Quotes Timon's jibe about the birdcage of the Muses.",
      },
      {
        author: 'Lionel Casson',
        work: 'Libraries in the Ancient World',
        note: 'A short, careful history that keeps apart what the ancient writers say and what later ones added.',
      },
    ],
    connects: ['alexandria-331bce', 'alexander-death-323bce', 'homer-750bce'],
  },
  {
    id: 'pyrrhus-280bce',
    year: -280,
    yearEnd: -275,
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Pyrrhus Invades Italy',
    headline:
      'Tarentum calls in the best general of the age, who beats Rome twice, gives us a proverb, and finds that winning battles against this republic gets him nowhere.',
    tags: ['military'],
    body: `In 280 Rome ran into the Hellenistic world for the first time. Tarentum, the rich Greek city in the heel of Italy, was alarmed by Roman garrisons creeping into the Greek south, and it called in a professional. Pyrrhus was king of Epirus, a kinsman of Alexander's line and by reputation the finest battlefield commander alive. He landed with some twenty-five thousand veterans of the Macedonian school and twenty war elephants, animals no Roman had ever seen. At Heraclea that year the elephants broke the Roman cavalry and won him the field, but at a cost in casualties he couldn't spare. At Asculum in 279 he won again, at the same price. Plutarch preserves the remark that gave the thing its name: one more victory like that and he would be ruined.

What happened between the battles mattered more. Pyrrhus sent his diplomat Cineas to Rome, expecting the usual Hellenistic sequel, a negotiated peace with the loser. The Senate wavered until Appius Claudius Caecus, old and blind, had himself carried into the chamber to insist that Rome never negotiate while a foreign enemy stood on Italian soil. The offer died. Rome had already replaced its losses from the allied levy, and it raised new armies. Meanwhile Rome and Carthage, both alarmed by the king, signed a pact against him, the last time those two powers would ever cooperate.

Pyrrhus then spent three years in Sicily fighting Carthage. He nearly conquered the island, alienated his Greek allies, and came back to Italy weaker than before. At Beneventum in 275 the Romans finally fought him to a standstill, and he sailed home with a third of his army, remarking, so the story goes, what a battlefield he was leaving to Rome and Carthage. He died three years later in street fighting in Argos, brought down, of all things, by a roof tile thrown by an old woman. The Hellenistic world had taken note of this strange Italian republic. In 273 Ptolemy II of Egypt, the richest monarch alive, opened formal diplomatic relations with Rome.`,
    whyItMatters: `The Pyrrhic War was the first real test of Hellenistic statecraft against Roman. The best professional army of the age won twice in the field and was strategically bankrupt within five years, because Rome wouldn't negotiate after losing and couldn't be made to run out of men. Every Hellenistic war ended in a bargained peace. Rome simply refused to play by those rules, and the refusal hardened into a doctrine that Hannibal would meet at full strength. The Greek east got a clear early warning about what was growing in Italy, and filed it away unread.`,
    misconception: {
      claim: "Rome beat Pyrrhus in battle, and that's why we call a hollow win a 'Pyrrhic victory'.",
      correction:
        "It's actually the other way round. Pyrrhus won his two great battles outright, and the phrase means a real victory whose cost ruins the winner. Rome won the war by refusing to negotiate and by replacing its losses from the allied levy faster than the best army of the age could inflict them.",
    },
    control: {
      epirus: 'rival-hellenistic',
      macedonia: 'rival-hellenistic',
      achaea: 'rival-hellenistic',
      aegyptus: 'rival-hellenistic',
      syria: 'rival-hellenistic',
      asia: 'rival-hellenistic',
      'africa-proconsularis': 'rival-carthage',
      'magna-graecia': 'contested',
    },
    markers: [
      { type: 'battle', label: 'Heraclea', at: [16.67, 40.21] },
      { type: 'battle', label: 'Asculum', at: [15.56, 41.21] },
    ],
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Pyrrhus',
        note: 'Written nearly four centuries later, but drawing on Hieronymus of Cardia, a historian who lived through these events. The famous quotations belong to literary tradition.',
      },
      { author: 'Mary Beard', work: 'SPQR' },
    ],
    connects: ['samnite-wars-343bce', 'alliance-system-300bce', 'via-appia-312bce', 'alexander-death-323bce'],
  },
  {
    id: 'tarentum-272bce',
    year: -272,
    era: 'early-republic',
    weight: 2,
    reliability: 'well-attested',
    title: 'Tarentum Falls; Italy Is Roman',
    headline:
      'The Epirote garrison hands over Tarentum, and every community from the Arno to the strait is now bound into a single Roman military system.',
    tags: ['military'],
    body: `Pyrrhus had sailed home in 275, but his garrison under Milo still held Tarentum. In 272, with a Roman army outside the walls and a Carthaginian fleet hovering offshore (an ominous sign for the future), Milo negotiated his own withdrawal and handed the city to the consul. Tarentum, the last great independent Greek city in Italy, kept its self-government and its Greek way of life, but it lost its foreign policy and stretches of its walls. It joined the alliance as a naval ally, owing Rome ships and crews instead of legionaries. The wars that had begun with Veii four generations earlier were effectively over, and everything from Etruria to the strait of Messina was now inside the Roman web.

The mopping up left the system's signature right across the map. The last Samnite, Lucanian and Bruttian resistance was put down, Picenum was absorbed, and the conventional end point came in 264, when Rome reduced the Etruscan city of Volsinii. Colonies pinned the new shape of things in place. One was Beneventum, planted in Samnite country in 268 at a place called Maleventum, 'ill wind', which the Romans, superstitious even about town planning, renamed 'fair wind'. Roman citizens now numbered close to three hundred thousand adult men, with the allied levy behind them, a reservoir of force no other Mediterranean state could match.

What Rome had become had no precedent and no name, and none of the usual labels (city-state, territorial kingdom, league) quite fits it. It was a web of dominance whose whole design turned the Italian population into armies Rome could deploy. One obvious gap remained, though. Rome had almost no fleet, the sea belonged to Carthage, and Sicily lay two miles across the strait from the tip of the peninsula.`,
    whyItMatters: `Unifying the peninsula made the Punic collision close to inevitable, for reasons of plain geography. Once Italy was consolidated, Rome's frontier became a coastline, and across the narrowest strip of water sat the other organizing power of the western Mediterranean. Holding the Greek south also made Rome a Greek-world power, heir to Greek quarrels and Greek enemies along with the Greek cities themselves. When Messana appealed to Rome eight years later, the machine built between Veii and Tarentum, with its alliance web, its colonies and its bottomless levy, was pointed outward. The empire that followed was this same system, applied overseas.`,
    control: {
      etruria: 'core',
      umbria: 'core',
      picenum: 'core',
      apulia: 'core',
      'lucania-bruttium': 'core',
      'magna-graecia': 'core',
    },
    markers: [{ type: 'political', label: 'Tarentum surrenders', at: [17.24, 40.47] }],
    sources: [
      {
        author: 'Cassius Dio',
        work: 'Roman History (Zonaras epitome)',
        note: "The story of the surrender survives only in a Byzantine monk's summary of Dio, a reminder of how thin our thread is even for major events.",
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: 'Good on the census figures, and on the shape of the Roman commonwealth by 264, which had no precedent and fits no standard category.',
      },
    ],
    connects: ['pyrrhus-280bce', 'samnite-wars-343bce', 'alliance-system-300bce', 'syracuse-733bce'],
  },
];
