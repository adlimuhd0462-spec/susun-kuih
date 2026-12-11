export type KuihType =
  | 'lapis'
  | 'karipap'
  | 'ondeh'
  | 'tart'
  | 'serimuka'
  | 'ketupat';

export type Rotation = 0 | 90 | 180 | 270;

export type CellCoord = [number, number]; // [row, col]

export interface KuihDefinition {
  type: KuihType;
  name: string;
  subtitle: string;
  baseCells: CellCoord[];
  accentColor: string;
  badgeColor: string;
}

export interface SolutionPlacement {
  pieceId: string;
  type: KuihType;
  row: number;
  col: number;
  rotation: Rotation;
}

export interface TierConfig {
  tierName: string;
  tierSubtitle: string;
  rows: number;
  cols: number;
  blockedCells: CellCoord[];
  solution: SolutionPlacement[];
  initialRotations?: Record<string, Rotation>;
}

export interface LevelConfig {
  id: number;
  orderTitle: string;
  title: string;
  subtitle: string;
  rows: number;
  cols: number;
  blockedCells: CellCoord[];
  solution: SolutionPlacement[];
  initialRotations?: Record<string, Rotation>;
  tiers?: TierConfig[]; // Optional 2-tier Tingkat puzzles (Levels 5 & 10)
}

export interface PieceState {
  id: string;
  type: KuihType;
  rotation: Rotation;
  placedAt: CellCoord | null; // top-left anchor [row, col] on the grid, or null if in tray
  justPlacedAt?: number; // timestamp for squash animation
}

export interface FlavorMatchLink {
  id: string;
  pieceAId: string;
  pieceBId: string;
  type: KuihType;
  midRow: number;
  midCol: number;
  isVerticalEdge: boolean;
}

export interface FloatingCombo {
  id: string;
  midRow: number;
  midCol: number;
  points: number;
  label: string;
}

export interface DragState {
  pieceId: string;
  type: KuihType;
  rotation: Rotation;
  origin: 'tray' | 'board';
  originalPlacedAt: CellCoord | null;
  pointerId: number;
  pointerType: string;
  clientX: number;
  clientY: number;
  liftOffsetY: number;
  hoverAnchor: CellCoord | null;
  isHoverValid: boolean;
}

export interface StarBreakdown {
  packed: boolean;
  flavorMatch: boolean;
  noHints: boolean;
}

export interface LevelProgress {
  completed: boolean;
  bestScore: number;
  matchesFound: number;
  stars: number; // 0-3
  starBreakdown?: StarBreakdown;
}
