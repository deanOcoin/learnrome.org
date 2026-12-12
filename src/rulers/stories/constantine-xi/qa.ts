import type { QA } from '../../types';

/** what a reader asks after the story: what came next, what is left, the famous claims checked */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Was 1453 really the end of the Roman Empire?',
    a: "In the sense this app follows, yes. The empire Augustus founded, with its law, its offices and its line of emperors, ended when Constantinople fell, about 1,480 years later. The claims outlived it. Mehmed called himself Caesar of Rome. Constantine's brothers held the Peloponnese until 1460, and Trebizond on the Black Sea, held by another imperial family, fell in 1461. His niece Zoe married Ivan III of Moscow in 1472, and in the next century Russian writers called Moscow the third Rome. Under the sultans the Orthodox Christians were still known as Rum, the Romans.",
    events: ['east-continues-1453', 'odoacer-476ce'],
  },
  {
    q: 'What happened to the people of Constantinople?',
    a: "The soldiers sacked the city, as the custom of the time allowed when a city was taken by storm. Leonard of Chios says 60,000 were taken captive, and a modern estimate puts the dead at about 4,000, though no figure is sure; many captives were later ransomed. Mehmed wanted his new capital full of people. He brought in settlers from across his lands, Muslims, Christians and Jews, and in January 1454 he had the scholar Gennadios Scholarios installed as patriarch, so the Orthodox church kept its head in the city, where it still is.",
    events: ['east-continues-1453'],
  },
  {
    q: 'Was the city lost because someone left a gate open?',
    a: "That is how Doukas tells it. He says a small gate near the palace, the Kerkoporta, was left unbarred after a sally, and that Ottoman soldiers slipped through it and raised their flags on a tower. Doukas was not in the city, and historians doubt the gate decided anything. The real break came at the gate of St Romanus, after Giustiniani was carried from the wall and many of his men followed him, and the attackers found the stockade there thinly held.",
    events: ['east-continues-1453', 'constantinople-330ce'],
  },
  {
    q: "Did Orban's great gun break the walls by itself?",
    a: "It helped, but it was only part of it. The great gun was slow and fired only a few times a day. What wore the walls down was seven weeks of firing by many guns, large and small, against walls built in the fifth century, long before anyone had cannon. A gun of the same kind survives: the Dardanelles Gun, cast in 1464 by Munir Ali, given to Queen Victoria in 1866 and kept by the Royal Armouries at Fort Nelson, near Portsmouth.",
    events: ['constantinople-330ce', 'east-continues-1453'],
  },
  {
    q: 'What is left of the walls, the chain and the fortress?',
    a: 'Most of the land walls still stand, about six kilometers of them, ruined in places and rebuilt in others. The Golden Gate is inside the castle of the Seven Towers that Mehmed built against it in 1458. Rumeli Hisarı still stands on the Bosporus, now a museum. Links of a great chain, said to be the boom of 1453, are shown in Istanbul\'s museums. The historic areas of Istanbul, the land walls among them, have been a World Heritage site since 1985.',
    events: ['east-continues-1453', 'constantinople-330ce'],
  },
  {
    q: 'What became of Hagia Sophia?',
    a: 'It was the city\'s great mosque for nearly five centuries. Minarets were added, and the mosaics with figures were covered over in stages, not all at once. In 1934 the Turkish republic made it a museum, and restorers working from the 1930s uncovered many of the mosaics again. In 2020 it became a mosque once more, open to visitors outside the hours of prayer. The church Justinian dedicated in 537 has stood through all of it.',
    events: ['justinian-527ce', 'east-continues-1453'],
  },
];
