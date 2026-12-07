// c. 1000-509 BCE. control deltas come from the content manifest, edit them there

import type { RomeEvent } from '../../types';

export const REGAL_EVENTS: RomeEvent[] = [
  {
    id: 'iron-age-villages-1000bce',
    year: -1000,
    yearEnd: -800,
    dateNote: 'c.',
    era: 'regal',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Iron Age Villages Above the Tiber',
    headline:
      'Long before any founding date, Latin herdsmen settle the hills above the last easy crossing of the Tiber, and the place itself does most of the work.',
    tags: ['economic', 'daily-life'],
    body: `Between about 1000 and 800 BCE, clusters of huts stood on the Palatine and the surrounding hills. We know them from post-holes cut into the volcanic rock, from cremation urns shaped like the huts themselves, and from graves in the marshy valley that would one day be the Forum. Nobody founded this place, and it wasn't a city, just a scatter of Latin-speaking villages of herders and farmers, much like dozens of others across old Latium. The one thing that set it apart was its position above Tiber Island, the last easy crossing of the river before the sea.

Two routes met at that crossing. The north-south land road between Etruria and Campania, the two richest neighborhoods of early Italy, had to cross the river somewhere, and this was the cheapest place to do it. Salt from the pans at the river's mouth also traveled inland, up the Tiber valley toward the Apennine pastures, a trade later remembered in the name of the Via Salaria, the salt road. Whoever held the hills above the crossing sat on both.

The archaeology shows a slow process with no single moment in it: separate hamlets on the hilltops, then shared cemeteries, and then, through the eighth and seventh centuries, the hills knitting together into one community. The founding legends came much later, from people who needed their city to have a beginning.`,
    whyItMatters: `If you ask why this cluster of villages, and not Veii or Tibur or Gabii, ended up organizing Italy, the honest first answer is the river. The crossing brought traffic, and traffic brought tolls and contact with the Etruscan cities to the north and the Greek colonies to the south. That contact gave Rome early access to writing, weapons, and ideas. Every founding story the Romans told later projects destiny back onto what was, to begin with, simply good real estate. Keep that in mind through the whole regal period. The legends tell you how the Romans wanted to see themselves, and they're well worth reading for that, but when you want to know why things happened, look at the land first.`,
    control: {},
    spatialFocus: ['latium'],
    sources: [
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: 'The standard modern synthesis of the archaeology of the site. It reconstructs the slow change from villages to city that the legends squeeze into a single day.',
      },
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 1',
        note: 'Livy opens by admitting that the earliest traditions are poetic tales, which he will neither affirm nor refute. So the record starts with its own disclaimer.',
      },
    ],
  },

  {
    id: 'olympic-games-776bce',
    year: -776,
    dateNote: 'traditional',
    era: 'regal',
    weight: 1,
    reliability: 'contested',
    title: 'The First Olympic Games',
    headline:
      'By tradition the Greeks hold their first games at Olympia, a single footrace that becomes the clock Greek historians, and in time Roman ones, count the years by.',
    tags: ['spectacle', 'religious'],
    body: `By the reckoning the Greeks used for a thousand years, the first Olympic games were held in 776 BCE at Olympia, a sanctuary of Zeus in the western Peloponnese. There was a single event, a sprint of one length of the track, the *stadion*, about 190 meters, and the first name on the list of winners is Koroibos, a man of nearby Elis. The list was drawn up around 400 BCE by the scholar Hippias of Elis, nearly four centuries later, and historians handle its early entries with care. The finds at Olympia suggest a festival that grew slowly through the eighth century, so the date may be a little early, or the first games a local affair.

Over the next century and a half the festival grew. Wrestling, boxing, the pentathlon and the chariot race joined the sprint, and a sacred truce let athletes and spectators travel through cities at war. The games came round every fourth summer. Every Greek city kept its own calendar, so when historians of the third century BCE wanted a count of years all Greeks could share, they took that interval, the Olympiad. A historian could then date an event to the third year of the seventy-fifth Olympiad and be understood in Syracuse and in Miletus alike.

Rome's own beginnings were set on the same clock. When Greek writers came to date the founding of Rome, they counted in Olympiads, and Dionysius of Halicarnassus puts it in the first year of the seventh.`,
    whyItMatters: `The Olympiads gave the Mediterranean its first shared timeline, and Roman scholars fitted their own kings and consuls against it. That's part of how a city with no written records from its first centuries came to have exact-looking dates at all. Rome's dealings with the festival also follow the whole arc of its dealings with Greece. In 80 BCE Sulla called the athletes to Rome to celebrate his victories, and at Olympia that year only the boys' sprint was run. Tiberius and Germanicus both won the chariot race with their teams, and in 67 CE Nero had the games moved so he could compete, fell out of his ten-horse chariot and was crowned anyway, Suetonius says. The games outlived all of them and ended some time around 400 CE, under Christian emperors who had banned the sacrifices at their heart.`,
    misconception: {
      claim: 'Ancient Olympic athletes were amateurs who competed for nothing but an olive wreath.',
      correction:
        "The wreath was the only prize at Olympia itself, but a winner's city rewarded him handsomely once he got home, with money, statues and, at Athens, free meals for life in the town hall. The amateur Greek athlete is an ideal of the nineteenth century, read back onto the Greeks by the founders of the modern games.",
    },
    control: {},
    spatialFocus: ['achaea'],
    markers: [{ type: 'founding', label: 'Olympia', at: [21.63, 37.64] }],
    sources: [
      {
        author: 'Plutarch',
        work: 'Life of Numa 1',
        note: 'Warns that the list of Olympic victors, published late by Hippias of Elis, rests on nothing that makes it trustworthy, which is still the fair verdict on its first entries.',
      },
      {
        author: 'Pausanias',
        work: 'Description of Greece, Books 5–6',
        note: 'A traveler of the second century CE who walked the sanctuary and copied its inscriptions, and who takes the traditions of Elis on trust.',
      },
      {
        author: 'David C. Young',
        work: 'The Olympic Myth of Greek Amateur Athletics',
        note: 'Shows how the founders of the modern games invented the amateur Greek athlete.',
      },
    ],
  },

  {
    id: 'pithekoussai-770bce',
    year: -770,
    yearEnd: -740,
    dateNote: 'c.',
    era: 'regal',
    weight: 2,
    reliability: 'reconstructed',
    title: 'Greeks on the Bay of Naples',
    headline:
      'Traders from Euboea settle on the island of Ischia and then at Cumae, the first Greek towns in the west, a short voyage down the coast from the Tiber.',
    tags: ['economic', 'culture'],
    body: `Around 770 BCE Greeks from Chalcis and Eretria, two cities on the island of Euboea, settled at Pithekoussai, on the island we call Ischia in the Bay of Naples. No Greeks had yet made a home so far west, and what drew them was metal. The Etruscans, to the north, had iron on Elba and in the hills behind Populonia, and the Euboeans came to trade for it. Pithekoussai was a market town with a mixed population. Its graves hold pottery from Corinth and Rhodes, jars marked in Phoenician and Aramaic letters, and Egyptian scarabs, one of them carrying the name of the pharaoh Bocchoris, and there were workshops beside the houses where smiths worked iron from Elban ore.

A generation or so later the Euboeans crossed to the mainland and founded Cumae, on a headland at the northern end of the bay. Livy gives the order of events: the settlers came from Chalcis, landed first on the islands, and then dared to move their homes to the mainland. Cumae was the first Greek city on the Italian mainland, and for the next three centuries it was the nearest Greek city to Rome, less than two hundred kilometers up the coast.

Through Cumae the Greek world reached the peoples of central Italy, first the Etruscans and the Campanians, then the Latins. It also gave them a name for the Greeks. One theory derives the Latin *Graeci* from the Graioi, a people of the coast opposite Euboea who may have been among the settlers, so that the whole nation came to be called after a few of its first emigrants.`,
    whyItMatters: `This is where Rome's long education in Greek begins, and it begins as trade. Rome never had to cross the sea to meet the Greeks, because a Greek city stood on its own coast for its whole early history, and most of what reached archaic Rome from Greece (writing, the hoplite's armor, wine-drinking at the banquet, the stories of the gods) came along routes that started here, often through Etruscan hands. Cumae also gave Rome its most sacred books. The Sibylline books, Greek oracles in verse that a college of priests consulted in times of crisis for centuries, came, the Romans said, from the Sibyl of Cumae, and when Virgil wanted to send Aeneas down to the underworld to see the future of Rome, he sent him in at Cumae.`,
    control: {},
    spatialFocus: ['campania'],
    markers: [
      { type: 'founding', label: 'Pithekoussai', at: [13.89, 40.75] },
      { type: 'founding', label: 'Cumae', at: [14.05, 40.85] },
    ],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita 8.22',
        note: 'Gives the order of settlement in one sentence, first the islands and then the mainland, which the excavations bear out.',
      },
      {
        author: 'Strabo',
        work: 'Geography 5.4',
        note: 'Writing under Augustus, he calls Cumae the oldest of the Greek cities in Italy and Sicily and names its founders, from stories centuries after the fact.',
      },
      {
        author: 'David Ridgway',
        work: 'The First Western Greeks',
        note: 'The standard account of Pithekoussai, its graves, its workshops and its mixed population, by a scholar who worked on the excavation.',
      },
    ],
  },

  {
    id: 'rome-founding-753bce',
    year: -753,
    dateNote: 'traditional',
    era: 'regal',
    weight: 3,
    reliability: 'legendary',
    title: 'The Traditional Founding of Rome',
    headline:
      'Rome dates its own birth to a fratricide, a story the Romans chose to tell, pinned to a date their scholars worked out seven centuries later.',
    tags: ['culture', 'religious'],
    body: `Tradition says Rome was founded on 21 April 753 BCE by Romulus, twin son of the war god Mars and a deposed Alban princess. He was suckled by a she-wolf and raised by a shepherd, and the gods singled him out when twelve vultures crossed his stretch of sky, against only six for his brother. Romulus plowed the sacred boundary of his new city, his twin Remus jumped over it to mock him, and Romulus killed him. None of this is history. The eighth century isn't an arbitrary choice, though. Archaeology shows the hill villages changing, in just this period, into something organized enough to build walls and drain common ground.

The full legend is a long chain. Aeneas flees burning Troy for Latium, and his descendants rule Alba Longa. A usurper forces the princess Rhea Silvia into a life of sacred virginity, Mars intervenes, and her twins are abandoned on the flooding Tiber and survive. Much of it is stitched together from the patterns of Greek foundation stories. The Alban dynasty is there to solve an awkward bit of arithmetic. Greek dating put the fall of Troy around 1184 BCE, four centuries too early, so a line of Alban kings who are little more than names was invented to bridge the gap. Ancient writers knew rival versions, too. Plutarch lists possible founders named Roma, Romis, and Romanus before settling on the familiar tale.

In the tradition, Romulus's Rome is a city of desperate people. He declares an asylum on the Capitoline and fills the town with fugitives, debtors, and exiles, and then finds them wives by carrying off the women of the neighboring Sabines at a festival. The war that follows ends with the two peoples merging. The Sabine king Titus Tatius rules jointly with Romulus, and Sabine clans enter the Roman aristocracy.

The date is a scholar's calculation. In the first century BCE the antiquarian Varro fixed on 753 by counting back through the consular lists and giving each of the seven kings a conventional length of reign. Other Roman scholars worked out 751 or 748. From Varro's arithmetic came the *ab urbe condita* era, which counted years "from the founding of the city." The birthday itself was older. Romans had long kept the Parilia, a shepherds' festival on 21 April, as the day the city was founded, and they celebrated it for as long as there were Romans to celebrate it.

Archaeology does give the legend an odd half-vindication. Excavation at the foot of the Palatine turned up an eighth-century fortification wall, and its excavator, Andrea Carandini, made the much-disputed claim that it was the wall of Romulus. Almost none of his colleagues will follow him that far. Even on the cautious reading, someone in the mid-eighth century organized these villages to build in common. A community was forming, though it had no founder.`,
    whyItMatters: `What the Romans believed about their beginnings shaped them more than whatever really happened. They chose a story in which the city starts as an asylum, filled with fugitives and outsiders and joined to its neighbors first by force and then by merger. That story made it feel normal to extend citizenship to the conquered and even to the freed slave, which no Greek city ever did at scale, and that habit is what actually built the empire. They also chose a story that begins with a brother killing a brother. When the civil wars came, Roman poets reached instinctively for Romulus and Remus and read the fratricide as the city's original curse. A founding myth is a people's diagnosis of itself, and Rome's, open to outsiders and violent at the core, turned out to be exact.`,
    misconception: {
      claim: 'Rome was founded by Romulus on April 21, 753 BCE.',
      correction:
        "It's the story the Romans themselves told, but there was no founding moment. People lived on the site continuously from at least the tenth century BCE, the twins are myth, and 753 is a date the scholar Varro calculated backward seven hundred years after the supposed event. What the eighth century really shows is a process, with hill villages gradually reorganizing into a single community.",
    },
    control: { latium: 'core' },
    markers: [{ type: 'founding', label: 'Rome', at: [12.48, 41.89] }],
    connects: ['iron-age-villages-1000bce'],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 1',
        note: 'He wrote seven centuries later, and he offers the legends openly as ennobling tradition rather than as a record.',
      },
      {
        author: 'Plutarch',
        work: 'Life of Romulus',
        note: 'Sets the different founding traditions side by side, and without meaning to, shows that there was never one agreed account.',
      },
      {
        author: 'Mary Beard',
        work: 'SPQR',
        note: 'Reads the foundation legend as a story the Romans kept rewriting to argue about their own values, rather than as a memory of events.',
      },
    ],
  },

  {
    id: 'homer-750bce',
    year: -750,
    yearEnd: -700,
    dateNote: 'c.',
    era: 'regal',
    weight: 2,
    reliability: 'contested',
    title: 'The Iliad and the Odyssey',
    headline:
      'The *Iliad* and the *Odyssey* take shape among the Greeks of the eastern Aegean, and five centuries later Latin literature begins as a translation of one of them.',
    tags: ['culture'],
    body: `Sometime in the second half of the eighth century, or early in the seventh, two enormous poems took something like the shape we know. The *Iliad*, nearly sixteen thousand lines long, tells a few weeks in the tenth year of the Greek siege of Troy, and the anger of Achilles. The *Odyssey* follows Odysseus home from the war over ten years of wandering. Both are in a dialect nobody ever spoke, an artificial mixture built up by generations of poets who sang without writing, most of them from the Ionian Greek cities on the Aegean coast of what is now Turkey. The Greeks credited both poems to one blind poet called Homer. Seven cities claimed to be his birthplace, and we know nothing about him for certain, not even whether one person made both poems.

They survived because someone wrote them down. The Greeks had recently adapted the Phoenician alphabet and added letters for vowels, and the long verse line of epic was among the first things they wrote down. One of the oldest pieces of Greek verse anywhere was found in Italy, on a clay cup buried with a boy at Pithekoussai around 720 BCE. The lines scratched on it say, roughly, that Nestor's cup was good to drink from, but whoever drinks from this one will at once be seized by desire for Aphrodite. It's a drinking joke, and it only works if the drinkers knew the great cup of old Nestor that the *Iliad* describes.

When and how the poems were fixed in writing is one of the oldest arguments in classical scholarship. Some think a poet dictated them in the eighth century, others that they stayed fluid until Athens settled an official text in the sixth. Either way, the Greeks treated them as schoolbook and scripture at once. Children learned to read on Homer, and philosophers argued with him.`,
    whyItMatters: `Rome took Homer whole. Latin literature starts in the third century BCE with Livius Andronicus, a Greek from Tarentum, putting the *Odyssey* into Latin verse, and Roman boys learned their letters from his translation for two centuries afterwards. Horace remembered having it beaten into him by a schoolmaster called Orbilius. Rome also found its own beginning in Homer. In the *Iliad* the god Poseidon saves the Trojan Aeneas from death because his line is fated to rule the Trojans in time to come, and on that one prophecy the Romans built the claim that they were Trojans themselves. Virgil made it into the *Aeneid*, which is an *Odyssey* in its first six books and an *Iliad* in its last six. A people that thought of itself as the Greeks' conqueror told its own origin as a chapter of a Greek poem.`,
    misconception: {
      claim: 'The Trojan War is pure myth, and Troy never existed.',
      correction:
        'There was a real city at Hisarlik in north-west Turkey, and one of its levels burned around 1180 BCE, close to the date the Greeks gave the war. Hittite letters of the thirteenth century name a city in that corner of Anatolia, Wilusa, that is very likely Ilios. Whether a Greek army burned it, and how much of Homer remembers anything real, nobody can prove.',
    },
    control: {},
    spatialFocus: ['asia'],
    markers: [
      { type: 'political', label: 'Troy', at: [26.24, 39.96] },
      { type: 'political', label: 'Pithekoussai', at: [13.89, 40.75] },
    ],
    connects: ['pithekoussai-770bce'],
    sources: [
      {
        author: 'Homer',
        work: 'Iliad 11 and 20',
        note: "Nestor's great cup is in Book 11, and Poseidon's prophecy that Aeneas's line will rule the Trojans in Book 20, the thread the Romans hung their own origins on.",
      },
      {
        author: 'Horace',
        work: 'Epistles 2.1',
        note: 'Remembers having Livius Andronicus dictated to him at school, two centuries after the translation was made.',
      },
      {
        author: 'Robin Lane Fox',
        work: 'Travelling Heroes',
        note: "On the Euboeans in the west and the cup from Pithekoussai, and on how far the Greek stories traveled with the traders.",
      },
    ],
  },

  {
    id: 'syracuse-733bce',
    year: -733,
    yearEnd: -706,
    dateNote: 'traditional',
    era: 'regal',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Corinth Founds Syracuse',
    headline:
      'Corinthian settlers take an island in a great harbor on the east coast of Sicily, and within a generation Greek cities ring the south of Italy, the land Romans will call Great Greece.',
    tags: ['social', 'economic'],
    body: `In 733 BCE, by the reckoning historians draw from Thucydides, a Corinthian nobleman named Archias led settlers to Ortygia, a small island off the east coast of Sicily with a spring of fresh water and one of the best harbors in the Mediterranean behind it. His men first drove out the Sicels who lived there. The year before, Chalcidians from Euboea had founded Naxos a little way up the coast, and over the next thirty years the Greeks came west in numbers. Achaeans settled Sybaris and Croton on the Gulf of Taranto, Chalcidians took Rhegium on the strait, and in 706 Spartans founded Taras, the city the Romans would call Tarentum. Most of the settlers were men looking for land, and they took it from the peoples already there.

Syracuse grew into the greatest city of the Greek west. Its rulers beat Carthage at Himera in 480, destroyed the armada Athens sent to conquer it in 413, and under Dionysius I, around 400, held most of Greek Sicily and the toe of Italy, and ringed Syracuse with walls more than twenty kilometers long. The Greeks of the south became so many, and so rich, that the region was called Great Greece, *Megale Hellas*, *Magna Graecia* in Latin. Pythagoras taught at Croton, and Archimedes was born at Syracuse.`,
    whyItMatters: `These were the Greeks Rome actually grew up with. Long before any Roman saw Athens, the Greeks Romans knew were the Greeks of southern Italy and Sicily: Tarentum, whose call to Pyrrhus brought Rome its first war with a Hellenistic king, and Syracuse, whose king Hiero was Rome's ally against Carthage and whose fall to Marcellus in 212, with Archimedes killed in the sack, filled Rome with Greek statues and paintings for the first time. Rome's first province overseas was the island of Sicily, half Greek and half Punic. For generations, when Romans talked about Greeks, they meant these neighbors.`,
    misconception: {
      claim: 'A Greek colony was ruled by the city that founded it, like a modern colony.',
      correction:
        'A Greek colony was, as a rule, an independent city from its first day. Syracuse owed Corinth respect and religious ties, never obedience or taxes, and it soon grew far greater than the city that founded it.',
    },
    control: {},
    spatialFocus: ['sicilia', 'magna-graecia'],
    markers: [
      { type: 'founding', label: 'Syracuse', at: [15.29, 37.06] },
      { type: 'founding', label: 'Taras', at: [17.24, 40.47] },
    ],
    connects: ['pithekoussai-770bce'],
    sources: [
      {
        author: 'Thucydides',
        work: 'History of the Peloponnesian War 6.3–5',
        note: 'Gives the founding dates of the Sicilian colonies one after another, as he found them in local tradition. Most historians accept them to within a few decades, and the pottery broadly agrees.',
      },
      {
        author: 'Strabo',
        work: 'Geography 6.2',
        note: 'Tells the story of Archias and the founding of Syracuse as it was told in his day, with the legends left in.',
      },
      {
        author: 'Robin Osborne',
        work: 'Greece in the Making, 1200–479 BC',
        note: 'Argues that the settling of the west was messier than the founding stories, with private ventures and mixed settlers before any official foundation.',
      },
    ],
  },

  {
    id: 'numa-religion-715bce',
    year: -715,
    yearEnd: -673,
    dateNote: 'traditional',
    era: 'regal',
    weight: 2,
    reliability: 'legendary',
    title: 'Numa Pompilius and the Religious Constitution',
    headline:
      "Tradition gives Rome's second king no wars at all, and credits him instead with a calendar, the priesthoods, and the rulebook for dealing with the gods.",
    tags: ['religious', 'constitutional'],
    body: `After Romulus, the story goes, the senate offered the kingship to a Sabine famous for his piety, Numa Pompilius. His forty-three-year reign has no wars in it at all. Instead he is credited with building Rome's entire religious apparatus (the pontiffs, the flamens, the Vestal Virgins, and the fetial priests who gave war its ritual sanction) and with reforming the calendar into twelve months. We can't know whether Numa existed. The institutions filed under his name are real, though, and some of them ran for over a thousand years.

What he's credited with amounts to the inventory of Roman state religion. It starts with the pontifex maximus, chief supervisor of sacred law. The flamines of Jupiter, Mars, and Quirinus lived hedged about with archaic taboos, and the Vestals kept the city's hearth alight and faced burial alive if they broke their vow of chastity. The fetiales made a ritual demand for redress before any declaration of war, which let Rome tell itself that every war it ever fought was defensive. The gates of the temple of Janus stood open in wartime, and tradition claimed they stayed shut for the whole of Numa's reign and almost never afterward. And there was the calendar of twelve lunar months, with an extra, intercalary month the pontiffs inserted at their discretion to keep the year in line with the sun.

The whole scheme is too neat to be memory. Livy's kings alternate as if they came out of a pattern-book (warlike founder, pious lawgiver, warrior, builder), and Numa is quite plainly the anti-Romulus. Ancient critics could already see the seams. Livy takes apart the much-loved story that Numa studied under Pythagoras by pointing out that Pythagoras lived more than a century too late. It's best to think of Numa as a peg on which the Romans hung whatever was old and sacred. Their habit of crediting slow-growing institutions to one wise founder is worth knowing about in itself.`,
    whyItMatters: `The Romans credited their whole religious system to a king who made laws. There's no revelation and no prophet anywhere in the story, which suits a religion that was really a branch of public law. Priesthoods were offices, held by the same men who held the magistracies, and that's why they outlived the monarchy and then the Republic itself. Caesar campaigned for the post of pontifex maximus in 63 BCE. Augustus folded it into the imperial bundle of powers, and emperors were still carrying the title deep into the Christian fourth century. The calendar mattered just as concretely. Whoever controlled intercalation controlled the length of the political year, and pontiffs were still pulling that lever for partisan ends until Caesar abolished it with the Julian reform. The king may be a legend, but the machinery filed under his name ran for a thousand years.`,
    control: {},
    connects: ['rome-founding-753bce'],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 1',
        note: 'Livy wrote under Augustus, who was consciously reviving "Numa\'s" priesthoods, so the account flatters a political program that was very much alive.',
      },
      {
        author: 'Plutarch',
        work: 'Life of Numa',
        note: 'He reports the legend that Numa learned from Pythagoras and weighs the chronological case against it without quite deciding, a rare moment of ancient source criticism.',
      },
      {
        author: 'Beard, North & Price',
        work: 'Religions of Rome',
        note: 'Shows the priestly colleges growing up gradually and only later being credited to a founder, so what was invented is the attribution, while the institutions themselves are real.',
      },
    ],
  },

  {
    id: 'alphabet-700bce',
    year: -700,
    yearEnd: -600,
    dateNote: 'c.',
    era: 'regal',
    weight: 2,
    reliability: 'reconstructed',
    title: 'The Alphabet Reaches Rome',
    headline:
      'The Etruscans learn to write from the Greeks of Cumae and pass the letters on to the Latins, the start of the alphabet you are reading now.',
    tags: ['culture'],
    body: `The Greeks had taken their letters from the Phoenicians, probably in the eighth century, and added vowels. The alphabet the Euboeans brought to Pithekoussai and Cumae was a western one, a little different from the one Athens used: its X stood for the sound ks, its L stood on its foot the way ours does, and it kept an old letter shaped like F, which the Greeks called digamma. Through the seventh century the Etruscans, who traded with Cumae, made it their own. Their earliest inscriptions date from around 700 BCE, and an ivory writing tablet found at Marsiliana in Etruria, from about 650, has the whole Greek alphabet scratched along its edge as a model to copy.

The Latins learned it from the Etruscans, and perhaps from Greeks directly too. The oldest writing in Latium is older than any of that: a few Greek letters scratched on a pot buried around 770 near Gabii, though that may be the work of a Greek trader. The Etruscan route left fingerprints all over the Latin alphabet. Etruscan had no g sound, so its speakers used the Greek third letter, gamma, for k, and that is why Romans wrote C for both sounds for centuries, and why the names Gaius and Gnaeus were still abbreviated C. and Cn. at the end of antiquity. In the third century BCE the Romans made a new letter, G, by putting a bar on C (Plutarch credits a freedman schoolmaster, Spurius Carvilius). The digamma, a w sound in Greek, became Latin F by way of the Etruscans, who wrote their f as FH.

By the sixth century Rome itself was writing. The oldest Latin public inscription, on a stone post under the Black Stone in the Forum, is a sacred law that mentions a king, and it runs back and forth like an ox plowing a field, an early Greek habit. Much later the Romans added Y and Z straight from the Greek alphabet to spell Greek words, which is why those two still come last.`,
    whyItMatters: `Of everything the Greeks gave Rome, this did the most work. Writing let Rome publish its laws, keep the lists of consuls that give the Republic its chronology, and run an empire by letter. And because the Roman alphabet was a Greek one, Greek literature came into Latin without strain: a Roman boy learning Greek already knew half the letters. The script then spread with Rome across western Europe, and from Europe across much of the world. The letters came from Phoenicia first, but the shapes of A, B, E, K, M, N, O and T reached us through a Euboean trading post on the Bay of Naples and the hands of Etruscan scribes.`,
    misconception: {
      claim: 'The Romans invented the Latin alphabet.',
      correction:
        'They adapted it. The letters came from a western Greek alphabet by way of the Etruscans, and the Greeks had them from the Phoenicians. Rome added very little of its own: a G made out of C, and later Y and Z, borrowed again from Greek.',
    },
    control: {},
    spatialFocus: ['etruria', 'latium', 'campania'],
    markers: [
      { type: 'political', label: 'Cumae', at: [14.05, 40.85] },
      { type: 'political', label: 'Marsiliana', at: [11.37, 42.54] },
      { type: 'political', label: 'Rome', at: [12.48, 41.89] },
    ],
    connects: ['pithekoussai-770bce', 'iron-age-villages-1000bce'],
    sources: [
      {
        author: 'Tacitus',
        work: 'Annals 11.14',
        note: 'Gives the Roman tradition that the Etruscans learned their letters from a Corinthian exile, and notes that the oldest Latin letters have the shapes of the oldest Greek ones, which is right.',
      },
      {
        author: 'Plutarch',
        work: 'Roman Questions 54 and 59',
        note: 'Credits the letter G to Spurius Carvilius, and calls him the first man to open a school at Rome, among other scraps of Roman antiquarian lore of uneven worth.',
      },
      {
        author: 'Giuliano Bonfante and Larissa Bonfante',
        work: 'The Etruscan Language: An Introduction',
        note: 'On the model alphabets, the letters the Etruscans dropped, and the C for k and g that Latin inherited.',
      },
    ],
  },

  {
    id: 'tullus-alba-673bce',
    year: -673,
    yearEnd: -642,
    dateNote: 'traditional',
    era: 'regal',
    weight: 1,
    reliability: 'legendary',
    title: 'Tullus Hostilius Destroys Alba Longa',
    headline:
      "Rome's third king razes the city the Romans called their mother, and moves its people, gods, and noble families inside Rome's walls.",
    tags: ['military'],
    body: `Tradition cast Rome's third king, Tullus Hostilius, as a pure warrior, fiercer even than Romulus, Livy says. His war was against Alba Longa, the Latin city the Romans regarded as their own mother-city, and the legend has it settled by champions. Two sets of triplet brothers fought it out, the Roman Horatii against the Alban Curiatii, and the last man standing was a Horatius. Alba became Rome's subordinate ally. Then its commander, Mettius Fufetius, turned traitor mid-battle, and Tullus had him torn apart by chariot teams, razed Alba to the ground, and moved its entire population to Rome.

The duel is a folk tale and the treachery plot is stock drama. Still, the shape of the story mattered enormously to the Romans. Alba's people were absorbed rather than enslaved, settled on the Caelian hill, with their noble clans enrolled among the patricians. Centuries later, families were still trading on claims to Alban descent, and the family tree of the Julii, and so of Julius Caesar, ran back through Alba all the way to Venus.

No archaic city has ever been securely identified at Alba's supposed site near Lake Albano. The one dramatic destruction may squeeze generations of slow Roman encroachment on Latium into a single act.`,
    whyItMatters: `Right at the start, the legend rehearses the move that became the real engine of Roman expansion, which was to destroy the rival state and keep its people. Where Greek victors enslaved or expelled the defeated, the Roman story celebrates taking in a whole population, and the citizen body doubles at a stroke. Later on it was manpower, more than battlefield brilliance, that ground down the Samnites, Pyrrhus, and Hannibal, and Rome's origin legends already treat absorbing the conquered as the natural fruit of victory. The Romans told the story of destroying their own mother-city with pride, which tells you they understood exactly what kind of state they were.`,
    control: {},
    markers: [{ type: 'siege', label: 'Alba Longa', at: [12.65, 41.75] }],
    connects: ['rome-founding-753bce'],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 1',
        note: 'In Livy the surviving Horatius is tried for murdering his grieving sister, in a scene built from late-republican legal procedure. That anachronism gives away how late the story took its shape.',
      },
      {
        author: 'Dionysius of Halicarnassus',
        work: 'Roman Antiquities',
        note: 'A Greek antiquarian writing under Augustus, who expands the same traditions at even greater length and with even more speeches.',
      },
    ],
  },

  {
    id: 'augury-priesthoods-650bce',
    year: -650,
    dateNote: 'c.',
    era: 'regal',
    weight: 1,
    reliability: 'reconstructed',
    title: 'Auspices, Augurs, and the Priestly Colleges',
    headline:
      'Roman religion runs on procedure rather than belief, a contract with the gods kept by the same men who run the state.',
    tags: ['religious'],
    body: `By the mid-seventh century (a conventional date for something that took shape gradually), Rome was dealing with its gods as a matter of public administration. Before an assembly met, an election was held, or an army engaged, a magistrate took the auspices. That meant formally watching the sky for birds or lightning, under rules kept by the college of augurs. Sacred law belonged to the pontiffs. None of these priests formed a separate caste. They were aristocrats, senators, and future war-leaders who held a religious office alongside a political career. There was no scripture and no creed, and nobody was required to believe anything.

What the gods wanted was correct performance. The logic was contractual, summed up as *do ut des*, "I give so that you give." Vows, sacrifices, and festivals were carried out precisely, in exchange for harvests and victories, and one slip in the formula meant starting the whole ritual over. Prodigies such as lightning strikes or monstrous births were reported to the authorities and expiated, or formally atoned for, like items of state business, which is exactly what they were.

All of this has to be reconstructed backward from later Republican practice, since no Roman of the seventh century left a written account of it. Still, the logic of the system is consistent across the whole record, and its origins plainly predate the Republic that inherited it.`,
    whyItMatters: `Because the gods were in effect a government department staffed by politicians, Rome never grew an independent clergy. There was no temple establishment with its own wealth and agenda, and there were no prophets confronting kings. Religious and political authority belonged to the same men, which kept the sacred firmly inside the state and turned ritual into a usable tool. Omens could halt an assembly, and the sacred calendar could shape the political year. It also explains how great the shock was eight centuries later, when Christianity arrived carrying everything Roman religion lacked: a creed, scripture, and a clergy answerable to no magistrate. The collision that followed pitted one whole system against another.`,
    misconception: {
      claim: 'Roman religion was a faith, and Romans believed in Jupiter the way modern believers believe in God.',
      correction:
        "It's natural to read our own idea of faith back into Rome, but Roman religion had no creed, no scripture, and no test of belief: piety meant performing the rituals correctly, and sincerity was nobody's business. Cicero, a serving augur, published a book picking apart the claims of divination and saw no conflict in continuing to take the auspices. So it helps to look at Roman religion through procedure rather than belief.",
    },
    control: {},
    nonTerritorial: true,
    spatialFocus: ['latium'],
    connects: ['numa-religion-715bce', 'rome-founding-753bce'],
    sources: [
      {
        author: 'Cicero',
        work: 'De Divinatione',
        note: 'Written by a sitting augur who systematically takes apart the claims of divination. It shows how much the system rested on procedure, whatever its priests privately believed.',
      },
      {
        author: 'Beard, North & Price',
        work: 'Religions of Rome',
        note: 'The standard modern account. It stresses that "belief" is a category imported from later religions, and one that fits Rome badly.',
      },
    ],
  },

  {
    id: 'ancus-ostia-642bce',
    year: -642,
    yearEnd: -617,
    dateNote: 'traditional',
    era: 'regal',
    weight: 1,
    reliability: 'legendary',
    title: 'Ancus Marcius and the Reach to the Sea',
    headline:
      'The fourth king bridges the Tiber and, tradition says, plants Ostia at its mouth, pointing Rome toward salt, the one commodity everyone inland needs.',
    tags: ['infrastructure', 'economic'],
    body: `Ancus Marcius, the fourth king and in tradition Numa's grandson, is remembered for pointing Rome downriver. He fought the nearer Latin towns and moved their people to the Aventine. He threw the first bridge across the Tiber, the wooden Pons Sublicius, which was so sacred that its upkeep was a priestly duty. And, the tradition says, he founded Ostia at the river's mouth, beside the salt pans on the coast. Rome, fifteen miles inland, now reached the sea.

Salt is the detail worth holding onto. Every inland community needed it for herds, cheese, and preserving meat, and the pans at the mouth of the Tiber were the nearest large source for much of central Italy. The route inland along the river, later formalized as the Via Salaria or salt road, passed right beneath Rome's crossing. Whoever held the mouth and the bridge could tax the whole artery.

On the founding of Ostia, though, the archaeology disagrees. The earliest known settlement there is a fortress-colony of the fourth century BCE, so the seventh-century foundation is almost certainly a back-projection. Still, crediting it to Ancus shows what the Romans thought kingship had been for, which was bridges, ports, and revenue far more than glory.`,
    whyItMatters: `Strip away the names, and the regal period shows Rome's first empire as a monopoly on a river: the crossing, the bridge, the mouth, and the salt. Expansion begins as economic geography, and its instrument is infrastructure more than battle. Rome repeated that pattern at every scale for a thousand years, from the Via Appia to the grain fleets of Egypt. The Sublicius has a second lesson in it. Its maintenance belonged to the pontiffs, whose very name the Romans derived from bridge-building. At Rome, engineering, religion, and power were never kept in separate files.`,
    control: {},
    markers: [{ type: 'founding', label: 'Ostia', at: [12.29, 41.76] }],
    connects: ['iron-age-villages-1000bce', 'tullus-alba-673bce'],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 1',
        note: "Gives each king a signature achievement, and Ancus gets the port and the bridge. It's a tidy division of labor that smells of later systematizing.",
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: 'Notes that no seventh-century material has turned up at Ostia, and suggests the foundation story probably projects a fourth-century colony back onto a legendary king.',
      },
    ],
  },

  {
    id: 'tarquinius-priscus-616bce',
    year: -616,
    yearEnd: -579,
    dateNote: 'traditional',
    era: 'regal',
    weight: 2,
    reliability: 'legendary',
    title: 'Tarquinius Priscus and the Etruscan Inheritance',
    headline:
      'An Etruscan immigrant takes Rome\'s throne, and the city\'s most "Roman" emblems (fasces, triumph, augural science, even the alphabet) turn out to be borrowings.',
    tags: ['culture', 'infrastructure'],
    body: `The fifth king came to Rome as an immigrant. Lucumo was the son of a Corinthian exile who had settled in the Etruscan city of Tarquinii. The tradition says his mixed blood capped his prospects at home, while Rome was a place where a newcomer could rise, so he moved there with his Etruscan wife, Tanaquil. He rose all the way, first as guardian of King Ancus's sons and then as king himself, Lucius Tarquinius Priscus. Under him and his house, hill-village Rome acquired the equipment of a real city. The Circus Maximus was laid out in its valley, the Forum was drained by the great sewer called the Cloaca Maxima, and the enormous Capitoline temple of Jupiter was begun.

With the Tarquins, the Etruscan package becomes visible. The fasces, an axe bound into a bundle of rods that meant the lawful power to command and to punish, had an Etruscan pedigree. So did the ivory curule chair, the purple-bordered toga, the triumph with its painted-faced general, and the elaborated science of reading omens. Behind the Etruscans stood the Greeks, whose alphabet reached Latium through Etruria. Practically every emblem that later ages would think of as quintessentially Roman was a borrowing.

Older scholarship read all this as an Etruscan conquest, with a foreign dynasty imposed on a subject Rome. The current view is less dramatic and, I think, more interesting. Seventh-century central Italy had a connected elite culture in which aristocrats moved between cities, and the legend itself says as much when it makes Tarquin the son of a Corinthian who had emigrated to Tarquinii, and then has him chosen king at Rome. Archaic Rome belonged to that same cosmopolitan world, alongside Etruria rather than under it.

The engineering made the deepest change of all. Draining the Forum valley turned a marshy burial ground between separate hill villages into shared civic space, dry and eventually paved, and the first pavement dates to around 600. For the first time the hills had a downtown, and Rome had physically become one city.`,
    whyItMatters: `There are two arguments hiding in this reign. The first is that Rome's iconography of power, from the fasces and the triumph to the augural handbooks and the very alphabet its laws would be written in, was imported, and imported without the least embarrassment. That willingness to adopt whatever worked, from anyone, was in place generations before the Republic existed, and it never went away. It's the same reflex that later swallowed Greek philosophy and copied Carthaginian warship design. The second, less obvious argument is that infrastructure comes before politics. Rome couldn't have a Forum-centered public life of assemblies, funerals, trials, and riots until an Etruscan-style drain made the Forum dry land. The sewer is older than the constitution, and in a real sense the constitution was built on top of it.`,
    control: {},
    spatialFocus: ['etruria', 'latium'],
    connects: ['ancus-ostia-642bce', 'rome-founding-753bce', 'alphabet-700bce'],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 1',
        note: 'The story of the immigrant who makes good is suspiciously well shaped, but its assumption that archaic elites moved freely between cities matches the archaeology.',
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: 'Takes apart the old "Etruscan domination" model and explains an Etruscan on Rome\'s throne by elite mobility instead of conquest.',
      },
    ],
  },

  {
    id: 'solon-594bce',
    year: -594,
    dateNote: 'traditional',
    era: 'regal',
    weight: 1,
    reliability: 'reconstructed',
    title: "Solon's Laws",
    headline:
      'An Athenian poet cancels the debts that are turning farmers into slaves and writes laws for everyone to read, and Romans later claim to have copied them.',
    tags: ['legal', 'economic'],
    body: `Early in the sixth century Athens was close to civil war. Poor farmers who had borrowed against their land, or against their own bodies, were falling into debt bondage, and some had been sold abroad as slaves. In 594 the Athenians gave a nobleman and poet named Solon full power to make peace between rich and poor. His first act was the *seisachtheia*, the shaking off of burdens. Debts secured on land or on persons were canceled, the stones that marked mortgaged fields were pulled up, and enslaving a citizen for debt was banned for good. Solon brought home Athenians who had been sold overseas, and boasted of it in his own poems, which survive in fragments.

He then wrote a new code on revolving wooden tablets, the *axones*, set up where anyone could read them, and sorted the citizens into four classes by what their land produced, so that office went by wealth instead of birth. Neither the rich nor the poor were satisfied. Solon left Athens for ten years so that no one could make him change his laws, and within a generation the city had a tyrant anyway.

The Romans remembered him. Livy says that in 454 Rome sent three envoys to Athens to copy the laws of Solon before writing its own Twelve Tables. Historians doubt the embassy, but Roman lawyers thought the borrowing real. Cicero says the Tables' limits on lavish funerals were taken from Solon in almost the same words, and Gaius, a lawyer of the second century CE, traces a rule about boundaries to him.`,
    whyItMatters: `Solon faced Rome's problem first. Debt bondage was the crisis of early Rome too: the plebs walked out over it in 494, and Rome only abolished its own bondage for debt, *nexum*, late in the fourth century. Athens dealt with it in one stroke, where Rome needed a century and a half of strikes and bargains. The comparison matters because the Romans made it themselves. For a Roman lawyer, written law began with a Greek lawgiver, and the story of the embassy to Athens, true or not, is Rome claiming a place in that line. Solon's classes by wealth also have a close cousin in the census the Romans credited to their king Servius Tullius a few decades later.`,
    misconception: {
      claim: 'Solon made Athens a democracy.',
      correction:
        "Later Athenians liked to say so, but Solon's Athens was still run by its landowners, with the highest offices kept for the richest classes. He ended debt slavery and gave the poorest citizens a voice in the assembly and the courts. The democracy came eighty-six years later, with Cleisthenes.",
    },
    control: {},
    spatialFocus: ['achaea'],
    markers: [{ type: 'political', label: 'Athens', at: [23.73, 37.97] }],
    sources: [
      {
        author: 'Aristotle (attributed)',
        work: 'The Athenian Constitution 5–12',
        note: "Written in Aristotle's school in the 320s, more than two centuries later, but it quotes Solon's own poems at length, and they are the nearest thing we have to a first-hand account.",
      },
      {
        author: 'Plutarch',
        work: 'Life of Solon',
        note: 'Full of good stories, among them a meeting with King Croesus that the dates make nearly impossible, which Plutarch knew, but it preserves the wording of several laws.',
      },
      {
        author: 'Livy',
        work: 'Ab Urbe Condita 3.31',
        note: 'Tells of the embassy sent to Athens in 454 to copy the laws of Solon, which most modern historians doubt.',
      },
      {
        author: 'Cicero',
        work: 'De Legibus 2',
        note: "Says the decemvirs put Solon's law on funerals into the Twelve Tables in almost the same words.",
      },
    ],
  },

  {
    id: 'servius-tullius-578bce',
    year: -578,
    yearEnd: -535,
    dateNote: 'traditional',
    era: 'regal',
    weight: 2,
    reliability: 'legendary',
    title: 'Servius Tullius and the Census',
    headline:
      'A king counts his citizens, prices them, and turns wealth into voting weight, building the lopsided assembly the Republic will use for its entire life.',
    tags: ['constitutional', 'social'],
    body: `Servius Tullius, the sixth king, reaches us through two traditions that can't both be right. The Roman one made him the son of a slave woman, brought up in the palace and elevated by omens. An Etruscan tradition knew him as Mastarna, an Etruscan warlord who took Rome by force of arms. The emperor Claudius, himself a working antiquarian, cited that version from Etruscan sources in a speech that survives on bronze at Lyon. Either way, tradition credits Servius with the census, the registration of every citizen by wealth and the sorting of the whole citizen body into voting units called centuries. It was the most consequential act attributed to any king, because the Republic kept the machine and used it for five hundred years.

The developed system put 193 centuries in the assembly, though how much of it really goes back to the sixth century is doubtful. Eighteen centuries of cavalry and eighty from the wealthiest class of infantry voted first. That made ninety-eight, a majority before anyone else had spoken. Voting then went down through the wealth classes and stopped the moment a majority was reached, so the lower classes were often never called at all. The propertyless, the *capite censi* or "counted by head" because they had nothing else worth counting, made up a single century out of the 193.

The logic was military before it was electoral. The centuries were the army's levy classes, and a man's voting weight followed his ability to arm himself in bronze, so those who paid for the war got the say. It was an archaic bargain, built openly into the constitution. Servius also got the credit for the city's tribes, for extending its sacred boundary, and for the great wall that bears his name, though the circuit that survives is fourth-century work, built after the Gallic sack.`,
    whyItMatters: `Rome got rid of its kings and kept their counting-house. Every consul the Republic ever elected was chosen by this wealth-weighted assembly, so "the Roman people decided" always meant, in structural terms, "the propertied decided first." Reformers from the Gracchi onward were fighting arithmetic more than individual villains, arithmetic that tradition insisted a king had laid down. The census itself was the deeper invention. A state that registers, classifies, and prices its citizens can conscript and tax them systematically, and that administrative habit, more than any legion, is what Rome eventually exported to the whole Mediterranean. The census that sets Joseph and Mary traveling in the Gospel of Luke is Servius's machine, still running six centuries later.`,
    misconception: {
      claim: 'The Roman Republic was a democracy: citizens voted, one man, one vote.',
      correction:
        'Romans really did vote, but no Roman assembly ever weighed individual votes equally. In the centuriate assembly, which elected consuls and declared war, citizens voted inside wealth-ranked blocks, and because the richest ninety-eight of the 193 centuries, a majority on their own, voted first and counting stopped once a majority was reached, the poor often never voted at all. That was the system working as advertised, with influence in proportion to property.',
    },
    control: {},
    connects: ['tarquinius-priscus-616bce', 'tullus-alba-673bce'],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 1',
        note: 'Presents the census as a single royal act, but the system he describes is the centuriate assembly of the middle Republic projected back onto a king, and he knew it had been reformed again since.',
      },
      {
        author: 'Cicero',
        work: 'De Re Publica, Book 2',
        note: 'Praises the centuriate design precisely because it gave the greatest weight to the wealthy, so the bias was openly advertised as a feature.',
      },
      {
        author: 'T. J. Cornell',
        work: 'The Beginnings of Rome',
        note: 'Argues that a sixth-century core (census, classis) is plausible, while the arithmetic of 193 centuries is a later elaboration read back onto the king.',
      },
    ],
  },

  {
    id: 'expulsion-509bce',
    year: -509,
    dateNote: 'traditional',
    era: 'regal',
    weight: 3,
    reliability: 'legendary',
    title: 'The Expulsion of the Kings',
    headline:
      "A rape, a suicide, and an oath end Rome's monarchy, and the oath bans the word *rex* while leaving room for one man to rule.",
    tags: ['constitutional', 'succession'],
    body: `By the traditional date, Rome's monarchy ended in 509 BCE, and it ended in a story about a rape. Sextus Tarquinius, son of the seventh king, Tarquinius Superbus, raped Lucretia, the wife of his kinsman Collatinus. She sent for her father and her husband, made them swear an oath of vengeance, named her attacker, and stabbed herself. Lucius Junius Brutus drew the knife from her body and swore that no man would ever again be king in Rome. The city rose, the gates were shut against Superbus, and the army abandoned him. In place of a king, Rome set up two magistrates elected every year. The tale is literary through and through. Still, the event underneath it, an end of monarchy at Rome around 500 BCE, is one part of the legend that most historians accept.

The tradition built Superbus up into the complete Greek tyrant. He seized the throne by murdering Servius Tullius, and in the story's most lurid touch, Servius's own daughter Tullia drove her carriage over her father's corpse. He ruled without consulting the senate, executed leading men, and conscripted free citizens as labor on the great works, the Capitoline temple and the sewers. We can't untangle how much of this is memory and how much is the stock portrait of a tyrant, borrowed from Greek writing about Corinth and Athens. The point of the portrait is to make the revolution look righteous.

The stories about the aftermath have a telling crack in them. Lars Porsenna, the Etruscan king of Clusium, marches to restore the Tarquins, and Rome's schoolbook heroes hold him off. Horatius holds the bridge, Mucius Scaevola thrusts his hand into the fire, and Cloelia swims the Tiber under arrows. Yet Tacitus and Pliny both let slip an older tradition in which Porsenna actually took the city. If so, the heroics are cover for a surrender, and the end of the monarchy looks much less like a virtuous uprising. It may have come amid an Etruscan power struggle in which Rome changed hands, with the new regime of consuls emerging from the wreckage.

The date is suspiciously tidy. Athens expelled its tyrant Hippias in 510 BCE, and twin liberations one year apart look like the work of later chroniclers lining their dates up. What anchors 509 at all is the dedication of the Capitoline temple, which stood at the head of the consular lists (the Fasti) that the Romans kept from the Republic's first year. Those lists are the spine of early Republican chronology, and they're broadly credible. The exact year isn't, and neither is anything cinematic about the transition.

What replaced the king belongs to the next era: two consuls elected each year, each able to veto the other, with the old royal rites handed off to a "king of sacred things" who was barred from politics. This event settled a conviction, renewed by oath in every telling, that the title *rex* was the one unforgivable thing.`,
    whyItMatters: `Legendary or not, this story fixed Rome's political vocabulary for the next thousand years. Aiming at kingship, *adfectatio regni*, became the deadliest charge in Roman politics. It justified killing the Gracchi and, in the end, Caesar, whose real innovation was making one-man power permanent and letting it be seen. Augustus understood the lesson perfectly. He assembled an actual monarchy out of republican parts and never once touched the banned word, calling himself princeps, imperator, Augustus, anything but *rex*. Notice that what governed here was a story, about a woman's violated honor and an oath sworn over her body, rather than any statute. Polities are ruled by their memories as firmly as by their constitutions, and Rome's most operative memory was probably fiction.`,
    misconception: {
      claim: 'After driving out the kings, the Romans rejected one-man rule forever.',
      correction:
        "The oath was against the title *rex* rather than against one man ruling. The Republic kept a fully legal one-man office, the dictatorship, with six months of near-absolute power, and used it scores of times without a qualm. What Rome couldn't forgive was the name and the permanence, which is why, in 44 BCE, it was the dictatorship made perpetual and the whiff of a diadem that killed Caesar, and why Augustus ruled as a monarch for four decades while calling himself anything but king.",
    },
    control: {},
    markers: [{ type: 'political', label: 'Rome', at: [12.48, 41.89] }],
    connects: ['servius-tullius-578bce', 'tarquinius-priscus-616bce'],
    sources: [
      {
        author: 'Livy',
        work: 'Ab Urbe Condita, Book 1',
        note: 'His Lucretia story is constructed tragedy, with exemplary womanhood and tyranny punished, written nearly five centuries after the events it relates.',
      },
      {
        author: 'Tacitus',
        work: 'Histories',
        note: 'Mentions in passing that the city once surrendered to Porsenna, contradicting the heroic siege tradition that Livy preserves.',
      },
      {
        author: 'Mary Beard',
        work: 'SPQR',
        note: "Points out how suspiciously the date lines up with Athens's expulsion of its tyrants, and argues that the exit from monarchy was probably longer and messier than a single revolutionary year.",
      },
    ],
  },
];
