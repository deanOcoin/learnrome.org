// addresses the site has served that are no longer events of their own. each was a dated
// outcome split out of a longer entry (Trajan's furthest line in 116, Carthage falling in 439)
// and is told inside that entry here. ids are permanent, so the old address opens the entry
// that tells it: `?e=` in the app and /events/<id>/ on the reading pages both read this.

export const MOVED: Record<string, string> = {
  'samnite-wars-343bce-checkpoint-290bce': 'samnite-wars-343bce',
  'barcid-ebro-226bce': 'barcid-spain-237bce',
  'pydna-168bce-checkpoint-168bce': 'pydna-168bce',
  'viriathus-147bce-checkpoint-139bce': 'viriathus-147bce',
  'numantia-143bce-checkpoint-133bce': 'numantia-143bce',
  'pompey-east-66bce-checkpoint-63bce': 'pompey-east-66bce',
  'cyprus-annexed-58bce': 'pompey-east-66bce',
  'danube-frontier-16bce-checkpoint-6ce': 'danube-frontier-16bce',
  'tiberius-14ce-checkpoint-17ce': 'tiberius-14ce',
  'dacian-wars-101ce-checkpoint-106ce': 'dacian-wars-101ce',
  'trajan-mesopotamia-115ce': 'trajan-parthia-114ce',
  'trajan-maximum-116ce': 'trajan-parthia-114ce',
  'severus-193ce-checkpoint-198ce': 'severus-193ce',
  'palmyrene-expansion-270ce': 'palmyra-267ce',
  'dacia-withdrawal-271ce': 'aurelian-270ce',
  'aurelian-palmyra-272ce': 'aurelian-270ce',
  'aurelian-west-274ce': 'aurelian-270ce',
  'carthage-vandals-439ce': 'vandals-africa-429ce',
  'dalmatia-odoacer-481ce': 'nepos-480ce',
  'africa-reconquest-534ce': 'justinian-527ce',
  'sicily-reconquest-535ce': 'justinian-527ce',
  'rome-reconquest-536ce': 'justinian-527ce',
  'ravenna-captured-540ce': 'justinian-527ce',
  'spain-bridgehead-552ce': 'justinian-527ce',
  'italy-settlement-554ce': 'justinian-527ce',
};
