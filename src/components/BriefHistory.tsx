import React from 'react';
import { motion } from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import { DEFAULT_SCHOOL_INFO } from '../data/defaultData';
import { SchoolCrest } from './SchoolCrest';
import { Landmark, Calendar, MapPin, CheckCircle } from 'lucide-react';
import { PerspectiveSection, ParallaxLayer, Reveal3D, Tilt3DCard } from './Motion3D';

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
    <section id="history-section" className="py-20 bg-white relative overflow-hidden">
      <PerspectiveSection depthIntensity="subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <Reveal3D direction="up">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-stone-200 gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-yellow-900 uppercase tracking-widest bg-yellow-100 px-3 py-1.5 rounded-full mb-3 border border-yellow-200">
                  <Landmark className="w-3.5 h-3.5 text-yellow-700" />
                  <span>Historical Legacy Since 1936</span>
                </div>
                <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#14532d] tracking-tight">
                  Brief History of Ghanata SHS
                </h2>
                <p className="text-stone-600 font-academic italic text-sm sm:text-base mt-1">
                  From Adidome to the foot of the Shai Hills in Dodowa · nearly nine decades of scholastic distinction.
                </p>
              </div>

              <Tilt3DCard maxTilt={5} className="rounded-xl">
                <div className="flex items-center gap-3 bg-stone-50 border border-stone-200 px-4 py-2.5 rounded-xl shadow-xs">
                  <SchoolCrest size="sm" />
                  <div>
                    <div className="text-xs font-bold text-stone-900 uppercase">Institutional Roots</div>
                    <div className="text-[11px] text-yellow-800 font-serif font-semibold">1936 to Present</div>
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </Reveal3D>

          {/* Narrative & Timeline Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Narrative: History Paragraphs */}
            <div className="lg:col-span-7 space-y-5 text-stone-700 leading-relaxed text-sm sm:text-base text-justify">
              {schoolInfo.briefHistory.map((paragraph, index) => (
                <Reveal3D key={index} delay={index * 0.08} direction="left">
                  <p className="first-letter:text-3xl first-letter:font-heading first-letter:font-bold first-letter:text-[#14532d] first-letter:mr-1">
                    {paragraph}
                  </p>
                </Reveal3D>
              ))}

              {/* Historical Fast Facts */}
              <Reveal3D delay={0.16} direction="up">
                <div className="mt-8 pt-6 border-t border-stone-200">
                  <h4 className="font-heading font-bold text-stone-900 text-sm uppercase tracking-wider mb-3">
                    Key Historical Markers:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {historicalMarkers.map((marker, mIdx) => (
                      <motion.div
                        key={mIdx}
                        whileHover={{ y: -2, scale: 1.01 }}
                        className="flex items-start gap-2 bg-stone-50 hover:bg-emerald-50/40 p-3.5 rounded-xl border border-stone-200 shadow-2xs transition-colors"
                      >
                        <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="font-semibold text-stone-900">{marker.label}</span>
                          <p className="text-stone-600">{marker.val}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </Reveal3D>
            </div>

            {/* Right Column: Visual Timeline at Distinct Parallax Depth */}
            <ParallaxLayer speed={-22} className="lg:col-span-5">
              <Reveal3D delay={0.12} direction="right">
                <Tilt3DCard maxTilt={5} glowColor="rgba(20, 83, 45, 0.08)" className="rounded-2xl">
                  <div className="bg-stone-50 rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm">
                    <h3 className="font-heading text-lg font-bold text-stone-900 mb-6 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#14532d]" />
                      <span>Chronological Milestones</span>
                    </h3>

                    <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-yellow-400 before:via-amber-400 before:to-[#14532d]">
                      {timelineMilestones.map((item, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: 16 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.25 }}
                          transition={{ duration: 0.45, delay: idx * 0.08 }}
                          className="relative group"
                        >
                          {/* Timeline dot */}
                          <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-white border-3 border-[#14532d] group-hover:scale-125 group-hover:border-yellow-500 transition-all shadow-xs" />

                          <div className="transition-transform duration-200 group-hover:translate-x-1">
                            <span className="text-xs font-mono font-bold text-yellow-900 bg-yellow-100 px-2.5 py-0.5 rounded border border-yellow-200/80">
                              {item.year}
                            </span>
                            <h4 className="font-semibold text-stone-900 text-sm mt-1.5">
                              {item.title}
                            </h4>
                            <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                              {item.detail}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Geographical Quote */}
                    <div className="mt-8 pt-6 border-t border-stone-200 bg-amber-50/70 p-4 rounded-xl border border-amber-200/80">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-amber-950 italic font-academic">
                          "{geographicalQuote}"
                        </p>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </Reveal3D>
            </ParallaxLayer>
          </div>
        </div>
      </PerspectiveSection>
    </section>
  );
};
