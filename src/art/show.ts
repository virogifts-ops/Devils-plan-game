// Flat, geometric artwork in the style of the show's on-screen graphics:
// purple triangle torsos, kite-shaped faces, open hands with L/R tokens, white playing cards.
export type Shape = { tag: 'polygon' | 'circle' | 'rect' | 'path' | 'text'; attrs: Record<string, string | number>; text?: string };

const HAIR = '#0c0b0d';
export const SKIN_TONES = ['#e4bb9b', '#d4a07c', '#f0cfb2', '#c08a66'];
export const AVATAR_VARIANTS = 12;
export const SKIN_COUNT = SKIN_TONES.length;
export const CAST_NAMES = ['Aster', 'Briar', 'Cedar', 'Dahlia', 'Ember', 'Flint', 'Hollis', 'Indigo', 'Juniper', 'Kestrel'];
/** Every named character always has the same face, wherever they appear. */
export const castFor = (name: string): { variant: number; skin: number } => { const i = Math.max(0, CAST_NAMES.indexOf(name)); return { variant: i, skin: (i * 3 + 1) % SKIN_COUNT }; };
export const contestantNumber = (variant: number, skin: number): string => String(variant * SKIN_COUNT + skin + 1).padStart(3, '0');
const GLASSES_ON = [2, 8, 11];

const hair = (variant: number): Shape[] => {
  const p = (points: string): Shape => ({ tag: 'polygon', attrs: { points, fill: HAIR } });
  switch (variant % AVATAR_VARIANTS) {
    case 0: return [p('26,28 32,10 54,3 72,12 74,28 62,19 46,23 36,21')]; // short crop
    case 1: return [p('24,32 28,10 52,3 76,10 80,32 82,58 70,58 68,24 36,22 32,58 20,58')]; // long bob
    case 2: return [ // curls
      { tag: 'circle', attrs: { cx: 32, cy: 20, r: 11, fill: HAIR } }, { tag: 'circle', attrs: { cx: 44, cy: 12, r: 12, fill: HAIR } },
      { tag: 'circle', attrs: { cx: 58, cy: 12, r: 12, fill: HAIR } }, { tag: 'circle', attrs: { cx: 69, cy: 20, r: 11, fill: HAIR } },
      { tag: 'circle', attrs: { cx: 50, cy: 20, r: 12, fill: HAIR } }];
    case 3: return [p('26,28 32,10 52,3 72,10 76,28 62,19 40,19'), p('26,30 32,30 32,84 26,84'), p('68,30 74,30 74,84 68,84')]; // braids
    case 4: return [p('24,28 30,8 70,8 76,28'), p('58,22 92,22 90,30 58,30'), { tag: 'rect', attrs: { x: 82, y: 16, width: 6, height: 5, fill: '#f4f4f4' } }]; // cap
    case 5: return [p('26,28 34,13 66,13 74,28 60,20 40,20'), p('44,1 56,1 56,13 44,13')]; // top-knot
    case 6: return [p('26,30 28,12 50,3 74,10 76,30 68,20 44,17 38,30')]; // side part
    case 7: return [p('26,28 32,10 52,3 72,10 76,28 62,19 40,19'), p('70,16 86,22 92,54 82,68 78,40 70,28')]; // ponytail
    case 8: return [ // afro
      { tag: 'circle', attrs: { cx: 28, cy: 26, r: 12, fill: HAIR } }, { tag: 'circle', attrs: { cx: 34, cy: 14, r: 14, fill: HAIR } },
      { tag: 'circle', attrs: { cx: 50, cy: 8, r: 16, fill: HAIR } }, { tag: 'circle', attrs: { cx: 66, cy: 14, r: 14, fill: HAIR } },
      { tag: 'circle', attrs: { cx: 72, cy: 26, r: 12, fill: HAIR } }];
    case 9: return [p('26,28 32,10 52,3 72,10 76,28 62,19 40,19'), { tag: 'polygon', attrs: { points: '26,23 74,23 75,29 25,29', fill: '#ff4a3a' } }]; // headband
    case 10: return [p('22,30 28,10 54,2 76,12 74,28 60,19 44,22 34,36 30,84 18,82 20,42')]; // long, swept to one side
    default: return [p('32,22 40,17 60,17 68,22 62,20 38,20')]; // shaved
  }
};

const glasses: Shape[] = [
  { tag: 'rect', attrs: { x: 33, y: 31, width: 15, height: 10, rx: 2, fill: 'none', stroke: '#111', 'stroke-width': 2 } },
  { tag: 'rect', attrs: { x: 52, y: 31, width: 15, height: 10, rx: 2, fill: 'none', stroke: '#111', 'stroke-width': 2 } },
  { tag: 'rect', attrs: { x: 48, y: 34, width: 4, height: 2, fill: '#111' } }
];

export function avatarShapes(variant: number, skinIndex = variant): Shape[] {
  const skin = SKIN_TONES[Math.abs(skinIndex) % SKIN_TONES.length];
  return [
    { tag: 'polygon', attrs: { points: '6,64 94,64 50,120', fill: '#6b2fa3' } },
    { tag: 'polygon', attrs: { points: '60,64 94,64 50,120', fill: '#51257f' } },
    { tag: 'polygon', attrs: { points: '42,52 58,52 58,68 42,68', fill: skin } },
    { tag: 'polygon', attrs: { points: '37,64 63,64 50,88', fill: '#a67c1b' } },
    { tag: 'polygon', attrs: { points: '28,24 72,24 68,42 50,62 32,42', fill: skin } },
    ...hair(variant),
    ...(GLASSES_ON.includes(variant % AVATAR_VARIANTS) ? glasses : [])
  ];
}

/** Open hand with the show's token on the palm: a white disc for L, a black diamond for R. */
export function handShapes(side: 'L' | 'R'): Shape[] {
  const skin = '#e4bb9b';
  const finger = (x: number, y: number, h: number): Shape => ({ tag: 'rect', attrs: { x, y, width: 9, height: h, rx: 4.5, fill: skin } });
  const token: Shape[] = side === 'L'
    ? [{ tag: 'circle', attrs: { cx: 35, cy: 70, r: 13, fill: '#f6f6f6' } }, { tag: 'text', attrs: { x: 35, y: 76, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#101010', 'font-family': 'DM Sans, sans-serif' }, text: 'L' }]
    : [{ tag: 'polygon', attrs: { points: '35,55 50,70 35,85 20,70', fill: '#101010', stroke: '#f6f6f6', 'stroke-width': 1.5 } }, { tag: 'text', attrs: { x: 35, y: 76, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#f6f6f6', 'font-family': 'DM Sans, sans-serif' }, text: 'R' }];
  return [
    finger(13, 22, 42), finger(24, 10, 52), finger(35, 14, 48), finger(46, 26, 36),
    { tag: 'rect', attrs: { x: 1, y: 56, width: 9, height: 32, rx: 4.5, fill: skin, transform: 'rotate(-38 6 70)' } },
    { tag: 'path', attrs: { d: 'M14 100 L10 66 Q9 54 20 54 L52 54 Q62 56 59 68 L54 100 Z', fill: skin } },
    ...token
  ];
}

export const shapeToSvg = (s: Shape): string => {
  const attrs = Object.entries(s.attrs).map(([k, v]) => `${k}="${v}"`).join(' ');
  return s.text !== undefined ? `<${s.tag} ${attrs}>${s.text}</${s.tag}>` : `<${s.tag} ${attrs}/>`;
};
