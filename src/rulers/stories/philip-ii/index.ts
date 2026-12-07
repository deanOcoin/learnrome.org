import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { ARMY } from './army';
import { END } from './end';
import { EYE } from './eye';
import { GOLD } from './gold';
import { GREECE } from './greece';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';

/**
 * Philip II, struck in gold. every scene is the field of a coin, as his staters carried his name
 * across the Greek world and beyond it; scenes arrive with the flash and jolt of a die striking.
 * the other device is his eye: at Methone and again in the theatre at Aigai the story sees as he
 * did, in first person through one eye, the right side dark.
 */
// named too: the stage lab (?dev=stage&story=philip-ii) reads `story` before the default
export const story: Story = {
  id: 'philip-ii',
  style: 'coin',
  scenes: [...OPENING, ...ARMY, ...GOLD, ...EYE, ...GREECE, ...END],
  sources: [
    'Diodorus Siculus, Library of History 16',
    'Justin, Epitome of Pompeius Trogus 7-9',
    'Plutarch, Lives of Pelopidas, Demosthenes and Alexander; Sayings of Kings and Commanders; Consolation to Apollonius',
    'Demosthenes, Philippics and On the Crown',
    'Didymus, On Demosthenes',
    'Cicero, Letters to Atticus 1.16',
    'Polyaenus, Stratagems 4.2',
    'Aristotle, Politics 5.1311b',
    'Pausanias, Description of Greece 9.40',
    'N. G. L. Hammond and G. T. Griffith, A History of Macedonia, vol. II (1979)',
    'G. Le Rider, Le monnayage d’argent et d’or de Philippe II (1977)',
    'M. Andronikos, Vergina: The Royal Tombs (1984)',
  ],
};

const philip: RulerStory = { story, qa: QUESTIONS };

export default philip;
