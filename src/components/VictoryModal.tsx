import React from 'react';
import { ArrowRight, Check, RotateCcw, Sparkles, Star } from 'lucide-react';
import { LevelConfig, StarBreakdown } from '../types/game';

interface VictoryModalProps {
  isOpen: boolean;
  level: LevelConfig;
  score: number;
  matchCount: number;
  stars: number;
  starBreakdown: StarBreakdown;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  level,
  score,
  matchCount,
  stars,
  starBreakdown,
  hasNextLevel,
  onNextLevel,
  onReplay,
}) => {
  if (!isOpen) return null;

  const objectives = [
    { label: 'Pack 100% of the box', met: starBreakdown.packed },
    { label: 'Trigger a Flavor Match combo', met: starBreakdown.flavorMatch },
    { label: 'Finish without using a Hint', met: starBreakdown.noHints },
  ];

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-[360px] rounded-3xl bg-[#fcf6eb] border-2 border-[#7b4922] shadow-2xl overflow-hidden text-center">
        <div className="bg-teak-wood px-5 py-4 text-amber-50 border-b border-[#4a260f]">
          <p className="text-xs font-semibold text-amber-300 tracking-wide truncate">
            {level.orderTitle}
          </p>
          <h2 className="font-display text-2xl font-bold mt-0.5 text-white">
            Siap! Ready to Serve
          </h2>
          <div className="flex items-center justify-center gap-1.5 mt-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-7 h-7 transition-transform ${
                  s <= stars
                    ? 'fill-amber-400 text-amber-200 drop-shadow-[0_2px_6px_rgba(251,191,36,0.65)] scale-105'
                    : 'fill-black/25 text-amber-200/35'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="p-4">
          {/* 3-Star Challenge Checklist */}
          <div className="rounded-2xl bg-[#f5e9d3] border border-[#d6b384]/70 p-2.5 mb-3.5 text-left space-y-1.5">
            {objectives.map((obj, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-xs font-medium"
              >
                <span
                  className={
                    obj.met ? 'text-emerald-950 font-semibold' : 'text-[#876240]'
                  }
                >
                  {obj.label}
                </span>
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-full ${
                    obj.met
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#e3cfa9] text-[#8b6642]'
                  }`}
                >
                  {obj.met ? (
                    <Check className="w-3 h-3" strokeWidth={3} />
                  ) : (
                    <Star className="w-3 h-3" />
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <div className="rounded-2xl bg-[#f3e5cd] border border-[#d6b384]/70 py-2.5 px-2">
              <div className="text-[11px] font-semibold text-[#7b4e26]">
                Order Score
              </div>
              <div className="text-xl font-bold tabular-nums text-[#3f220d]">
                {score}
              </div>
            </div>
            <div className="rounded-2xl bg-amber-50 border border-amber-300/80 py-2.5 px-2">
              <div className="text-[11px] font-semibold text-amber-800 flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3" />
                Flavor Matches
              </div>
              <div className="text-xl font-bold tabular-nums text-amber-900">
                {matchCount}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {hasNextLevel ? (
              <button
                type="button"
                onClick={onNextLevel}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white font-semibold text-sm shadow-md transition-all whitespace-nowrap"
              >
                <span>Next Level</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="rounded-xl bg-amber-100/90 border border-amber-300 px-3 py-2.5 text-xs font-semibold text-amber-950">
                All 10 Customer Orders Mastered!
              </div>
            )}

            <button
              type="button"
              onClick={onReplay}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-[#efe0c5] hover:bg-[#e5d1af] active:scale-[0.98] text-[#543013] font-semibold text-sm transition-all whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Pack Again</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
