
export interface GridPosition {
  label: string;
  shortName: string;
  row: number;
  col: number;
  originalIndex: number;
}

/**
 * Grid layout (row, col):
 * (0,0) index 0 TL | (0,1) index 1 T | (0,2) index 2 TR
 * (1,0) index 3 L  | (1,1) index 4 M | (1,2) index 5 R
 * (2,0) index 6 BL | (2,1) index 7 B | (2,2) index 8 BR
 * 
 * Desired Output Order: L, R, T, B, TL, TR, BL, BR
 */
export const TARGET_ORDER: GridPosition[] = [
  { label: 'Left', shortName: 'L', row: 1, col: 0, originalIndex: 3 },
  { label: 'Right', shortName: 'R', row: 1, col: 2, originalIndex: 5 },
  { label: 'Top', shortName: 'T', row: 0, col: 1, originalIndex: 1 },
  { label: 'Bottom', shortName: 'B', row: 2, col: 1, originalIndex: 7 },
  { label: 'Top-Left', shortName: 'TL', row: 0, col: 0, originalIndex: 0 },
  { label: 'Top-Right', shortName: 'TR', row: 0, col: 2, originalIndex: 2 },
  { label: 'Bottom-Left', shortName: 'BL', row: 2, col: 0, originalIndex: 6 },
  { label: 'Bottom-Right', shortName: 'BR', row: 2, col: 2, originalIndex: 8 },
];
