import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { SchoolCrest } from './SchoolCrest';
import { Settings } from 'lucide-react';

export const Footer: React.FC = () => {
  const { schoolInfo, headTeacher, setActiveTab } = useSchool();

  const handleNav = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="no-print bg-[#071f12] text-stone-300 border-t border-yellow-500/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        {/* Main Editorial Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-10">
          {/* Brand & Institutional Identity */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3.5">
              <SchoolCrest size="md" />
              <div>
                <h3 className="font-heading font-bold text-lg text-white tracking-tight">
                  {schoolInfo.name}
                </h3>
                <p className="text-xs text-yellow-300/90 font-medium">
                  {schoolInfo.town}, {schoolInfo.region} · Est. {schoolInfo.established}
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed max-w-md">
              {schoolInfo.category} committed to academic excellence, moral discipline, and holistic student formation beneath the Shai Hills.
            </p>

            <div className="pt-1 text-xs text-stone-400 space-y-1">
              <p className="font-academic italic text-yellow-300 text-sm">
                "{schoolInfo.mottoLatin}" · {schoolInfo.mottoEnglish}
              </p>
              <p>
                {headTeacher.title || 'Headmistress'}: <span className="text-stone-200 font-medium">{headTeacher.name}</span>
              </p>
            </div>
          </div>

          {/* Balanced Three-Column Navigation Links */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-6">
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-widest">
                School
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <button
                    onClick={() => handleNav('home')}
                    className="text-stone-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('vision')}
                    className="text-stone-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Vision &amp; Values
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('history')}
                    className="text-stone-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    History &amp; Founder
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-widest">
                Campus
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <button
                    onClick={() => handleNav('headteacher')}
                    className="text-stone-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Head Teacher
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('academics')}
                    className="text-stone-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Academics
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('news')}
                    className="text-stone-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    News
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-widest">
                Connect
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <button
                    onClick={() => handleNav('anthem')}
                    className="text-stone-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    School Anthem
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('pta')}
                    className="text-stone-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    PTA Notices
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('contact')}
                    className="text-stone-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Direct Contact Summary */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-widest">
              Contact
            </h4>
            <div className="space-y-2 text-xs sm:text-sm text-stone-300 leading-relaxed">
              <p>{schoolInfo.postOfficeBox}</p>
              <p className="text-stone-200 font-medium">{schoolInfo.email}</p>
              <p className="tabular-nums text-stone-300">{schoolInfo.phone}</p>
              <p className="text-xs text-stone-400 pt-1">
                {schoolInfo.accreditation || 'Ghana Education Service (GES)'}
              </p>
            </div>
          </div>
        </div>

        {/* Quiet Copyright & Portal Link Bar */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <div>
            © {new Date().getFullYear()} {schoolInfo.name} · {schoolInfo.town}, {schoolInfo.country}
          </div>

          <button
            onClick={() => handleNav('developer')}
            className="inline-flex items-center gap-1.5 text-stone-400 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Developer Portal</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
