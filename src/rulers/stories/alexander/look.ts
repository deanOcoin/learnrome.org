import type { ArtRef, CastSpec, Key, SetSpec, Track, Vec2, Vec3 } from '../../../stage/script';

/**
 * what both writers of Alexander's story share: the cast as the kit draws them
 * (src/stage/kit/extra/alexander.ts), what is held in first person and the shadow you cast there,
 * the red-figure set and the two first-person sets both acts use, and the places of the march. he
 * is the same man in every scene only if every scene takes him from here. the plan is
 * .claude/handoff/rulers/batch2/alexander/PLAN.md
 */

/* ------------------------------------------------------------------ the cast */

// one seed for him everywhere, so his face and build never change between scenes
const SEED = 3;

export const ALEXANDER_BOY: ArtRef = { kit: 'alexander', v: { age: 'boy' }, seed: SEED };
export const ALEXANDER_YOUTH: ArtRef = { kit: 'alexander', v: { age: 'youth' }, seed: SEED };
/** the king out of armour: tunic and red cloak */
export const ALEXANDER_CHLAMYS: ArtRef = { kit: 'alexander', seed: SEED };
/** the king at war: the linen cuirass, red cloak, greaves */
export const ALEXANDER: ArtRef = { kit: 'alexander', v: { dress: 'armour' }, seed: SEED };
/** in armour with the helmet and its two white plumes */
export const ALEXANDER_HELMET: ArtRef = { kit: 'alexander', v: { dress: 'armour', helmet: true }, seed: SEED };
/** after 330: the diadem and the white tunic of the Persian kings */
export const ALEXANDER_PERSIAN: ArtRef = { kit: 'alexander', v: { dress: 'persian' }, seed: SEED };

/** Alexander with something in his hand: alexanderWith(ALEXANDER, 'spear') */
export function alexanderWith(a: ArtRef, carry: 'sword' | 'spear' | 'scroll'): ArtRef {
  return { ...a, v: { ...a.v, carry } };
}

/**
 * Alexander on Bucephalas. coat 'vase' (the default) for vase-red, where a black horse would vanish
 * into the glaze; 'black' for the mosaic and the cinema
 */
export function riding(o: { arm?: 'lance' | 'sword' | 'reins'; helmet?: boolean; coat?: 'vase' | 'black' } = {}): ArtRef {
  return { kit: 'alexander-rider', v: { arm: o.arm ?? 'lance', helmet: o.helmet ?? true, coat: o.coat ?? 'vase' }, seed: SEED };
}

/** on Bucephalas, white plumes, the lance: the red-figure default */
export const ALEXANDER_RIDING: ArtRef = riding();
/** as the mosaic shows him at Issus: bareheaded, his hair flying, the lance driven forward, the horse black */
export const ALEXANDER_MOSAIC: ArtRef = riding({ helmet: false, coat: 'black' });

/** Bucephalas alone, in the clay with a dark wash (vase-red) */
export const BUCEPHALAS: ArtRef = { kit: 'alexander-bucephalas', v: { coat: 'vase' } };
/** Bucephalas black (mosaic, cinema) */
export const BUCEPHALAS_BLACK: ArtRef = { kit: 'alexander-bucephalas', v: { coat: 'black' } };

export const PHILIP: ArtRef = { kit: 'alexander-philip', seed: 2 };
export const PHILIP_THRONE: ArtRef = { kit: 'alexander-philip', v: { seat: 'throne' }, seed: 2 };
export const OLYMPIAS: ArtRef = { kit: 'alexander-olympias', seed: 4 };
export const ARISTOTLE: ArtRef = { kit: 'alexander-aristotle', seed: 5 };
export const HEPHAESTION: ArtRef = { kit: 'alexander-hephaestion', seed: 6 };
export const HEPHAESTION_ARMOUR: ArtRef = { kit: 'alexander-hephaestion', v: { dress: 'armour' }, seed: 6 };
export const DIOGENES: ArtRef = { kit: 'alexander-diogenes', seed: 7 };
/** Darius in his chariot, turned back toward his pursuer as the mosaic has him */
export const DARIUS: ArtRef = { kit: 'alexander-darius', seed: 8 };
/** Darius facing forward in his chariot, before he turns */
export const DARIUS_FORWARD: ArtRef = { kit: 'alexander-darius', v: { turn: false }, seed: 8 };
/** Porus on his elephant, in the clay for vase-red (coat grey for any other look) */
export const PORUS: ArtRef = { kit: 'alexander-porus', v: { coat: 'vase' }, seed: 9 };
export const PORUS_WOUNDED: ArtRef = { kit: 'alexander-porus', v: { coat: 'vase', wounded: true }, seed: 9 };
/** one of his other war elephants, its mahout alone on the neck (vase-red) */
export const WAR_ELEPHANT: ArtRef = { kit: 'alexander-porus', v: { coat: 'vase', king: false }, seed: 10 };

/** the armies, from the shared kit */
export const COMPANION: ArtRef = { kit: 'companion' };
export const PHALANX: ArtRef = { kit: 'phalangite' };
export const PERSIAN: ArtRef = { kit: 'persian' };
export const IMMORTAL: ArtRef = { kit: 'persian', v: { immortal: true } };
export const THEBAN: ArtRef = { kit: 'hoplite' };

/* ------------------------------------------------------------------ held, first person */

export const HOLD_BRIDLE_SHY: ArtRef = { kit: 'alexander-hold-bridle', pose: 'shy' };
export const HOLD_BRIDLE_CALM: ArtRef = { kit: 'alexander-hold-bridle', pose: 'calm' };
/** in the saddle on Bucephalas: the kit's reins with the horse black; the pose follows the rig */
export const HOLD_REINS: ArtRef = { kit: 'alexander-hold-reins' };
export const HOLD_SWORD: ArtRef = { kit: 'hold-sword' };
export const HOLD_SHIELD: ArtRef = { kit: 'hold-shield' };
export const HOLD_WATER: ArtRef = { kit: 'alexander-hold-water', pose: 'hold' };
export const HOLD_POUR: ArtRef = { kit: 'alexander-hold-water', pose: 'pour' };

/**
 * your own shadow in first person, and the horse's: a figure stood just behind the camera (keep it
 * 0.6 to 1 m behind the eye as the camera moves), so all that shows is the shadow the sun throws
 * ahead of it on the ground. the sun must be at your back and low (el 6 to 18) for the shadow to
 * reach far; the stage only casts shadows on natural ground (not water or a floor of none). at the
 * scene's first instant the figure stands unseen 3 m in front of the eye, so the stage draws it
 * large enough for a sharp shadow (a figure behind the camera would get a thumbnail)
 */
export function shadowOf(art: ArtRef, at: Track<Vec3>, o: { eye: Vec3; ahead?: Vec3; pose?: Track<string>; face?: 1 | -1 }): CastSpec {
  const ahead = o.ahead ?? [0, 0, -3];
  const front: Vec3 = [o.eye[0] + ahead[0], 0, o.eye[2] + ahead[2]];
  const ks: readonly Key<Vec3>[] = Array.isArray(at) && typeof (at as readonly unknown[])[0] === 'object' && !Array.isArray((at as readonly unknown[])[0])
    ? (at as readonly Key<Vec3>[])
    : [{ t: 0, v: at as Vec3 }];
  const moved = ks.map((k, i) => (i === 0 && k.t < 0.02 ? { ...k, t: 0.02 } : k));
  return {
    art,
    at: [{ t: 0, v: front }, { t: 0.01, v: moved[0].v, ease: 'hold' }, ...moved],
    show: [{ t: 0, v: 0 }, { t: 0.015, v: 0, ease: 'hold' }, { t: 0.02, v: 1, ease: 'hold' }],
    ...(o.pose !== undefined ? { pose: o.pose } : {}),
    face: o.face ?? -1,
  };
}

/* ------------------------------------------------------------------ the sets */

/**
 * red-figure: the style draws no sky (the glaze) and the ground as the painter's line, so the set
 * only says where the light comes from and what the weather does. keep the players on one plane
 * near the look point; what stands far back is washed thin
 */
export function vase(more: Omit<Partial<SetSpec>, 'sky'> & { sky?: Partial<SetSpec['sky']> } = {}): SetSpec {
  return {
    ground: { kind: 'dry' },
    fog: { density: 0 },
    light: { from: 'left' },
    ...more,
    sky: { preset: 'afternoon', ...more.sky },
  };
}

/**
 * first person on the plain below Pella, late in the day: the sun low at the boy's back as he faces
 * the horse's shadow, then ahead of him once he has turned him round. one set for both scenes, so
 * the turn is one movement. afternoon rather than dusk: a dusk ground is too dark for the shadows
 * (shadowOf) to show on it
 */
export const PELLA_PLAIN: SetSpec = {
  sky: { preset: 'afternoon', sun: { az: 176, el: 8 }, clouds: 0.3, tint: 'saffron' },
  ground: { kind: 'dry', tint: 'dry-grass' },
  fog: { density: 0.3 },
  weather: { kind: 'dust', amount: 0.15 },
  far: [
    { kind: 'hills', z: -700, h: 90, seed: 3 },
    { kind: 'mountains', z: -3000, h: 800, seed: 5 },
  ],
  light: { from: 'right' },
};

/** first person in the Gedrosian desert at midday: white sky, the dunes, the army wilting round you */
export const GEDROSIA_NOON: SetSpec = {
  sky: { preset: 'noon', sun: { az: 15, el: 58 }, clouds: 0 },
  ground: { kind: 'sand' },
  fog: { density: 0.35 },
  weather: { kind: 'dust', amount: 0.25 },
  far: [
    { kind: 'dunes', z: -400, h: 30, seed: 2 },
    { kind: 'dunes', z: -1400, h: 70, seed: 5 },
  ],
  light: { from: 'right', strength: 1.2 },
};

/* ------------------------------------------------------------------ the places, lon and lat */

export const PELLA: Vec2 = [22.52, 40.76];
/** Aigai (Vergina), the old royal seat, as the app's events spell it */
export const AIGAI: Vec2 = [22.32, 40.48];
export const MIEZA: Vec2 = [22.12, 40.64];
export const CHAERONEA: Vec2 = [22.85, 38.5];
export const THEBES: Vec2 = [23.32, 38.32];
export const CORINTH: Vec2 = [22.88, 37.91];
export const AMPHIPOLIS: Vec2 = [23.85, 40.82];
export const SESTOS: Vec2 = [26.4, 40.23];
export const ELAEUS: Vec2 = [26.22, 40.08];
export const TROY: Vec2 = [26.24, 39.96];
export const GRANICUS: Vec2 = [27.25, 40.23];
export const SARDIS: Vec2 = [28.04, 38.49];
export const MILETUS: Vec2 = [27.28, 37.53];
export const HALICARNASSUS: Vec2 = [27.42, 37.04];
/** Gordion, as the app's events and world layer spell it */
export const GORDION: Vec2 = [31.98, 39.65];
export const ANCYRA: Vec2 = [32.86, 39.93];
export const PHASELIS: Vec2 = [30.55, 36.52];
export const PERGE: Vec2 = [30.85, 36.96];
/** Celaenae, by Dinar, where he took the road north to Gordion */
export const CELAENAE: Vec2 = [30.17, 38.08];
export const CILICIAN_GATES: Vec2 = [34.8, 37.3];
export const TARSUS: Vec2 = [34.9, 36.92];
export const ISSUS: Vec2 = [36.21, 36.83];
export const MARATHUS: Vec2 = [35.88, 34.9];
export const SIDON: Vec2 = [35.37, 33.56];
export const TYRE: Vec2 = [35.2, 33.27];
export const GAZA: Vec2 = [34.46, 31.5];
export const PELUSIUM: Vec2 = [32.57, 31.04];
export const MEMPHIS: Vec2 = [31.25, 29.85];
export const ALEXANDRIA: Vec2 = [29.92, 31.2];
export const PARAETONIUM: Vec2 = [27.25, 31.35];
export const SIWA: Vec2 = [25.52, 29.2];
/** where he crossed the Euphrates; the site is not certain */
export const THAPSACUS: Vec2 = [38.6, 35.95];
/** where he crossed the Tigris, above Mosul, approximately */
export const TIGRIS: Vec2 = [42.7, 36.9];
export const GAUGAMELA: Vec2 = [43.43, 36.55];
export const ARBELA: Vec2 = [44.01, 36.19];
export const BABYLON: Vec2 = [44.42, 32.54];
export const SUSA: Vec2 = [48.26, 32.19];
export const PERSIAN_GATES: Vec2 = [51.68, 30.66];
export const PERSEPOLIS: Vec2 = [52.89, 29.94];
export const PASARGADAE: Vec2 = [53.17, 30.2];
export const ECBATANA: Vec2 = [48.51, 34.8];
export const RHAGAE: Vec2 = [51.4, 35.6];
export const HECATOMPYLOS: Vec2 = [54.1, 36.0];
/** where Darius was found dead by the road, near Hecatompylos, approximately */
export const DARIUS_DEATH: Vec2 = [54.6, 36.3];
/** Alexandria in Aria, probably Herat */
export const HERAT: Vec2 = [62.2, 34.35];
/** Phrada in Drangiana, probably Farah */
export const FARAH: Vec2 = [62.1, 32.37];
/** Alexandria in Arachosia, probably Kandahar */
export const KANDAHAR: Vec2 = [65.71, 31.61];
/** Alexandria in the Caucasus, at Bagram */
export const BAGRAM: Vec2 = [69.27, 35.0];
/** the Khawak pass over the Hindu Kush */
export const KHAWAK: Vec2 = [69.7, 35.66];
export const BACTRA: Vec2 = [66.9, 36.76];
/** the Oxus crossing, by Termez */
export const TERMEZ: Vec2 = [67.3, 37.2];
export const MARACANDA: Vec2 = [66.98, 39.65];
/** Alexandria the Farthest, on the Jaxartes, at Khujand */
export const ESCHATE: Vec2 = [69.62, 40.28];
export const TAXILA: Vec2 = [72.83, 33.75];
export const HYDASPES: Vec2 = [73.73, 32.93];
export const HYPHASIS: Vec2 = [75.1, 31.4];
/** the Malli town, traditionally Multan; not certain */
export const MALLI: Vec2 = [71.47, 30.2];
/** Patala, at the head of the Indus delta, approximately */
export const PATALA: Vec2 = [68.37, 25.4];
export const INDUS_MOUTH: Vec2 = [67.4, 24.3];
/** the river Arabis (the Hab), where the desert march began */
export const ARABIS: Vec2 = [66.7, 25.3];
/** Pura in Gedrosia, probably Bampur */
export const PURA: Vec2 = [60.47, 27.19];
/** Salmous in Carmania, where army and fleet met, approximately */
export const SALMOUS: Vec2 = [57.6, 27.6];
/** Harmozeia, on the strait of Hormuz, where Nearchus's fleet came ashore */
export const HARMOZEIA: Vec2 = [57.08, 27.1];
export const OPIS: Vec2 = [44.35, 33.85];
export const IPSUS: Vec2 = [30.53, 38.85];
/** Seleucia on the Tigris, the Seleucids' first capital */
export const SELEUCIA: Vec2 = [44.52, 33.1];
/** Lysimachia, on the neck of the Thracian Chersonese, Lysimachus's capital */
export const LYSIMACHIA: Vec2 = [26.75, 40.55];
export const GADES: Vec2 = [-6.29, 36.53];
export const ROME: Vec2 = [12.48, 41.9];
