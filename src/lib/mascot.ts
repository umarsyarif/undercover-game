export const MASCOT_SHAPES = ['circle', 'square', 'triangle', 'flower'] as const;
export const MASCOT_COLORS = ['mint', 'lavender', 'peach', 'rose', 'sky', 'butter'] as const;

export type MascotShape = (typeof MASCOT_SHAPES)[number];
export type MascotColor = (typeof MASCOT_COLORS)[number];

/**
 * A player's mascot depends only on their number, never on their role.
 *
 * Shapes repeat every 4 and colours every 6, so the pairs repeat after 12.
 * Shifting the colour by one for the second dozen makes all 24 unique, which
 * covers the 20-player maximum.
 */
export const mascotFor = (playerId: number): { shape: MascotShape; color: MascotColor } => {
  const i = playerId - 1;
  return {
    shape: MASCOT_SHAPES[i % 4],
    color: MASCOT_COLORS[(i + Math.floor(i / 12)) % 6],
  };
};
