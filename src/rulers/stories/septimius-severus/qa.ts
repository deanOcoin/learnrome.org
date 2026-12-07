import type { QA } from '../../types';

/** what a reader asks after the story: the scraped face, where he came from, the Wall, the advice, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'What happened to Geta?',
    a: "His brother had him killed in December 211, ten months after their father died. Dio says Caracalla asked their mother to bring them together to make peace, and when Geta came, centurions cut him down as he clung to her. Caracalla claimed Geta had plotted against him, and Dio says some 20,000 of Geta's household and soldiers, men and women alike, were killed after him. Geta's name was chiselled off inscriptions across the empire, the arch in the Forum among them, and his face was scraped from portraits like the round panel in Berlin. Caracalla's own story tells what came next.",
    events: ['citizenship-212ce', 'severus-193ce'],
  },
  {
    q: 'Was Severus the first African emperor?',
    a: "He was the first emperor born in Africa, at Lepcis Magna in what is now Libya. His father's family were Lepcitanes of Punic descent, from the people Phoenician settlers had planted on that coast centuries before, and his mother's family probably came from Italy. Whether he would count as black today is a modern question, asked in terms the ancient writers never used. The painted panel gives him a darker face than his wife, though painters of the time often did that for men. A late and unreliable life says he kept an African accent into old age.",
    events: ['severus-193ce'],
  },
  {
    q: "Did Severus build Hadrian's Wall?",
    a: "No, though some Roman writers of the fourth century thought he did. Hadrian's legions built it in the 120s. Severus repaired it on a large scale during his British war, which is probably why Eutropius and the Historia Augusta credit him with a wall across the island. His own campaigns went far beyond it, to the Tay, where a fortress at Carpow dates from his years. After he died Caracalla made peace with the Caledonians and pulled back to the Wall, which stayed the frontier. It lies wholly in England, some forty miles south of the modern border at its eastern end.",
    events: ['hadrians-wall-122ce', 'antonine-wall-142ce'],
  },
  {
    q: "What did 'enrich the soldiers' lead to?",
    a: "Rising pay, and thinner coins to pay it with. Severus had already raised a legionary's pay from 300 to about 450 denarii a year, and he met the cost by cutting the silver in the denarius from about three quarters to about half. Caracalla raised pay by half again and in 215 brought in a new coin, the antoninianus, worth two denarii on paper but holding about as much silver as one and a half. Every new emperor had to buy the army's goodwill the same way. By the 260s the 'silver' coins held hardly any silver at all, and the soldiers made and unmade emperors at will.",
    events: ['debasement-215ce', 'crisis-begins-235ce'],
  },
  {
    q: 'Was the new province in Mesopotamia worth it?',
    a: "Dio, who lived through the war, thought not. He says it cost far more than it yielded, brought constant wars, and drew Rome into the fights of peoples who lived next to the Medes and Parthians rather than next to Rome. Severus garrisoned it with two new legions, made Nisibis its capital and pushed the frontier out toward the Tigris. Twice he tried and failed to take the desert city of Hatra. In 224 the Parthian kings fell to the Sasanians, a far tougher enemy, and northern Mesopotamia became the battleground of the next century. Rome gave Nisibis and Singara up in 363, after Julian's war.",
    events: ['severus-193ce', 'sassanids-224ce', 'jovian-cession-363ce'],
  },
  {
    q: 'Who was Julia Domna?',
    a: "The daughter of the high priest of the sun god Elagabal at Emesa in Syria. Severus married her around 187, when he governed the province round Lugdunum, and both their sons were born within two years. She went with him on campaign, coins called her mother of the camps, and she kept company with philosophers and writers; Philostratus says he wrote his life of Apollonius at her request. After Caracalla was murdered in 217 she died at Antioch, refusing food, Dio says. Her sister's grandsons, Elagabalus and Severus Alexander, ruled until 235.",
    events: ['crisis-begins-235ce'],
  },
  {
    q: 'What is left of Severus today?',
    a: "A good deal. His arch still stands at the north-west end of the Forum in Rome, beside the senate house, carved with scenes of his Parthian war, and the fourth line of its inscription was recut after Geta's name came off it. At Lepcis Magna, in Libya, the new forum, the basilica, the colonnaded street and the four-way arch he gave his home town are among the finest Roman ruins anywhere. His coins and busts show the curls and full beard of a man who called himself the son of Marcus Aurelius. And the round panel of his family hangs in a museum in Berlin.",
    events: ['severus-193ce'],
  },
];
