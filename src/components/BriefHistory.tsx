import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { DEFAULT_SCHOOL_INFO } from '../data/defaultData';
import { SchoolCrest } from './SchoolCrest';
import { Calendar, MapPin, CheckCircle2 } from 'lucide-react';

export const BriefHistory: React.FC = () => {
  const { schoolInfo } = useSchool();

  const timelineMilestones =
    schoolInfo.timelineMilestones && schoolInfo.timelineMilestones.length > 0
      ? schoolInfo.timelineMilestones
      : DEFAULT_SCHOOL_INFO.timelineMilestones!;

  const historicalMarkers =
    schoolInfo.historicalMarkers && schoolInfo.historicalMarkers.length > 0
      ? schoolInfo.historicalMarkers
      : DEFAULT_SCHOOL_INFO.historicalMarkers!;

  const geographicalQuote =
    schoolInfo.geographicalQuote || DEFAULT_SCHOOL_INFO.geographicalQuote!;

  return (
    <section id="history-section" className="py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-stone-200 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#14532d] mb-1.5">
              Historical Legacy · Established 1936
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#14532d] tracking-tight">
              Brief History of Ghanata SHS
            </h2>
            <p className="text-stone-600 font-academic italic text-sm sm:text-base mt-1">
              From Adidome to the foot of the Shai Hills in Dodowa — nine decades of scholastic distinction.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-stone-50 border border-stone-200 px-4 py-2.5 rounded-xl shadow-2xs">
            <SchoolCrest size="sm" />
            <div>
              <div className="text-xs font-bold text-stone-900 uppercase">Institutional Roots</div>
              <div className="text-[11px] text-yellow-800 font-serif font-semibold">1936 to Present</div>
            </div>
          </div>
        </div>

        {/* Narrative & Timeline Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Narrative: History Paragraphs */}
          <div className="lg:col-span-7 space-y-5 text-stone-700 leading-relaxed text-sm sm:text-base text-justify">
            {schoolInfo.briefHistory.map((paragraph, index) => (
              <p
                key={index}
                className="first-letter:text-3xl first-letter:font-heading first-letter:font-bold first-letter:text-[#14532d] first-letter:mr-1"
              >
                {paragraph}
              </p>
            ))}

            {/* Historical Fast Facts */}
            <div className="mt-8 pt-6 border-t border-stone-200">
              <h3 className="font-heading font-bold text-stone-900 text-sm uppercase tracking-wider mb-3">
                Key Historical Markers:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {historicalMarkers.map((marker, mIdx) => (
                  <div
                    key={mIdx}
                    className="flex items-start gap-2.5 bg-stone-50 p-3.5 rounded-xl border border-stone-200 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-stone-900">{marker.label}</span>
                      <p className="text-stone-600 mt-0.5">{marker.val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Visual Timeline */}
          <div className="lg:col-span-5">
            <div className="bg-stone-50 rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-xs">
              <h3 className="font-heading text-lg font-bold text-stone-900 mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#14532d]" />
                <span>Chronological Milestones</span>
              </h3>

              <div className="relative pl-6 space-y-7 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-yellow-500 before:via-emerald-600 before:to-[#14532d]">
                {timelineMilestones.map((item, idx) => (
                  <div key={idx} className="relative group">
                    {/* Timeline dot */}
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-white border-3 border-[#14532d] shadow-2xs" />

                    <div>
                      <span className="text-xs font-mono font-bold text-yellow-900 bg-yellow-100/80 px-2.5 py-0.5 rounded border border-yellow-200">
                        {item.year}
                      </span>
                      <h4 className="font-semibold text-stone-900 text-sm mt-1.5">
                        {item.title}
                      </h4>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Geographical Quote */}
              <div className="mt-8 pt-6 border-t border-stone-200 bg-amber-50/60 p-4 rounded-xl border border-amber-200/70">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-950 italic font-academic">
                    "{geographicalQuote}"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
