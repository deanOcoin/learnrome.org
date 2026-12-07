import type { QA } from '../../types';

/** what a reader asks once the roll is read: the famous claims checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Julian persecute the Christians?',
    a: "Not in the way his reputation suggests. He knew what persecution had done for the church, and he pointedly refused to make martyrs. He worked through money, law and mockery instead. He took away the church's subsidies and the clergy's privileges, gave the temples back their lands, and barred Christians from teaching the classics. He also called home the bishops Constantius had exiled, partly, Ammianus suspected, because he knew no wild beasts are as savage to one another as quarrelling Christians. He did little, though, to stop pagan crowds that attacked Christians in some cities, and the church remembered him as a persecutor all the same.",
    events: ['julian-361ce', 'great-persecution-303ce'],
  },
  {
    q: "Did he really die saying 'You have won, Galilean'?",
    a: "Almost certainly not. The line first appears in the church historian Theodoret, writing around 450, more than eighty years later, who has the dying emperor fling a handful of his own blood at the sky. Ammianus Marcellinus was in the army that night, and his account is calm. Julian tells his weeping friends not to mourn a man going to the stars, and talks about the soul with the philosophers Maximus and Priscus until he dies, near midnight. Who threw the spear was never known. His friend Libanius hinted at a Christian in his own ranks. Others blamed a Persian, or an Arab.",
    events: ['julian-361ce'],
  },
  {
    q: 'What is the Misopogon?',
    a: "A satire Julian wrote in Antioch early in 363, and its title means the Beard-Hater. The city had greeted him badly. Its people were mostly Christian and liked their theatre and races, while he was strict, sacrificed constantly and tried to fix the price of grain during a shortage, which only made it worse. At the New Year festival they sang verses about his beard, likening it to a goat's, and called him a butcher for all his sacrifices. He answered by mocking himself, beard and lice included, and through the jokes he scolded them. John Malalas, much later, says he posted it up outside the palace.",
    events: ['julian-361ce'],
  },
  {
    q: 'What happened to the temples after Julian died?',
    a: "His changes were undone within months. Jovian, chosen by the army in Persia, was a Christian, and he soon gave the church back its privileges. The temples were not shut straight away. For a generation, emperors left most pagan worship alone while Christians gained ground in every city. Then laws of 391 closed the temples, and in 392 Theodosius banned pagan worship of every kind, down to the incense burned at home. No emperor after Julian worshipped the old gods, and the pagan senators of Rome learned that the throne would not take their side again.",
    events: ['jovian-cession-363ce', 'thessalonica-380ce', 'pagan-ban-392ce'],
  },
  {
    q: 'Was giving up Nisibis a disaster for Rome?',
    a: "It felt like one. Nisibis had beaten off three Persian sieges in twenty-five years, and Ammianus, who marched home with the army, thought ten battles would have been better than giving it up. He watched its people driven out of their city with what they could carry. But the army was starving on the wrong side of the Tigris, and Jovian's treaty brought it home. The new frontier held, and the east stayed mostly quiet for well over a century. Thirteen years later the real danger was on the Danube, where the Goths crossed in 376.",
    events: ['jovian-cession-363ce', 'galerius-mesopotamia-298ce', 'goths-admitted-376ce'],
  },
  {
    q: 'Why did Julian go to war with Persia?',
    a: "Rome and Persia had fought over Mesopotamia and Armenia for decades, and around 360 Shapur II had taken Amida, Singara and Bezabde, so war was coming either way. Ammianus says Julian also burned to add the name Parthicus to his titles, and a later Christian historian claims he believed he had Alexander's soul. He left Antioch in March 363 with perhaps 65,000 men, sent part of the army north to join the king of Armenia, and took the rest down the Euphrates with a fleet. He won outside Ctesiphon but could not take it, and the northern army never joined him.",
    events: ['julian-361ce', 'galerius-mesopotamia-298ce'],
  },
  {
    q: 'What is left of Julian today?',
    a: "His own words, more of them than of almost any emperor. About eighty of his letters survive, with speeches, two hymns to the gods, a comic dialogue in which the emperors are judged by the gods, and the Misopogon. His attack on the Christians, Against the Galileans, is lost and known mainly from the bishop Cyril's answer to it. He also left a fond picture of Paris, his dear Lutetia: a small island in the river, mild winters, good vines. Christians called him the Apostate, the one who fell away, and the name has stuck to him ever since.",
    events: ['julian-361ce'],
  },
];
