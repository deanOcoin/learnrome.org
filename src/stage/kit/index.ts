import { BASIC } from './basic';
import { FIGURES } from './figures';
import type { KitArt } from './types';
import { WORLD } from './world';

// a drawing made for one story lives in kit/extra/<story>.ts (or <story>-<n>.ts), exporting ARTS;
// found by vite's glob, so a story's writer adds drawings without touching the shared kit. each
// file is a chunk of its own, fetched with its story: all of them together are bigger than the
// shared kit, and a story uses its own and little else
const FILES = import.meta.glob<{ ARTS: readonly KitArt[] }>('./extra/*.ts');

/**
 * a file of drawings another story uses too, and the stories that borrow from it: they fetch the
 * whole file with their own. the stories' test (src/rulers/stories/stories.test.ts) fails for a
 * story that draws from a file it neither owns nor is named under here, and for a name here that
 * draws nothing from the file. a drawing most stories want (caligula's lampstand, trajan's
 * gallery-column) would sit better in the shared kit
 */
export const LENT: Readonly<Record<string, readonly string[]>> = {
  // the lampstand
  caligula: [
    'alexander',
    'augustus',
    'aurelian',
    'caracalla',
    'claudius',
    'cleopatra',
    'commodus',
    'constantine-i',
    'domitian',
    'elagabalus',
    'honorius',
    'julian',
    'justinian-i',
    'marcus-aurelius',
    'nero',
    'pyrrhus',
    'romulus-augustulus',
    'septimius-severus',
    'sulla',
    'tarquin-the-proud',
    'theodosius-i',
    'tiberius',
    'titus',
    'vespasian',
  ],
  // the gallery-column; elagabalus the victory too, julian the trophy
  trajan: ['caracalla', 'claudius', 'domitian', 'elagabalus', 'honorius', 'julian', 'justinian-i', 'marcus-aurelius', 'nero', 'titus'],
  // the heroic statue (alexander, domitian, pyrrhus), the oppidum (claudius), the siege line (titus)
  'julius-caesar': ['alexander', 'claudius', 'domitian', 'pyrrhus', 'titus'],
  // the rider on Bucephalas
  alexander: ['philip-ii'],
  // the Capitoline temple
  'tarquin-the-proud': ['augustus'],
  // the litter
  claudius: ['pyrrhus'],
  // the bier
  numa: ['pyrrhus'],
  // the last emperor's story looks back at the first king's hill, hut and plough
  romulus: ['romulus-augustulus'],
  // the column
  tiberius: ['romulus-augustulus'],
};

const nameOf = (path: string) => path.slice('./extra/'.length, -'.ts'.length);

/** every file of story drawings, by name: 'trajan', 'alexander-1' */
export function artFiles(): string[] {
  return Object.keys(FILES).map(nameOf).sort();
}

/** the story a file of drawings was made for: 'alexander-1' is alexander's */
export function storyOfFile(file: string): string {
  return file.replace(/-\d+$/, '');
}

/** the files a story draws from: its own, then the ones it borrows from */
export function filesFor(story: string): string[] {
  const all = artFiles();
  return [...all.filter((f) => storyOfFile(f) === story), ...all.filter((f) => LENT[f]?.includes(story))];
}

/** the drawings in these files, fetched and not registered */
export async function artsIn(files: readonly string[]): Promise<readonly KitArt[]> {
  const mods = await Promise.all(files.map((f) => FILES[`./extra/${f}.ts`]()));
  return mods.flatMap((m) => m.ARTS ?? []);
}

/** the drawings every story can use at once: they come with the stage */
export const SHARED: readonly KitArt[] = [...BASIC, ...FIGURES, ...WORLD];

const all = new Map<string, KitArt>();

function register(arts: readonly KitArt[]): void {
  for (const art of arts) {
    const had = all.get(art.id);
    if (had === art) continue;
    // a second drawing under one id would silently replace the first in every story
    if (had) throw new Error(`kit: two drawings called ${art.id}`);
    all.set(art.id, art);
  }
}
register(SHARED);

/**
 * every drawing the stage can draw now, by id: the shared kit, and each story's own once that story
 * has been loaded (loadArts). a story is fetched together with its drawings (loadStory in
 * src/rulers/stories), so the stage never builds a scene before they are here
 */
export const KIT: ReadonlyMap<string, KitArt> = all;

/** a story's own drawings and the ones it borrows, fetched and not registered */
export function artsFor(story: string): Promise<readonly KitArt[]> {
  return artsIn(filesFor(story));
}

/** a story's drawings fetched and put in the kit; a story with none of its own costs nothing */
export async function loadArts(story: string): Promise<void> {
  register(await artsFor(story));
}

/** every story's drawings: the workbenches, and any test that looks at the whole kit */
export async function loadAllArts(): Promise<void> {
  register(await artsIn(artFiles()));
}

export function artOf(id: string): KitArt | undefined {
  return KIT.get(id);
}
