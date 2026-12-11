import React from 'react';
import { Check, Layers, Sparkles, Star, X } from 'lucide-react';
import { LEVELS } from '../data/kuihData';
import { LevelProgress } from '../types/game';

interface LevelSelectModalProps {
  isOpen: boolean;
  currentLevelId: number;
  progressMap: Record<number, LevelProgress>;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  isOpen,
  currentLevelId,
  progressMap,
  onSelectLevel,
  onClose,
}) => {
  if (!isOpen) return null;

  const totalStars = LEVELS.reduce(
    (sum, lvl) => sum + (progressMap[lvl.id]?.stars ?? 0),
    0
  );

  return (
    <div
      className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-h-[82dvh] flex flex-col rounded-3xl bg-[#fcf6eb] border-2 border-[#7b4922] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3.5 bg-teak-wood text-amber-50 border-b border-[#4a260f]">
          <div>
            <h2 className="font-display text-lg font-bold leading-tight">
              Customer Orders
            </h2>
            <p className="text-xs text-amber-200/90 tabular-nums">
              {totalStars}/30 Stars Earned · 10 Festive Boxes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close level selector"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-black/20 hover:bg-black/35 text-amber-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 gap-2.5">
          {LEVELS.map((lvl) => {
            const prog = progressMap[lvl.id];
            const isCurrent = lvl.id === currentLevelId;
            const isCompleted = prog?.completed;
            const stars = prog?.stars ?? 0;
            const isTingkat = Boolean(lvl.tiers && lvl.tiers.length > 1);

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  onSelectLevel(lvl.id);
                  onClose();
                }}
                className={`text-left p-3 rounded-2xl border-2 transition-all active:scale-[0.98] ${
                  isCurrent
                    ? 'bg-amber-50 border-amber-600 shadow-sm'
                    : isCompleted
                      ? 'bg-[#f4f9f1] border-emerald-600/45 hover:border-emerald-600'
                      : 'bg-white/80 border-[#d9be97] hover:border-[#a6723b]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold tabular-nums text-[#7c4820] flex items-center gap-1">
                    Order #{lvl.id}
                    {isTingkat && (
                      <Layers className="w-3 h-3 text-amber-700" aria-label="2-Tier Tingkat" />
                    )}
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= stars
                              ? 'fill-amber-400 text-amber-600'
                              : 'fill-stone-200 text-stone-400'
                          }`}
                        />
                      ))}
                    </span>
                  ) : isCurrent ? (
                    <span className="text-[10px] font-bold text-amber-700">
                      Active
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-[#8a6544]">
                      {lvl.rows}×{lvl.cols}
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-[#3f220d] leading-snug line-clamp-1">
                  {lvl.title}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#7c5634] tabular-nums">
                  <span>{isTingkat ? '2-Tier' : `${lvl.rows}×${lvl.cols}`}</span>
                  {prog?.bestScore ? (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 font-semibold text-amber-700">
                        <Sparkles className="w-2.5 h-2.5" />
                        {prog.bestScore}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>·</span>
                      <span>{lvl.solution.length} kuih</span>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

void Check;
