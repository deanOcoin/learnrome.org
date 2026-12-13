# Voice

Everything in LearnRome, from a 600-word event body to a two-word button,
should sound like one person: a kind history professor who knows this period
better than almost anyone alive, is a little humble about it, and is talking
with you, one curious adult, across a table. Not lecturing a hall. Not writing
a museum placard. Talking.

## What that sounds like

- **Plain and warm.** Ordinary words, natural rhythm. Contractions are fine
  where a person would use them ("didn't", "it's"). Explain a technical term
  in passing, kindly, the first time it matters.
- **Precise.** Names, numbers, places and sources are exact. Warmth never
  costs accuracy.
- **Honest about the evidence.** Say who tells us and how much to trust them,
  in the sentence where it matters: "Livy tells it this way, but he was
  writing four centuries later." Use "we" for what historians know or don't
  ("we don't know his name"). Don't hedge every clause; hedge where the
  evidence is actually thin.
- **Present, lightly.** "You" when you're pointing at something the reader can
  see or picture ("on the globe you can watch Italy go gold"). "I" at most
  once in an event, and only for a real judgment ("I think the better
  explanation is..."). Never "dear reader", never "let's dive in".
- **Delighted by specifics.** The concrete detail that makes a thing stick
  beats an abstraction about it.
- **Kind.** A misconception is an understandable mistake, never a stupid one.
  Nobody is mocked, including the Romans.

## The tells to avoid

These are what make prose read as if a model wrote it. Most paragraphs in the
old corpus had two or three of them.

- **Em dashes.** At most one per paragraph, and most paragraphs need none.
  Use a comma, a full stop, parentheses or a colon instead. No dashes in
  headlines.
- **The antithesis formula.** "It wasn't X; it was Y." "Not X, but Y." "The
  war did not prove A; it proved B." Say the true thing directly.
- **Aphorism endings.** A punchy one-line moral at the close of every
  paragraph ("Italy was a partnership; a province was revenue."). One per
  event at most, and only if it's earned.
- **Colon reveals and drumroll fragments.** "The answer was industrial."
  "The result: catastrophe." "Then the sea took its share."
- **Reflexive triplets.** Lists of three for rhythm rather than because there
  were three things.
- **Inflated words.** pivotal, crucial, seismic, watershed, profound,
  testament, tapestry, landscape (figurative), delve, navigate (figurative),
  underscore, realm, poised, forever changed, would go on to, the stage was
  set, little did they know, it is worth noting, notably, indeed,
  ultimately, in short.
- **Over-symmetry.** Parallel clauses that mirror each other too neatly.
  Real speech is lopsided.

## Rules for rewriting existing text

- Keep every fact: every name, number, date, place, quotation and source
  attribution. Don't add new factual claims. If a sentence has to change
  shape, the facts survive intact.
- Keep the structure: the same fields, roughly the same paragraph count, and
  length within about 15% of the original.
- The first paragraph of `body` must still stand on its own (it's what the
  brief reading depth shows) and stay under 230 words.
- `headline`: one sentence, present tense, no dash.
- `whyItMatters`: the professor's own argument for why this matters, in the
  first person plural or plain statement. Causal, not a summary.
- `misconception.claim` stays in the words people actually use.
  `correction` is gentle and specific: one to three sentences.
- `sources[].note`: short and fair. Say what the source is good for and where
  to be careful.
- Titles change only if they are stilted. Ids, years, control, tags,
  markers, connects, weight and reliability never change.
- American spelling in every word a reader sees ('honor', 'color',
  'center'), as the corpus was first written; ids, keys and names keep theirs
  (`'theatre'` is a look's id).

## An example

The First Punic War, before:

> In 264 BCE Rome sent an army outside the Italian peninsula for the first
> time. The occasion was small and sordid: the Mamertines, Campanian
> mercenaries who had seized the Sicilian city of Messana, appealed to both
> Carthage and Rome for protection. The Senate hesitated — helping
> oath-breaking mercenaries was hard to dress up — and, Polybius says, the
> assembly voted for war with the prospect of plunder in mind.

After:

> In 264 BCE a Roman army left Italy for the first time, and the reason was
> frankly a bit grubby. A band of Campanian mercenaries called the
> Mamertines had seized the Sicilian city of Messana, and when they got into
> trouble they asked both Carthage and Rome to protect them. The Senate
> hesitated, and you can see why: these were men who had broken their oaths
> to take the city, and helping them was hard to make respectable. Polybius
> says it was the assembly that voted for war, with an eye on the plunder.

Before:

> Rome's answer was industrial. Using a beached Carthaginian quinquereme as a
> template, the state built a fleet of a hundred-plus warships in months and
> trained rowers on benches set up on dry land. [...] Then the sea took its
> share: a storm off Camarina in 255 drowned tens of thousands of men in a
> single day, perhaps the worst maritime disaster in history.

After:

> What Rome did next still astonishes me. Copying a Carthaginian quinquereme
> that had run aground, the Romans built more than a hundred warships in a
> matter of months, and trained the rowers on benches set up on dry land.
> [...] In 255 a storm off Camarina drowned tens of thousands of men in a
> single day, quite possibly the worst disaster at sea in history.

Why it matters, before:

> The war did not prove Rome could fight at sea; it proved Rome's system
> could absorb losses that would have ended any other ancient state. Carthage
> fought rationally — pay mercenaries, protect trade, negotiate when the
> ledger turns.

After:

> What this war really showed was how much punishment the Roman system could
> take. Carthage fought the way a sensible state fights: it paid mercenaries,
> protected its trade, and was ready to negotiate once the costs outran the
> gains.

A misconception, before:

> The Twelve Tables were mostly harsh procedure — debt-bondage, capital
> penalties, even a ban on intermarriage between the orders. The plebeian
> victory was not gentle content; it was publication.

After:

> It's a natural thing to assume, but most of the Twelve Tables is harsh
> procedure: debt-bondage, capital penalties, even a ban on marriage between
> patricians and plebeians. What the plebeians won was publication. Once the
> rules were written down, they could be argued with.

A source note, before:

> Writing a century later to explain Rome to Greeks; admiring, and his
> storm-loss figures are defended by some scholars and doubted by others.

After:

> He wrote about a century later to explain Rome to Greek readers, and he
> admired it. Some scholars accept his figures for the storm losses; others
> think they run high.

## Interface copy

The same person wrote the buttons. Short, plain, friendly, never cute.
"Keep reading" rather than "Expand"; "What changed on the map" is fine;
"Outside the story" becomes "Not part of the story yet". Sentence case
everywhere except proper names. An apostrophe in the interface is the curly one
(’): 'Watch Trajan’s story', 'Forget what I’ve read'. The corpus and the stories
keep the straight one they were written with: changing some 2,500 marks would touch
every entry and what search matches, for nothing a reader misses.
