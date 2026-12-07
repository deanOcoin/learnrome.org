import type { QA } from '../../types';

/**
 * what a reader asks after the story (author two; the plan's seven): how we know any of it, what
 * became of his empire, the poison, the tomb, could he have beaten Rome, what Rome took from him,
 * and the worlds he never wept for
 */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'How do we know any of this?',
    a: "Mostly from writers who lived long after him. The histories written by men who knew him are lost, among them the memoirs of Ptolemy and Aristobulus, who marched with him. The oldest account we have, Diodorus's, was written nearly three centuries after his death. Arrian, the most careful, wrote under Hadrian, more than four centuries after, from those two lost memoirs. Plutarch collected anecdotes for what they show of character, and Curtius and Justin, writing in Latin, keep the colour of a more sensational lost tradition. Coins, inscriptions, the cities he founded and the Babylonian astronomers' diaries, which date Gaugamela by its eclipse, let us check them, and pictures such as the Alexander Mosaic show how he was remembered.",
    events: ['alexander-336bce', 'issus-333bce', 'gaugamela-331bce'],
  },
  {
    q: 'What happened to his empire?',
    a: "It broke apart. His half-brother Philip III and his son Alexander IV were both murdered by about 309, and his generals fought each other for twenty years. Seleucus traded the lands along the Indus to the Indian king Chandragupta for five hundred elephants. After Ipsus in 301 three great dynasties came out of the wreck: the Ptolemies in Egypt, the Seleucids from Syria to Iran, and soon the Antigonids in Macedon. Rome took them one by one. It beat the Seleucids at Magnesia in 190 and ended the kingdom of Macedon after Pydna in 168. Pompey put an end to the Seleucids in 63, and Egypt fell in 30, when Cleopatra died.",
    events: ['alexander-death-323bce', 'hydaspes-326bce', 'magnesia-190bce', 'pydna-168bce', 'egypt-annexed-30bce'],
  },
  {
    q: 'Was Alexander poisoned?',
    a: "There is no good evidence that he was. The rumour went round at once, with a story that the sons of Antipater, his regent in Macedon, brought poison to Babylon in a mule's hoof, and it suited several of the men fighting over his empire to tell it. Arrian and Plutarch both report it and reject it. What they describe, about ten days of rising fever after a night of heavy drinking, fits an illness far better than any poison known at the time, perhaps malaria or typhoid.",
    events: ['alexander-death-323bce'],
  },
  {
    q: "Where is Alexander's tomb?",
    a: "Nobody knows. Ptolemy hijacked the body on its way home to Macedon and buried it at Memphis, and later it was moved to Alexandria. Octavian came to see it in 30 BCE. Caligula wore its breastplate, Suetonius says, Septimius Severus had the tomb shut, and Caracalla, visiting in 215 CE, laid his own cloak and rings on it. By about 400 nobody could say where it was. Every few years someone announces it found, in Alexandria, at Siwa or somewhere else, and none of the claims has held up.",
    events: ['alexandria-331bce', 'deaths-30bce'],
  },
  {
    q: 'Could Alexander have beaten Rome?',
    a: "Livy thought not. Answering Greeks who claimed Rome would have bowed to the very name of Alexander, he broke off his history to argue at length that Rome had generals to match him, and men enough to lose battles and still win the war. In 334, when Alexander crossed into Asia, Rome held little more than Latium and Campania, and its great wars with the Samnites were still to come. In those same years his uncle, Alexander of Epirus, made peace with it. Arrian passes on a story that a Roman embassy came to Alexander at Babylon, and notes that no Roman writer mentions it.",
    events: ['alexander-336bce', 'samnite-wars-343bce', 'alexander-death-323bce'],
  },
  {
    q: 'What did Rome take from him?',
    a: "First, a model to live up to. Pompey was called Magnus, Caesar sighed at his statue, Augustus for a time sealed his letters with Alexander's head, Trajan at the Persian Gulf wished he were young enough to go on to India, and Caracalla raised a Macedonian phalanx. Rome also inherited the world his generals built: a Greek east of kings and Greek cities, where Greek stayed the common language for as long as the empire lasted. Alexandria, the city he marked out in barley meal, became the empire's second city, with its Museum and Library, and fed Rome with its grain.",
    events: ['alexandria-331bce', 'trajan-parthia-114ce', 'greek-absorption-160bce', 'library-alexandria-285bce'],
  },
  {
    q: 'Did he weep because there were no more worlds to conquer?',
    a: "No. The line grew out of a story Plutarch tells the other way round. In his essay On Tranquillity of Mind, Alexander weeps on hearing the philosopher Anaxarchus speak of countless worlds, because he has not yet become master of even one. Later retellings turned his tears into regret that nothing was left to conquer, and that version is the one that stuck. In fact he died with more in hand. When he fell ill at Babylon, a fleet was being made ready there to sail round Arabia.",
    events: ['alexander-336bce', 'alexander-death-323bce'],
  },
];
