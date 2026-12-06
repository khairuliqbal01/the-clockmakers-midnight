// The Clockmaker's Midnight — shared constants: the logical screen, the
// layout bands the renderer paints into, the verb set, the inventory items
// and the palette. Everything is drawn on one 1280x800 canvas; the renderer
// scales that logical picture to the window, so no rule depends on pixels.

export const VIEW = { width: 1280, height: 800 };

/** Layout bands, top to bottom: the painted scene, the dialogue strip,
 *  the verb bar and the inventory strip. */
export const LAYOUT = {
  scene: { x: 0, y: 0, width: 1280, height: 604 },
  dialogue: { x: 0, y: 604, width: 1280, height: 68 },
  verbs: { x: 0, y: 672, width: 1280, height: 44 },
  inventory: { x: 0, y: 716, width: 1280, height: 84 },
};

/** The four verbs. Ids are stable; labels are what the player reads. */
export const VERBS = [
  { id: 'examine', label: 'Examine', key: '1', glyph: 'eye' },
  { id: 'take', label: 'Take', key: '2', glyph: 'hand' },
  { id: 'use', label: 'Use', key: '3', glyph: 'gear' },
  { id: 'talk', label: 'Talk', key: '4', glyph: 'bubble' },
];

/** Inventory items: id, display label and the little icon the strip draws. */
export const ITEMS = {
  brassKey: { label: 'Brass Key', icon: 'key' },
  spareGear: { label: 'Spare Gear', icon: 'gear' },
  oilBottle: { label: 'Oil Bottle', icon: 'bottle' },
  starChart: { label: 'Star Chart', icon: 'chart' },
  moonpetal: { label: 'Moonpetal', icon: 'flower' },
};

/** The hour the Clock constellation points to: the tower dial's answer. */
export const STAR_HOUR = 4;

export const PALETTE = {
  nightDeep: '#141a2e',
  nightMid: '#232c47',
  nightSoft: '#33406b',
  dawnSky: '#f2b879',
  dawnGlow: '#ffd9a0',
  wallShop: '#3a2c22',
  wallShopLight: '#57402c',
  woodDark: '#2b1d12',
  woodMid: '#5a3d22',
  woodLight: '#8a5f34',
  brass: '#d9a441',
  brassBright: '#f4cd6b',
  brassDark: '#9a6f24',
  candle: '#ffb85c',
  candleGlow: '#ffd9a0',
  teal: '#1f7a72',
  tealDark: '#14554f',
  apron: '#7a5230',
  skin: '#f2c49b',
  hair: '#4a2c17',
  anselCoat: '#4b3a5e',
  anselBeard: '#cfd3da',
  parchment: '#e8d5a8',
  ink: '#241a10',
  panel: '#1c1626',
  panelEdge: '#6b5233',
  text: '#f5ecd7',
  textMuted: '#c9b995',
  hotspotGlow: '#ffd76b',
  moonlight: '#bcd6ff',
  petal: '#d9c8ff',
  petalHeart: '#ffe9a8',
  leaf: '#3f7a4a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = '"Segoe UI", system-ui, -apple-system, sans-serif';

/** Mira's walk speed in logical pixels per second: brisk, never waiting. */
export const WALK_SPEED = 460;

/** Fixed simulation step: 60 updates a second whatever the display does. */
export const STEP = 1 / 60;
