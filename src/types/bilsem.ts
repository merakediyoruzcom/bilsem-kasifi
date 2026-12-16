export type Grade = 1 | 2 | 3;

export type QuestionCategory =
  | 'matrix'
  | 'pattern'
  | 'analogy'
  | 'cubes'
  | 'folding'
  | 'odd_one_out'
  | 'memory';

export type ShapeKind = 'circle' | 'square' | 'triangle' | 'diamond' | 'star' | 'hex';
export type ColorKey = 'indigo' | 'coral' | 'emerald' | 'amber' | 'sky' | 'violet';
export type FillStyle = 'solid' | 'outline' | 'striped';
export type SizeKey = 'sm' | 'md' | 'lg';

export interface ShapeCell {
  kind: 'shape';
  shape: ShapeKind;
  color: ColorKey;
  fill: FillStyle;
  rotation: number; // 0, 90, 180, 270
  size: SizeKey;
  count: 1 | 2 | 3;
  innerDot?: boolean;
}

export interface FoldingOptionVisual {
  kind: 'folding_result';
  /** 4x4 grid of holes: 'none' | 'circle' | 'square' | 'diamond' */
  grid: Array<Array<'none' | 'circle' | 'square' | 'diamond'>>;
  paperColor: ColorKey;
}

export interface MemoryGridVisual {
  kind: 'memory_grid';
  size: 2 | 3;
  cells: Array<{ shape: ShapeKind; color: ColorKey }>;
}

export interface NumberBadgeVisual {
  kind: 'number_badge';
  value: number;
}

export type OptionVisual =
  | ShapeCell
  | FoldingOptionVisual
  | MemoryGridVisual
  | NumberBadgeVisual;

export type QuestionStimulus =
  | {
      type: 'matrix';
      size: 2 | 3;
      cells: Array<ShapeCell | null>; // last cell is null (?)
    }
  | {
      type: 'pattern';
      items: ShapeCell[];
    }
  | {
      type: 'analogy';
      a: ShapeCell;
      b: ShapeCell;
      c: ShapeCell;
    }
  | {
      type: 'cubes';
      /** List of [x, y, z] unit cube positions (z >= 0) */
      blocks: Array<[number, number, number]>;
      cubeColor: ColorKey;
    }
  | {
      type: 'folding';
      foldAxis: 'vertical' | 'horizontal' | 'both';
      paperColor: ColorKey;
      /** Punched holes shown on the folded sheet (normalized 0..3 coords in active quadrant) */
      punches: Array<{ r: number; c: number; hole: 'circle' | 'square' | 'diamond' }>;
    }
  | {
      type: 'odd_one_out';
      /** In odd_one_out, the options themselves are the items to compare */
      instructionNote: string;
    }
  | {
      type: 'memory';
      target: MemoryGridVisual;
      durationSec: number;
    };

export interface QuestionOption {
  label: string; // A, B, C, D, E, F
  visual: OptionVisual;
}

export interface Question {
  id: string;
  category: QuestionCategory;
  grade: Grade;
  prompt: string;
  spokenPrompt: string;
  hint: string;
  explanation: string;
  stimulus: QuestionStimulus;
  options: QuestionOption[];
  correctIndex: number;
}

export interface CategoryMeta {
  id: QuestionCategory;
  title: string;
  shortTitle: string;
  description: string;
  emoji: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export interface CategoryStat {
  solved: number;
  correct: number;
}

export interface ExamResult {
  id: string;
  dateIso: string;
  grade: Grade;
  totalQuestions: number;
  correctCount: number;
  scaledScore60: number;
  durationSec: number;
  passedMentalCutoff: boolean;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
}

export interface UserProgress {
  name: string;
  avatar: string;
  grade: Grade;
  stars: number;
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  currentRunStreak: number;
  bestRunStreak: number;
  totalSolved: number;
  totalCorrect: number;
  soundEnabled: boolean;
  autoReadAloud: boolean;
  categoryStats: Record<QuestionCategory, CategoryStat>;
  badges: string[];
  examHistory: ExamResult[];
}
