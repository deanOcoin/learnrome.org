# Manifest D — crisis.ts, dominate-a.ts, dominate-b.ts, collapse-epilogue.ts

Same format as manifest A. Control deltas are FIXED.

The Roman province called Mesopotamia (Severus's, 195 to 363) is two of the app's regions: `mesopotamia-north`,
Nisibis, Singara, the Sinjar and the plain up to the Tigris at Bezabde, the land Jovian gave Persia in 363, and the
east of `osroene` (Rhesaina, the Khabur, Dara's site, Amida, and Cepha on the Tigris with the north of the Tur Abdin),
which stayed Roman. `corduene` is the land beyond the Tigris (Corduene, Zabdicene) that Rome held from 298 to 363;
Arzanene and Moxoene lie in `armenia`. `middle-euphrates` is Dura and Circesium. `assyria` (Adiabene, Hatra, the
steppe south of the Sinjar) was Roman only under Trajan. The app's `mesopotamia` is Babylonia, from below Dura to the
Gulf, which Rome sacked (Ctesiphon in 165, 198 and 283) but never held after Trajan.

## File: src/data/events/crisis.ts — export CRISIS_EVENTS (era: 'crisis')
Misconception quota: ≥4.

- `commodus-180ce` | 180..192 | w1 | Commodus: gladiator-emperor, strangled in his bath | —
- `five-emperors-193ce` | 193 | w2 | The Praetorians auction the empire from the ramparts | —
- `severus-193ce` | 193..211 | w3 | Severus: enrich the soldiers, scorn the rest; the debasement lever first pulled | osroene: provincial, mesopotamia-north: provincial
- `citizenship-212ce` | 212 | w2 | Constitutio Antoniniana: everyone a citizen, citizenship worth little | —
- `debasement-215ce` | 215..270 | w3 | The debasement spiral: silver under 5%; what inflation did to ordinary people | —
- `elagabalus-218ce` | 218..222 | w1 | Elagabalus: a boy priest of Emesa made emperor on a rumor, his god set above Jupiter, killed by the guard | — (markers: political Emesa [36.72, 34.73], battle Antioch [36.16, 36.2])
- `sassanids-224ce` | 224 | w2 | The Sassanids replace Parthia: an eastern rival that wants provinces, not loot | —
- `crisis-begins-235ce` | 235..284 | w3 | The Crisis: ~26 emperors in 50 years | —
- `persecution-decius-250ce` | 250 | w1 [T] | The first empire-wide persecution: sacrifice certificates and what they reveal | — (religious; spatialFocus africa-proconsularis, aegyptus, asia)
- `cyprian-plague-249ce` | 249..262 | w1 | The Plague of Cyprian: the second pandemic hits a weakened empire | —
- `walls-cities-250ce` | 250..280 | w1 | Cities wall themselves for the first time in centuries — insecurity made stone | —
- `abritus-251ce` | 251 | w1 | Decius killed by Goths at Abritus: first emperor to die to a foreign enemy | moesia: contested (marker: battle Abritus [26.53, 43.53])
- `trade-strain-260ce` | c. 260 | w1 [T] | What the crisis did to trade, coin hoards, and the archaeology of fear | — (economic; spatialFocus gallia-lugdunensis, hispania-tarraconensis)
- `valerian-260ce` | 260 | w2 | Valerian captured alive; carved kneeling into Persian rock | mesopotamia-north: rival-parthia, osroene: contested, middle-euphrates: rival-parthia, syria: contested, commagene: contested (marker: political Edessa [38.79, 37.16])
- `gallic-empire-260ce` | 260..274 | w2 | The Gallic Empire: secession as self-defense | gallia-narbonensis: breakaway, gallia-aquitania: breakaway, gallia-lugdunensis: breakaway, gallia-belgica: breakaway, germania-inferior: breakaway, germania-superior: breakaway, britannia-south: breakaway, hispania-tarraconensis: breakaway, agri-decumates: lost
- `palmyra-267ce` | 267..273 | w2 | Zenobia's Palmyra: the caravan city that took the Roman east | syria: breakaway, commagene: breakaway, judaea: breakaway, arabia-petraea: breakaway, aegyptus: breakaway, cilicia: breakaway, cappadocia: breakaway, osroene: breakaway, mesopotamia-north: breakaway, middle-euphrates: breakaway
- `claudius-ii-268ce` | 268..270 | w1 | Claudius Gothicus: the Goths broken at Naissus, Spain back from the Gallic Empire, dead of plague at Sirmium | hispania-tarraconensis: provincial, gallia-narbonensis: contested (marker: battle Naissus [21.9, 43.32])
- `army-transformation-270ce` | c. 270 | w1 [T] | The army remade: cavalry, field armies, frontier troops — and soldier-emperors from the Danube | — (military, social; spatialFocus pannonia, moesia)
- `aurelian-270ce` | 270..275 | w2 | Aurelian, restitutor orbis: Palmyra, then Gaul, then walls around Rome itself; Dacia quietly abandoned | gallia-narbonensis: provincial, gallia-aquitania: provincial, gallia-lugdunensis: provincial, gallia-belgica: provincial, germania-inferior: provincial, germania-superior: provincial, britannia-south: provincial, syria: provincial, commagene: provincial, judaea: provincial, arabia-petraea: provincial, aegyptus: provincial, cilicia: provincial, cappadocia: provincial, osroene: provincial, mesopotamia-north: provincial, middle-euphrates: provincial, moesia: provincial, dacia: lost

## File: src/data/events/dominate-a.ts — export DOMINATE_A_EVENTS (era: 'dominate')
Misconception quota: ≥3.

- `diocletian-284ce` | 284 | w3 | Diocletian: the soldier who rebuilt the state and retired alive | —
- `tetrarchy-293ce` | 293 | w2 | Four emperors by design: one man cannot be on the Rhine and the Euphrates at once | —
- `provinces-dioceses-295ce` | 293..305 | w1 | Provinces doubled, dioceses invented, civil and military commands split | —
- `dominus-court-290ce` | c. 290 (dateNote 'c. 290s') | w1 | Diadem, purple, prostration: the republican pretense formally abandoned | —
- `galerius-mesopotamia-298ce` | 298 | w1 | Galerius humiliates Persia; Nisibis and the Tigris lands taken | mesopotamia-north: provincial, osroene: provincial, armenia: client, corduene: client
- `bureaucracy-tax-300ce` | c. 300 | w1 [T] | Taxation in kind: the census, the indiction, and the weight of the late state | — (economic, legal; spatialFocus aegyptus, syria, gallia-lugdunensis)
- `prices-edict-301ce` | 301 | w1 | The Edict on Maximum Prices: price controls at sword-point, and their failure | —
- `great-persecution-303ce` | 303 | w2 | The Great Persecution: the old religion's last offensive | — (marker: political Nicomedia [29.92, 40.76])
- `abdication-305ce` | 305 | w2 | Diocletian abdicates to grow cabbages; the Tetrarchy collapses within months | — (marker: political Nicomedia [29.92, 40.76])
- `milvian-312ce` | 312 | w2 | The Milvian Bridge: Constantine wins under a Christian sign | — (marker: battle Milvian Bridge [12.47, 41.94])
- `solidus-312ce` | 312 (dateNote 'c.') | w1 | The solidus: the gold coin that outlives the western empire by centuries | —
- `milan-313ce` | 313 | w1 | The Edict of Milan: legality, restitution, favor | — (marker: political Milan [9.19, 45.46])
- `constantine-sole-324ce` | 324 | w2 | Constantine sole ruler; the dynasty and the new capital begin | — (marker: battle Chrysopolis [29.02, 41.02])

## File: src/data/events/dominate-b.ts — export DOMINATE_B_EVENTS (era: 'dominate')
Misconception quota: ≥4.

- `nicaea-325ce` | 325 | w2 | Nicaea: the emperor convenes the church — the fusion that defines the next millennium | — (marker: political Nicaea [29.72, 40.43])
- `constantinople-330ce` | 330 | w3 | New Rome on the Bosporus: the decision that decides 476 | — (marker: founding Constantinople [28.98, 41.01])
- `constantine-sons-337ce` | 337..353 | w1 | Constantine's sons fight it out; Constantius II alone | —
- `bishops-elite-350ce` | c. 350 | w1 [T] | Bishops as the new urban elite: patronage, courts, food, and power | — (religious, social; spatialFocus africa-proconsularis, syria, asia)
- `monasticism-360ce` | c. 360 | w1 [T] | The desert alternative: monks, Anthony's fame, and opting out of the ancient city | — (religious; spatialFocus aegyptus, syria)
- `julian-361ce` | 361..363 | w2 | Julian: the last pagan emperor; dead in Persia at 31 | —
- `jovian-cession-363ce` | 363 | w1 | Jovian buys the army's escape with Nisibis and the Tigris provinces | mesopotamia-north: rival-parthia, corduene: rival-parthia
- `valentinian-valens-364ce` | 364 | w1 | Valentinian and Valens: the working division before the permanent one | —
- `goths-admitted-376ce` | 376 | w2 | The Danube opened: refugees admitted, then starved and abused by Roman officials | —
- `adrianople-378ce` | 378 | w3 | Adrianople: an emperor and an army destroyed by a people already inside | thracia: contested, moesia: contested (marker: battle Adrianople [26.56, 41.67])
- `thessalonica-380ce` | 380 | w2 | Nicene Christianity becomes the state religion — 380, not 313 | — (marker: political Thessalonica [22.94, 40.64])
- `foederati-382ce` | 382 | w2 | The Gothic settlement: an armed nation inside the frontier, under its own kings — the precedent that matters | thracia: provincial, moesia: provincial
- `pagan-ban-392ce` | 392 | w1 | Sacrifice banned; temples close slowly; paganism dies in generations, not a day | —
- `theodosius-division-395ce` | 395 | w3 | Theodosius dies; the halves never rejoin; east keeps the money, west the long frontier | —

## File: src/data/events/collapse-epilogue.ts — export COLLAPSE_EPILOGUE_EVENTS (era: 'collapse'; epilogue events marked)
Misconception quota: ≥6.

- `stilicho-395ce` | 395..408 | w2 | Stilicho holds the west, is executed for it; 30,000 soldiers defect to Alaric | —
- `rhine-crossing-406ce` | 406 (dateNote 'December 31, traditional') | w3 | Vandals, Alans, Sueves: the frontier breached for good | gallia-belgica: contested, gallia-lugdunensis: contested, gallia-aquitania: contested, germania-inferior: lost, germania-superior: lost (marker: disaster Mogontiacum [8.27, 50.0])
- `vandals-spain-409ce` | 409 | w1 | The migrating peoples cross the Pyrenees and divide Spain by lot | hispania-baetica: contested, hispania-interior: contested, asturia-gallaecia: contested, lusitania: contested, gallia-belgica: lost
- `britain-exit-410ce` | 410 | w2 | Honorius to Britain: look to your own defense — a province simply exits | britannia-south: lost
- `alaric-sack-410ce` | 410 | w3 | Alaric takes Rome: militarily minor, psychologically seismic; Augustine starts writing | — (marker: disaster Rome [12.48, 41.89])
- `visigoth-settlement-418ce` | 418 | w2 | The Visigoths settled in Aquitaine as federates — provinces become payment | gallia-aquitania: rival-germanic
- `vandals-africa-429ce` | 429..439 | w3 | Gaiseric takes Africa and the fleet: the western economy's jugular cut | africa-proconsularis: rival-germanic, numidia: rival-germanic, mauretania-caesariensis: rival-germanic, mauretania-tingitana: rival-germanic, lusitania: rival-germanic, asturia-gallaecia: rival-germanic, hispania-baetica: contested, hispania-tarraconensis: provincial (marker: siege Carthage falls [10.32, 36.85])
- `aetius-433ce` | 433..454 | w2 | Aetius plays every group against every other; the Huns get Pannonia | pannonia: rival-steppe
- `federate-society-440ce` | c. 440 | w1 [T] | Living under federates: law, land division, and daily life in a shared kingdom | — (social, legal; spatialFocus gallia-aquitania, africa-proconsularis)
- `catalaunian-451ce` | 451 | w2 | The Catalaunian Plains: Attila halted by a half-barbarian Roman coalition | — (marker: battle Catalaunian Plains [4.5, 48.75])
- `attila-italy-452ce` | 452 | w1 | Attila in Italy; Aquileia destroyed; the strange embassy of Pope Leo | venetia: contested (marker: disaster Aquileia [13.37, 45.77])
- `attila-dies-453ce` | 453 | w2 | Attila dies at a wedding; the Hunnic empire evaporates in a year | venetia: core, pannonia: rival-germanic
- `valentinian-aetius-454ce` | 454..455 | w1 | Valentinian kills Aetius with his own hand, then is killed by Aetius's men | —
- `vandal-sack-455ce` | 455 | w2 | The Vandal sack: fourteen days, the Temple treasure, an empress carried off | sicilia: contested, sardinia-corsica: rival-germanic (marker: disaster Rome [12.48, 41.89])
- `end-daily-life-460ce` | c. 460 | w1 [T] | Sidonius's world: villa life, poetry, and bishops while the state dissolves | — (daily-life, culture; spatialFocus gallia-aquitania, gallia-lugdunensis)
- `puppet-emperors-455ce` | 455..476 | w2 | Nine emperors in 21 years, nearly all puppets; Euric takes Gaul and Spain | hispania-tarraconensis: rival-germanic, hispania-interior: rival-germanic, hispania-baetica: rival-germanic, gallia-narbonensis: rival-germanic, gallia-lugdunensis: rival-germanic, gallia-belgica: rival-germanic
- `expedition-468ce` | 468 | w2 | The joint armada against Carthage burns at anchor: the last chance, bankrupting both empires | — (marker: battle Cape Bon [11.04, 37.09])
- `odoacer-476ce` | 476 | w3 | Odoacer deposes Romulus Augustulus and mails the regalia east; nobody thinks the empire ended | latium: rival-germanic, etruria: rival-germanic, umbria: rival-germanic, picenum: rival-germanic, samnium: rival-germanic, campania: rival-germanic, apulia: rival-germanic, lucania-bruttium: rival-germanic, magna-graecia: rival-germanic, cisalpina: rival-germanic, liguria: rival-germanic, venetia: rival-germanic, sicilia: rival-germanic, raetia: lost, noricum: lost (marker: political Ravenna [12.2, 44.42])
- `nepos-480ce` | 480 | w1 | Julius Nepos murdered in Dalmatia — technically the better end date | dalmatia: rival-germanic
- `east-continues-1453` | 476..1453 | w3 (era: 'epilogue') | The empire that didn't fall: Rhomaioi to 1453; "Byzantine" coined 1557 | —
- `justinian-527ce` | 527..565 | w2 (era: 'epilogue') | Justinian: Africa back in a season, Italy ground to ruin, the law codified forever, the plague of 541 | africa-proconsularis: provincial, numidia: provincial, sardinia-corsica: provincial, sicilia: provincial, latium: provincial, etruria: provincial, umbria: provincial, picenum: provincial, samnium: provincial, campania: provincial, apulia: provincial, lucania-bruttium: provincial, magna-graecia: provincial, venetia: provincial, liguria: provincial, hispania-baetica: provincial
- `why-west-fell-565ce` | 565 | w2 (era: 'epilogue') | Closing argument: Africa's revenue, the western tax base, federate policy, the Huns — and the live fight between "fall" and "transformation". Teach the disagreement; do not resolve it | —
