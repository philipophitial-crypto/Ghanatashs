import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { SchoolCrest } from './SchoolCrest';
import {
  GraduationCap,
  BookOpen,
  Award,
  Music,
  Compass,
  Newspaper,
  Phone,
  ArrowRight,
  ChevronRight
} from 'lucide-react';

export const PortalSectionsNav: React.FC = () => {
  const { setActiveTab } = useSchool();

  const handleNav = (tabId: string) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id="portal-sections" className="py-12 sm:py-16 bg-white border-t border-stone-200 text-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Compact Curatorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-stone-200 gap-4">
          <div className="max-w-2xl space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#14532d]">
              <SchoolCrest size="sm" />
              <span>Campus Directory</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#14532d] tracking-tight">
              Explore Ghanata Senior High
            </h2>
            <p className="text-stone-600 font-academic italic text-xs sm:text-sm leading-relaxed">
              Discover our academic tracks, pioneer heritage dating to 1936, school leadership, and campus life in Dodowa.
            </p>
          </div>

          <div className="hidden sm:block text-right text-xs text-stone-500 font-serif">
            <span className="font-bold text-stone-800 uppercase tracking-wider block">Official Portal</span>
            <span>Category A Institution</span>
          </div>
        </div>

        {/* Compact 3-Pillar Architectural Gateway Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Pillar 1: Academic Programs & Curriculum (5 cols) */}
          <div className="lg:col-span-5 bg-stone-50/70 rounded-2xl p-5 sm:p-6 border border-stone-200 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <span className="font-mono text-[11px] font-bold text-yellow-800 uppercase tracking-widest">
                  01 / Formation
                </span>
                <span className="text-[11px] font-semibold text-stone-500">
                  6 Curricula Tracks
                </span>
              </div>

              <div>
                <h3 className="font-heading text-lg font-bold text-stone-900">
                  Academic Programs &amp; Classes
                </h3>
                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                  Rigorous secondary education across 39 classes with specialized elective combinations.
                </p>
              </div>

              {/* 6 Disciplines List */}
              <div className="space-y-1.5 pt-1">
                {[
                  { name: 'Science', desc: 'Physics, Chemistry, Biology, Elective Maths' },
                  { name: 'General Art', desc: 'Literature, Government, History, Economics' },
                  { name: 'Business', desc: 'Accounting, Management, Costing, Economics' },
                  { name: 'Home Economics', desc: 'Food & Nutrition, Management, Clothing' },
                  { name: 'Visual Art', desc: 'Graphic Design, Sculpture, Textiles, Ceramics' },
                  { name: 'Agric', desc: 'General Agriculture, Animal Husbandry, Crops' },
                ].map((track) => (
                  <div
                    key={track.name}
                    className="p-2 rounded-lg bg-white border border-stone-200/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#14532d]">{track.name}</span>
                      <span className="text-stone-500 ml-1.5 text-[11px] hidden sm:inline">({track.desc})</span>
                    </div>
                    <span className="font-mono text-[10px] text-stone-400">GES</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-stone-200">
              <button
                type="button"
                onClick={() => handleNav('academics')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#14532d] hover:bg-[#0f3d21] text-white font-bold text-xs transition-colors flex items-center justify-between cursor-pointer shadow-2xs"
              >
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-yellow-300" />
                  <span>View All Academic Programs &amp; Classes</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Pillar 2 & 3: Heritage, Governance, Traditions & Secretariat (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            {/* Top Row: Heritage & Leadership Split Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Card A: School History & Founder */}
              <button
                type="button"
                onClick={() => handleNav('history')}
                className="group text-left bg-stone-50/70 rounded-2xl p-5 border border-stone-200 hover:border-[#14532d] transition-colors flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-stone-200 pb-2.5 mb-3">
                    <span className="font-mono text-[11px] font-bold text-yellow-800 uppercase tracking-widest">
                      02 / Heritage
                    </span>
                    <BookOpen className="w-4 h-4 text-[#14532d]" />
                  </div>

                  <h4 className="font-heading text-base font-bold text-stone-900 group-hover:text-[#14532d] transition-colors leading-snug">
                    School History &amp; Founder
                  </h4>
                  <p className="text-[11px] text-yellow-900 font-serif italic mt-0.5">
                    Rev. Emmanuel Osabutey-Aguedze
                  </p>
                  <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                    Established 1936 at Adidome and permanently relocated to Dodowa in 1957.
                  </p>
                </div>

                <div className="mt-5 pt-2.5 border-t border-stone-200 flex items-center justify-between text-xs font-bold text-[#14532d]">
                  <span>Explore History</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>

              {/* Card B: Head Teacher */}
              <button
                type="button"
                onClick={() => handleNav('headteacher')}
                className="group text-left bg-stone-50/70 rounded-2xl p-5 border border-stone-200 hover:border-[#14532d] transition-colors flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-stone-200 pb-2.5 mb-3">
                    <span className="font-mono text-[11px] font-bold text-yellow-800 uppercase tracking-widest">
                      03 / Governance
                    </span>
                    <Award className="w-4 h-4 text-[#14532d]" />
                  </div>

                  <h4 className="font-heading text-base font-bold text-stone-900 group-hover:text-[#14532d] transition-colors leading-snug">
                    Office of the Head Teacher
                  </h4>
                  <p className="text-[11px] text-yellow-900 font-serif italic mt-0.5">
                    Madam Constance Amofa
                  </p>
                  <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                    Read the official welcome address and administrative stewardship vision.
                  </p>
                </div>

                <div className="mt-5 pt-2.5 border-t border-stone-200 flex items-center justify-between text-xs font-bold text-[#14532d]">
                  <span>Meet Head Teacher</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            </div>

            {/* Bottom Row: Traditions, Anthem & Secretariat Index Panel */}
            <div className="bg-stone-50/70 rounded-2xl p-5 sm:p-6 border border-stone-200 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                <span className="font-mono text-[11px] font-bold text-yellow-800 uppercase tracking-widest">
                  04 / Traditions &amp; Campus Services
                </span>
                <span className="text-[11px] text-stone-400">Direct Links</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Anthem */}
                <button
                  type="button"
                  onClick={() => handleNav('anthem')}
                  className="group flex items-start gap-2.5 p-3 rounded-xl border border-stone-200 bg-white hover:border-[#14532d] transition-colors text-left cursor-pointer"
                >
                  <Music className="w-4 h-4 text-[#14532d] mt-0.5 shrink-0" />
                  <div>
                    <h5 className="font-heading text-xs font-bold text-stone-900 group-hover:text-[#14532d]">
                      School Anthem &amp; Audio
                    </h5>
                    <p className="text-[10px] text-stone-500 mt-0.5">
                      Official hymn &amp; brass fanfare.
                    </p>
                  </div>
                </button>

                {/* Vision */}
                <button
                  type="button"
                  onClick={() => handleNav('vision')}
                  className="group flex items-start gap-2.5 p-3 rounded-xl border border-stone-200 bg-white hover:border-[#14532d] transition-colors text-left cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#14532d] mt-0.5 shrink-0" />
                  <div>
                    <h5 className="font-heading text-xs font-bold text-stone-900 group-hover:text-[#14532d]">
                      Vision, Mission &amp; Motto
                    </h5>
                    <p className="text-[10px] text-stone-500 mt-0.5">
                      Carpe Diem &amp; core values.
                    </p>
                  </div>
                </button>

                {/* News */}
                <button
                  type="button"
                  onClick={() => handleNav('news')}
                  className="group flex items-start gap-2.5 p-3 rounded-xl border border-stone-200 bg-white hover:border-[#14532d] transition-colors text-left cursor-pointer"
                >
                  <Newspaper className="w-4 h-4 text-[#14532d] mt-0.5 shrink-0" />
                  <div>
                    <h5 className="font-heading text-xs font-bold text-stone-900 group-hover:text-[#14532d]">
                      Campus News &amp; Bulletins
                    </h5>
                    <p className="text-[10px] text-stone-500 mt-0.5">
                      Announcements &amp; releases.
                    </p>
                  </div>
                </button>

                {/* Contact */}
                <button
                  type="button"
                  onClick={() => handleNav('contact')}
                  className="group flex items-start gap-2.5 p-3 rounded-xl border border-stone-200 bg-white hover:border-[#14532d] transition-colors text-left cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-[#14532d] mt-0.5 shrink-0" />
                  <div>
                    <h5 className="font-heading text-xs font-bold text-stone-900 group-hover:text-[#14532d]">
                      Contact &amp; Registry
                    </h5>
                    <p className="text-[10px] text-stone-500 mt-0.5">
                      Dodowa location &amp; phone lines.
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
