import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Grid,
  Layers,
  Lightbulb,
  RotateCcw,
  RotateCw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GiftBoxBoard } from './components/GiftBoxBoard';
import { KuihArt } from './components/KuihArt';
import { LevelSelectModal } from './components/LevelSelectModal';
import { PieceTray } from './components/PieceTray';
import { VictoryModal } from './components/VictoryModal';
import {
  LEVELS,
  getBoundingBox,
  getLevelTier,
  getPieceCells,
  nextRotation,
} from './data/kuihData';
import {
  CellCoord,
  DragState,
  FlavorMatchLink,
  FloatingCombo,
  LevelProgress,
  PieceState,
  Rotation,
  SolutionPlacement,
  StarBreakdown,
  TierConfig,
} from './types/game';
import { soundEngine } from './utils/sound';

const STORAGE_KEY = 'kuih-box-organizer-progress-v1';

function buildInitialPieces(tier: TierConfig): PieceState[] {
  return tier.solution.map((sol) => ({
    id: sol.pieceId,
    type: sol.type,
    rotation: tier.initialRotations?.[sol.pieceId] ?? sol.rotation,
    placedAt: null,
  }));
}

function canPlacePiece(
  tier: TierConfig,
  pieces: PieceState[],
  pieceId: string,
  anchorRow: number,
  anchorCol: number,
  rotation: Rotation
): boolean {
  const piece = pieces.find((p) => p.id === pieceId);
  if (!piece) return false;

  const blocked = new Set(tier.blockedCells.map(([r, c]) => `${r},${c}`));
  const occupied = new Set<string>();
  for (const p of pieces) {
    if (p.id === pieceId || !p.placedAt) continue;
    const [pr, pc] = p.placedAt;
    for (const [dr, dc] of getPieceCells(p.type, p.rotation)) {
      occupied.add(`${pr + dr},${pc + dc}`);
    }
  }

  const targetCells = getPieceCells(piece.type, rotation);
  for (const [dr, dc] of targetCells) {
    const r = anchorRow + dr;
    const c = anchorCol + dc;
    if (r < 0 || r >= tier.rows || c < 0 || c >= tier.cols) return false;
    const key = `${r},${c}`;
    if (blocked.has(key) || occupied.has(key)) return false;
  }
  return true;
}

function computeFlavorMatches(pieces: PieceState[]): FlavorMatchLink[] {
  const placed = pieces.filter((p) => p.placedAt !== null);
  const links: FlavorMatchLink[] = [];

  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i];
      const b = placed[j];
      if (a.type !== b.type || !a.placedAt || !b.placedAt) continue;

      const cellsA = getPieceCells(a.type, a.rotation).map(([dr, dc]) => [
        a.placedAt![0] + dr,
        a.placedAt![1] + dc,
      ]);
      const cellsB = getPieceCells(b.type, b.rotation).map(([dr, dc]) => [
        b.placedAt![0] + dr,
        b.placedAt![1] + dc,
      ]);

      const touchingEdges: { midR: number; midC: number; vertical: boolean }[] = [];
      for (const [rA, cA] of cellsA) {
        for (const [rB, cB] of cellsB) {
          const dist = Math.abs(rA - rB) + Math.abs(cA - cB);
          if (dist === 1) {
            touchingEdges.push({
              midR: (rA + rB + 1) / 2,
              midC: (cA + cB + 1) / 2,
              vertical: rA === rB,
            });
          }
        }
      }

      if (touchingEdges.length > 0) {
        const avgR =
          touchingEdges.reduce((sum, e) => sum + e.midR, 0) / touchingEdges.length;
        const avgC =
          touchingEdges.reduce((sum, e) => sum + e.midC, 0) / touchingEdges.length;
        const pairKey = [a.id, b.id].sort().join('__');
        links.push({
          id: pairKey,
          pieceAId: a.id,
          pieceBId: b.id,
          type: a.type,
          midRow: avgR,
          midCol: avgC,
          isVerticalEdge: touchingEdges[0].vertical,
        });
      }
    }
  }

  return links;
}

export default function App() {
  const [progressMap, setProgressMap] = useState<Record<number, LevelProgress>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed.progressMap ?? {};
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const [muted, setMuted] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return Boolean(JSON.parse(raw).muted);
      }
    } catch {
      // ignore
    }
    return false;
  });

  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [tierIndex, setTierIndex] = useState<number>(0);

  const level = useMemo(
    () => LEVELS.find((l) => l.id === currentLevelId) ?? LEVELS[0],
    [currentLevelId]
  );
  const tierCount = level.tiers?.length ?? 1;
  const currentTier = useMemo(
    () => getLevelTier(level, tierIndex),
    [level, tierIndex]
  );

  const [pieces, setPieces] = useState<PieceState[]>(() =>
    buildInitialPieces(getLevelTier(LEVELS[0], 0))
  );
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(
    () => LEVELS[0].solution[0]?.pieceId ?? null
  );
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hintPlacement, setHintPlacement] = useState<SolutionPlacement | null>(null);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [floatingCombos, setFloatingCombos] = useState<FloatingCombo[]>([]);
  const [accumulatedScore, setAccumulatedScore] = useState<number>(0);
  const [accumulatedMatches, setAccumulatedMatches] = useState<number>(0);
  const [tingkatTransition, setTingkatTransition] = useState<
    'idle' | 'stacking-down' | 'sliding-in'
  >('idle');
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [showVictoryModal, setShowVictoryModal] = useState<boolean>(false);
  const [showLevelSelect, setShowLevelSelect] = useState<boolean>(false);

  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 400,
    h: typeof window !== 'undefined' ? window.innerHeight : 760,
  }));

  const boardGridRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const pendingTrayDragRef = useRef<{
    piece: PieceState;
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
  } | null>(null);
  const piecesRef = useRef<PieceState[]>(pieces);
  piecesRef.current = pieces;

  const timersRef = useRef<number[]>([]);
  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledTimers();
  }, [clearScheduledTimers]);

  useEffect(() => {
    soundEngine.setMuted(muted);
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ progressMap, muted })
      );
    } catch {
      // ignore
    }
  }, [progressMap, muted]);

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const cellSize = useMemo(() => {
    const frameW = Math.min(viewport.w, 480);
    const maxBoardW = Math.max(210, frameW - 56);
    const maxBoardH = Math.max(175, Math.min(viewport.h * 0.39, 312));
    const raw = Math.floor(
      Math.min(maxBoardW / currentTier.cols, maxBoardH / currentTier.rows)
    );
    return Math.max(36, Math.min(58, raw));
  }, [viewport, currentTier.cols, currentTier.rows]);

  const placedPieces = useMemo(
    () => pieces.filter((p) => p.placedAt !== null),
    [pieces]
  );
  const trayPieces = useMemo(
    () => pieces.filter((p) => p.placedAt === null),
    [pieces]
  );

  const flavorMatches = useMemo(() => computeFlavorMatches(pieces), [pieces]);

  const placedCellCount = useMemo(
    () =>
      placedPieces.reduce(
        (sum, p) => sum + getPieceCells(p.type, p.rotation).length,
        0
      ),
    [placedPieces]
  );
  const totalOpenCells =
    currentTier.rows * currentTier.cols - currentTier.blockedCells.length;

  const totalMatchesSoFar = accumulatedMatches + flavorMatches.length;
  const hasLiveFlavorMatch = flavorMatches.length > 0;
  const hasFinalFlavorMatch = totalMatchesSoFar > 0;
  const noHintsMet = hintsUsed === 0;

  const earnedStarsBreakdown: StarBreakdown = useMemo(
    () => ({
      packed: isSolved,
      flavorMatch: isSolved ? hasFinalFlavorMatch : hasLiveFlavorMatch,
      noHints: noHintsMet,
    }),
    [isSolved, hasFinalFlavorMatch, hasLiveFlavorMatch, noHintsMet]
  );

  const earnedStarsCount = useMemo(() => {
    let count = 0;
    if (isSolved) count += 1;
    if (earnedStarsBreakdown.flavorMatch) count += 1;
    if (noHintsMet && isSolved) count += 1;
    return count;
  }, [isSolved, earnedStarsBreakdown.flavorMatch, noHintsMet]);

  const currentScore = useMemo(() => {
    const tierBase = placedCellCount * 25 + flavorMatches.length * 150;
    const clearBonus = isSolved ? Math.max(100, 300 - hintsUsed * 50) : 0;
    return accumulatedScore + tierBase + clearBonus;
  }, [
    accumulatedScore,
    placedCellCount,
    flavorMatches.length,
    isSolved,
    hintsUsed,
  ]);

  const loadLevel = useCallback(
    (lvlId: number) => {
      clearScheduledTimers();
      const target = LEVELS.find((l) => l.id === lvlId) ?? LEVELS[0];
      const firstTier = getLevelTier(target, 0);
      const init = buildInitialPieces(firstTier);

      setCurrentLevelId(target.id);
      setTierIndex(0);
      setPieces(init);
      setSelectedPieceId(init[0]?.id ?? null);
      setDragState(null);
      dragRef.current = null;
      pendingTrayDragRef.current = null;
      setHintPlacement(null);
      setHintsUsed(0);
      setFloatingCombos([]);
      setAccumulatedScore(0);
      setAccumulatedMatches(0);
      setTingkatTransition('idle');
      setIsSolved(false);
      setShowVictoryModal(false);
    },
    [clearScheduledTimers]
  );

  const evaluateHover = useCallback(
    (
      clientX: number,
      clientY: number,
      liftOffsetY: number,
      pieceId: string,
      type: DragState['type'],
      rotation: Rotation
    ): { hoverAnchor: CellCoord | null; isHoverValid: boolean } => {
      const gridEl = boardGridRef.current;
      if (!gridEl) return { hoverAnchor: null, isHoverValid: false };

      const rect = gridEl.getBoundingClientRect();
      const cells = getPieceCells(type, rotation);
      const box = getBoundingBox(cells);
      const floatW = box.cols * cellSize;
      const floatH = box.rows * cellSize;

      const floatLeft = clientX - floatW / 2;
      const floatTop = clientY + liftOffsetY - floatH / 2;

      const snapCol = Math.round((floatLeft - rect.left) / cellSize);
      const snapRow = Math.round((floatTop - rect.top) / cellSize);

      const hasOverlap = cells.some(([dr, dc]) => {
        const r = snapRow + dr;
        const c = snapCol + dc;
        return r >= 0 && r < currentTier.rows && c >= 0 && c < currentTier.cols;
      });

      if (!hasOverlap) {
        return { hoverAnchor: null, isHoverValid: false };
      }

      const valid = canPlacePiece(
        currentTier,
        piecesRef.current,
        pieceId,
        snapRow,
        snapCol,
        rotation
      );
      return { hoverAnchor: [snapRow, snapCol], isHoverValid: valid };
    },
    [cellSize, currentTier]
  );

  const checkSolvedAndNotify = useCallback(
    (nextPieces: PieceState[], prevMatches: FlavorMatchLink[]) => {
      const nextMatches = computeFlavorMatches(nextPieces);
      const prevIds = new Set(prevMatches.map((m) => m.id));
      const newLinks = nextMatches.filter((m) => !prevIds.has(m.id));

      if (newLinks.length > 0) {
        soundEngine.playFlavorMatch();
        const spawned: FloatingCombo[] = newLinks.map((link) => ({
          id: `${link.id}-${Date.now()}`,
          midRow: link.midRow,
          midCol: link.midCol,
          points: 150,
          label: 'Flavor Match +150!',
        }));
        setFloatingCombos((prev) => [...prev, ...spawned]);
        const t = window.setTimeout(() => {
          setFloatingCombos((prev) =>
            prev.filter((c) => !spawned.some((s) => s.id === c.id))
          );
        }, 1400);
        timersRef.current.push(t);
      }

      const allPlaced = nextPieces.every((p) => p.placedAt !== null);
      if (!allPlaced) return;

      const openCount =
        currentTier.rows * currentTier.cols - currentTier.blockedCells.length;
      const tierScore = openCount * 25 + nextMatches.length * 150;

      // Multi-tier Tingkat progression (e.g., Level 5 & Level 10 Tier 1 -> Tier 2)
      if (tierIndex + 1 < tierCount) {
        soundEngine.playTierComplete();
        setHintPlacement(null);
        setTingkatTransition('stacking-down');

        const nextTierIdx = tierIndex + 1;
        const nextTierCfg = getLevelTier(level, nextTierIdx);

        const t1 = window.setTimeout(() => {
          const nextInitPieces = buildInitialPieces(nextTierCfg);
          setAccumulatedScore((s) => s + tierScore);
          setAccumulatedMatches((m) => m + nextMatches.length);
          setTierIndex(nextTierIdx);
          setPieces(nextInitPieces);
          setSelectedPieceId(nextInitPieces[0]?.id ?? null);
          setFloatingCombos([]);
          setTingkatTransition('sliding-in');

          const t2 = window.setTimeout(() => {
            setTingkatTransition('idle');
          }, 440);
          timersRef.current.push(t2);
        }, 650);
        timersRef.current.push(t1);
        return;
      }

      // Final Tier / Single Box 100% Packed!
      setIsSolved(true);
      setHintPlacement(null);
      soundEngine.playVictory();

      const totalOrderMatches = accumulatedMatches + nextMatches.length;
      const matchAchieved = totalOrderMatches > 0;
      const finalBreakdown: StarBreakdown = {
        packed: true,
        flavorMatch: matchAchieved,
        noHints: hintsUsed === 0,
      };
      const finalStars =
        (finalBreakdown.packed ? 1 : 0) +
        (finalBreakdown.flavorMatch ? 1 : 0) +
        (finalBreakdown.noHints ? 1 : 0);

      const finalScore =
        accumulatedScore + tierScore + Math.max(100, 300 - hintsUsed * 50);

      setProgressMap((prev) => {
        const existing = prev[level.id];
        return {
          ...prev,
          [level.id]: {
            completed: true,
            bestScore: Math.max(existing?.bestScore ?? 0, finalScore),
            matchesFound: Math.max(existing?.matchesFound ?? 0, totalOrderMatches),
            stars: Math.max(existing?.stars ?? 0, finalStars),
            starBreakdown:
              (existing?.stars ?? 0) > finalStars
                ? existing?.starBreakdown
                : finalBreakdown,
          },
        };
      });

      // Wait for translucent lid slide + gold-and-green ribbon + "Siap!" stamp
      const tModal = window.setTimeout(() => {
        setShowVictoryModal(true);
      }, 1550);
      timersRef.current.push(tModal);
    },
    [
      currentTier,
      tierIndex,
      tierCount,
      level,
      accumulatedScore,
      accumulatedMatches,
      hintsUsed,
    ]
  );

  // Rotate any piece (actively dragged mid-air or selected in tray)
  const rotateTargetPiece = useCallback(
    (pieceId?: string) => {
      if (isSolved || tingkatTransition !== 'idle') return;

      const activeDrag = dragRef.current;
      if (activeDrag) {
        const nextRot = nextRotation(activeDrag.rotation);
        const evalResult = evaluateHover(
          activeDrag.clientX,
          activeDrag.clientY,
          activeDrag.liftOffsetY,
          activeDrag.pieceId,
          activeDrag.type,
          nextRot
        );
        const updatedDrag: DragState = {
          ...activeDrag,
          rotation: nextRot,
          ...evalResult,
        };
        dragRef.current = updatedDrag;
        setDragState(updatedDrag);
        setPieces((prev) =>
          prev.map((p) =>
            p.id === activeDrag.pieceId ? { ...p, rotation: nextRot } : p
          )
        );
        soundEngine.playRotate();
        return;
      }

      const targetId = pieceId ?? selectedPieceId ?? trayPieces[0]?.id;
      if (!targetId) return;

      const target = piecesRef.current.find((p) => p.id === targetId);
      if (!target || target.placedAt !== null) return;

      const nextRot = nextRotation(target.rotation);
      setPieces((prev) =>
        prev.map((p) => (p.id === targetId ? { ...p, rotation: nextRot } : p))
      );
      setSelectedPieceId(targetId);
      soundEngine.playRotate();
    },
    [isSolved, tingkatTransition, evaluateHover, selectedPieceId, trayPieces]
  );

  // Keyboard shortcuts: R or Space rotates active piece (including mid-drag)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R' || e.key === ' ') {
        // Only intercept Space if dragging or not focused on a non-tray button
        const activeEl = document.activeElement as HTMLElement | null;
        if (
          e.key === ' ' &&
          !dragRef.current &&
          activeEl &&
          activeEl.tagName === 'BUTTON'
        ) {
          return;
        }
        e.preventDefault();
        rotateTargetPiece();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rotateTargetPiece]);

  // Second-finger tap ANYWHERE on screen while dragging rotates the held piece!
  useEffect(() => {
    const onSecondFingerTap = (e: PointerEvent) => {
      const active = dragRef.current;
      if (active && e.pointerId !== active.pointerId) {
        e.preventDefault();
        rotateTargetPiece();
      }
    };
    window.addEventListener('pointerdown', onSecondFingerTap, { passive: false });
    return () => window.removeEventListener('pointerdown', onSecondFingerTap);
  }, [rotateTargetPiece]);

  // Global pointer move & up listeners for smooth dragging
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const pending = pendingTrayDragRef.current;
      if (pending && pending.pointerId === e.pointerId && !dragRef.current) {
        const dist = Math.hypot(
          e.clientX - pending.startX,
          e.clientY - pending.startY
        );
        if (dist >= 7) {
          const liftOffsetY = pending.pointerType === 'touch' ? -45 : -10;
          const evalResult = evaluateHover(
            e.clientX,
            e.clientY,
            liftOffsetY,
            pending.piece.id,
            pending.piece.type,
            pending.piece.rotation
          );
          const started: DragState = {
            pieceId: pending.piece.id,
            type: pending.piece.type,
            rotation: pending.piece.rotation,
            origin: 'tray',
            originalPlacedAt: null,
            pointerId: e.pointerId,
            pointerType: pending.pointerType,
            clientX: e.clientX,
            clientY: e.clientY,
            liftOffsetY,
            ...evalResult,
          };
          pendingTrayDragRef.current = null;
          dragRef.current = started;
          setDragState(started);
          soundEngine.playPickup();
        }
        return;
      }

      const active = dragRef.current;
      if (!active || active.pointerId !== e.pointerId) return;

      const evalResult = evaluateHover(
        e.clientX,
        e.clientY,
        active.liftOffsetY,
        active.pieceId,
        active.type,
        active.rotation
      );
      const updated: DragState = {
        ...active,
        clientX: e.clientX,
        clientY: e.clientY,
        ...evalResult,
      };
      dragRef.current = updated;
      setDragState(updated);
    };

    const finishDrag = (e: PointerEvent) => {
      if (
        pendingTrayDragRef.current &&
        pendingTrayDragRef.current.pointerId === e.pointerId
      ) {
        pendingTrayDragRef.current = null;
      }

      const active = dragRef.current;
      if (!active || active.pointerId !== e.pointerId) return;

      dragRef.current = null;
      setDragState(null);

      const prevMatches = computeFlavorMatches(piecesRef.current);

      if (active.hoverAnchor && active.isHoverValid) {
        const [r, c] = active.hoverAnchor;
        const nextPieces = piecesRef.current.map((p) =>
          p.id === active.pieceId
            ? {
                ...p,
                rotation: active.rotation,
                placedAt: [r, c] as CellCoord,
                justPlacedAt: Date.now(),
              }
            : p
        );
        setPieces(nextPieces);
        soundEngine.playPlace();

        if (
          hintPlacement &&
          hintPlacement.pieceId === active.pieceId &&
          hintPlacement.row === r &&
          hintPlacement.col === c &&
          hintPlacement.rotation === active.rotation
        ) {
          setHintPlacement(null);
        }

        const nextTray = nextPieces.find((p) => p.placedAt === null);
        setSelectedPieceId(nextTray?.id ?? null);

        checkSolvedAndNotify(nextPieces, prevMatches);
      } else {
        if (active.origin === 'board' || active.hoverAnchor !== null) {
          if (active.hoverAnchor !== null && !active.isHoverValid) {
            soundEngine.playInvalid();
          } else {
            soundEngine.playClear();
          }
        }
        const nextPieces = piecesRef.current.map((p) =>
          p.id === active.pieceId
            ? { ...p, placedAt: null, rotation: active.rotation }
            : p
        );
        setPieces(nextPieces);
        setSelectedPieceId(active.pieceId);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, [evaluateHover, checkSolvedAndNotify, hintPlacement]);

  const handleTrayPiecePointerDown = useCallback(
    (piece: PieceState, e: React.PointerEvent) => {
      if (isSolved || tingkatTransition !== 'idle') return;
      setSelectedPieceId(piece.id);
      pendingTrayDragRef.current = {
        piece,
        pointerId: e.pointerId,
        pointerType: e.pointerType,
        startX: e.clientX,
        startY: e.clientY,
      };
    },
    [isSolved, tingkatTransition]
  );

  const handleTrayPieceTapRotate = useCallback(
    (piece: PieceState) => {
      if (isSolved || tingkatTransition !== 'idle') return;
      rotateTargetPiece(piece.id);
    },
    [isSolved, tingkatTransition, rotateTargetPiece]
  );

  const handlePickupPlacedPiece = useCallback(
    (piece: PieceState, e: React.PointerEvent) => {
      if (isSolved || tingkatTransition !== 'idle') return;
      e.preventDefault();
      e.stopPropagation();

      const liftOffsetY = e.pointerType === 'touch' ? -45 : -10;
      const tempPieces = piecesRef.current.map((p) =>
        p.id === piece.id ? { ...p, placedAt: null } : p
      );
      piecesRef.current = tempPieces;
      setPieces(tempPieces);

      const evalResult = evaluateHover(
        e.clientX,
        e.clientY,
        liftOffsetY,
        piece.id,
        piece.type,
        piece.rotation
      );

      const started: DragState = {
        pieceId: piece.id,
        type: piece.type,
        rotation: piece.rotation,
        origin: 'board',
        originalPlacedAt: piece.placedAt,
        pointerId: e.pointerId,
        pointerType: e.pointerType,
        clientX: e.clientX,
        clientY: e.clientY,
        liftOffsetY,
        ...evalResult,
      };
      dragRef.current = started;
      setDragState(started);
      soundEngine.playPickup();
    },
    [isSolved, tingkatTransition, evaluateHover]
  );

  const handleHint = useCallback(() => {
    if (isSolved || tingkatTransition !== 'idle') return;

    const misplaced = currentTier.solution.find((sol) => {
      const p = piecesRef.current.find((item) => item.id === sol.pieceId);
      if (!p || !p.placedAt) return true;
      return (
        p.placedAt[0] !== sol.row ||
        p.placedAt[1] !== sol.col ||
        p.rotation !== sol.rotation
      );
    });

    if (!misplaced) return;
    setHintPlacement(misplaced);
    setHintsUsed((h) => h + 1);
    setSelectedPieceId(misplaced.pieceId);
    soundEngine.playHint();
  }, [isSolved, tingkatTransition, currentTier.solution]);

  const handleClearBox = useCallback(() => {
    if (isSolved) {
      loadLevel(level.id);
      return;
    }
    if (tingkatTransition !== 'idle') return;
    const cleared = buildInitialPieces(currentTier);
    setPieces(cleared);
    setSelectedPieceId(cleared[0]?.id ?? null);
    setHintPlacement(null);
    setFloatingCombos([]);
    soundEngine.playClear();
  }, [isSolved, tingkatTransition, level.id, loadLevel, currentTier]);

  const floatingBox = useMemo(() => {
    if (!dragState) return null;
    const cells = getPieceCells(dragState.type, dragState.rotation);
    return getBoundingBox(cells);
  }, [dragState]);

  return (
    <div className="min-h-[100dvh] w-full bg-tikar-mengkuang flex items-center justify-center overflow-hidden">
      {/* Centered mobile game frame */}
      <div className="relative w-full max-w-[480px] h-[100dvh] flex flex-col justify-between bg-[#fbf2e1]/90 sm:shadow-[0_24px_60px_rgba(45,22,5,0.45)] sm:border-x-2 border-[#7b4a21]/40 overflow-hidden">
        {/* Top Header HUD */}
        <header className="shrink-0 flex items-center justify-between px-3.5 pt-2 pb-1.5 border-b border-[#b7844b]/30 bg-[#f6e8cf]/90 backdrop-blur-sm">
          <div className="min-w-0">
            <h1 className="font-display text-base font-bold text-[#3f210b] tracking-tight truncate leading-tight">
              Kuih Box Organizer
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] text-[#754822] tabular-nums">
              <span className="font-semibold">
                Level {level.id}/{LEVELS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{level.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="text-right mr-1">
              <div className="text-[10px] font-semibold text-[#875629] leading-none">
                Score
              </div>
              <div className="text-sm font-bold tabular-nums text-[#3f210b] leading-tight">
                {currentScore}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowLevelSelect(true)}
              aria-label="Choose Customer Order"
              className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl bg-[#ead5b2] hover:bg-[#dfc396] active:scale-95 text-[#4e2a0f] transition-all"
            >
              <Grid className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
              className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl bg-[#ead5b2] hover:bg-[#dfc396] active:scale-95 text-[#4e2a0f] transition-all"
            >
              {muted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        {/* Customer Order Card + Live 3-Star Challenge Strip */}
        <div className="shrink-0 mx-3 mt-1.5 rounded-xl bg-[#f4e4c7]/95 border border-[#c7995e]/60 px-3 py-1.5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-1.5">
              <span className="font-display text-xs font-bold text-[#4a260c] truncate">
                {level.orderTitle}
              </span>
              {tierCount > 1 && (
                <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-900 bg-emerald-200/75 px-1.5 py-0.5 rounded-md tabular-nums">
                  <Layers className="w-2.5 h-2.5" />
                  {currentTier.tierName}
                </span>
              )}
            </div>
            <span className="shrink-0 text-[11px] font-bold tabular-nums text-[#7b481f]">
              {placedCellCount}/{totalOpenCells}
            </span>
          </div>

          {/* 3-Star Objectives */}
          <div className="mt-1 flex items-center justify-between gap-2 text-[10.5px] font-medium text-[#6e441f]">
            <span className={`inline-flex items-center gap-1 truncate ${isSolved ? 'text-emerald-800 font-semibold' : ''}`}>
              <Star
                className={`w-3 h-3 shrink-0 ${
                  isSolved
                    ? 'fill-amber-400 text-amber-600'
                    : 'text-[#a37546]'
                }`}
              />
              <span>100% Full</span>
            </span>

            <span className={`inline-flex items-center gap-1 truncate ${hasLiveFlavorMatch ? 'text-emerald-800 font-semibold' : ''}`}>
              <Star
                className={`w-3 h-3 shrink-0 ${
                  hasLiveFlavorMatch
                    ? 'fill-amber-400 text-amber-600'
                    : 'text-[#a37546]'
                }`}
              />
              <span className="inline-flex items-center gap-0.5">
                {hasLiveFlavorMatch && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
                Flavor Match
              </span>
            </span>

            <span
              className={`inline-flex items-center gap-1 truncate ${
                !noHintsMet
                  ? 'line-through opacity-55'
                  : isSolved
                    ? 'text-emerald-800 font-semibold'
                    : ''
              }`}
            >
              <Star
                className={`w-3 h-3 shrink-0 ${
                  noHintsMet && isSolved
                    ? 'fill-amber-400 text-amber-600'
                    : noHintsMet
                      ? 'text-amber-600/80'
                      : 'text-stone-400'
                }`}
              />
              <span>No Hints</span>
            </span>
          </div>
        </div>

        {/* Upper-Center Compartment Gift Box */}
        <main className="shrink-0 flex items-center justify-center px-3 py-1">
          <GiftBoxBoard
            tier={currentTier}
            cellSize={cellSize}
            boardGridRef={boardGridRef}
            placedPieces={placedPieces}
            dragState={dragState}
            hintPlacement={hintPlacement}
            flavorMatches={flavorMatches}
            floatingCombos={floatingCombos}
            isSolved={isSolved}
            earnedStars={earnedStarsCount}
            tingkatTransition={tingkatTransition}
            hasBottomTierStacked={tierIndex > 0}
            onPickupPlacedPiece={handlePickupPlacedPiece}
          />
        </main>

        {/* Action Strip: Rotate, Hint, Clear Box */}
        <div className="shrink-0 flex items-center justify-center gap-2 px-3.5 py-1">
          <button
            type="button"
            onPointerDown={(e) => {
              if (dragRef.current) {
                e.preventDefault();
                e.stopPropagation();
                rotateTargetPiece();
              }
            }}
            onClick={() => {
              if (!dragRef.current) {
                rotateTargetPiece();
              }
            }}
            disabled={
              isSolved ||
              tingkatTransition !== 'idle' ||
              (!dragState && trayPieces.length === 0)
            }
            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-45 active:scale-[0.97] text-white font-semibold text-xs shadow-sm transition-all whitespace-nowrap touch-none"
          >
            <RotateCw className="w-4 h-4" />
            <span>Rotate ↻</span>
          </button>

          <button
            type="button"
            onClick={handleHint}
            disabled={isSolved || tingkatTransition !== 'idle'}
            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-[#efe0c5] hover:bg-[#e5cfab] disabled:opacity-45 active:scale-[0.97] text-[#4f2c11] border border-[#c79d65]/60 font-semibold text-xs transition-all whitespace-nowrap"
          >
            <Lightbulb className="w-4 h-4 text-amber-700" />
            <span>Hint</span>
          </button>

          <button
            type="button"
            onClick={handleClearBox}
            disabled={tingkatTransition !== 'idle'}
            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-[#efe0c5] hover:bg-[#e5cfab] disabled:opacity-45 active:scale-[0.97] text-[#4f2c11] border border-[#c79d65]/60 font-semibold text-xs transition-all whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear Box</span>
          </button>
        </div>

        {/* Bottom Serving Tray */}
        <section className="flex-1 min-h-0 flex flex-col px-3 pb-2.5 pt-0.5">
          <PieceTray
            trayPieces={trayPieces}
            selectedPieceId={selectedPieceId}
            dragState={dragState}
            onPiecePointerDown={handleTrayPiecePointerDown}
            onPieceTapRotate={handleTrayPieceTapRotate}
          />
        </section>

        {/* Floating Dragged Piece Layer (lifted -45px above touch finger) */}
        {dragState && floatingBox && (
          <div
            className="fixed z-50 pointer-events-none"
            style={{
              left: dragState.clientX - (floatingBox.cols * cellSize) / 2,
              top:
                dragState.clientY +
                dragState.liftOffsetY -
                (floatingBox.rows * cellSize) / 2,
              filter: 'drop-shadow(0 14px 18px rgba(45, 20, 5, 0.38))',
              transform: 'scale(1.04)',
            }}
          >
            <KuihArt
              type={dragState.type}
              rotation={dragState.rotation}
              cellSize={cellSize}
            />
          </div>
        )}

        {/* Modals */}
        <LevelSelectModal
          isOpen={showLevelSelect}
          currentLevelId={level.id}
          progressMap={progressMap}
          onSelectLevel={loadLevel}
          onClose={() => setShowLevelSelect(false)}
        />

        <VictoryModal
          isOpen={showVictoryModal}
          level={level}
          score={currentScore}
          matchCount={totalMatchesSoFar}
          stars={earnedStarsCount}
          starBreakdown={earnedStarsBreakdown}
          hasNextLevel={level.id < LEVELS.length}
          onNextLevel={() => loadLevel(level.id + 1)}
          onReplay={() => loadLevel(level.id)}
        />
      </div>
    </div>
  );
}

void Sparkles;
