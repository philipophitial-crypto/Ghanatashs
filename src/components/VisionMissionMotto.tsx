import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { SchoolCrest } from './SchoolCrest';

export const VisionMissionMotto: React.FC = () => {
  const { schoolInfo } = useSchool();

  return (
    <section className="py-20 bg-stone-50 border-y border-stone-200 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <p className="text-xs font-bold uppercase tracking-widest text-[#14532d] mb-1.5">
            Guiding Institutional Philosophy
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#14532d] tracking-tight">
            Vision, Mission &amp; Motto
          </h2>
          <p className="text-sm sm:text-base text-stone-600 mt-2 font-academic">
            The enduring ideological pillars guiding Ghanata Senior High School since 1936.
          </p>
        </div>

        {/* 3 Core Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: School Motto */}
          <div className="bg-white rounded-2xl p-7 shadow-xs border border-stone-200 flex flex-col justify-between transition-shadow duration-200 hover:shadow-md">
            <div>
              <span className="text-xs font-bold text-yellow-800 uppercase tracking-widest">
                School Motto
              </span>
              <h3 className="text-2xl font-bold font-heading text-stone-900 mt-1 mb-2">
                {schoolInfo.mottoLatin}
              </h3>
              <p className="text-base font-academic italic text-yellow-800 font-semibold mb-4">
                "{schoolInfo.mottoEnglish}"
              </p>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed text-justify">
                "Carpe Diem" challenges every student and tutor to seize every golden hour, opportunity, and challenge with unwavering diligence, urgency, and moral resolve.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 flex items-center gap-2.5 text-xs text-yellow-800 font-medium">
              <SchoolCrest size="sm" />
              <span>Emblazoned on the official Ghanata Crest</span>
            </div>
          </div>

          {/* Card 2: Vision Statement */}
          <div className="bg-white rounded-2xl p-7 shadow-xs border border-stone-200 flex flex-col justify-between transition-shadow duration-200 hover:shadow-md">
            <div>
              <span className="text-xs font-bold text-[#14532d] uppercase tracking-widest">
                Our Vision
              </span>
              <h3 className="text-xl font-bold font-heading text-stone-900 mt-1 mb-3">
                Center of National Distinction
              </h3>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed text-justify">
                {schoolInfo.vision}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-500 font-medium">
              Ghana Education Service · Category A High School
            </div>
          </div>

          {/* Card 3: Mission Statement */}
          <div className="bg-white rounded-2xl p-7 shadow-xs border border-stone-200 flex flex-col justify-between transition-shadow duration-200 hover:shadow-md">
            <div>
              <span className="text-xs font-bold text-yellow-800 uppercase tracking-widest">
                Our Mission
              </span>
              <h3 className="text-xl font-bold font-heading text-stone-900 mt-1 mb-3">
                Holistic Education &amp; Service
              </h3>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed text-justify">
                {schoolInfo.mission}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-500 font-medium">
              Nurturing Responsible Citizens Since 1936
            </div>
          </div>
        </div>

        {/* Core Values Strip */}
        <div className="mt-12 bg-white rounded-xl p-5 border border-stone-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs font-bold text-stone-500 uppercase tracking-wider">
            Ghanata SHS Core Values:
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {schoolInfo.coreValues.map((val, idx) => (
              <span
                key={idx}
                className="text-xs font-semibold text-stone-800 bg-stone-100 px-3 py-1.5 rounded-md border border-stone-200 transition-colors"
              >
                {val}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
