import React, { useState } from 'react';
import { BookOpen, Brain, Music, Palette, ShieldCheck } from 'lucide-react';
import {
  HOME_STUDY_TIPS,
  MEB_GENERAL_RULES,
  MEB_INDIVIDUAL_AREAS,
  OFFICIAL_CUTOFFS_2026,
} from '../data/mebGuide';

type AreaTab = 'mental' | 'art' | 'music';

export const MebParentGuide: React.FC = () => {
  const [areaTab, setAreaTab] = useState<AreaTab>('mental');
  const activeArea = MEB_INDIVIDUAL_AREAS[areaTab];

  return (
    <div className="space-y-6 animate-pop">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex items-start gap-4">
          <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 sm:flex">
            <BookOpen className="h-7 w-7" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide">
              <ShieldCheck className="h-3.5 w-3.5" /> Resmi MEB 2026 &amp; 2026–2027 Kılavuz Özeti
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Veli &amp; Öğrenci BİLSEM Rehberi
            </h2>
            <p className="mt-1 max-w-2xl text-sm font-semibold text-indigo-100">
              Resmi MEB tanılama kılavuzu, 2025–2026 baraj puanları ve Genel Zihinsel, Resim, Müzik
              bireysel değerlendirme uygulama esaslarının özet rehberi.
            </p>
          </div>
        </div>
      </div>

      {/* Cutoffs Table + General Rules */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Official Cutoffs */}
        <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="mb-1 font-display text-xl font-bold text-slate-800">
            📊 Resmi Ön Değerlendirme Barajları (2025–2026)
          </h3>
          <p className="mb-4 text-xs font-semibold text-slate-500">
            60 soruluk tablet ön değerlendirme uygulaması üzerinden açıklanan resmi barajlar:
          </p>
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-extrabold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Sınıf</th>
                  <th className="px-4 py-3 text-indigo-700">Genel Zihinsel</th>
                  <th className="px-4 py-3 text-rose-700">Resim</th>
                  <th className="px-4 py-3 text-emerald-700">Müzik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bold text-slate-700">
                {([1, 2, 3] as const).map((g) => {
                  const row = OFFICIAL_CUTOFFS_2026[g];
                  return (
                    <tr key={g} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-extrabold">{g}. Sınıf</td>
                      <td className="px-4 py-3">
                        <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700">
                          {row.mental}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-rose-700">
                          {row.art}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700">
                          {row.music}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* General Rules */}
        <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="mb-4 font-display text-xl font-bold text-slate-800">
            📌 Temel Kılavuz Kuralları (2026–2027)
          </h3>
          <div className="space-y-3">
            {MEB_GENERAL_RULES.map((rule) => (
              <div
                key={rule.title}
                className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5"
              >
                <div className="text-sm font-extrabold text-indigo-700">{rule.title}</div>
                <p className="mt-0.5 text-xs font-semibold leading-relaxed text-slate-600">
                  {rule.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Individual Evaluation Tabs */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-slate-800">
            🎯 2. Aşama: Bireysel Değerlendirme Esasları
          </h3>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'mental', label: 'Genel Zihinsel', icon: Brain },
                { id: 'art', label: 'Resim', icon: Palette },
                { id: 'music', label: 'Müzik', icon: Music },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = areaTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAreaTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                    active
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-lg font-bold text-indigo-900">{activeArea.title}</h4>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-indigo-700 shadow-xs">
              📅 {activeArea.dates}
            </span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {activeArea.highlights.map((h, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm font-semibold text-slate-700">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-black text-white">
                  {i + 1}
                </span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Home Study Tips */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HOME_STUDY_TIPS.map((tip) => (
          <div
            key={tip.title}
            className="rounded-3xl border-2 border-slate-200/80 bg-white p-5 shadow-xs"
          >
            <div className="mb-2 text-3xl">{tip.emoji}</div>
            <h4 className="font-display text-base font-bold text-slate-800">{tip.title}</h4>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-600">{tip.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
