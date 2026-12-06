import type { KitArt } from './types';

/**
 * two plain drawings the engine can stand up before the real kit is drawn, and that its tests
 * use: a figure-sized post and a block. not for stories.
 */
export const BASIC: readonly KitArt[] = [
  {
    id: 'test-post',
    kind: 'prop',
    h: 1.8,
    aspect: 0.4,
    anchor: [0.5, 1],
    poses: { still: 1, sway: 4 },
    about: 'a test post as tall as a person; the engine and its tests use it',
    draw(pen, o) {
      const lean = o.pose === 'sway' ? Math.sin((o.frame / o.frames) * Math.PI * 2) * 4 : 0;
      const body = new Path2D();
      body.moveTo(14, 100);
      body.lineTo(26, 100);
      body.lineTo(24 + lean, 22);
      body.lineTo(16 + lean, 22);
      body.closePath();
      pen.part(body, 'wood');
      const head = new Path2D();
      head.arc(20 + lean, 14, 9, 0, Math.PI * 2);
      pen.part(head, 'metal');
      const seam = new Path2D();
      seam.moveTo(20, 96);
      seam.lineTo(20 + lean, 26);
      pen.line(seam);
    },
  },
  {
    id: 'test-block',
    kind: 'building',
    h: 6,
    aspect: 1.5,
    anchor: [0.5, 1],
    poses: { still: 1 },
    about: 'a test block, a small building; the engine and its tests use it',
    draw(pen) {
      const wall = new Path2D();
      wall.rect(10, 35, 130, 65);
      pen.part(wall, 'stone');
      const roof = new Path2D();
      roof.moveTo(4, 36);
      roof.lineTo(75, 6);
      roof.lineTo(146, 36);
      roof.closePath();
      pen.part(roof, 'earth');
      const door = new Path2D();
      door.rect(64, 66, 22, 34);
      pen.part(door, 'dark');
      const course = new Path2D();
      for (let y = 48; y < 100; y += 13) {
        course.moveTo(10, y);
        course.lineTo(140, y);
      }
      pen.line(course, { alpha: 0.6 });
    },
  },
];
