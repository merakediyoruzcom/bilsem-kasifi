import React from 'react';
import { Award, CheckCircle2, Flame, Star, Trophy, Volume2 } from 'lucide-react';
import { CATEGORY_LIST } from '../engine/questionGenerator';
import type { Grade, UserProgress } from '../types/bilsem';
import { AVATAR_OPTIONS, BADGE_DEFS, getLevelTitle } from '../utils/storage';

interface TrophyRoomProps {
  progress: UserProgress;
  onUpdateProfile: (
    patch: Partial<Pick<UserProgress, 'name' | 'avatar' | 'grade' | 'soundEnabled' | 'autoReadAloud'>>
  ) => void;
}

export const TrophyRoom: React.FC<TrophyRoomProps> = ({ progress, onUpdateProfile }) => {
  const accuracy =
    progress.totalSolved > 0
      ? Math.round((progress.totalCorrect / progress.totalSolved) * 100)
      : 0;
  const xpInLevel = progress.xp % 120;
  const xpPct = Math.round((xpInLevel / 120) * 100);

  return (
    <div className="space-y-6 animate-pop">
      {/* Profile Customization Card */}
      <div className="rounded-3xl border-2 border-indigo-100 bg-white p-6 shadow-sm">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-800">
              {progress.avatar} Kaşif Profili
            </h2>
            <p className="text-xs font-semibold text-slate-500">
              Adını, avatarını ve sınıf seviyeni istediğin zaman değiştirebilirsin.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase text-slate-500">
                  Kaşifin Adı
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={progress.name}
                  onChange={(e) => onUpdateProfile({ name: e.target.value })}
                  className="w-full rounded-xl border-2 border-slate-200 px-3.5 py-2 text-sm font-bold text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-extrabold uppercase text-slate-500">
                  Avatar Seç
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => onUpdateProfile({ avatar: av })}
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl border-2 text-2xl transition cursor-pointer ${
                        progress.avatar === av
                          ? 'border-indigo-500 bg-indigo-50 scale-110'
                          : 'border-slate-200 bg-white hover:border-indigo-300'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-extrabold uppercase text-slate-500">
                  Sınıf Düzeyi
                </label>
                <div className="flex gap-2">
                  {([1, 2, 3] as Grade[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onUpdateProfile({ grade: g })}
                      className={`flex-1 rounded-xl border-2 py-2 text-sm font-extrabold transition cursor-pointer ${
                        progress.grade === g
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300'
                      }`}
                    >
                      {g}. Sınıf
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={progress.soundEnabled}
                    onChange={(e) => onUpdateProfile({ soundEnabled: e.target.checked })}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  <span>Ses Efektleri Açık</span>
                </label>
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={progress.autoReadAloud}
                    onChange={(e) => onUpdateProfile({ autoReadAloud: e.target.checked })}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  <Volume2 className="h-3.5 w-3.5 text-sky-600" />
                  <span>Soruları Otomatik Sesli Oku</span>
                </label>
              </div>
            </div>
          </div>

          {/* Level & Summary Stats */}
          <div className="flex flex-col justify-center gap-6 rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-5 border border-indigo-100">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white">
                  Seviye {progress.level} · {getLevelTitle(progress.level)}
                </span>
                <span className="text-xs font-extrabold text-indigo-600">{xpInLevel} / 120 XP</span>
              </div>
              <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-indigo-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white p-3.5 shadow-xs border border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-400" /> Toplam Yıldız
                </div>
                <p className="mt-1 font-display text-2xl font-bold text-slate-800">{progress.stars}</p>
              </div>
              <div className="rounded-2xl bg-white p-3.5 shadow-xs border border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <Flame className="h-4 w-4 text-orange-500" /> En İyi Seri
                </div>
                <p className="mt-1 font-display text-2xl font-bold text-slate-800">
                  {progress.bestRunStreak} doğru
                </p>
              </div>
              <div className="rounded-2xl bg-white p-3.5 shadow-xs border border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Çözülen Soru
                </div>
                <p className="mt-1 font-display text-2xl font-bold text-slate-800">
                  {progress.totalSolved}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-3.5 shadow-xs border border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <Trophy className="h-4 w-4 text-indigo-500" /> Başarı Oranı
                </div>
                <p className="mt-1 font-display text-2xl font-bold text-slate-800">%{accuracy}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Badges Showcase */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-slate-800">
            🏅 Rozet Koleksiyonu ({progress.badges.length} / {BADGE_DEFS.length})
          </h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BADGE_DEFS.map((b) => {
            const unlocked = progress.badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`rounded-2xl border-2 p-4 transition ${
                  unlocked
                    ? 'border-amber-200 bg-gradient-to-br from-amber-50/80 to-white shadow-xs'
                    : 'border-slate-100 bg-slate-50/70 opacity-60 grayscale'
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-3xl">{b.emoji}</span>
                  {unlocked && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-700">
                      KAZANILDI
                    </span>
                  )}
                </div>
                <h4 className="font-display text-base font-bold text-slate-800">{b.title}</h4>
                <p className="mt-0.5 text-xs font-semibold text-slate-500">{b.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Progress + Exam History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-display text-xl font-bold text-slate-800">
            📈 Kategori Bazlı Gelişim
          </h3>
          <div className="space-y-3">
            {CATEGORY_LIST.map((cat) => {
              const st = progress.categoryStats[cat.id];
              const pct = st.solved > 0 ? Math.round((st.correct / st.solved) * 100) : 0;
              return (
                <div key={cat.id}>
                  <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-slate-700">
                    <span>
                      {cat.emoji} {cat.title}
                    </span>
                    <span className="text-slate-500">
                      {st.correct}/{st.solved} doğru (%{pct})
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-display text-xl font-bold text-slate-800">
            📝 Son Tablet Sınavı Karneleri
          </h3>
          {progress.examHistory.length === 0 ? (
            <div className="flex h-44 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 text-center">
              <Award className="mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-bold text-slate-500">Henüz tablet sınavı çözülmedi.</p>
              <p className="text-xs font-semibold text-slate-400">
                İlk sınavını tamamlayınca karnelerin burada listelenir!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {progress.examHistory.map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-extrabold text-slate-800">
                      {ex.grade}. Sınıf · {ex.correctCount}/{ex.totalQuestions} Doğru
                    </div>
                    <div className="text-xs font-semibold text-slate-500">
                      MEB 60’lık ölçek: <strong>{ex.scaledScore60}/60</strong> ·{' '}
                      {new Date(ex.dateIso).toLocaleDateString('tr-TR')}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${
                      ex.passedMentalCutoff
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {ex.passedMentalCutoff ? 'Baraj Aşıldı' : 'Gelişiyor'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
