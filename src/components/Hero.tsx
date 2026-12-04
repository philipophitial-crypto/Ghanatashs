import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { DEFAULT_SCHOOL_INFO } from '../data/defaultData';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Music
} from 'lucide-react';

export const Hero: React.FC = () => {
  const { schoolInfo, setActiveTab } = useSchool();
  const heroCfg = { ...DEFAULT_SCHOOL_INFO.hero!, ...(schoolInfo.hero || {}) };
  const heroBgUrl =
    heroCfg.backgroundImageUrl && heroCfg.backgroundImageUrl !== 'stored_in_google_cloud'
      ? heroCfg.backgroundImageUrl
      : DEFAULT_SCHOOL_INFO.hero!.backgroundImageUrl;

  return (
    <section className="relative bg-stone-900 text-white overflow-hidden min-h-[85vh] flex flex-col justify-end">
      {/* Pure Hero Background Picture */}
      <img
        src={heroBgUrl}
        alt={`${schoolInfo.name} Campus`}
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      />

      {/* Balanced contrast scrim for guaranteed text legibility without obscuring the campus */}
      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/45 to-stone-950/20 pointer-events-none" />

      {/* Hero Foreground Content — Positioned in the lower area so background photo stays clear */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 pt-36 sm:pt-48 lg:pt-64 relative z-10 flex flex-col items-center justify-end text-center space-y-6 w-full">

        {/* Primary & Secondary Action CTAs with Restrained Hierarchy */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <button
            onClick={() => {
              setActiveTab('academics');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#14532d] hover:bg-[#0f3d21] text-white font-bold text-sm border border-emerald-500/50 shadow-md transition-colors cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-yellow-300" />
            <span>Explore Academic Programs</span>
            <ArrowRight className="w-4 h-4 ml-0.5" />
          </button>

          <button
            onClick={() => {
              setActiveTab('history');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/25 font-semibold text-sm transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-yellow-300" />
            <span>School History &amp; Founder</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('anthem');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/25 font-semibold text-sm transition-colors cursor-pointer"
          >
            <Music className="w-4 h-4 text-yellow-300" />
            <span>School Anthem</span>
          </button>
        </div>

        {/* Grounded Institutional Metrics Strip */}
        <div className="w-full max-w-3xl pt-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/15 bg-stone-950/60 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 shadow-lg">
            <div className="py-2.5 sm:py-0 px-4 text-center">
              <div className="font-heading text-2xl sm:text-3xl font-extrabold text-yellow-300 tabular-nums">
                {heroCfg.stat1Value}
              </div>
              <div className="text-xs text-stone-300 font-medium mt-0.5">{heroCfg.stat1Label}</div>
            </div>
            <div className="py-2.5 sm:py-0 px-4 text-center">
              <div className="font-heading text-2xl sm:text-3xl font-extrabold text-yellow-300 tabular-nums">
                {heroCfg.stat2Value}
              </div>
              <div className="text-xs text-stone-300 font-medium mt-0.5">{heroCfg.stat2Label}</div>
            </div>
            <div className="py-2.5 sm:py-0 px-4 text-center">
              <div className="font-heading text-2xl sm:text-3xl font-extrabold text-yellow-300 tabular-nums">
                {heroCfg.stat3Value}
              </div>
              <div className="text-xs text-stone-300 font-medium mt-0.5">{heroCfg.stat3Label}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
