import {
  CellCoord,
  KuihDefinition,
  KuihType,
  LevelConfig,
  Rotation,
  TierConfig,
} from '../types/game';

export const KUIH_CATALOG: Record<KuihType, KuihDefinition> = {
  lapis: {
    type: 'lapis',
    name: 'Kuih Lapis',
    subtitle: '9-layer rose & coconut steam cake',
    baseCells: [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
    accentColor: '#e11d74',
    badgeColor: '#fce7f3',
  },
  karipap: {
    type: 'karipap',
    name: 'Karipap Pusing',
    subtitle: 'Flaky spiral curry puffs',
    baseCells: [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    accentColor: '#d97706',
    badgeColor: '#fef3c7',
  },
  ondeh: {
    type: 'ondeh',
    name: 'Ondeh-Ondeh',
    subtitle: 'Pandan pearls in coconut shreds',
    baseCells: [
      [0, 0],
      [0, 1],
    ],
    accentColor: '#16a34a',
    badgeColor: '#dcfce7',
  },
  tart: {
    type: 'tart',
    name: 'Tart Nanas',
    subtitle: 'Buttery pineapple jam rolls',
    baseCells: [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    accentColor: '#ca8a04',
    badgeColor: '#fef9c3',
  },
  serimuka: {
    type: 'serimuka',
    name: 'Kuih Seri Muka',
    subtitle: 'Pandan custard over glutinous rice',
    baseCells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 1],
    ],
    accentColor: '#059669',
    badgeColor: '#d1fae5',
  },
  ketupat: {
    type: 'ketupat',
    name: 'Ketupat Palas',
    subtitle: 'Woven palm-leaf diamond',
    baseCells: [[0, 0]],
    accentColor: '#4d7c0f',
    badgeColor: '#ecfccb',
  },
};

export function rotateCells(cells: CellCoord[], rotation: Rotation): CellCoord[] {
  let current: CellCoord[] = cells.map(([r, c]) => [r, c]);
  const steps = (rotation / 90) % 4;
  for (let i = 0; i < steps; i++) {
    current = current.map(([r, c]) => [c, -r]);
  }
  const minR = Math.min(...current.map(([r]) => r));
  const minC = Math.min(...current.map(([, c]) => c));
  const normalized: CellCoord[] = current.map(([r, c]) => [r - minR, c - minC]);
  normalized.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
  return normalized;
}

export function getPieceCells(type: KuihType, rotation: Rotation): CellCoord[] {
  return rotateCells(KUIH_CATALOG[type].baseCells, rotation);
}

export function getBoundingBox(cells: CellCoord[]): { rows: number; cols: number } {
  const maxR = Math.max(...cells.map(([r]) => r));
  const maxC = Math.max(...cells.map(([, c]) => c));
  return { rows: maxR + 1, cols: maxC + 1 };
}

export function nextRotation(rot: Rotation): Rotation {
  return (((rot + 90) % 360) as Rotation);
}

export function getLevelTier(level: LevelConfig, tierIndex: number): TierConfig {
  if (level.tiers && level.tiers[tierIndex]) {
    return level.tiers[tierIndex];
  }
  return {
    tierName: level.title,
    tierSubtitle: level.subtitle,
    rows: level.rows,
    cols: level.cols,
    blockedCells: level.blockedCells,
    solution: level.solution,
    initialRotations: level.initialRotations,
  };
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    orderTitle: "Order #1: Kak Lina's Raya Hamper",
    title: 'Morning Mengkuang Box',
    subtitle: 'Drag kuih into the box. Tap a piece in the tray to rotate 90°!',
    rows: 4,
    cols: 4,
    blockedCells: [],
    solution: [
      { pieceId: 'l1-lapis', type: 'lapis', row: 0, col: 0, rotation: 0 },
      { pieceId: 'l1-ondeh1', type: 'ondeh', row: 0, col: 2, rotation: 0 },
      { pieceId: 'l1-ondeh2', type: 'ondeh', row: 1, col: 2, rotation: 0 },
      { pieceId: 'l1-ketupat', type: 'ketupat', row: 2, col: 0, rotation: 0 },
      { pieceId: 'l1-serimuka', type: 'serimuka', row: 2, col: 0, rotation: 180 },
      { pieceId: 'l1-tart', type: 'tart', row: 2, col: 2, rotation: 180 },
    ],
    initialRotations: {
      'l1-ondeh2': 90,
      'l1-serimuka': 0,
      'l1-tart': 0,
    },
  },
  {
    id: 2,
    orderTitle: "Order #2: Mak Cik Timah's Tea Set",
    title: 'Minum Petang Tray',
    subtitle: 'Place matching kuih side-by-side for a golden Flavor Match +150!',
    rows: 4,
    cols: 5,
    blockedCells: [],
    solution: [
      { pieceId: 'l2-lapis', type: 'lapis', row: 0, col: 0, rotation: 0 },
      { pieceId: 'l2-kari1', type: 'karipap', row: 0, col: 2, rotation: 0 },
      { pieceId: 'l2-kari2', type: 'karipap', row: 1, col: 2, rotation: 0 },
      { pieceId: 'l2-serimuka', type: 'serimuka', row: 2, col: 0, rotation: 0 },
      { pieceId: 'l2-ketupat', type: 'ketupat', row: 3, col: 0, rotation: 0 },
      { pieceId: 'l2-ondeh', type: 'ondeh', row: 3, col: 2, rotation: 0 },
      { pieceId: 'l2-tart', type: 'tart', row: 2, col: 3, rotation: 180 },
    ],
    initialRotations: {
      'l2-kari1': 90,
      'l2-serimuka': 180,
      'l2-ondeh': 90,
      'l2-tart': 90,
    },
  },
  {
    id: 3,
    orderTitle: "Order #3: Uncle Tan's Nyonya Box",
    title: 'Ribbon-Corner Box',
    subtitle: 'A carved corner knot leaves 24 snug spaces.',
    rows: 5,
    cols: 5,
    blockedCells: [[0, 4]],
    solution: [
      { pieceId: 'l3-lapis1', type: 'lapis', row: 0, col: 0, rotation: 0 },
      { pieceId: 'l3-ondeh1', type: 'ondeh', row: 0, col: 2, rotation: 0 },
      { pieceId: 'l3-ondeh2', type: 'ondeh', row: 1, col: 2, rotation: 0 },
      { pieceId: 'l3-kari1', type: 'karipap', row: 1, col: 4, rotation: 90 },
      { pieceId: 'l3-lapis2', type: 'lapis', row: 2, col: 0, rotation: 0 },
      { pieceId: 'l3-tart', type: 'tart', row: 2, col: 2, rotation: 180 },
      { pieceId: 'l3-ketupat', type: 'ketupat', row: 3, col: 2, rotation: 0 },
      { pieceId: 'l3-kari2', type: 'karipap', row: 4, col: 0, rotation: 0 },
      { pieceId: 'l3-ondeh3', type: 'ondeh', row: 4, col: 3, rotation: 0 },
    ],
    initialRotations: {
      'l3-kari1': 0,
      'l3-ondeh2': 90,
      'l3-tart': 0,
      'l3-kari2': 90,
    },
  },
  {
    id: 4,
    orderTitle: "Order #4: Cikgu Farah's Staffroom Tin",
    title: 'Grand 5×5 Gift Tin',
    subtitle: 'Every pastry has its own neat nook.',
    rows: 5,
    cols: 5,
    blockedCells: [],
    solution: [
      { pieceId: 'l4-lapis', type: 'lapis', row: 0, col: 0, rotation: 0 },
      { pieceId: 'l4-kari1', type: 'karipap', row: 0, col: 2, rotation: 0 },
      { pieceId: 'l4-seri', type: 'serimuka', row: 1, col: 2, rotation: 0 },
      { pieceId: 'l4-tart1', type: 'tart', row: 2, col: 0, rotation: 0 },
      { pieceId: 'l4-ondeh1', type: 'ondeh', row: 2, col: 1, rotation: 0 },
      { pieceId: 'l4-ketupat', type: 'ketupat', row: 2, col: 4, rotation: 0 },
      { pieceId: 'l4-ondeh2', type: 'ondeh', row: 3, col: 2, rotation: 0 },
      { pieceId: 'l4-tart2', type: 'tart', row: 3, col: 3, rotation: 270 },
      { pieceId: 'l4-kari2', type: 'karipap', row: 4, col: 0, rotation: 0 },
    ],
    initialRotations: {
      'l4-kari1': 90,
      'l4-seri': 90,
      'l4-tart1': 180,
      'l4-ondeh2': 90,
      'l4-tart2': 0,
    },
  },
  {
    id: 5,
    orderTitle: "Order #5: Datuk's 2-Tier Tingkat",
    title: 'Festive Cross Tingkat',
    subtitle: 'Pack the savory base tier first, then stack the sweet top tier!',
    rows: 5,
    cols: 5,
    blockedCells: [
      [0, 0],
      [0, 4],
      [4, 0],
      [4, 4],
    ],
    solution: [
      { pieceId: 'l5-kari1', type: 'karipap', row: 0, col: 1, rotation: 0 },
      { pieceId: 'l5-lapis', type: 'lapis', row: 1, col: 0, rotation: 0 },
      { pieceId: 'l5-seri', type: 'serimuka', row: 1, col: 2, rotation: 0 },
      { pieceId: 'l5-tart', type: 'tart', row: 2, col: 2, rotation: 0 },
      { pieceId: 'l5-ondeh1', type: 'ondeh', row: 2, col: 4, rotation: 90 },
      { pieceId: 'l5-ondeh2', type: 'ondeh', row: 3, col: 0, rotation: 0 },
      { pieceId: 'l5-kari2', type: 'karipap', row: 4, col: 1, rotation: 0 },
    ],
    initialRotations: {
      'l5-kari1': 90,
      'l5-seri': 270,
      'l5-tart': 180,
      'l5-ondeh1': 0,
      'l5-ondeh2': 90,
    },
    tiers: [
      {
        tierName: 'Tier 1/2 · Savory Base',
        tierSubtitle: 'Pack the bottom savory cross tier to unlock the sweet top layer.',
        rows: 5,
        cols: 5,
        blockedCells: [
          [0, 0],
          [0, 4],
          [4, 0],
          [4, 4],
        ],
        solution: [
          { pieceId: 'l5-kari1', type: 'karipap', row: 0, col: 1, rotation: 0 },
          { pieceId: 'l5-lapis', type: 'lapis', row: 1, col: 0, rotation: 0 },
          { pieceId: 'l5-seri', type: 'serimuka', row: 1, col: 2, rotation: 0 },
          { pieceId: 'l5-tart', type: 'tart', row: 2, col: 2, rotation: 0 },
          { pieceId: 'l5-ondeh1', type: 'ondeh', row: 2, col: 4, rotation: 90 },
          { pieceId: 'l5-ondeh2', type: 'ondeh', row: 3, col: 0, rotation: 0 },
          { pieceId: 'l5-kari2', type: 'karipap', row: 4, col: 1, rotation: 0 },
        ],
        initialRotations: {
          'l5-kari1': 90,
          'l5-seri': 270,
          'l5-tart': 180,
          'l5-ondeh1': 0,
          'l5-ondeh2': 90,
        },
      },
      {
        tierName: 'Tier 2/2 · Sweet Top Layer',
        tierSubtitle: 'Top off the tiffin carrier with twin sweet kuih!',
        rows: 5,
        cols: 5,
        blockedCells: [
          [0, 0],
          [0, 4],
          [4, 0],
          [4, 4],
        ],
        solution: [
          { pieceId: 'l5t2-ondeh1', type: 'ondeh', row: 0, col: 1, rotation: 0 },
          { pieceId: 'l5t2-ketupat1', type: 'ketupat', row: 0, col: 3, rotation: 0 },
          { pieceId: 'l5t2-lapis1', type: 'lapis', row: 1, col: 0, rotation: 0 },
          { pieceId: 'l5t2-lapis2', type: 'lapis', row: 1, col: 2, rotation: 0 },
          { pieceId: 'l5t2-ondeh2', type: 'ondeh', row: 1, col: 4, rotation: 90 },
          { pieceId: 'l5t2-ondeh3', type: 'ondeh', row: 3, col: 0, rotation: 0 },
          { pieceId: 'l5t2-seri', type: 'serimuka', row: 3, col: 1, rotation: 180 },
          { pieceId: 'l5t2-ondeh4', type: 'ondeh', row: 3, col: 3, rotation: 0 },
        ],
        initialRotations: {
          'l5t2-ondeh1': 90,
          'l5t2-ondeh2': 0,
          'l5t2-ondeh3': 90,
          'l5t2-seri': 0,
          'l5t2-ondeh4': 90,
        },
      },
    ],
  },
  {
    id: 6,
    orderTitle: "Order #6: Mei Ling's Wedding Gift",
    title: 'L-Shaped Tingkat',
    subtitle: 'An asymmetrical lacquer box with sweet twin matches.',
    rows: 5,
    cols: 6,
    blockedCells: [
      [0, 4],
      [0, 5],
      [1, 4],
      [1, 5],
    ],
    solution: [
      { pieceId: 'l6-lapis1', type: 'lapis', row: 0, col: 0, rotation: 0 },
      { pieceId: 'l6-lapis2', type: 'lapis', row: 0, col: 2, rotation: 0 },
      { pieceId: 'l6-kari1', type: 'karipap', row: 2, col: 0, rotation: 0 },
      { pieceId: 'l6-kari2', type: 'karipap', row: 2, col: 3, rotation: 0 },
      { pieceId: 'l6-seri', type: 'serimuka', row: 3, col: 0, rotation: 0 },
      { pieceId: 'l6-ketupat', type: 'ketupat', row: 4, col: 0, rotation: 0 },
      { pieceId: 'l6-tart', type: 'tart', row: 3, col: 2, rotation: 270 },
      { pieceId: 'l6-lapis3', type: 'lapis', row: 3, col: 4, rotation: 0 },
    ],
    initialRotations: {
      'l6-kari1': 90,
      'l6-seri': 180,
      'l6-tart': 90,
    },
  },
  {
    id: 7,
    orderTitle: "Order #7: Chef Wan's Tasting Ring",
    title: 'Center-Pillar Ring Box',
    subtitle: 'Pack around the central wooden divider.',
    rows: 5,
    cols: 6,
    blockedCells: [
      [2, 2],
      [2, 3],
    ],
    solution: [
      { pieceId: 'l7-lapis', type: 'lapis', row: 0, col: 0, rotation: 0 },
      { pieceId: 'l7-seri1', type: 'serimuka', row: 0, col: 2, rotation: 0 },
      { pieceId: 'l7-tart1', type: 'tart', row: 0, col: 4, rotation: 270 },
      { pieceId: 'l7-ketupat', type: 'ketupat', row: 1, col: 2, rotation: 0 },
      { pieceId: 'l7-kari', type: 'karipap', row: 2, col: 0, rotation: 90 },
      { pieceId: 'l7-ondeh1', type: 'ondeh', row: 2, col: 4, rotation: 0 },
      { pieceId: 'l7-ondeh2', type: 'ondeh', row: 2, col: 1, rotation: 90 },
      { pieceId: 'l7-seri2', type: 'serimuka', row: 3, col: 2, rotation: 0 },
      { pieceId: 'l7-ondeh3', type: 'ondeh', row: 4, col: 1, rotation: 0 },
      { pieceId: 'l7-tart2', type: 'tart', row: 3, col: 4, rotation: 270 },
    ],
    initialRotations: {
      'l7-seri1': 180,
      'l7-tart1': 0,
      'l7-kari': 0,
      'l7-ondeh1': 90,
      'l7-ondeh2': 0,
      'l7-seri2': 90,
      'l7-tart2': 90,
    },
  },
  {
    id: 8,
    orderTitle: "Order #8: Abang Amir's Open House",
    title: 'Raya Banquet Box',
    subtitle: 'A generous 6×5 hamper brimming with festive favorites.',
    rows: 6,
    cols: 5,
    blockedCells: [],
    solution: [
      { pieceId: 'l8-lapis1', type: 'lapis', row: 0, col: 0, rotation: 0 },
      { pieceId: 'l8-kari', type: 'karipap', row: 0, col: 2, rotation: 0 },
      { pieceId: 'l8-seri', type: 'serimuka', row: 1, col: 2, rotation: 0 },
      { pieceId: 'l8-tart1', type: 'tart', row: 2, col: 0, rotation: 0 },
      { pieceId: 'l8-ondeh1', type: 'ondeh', row: 2, col: 1, rotation: 0 },
      { pieceId: 'l8-ondeh2', type: 'ondeh', row: 2, col: 4, rotation: 90 },
      { pieceId: 'l8-tart2', type: 'tart', row: 3, col: 2, rotation: 90 },
      { pieceId: 'l8-lapis2', type: 'lapis', row: 4, col: 0, rotation: 0 },
      { pieceId: 'l8-lapis3', type: 'lapis', row: 4, col: 3, rotation: 0 },
      { pieceId: 'l8-ketupat', type: 'ketupat', row: 5, col: 2, rotation: 0 },
    ],
    initialRotations: {
      'l8-kari': 90,
      'l8-seri': 270,
      'l8-tart1': 180,
      'l8-ondeh2': 0,
      'l8-tart2': 270,
    },
  },
  {
    id: 9,
    orderTitle: "Order #9: Nenek Siti's Heritage Tray",
    title: 'Star-Cut Heritage Box',
    subtitle: 'Four beveled corners create a classic octagonal tray.',
    rows: 6,
    cols: 5,
    blockedCells: [
      [0, 0],
      [0, 4],
      [5, 0],
      [5, 4],
    ],
    solution: [
      { pieceId: 'l9-kari1', type: 'karipap', row: 0, col: 1, rotation: 0 },
      { pieceId: 'l9-lapis', type: 'lapis', row: 1, col: 0, rotation: 0 },
      { pieceId: 'l9-seri', type: 'serimuka', row: 1, col: 2, rotation: 0 },
      { pieceId: 'l9-ondeh1', type: 'ondeh', row: 2, col: 4, rotation: 90 },
      { pieceId: 'l9-tart', type: 'tart', row: 2, col: 2, rotation: 0 },
      { pieceId: 'l9-ondeh2', type: 'ondeh', row: 3, col: 0, rotation: 0 },
      { pieceId: 'l9-kari2', type: 'karipap', row: 4, col: 0, rotation: 0 },
      { pieceId: 'l9-ondeh3', type: 'ondeh', row: 4, col: 3, rotation: 0 },
      { pieceId: 'l9-kari3', type: 'karipap', row: 5, col: 1, rotation: 0 },
    ],
    initialRotations: {
      'l9-kari1': 90,
      'l9-seri': 90,
      'l9-ondeh1': 0,
      'l9-tart': 180,
      'l9-kari2': 90,
      'l9-ondeh3': 90,
    },
  },
  {
    id: 10,
    orderTitle: "Order #10: Istana 2-Tier Royal Tingkat",
    title: 'Royal Octagon Tingkat',
    subtitle: 'Pack both 32-slot tiers of the grand royal tiffin carrier!',
    rows: 6,
    cols: 6,
    blockedCells: [
      [0, 0],
      [0, 5],
      [5, 0],
      [5, 5],
    ],
    solution: [
      { pieceId: 'l10-ondeh1', type: 'ondeh', row: 0, col: 1, rotation: 0 },
      { pieceId: 'l10-ondeh2', type: 'ondeh', row: 0, col: 3, rotation: 0 },
      { pieceId: 'l10-lapis1', type: 'lapis', row: 1, col: 0, rotation: 0 },
      { pieceId: 'l10-lapis2', type: 'lapis', row: 1, col: 2, rotation: 0 },
      { pieceId: 'l10-ondeh3', type: 'ondeh', row: 1, col: 4, rotation: 90 },
      { pieceId: 'l10-ondeh4', type: 'ondeh', row: 1, col: 5, rotation: 90 },
      { pieceId: 'l10-seri1', type: 'serimuka', row: 3, col: 0, rotation: 0 },
      { pieceId: 'l10-ketupat1', type: 'ketupat', row: 4, col: 0, rotation: 0 },
      { pieceId: 'l10-seri2', type: 'serimuka', row: 3, col: 2, rotation: 180 },
      { pieceId: 'l10-tart', type: 'tart', row: 3, col: 4, rotation: 180 },
      { pieceId: 'l10-kari', type: 'karipap', row: 5, col: 1, rotation: 0 },
      { pieceId: 'l10-ketupat2', type: 'ketupat', row: 5, col: 4, rotation: 0 },
    ],
    initialRotations: {
      'l10-ondeh1': 90,
      'l10-ondeh3': 0,
      'l10-seri1': 90,
      'l10-seri2': 0,
      'l10-tart': 90,
      'l10-kari': 90,
    },
    tiers: [
      {
        tierName: 'Tier 1/2 · Savory Base',
        tierSubtitle: 'Pack the 32-slot savory bottom tier first!',
        rows: 6,
        cols: 6,
        blockedCells: [
          [0, 0],
          [0, 5],
          [5, 0],
          [5, 5],
        ],
        solution: [
          { pieceId: 'l10-ondeh1', type: 'ondeh', row: 0, col: 1, rotation: 0 },
          { pieceId: 'l10-ondeh2', type: 'ondeh', row: 0, col: 3, rotation: 0 },
          { pieceId: 'l10-lapis1', type: 'lapis', row: 1, col: 0, rotation: 0 },
          { pieceId: 'l10-lapis2', type: 'lapis', row: 1, col: 2, rotation: 0 },
          { pieceId: 'l10-ondeh3', type: 'ondeh', row: 1, col: 4, rotation: 90 },
          { pieceId: 'l10-ondeh4', type: 'ondeh', row: 1, col: 5, rotation: 90 },
          { pieceId: 'l10-seri1', type: 'serimuka', row: 3, col: 0, rotation: 0 },
          { pieceId: 'l10-ketupat1', type: 'ketupat', row: 4, col: 0, rotation: 0 },
          { pieceId: 'l10-seri2', type: 'serimuka', row: 3, col: 2, rotation: 180 },
          { pieceId: 'l10-tart', type: 'tart', row: 3, col: 4, rotation: 180 },
          { pieceId: 'l10-kari', type: 'karipap', row: 5, col: 1, rotation: 0 },
          { pieceId: 'l10-ketupat2', type: 'ketupat', row: 5, col: 4, rotation: 0 },
        ],
        initialRotations: {
          'l10-ondeh1': 90,
          'l10-ondeh3': 0,
          'l10-seri1': 90,
          'l10-seri2': 0,
          'l10-tart': 90,
          'l10-kari': 90,
        },
      },
      {
        tierName: 'Tier 2/2 · Royal Sweet Top',
        tierSubtitle: 'Now seal the grand finale with the sweet top layer!',
        rows: 6,
        cols: 6,
        blockedCells: [
          [0, 0],
          [0, 5],
          [5, 0],
          [5, 5],
        ],
        solution: [
          { pieceId: 'l10t2-kari', type: 'karipap', row: 0, col: 1, rotation: 0 },
          { pieceId: 'l10t2-ketupat1', type: 'ketupat', row: 0, col: 4, rotation: 0 },
          { pieceId: 'l10t2-tart1', type: 'tart', row: 1, col: 0, rotation: 0 },
          { pieceId: 'l10t2-tart2', type: 'tart', row: 1, col: 1, rotation: 180 },
          { pieceId: 'l10t2-lapis1', type: 'lapis', row: 1, col: 3, rotation: 0 },
          { pieceId: 'l10t2-ondeh1', type: 'ondeh', row: 1, col: 5, rotation: 90 },
          { pieceId: 'l10t2-lapis2', type: 'lapis', row: 3, col: 0, rotation: 0 },
          { pieceId: 'l10t2-seri', type: 'serimuka', row: 3, col: 2, rotation: 0 },
          { pieceId: 'l10t2-ketupat2', type: 'ketupat', row: 4, col: 2, rotation: 0 },
          { pieceId: 'l10t2-tart3', type: 'tart', row: 3, col: 4, rotation: 270 },
          { pieceId: 'l10t2-ondeh2', type: 'ondeh', row: 5, col: 1, rotation: 0 },
          { pieceId: 'l10t2-ondeh3', type: 'ondeh', row: 5, col: 3, rotation: 0 },
        ],
        initialRotations: {
          'l10t2-kari': 90,
          'l10t2-tart1': 180,
          'l10t2-tart2': 0,
          'l10t2-ondeh1': 0,
          'l10t2-seri': 90,
          'l10t2-tart3': 90,
          'l10t2-ondeh2': 90,
        },
      },
    ],
  },
];

export function verifyTierSolution(tier: TierConfig): boolean {
  const blocked = new Set(tier.blockedCells.map(([r, c]) => `${r},${c}`));
  const occupied = new Set<string>();
  for (const item of tier.solution) {
    const cells = getPieceCells(item.type, item.rotation);
    for (const [dr, dc] of cells) {
      const r = item.row + dr;
      const c = item.col + dc;
      if (r < 0 || r >= tier.rows || c < 0 || c >= tier.cols) return false;
      const key = `${r},${c}`;
      if (blocked.has(key) || occupied.has(key)) return false;
      occupied.add(key);
    }
  }
  const openCount = tier.rows * tier.cols - blocked.size;
  return occupied.size === openCount;
}

export function verifyLevelSolution(level: LevelConfig): boolean {
  if (level.tiers && level.tiers.length > 0) {
    return level.tiers.every((t) => verifyTierSolution(t));
  }
  return verifyTierSolution(getLevelTier(level, 0));
}
