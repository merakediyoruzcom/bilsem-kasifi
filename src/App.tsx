import React, { useState } from 'react';
import {
  BookOpen,
  Flame,
  Gamepad2,
  Home,
  Sparkles,
  Star,
  Tablet,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATEGORY_LIST } from './engine/questionGenerator';
import { OFFICIAL_CUTOFFS_2026 } from './data/mebGuide';
import type { BadgeDef, ExamResult, Grade, QuestionCategory, UserProgress } from './types/bilsem';
import {
  getLevelTitle,
  loadProgress,
  recordExamCompletion,
  recordPracticeAnswer,
  updateProfileSettings,
} from './utils/storage';
import { playFeedbackTone } from './utils/speech';
import { PracticeArena } from './components/PracticeArena';
import { TabletExamMode } from './components/TabletExamMode';
import { MebParentGuide } from './components/MebParentGuide';
import { TrophyRoom } from './components/TrophyRoom';

type ActiveTab = 'home' | 'practice' | 'exam' | 'guide' | 'profile';

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [tab, setTab] = useState<ActiveTab>('home');
  const [selectedPracticeCat, setSelectedPracticeCat] = useState<QuestionCategory>('matrix');
  const [toast, setToast] = useState<{ title: string; subtitle: string; emoji: string } | null>(
    null
  );

  const showToast = (title: string, subtitle: string, emoji: string) => {
    setToast({ title, subtitle, emoji });
    window.setTimeout(() => setToast(null), 4000);
  };

  const handleProfilePatch = (
    patch: Partial<Pick<UserProgress, 'name' | 'avatar' | 'grade' | 'soundEnabled' | 'autoReadAloud'>>
  ) => {
    setProgress((prev) => updateProfileSettings(prev, patch));
  };

  const notifyRewards = (leveledUp: boolean, level: number, newlyUnlocked: BadgeDef[]) => {
    if (newlyUnlocked.length > 0) {
      playFeedbackTone('levelup', progress.soundEnabled);
      const b = newlyUnlocked[0];
      showToast(`Yeni Rozet: ${b.title}!`, b.description, b.emoji);
    } else if (leveledUp) {
      playFeedbackTone('levelup', progress.soundEnabled);
      showToast(`Seviye ${level} Oldun!`, `Yeni unvanın: ${getLevelTitle(level)}`, '🎉');
    }
  };

  const handlePracticeAnswered = (
    category: QuestionCategory,
    isCorrect: boolean,
    usedHint: boolean
  ) => {
    setProgress((prev) => {
      const { next, leveledUp, newlyUnlocked } = recordPracticeAnswer(
        prev,
        category,
        isCorrect,
        usedHint
      );
      notifyRewards(leveledUp, next.level, newlyUnlocked);
      return next;
    });
  };

  const handleExamCompleted = (
    result: ExamResult,
    breakdown: Record<QuestionCategory, { solved: number; correct: number }>
  ) => {
    setProgress((prev) => {
      const { next, leveledUp, newlyUnlocked } = recordExamCompletion(prev, result, breakdown);
      notifyRewards(leveledUp, next.level, newlyUnlocked);
      return next;
    });
  };

  const openCategoryPractice = (cat: QuestionCategory) => {
    setSelectedPracticeCat(cat);
    setTab('practice');
  };

  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: 'Ana Sayfa', icon: Home },
    { id: 'practice', label: 'Alıştırma', icon: Gamepad2 },
    { id: 'exam', label: 'Tablet Sınavı', icon: Tablet },
    { id: 'guide', label: 'MEB Rehberi', icon: BookOpen },
    { id: 'profile', label: 'Rozetlerim', icon: Trophy },
  ];

  const cutoff = OFFICIAL_CUTOFFS_2026[progress.grade];

  return (
    <div className="min-h-screen bg-[#F6F9FF] pb-16">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-indigo-100/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setTab('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-xl text-white shadow-md shadow-indigo-200">
              🚀
            </div>
            <div>
              <div className="font-display text-lg font-bold leading-tight text-slate-800">
                BİLSEM Kaşifi
              </div>
              <div className="text-[11px] font-extrabold text-indigo-600">
                1–2–3. Sınıf Zeka Stüdyosu
              </div>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-extrabold transition cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                      : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right HUD: Grade selector + Stars + Sound */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Grade quick pill */}
            <div className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 sm:flex">
              {([1, 2, 3] as Grade[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleProfilePatch({ grade: g })}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                    progress.grade === g
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-indigo-700'
                  }`}
                >
                  {g}. Snf
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTab('profile')}
              className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-800 cursor-pointer"
              title="Yıldızların ve Rozetlerin"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <span>{progress.stars}</span>
            </button>

            <button
              type="button"
              onClick={() => handleProfilePatch({ soundEnabled: !progress.soundEnabled })}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
              title={progress.soundEnabled ? 'Sesi Kapat' : 'Sesi Aç'}
            >
              {progress.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-indigo-600" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Subnav inside header */}
        <div className="flex items-center justify-around border-t border-slate-100 bg-white px-2 py-1.5 lg:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-extrabold ${
                  active ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Reward Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl border-2 border-amber-300 bg-white px-5 py-3.5 shadow-xl shadow-amber-200/50 animate-pop">
          <span className="text-3xl">{toast.emoji}</span>
          <div>
            <div className="font-display text-base font-bold text-slate-800">{toast.title}</div>
            <div className="text-xs font-bold text-slate-500">{toast.subtitle}</div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-6">
        {tab === 'home' && (
          <div className="space-y-7 animate-pop">
            {/* Hero Welcome Card */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 p-6 text-white shadow-xl shadow-indigo-200/70 sm:p-9">
              <div className="relative z-10 grid items-center gap-6 md:grid-cols-3">
                <div className="md:col-span-2">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold backdrop-blur-xs">
                    <span>{progress.avatar}</span>
                    <span>
                      Merhaba {progress.name}! · Seviye {progress.level} ({getLevelTitle(progress.level)})
                    </span>
                  </div>
                  <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
                    Oynayarak BİLSEM’e Hazırlan, Görsel Zekanı Keşfet!
                  </h1>
                  <p className="mt-2.5 max-w-xl text-sm font-semibold text-indigo-100 sm:text-base">
                    Her seferinde yeni üretilen sınırsız Matris, Örüntü, Benzeşim, 3B Küp, Kağıt
                    Katlama ve Hafıza sorularıyla {progress.grade}. sınıf düzeyinde pratik yap.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setTab('practice')}
                      className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 font-display text-base font-bold text-slate-900 shadow-lg shadow-amber-900/20 transition hover:bg-amber-300 cursor-pointer"
                    >
                      <Sparkles className="h-5 w-5" />
                      <span>Hemen Alıştırma Yap</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('exam')}
                      className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/40 bg-white/15 px-5 py-3 font-display text-base font-bold text-white backdrop-blur-xs transition hover:bg-white/25 cursor-pointer"
                    >
                      <Tablet className="h-5 w-5" />
                      <span>Tablet Sınavına Gir</span>
                    </button>
                  </div>
                </div>

                {/* Right Mini Status Box */}
                <div className="rounded-2xl bg-white/15 p-5 backdrop-blur-md border border-white/20">
                  <div className="flex items-center justify-between text-xs font-extrabold uppercase text-indigo-100">
                    <span>{progress.grade}. Sınıf Hedefin</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-2 py-0.5 text-slate-900">
                      <Flame className="h-3 w-3" /> {progress.streakDays} Gün
                    </span>
                  </div>
                  <div className="mt-3 space-y-2 text-sm font-bold">
                    <div className="flex justify-between">
                      <span className="text-indigo-100">Genel Zihinsel Baraj:</span>
                      <span>{cutoff.mental} / 60</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-100">Resim / Müzik Baraj:</span>
                      <span>
                        {cutoff.art} / {cutoff.music}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-100">Toplam Çözülen:</span>
                      <span>{progress.totalSolved} soru</span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-1.5">
                    {([1, 2, 3] as Grade[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleProfilePatch({ grade: g })}
                        className={`flex-1 rounded-xl py-1.5 text-xs font-extrabold transition cursor-pointer ${
                          progress.grade === g
                            ? 'bg-white text-indigo-700'
                            : 'bg-white/15 text-white hover:bg-white/25'
                        }`}
                      >
                        {g}. Sınıf
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 7 Visual Intelligence Categories Grid */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-800">
                    7 Görsel Zeka İstasyonu
                  </h2>
                  <p className="text-xs font-semibold text-slate-500">
                    İstediğin kategoriyi seç, sınırsız özgün sorularla hemen başla!
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {CATEGORY_LIST.map((cat) => {
                  const st = progress.categoryStats[cat.id];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => openCategoryPractice(cat.id)}
                      className="group flex flex-col justify-between rounded-3xl border-2 border-slate-200/80 bg-white p-5 text-left shadow-xs transition hover:-translate-y-1 hover:border-indigo-400 hover:shadow-md cursor-pointer"
                    >
                      <div>
                        <div className="mb-3 flex items-center justify-between">
                          <span
                            className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${cat.accentBg}`}
                          >
                            {cat.emoji}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-600">
                            {st.correct} doğru
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-slate-800 group-hover:text-indigo-700">
                          {cat.title}
                        </h3>
                        <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-500">
                          {cat.description}
                        </p>
                      </div>
                      <div className="mt-4 text-xs font-extrabold text-indigo-600 group-hover:translate-x-0.5 transition">
                        İstasyona Gir →
                      </div>
                    </button>
                  );
                })}

                {/* Quick Parent Guide Card in 8th slot */}
                <button
                  type="button"
                  onClick={() => setTab('guide')}
                  className="group flex flex-col justify-between rounded-3xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-5 text-left transition hover:-translate-y-1 hover:bg-indigo-50 cursor-pointer"
                >
                  <div>
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-2xl text-white">
                      📘
                    </div>
                    <h3 className="font-display text-lg font-bold text-indigo-900">
                      Veli &amp; MEB Rehberi
                    </h3>
                    <p className="mt-1 text-xs font-semibold leading-relaxed text-indigo-700/80">
                      2026–2027 kılavuzu, resmi barajlar, Resim, Müzik ve Genel Zihinsel bireysel
                      değerlendirme kuralları.
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-extrabold text-indigo-700">
                    Rehberi İncele →
                  </div>
                </button>
              </div>
            </section>
          </div>
        )}

        {tab === 'practice' && (
          <PracticeArena
            grade={progress.grade}
            soundEnabled={progress.soundEnabled}
            autoReadAloud={progress.autoReadAloud}
            initialCategory={selectedPracticeCat}
            onAnswered={handlePracticeAnswered}
          />
        )}

        {tab === 'exam' && (
          <TabletExamMode
            grade={progress.grade}
            soundEnabled={progress.soundEnabled}
            onExamCompleted={handleExamCompleted}
          />
        )}

        {tab === 'guide' && <MebParentGuide />}

        {tab === 'profile' && (
          <TrophyRoom progress={progress} onUpdateProfile={handleProfilePatch} />
        )}
      </main>
    </div>
  );
}

export default App;
