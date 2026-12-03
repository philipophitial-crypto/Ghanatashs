import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import { SchoolCrest } from './SchoolCrest';
import { ACADEMIC_PROGRAMS, HOUSES_DATA, DEFAULT_SCHOOL_INFO } from '../data/defaultData';
import { AnthemAudioPlayer } from './AnthemAudioPlayer';
import { triggerFanfareDownload } from '../utils/audioFanfare';
import { PerspectiveSection, Reveal3D, Tilt3DCard, Floating3D } from './Motion3D';
import {
  GraduationCap,
  Home,
  Music,
  BookOpen,
  Award,
  Briefcase,
  Palette,
  Microscope,
  Sprout,
  Copy,
  Check,
  Download
} from 'lucide-react';

export const AcademicsSection: React.FC<{ initialSection?: 'programs' | 'houses' | 'anthem' }> = ({
  initialSection = 'programs'
}) => {
  const { schoolInfo, courseConfigs } = useSchool();
  const [activeSubPage, setActiveSubPage] = useState<'programs' | 'houses' | 'anthem'>(initialSection);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const programsList =
    schoolInfo?.academicPrograms && schoolInfo.academicPrograms.length > 0
      ? schoolInfo.academicPrograms
      : ACADEMIC_PROGRAMS;

  const housesList =
    schoolInfo?.houses && schoolInfo.houses.length > 0
      ? schoolInfo.houses
      : HOUSES_DATA;

  const courseEntries = Object.values(courseConfigs || {});
  const totalClassesCount = courseEntries.reduce((acc, c) => acc + (c.classes?.length || 0), 0);

  const anthem = schoolInfo?.anthem || DEFAULT_SCHOOL_INFO.anthem;
  const anthemTitle = anthem?.title || DEFAULT_SCHOOL_INFO.anthem.title;
  const anthemStanzas = (anthem?.stanzas && anthem.stanzas.length > 0)
    ? anthem.stanzas
    : DEFAULT_SCHOOL_INFO.anthem.stanzas;

  const handleCopyLyrics = () => {
    const text = `${anthemTitle}\nGhanata Senior High School, Dodowa\n\n${anthemStanzas.join('\n\n')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getProgramIcon = (id: string) => {
    switch (id) {
      case 'science': return Microscope;
      case 'arts': return BookOpen;
      case 'business': return Briefcase;
      case 'home-economics': return Award;
      case 'visual-arts': return Palette;
      case 'agriculture': return Sprout;
      default: return GraduationCap;
    }
  };

  return (
    <div className="py-12 sm:py-16 bg-stone-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        {/* Academics Sub-Page Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 bg-white p-2 rounded-2xl border border-stone-200 shadow-xs max-w-2xl mx-auto">
          <button
            onClick={() => setActiveSubPage('programs')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeSubPage === 'programs'
                ? 'bg-[#14532d] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Academic Programs & Classes</span>
          </button>
          <button
            onClick={() => setActiveSubPage('houses')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeSubPage === 'houses'
                ? 'bg-[#14532d] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Houses of Residence</span>
          </button>
          <button
            onClick={() => setActiveSubPage('anthem')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeSubPage === 'anthem'
                ? 'bg-[#14532d] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>School Anthem & Audio</span>
          </button>
        </div>

        {/* Section 1: Academic Programs */}
        {activeSubPage === 'programs' && (
        <PerspectiveSection depthIntensity="subtle">
          <div>
            <Reveal3D direction="zoom" className="text-center max-w-3xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-yellow-900 uppercase tracking-widest bg-yellow-100 px-3.5 py-1.5 rounded-full mb-3 border border-yellow-200">
                <span>Rigorous Academic Disciplines</span>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#14532d] tracking-tight">
                Academic Programs Offered
              </h2>
              <p className="text-stone-600 font-academic italic text-sm sm:text-base mt-2">
                Comprehensive secondary curricula designed to foster intellectual rigour and prepare students for leading global universities.
              </p>
            </Reveal3D>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {programsList.map((prog, idx) => {
                const Icon = getProgramIcon(prog.id);
                return (
                  <Reveal3D key={prog.id} delay={(idx % 3) * 0.08} direction="up" className="flex">
                    <Tilt3DCard
                      maxTilt={6}
                      glowColor="rgba(20, 83, 45, 0.12)"
                      className="w-full rounded-2xl flex"
                    >
                      <div className="bg-white rounded-2xl p-7 border border-stone-200 shadow-sm hover:shadow-xl hover:border-emerald-300/80 transition-all duration-300 flex flex-col justify-between w-full group">
                        <div>
                          <motion.div
                            whileHover={{ rotate: 8, scale: 1.08 }}
                            className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#14532d] mb-5 shadow-2xs"
                          >
                            <Icon className="w-6 h-6" />
                          </motion.div>
                          <h3 className="font-heading text-xl font-bold text-stone-900 mb-2">
                            {prog.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-4">
                            {prog.description}
                          </p>

                          <div className="space-y-2 pt-2 border-t border-stone-100">
                            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                              Elective Subjects:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {prog.electives.map((elec, i) => (
                                <span
                                  key={i}
                                  className="text-xs bg-stone-100 text-stone-800 px-2.5 py-1 rounded-md border border-stone-200"
                                >
                                  {elec}
                                </span>
                              ))}
                              <span className="text-xs bg-emerald-50 text-[#14532d] px-2.5 py-1 rounded-md border border-emerald-200 font-semibold italic">
                                etc.
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-stone-100">
                          <span className="text-[11px] font-semibold text-yellow-800 uppercase block">Career Pathways:</span>
                          <p className="text-xs text-stone-500 mt-0.5">{prog.careers}</p>
                        </div>
                      </div>
                    </Tilt3DCard>
                  </Reveal3D>
                );
              })}
            </div>

            {/* Official Course & Classes Distribution Grid */}
            <Reveal3D delay={0.1} direction="up">
              <div className="mt-12 bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
                  <div>
                    <span className="text-xs font-bold text-yellow-800 uppercase tracking-widest">
                      Academic Structure & Class Arms ({totalClassesCount} Classes Total)
                    </span>
                    <h3 className="font-heading text-xl font-extrabold text-[#14532d] mt-0.5">
                      Core Subjects & Class Arm Specifications
                    </h3>
                  </div>
                  <div className="text-xs text-stone-500">
                    Four Cores: <strong className="text-stone-800">Social Studies, General Science, General Mathematics, English Language</strong>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {courseEntries.map((cfg, idx) => {
                    const isScienceSpecial = cfg.name === 'Science' || !cfg.coreSubjects.includes('General Science');
                    const classListLabel =
                      cfg.classes.length > 1
                        ? `${cfg.classes[0]} to ${cfg.classes[cfg.classes.length - 1]}`
                        : (cfg.classes[0] || 'No classes');
                    return (
                      <motion.div
                        key={cfg.name || idx}
                        whileHover={{ y: -3, scale: 1.01 }}
                        transition={{ duration: 0.2 }}
                        className={`p-4 rounded-xl border space-y-2 transition-all hover:shadow-md ${
                          isScienceSpecial
                            ? 'border-yellow-400 bg-yellow-50/60 hover:bg-yellow-50'
                            : 'border-stone-200 bg-stone-50/80 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold text-stone-900">
                          <span className="font-heading text-sm text-[#14532d]">{cfg.name}</span>
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[11px] ${
                              isScienceSpecial ? 'bg-[#14532d] text-white' : 'bg-yellow-100 text-yellow-900'
                            }`}
                          >
                            {cfg.classes.length} {cfg.classes.length === 1 ? 'Class' : 'Classes'}
                          </span>
                        </div>
                        <p className="text-stone-600 text-[11px]">
                          <strong>Classes:</strong> {classListLabel}
                        </p>
                        <div
                          className={`text-[11px] pt-1 border-t ${
                            isScienceSpecial ? 'text-yellow-900 border-yellow-200' : 'text-stone-500 border-stone-200'
                          }`}
                        >
                          <span className={`font-semibold block ${isScienceSpecial ? 'text-yellow-800' : 'text-emerald-700'}`}>
                            {isScienceSpecial ? 'Special Curriculum Rule:' : 'Core subjects:'}
                          </span>
                          {cfg.coreSubjects.join(', ')} + {cfg.defaultElectives.length} Elective options.
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </Reveal3D>
          </div>
        </PerspectiveSection>
        )}

        {/* Section 2: School Houses of Residence */}
        {activeSubPage === 'houses' && (
        <PerspectiveSection depthIntensity="subtle">
          <div className="pt-2">
            <Reveal3D direction="zoom" className="text-center max-w-3xl mx-auto mb-14">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#14532d] uppercase tracking-widest bg-emerald-100 px-3.5 py-1.5 rounded-full mb-3 border border-emerald-200">
                <Home className="w-3.5 h-3.5 text-[#14532d]" />
                <span>Co-Curricular Community</span>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#14532d] tracking-tight">
                School Houses of Residence
              </h2>
              <p className="text-stone-600 font-academic italic text-sm sm:text-base mt-2">
                The vibrant residential houses fostering camaraderie, sportsmanship, and leadership competitions.
              </p>
            </Reveal3D>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {housesList.map((house, idx) => (
                <Reveal3D key={idx} delay={(idx % 3) * 0.08} direction="up" className="flex">
                  <Tilt3DCard maxTilt={6} glowColor="rgba(250, 204, 21, 0.14)" className="w-full rounded-2xl flex">
                    <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm hover:border-[#14532d]/40 hover:shadow-lg transition-all w-full">
                      <div className="flex items-center gap-3 mb-4">
                        <motion.div
                          whileHover={{ scale: 1.12, rotate: -6 }}
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-heading font-bold text-white shadow-sm shrink-0"
                          style={{ backgroundColor: house.color }}
                        >
                          {idx + 1}
                        </motion.div>
                        <div>
                          <h3 className="font-heading text-base font-bold text-stone-900">
                            {house.name}
                          </h3>
                          <p className="text-xs text-yellow-800 font-serif italic font-semibold">
                            "{house.motto}"
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">
                        {house.description}
                      </p>
                    </div>
                  </Tilt3DCard>
                </Reveal3D>
              ))}
            </div>
          </div>
        </PerspectiveSection>
        )}

        {/* Section 3: School Anthem & Ceremonial Fanfare Audio (Clean Editorial White Edition) */}
        {activeSubPage === 'anthem' && (
        <PerspectiveSection depthIntensity="subtle">
          <div id="school-anthem-section" className="bg-white text-stone-900 rounded-3xl p-6 sm:p-12 shadow-sm border border-stone-200 relative overflow-hidden scroll-mt-24">
            <div className="max-w-3xl mx-auto text-center space-y-6 relative z-10">
              <Reveal3D direction="zoom">
                <Floating3D duration={5} amplitude={4} rotateAmplitude={2} className="inline-block">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 mx-auto flex items-center justify-center text-[#14532d] border border-emerald-200 shadow-2xs">
                    <Music className="w-7 h-7" />
                  </div>
                </Floating3D>
              </Reveal3D>

              <Reveal3D delay={0.06} direction="up" className="space-y-2.5">
                <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-widest text-stone-500">
                  <SchoolCrest size="sm" />
                  <span>Official Ghanata Anthem</span>
                </div>
                <h3 className="font-heading text-2xl sm:text-4xl font-extrabold tracking-tight text-[#14532d]">
                  {anthemTitle}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 font-academic italic max-w-xl mx-auto">
                  The revered hymn of Ghanata Senior High School, celebrating God's grace, the eagle's flight, and the eternal crown of victory.
                </p>
              </Reveal3D>

              {/* Ceremonial Audio Player with Waveform & Download */}
              <Reveal3D delay={0.12} direction="up" className="pt-2 max-w-2xl mx-auto w-full text-left">
                <AnthemAudioPlayer />
              </Reveal3D>

              {/* Quick interactive action bar */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    triggerFanfareDownload('Ghanata_Senior_High_School_Anthem.wav');
                    setDownloaded(true);
                    setTimeout(() => setDownloaded(false), 2500);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#14532d] hover:bg-emerald-800 text-white font-heading text-xs font-bold transition-all shadow-sm cursor-pointer"
                >
                  {downloaded ? <Check className="w-4 h-4 text-yellow-300" /> : <Download className="w-4 h-4" />}
                  <span>{downloaded ? 'Downloading Fanfare...' : 'Download Fanfare (.wav)'}</span>
                </motion.button>

                <motion.a
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  href={(schoolInfo.anthem?.audioUrl && schoolInfo.anthem.audioUrl !== 'stored_in_google_cloud') ? schoolInfo.anthem.audioUrl : "/assets/aistudio/Ghanata_Senior_High_School_Anthem_53734867.mp3"}
                  download={schoolInfo.anthem?.audioFileName || "Ghanata_Senior_High_School_Anthem_53734867.mp3"}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 font-heading text-xs font-bold transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4 text-amber-800" />
                  <span>{schoolInfo.anthem?.audioFileName ? `Download Official Anthem (${schoolInfo.anthem.audioFileName.slice(-3).toUpperCase()})` : 'Download Official Anthem (MP3)'}</span>
                </motion.a>

                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCopyLyrics}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-50 hover:bg-stone-100 text-stone-800 border border-stone-200 font-heading text-xs font-semibold transition-all hover:border-stone-300 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4 text-stone-600" />}
                  <span>{copied ? 'Lyrics Copied to Clipboard!' : 'Copy Official Lyrics'}</span>
                </motion.button>
              </div>

              {/* Stanzas Display */}
              <div className="space-y-5 pt-4 text-stone-800 font-serif text-base sm:text-lg leading-relaxed">
                {anthemStanzas.map((stanza, idx) => {
                  const isChorus = stanza.startsWith('Chorus:') || idx === 1;
                  const cleanStanza = stanza.replace(/^Chorus:\n?/, '');

                  return (
                    <Reveal3D key={idx} delay={idx * 0.1} direction="up">
                      <Tilt3DCard
                        maxTilt={2}
                        glowColor={isChorus ? 'rgba(20, 83, 45, 0.06)' : 'rgba(0, 0, 0, 0.03)'}
                        className="rounded-2xl"
                      >
                        <div
                          className={`p-6 sm:p-8 rounded-2xl border transition-all text-center ${
                            isChorus
                              ? 'bg-amber-50/55 border-amber-200/90 shadow-2xs'
                              : 'bg-stone-50/75 border-stone-200'
                          }`}
                        >
                          <div className="mb-3">
                            <span
                              className={`text-[11px] font-bold uppercase tracking-widest font-heading ${
                                isChorus
                                  ? 'text-[#14532d]'
                                  : 'text-stone-500'
                              }`}
                            >
                              {isChorus ? 'Chorus / Refrain' : (idx === 0 ? 'Stanza I · Invocation & Excellence' : `Stanza ${idx + 1}`)}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {cleanStanza.split('\n').map((line, lIdx) => {
                              if (!line.trim()) {
                                return <div key={lIdx} className="h-3" />;
                              }
                              const isHighlight =
                                line.toLowerCase().includes('sempe merabllis') ||
                                line.toLowerCase().includes('victorious our crown') ||
                                line.toLowerCase().includes('carpet diem');

                              return (
                                <p
                                  key={lIdx}
                                  className={`tracking-wide ${
                                    isHighlight ? 'text-[#14532d] font-semibold' : 'text-stone-800'
                                  }`}
                                >
                                  {line}
                                </p>
                              );
                            })}
                          </div>
                        </div>
                      </Tilt3DCard>
                    </Reveal3D>
                  );
                })}
              </div>

              {/* Institutional Seal & Motto Footer */}
              <div className="pt-5 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs text-stone-600 border-t border-stone-200">
                <div className="flex items-center gap-2">
                  <SchoolCrest size="sm" />
                  <span className="font-semibold tracking-wider text-[#14532d]">CARPE DIEM · SEMPER MIRABILIS</span>
                </div>
                <span className="hidden sm:inline text-stone-300">·</span>
                <span>Sung proudly at all official Ghanata ceremonies and assemblies.</span>
              </div>
            </div>
          </div>
        </PerspectiveSection>
        )}
      </div>
    </div>
  );
};
