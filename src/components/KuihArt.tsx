import React, { useId } from 'react';
import { KUIH_CATALOG, getBoundingBox } from '../data/kuihData';
import { KuihType, Rotation } from '../types/game';

interface KuihArtProps {
  type: KuihType;
  rotation: Rotation;
  cellSize: number;
  className?: string;
  isGhost?: boolean;
  isHint?: boolean;
}

export const KuihArt: React.FC<KuihArtProps> = ({
  type,
  rotation,
  cellSize,
  className = '',
  isGhost = false,
  isHint = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const baseCells = KUIH_CATALOG[type].baseCells;
  const baseBox = getBoundingBox(baseCells);

  const isQuarterTurn = rotation === 90 || rotation === 270;
  const outerCols = isQuarterTurn ? baseBox.rows : baseBox.cols;
  const outerRows = isQuarterTurn ? baseBox.cols : baseBox.rows;

  const baseW = baseBox.cols * cellSize;
  const baseH = baseBox.rows * cellSize;
  const outerW = outerCols * cellSize;
  const outerH = outerRows * cellSize;

  const offsetLeft = (outerW - baseW) / 2;
  const offsetTop = (outerH - baseH) / 2;

  return (
    <div
      className={`relative pointer-events-none select-none ${className}`}
      style={{ width: outerW, height: outerH }}
    >
      <div
        className="absolute transition-transform duration-150 ease-out"
        style={{
          width: baseW,
          height: baseH,
          left: offsetLeft,
          top: offsetTop,
          transform: `rotate(${rotation}deg)`,
          opacity: isGhost ? 0.72 : isHint ? 0.55 : 1,
        }}
      >
        <KuihSvg type={type} uid={uid} />
      </div>
    </div>
  );
};

const KuihSvg: React.FC<{ type: KuihType; uid: string }> = ({ type, uid }) => {
  switch (type) {
    case 'lapis':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible drop-shadow-[0_4px_6px_rgba(68,30,10,0.28)]">
          <defs>
            <linearGradient id={`lapis-top-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff5d9e" />
              <stop offset="55%" stopColor="#e11d74" />
              <stop offset="100%" stopColor="#be125d" />
            </linearGradient>
            <linearGradient id={`lapis-sheen-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Subtle banana leaf liner */}
          <rect x="8" y="8" width="184" height="184" rx="22" fill="#2d6a3e" opacity="0.28" />
          {/* Side layered base showing pink & white stripes */}
          <rect x="12" y="18" width="176" height="170" rx="18" fill="#fff5f7" stroke="#9d174d" strokeWidth="2.5" />
          {/* Striped layered bevel along bottom & sides */}
          <path d="M 13 144 Q 100 150 187 144 L 187 156 Q 100 162 13 156 Z" fill="#f43f8e" />
          <path d="M 13 156 Q 100 162 187 156 L 187 166 Q 100 172 13 166 Z" fill="#fff1f5" />
          <path d="M 13 166 Q 100 172 187 166 L 187 176 Q 100 182 13 176 Z" fill="#db2777" />
          <path d="M 13 176 Q 100 182 187 176 L 187 182 C 187 186 182 188 175 188 L 25 188 C 18 188 13 186 13 182 Z" fill="#ffe4ec" />

          {/* Top cushion face */}
          <rect x="12" y="12" width="176" height="140" rx="18" fill={`url(#lapis-top-${uid})`} stroke="#9d174d" strokeWidth="2.2" />
          {/* Inner soft layer frame */}
          <rect x="22" y="22" width="156" height="120" rx="12" fill="none" stroke="#fbcfe8" strokeWidth="1.8" strokeOpacity="0.55" />
          {/* Subtle 4-quadrant score lines */}
          <line x1="100" y1="20" x2="100" y2="144" stroke="#9d174d" strokeWidth="1.5" strokeOpacity="0.28" strokeDasharray="5 4" />
          <line x1="20" y1="82" x2="180" y2="82" stroke="#9d174d" strokeWidth="1.5" strokeOpacity="0.28" strokeDasharray="5 4" />
          {/* Glossy steamed agar highlight */}
          <path d="M 26 24 C 70 18 130 18 172 24 C 178 26 178 48 164 52 C 122 44 68 48 28 54 C 20 48 20 26 26 24 Z" fill={`url(#lapis-sheen-${uid})`} />
          <ellipse cx="48" cy="36" rx="14" ry="5" fill="#ffffff" opacity="0.52" transform="rotate(-10 48 36)" />
        </svg>
      );

    case 'karipap':
      return (
        <svg viewBox="0 0 300 100" className="w-full h-full overflow-visible drop-shadow-[0_4px_6px_rgba(68,30,10,0.28)]">
          <defs>
            <linearGradient id={`kari-crust-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fcd34d" />
              <stop offset="55%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            <radialGradient id={`kari-spiral-${uid}`} cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
          </defs>
          {/* Paper doily / greaseproof base */}
          <rect x="6" y="12" width="288" height="76" rx="34" fill="#fef3c7" opacity="0.25" />
          {[0, 100, 200].map((xOff, i) => (
            <g key={i} transform={`translate(${xOff}, 0)`}>
              {/* Crescent body */}
              <path
                d="M 14 58 C 14 25, 44 14, 52 14 C 66 14, 90 28, 90 58 C 90 74, 72 84, 51 84 C 30 84, 14 74, 14 58 Z"
                fill={`url(#kari-crust-${uid})`}
                stroke="#78350f"
                strokeWidth="2.2"
              />
              {/* Crimped scalloped upper arch */}
              <path
                d="M 16 55 C 18 28, 42 16, 52 16 C 64 16, 86 28, 88 55"
                fill="none"
                stroke="#fde68a"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="2 7"
              />
              <path
                d="M 16 55 C 18 28, 42 16, 52 16 C 64 16, 86 28, 88 55"
                fill="none"
                stroke="#92400e"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeDasharray="2 7"
                strokeDashoffset="3.5"
              />
              {/* Flaky Pusing spiral rings */}
              <ellipse cx="51" cy="54" rx="26" ry="19" fill={`url(#kari-spiral-${uid})`} stroke="#92400e" strokeWidth="1.2" opacity="0.92" />
              <ellipse cx="51" cy="54" rx="18" ry="13" fill="none" stroke="#fef3c7" strokeWidth="2.1" opacity="0.72" />
              <ellipse cx="51" cy="54" rx="11" ry="8" fill="none" stroke="#b45309" strokeWidth="1.8" opacity="0.8" />
              <ellipse cx="51" cy="54" rx="5" ry="3.5" fill="#fef3c7" opacity="0.85" />
              {/* Crispy golden highlight */}
              <ellipse cx="39" cy="40" rx="8" ry="3.2" fill="#ffffff" opacity="0.45" transform="rotate(-18 39 40)" />
            </g>
          ))}
        </svg>
      );

    case 'ondeh':
      return (
        <svg viewBox="0 0 200 100" className="w-full h-full overflow-visible drop-shadow-[0_4px_6px_rgba(20,55,25,0.28)]">
          <defs>
            <radialGradient id={`ondeh-ball-${uid}`} cx="36%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="60%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#14532d" />
            </radialGradient>
          </defs>
          {/* Banana leaf boat */}
          <path
            d="M 12 42 C 12 20, 32 14, 100 14 C 168 14, 188 20, 188 42 L 188 64 C 188 82, 168 88, 100 88 C 32 88, 12 82, 12 64 Z"
            fill="#15803d"
            stroke="#052e16"
            strokeWidth="2"
          />
          <path d="M 20 50 L 180 50" stroke="#4ade80" strokeWidth="1.5" strokeOpacity="0.35" />

          {[52, 148].map((cx, i) => (
            <g key={i}>
              {/* Shadow under ball */}
              <ellipse cx={cx} cy="56" rx="34" ry="31" fill="#052e16" opacity="0.35" />
              {/* Pandan green glutinous sphere */}
              <circle cx={cx} cy="50" r="33" fill={`url(#ondeh-ball-${uid})`} stroke="#14532d" strokeWidth="2" />
              {/* Glossy pandan highlight */}
              <ellipse cx={cx - 11} cy="34" rx="10" ry="5.5" fill="#bbf7d0" opacity="0.55" transform={`rotate(-25 ${cx - 11} 34)`} />
              {/* Snowy grated coconut shreds */}
              <g stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" fill="none" opacity="0.95">
                <path d={`M ${cx - 18} 36 Q ${cx - 12} 31 ${cx - 7} 36`} />
                <path d={`M ${cx + 4} 28 Q ${cx + 11} 26 ${cx + 15} 32`} />
                <path d={`M ${cx - 22} 52 Q ${cx - 15} 56 ${cx - 10} 50`} />
                <path d={`M ${cx - 3} 45 Q ${cx + 5} 40 ${cx + 11} 47`} />
                <path d={`M ${cx + 13} 52 Q ${cx + 22} 49 ${cx + 24} 57`} />
                <path d={`M ${cx - 16} 66 Q ${cx - 8} 63 ${cx - 4} 69`} />
                <path d={`M ${cx + 4} 64 Q ${cx + 12} 69 ${cx + 18} 63`} />
                <path d={`M ${cx - 26} 44 L ${cx - 20} 41`} />
                <path d={`M ${cx + 19} 39 L ${cx + 25} 43`} />
                <path d={`M ${cx - 4} 58 L ${cx + 3} 59`} />
              </g>
              {/* Extra fine coconut flecks */}
              <circle cx={cx - 8} cy="29" r="1.8" fill="#ffffff" />
              <circle cx={cx + 9} cy="39" r="1.7" fill="#ffffff" />
              <circle cx={cx - 12} cy="59" r="1.8" fill="#ffffff" />
              <circle cx={cx + 2} cy="71" r="1.6" fill="#ffffff" />
            </g>
          ))}
        </svg>
      );

    case 'tart':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible drop-shadow-[0_4px_6px_rgba(75,40,8,0.28)]">
          <defs>
            <linearGradient id={`tart-pastry-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#a16207" />
            </linearGradient>
            <radialGradient id={`tart-jam-${uid}`} cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="55%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </radialGradient>
          </defs>
          {/* L-shape connected golden buttery tray liner */}
          <path
            d="M 14 14 L 86 14 L 86 114 L 186 114 L 186 186 L 14 186 Z"
            fill="#fef3c7"
            opacity="0.3"
            stroke="#b45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {[
            [50, 50],
            [50, 150],
            [150, 150],
          ].map(([cx, cy], i) => (
            <g key={i}>
              {/* Buttery golden tart base */}
              <rect
                x={cx - 38}
                y={cy - 36}
                width="76"
                height="72"
                rx="18"
                fill={`url(#tart-pastry-${uid})`}
                stroke="#854d0e"
                strokeWidth="2.2"
              />
              {/* Ridged golden crust edge */}
              <rect
                x={cx - 32}
                y={cy - 30}
                width="64"
                height="60"
                rx="14"
                fill="none"
                stroke="#fef9c3"
                strokeWidth="2"
                strokeDasharray="5 4"
                opacity="0.85"
              />
              {/* Glossy pineapple jam rosette */}
              <circle cx={cx} cy={cy} r="22" fill={`url(#tart-jam-${uid})`} stroke="#78350f" strokeWidth="1.6" />
              {/* Jam spiral & pastry lattice */}
              <path
                d={`M ${cx - 12} ${cy - 4} Q ${cx} ${cy - 14} ${cx + 12} ${cy - 4} M ${cx - 10} ${cy + 7} Q ${cx} ${cy + 14} ${cx + 10} ${cy + 7}`}
                fill="none"
                stroke="#fde68a"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d={`M ${cx - 14} ${cy - 14} L ${cx + 14} ${cy + 14} M ${cx + 14} ${cy - 14} L ${cx - 14} ${cy + 14}`}
                stroke="#fef08a"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              {/* Glossy jam glint */}
              <ellipse cx={cx - 7} cy={cy - 8} rx="5.5" ry="2.8" fill="#ffffff" opacity="0.65" transform={`rotate(-25 ${cx - 7} ${cy - 8})`} />
            </g>
          ))}
        </svg>
      );

    case 'serimuka':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full overflow-visible drop-shadow-[0_4px_6px_rgba(12,55,34,0.28)]">
          <defs>
            <linearGradient id={`seri-pandan-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="55%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          {/* Glutinous rice base (T-shape bevel) */}
          <path
            d="M 14 22 L 286 22 L 286 92 C 286 98 280 102 272 102 L 194 102 L 194 176 C 194 184 188 188 180 188 L 120 188 C 112 188 106 184 106 176 L 106 102 L 28 102 C 20 102 14 98 14 92 Z"
            fill="#f8fafc"
            stroke="#065f46"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Subtle glutinous rice grain texture + butterfly-pea indigo swirl along bottom rim */}
          <path
            d="M 18 82 L 104 82 L 104 96 L 24 96 Z M 196 82 L 282 82 L 282 96 L 196 96 Z M 112 164 L 188 164 L 188 182 L 112 182 Z"
            fill="#e2e8f0"
          />
          <circle cx="42" cy="90" r="2.2" fill="#818cf8" opacity="0.6" />
          <circle cx="76" cy="88" r="2.5" fill="#6366f1" opacity="0.55" />
          <circle cx="222" cy="89" r="2.3" fill="#818cf8" opacity="0.6" />
          <circle cx="258" cy="88" r="2.1" fill="#6366f1" opacity="0.55" />
          <circle cx="136" cy="175" r="2.4" fill="#818cf8" opacity="0.6" />
          <circle cx="164" cy="174" r="2.2" fill="#6366f1" opacity="0.55" />

          {/* Rich emerald pandan custard top layer */}
          <path
            d="M 14 24 C 14 15 20 12 28 12 L 272 12 C 280 12 286 15 286 24 L 286 76 C 286 82 280 86 272 86 L 194 86 L 194 156 C 194 164 188 168 180 168 L 120 168 C 112 168 106 164 106 156 L 106 86 L 28 86 C 20 86 14 82 14 76 Z"
            fill={`url(#seri-pandan-${uid})`}
            stroke="#065f46"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Inner glossy custard shine */}
          <path
            d="M 28 24 L 270 24 C 274 24 274 34 260 36 L 34 38 C 24 38 24 24 28 24 Z"
            fill="#ffffff"
            opacity="0.34"
          />
          <ellipse cx="64" cy="30" rx="16" ry="4" fill="#ffffff" opacity="0.5" />
          {/* Gentle score marks showing the 4 squares */}
          <line x1="104" y1="20" x2="104" y2="82" stroke="#065f46" strokeWidth="1.4" strokeOpacity="0.22" strokeDasharray="4 4" />
          <line x1="196" y1="20" x2="196" y2="82" stroke="#065f46" strokeWidth="1.4" strokeOpacity="0.22" strokeDasharray="4 4" />
          <line x1="114" y1="88" x2="186" y2="88" stroke="#065f46" strokeWidth="1.4" strokeOpacity="0.22" strokeDasharray="4 4" />
        </svg>
      );

    case 'ketupat':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible drop-shadow-[0_4px_6px_rgba(35,55,10,0.28)]">
          <defs>
            <linearGradient id={`ketu-leaf-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#bef264" />
              <stop offset="55%" stopColor="#65a30d" />
              <stop offset="100%" stopColor="#3f6212" />
            </linearGradient>
          </defs>
          {/* Protruding woven palm-leaf ribbon tails */}
          <path d="M 50 6 L 44 18 L 56 18 Z" fill="#84cc16" stroke="#365314" strokeWidth="1.5" />
          <path d="M 46 86 L 54 86 L 52 96 L 44 94 Z" fill="#65a30d" stroke="#365314" strokeWidth="1.5" />
          <path d="M 86 48 L 95 52 L 86 56 Z" fill="#84cc16" stroke="#365314" strokeWidth="1.5" />

          {/* Diamond ketupat body */}
          <path
            d="M 50 12 L 88 50 L 50 88 L 12 50 Z"
            fill={`url(#ketu-leaf-${uid})`}
            stroke="#365314"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Woven criss-cross palm ribbon bands */}
          <path d="M 31 31 L 69 69 M 69 31 L 31 69" stroke="#ecfccb" strokeWidth="6" strokeOpacity="0.45" />
          <path d="M 31 31 L 69 69 M 69 31 L 31 69" stroke="#365314" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M 40 22 L 78 60 M 22 40 L 60 78" stroke="#365314" strokeWidth="1.3" strokeOpacity="0.45" />
          <path d="M 60 22 L 22 60 M 78 40 L 40 78" stroke="#365314" strokeWidth="1.3" strokeOpacity="0.45" />
          {/* Glossy leaf sheen */}
          <ellipse cx="44" cy="34" rx="9" ry="3.5" fill="#ffffff" opacity="0.45" transform="rotate(-35 44 34)" />
        </svg>
      );
  }
};
