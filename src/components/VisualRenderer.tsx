import React from 'react';
import type {
  ColorKey,
  FoldingOptionVisual,
  MemoryGridVisual,
  OptionVisual,
  QuestionStimulus,
  ShapeCell,
  ShapeKind,
} from '../types/bilsem';

const COLOR_MAP: Record<ColorKey, { main: string; light: string; dark: string; softBg: string }> = {
  indigo: { main: '#4F46E5', light: '#818CF8', dark: '#3730A3', softBg: '#EEF2FF' },
  coral: { main: '#F43F5E', light: '#FB7185', dark: '#BE123C', softBg: '#FFF1F2' },
  emerald: { main: '#10B981', light: '#34D399', dark: '#047857', softBg: '#ECFDF5' },
  amber: { main: '#F59E0B', light: '#FBBF24', dark: '#B45309', softBg: '#FFFBEB' },
  sky: { main: '#0EA5E9', light: '#38BDF8', dark: '#0369A1', softBg: '#F0F9FF' },
  violet: { main: '#8B5CF6', light: '#A78BFA', dark: '#6D28D9', softBg: '#F5F3FF' },
};

function renderSingleShapeSvg(
  shape: ShapeKind,
  color: ColorKey,
  fill: 'solid' | 'outline' | 'striped',
  rotation: number,
  innerDot?: boolean,
  patternId?: string
) {
  const palette = COLOR_MAP[color];
  const fillVal =
    fill === 'solid' ? palette.main : fill === 'outline' ? '#FFFFFF' : `url(#${patternId})`;
  const strokeVal = palette.dark;
  const strokeW = fill === 'outline' ? 5 : 3;

  let geom: React.ReactNode;
  switch (shape) {
    case 'circle':
      geom = <circle cx="50" cy="50" r="34" fill={fillVal} stroke={strokeVal} strokeWidth={strokeW} />;
      break;
    case 'square':
      geom = (
        <rect
          x="18"
          y="18"
          width="64"
          height="64"
          rx="10"
          fill={fillVal}
          stroke={strokeVal}
          strokeWidth={strokeW}
        />
      );
      break;
    case 'triangle':
      geom = (
        <polygon
          points="50,14 86,82 14,82"
          strokeLinejoin="round"
          fill={fillVal}
          stroke={strokeVal}
          strokeWidth={strokeW}
        />
      );
      break;
    case 'diamond':
      geom = (
        <polygon
          points="50,12 86,50 50,88 14,50"
          strokeLinejoin="round"
          fill={fillVal}
          stroke={strokeVal}
          strokeWidth={strokeW}
        />
      );
      break;
    case 'hex':
      geom = (
        <polygon
          points="50,14 82,32 82,68 50,86 18,68 18,32"
          strokeLinejoin="round"
          fill={fillVal}
          stroke={strokeVal}
          strokeWidth={strokeW}
        />
      );
      break;
    case 'star':
      geom = (
        <polygon
          points="50,12 60,37 87,39 66,57 73,84 50,69 27,84 34,57 13,39 40,37"
          strokeLinejoin="round"
          fill={fillVal}
          stroke={strokeVal}
          strokeWidth={strokeW}
        />
      );
      break;
  }

  return (
    <g transform={`rotate(${rotation} 50 50)`}>
      {geom}
      {innerDot && (
        <circle
          cx="50"
          cy="52"
          r="9"
          fill={fill === 'outline' ? palette.main : '#FFFFFF'}
          stroke={palette.dark}
          strokeWidth="2"
        />
      )}
    </g>
  );
}

export const ShapeCellView: React.FC<{ cell: ShapeCell; sizePx?: number }> = ({
  cell,
  sizePx = 72,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const palette = COLOR_MAP[cell.color];
  const scale = cell.size === 'sm' ? 0.72 : cell.size === 'lg' ? 1.0 : 0.88;

  const positions: Array<[number, number, number]> =
    cell.count === 1
      ? [[0, 0, scale]]
      : cell.count === 2
        ? [
            [-24, 0, 0.52],
            [24, 0, 0.52],
          ]
        : [
            [0, -22, 0.44],
            [-24, 20, 0.44],
            [24, 20, 0.44],
          ];

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 100 100"
      className="select-none overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`stripe-${uid}`}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="10" height="10" fill={palette.softBg} />
          <line x1="0" y1="0" x2="0" y2="10" stroke={palette.main} strokeWidth="5" />
        </pattern>
      </defs>
      {positions.map(([dx, dy, sc], idx) => (
        <g
          key={idx}
          transform={`translate(${50 + dx} ${50 + dy}) scale(${sc}) translate(-50 -50)`}
        >
          {renderSingleShapeSvg(
            cell.shape,
            cell.color,
            cell.fill,
            cell.rotation,
            cell.innerDot,
            `stripe-${uid}`
          )}
        </g>
      ))}
    </svg>
  );
};

/* ========================= ISOMETRIC 3D CUBES ========================= */
const IsometricCubesView: React.FC<{
  blocks: Array<[number, number, number]>;
  cubeColor: ColorKey;
}> = ({ blocks, cubeColor }) => {
  const palette = COLOR_MAP[cubeColor];
  // Sort painter's algorithm: back-to-front (x + y ascending, then z ascending)
  const sorted = [...blocks].sort((a, b) => {
    const depthA = a[0] + a[1];
    const depthB = b[0] + b[1];
    if (depthA !== depthB) return depthA - depthB;
    return a[2] - b[2];
  });

  const dx = 28;
  const dy = 15;
  const dz = 28;

  const project = (x: number, y: number, z: number) => {
    const px = (x - y) * dx;
    const py = (x + y) * dy - z * dz;
    return { px, py };
  };

  // Compute bounding box to auto-center cleanly
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const [x, y, z] of sorted) {
    const { px, py } = project(x, y, z);
    minX = Math.min(minX, px - dx - 4);
    maxX = Math.max(maxX, px + dx + 4);
    minY = Math.min(minY, py - dy - 4);
    maxY = Math.max(maxY, py + dy + dz + 4);
  }

  const width = Math.max(140, maxX - minX + 20);
  const height = Math.max(130, maxY - minY + 20);
  const viewBox = `${minX - 10} ${minY - 10} ${width} ${height}`;

  return (
    <svg
      viewBox={viewBox}
      className="h-52 w-full max-w-[320px] select-none drop-shadow-sm"
      aria-label="3 boyutlu küp yapısı"
    >
      {sorted.map(([x, y, z], idx) => {
        const { px, py } = project(x, y, z);
        const topPts = `${px},${py - dy} ${px + dx},${py} ${px},${py + dy} ${px - dx},${py}`;
        const leftPts = `${px - dx},${py} ${px},${py + dy} ${px},${py + dy + dz} ${px - dx},${py + dz}`;
        const rightPts = `${px + dx},${py} ${px},${py + dy} ${px},${py + dy + dz} ${px + dx},${py + dz}`;
        return (
          <g key={idx}>
            <polygon points={topPts} fill={palette.light} stroke={palette.dark} strokeWidth="2" strokeLinejoin="round" />
            <polygon points={leftPts} fill={palette.main} stroke={palette.dark} strokeWidth="2" strokeLinejoin="round" />
            <polygon points={rightPts} fill={palette.dark} stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" opacity="0.92" />
          </g>
        );
      })}
    </svg>
  );
};

/* ========================= PAPER FOLDING ========================= */
function renderHole(hole: 'none' | 'circle' | 'square' | 'diamond', cx: number, cy: number, r: number) {
  if (hole === 'none') return null;
  if (hole === 'circle') {
    return <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#334155" strokeWidth="2" />;
  }
  if (hole === 'square') {
    return (
      <rect
        x={cx - r}
        y={cy - r}
        width={r * 2}
        height={r * 2}
        rx="2"
        fill="#FFFFFF"
        stroke="#334155"
        strokeWidth="2"
      />
    );
  }
  return (
    <polygon
      points={`${cx},${cy - r * 1.15} ${cx + r * 1.15},${cy} ${cx},${cy + r * 1.15} ${cx - r * 1.15},${cy}`}
      fill="#FFFFFF"
      stroke="#334155"
      strokeWidth="2"
    />
  );
}

const FoldingResultView: React.FC<{ visual: FoldingOptionVisual; sizePx?: number }> = ({
  visual,
  sizePx = 86,
}) => {
  const palette = COLOR_MAP[visual.paperColor];
  return (
    <svg width={sizePx} height={sizePx} viewBox="0 0 100 100" className="select-none">
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        rx="8"
        fill={palette.light}
        stroke={palette.dark}
        strokeWidth="3"
      />
      <line x1="50" y1="6" x2="50" y2="94" stroke={palette.dark} strokeWidth="1.2" strokeDasharray="4 4" opacity="0.45" />
      <line x1="6" y1="50" x2="94" y2="50" stroke={palette.dark} strokeWidth="1.2" strokeDasharray="4 4" opacity="0.45" />
      {visual.grid.map((row, r) =>
        row.map((hole, c) => (
          <React.Fragment key={`${r}-${c}`}>
            {renderHole(hole, 17 + c * 22, 17 + r * 22, 6.5)}
          </React.Fragment>
        ))
      )}
    </svg>
  );
};

const FoldingStimulusView: React.FC<{
  foldAxis: 'vertical' | 'horizontal' | 'both';
  paperColor: ColorKey;
  punches: Array<{ r: number; c: number; hole: 'circle' | 'square' | 'diamond' }>;
}> = ({ foldAxis, paperColor, punches }) => {
  const palette = COLOR_MAP[paperColor];
  const stepLabel =
    foldAxis === 'vertical'
      ? 'Sağdan Sola Katla'
      : foldAxis === 'horizontal'
        ? 'Alttan Üste Katla'
        : 'Dörde Katla (Yatay + Dikey)';

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
      {/* Step 1: Full paper with fold lines */}
      <div className="flex flex-col items-center gap-1.5">
        <svg width="108" height="108" viewBox="0 0 100 100">
          <rect x="8" y="8" width="84" height="84" rx="8" fill={palette.light} stroke={palette.dark} strokeWidth="3" />
          {(foldAxis === 'vertical' || foldAxis === 'both') && (
            <line x1="50" y1="4" x2="50" y2="96" stroke="#0F172A" strokeWidth="2.5" strokeDasharray="5 4" />
          )}
          {(foldAxis === 'horizontal' || foldAxis === 'both') && (
            <line x1="4" y1="50" x2="96" y2="50" stroke="#0F172A" strokeWidth="2.5" strokeDasharray="5 4" />
          )}
        </svg>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
          1. {stepLabel}
        </span>
      </div>

      <span className="text-2xl font-black text-indigo-400">→</span>

      {/* Step 2: Folded paper with punched holes */}
      <div className="flex flex-col items-center gap-1.5">
        <svg width="108" height="108" viewBox="0 0 100 100">
          {/* Ghost unfolded outline */}
          <rect
            x="6"
            y="6"
            width="88"
            height="88"
            rx="8"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          {/* Active folded region */}
          <rect
            x="6"
            y="6"
            width={foldAxis === 'horizontal' ? 88 : 44}
            height={foldAxis === 'vertical' ? 88 : 44}
            rx="6"
            fill={palette.main}
            stroke={palette.dark}
            strokeWidth="3"
          />
          {punches.map((p, idx) => (
            <React.Fragment key={idx}>
              {renderHole(p.hole, 17 + p.c * 22, 17 + p.r * 22, 6.8)}
            </React.Fragment>
          ))}
        </svg>
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
          2. Delik Aç
        </span>
      </div>

      <span className="text-2xl font-black text-indigo-400">→</span>

      <div className="flex flex-col items-center gap-1.5">
        <div className="flex h-[108px] w-[108px] items-center justify-center rounded-2xl border-3 border-dashed border-indigo-300 bg-indigo-50/70 text-4xl font-black text-indigo-500">
          ?
        </div>
        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
          3. Geri Aç!
        </span>
      </div>
    </div>
  );
};

/* ========================= MEMORY GRID ========================= */
export const MemoryGridView: React.FC<{ visual: MemoryGridVisual; sizePx?: number }> = ({
  visual,
  sizePx = 92,
}) => {
  const cellSize = visual.size === 2 ? 42 : 28;
  return (
    <div
      className="grid gap-1.5 rounded-xl border-2 border-slate-200 bg-slate-50 p-1.5"
      style={{
        gridTemplateColumns: `repeat(${visual.size}, minmax(0, 1fr))`,
        width: sizePx,
        height: sizePx,
      }}
    >
      {visual.cells.map((c, idx) => (
        <div
          key={idx}
          className="flex items-center justify-center rounded-md bg-white shadow-xs"
        >
          <ShapeCellView
            cell={{
              kind: 'shape',
              shape: c.shape,
              color: c.color,
              fill: 'solid',
              rotation: 0,
              size: 'lg',
              count: 1,
            }}
            sizePx={cellSize}
          />
        </div>
      ))}
    </div>
  );
};

/* ========================= OPTION RENDERER ========================= */
export const OptionVisualRenderer: React.FC<{ visual: OptionVisual }> = ({ visual }) => {
  switch (visual.kind) {
    case 'shape':
      return <ShapeCellView cell={visual} sizePx={76} />;
    case 'folding_result':
      return <FoldingResultView visual={visual} sizePx={86} />;
    case 'memory_grid':
      return <MemoryGridView visual={visual} sizePx={96} />;
    case 'number_badge':
      return (
        <span className="font-display text-4xl font-bold text-indigo-700">
          {visual.value}
        </span>
      );
  }
};

/* ========================= STIMULUS RENDERER ========================= */
export const StimulusRenderer: React.FC<{
  stimulus: QuestionStimulus;
  memoryHidden?: boolean;
  memorySecondsLeft?: number;
}> = ({ stimulus, memoryHidden = false, memorySecondsLeft = 0 }) => {
  switch (stimulus.type) {
    case 'matrix': {
      const colsClass = stimulus.size === 2 ? 'grid-cols-2 max-w-[230px]' : 'grid-cols-3 max-w-[330px]';
      return (
        <div className={`mx-auto grid ${colsClass} gap-2.5 rounded-3xl border-2 border-indigo-100 bg-indigo-50/50 p-3.5 shadow-inner`}>
          {stimulus.cells.map((cell, idx) => (
            <div
              key={idx}
              className={`flex aspect-square items-center justify-center rounded-2xl border-2 ${
                cell
                  ? 'border-slate-200 bg-white shadow-xs'
                  : 'border-dashed border-indigo-400 bg-indigo-100/70'
              }`}
            >
              {cell ? (
                <ShapeCellView cell={cell} sizePx={stimulus.size === 2 ? 78 : 68} />
              ) : (
                <span className="font-display text-4xl font-bold text-indigo-600">?</span>
              )}
            </div>
          ))}
        </div>
      );
    }

    case 'pattern':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {stimulus.items.map((item, idx) => (
            <React.Fragment key={idx}>
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white shadow-xs sm:h-22 sm:w-22">
                <ShapeCellView cell={item} sizePx={68} />
              </div>
              <span className="text-lg font-black text-slate-300">→</span>
            </React.Fragment>
          ))}
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-3 border-dashed border-violet-400 bg-violet-50 font-display text-4xl font-bold text-violet-600 sm:h-22 sm:w-22">
            ?
          </div>
        </div>
      );

    case 'analogy':
      return (
        <div className="flex flex-col items-center gap-3.5">
          <div className="flex items-center gap-3 rounded-2xl border border-sky-100 bg-sky-50/50 px-4 py-3">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white">
              <ShapeCellView cell={stimulus.a} sizePx={68} />
            </div>
            <span className="text-2xl font-black text-sky-500">→</span>
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white">
              <ShapeCellView cell={stimulus.b} sizePx={68} />
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 px-4 py-3">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white">
              <ShapeCellView cell={stimulus.c} sizePx={68} />
            </div>
            <span className="text-2xl font-black text-indigo-500">→</span>
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-3 border-dashed border-indigo-400 bg-white font-display text-4xl font-bold text-indigo-600">
              ?
            </div>
          </div>
        </div>
      );

    case 'cubes':
      return (
        <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-emerald-100 bg-gradient-to-b from-emerald-50/60 to-white px-6 py-4">
          <IsometricCubesView blocks={stimulus.blocks} cubeColor={stimulus.cubeColor} />
        </div>
      );

    case 'folding':
      return (
        <FoldingStimulusView
          foldAxis={stimulus.foldAxis}
          paperColor={stimulus.paperColor}
          punches={stimulus.punches}
        />
      );

    case 'odd_one_out':
      return (
        <div className="mx-auto flex max-w-md items-center justify-center gap-3 rounded-2xl border-2 border-rose-100 bg-rose-50/60 px-5 py-4 text-center">
          <span className="text-3xl">🔍</span>
          <p className="text-base font-bold text-rose-800">{stimulus.instructionNote}</p>
        </div>
      );

    case 'memory':
      return (
        <div className="flex flex-col items-center gap-3">
          {!memoryHidden ? (
            <>
              <div className="flex items-center gap-2 rounded-full bg-teal-100 px-4 py-1 text-sm font-extrabold text-teal-800">
                <span>👀 Aklında Tut!</span>
                <span className="rounded-full bg-teal-600 px-2 py-0.5 text-white">
                  {memorySecondsLeft} sn
                </span>
              </div>
              <MemoryGridView visual={stimulus.target} sizePx={stimulus.target.size === 2 ? 156 : 186} />
            </>
          ) : (
            <div className="flex h-40 w-56 flex-col items-center justify-center gap-2 rounded-3xl border-3 border-dashed border-teal-300 bg-teal-50/70 p-4 text-center animate-pop">
              <span className="text-4xl">🧠</span>
              <p className="font-display text-lg font-bold text-teal-800">Tablo Gizlendi!</p>
              <p className="text-xs font-semibold text-teal-600">
                Aşağıdan birebir aynısını seç.
              </p>
            </div>
          )}
        </div>
      );
  }
};
