import React from 'react';
import { motion } from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import { SchoolCrest } from './SchoolCrest';
import { Mail, Phone, MapPin, Settings, GraduationCap } from 'lucide-react';
import { Reveal3D } from './Motion3D';

export const Footer: React.FC = () => {
  const { schoolInfo, headTeacher, founder, setActiveTab } = useSchool();

  const handleNav = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="no-print relative bg-stone-950 text-stone-300 border-t-4 border-[#14532d] overflow-x-clip">
      {/* Ambient top glow */}
      <div aria-hidden="true" className="absolute top-0 left-1/2 -translate-x-1/2 w-[540px] h-40 bg-emerald-700/15 blur-3xl pointer-events-none" />

      {/* Top Banner */}
      <div className="relative bg-[#14532d] text-yellow-100 py-3 px-4 sm:px-8 border-b border-yellow-500/30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-heading font-bold text-yellow-300 uppercase">{schoolInfo.mottoLatin}</span>
            <span>·</span>
            <span>{schoolInfo.mottoEnglish}</span>
            <span>·</span>
            <span className="hidden sm:inline">{schoolInfo.secondaryMotto}</span>
          </div>

          <motion.button
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleNav('developer')}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-stone-950/40 hover:bg-stone-950/70 text-yellow-300 font-semibold text-xs border border-yellow-400/40 transition-colors cursor-pointer shadow-xs"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Developer Portal (Update Headteacher & Records)</span>
          </motion.button>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">

          {/* Col 1: Brand & Logo & Motto */}
          <Reveal3D direction="up" delay={0.04} className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <motion.div whileHover={{ rotateY: 12, scale: 1.05 }} style={{ transformPerspective: 800 }}>
                <SchoolCrest size="md" />
              </motion.div>
              <div>
                <h3 className="font-heading font-bold text-lg text-white uppercase">
                  {schoolInfo.name}
                </h3>
                <p className="text-xs text-yellow-400 font-semibold">
                  {schoolInfo.town}, {schoolInfo.region} · Est. {schoolInfo.established}
                </p>
              </div>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed text-justify">
              Established on 2nd February, {schoolInfo.established} by <strong className="text-stone-200">{founder.name}</strong> as {founder.originalName}, relocating to {schoolInfo.town} in {founder.relocationYear}. {schoolInfo.category} dedicated to academic distinction and moral integrity.
            </p>

            <div className="pt-2 text-xs text-yellow-300 font-serif italic">
              "{schoolInfo.mottoLatin}" · {schoolInfo.mottoEnglish}
            </div>

            {/* Founder & Headteacher quick reference */}
            <div className="pt-2 border-t border-stone-800 text-[11px] text-stone-400 space-y-1">
              <div>
                <span className="text-stone-300 font-semibold">Founder:</span> {founder.name} ({founder.yearsOfLife})
              </div>
              <div>
                <span className="text-stone-300 font-semibold">Current {headTeacher.title || 'Headmistress'}:</span> {headTeacher.name}
              </div>
            </div>
          </Reveal3D>

          {/* Col 2: Quick Links */}
          <Reveal3D direction="up" delay={0.12} className="lg:col-span-3 space-y-3">
            <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => handleNav('home')}
                  className="hover:text-yellow-300 hover:translate-x-1 transition-all cursor-pointer inline-block"
                >
                  Home (Vision, Mission & Motto)
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('history')}
                  className="hover:text-yellow-300 hover:translate-x-1 transition-all cursor-pointer inline-block"
                >
                  Brief History & Founder Tribute
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('pta')}
                  className="hover:text-yellow-300 hover:translate-x-1 transition-all cursor-pointer text-yellow-300 inline-block"
                >
                  PTA Portal (Parent Announcements)
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('academics')}
                  className="hover:text-yellow-300 hover:translate-x-1 transition-all cursor-pointer inline-block"
                >
                  Academic Programs, Houses & School Anthem
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('contact')}
                  className="hover:text-yellow-300 hover:translate-x-1 transition-all cursor-pointer inline-block"
                >
                  Secretariat & Contact
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('developer')}
                  className="hover:text-yellow-300 hover:translate-x-1 transition-all font-medium text-stone-400 cursor-pointer flex items-center gap-1.5 pt-0.5"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Developer & Admin Page</span>
                </button>
              </li>
            </ul>
          </Reveal3D>

          {/* Col 3: Official Contact & Address */}
          <Reveal3D direction="up" delay={0.18} className="lg:col-span-4 space-y-3">
            <h4 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
              Official School Address
            </h4>

            <div className="space-y-2.5 text-xs text-stone-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-white font-semibold block">Postal Address (P.O. Box):</span>
                  <span>{schoolInfo.postOfficeBox}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-white font-semibold block">Official Email:</span>
                  <span className="font-mono text-stone-300">{schoolInfo.email}</span>
                  <span className="block font-mono text-stone-400 text-[11px]">{schoolInfo.secondaryEmail}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-white font-semibold block">Telephone:</span>
                  <span>{schoolInfo.phone}</span>
                </div>
              </div>
            </div>

            <div className="pt-3">
              <div className="bg-stone-900 border border-stone-800 rounded-lg p-3 text-[11px] text-stone-400">
                <span className="text-yellow-400 font-bold block mb-0.5">Accreditation:</span>
                {schoolInfo.accreditation || 'Ghana Education Service (GES) · Ministry of Education, Republic of Ghana.'}
              </div>
            </div>
          </Reveal3D>

        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-12 pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div>
            © {new Date().getFullYear()} {schoolInfo.name}, {schoolInfo.town}. All Rights Reserved.
          </div>
          <div className="flex items-center gap-2">
            <span>Motto: "{schoolInfo.mottoLatin}"</span>
            <span>·</span>
            <span>Founded by {founder.name} ({founder.foundingYear})</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

