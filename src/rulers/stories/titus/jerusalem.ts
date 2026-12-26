import { army, fig, fx, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec2 } from '../../../stage/script';
import { GENERAL } from './look';

/**
 * 70: the march from Alexandria to Jerusalem on the globe, then the city at night from the Roman
 * lines on the Mount of Olives, across the valley from the Temple's front. the fire breaks out as
 * the caption reaches it. nothing of the killing is shown or told beyond the famine.
 */

const ALEXANDRIA: Vec2 = [29.92, 31.2];
const PELUSIUM: Vec2 = [32.55, 31.04];
const RHINOCORURA: Vec2 = [33.8, 31.13];
const GAZA: Vec2 = [34.46, 31.5];
const JOPPA: Vec2 = [34.75, 32.05];
const CAESAREA: Vec2 = [34.89, 32.5];
const GOPHNA: Vec2 = [35.21, 31.96];
const JERUSALEM: Vec2 = [35.23, 31.78];

// the fire takes hold as the second caption says so
const FIRE = 7.6;
// the Temple Mount across the Kidron valley from the Mount of Olives
const TEMPLE_Z = -300;

/** one stretch of the Roman siege wall, its towers lit, square to the view */
const works = (x: number, z: number, seed: number): CastSpec => fig({ kit: 'siege-line', seed }, [x, 0, z], { flat: true, h: 6 });

export const JERUSALEM_SCENES: readonly Scene[] = [
  globe('judaea', 11.6, {
    chapter: 'Jerusalem',
    year: 70,
    roman: keys([0, 'jewish-revolt-66ce'], [11, 'jerusalem-70ce']),
    shots: [k(0, { at: [31.4, 31.6], d: 0.42 }), k(5.2, { at: [33.9, 31.8], d: 0.27 }, 'inOut'), k(11.6, { at: [35.05, 31.9], d: 0.085 }, 'inOut')],
    routes: [
      { id: 'coast', path: [ALEXANDRIA, PELUSIUM, RHINOCORURA, GAZA, JOPPA, CAESAREA], from: 0.6, to: 5.6, ink: 'rome' },
      { id: 'inland', path: [CAESAREA, GOPHNA, JERUSALEM], from: 6, to: 8.6, ink: 'rome' },
    ],
    marks: [
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'city', from: 0.3 },
      { id: 'caesarea', at: CAESAREA, text: 'Caesarea', glyph: 'city', from: 5.2 },
      { id: 'jerusalem', at: JERUSALEM, text: 'Jerusalem', glyph: 'siege', from: 8.4 },
    ],
    lit: [{ target: { region: 'judaea' }, from: 1, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 6.6, 'In the spring of 70, with his father now emperor, Titus leads four legions toward Jerusalem.'),
      say(7.2, 4.4, 'Behind the walls the rebels are still at war with one another.'),
    ],
    sources: ['Josephus, Jewish War 4.656-663 and 5.39-70', 'Tacitus, Histories 5.1 and 5.12', 'Suetonius, Titus 5'],
  }),

  stage('temple', 20.6, {
    into: { kind: 'dip', dur: 1 },
    still: 12,
    set: {
      sky: { preset: 'night', stars: 0.45, clouds: 0.3 },
      ground: { kind: 'dry' },
      fog: { density: 0.22 },
      weather: { kind: 'embers', amount: keys<number>([0, 0], [FIRE, 0], [FIRE + 3, 0.65, 'in']) },
      far: [
        { kind: 'city', z: -1100, h: 70, v: { city: 'generic' }, seed: 4 },
        { kind: 'hills', z: -2200, h: 160, seed: 6 },
      ],
      light: { from: 'left', strength: 0.9 },
    },
    camera: { keys: [k(0, { pos: [-3, 2.4, 10], look: [0, 46, TEMPLE_Z], fov: 40 }), k(20.6, { pos: [1, 2.6, 6], look: [2, 50, TEMPLE_Z], fov: 38 }, 'inOut')], keep: [290, 150] },
    cast: [
      // the Temple on its mount across the valley, and a siege tower left against the Antonia
      fig('titus-temple', [0, 0, TEMPLE_Z], { h: 100 }),
      fig({ kit: 'siege-tower', v: { bridge: 'down' } }, [96, 0, TEMPLE_Z + 8], { h: 26 }),
      // his own wall round the city, on this side of the valley
      works(-105, -150, 3),
      works(-70, -151, 4),
      works(-35, -152, 5),
      works(0, -153, 6),
      works(35, -154, 7),
      works(70, -155, 8),
      // the legions on the slope in front, watching
      army({ kit: 'legionary', v: { era: 'empire' } }, [7, 0, -25], 26, { kind: 'stand', pose: 'stand', rows: 2, gap: [1.45, 1.7], jitter: 0.55, seed: 70, variants: [{ kit: 'legionary', v: { era: 'empire' } }, { kit: 'legionary', v: { era: 'empire', pack: true } }, { kit: 'legionary', v: { era: 'empire', carry: 'signum' } }, { kit: 'legionary', v: { era: 'empire' } }, 'centurion'] }),
      fig('eagle-standard', [-3.2, 0, -16]),
      fig('vexillum', [9.4, 0, -19], { motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      // Titus, a little apart, raising his arm when the fire takes hold
      fig(GENERAL, [-5.2, 0, -13], { pose: keys<string>([0, 'stand'], [FIRE + 1.4, 'raise']) }),
      fig('tent', [-30, 0, -54], { crowd: { n: 5, shape: 'line', gap: [9, 6], seed: 4 } }),
      fig('campfire', [-16, 0, -40], { pose: 'burn' }),
      fig('campfire', [24, 0, -46], { pose: 'burn' }),
    ],
    fx: [
      fx('glow', [-16, 0.8, -40], { size: 6, colour: 'fire', strength: 0.6, flicker: 0.4 }),
      fx('glow', [24, 0.8, -46], { size: 6, colour: 'fire', strength: 0.6, flicker: 0.4 }),
      // the sanctuary burning from its porch up, then the porticoes, the smoke and the glare on the sky
      // behind the sanctuary, so its front stands black against the flames, and in its open porch
      fx('fire', [0, 70, TEMPLE_Z - 6], { size: 58, width: 52, embers: 1, glow: 1.2 }, { from: FIRE }),
      fx('fire', [0, 56, TEMPLE_Z + 2], { size: 14, width: 6, embers: 0.6, glow: 0.8 }, { from: FIRE + 0.6 }),
      fx('fire', [-56, 40, TEMPLE_Z - 3], { size: 16, width: 40, embers: 0.6, glow: 0.8 }, { from: FIRE + 2.2 }),
      fx('fire', [52, 40, TEMPLE_Z - 3], { size: 14, width: 34, embers: 0.6, glow: 0.8 }, { from: FIRE + 3.4 }),
      fx('smoke', [0, 100, TEMPLE_Z], { size: 22, height: 420, rise: 6, wind: 3.5, amount: 0.8, colour: 'smoke' }, { from: FIRE + 0.3 }),
      fx('glow', [0, 70, TEMPLE_Z + 8], { size: 300, colour: 'ember', strength: 0.6, flicker: 0.3 }, { from: FIRE }),
      // the fire's light on the smoke in the valley behind the legions, so they stand dark against
      // it instead of as lit outlines on the dark slope
      fx('glow', [6, 0.5, -62], { size: 30, colour: 'ember', strength: 0.7, flicker: 0.25 }, { from: FIRE + 0.4 }),
    ],
    captions: [
      say(0.8, 6.4, 'Titus rings Jerusalem with a wall four and a half miles long, says Josephus. Inside, people starve.'),
      title(FIRE + 0.2, 3.4, 'Jerusalem, August 70'),
      // the title names the month, so the line doesn't
      say(FIRE, 6, 'The legions burst into the Temple courts. The Temple catches fire.'),
      say(FIRE + 6.2, 6.8, 'Did Titus try to save it? Josephus, who owed everything to the Flavians, says yes. A later writer disagrees.'),
    ],
    sources: ['Josephus, Jewish War 5.499-511 and 6.236-266', 'Sulpicius Severus, Chronicle 2.30.6-7', 'Cassius Dio 66.4-7', 'Tacitus, Histories 5.13'],
  }),
];
