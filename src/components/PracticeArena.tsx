import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Volume2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { CATEGORY_LIST, generateQuestion } from '../engine/questionGenerator';
import type { Grade, Question, QuestionCategory } from '../types/bilsem';
import { OptionVisualRenderer, StimulusRenderer } from './VisualRenderer';
import { playFeedbackTone, speakTurkish, stopSpeaking } from '../utils/speech';

interface PracticeArenaProps {
  grade: Grade;
  soundEnabled: boolean;
  autoReadAloud: boolean;
  initialCategory?: QuestionCategory;
  onAnswered: (category: QuestionCategory, isCorrect: boolean, usedHint: boolean) => void;
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  grade,
  soundEnabled,
  autoReadAloud,
  initialCategory = 'matrix',
  onAnswered,
}) => {
  const [category, setCategory] = useState<QuestionCategory>(initialCategory);
  const [question, setQuestion] = useState<Question>(() => generateQuestion(initialCategory, grade));
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [memorySecondsLeft, setMemorySecondsLeft] = useState<number>(0);

  // Regenerate when grade or category changes
  useEffect(() => {
    stopSpeaking();
    const q = generateQuestion(category, grade);
    setQuestion(q);
    setSelectedIndex(null);
    setShowHint(false);
    setMemorySecondsLeft(q.stimulus.type === 'memory' ? q.stimulus.durationSec : 0);
  }, [category, grade]);

  // Memory timer countdown
  useEffect(() => {
    if (question.stimulus.type !== 'memory' || memorySecondsLeft <= 0) return;
    const t = window.setTimeout(() => {
      setMemorySecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [question.id, question.stimulus.type, memorySecondsLeft]);

  // Auto read aloud
  useEffect(() => {
    if (autoReadAloud) {
      speakTurkish(question.spokenPrompt, true);
    }
    return () => stopSpeaking();
  }, [question.id, question.spokenPrompt, autoReadAloud]);

  const isMemoryCounting = question.stimulus.type === 'memory' && memorySecondsLeft > 0;
  const isAnswered = selectedIndex !== null;
  const isCorrect = selectedIndex === question.correctIndex;

  const handleSelect = (idx: number) => {
    if (isAnswered || isMemoryCounting) return;
    setSelectedIndex(idx);
    const ok = idx === question.correctIndex;
    playFeedbackTone(ok ? 'correct' : 'wrong', soundEnabled);
    onAnswered(category, ok, showHint);
  };

  const handleNext = () => {
    stopSpeaking();
    const q = generateQuestion(category, grade);
    setQuestion(q);
    setSelectedIndex(null);
    setShowHint(false);
    setMemorySecondsLeft(q.stimulus.type === 'memory' ? q.stimulus.durationSec : 0);
    playFeedbackTone('click', soundEnabled);
  };

  const activeMeta = CATEGORY_LIST.find((c) => c.id === category)!;

  return (
    <div className="space-y-5">
      {/* Category Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_LIST.map((cat) => {
          const active = cat.id === category;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-sm font-extrabold transition-all cursor-pointer ${
                active
                  ? 'border-indigo-500 bg-indigo-600 text-white shadow-md shadow-indigo-200 scale-[1.02]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.shortTitle}</span>
            </button>
          );
        })}
      </div>

      {/* Main Question Card */}
      <div className="rounded-3xl border-2 border-slate-200/80 bg-white p-5 shadow-lg shadow-indigo-100/40 sm:p-7 animate-pop">
        {/* Header Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${activeMeta.accentBg} ${activeMeta.accentText} ${activeMeta.accentBorder}`}
            >
              <span>{activeMeta.emoji}</span>
              <span>{activeMeta.title}</span>
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              {grade}. Sınıf · {question.options.length} Şık
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakTurkish(question.spokenPrompt, true)}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-700 transition hover:bg-sky-100 cursor-pointer"
              title="Soruyu sesli dinle"
            >
              <Volume2 className="h-4 w-4" />
              <span>Sesli Oku</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowHint(true);
                playFeedbackTone('click', soundEnabled);
              }}
              disabled={showHint || isAnswered}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
            >
              <Lightbulb className="h-4 w-4" />
              <span>İpucu Al</span>
            </button>
          </div>
        </div>

        {/* Prompt */}
        <h2 className="mb-6 text-center font-display text-xl font-bold text-slate-800 sm:text-2xl">
          {question.prompt}
        </h2>

        {/* Stimulus Visual */}
        <div className="mb-7 flex justify-center">
          <StimulusRenderer
            stimulus={question.stimulus}
            memoryHidden={!isMemoryCounting}
            memorySecondsLeft={memorySecondsLeft}
          />
        </div>

        {/* Optional Hint Box */}
        {showHint && !isAnswered && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50/90 p-4 text-sm font-bold text-amber-900 animate-pop">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div>
              <span className="block text-xs font-black uppercase tracking-wide text-amber-600">
                Kaşif İpucu
              </span>
              {question.hint}
            </div>
          </div>
        )}

        {/* Options Grid */}
        <div
          className={`grid gap-3 ${
            question.options.length <= 4
              ? 'grid-cols-2 sm:grid-cols-4'
              : question.options.length === 5
                ? 'grid-cols-2 sm:grid-cols-5'
                : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
          } ${isMemoryCounting ? 'pointer-events-none opacity-35 blur-[2px]' : ''}`}
        >
          {question.options.map((opt, idx) => {
            const isThisSelected = selectedIndex === idx;
            const isThisCorrect = idx === question.correctIndex;

            let cardStyle =
              'border-slate-200 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/60 hover:-translate-y-0.5';
            if (isAnswered) {
              if (isThisCorrect) {
                cardStyle = 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-200/70';
              } else if (isThisSelected) {
                cardStyle = 'border-rose-400 bg-rose-50 ring-4 ring-rose-200/60';
              } else {
                cardStyle = 'border-slate-100 bg-slate-50/40 opacity-55';
              }
            }

            return (
              <button
                key={opt.label}
                type="button"
                disabled={isAnswered || isMemoryCounting}
                onClick={() => handleSelect(idx)}
                className={`group relative flex min-h-[126px] flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 transition-all cursor-pointer ${cardStyle}`}
              >
                <span
                  className={`absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full text-xs font-black ${
                    isAnswered && isThisCorrect
                      ? 'bg-emerald-500 text-white'
                      : isAnswered && isThisSelected
                        ? 'bg-rose-500 text-white'
                        : 'bg-white text-slate-600 shadow-xs group-hover:bg-indigo-600 group-hover:text-white'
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

        {/* Feedback & Explanation Drawer */}
        {isAnswered && (
          <div
            className={`mt-6 rounded-2xl border-2 p-5 animate-pop ${
              isCorrect
                ? 'border-emerald-300 bg-emerald-50/90'
                : 'border-rose-200 bg-rose-50/80'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="mt-0.5 h-7 w-7 shrink-0 text-rose-500" />
                )}
                <div>
                  <h3
                    className={`font-display text-lg font-bold ${
                      isCorrect ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    {isCorrect
                      ? showHint
                        ? 'Harika! İpucuyla Doğru Buldun! (+2 ⭐)'
                        : 'Süpersin! Tam İsabet! (+3 ⭐)'
                      : `Çok Yaklaştın! Doğru cevap ${question.options[question.correctIndex].label} seçeneğiydi.`}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    <Sparkles className="mr-1 inline h-4 w-4 text-indigo-500" />
                    {question.explanation}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {question.stimulus.type === 'memory' && (
                  <button
                    type="button"
                    onClick={() => setMemorySecondsLeft(3)}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-teal-300 bg-white px-3.5 py-2.5 text-sm font-extrabold text-teal-700 hover:bg-teal-50 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Tabloyu Gör</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 active:scale-95 cursor-pointer"
                >
                  <span>Sonraki Soru</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
