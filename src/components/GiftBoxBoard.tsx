import React from 'react';
import { Sparkles, Star } from 'lucide-react';
import { getPieceCells } from '../data/kuihData';
import {
  DragState,
  FlavorMatchLink,
  FloatingCombo,
  PieceState,
  SolutionPlacement,
  TierConfig,
} from '../types/game';
import { KuihArt } from './KuihArt';

interface GiftBoxBoardProps {
  tier: TierConfig;
  cellSize: number;
  boardGridRef: React.RefObject<HTMLDivElement | null>;
  placedPieces: PieceState[];
  dragState: DragState | null;
  hintPlacement: SolutionPlacement | null;
  flavorMatches: FlavorMatchLink[];
  floatingCombos: FloatingCombo[];
  isSolved: boolean;
  earnedStars: number;
  tingkatTransition: 'idle' | 'stacking-down' | 'sliding-in';
  hasBottomTierStacked: boolean;
  onPickupPlacedPiece: (piece: PieceState, e: React.PointerEvent) => void;
}

export const GiftBoxBoard: React.FC<GiftBoxBoardProps> = ({
  tier,
  cellSize,
  boardGridRef,
  placedPieces,
  dragState,
  hintPlacement,
  flavorMatches,
  floatingCombos,
  isSolved,
  earnedStars,
  tingkatTransition,
  hasBottomTierStacked,
  onPickupPlacedPiece,
}) => {
  const blockedSet = new Set(tier.blockedCells.map(([r, c]) => `${r},${c}`));

  const hoverCellSet = new Set<string>();
  if (dragState?.hoverAnchor) {
    const [hr, hc] = dragState.hoverAnchor;
    const cells = getPieceCells(dragState.type, dragState.rotation);
    for (const [dr, dc] of cells) {
      const r = hr + dr;
      const c = hc + dc;
      if (r >= 0 && r < tier.rows && c >= 0 && c < tier.cols) {
        hoverCellSet.add(`${r},${c}`);
      }
    }
  }

  const hintCellSet = new Set<string>();
  if (hintPlacement) {
    const cells = getPieceCells(hintPlacement.type, hintPlacement.rotation);
    for (const [dr, dc] of cells) {
      hintCellSet.add(`${hintPlacement.row + dr},${hintPlacement.col + dc}`);
    }
  }

  const gridWidth = tier.cols * cellSize;
  const gridHeight = tier.rows * cellSize;

  const animClass =
    tingkatTransition === 'stacking-down'
      ? 'animate-tingkat-down'
      : tingkatTransition === 'sliding-in'
        ? 'animate-tingkat-in'
        : '';

  return (
    <div className="relative flex items-center justify-center">
      {/* Stacked bottom Tingkat carrier shadow rim visible underneath Tier 2 */}
      {hasBottomTierStacked && (
        <div
          className="absolute -bottom-2.5 inset-x-3 h-5 rounded-b-[20px] bg-[#4a2812] border-x-2 border-b-2 border-[#351b0a] shadow-md pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Wooden lacquer gift-box frame with brass corner inlays */}
      <div
        className={`relative p-3 rounded-[22px] bg-teak-wood shadow-[0_14px_28px_rgba(52,25,8,0.38),inset_0_1px_1px_rgba(255,220,175,0.35)] border-2 border-[#4e2a12] ${animClass}`}
      >
        {/* Decorative brass corner studs */}
        <span className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-600 shadow-sm pointer-events-none" />
        <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-600 shadow-sm pointer-events-none" />
        <span className="absolute bottom-2 left-2 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-600 shadow-sm pointer-events-none" />
        <span className="absolute bottom-2 right-2 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-600 shadow-sm pointer-events-none" />

        {/* Inner recessed gift box bed */}
        <div
          ref={boardGridRef}
          className="relative rounded-xl overflow-visible bg-[#42220d] p-0 shadow-[inset_0_3px_8px_rgba(0,0,0,0.45)]"
          style={{ width: gridWidth, height: gridHeight }}
        >
          {/* Grid compartment slots */}
          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${tier.cols}, ${cellSize}px)`,
              gridTemplateRows: `repeat(${tier.rows}, ${cellSize}px)`,
            }}
          >
            {Array.from({ length: tier.rows * tier.cols }).map((_, idx) => {
              const r = Math.floor(idx / tier.cols);
              const c = idx % tier.cols;
              const key = `${r},${c}`;
              const isBlocked = blockedSet.has(key);
              const isHovered = hoverCellSet.has(key);
              const isHinted = hintCellSet.has(key);

              if (isBlocked) {
                return (
                  <div
                    key={key}
                    className="relative flex items-center justify-center bg-[#563119] border border-[#3c1e0c]/70"
                    style={{ width: cellSize, height: cellSize }}
                  >
                    <svg viewBox="0 0 40 40" className="w-3/5 h-3/5 opacity-45">
                      <circle cx="20" cy="20" r="11" fill="none" stroke="#d9a05b" strokeWidth="1.5" />
                      <path
                        d="M20 9 L23 17 L31 20 L23 23 L20 31 L17 23 L9 20 L17 17 Z"
                        fill="#d9a05b"
                        opacity="0.7"
                      />
                    </svg>
                  </div>
                );
              }

              return (
                <div
                  key={key}
                  className={`relative border border-[#d6b98d]/75 transition-colors duration-100 ${
                    isHovered
                      ? dragState?.isHoverValid
                        ? 'bg-emerald-200/85 ring-2 ring-inset ring-emerald-500'
                        : 'bg-rose-200/85 ring-2 ring-inset ring-rose-500'
                      : isHinted
                        ? 'bg-amber-100 ring-2 ring-inset ring-amber-400/90'
                        : 'bg-[#fbf2df]'
                  }`}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    boxShadow: isHovered
                      ? undefined
                      : 'inset 0 2px 4px rgba(120, 74, 38, 0.14)',
                  }}
                >
                  {!isHovered && !isHinted && (
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#dcc39a]/55" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Hint ghost piece overlay */}
          {hintPlacement && (
            <div
              className="absolute pointer-events-none z-10 animate-pulse"
              style={{
                left: hintPlacement.col * cellSize,
                top: hintPlacement.row * cellSize,
              }}
            >
              <KuihArt
                type={hintPlacement.type}
                rotation={hintPlacement.rotation}
                cellSize={cellSize}
                isHint
              />
            </div>
          )}

          {/* Drag ghost preview inside valid cells */}
          {dragState?.hoverAnchor && dragState.isHoverValid && (
            <div
              className="absolute pointer-events-none z-10"
              style={{
                left: dragState.hoverAnchor[1] * cellSize,
                top: dragState.hoverAnchor[0] * cellSize,
              }}
            >
              <KuihArt
                type={dragState.type}
                rotation={dragState.rotation}
                cellSize={cellSize}
                isGhost
              />
            </div>
          )}

          {/* Placed kuih pieces */}
          {placedPieces.map((piece) => {
            if (!piece.placedAt) return null;
            if (dragState && dragState.pieceId === piece.id) return null;

            const [row, col] = piece.placedAt;
            const cells = getPieceCells(piece.type, piece.rotation);
            const isRecent =
              piece.justPlacedAt !== undefined && Date.now() - piece.justPlacedAt < 350;

            return (
              <div
                key={piece.id}
                className={`absolute z-20 pointer-events-none ${
                  isRecent ? 'animate-kuih-squash' : ''
                }`}
                style={{
                  left: col * cellSize,
                  top: row * cellSize,
                }}
              >
                <KuihArt
                  type={piece.type}
                  rotation={piece.rotation}
                  cellSize={cellSize}
                />
                {!isSolved &&
                  tingkatTransition === 'idle' &&
                  cells.map(([dr, dc]) => (
                    <div
                      key={`${dr}-${dc}`}
                      onPointerDown={(e) => onPickupPlacedPiece(piece, e)}
                      className="absolute pointer-events-auto touch-none cursor-grab active:cursor-grabbing"
                      style={{
                        left: dc * cellSize,
                        top: dr * cellSize,
                        width: cellSize,
                        height: cellSize,
                      }}
                    />
                  ))}
              </div>
            );
          })}

          {/* Golden Flavor Match Sparkle Links */}
          {flavorMatches.map((match) => (
            <div
              key={match.id}
              className="absolute z-30 pointer-events-none -translate-x-1/2 -translate-y-1/2"
              style={{
                left: match.midCol * cellSize,
                top: match.midRow * cellSize,
              }}
            >
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 border border-white shadow-[0_0_12px_rgba(251,191,36,0.95)] animate-sparkle-pulse">
                <Sparkles className="w-3.5 h-3.5 text-amber-950" strokeWidth={2.4} />
              </div>
            </div>
          ))}

          {/* Floating "Flavor Match +150!" Callouts */}
          {floatingCombos.map((combo) => (
            <div
              key={combo.id}
              className="absolute z-40 pointer-events-none whitespace-nowrap animate-flavor-float"
              style={{
                left: combo.midCol * cellSize,
                top: combo.midRow * cellSize,
              }}
            >
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 text-xs font-bold shadow-[0_4px_12px_rgba(180,83,9,0.45)] border border-white/80">
                <Sparkles className="w-3 h-3" />
                {combo.label}
              </span>
            </div>
          ))}

          {/* Translucent Lid-Closing + Gold-and-Green Ribbon + "Siap! Ready to Serve" Stamp */}
          {isSolved && (
            <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden rounded-xl">
              {/* Translucent gift-box acrylic lid sliding smoothly over the kuih */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/35 via-amber-50/15 to-emerald-950/10 backdrop-blur-[1px] border-2 border-amber-200/80 shadow-[inset_0_0_18px_rgba(255,255,255,0.45)] animate-lid-slide">
                {/* Glossy acrylic lid diagonal sheen */}
                <div
                  className="absolute inset-0 opacity-45"
                  style={{
                    background:
                      'linear-gradient(125deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 42%, rgba(255,255,255,0.22) 70%, rgba(255,255,255,0) 100%)',
                  }}
                />
              </div>

              {/* Horizontal Gold-and-Green Silk Ribbon */}
              <div
                className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-6 shadow-[0_3px_10px_rgba(0,0,0,0.3)] border-y-2 border-amber-300 animate-ribbon-x flex items-center"
                style={{
                  background:
                    'linear-gradient(180deg, #047857 0%, #065f46 38%, #fbbf24 44%, #fde68a 50%, #fbbf24 56%, #065f46 62%, #064e3b 100%)',
                }}
              />

              {/* Vertical Gold-and-Green Silk Ribbon */}
              <div
                className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-6 shadow-[3px_0_10px_rgba(0,0,0,0.3)] border-x-2 border-amber-300 animate-ribbon-y"
                style={{
                  background:
                    'linear-gradient(90deg, #047857 0%, #065f46 38%, #fbbf24 44%, #fde68a 50%, #fbbf24 56%, #065f46 62%, #064e3b 100%)',
                }}
              />

              {/* Center Gold-and-Green Bow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bow-pop">
                <svg viewBox="0 0 120 90" className="w-24 h-20 drop-shadow-[0_6px_12px_rgba(6,44,30,0.45)]">
                  {/* Ribbon tails */}
                  <path d="M55 50 L28 84 L44 82 L58 55 Z" fill="#065f46" stroke="#fcd34d" strokeWidth="1.8" />
                  <path d="M65 50 L92 84 L76 82 L62 55 Z" fill="#065f46" stroke="#fcd34d" strokeWidth="1.8" />
                  {/* Loops */}
                  <path
                    d="M56 44 C30 14, 10 28, 16 48 C22 66, 46 56, 56 48 Z"
                    fill="#059669"
                    stroke="#fde68a"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M64 44 C90 14, 110 28, 104 48 C98 66, 74 56, 64 48 Z"
                    fill="#059669"
                    stroke="#fde68a"
                    strokeWidth="2.2"
                  />
                  {/* Gold knot */}
                  <rect x="49" y="34" width="22" height="22" rx="7" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" />
                </svg>
              </div>

              {/* "Siap! Ready to Serve" Stamp with earned stars */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 animate-stamp-pop">
                <div className="px-3.5 py-1.5 rounded-xl bg-[#fffbf0]/95 border-2 border-emerald-800 shadow-[0_6px_16px_rgba(6,78,59,0.35)] flex flex-col items-center whitespace-nowrap">
                  <span className="font-display text-xs font-bold text-emerald-900 tracking-tight">
                    Siap! Ready to Serve
                  </span>
                  <div className="flex items-center gap-0.5 mt-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= earnedStars
                            ? 'fill-amber-400 text-amber-600'
                            : 'fill-stone-200 text-stone-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tier 1 stacked notification overlay */}
          {tingkatTransition === 'stacking-down' && (
            <div className="absolute inset-0 z-40 pointer-events-none flex items-center justify-center rounded-xl bg-emerald-900/20 backdrop-blur-[1px]">
              <div className="px-3.5 py-2 rounded-xl bg-[#fcf6eb]/95 border-2 border-amber-500 shadow-lg text-center">
                <div className="font-display text-sm font-bold text-emerald-900">
                  Savory Tier Packed!
                </div>
                <div className="text-[11px] font-semibold text-amber-800">
                  Sliding in Sweet Top Layer...
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
