import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Play,
  RotateCcw,
  Tablet,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CATEGORY_LIST, choiceCountForGrade, generateExamSet } from '../engine/questionGenerator';
import { OFFICIAL_CUTOFFS_2026 } from '../data/mebGuide';
import type { ExamResult, Grade, Question, QuestionCategory } from '../types/bilsem';
import { OptionVisualRenderer, StimulusRenderer } from './VisualRenderer';
import { playFeedbackTone, speakTurkish, stopSpeaking } from '../utils/speech';

interface TabletExamModeProps {
  grade: Grade;
  soundEnabled: boolean;
  onExamCompleted: (
    result: ExamResult,
    breakdown: Record<QuestionCategory, { solved: number; correct: number }>
  ) => void;
}

type ExamPhase = 'setup' | 'running' | 'report';

export const TabletExamMode: React.FC<TabletExamModeProps> = ({
  grade,
  soundEnabled,
  onExamCompleted,
}) => {
  const defaultQuestionCount = grade === 1 ? 15 : grade === 2 ? 20 : 25;
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [questionCount, setQuestionCount] = useState<number>(defaultQuestionCount);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [memoryRevealedIds, setMemoryRevealedIds] = useState<Record<string, boolean>>({});
  const [memoryCountdown, setMemoryCountdown] = useState(0);
  const [reviewIdx, setReviewIdx] = useState<number | null>(null);

  useEffect(() => {
    if (phase === 'setup') {
      setQuestionCount(defaultQuestionCount);
    }
  }, [grade, defaultQuestionCount, phase]);

  // Global exam timer
  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  const currentQuestion = questions[currentIdx];

  // Memory question countdown when first landing on a memory question
  useEffect(() => {
    if (phase !== 'running' || !currentQuestion) return;
    if (currentQuestion.stimulus.type === 'memory' && !memoryRevealedIds[currentQuestion.id]) {
      setMemoryCountdown(currentQuestion.stimulus.durationSec);
    } else {
      setMemoryCountdown(0);
    }
  }, [phase, currentQuestion, memoryRevealedIds]);

  useEffect(() => {
    if (phase !== 'running' || !currentQuestion || memoryCountdown <= 0) return;
    const t = window.setTimeout(() => {
      if (memoryCountdown <= 1) {
        setMemoryCountdown(0);
        setMemoryRevealedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
      } else {
        setMemoryCountdown((c) => c - 1);
      }
    }, 1000);
    return () => window.clearTimeout(t);
  }, [phase, currentQuestion, memoryCountdown]);

  const startExam = (count: number) => {
    stopSpeaking();
    const qs = generateExamSet(grade, count);
    const duration = count * 60; // 1 min per question (calm pace)
    setQuestions(qs);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setMemoryRevealedIds({});
    setTotalSeconds(duration);
    setSecondsLeft(duration);
    setReviewIdx(null);
    setPhase('running');
    playFeedbackTone('click', soundEnabled);
  };

  const finishExam = () => {
    stopSpeaking();
    const cutoff = OFFICIAL_CUTOFFS_2026[grade];
    let correctCount = 0;

    const breakdown: Record<QuestionCategory, { solved: number; correct: number }> = {
      matrix: { solved: 0, correct: 0 },
      pattern: { solved: 0, correct: 0 },
      analogy: { solved: 0, correct: 0 },
      cubes: { solved: 0, correct: 0 },
      folding: { solved: 0, correct: 0 },
      odd_one_out: { solved: 0, correct: 0 },
      memory: { solved: 0, correct: 0 },
    };

    questions.forEach((q, idx) => {
      const ok = answers[idx] === q.correctIndex;
      if (ok) correctCount++;
      breakdown[q.category].solved += 1;
      if (ok) breakdown[q.category].correct += 1;
    });

    const scaledScore60 = Math.round((correctCount / Math.max(1, questions.length)) * 60);
    const passedMentalCutoff = scaledScore60 >= cutoff.mental;

    const result: ExamResult = {
      id: `exam_${Date.now()}`,
      dateIso: new Date().toISOString(),
      grade,
      totalQuestions: questions.length,
      correctCount,
      scaledScore60,
      durationSec: totalSeconds - secondsLeft,
      passedMentalCutoff,
    };

    playFeedbackTone(passedMentalCutoff ? 'levelup' : 'correct', soundEnabled);
    onExamCompleted(result, breakdown);
    setPhase('report');
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const reportData = useMemo(() => {
    if (phase !== 'report') return null;
    const cutoff = OFFICIAL_CUTOFFS_2026[grade];
    const correctCount = questions.reduce(
      (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
      0
    );
    const scaledScore60 = Math.round((correctCount / Math.max(1, questions.length)) * 60);
    return { cutoff, correctCount, scaledScore60 };
  }, [phase, grade, questions, answers]);

  /* ===================== SETUP SCREEN ===================== */
  if (phase === 'setup') {
    const cutoff = OFFICIAL_CUTOFFS_2026[grade];
    const nChoices = choiceCountForGrade(grade);
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border-2 border-indigo-100 bg-white p-6 shadow-lg shadow-indigo-100/50 sm:p-8 animate-pop">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <Tablet className="h-9 w-9" />
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-800 sm:text-3xl">
            BİLSEM Tablet Sınavı Simülatörü
          </h2>
          <p className="mt-2 max-w-xl text-sm font-semibold text-slate-600">
            Gerçek MEB tablet ön değerlendirme ortamını deneyimle! 7 farklı görsel zeka
            kategorisinden karma sorular seni bekliyor.
          </p>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 text-center">
            <span className="text-xs font-extrabold uppercase text-indigo-500">Seçili Sınıf</span>
            <p className="mt-1 font-display text-2xl font-bold text-indigo-800">{grade}. Sınıf</p>
            <p className="text-xs font-bold text-indigo-600">{nChoices} şıklı sorular</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-center">
            <span className="text-xs font-extrabold uppercase text-emerald-600">
              MEB Zihinsel Baraj
            </span>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-800">
              {cutoff.mental} / 60
            </p>
            <p className="text-xs font-bold text-emerald-600">Resim {cutoff.art} · Müzik {cutoff.music}</p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4 text-center">
            <span className="text-xs font-extrabold uppercase text-amber-600">Ödül</span>
            <p className="mt-1 font-display text-2xl font-bold text-amber-800">+3 ⭐ / Doğru</p>
            <p className="text-xs font-bold text-amber-700">Baraj aşana +15 ⭐ bonus!</p>
          </div>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setQuestionCount(10)}
            className={`rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
              questionCount === 10
                ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                : 'border-slate-200 bg-white hover:border-indigo-300'
            }`}
          >
            <div className="font-display text-lg font-bold text-slate-800">⚡ Mini Deneme (10 Soru)</div>
            <p className="mt-0.5 text-xs font-semibold text-slate-500">
              10 dakika · Hızlı ısınma ve günlük tekrar için ideal.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setQuestionCount(defaultQuestionCount)}
            className={`rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
              questionCount === defaultQuestionCount
                ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                : 'border-slate-200 bg-white hover:border-indigo-300'
            }`}
          >
            <div className="font-display text-lg font-bold text-slate-800">
              🎯 Tam Sınav Provası ({defaultQuestionCount} Soru)
            </div>
            <p className="mt-0.5 text-xs font-semibold text-slate-500">
              {defaultQuestionCount} dakika · {grade}. sınıf düzeyinde kapsamlı baraj simülasyonu.
            </p>
          </button>
        </div>

        <button
          type="button"
          onClick={() => startExam(questionCount)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-4 font-display text-lg font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 active:scale-[0.99] cursor-pointer"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>Sınavı Başlat ({questionCount} Soru)</span>
        </button>
      </div>
    );
  }

  /* ===================== RUNNING SCREEN ===================== */
  if (phase === 'running' && currentQuestion) {
    const answeredCount = Object.keys(answers).length;
    const isMemoryCounting = currentQuestion.stimulus.type === 'memory' && memoryCountdown > 0;
    const selectedOpt = answers[currentIdx];

    return (
      <div className="space-y-4">
        {/* Top Tablet HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-indigo-600 px-3 py-1 font-display text-sm font-bold text-white">
              Soru {currentIdx + 1} / {questions.length}
            </span>
            <span className="text-xs font-extrabold text-slate-500">
              Cevaplanan: {answeredCount}/{questions.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-black ${
                secondsLeft < 60
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formatTime(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() =>
                setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))
              }
              className={`inline-flex items-center gap-1 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                flagged[currentIdx]
                  ? 'border-amber-400 bg-amber-100 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>İşaretle</span>
            </button>

            <button
              type="button"
              onClick={finishExam}
              className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 cursor-pointer"
            >
              Sınavı Bitir
            </button>
          </div>
        </div>

        {/* Question Palette Strip */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/80 bg-white/80 p-2.5">
          {questions.map((q, idx) => {
            const isCurr = idx === currentIdx;
            const isAns = answers[idx] !== undefined;
            const isFlg = !!flagged[idx];
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`relative flex h-8 w-8 items-center justify-center rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  isCurr
                    ? 'bg-indigo-600 text-white ring-2 ring-indigo-300'
                    : isAns
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
                {isFlg && (
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-1 ring-white" />
                )}
              </button>
            );
          })}
        </div>

        {/* Main Exam Question Card */}
        <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-md sm:p-7">
          <div className="mb-4 flex items-center justify-between">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-600">
              {CATEGORY_LIST.find((c) => c.id === currentQuestion.category)?.emoji}{' '}
              {CATEGORY_LIST.find((c) => c.id === currentQuestion.category)?.title}
            </span>
            <button
              type="button"
              onClick={() => speakTurkish(currentQuestion.spokenPrompt, true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-extrabold text-sky-700 hover:bg-sky-100 cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Dinle</span>
            </button>
          </div>

          <h3 className="mb-5 text-center font-display text-xl font-bold text-slate-800">
            {currentQuestion.prompt}
          </h3>

          <div className="mb-6 flex justify-center">
            <StimulusRenderer
              stimulus={currentQuestion.stimulus}
              memoryHidden={!isMemoryCounting}
              memorySecondsLeft={memoryCountdown}
            />
          </div>

          <div
            className={`grid gap-3 ${
              currentQuestion.options.length <= 4
                ? 'grid-cols-2 sm:grid-cols-4'
                : currentQuestion.options.length === 5
                  ? 'grid-cols-2 sm:grid-cols-5'
                  : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
            } ${isMemoryCounting ? 'pointer-events-none opacity-35 blur-[2px]' : ''}`}
          >
            {currentQuestion.options.map((opt, idx) => {
              const chosen = selectedOpt === idx;
              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={isMemoryCounting}
                  onClick={() => {
                    setAnswers((prev) => ({ ...prev, [currentIdx]: idx }));
                    playFeedbackTone('click', soundEnabled);
                  }}
                  className={`relative flex min-h-[120px] flex-col items-center justify-center rounded-2xl border-2 p-3 transition cursor-pointer ${
                    chosen
                      ? 'border-indigo-600 bg-indigo-50 ring-4 ring-indigo-200'
                      : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-white'
                  }`}
                >
                  <span
                    className={`absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full text-xs font-black ${
                      chosen ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 shadow-xs'
                    }`}
                  >
                    {opt.label}
                  </span>
                  <div className="pt-3">
                    <OptionVisualRenderer visual={opt.visual} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Prev / Next Footer */}
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-extrabold text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Önceki</span>
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-indigo-700 cursor-pointer"
              >
                <span>Sonraki</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExam}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Sınavı Tamamla</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ===================== REPORT CARD SCREEN ===================== */
  if (phase === 'report' && reportData) {
    const { cutoff, correctCount, scaledScore60 } = reportData;
    const passedMental = scaledScore60 >= cutoff.mental;
    const passedArt = scaledScore60 >= cutoff.art;
    const passedMusic = scaledScore60 >= cutoff.music;

    return (
      <div className="space-y-6 animate-pop">
        <div className="rounded-3xl border-2 border-indigo-100 bg-white p-6 shadow-lg sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div
              className={`mb-3 flex h-18 w-18 items-center justify-center rounded-3xl text-4xl ${
                passedMental ? 'bg-emerald-100' : 'bg-amber-100'
              }`}
            >
              {passedMental ? '🏆' : '🌟'}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-800 sm:text-3xl">
              {passedMental
                ? 'Tebrikler! MEB Genel Zihinsel Barajını Aştın!'
                : 'Harika Çaba! Biraz Daha Pratikle Barajı Aşacaksın!'}
            </h2>
            <p className="mt-1.5 text-sm font-semibold text-slate-600">
              {questions.length} soruda <strong>{correctCount} doğru</strong> · 60 soruluk MEB
              ölçeğinde tahmini puanın: <strong className="text-indigo-700">{scaledScore60} / 60</strong>
            </p>
          </div>

          {/* Official MEB Cutoff Comparison */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { name: 'Genel Zihinsel', target: cutoff.mental, ok: passedMental },
              { name: 'Resim Yetenek', target: cutoff.art, ok: passedArt },
              { name: 'Müzik Yetenek', target: cutoff.music, ok: passedMusic },
            ].map((item) => (
              <div
                key={item.name}
                className={`rounded-2xl border-2 p-4 ${
                  item.ok
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-amber-200 bg-amber-50/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-slate-600">{item.name}</span>
                  <Award className={`h-5 w-5 ${item.ok ? 'text-emerald-600' : 'text-amber-500'}`} />
                </div>
                <p className="mt-1 font-display text-xl font-bold text-slate-800">
                  Baraj: {item.target} / 60
                </p>
                <p
                  className={`mt-0.5 text-xs font-extrabold ${
                    item.ok ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {item.ok
                    ? `Barajın ${scaledScore60 - item.target} puan üstünde!`
                    : `Baraja ${item.target - scaledScore60} puan kaldı`}
                </p>
              </div>
            ))}
          </div>

          {/* Question-by-question review selector */}
          <div className="mt-6">
            <h3 className="mb-3 font-display text-base font-bold text-slate-700">
              Soru Soru İnceleme (Detayı görmek için numaraya tıkla)
            </h3>
            <div className="flex flex-wrap gap-2">
              {questions.map((q, idx) => {
                const ok = answers[idx] === q.correctIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setReviewIdx(reviewIdx === idx ? null : idx)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black transition cursor-pointer ${
                      reviewIdx === idx ? 'ring-3 ring-indigo-400' : ''
                    } ${
                      ok
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {reviewIdx !== null && questions[reviewIdx] && (
              <div className="mt-4 rounded-2xl border-2 border-slate-200 bg-slate-50/80 p-4 animate-pop">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-700">
                    Soru {reviewIdx + 1}: {questions[reviewIdx].prompt}
                  </span>
                  {answers[reviewIdx] === questions[reviewIdx].correctIndex ? (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Doğru
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-600">
                      <XCircle className="h-4 w-4" /> Senin cevabın:{' '}
                      {answers[reviewIdx] !== undefined
                        ? questions[reviewIdx].options[answers[reviewIdx]].label
                        : 'Boş'}{' '}
                      · Doğru: {questions[reviewIdx].options[questions[reviewIdx].correctIndex].label}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-slate-600">
                  {questions[reviewIdx].explanation}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 font-display text-base font-bold text-white shadow-md hover:bg-indigo-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Yeni Tablet Sınavı Başlat</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
