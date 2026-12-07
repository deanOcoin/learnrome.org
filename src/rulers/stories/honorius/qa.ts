import type { QA } from '../../types';

/** what a reader asks after the story: the famous story checked, what came next, what is left */
export const QUESTIONS: readonly QA[] = [
  {
    q: 'Did Honorius really mistake the sack of Rome for the death of his chicken?',
    a: "Probably not. Procopius wrote it down around 550, more than a century later, and he gives it as something people said. Honorius had spent two years bargaining with Alaric and refusing him, so the fall of the city can hardly have come as a surprise. What the story does show is what people thought of him by then: an emperor safe in Ravenna, fond of his birds, while the old capital starved. Whether he really had a bird called Roma, we can't know.",
    events: ['alaric-sack-410ce'],
  },
  {
    q: 'Did the Goths burn Rome to the ground in 410?',
    a: "No, though that is how it is often pictured. The sack lasted three days. There was killing and plundering, and houses near the Salarian Gate burned, but the Goths were Christians and treated the basilicas of Peter and Paul as sanctuaries, and the people who sheltered in them were spared. When the Goths marched out, the city was still standing and still lived in, and the court was in Ravenna anyway. The damage that lasted was to people's minds: proof that Rome could fall at all.",
    events: ['alaric-sack-410ce'],
  },
  {
    q: "Why didn't Honorius just give Alaric what he wanted?",
    a: "Alaric wanted a Roman command, land for his people and grain, and by 409 he had cut his demands to the two provinces of Noricum on the Danube and a yearly supply of grain, Zosimus says. Ravenna still said no. The ministers had sworn on the emperor's head never to make peace with him, and behind its marshes the court could afford to be firm in a way Rome could not. So the sack marked the failure of Alaric's bargaining. Eight years later the Goths got their land in Gaul anyway.",
    events: ['alaric-sack-410ce', 'visigoth-settlement-418ce'],
  },
  {
    q: 'Was Stilicho a traitor?',
    a: "The court that killed him said so, and the Christian historian Orosius believed he was scheming to make his son emperor. Most historians now see a general trying to defend two frontiers with one army. He fought Alaric to a standstill more than once without destroying him, because he hoped to use the Goths, which looked like betrayal to his enemies. His death did far more harm than he ever did: the massacre that followed sent thousands of trained soldiers to Alaric. The pattern came back in 454, when Aetius was killed, and Rome was sacked again the next year.",
    events: ['stilicho-395ce', 'valentinian-aetius-454ce', 'vandal-sack-455ce'],
  },
  {
    q: 'Did Rome pull its legions out of Britain in 410?',
    a: "That's the usual story, but there was no evacuation. Britain's soldiers had already left piecemeal with a string of usurpers, the last of them Constantine III, who crossed to Gaul in 407. In 409, Zosimus says, the Britons threw out the remaining Roman officials and defended themselves. The famous letter of 410 in which Honorius tells the cities to see to their own defence may not even be about Britain: some scholars think it was meant for Bruttium, in southern Italy. If it was about Britain, it only accepted what had already happened.",
    events: ['britain-exit-410ce', 'rhine-crossing-406ce'],
  },
  {
    q: 'What became of Galla Placidia?',
    a: "Her Gothic husband Athaulf was murdered at Barcelona in 415, and the next year the Goths handed her back to the Romans for 600,000 measures of grain, Olympiodorus says. Honorius made her marry his general Constantius, who became co-emperor in 421 and died seven months later. After a quarrel with her brother she was sent to Constantinople in 423. When Honorius died, an army from the East put her son on the western throne in 425 as Valentinian III, aged six, and for years she governed the West for him.",
    events: ['visigoth-settlement-418ce', 'aetius-433ce'],
  },
  {
    q: 'What did Augustine argue in the City of God?',
    a: "That no city built by men is God's, Rome included. Pagans said the sack had come because Rome had abandoned the gods who made it great. Augustine answered in twenty-two books, written between about 413 and 426, that Rome had suffered disasters long before Christ and that its glory had always been an earthly city's. Christians belonged to another city, the city of God, which no Goth could take. It was the first full Christian philosophy of history, and it separated the fate of the faith from the fate of the empire.",
    events: ['alaric-sack-410ce'],
  },
];
