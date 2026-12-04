import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { SchoolCrest } from './SchoolCrest';

export const PortalSectionsNav: React.FC = () => {
  const { setActiveTab } = useSchool();

  const handleNav = (tabId: string) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sections = [
    { id: 'history', title: 'School History & Founder', subtitle: 'Heritage & 1936 Roots' },
    { id: 'academics', title: 'Academic Programs & Classes', subtitle: '6 GES Tracks & 39 Classes' },
    { id: 'gallery', title: 'School Gallery', subtitle: 'Photos & Videos · Campus, Ceremonials & Others' },
    { id: 'anthem', title: 'School Anthem & Fanfare', subtitle: 'Official Hymn & Audio' },
    { id: 'vision', title: 'Vision, Mission & Motto', subtitle: 'Carpe Diem Core Ideals' },
    { id: 'headteacher', title: 'Office of the Head Teacher', subtitle: 'Madam Constance Amofa' },
    { id: 'news', title: 'Campus News & Bulletins', subtitle: 'Official Announcements' },
    { id: 'contact', title: 'Contact & Secretariat', subtitle: 'Dodowa Valley Campus' },
  ];

  return (
    <section id="portal-sections" className="py-12 sm:py-16 bg-white border-t border-stone-200 text-stone-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Simple Clean Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#14532d]">
            <SchoolCrest size="sm" />
            <span>Campus Directory</span>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#14532d] tracking-tight">
            Explore School Sections
          </h2>
          <p className="text-stone-600 font-academic italic text-xs sm:text-sm">
            Tap any section below to view its dedicated page and details.
          </p>
        </div>

        {/* Simple Clean Button List */}
        <div className="space-y-3">
          {sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleNav(sec.id)}
              className="w-full text-left bg-stone-50 hover:bg-emerald-50/60 p-4 rounded-xl border border-stone-200 hover:border-emerald-300 transition-colors flex items-center justify-between cursor-pointer group"
            >
              <div>
                <h3 className="font-heading text-sm sm:text-base font-bold text-stone-900 group-hover:text-[#14532d] transition-colors">
                  {sec.title}
                </h3>
                <p className="text-xs text-stone-500 font-serif italic mt-0.5">
                  {sec.subtitle}
                </p>
              </div>

              <span className="text-xs font-semibold text-[#14532d] bg-white px-3 py-1.5 rounded-lg border border-stone-200 group-hover:border-[#14532d] shadow-2xs shrink-0">
                View Page
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
