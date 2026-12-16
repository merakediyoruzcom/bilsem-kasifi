import type { BadgeDef, ExamResult, Grade, QuestionCategory, UserProgress } from '../types/bilsem';

const STORAGE_KEY = 'bilsem_kasifi_progress_v1';

export const AVATAR_OPTIONS = ['🦊', '🦉', '🐼', '🦁', '🦄', '🚀', '🤖', '🐬'];

export const BADGE_DEFS: BadgeDef[] = [
  {
    id: 'first_step',
    title: 'İlk Adım',
    description: 'İlk sorunu başarıyla çözdün!',
    emoji: '🌱',
    color: 'from-emerald-400 to-teal-500',
  },
  {
    id: 'streak_5',
    title: '5’te 5 Seri',
    description: 'Üst üste 5 soruyu doğru bildin!',
    emoji: '🔥',
    color: 'from-orange-400 to-rose-500',
  },
  {
    id: 'matrix_master',
    title: 'Matris Ustası',
    description: '5 Matris sorusunu doğru çözdün!',
    emoji: '🧩',
    color: 'from-indigo-400 to-violet-500',
  },
  {
    id: 'cube_architect',
    title: 'Küp Mimarı',
    description: '5 Küp Sayma sorusunu doğru çözdün!',
    emoji: '🧊',
    color: 'from-sky-400 to-blue-600',
  },
  {
    id: 'memory_champ',
    title: 'Hafıza Şampiyonu',
    description: '5 Görsel Hafıza sorusunu doğru çözdün!',
    emoji: '🧠',
    color: 'from-teal-400 to-emerald-600',
  },
  {
    id: 'star_collector',
    title: 'Yıldız Avcısı',
    description: 'Toplam 50 yıldıza ulaştın!',
    emoji: '⭐',
    color: 'from-amber-400 to-yellow-500',
  },
  {
    id: 'exam_hero',
    title: 'Tablet Sınavı Kahramanı',
    description: 'İlk BİLSEM Tablet Sınavını tamamladın!',
    emoji: '🏆',
    color: 'from-purple-500 to-indigo-600',
  },
  {
    id: 'cutoff_beater',
    title: 'Baraj Aşan Kaşif',
    description: 'Tablet sınavında MEB Genel Zihinsel barajını geçtin!',
    emoji: '🚀',
    color: 'from-pink-500 to-rose-600',
  },
];

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createDefaultProgress(): UserProgress {
  return {
    name: 'Küçük Kaşif',
    avatar: '🦊',
    grade: 2,
    stars: 0,
    xp: 0,
    level: 1,
    streakDays: 1,
    lastActiveDate: todayStr(),
    currentRunStreak: 0,
    bestRunStreak: 0,
    totalSolved: 0,
    totalCorrect: 0,
    soundEnabled: true,
    autoReadAloud: false,
    categoryStats: {
      matrix: { solved: 0, correct: 0 },
      pattern: { solved: 0, correct: 0 },
      analogy: { solved: 0, correct: 0 },
      cubes: { solved: 0, correct: 0 },
      folding: { solved: 0, correct: 0 },
      odd_one_out: { solved: 0, correct: 0 },
      memory: { solved: 0, correct: 0 },
    },
    badges: [],
    examHistory: [],
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const def = createDefaultProgress();
    const merged: UserProgress = {
      ...def,
      ...parsed,
      categoryStats: {
        ...def.categoryStats,
        ...(parsed.categoryStats ?? {}),
      },
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    };
    return updateDailyStreak(merged);
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(p: UserProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // storage quota or private mode
  }
}

function updateDailyStreak(p: UserProgress): UserProgress {
  const today = todayStr();
  if (p.lastActiveDate === today) return p;

  const prev = new Date(p.lastActiveDate + 'T00:00:00');
  const curr = new Date(today + 'T00:00:00');
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

  return {
    ...p,
    lastActiveDate: today,
    streakDays: diffDays === 1 ? p.streakDays + 1 : 1,
  };
}

export function evaluateBadges(p: UserProgress): { updated: UserProgress; newlyUnlocked: BadgeDef[] } {
  const unlocked = new Set(p.badges);
  const newlyUnlocked: BadgeDef[] = [];

  const grant = (id: string) => {
    if (!unlocked.has(id)) {
      unlocked.add(id);
      const def = BADGE_DEFS.find((b) => b.id === id);
      if (def) newlyUnlocked.push(def);
    }
  };

  if (p.totalCorrect >= 1) grant('first_step');
  if (p.bestRunStreak >= 5) grant('streak_5');
  if (p.categoryStats.matrix.correct >= 5) grant('matrix_master');
  if (p.categoryStats.cubes.correct >= 5) grant('cube_architect');
  if (p.categoryStats.memory.correct >= 5) grant('memory_champ');
  if (p.stars >= 50) grant('star_collector');
  if (p.examHistory.length >= 1) grant('exam_hero');
  if (p.examHistory.some((e) => e.passedMentalCutoff)) grant('cutoff_beater');

  return {
    updated: { ...p, badges: Array.from(unlocked) },
    newlyUnlocked,
  };
}

export function recordPracticeAnswer(
  prev: UserProgress,
  category: QuestionCategory,
  isCorrect: boolean,
  usedHint: boolean
): { next: UserProgress; starsEarned: number; leveledUp: boolean; newlyUnlocked: BadgeDef[] } {
  const starsEarned = isCorrect ? (usedHint ? 2 : 3) : 0;
  const xpEarned = isCorrect ? (usedHint ? 10 : 15) : 3;
  const newXp = prev.xp + xpEarned;
  const newLevel = Math.floor(newXp / 120) + 1;
  const leveledUp = newLevel > prev.level;

  const newRun = isCorrect ? prev.currentRunStreak + 1 : 0;
  const cat = prev.categoryStats[category];

  const baseNext: UserProgress = {
    ...updateDailyStreak(prev),
    stars: prev.stars + starsEarned,
    xp: newXp,
    level: newLevel,
    currentRunStreak: newRun,
    bestRunStreak: Math.max(prev.bestRunStreak, newRun),
    totalSolved: prev.totalSolved + 1,
    totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
    categoryStats: {
      ...prev.categoryStats,
      [category]: {
        solved: cat.solved + 1,
        correct: cat.correct + (isCorrect ? 1 : 0),
      },
    },
  };

  const { updated, newlyUnlocked } = evaluateBadges(baseNext);
  saveProgress(updated);
  return { next: updated, starsEarned, leveledUp, newlyUnlocked };
}

export function recordExamCompletion(
  prev: UserProgress,
  result: ExamResult,
  categoryBreakdown: Record<QuestionCategory, { solved: number; correct: number }>
): { next: UserProgress; starsEarned: number; leveledUp: boolean; newlyUnlocked: BadgeDef[] } {
  const starsEarned = result.correctCount * 3 + (result.passedMentalCutoff ? 15 : 5);
  const xpEarned = result.correctCount * 12 + 25;
  const newXp = prev.xp + xpEarned;
  const newLevel = Math.floor(newXp / 120) + 1;

  const nextCats = { ...prev.categoryStats };
  (Object.keys(categoryBreakdown) as QuestionCategory[]).forEach((k) => {
    nextCats[k] = {
      solved: nextCats[k].solved + categoryBreakdown[k].solved,
      correct: nextCats[k].correct + categoryBreakdown[k].correct,
    };
  });

  const baseNext: UserProgress = {
    ...updateDailyStreak(prev),
    stars: prev.stars + starsEarned,
    xp: newXp,
    level: newLevel,
    totalSolved: prev.totalSolved + result.totalQuestions,
    totalCorrect: prev.totalCorrect + result.correctCount,
    categoryStats: nextCats,
    examHistory: [result, ...prev.examHistory].slice(0, 15),
  };

  const { updated, newlyUnlocked } = evaluateBadges(baseNext);
  saveProgress(updated);
  return { next: updated, starsEarned, leveledUp: newLevel > prev.level, newlyUnlocked };
}

export function updateProfileSettings(
  prev: UserProgress,
  patch: Partial<Pick<UserProgress, 'name' | 'avatar' | 'grade' | 'soundEnabled' | 'autoReadAloud'>>
): UserProgress {
  const next = { ...prev, ...patch };
  saveProgress(next);
  return next;
}

export function getLevelTitle(level: number): string {
  if (level <= 1) return 'Meraklı Kaşif';
  if (level === 2) return 'Desen Dedektifi';
  if (level === 3) return 'Mantık Kaptanı';
  if (level === 4) return 'Zeka Yıldızı';
  if (level === 5) return 'BİLSEM Ustası';
  return 'Süper Deha';
}

export function gradeLabel(grade: Grade): string {
  return `${grade}. Sınıf`;
}
