import React, { useRef } from 'react';
import { KUIH_CATALOG, getBoundingBox, getPieceCells } from '../data/kuihData';
import { DragState, PieceState } from '../types/game';
import { KuihArt } from './KuihArt';

interface PieceTrayProps {
  trayPieces: PieceState[];
  selectedPieceId: string | null;
  dragState: DragState | null;
  onPiecePointerDown: (piece: PieceState, e: React.PointerEvent) => void;
  onPieceTapRotate: (piece: PieceState) => void;
}

export const PieceTray: React.FC<PieceTrayProps> = ({
  trayPieces,
  selectedPieceId,
  dragState,
  onPiecePointerDown,
  onPieceTapRotate,
}) => {
  // Compact cell size so even 10-12 piece hampers sit comfortably in the tray
  const trayCellSize = trayPieces.length > 8 ? 22 : 26;
  const pressOriginRef = useRef<{
    id: string;
    x: number;
    y: number;
    pointerId: number;
  } | null>(null);

  return (
    <div className="relative flex-1 min-h-[126px] rounded-2xl bg-[#f5e7cf]/95 border-2 border-[#b7844b]/60 shadow-[inset_0_3px_10px_rgba(120,74,38,0.16),0_6px_16px_rgba(68,36,12,0.15)] px-2.5 py-2 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between px-1 mb-1">
        <span className="text-[11px] font-semibold text-[#6e421d]/85 tracking-wide">
          Serving Tray · Tap to rotate, drag to pack
        </span>
        <span className="text-[11px] font-semibold tabular-nums text-[#8a5223]">
          {trayPieces.length} left
        </span>
      </div>

      {trayPieces.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-xs font-medium text-[#7c4d25]/70">
          All kuih packed!
        </div>
      ) : (
        <div className="flex-1 flex flex-wrap items-center justify-center content-center gap-x-2.5 gap-y-2 py-0.5">
          {trayPieces.map((piece) => {
            const isDraggingThis = dragState?.pieceId === piece.id;
            const isSelected = selectedPieceId === piece.id;
            const cells = getPieceCells(piece.type, piece.rotation);
            const box = getBoundingBox(cells);
            const def = KUIH_CATALOG[piece.type];

            return (
              <div
                key={piece.id}
                role="button"
                tabIndex={0}
                aria-label={`${def.name}, tap to rotate or drag to board`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPieceTapRotate(piece);
                  }
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  pressOriginRef.current = {
                    id: piece.id,
                    x: e.clientX,
                    y: e.clientY,
                    pointerId: e.pointerId,
                  };
                  onPiecePointerDown(piece, e);
                }}
                onPointerUp={(e) => {
                  const origin = pressOriginRef.current;
                  if (origin && origin.id === piece.id && origin.pointerId === e.pointerId) {
                    const dist = Math.hypot(e.clientX - origin.x, e.clientY - origin.y);
                    if (dist < 8) {
                      onPieceTapRotate(piece);
                    }
                  }
                  pressOriginRef.current = null;
                }}
                className={`group relative flex flex-col items-center justify-center rounded-xl px-2 py-1.5 min-w-[48px] min-h-[48px] touch-none cursor-grab active:cursor-grabbing transition-all duration-150 ${
                  isDraggingThis
                    ? 'opacity-20 scale-95'
                    : isSelected
                      ? 'bg-[#fffaf0] ring-2 ring-amber-600 shadow-sm'
                      : 'bg-[#fffaf0]/75 hover:bg-[#fffaf0] border border-[#d6b384]/60'
                }`}
              >
                <div
                  className="flex items-center justify-center"
                  style={{
                    minWidth: Math.max(36, box.cols * trayCellSize),
                    minHeight: Math.max(34, box.rows * trayCellSize),
                  }}
                >
                  <KuihArt
                    type={piece.type}
                    rotation={piece.rotation}
                    cellSize={trayCellSize}
                  />
                </div>
                <span className="mt-0.5 text-[10px] font-semibold text-[#5a3415]/85 leading-none whitespace-nowrap">
                  {def.name.replace('Kuih ', '')}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
