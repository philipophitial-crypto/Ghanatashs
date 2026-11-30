import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import {
  Users,
  Calendar,
  Clock,
  MapPin,
  Search,
  FileText,
  ChevronRight,
} from 'lucide-react';
import { PtaNotice } from '../types';
import { PerspectiveSection, Reveal3D, Tilt3DCard } from './Motion3D';

export const PtaPage: React.FC = () => {
  const { ptaNotices } = useSchool();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNotice, setSelectedNotice] = useState<PtaNotice | null>(null);

  const categories = [
    'All',
    'General Meeting',
    'Levies & Welfare',
    'Academic Report',
    'Development Projects',
    'Emergency Notice'
  ];

  const filteredNotices = ptaNotices.filter(notice => {
    if (selectedCategory !== 'All' && notice.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        notice.title.toLowerCase().includes(q) ||
        notice.content.toLowerCase().includes(q) ||
        notice.summary.toLowerCase().includes(q) ||
        notice.author.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getPriorityBadge = (priority: PtaNotice['priority']) => {
    switch (priority) {
      case 'Urgent':
        return <span className="bg-rose-100 text-rose-800 border border-rose-300 font-bold px-2 py-0.5 rounded text-[10px] uppercase">Urgent Notice</span>;
      case 'Important':
        return <span className="bg-amber-100 text-amber-800 border border-amber-300 font-semibold px-2 py-0.5 rounded text-[10px] uppercase">Important</span>;
      default:
        return <span className="bg-stone-100 text-stone-700 border border-stone-200 px-2 py-0.5 rounded text-[10px] uppercase">General</span>;
    }
  };

  return (
    <div className="py-12 bg-gradient-to-b from-stone-100/80 via-stone-50 to-stone-100/70 min-h-screen overflow-x-clip">
      <PerspectiveSection depthIntensity="subtle" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

        {/* Top Institutional Header */}
        <Reveal3D direction="up">
          <Tilt3DCard maxTilt={3.5} scaleOnHover={1.005} glowColor="rgba(250, 204, 21, 0.14)" className="rounded-3xl">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-yellow-500/12 rounded-full blur-3xl pointer-events-none" />

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                <div className="space-y-3 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-yellow-900 uppercase tracking-widest bg-yellow-100 px-3.5 py-1.5 rounded-full border border-yellow-200 shadow-xs">
                    <Users className="w-3.5 h-3.5 text-yellow-700" />
                    <span>Parent-Teacher Association (PTA) Portal</span>
                  </div>
                  <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#14532d] tracking-tight">
                    Ghanata Parent-Teacher Association
                  </h1>
                  <p className="text-stone-600 text-sm sm:text-base font-academic leading-relaxed text-justify">
                    Official communication channel for parents and guardians of Ghanata Senior High School, Dodowa. Stay informed on statutory meetings, academic progress reviews, welfare levies, and ongoing development projects.
                  </p>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </Reveal3D>

        {/* Filter and Search Bar (Shown only when there are active announcements) */}
        {ptaNotices.length > 0 && (
          <Reveal3D direction="up" delay={0.05}>
            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                {/* Search input */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search PTA announcements, agendas, levies..."
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#14532d] bg-stone-50"
                  />
                </div>

                {/* Category filter pills */}
                <div className="flex flex-wrap gap-1.5 items-center">
                  {categories.map((cat) => (
                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.96 }}
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#14532d] text-white font-bold shadow-xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {cat}
                    </motion.button>
                  ))}
                </div>

              </div>

              <div className="text-xs text-stone-500 flex items-center justify-between pt-2 border-t border-stone-100">
                <span>Showing {filteredNotices.length} official PTA announcements</span>
                <span className="font-mono text-[11px]">Updated regularly by the PTA Executive Secretariat</span>
              </div>
            </div>
          </Reveal3D>
        )}

        {/* Notices Feed Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {filteredNotices.map((notice, idx) => (
            <Reveal3D key={notice.id} direction="up" delay={Math.min(idx * 0.06, 0.3)}>
              <Tilt3DCard maxTilt={5} glowColor="rgba(20, 83, 45, 0.12)" className="rounded-2xl">
                <div className="bg-white rounded-2xl p-6 sm:p-7 border border-stone-200 shadow-sm hover:shadow-xl transition-shadow flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-yellow-900 uppercase tracking-wider bg-yellow-100 px-2.5 py-0.5 rounded">
                          {notice.category}
                        </span>
                        {getPriorityBadge(notice.priority)}
                      </div>
                      <span className="text-xs text-stone-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {notice.date}
                      </span>
                    </div>

                    <h3 className="font-heading text-lg sm:text-xl font-bold text-stone-900 leading-snug">
                      {notice.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
                      {notice.summary}
                    </p>

                    {/* Venue & Time if present */}
                    {(notice.venue || notice.time) && (
                      <div className="mt-4 pt-3 border-t border-stone-100 bg-stone-50/70 p-3 rounded-xl space-y-1 text-xs text-stone-700">
                        {notice.venue && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-yellow-700 flex-shrink-0" />
                            <span>Venue: <strong>{notice.venue}</strong></span>
                          </div>
                        )}
                        {notice.time && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-yellow-700 flex-shrink-0" />
                            <span>Schedule: <strong>{notice.time}</strong></span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-[11px] text-stone-500 font-serif italic">
                      Issued by: {notice.author}
                    </span>

                    <button
                      onClick={() => setSelectedNotice(notice)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#14532d] hover:text-[#0b331c] hover:underline cursor-pointer"
                    >
                      <span>Read Full Notice</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Tilt3DCard>
            </Reveal3D>
          ))}

          {filteredNotices.length === 0 && (
            <Reveal3D direction="zoom" className="md:col-span-2">
              <div className="bg-white rounded-2xl p-10 text-center border border-stone-200 text-stone-500 space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mx-auto text-stone-400">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-stone-800">No Announcements at this time</h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
                  All announcements have been cleared. When new statutory notices, meeting agendas, or memos are issued by the PTA Secretariat, they will appear here.
                </p>
              </div>
            </Reveal3D>
          )}
        </div>

        {/* PTA Executive Committee & Contacts Section */}
        <Reveal3D direction="up" delay={0.1}>
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-6">
            <div className="border-b border-stone-200 pb-4">
              <span className="text-xs font-bold text-yellow-900 uppercase tracking-widest">
                Governance & Representation
              </span>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-stone-900 mt-1">
                PTA Executive Council & Liaison Officers
              </h2>
              <p className="text-xs text-stone-500">
                Elected parent representatives working harmoniously with school authorities to uplift student welfare.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { portfolio: 'Executive Portfolio', title: 'Office of the PTA Chairman', desc: 'Representative of Parent Body' },
                { portfolio: 'Executive Portfolio', title: 'Office of the PTA Vice-Chairperson', desc: 'Welfare & Boarding Oversight' },
                { portfolio: 'Executive Portfolio', title: 'Office of the PTA Financial Secretary', desc: 'Audit & Treasury Records' },
                { portfolio: 'Ex-Officio Portfolio', title: 'Office of the Headmaster', desc: 'Liaison to Ghana Education Service' },
              ].map((officer, i) => (
                <Tilt3DCard key={i} maxTilt={6} glowColor="rgba(234, 179, 8, 0.14)" className="rounded-xl">
                  <div className="bg-stone-50 hover:bg-white p-4 rounded-xl border border-stone-200 transition-colors h-full">
                    <span className="text-[10px] font-bold text-yellow-900 uppercase">{officer.portfolio}</span>
                    <h4 className="font-heading font-bold text-stone-900 text-sm mt-0.5">{officer.title}</h4>
                    <p className="text-[11px] text-stone-500 mt-1">{officer.desc}</p>
                  </div>
                </Tilt3DCard>
              ))}
            </div>
          </div>
        </Reveal3D>

      </PerspectiveSection>

      {/* Notice Detail Modal */}
      <AnimatePresence>
        {selectedNotice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-stone-200 space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-yellow-900 uppercase bg-yellow-100 px-2 py-0.5 rounded">
                      {selectedNotice.category}
                    </span>
                    {getPriorityBadge(selectedNotice.priority)}
                  </div>
                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-stone-900">
                    {selectedNotice.title}
                  </h2>
                  <div className="text-xs text-stone-500 mt-1 flex items-center gap-3">
                    <span>Date: {selectedNotice.date}</span>
                    <span>·</span>
                    <span>Issued by: {selectedNotice.author}</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedNotice(null)}
                  className="text-stone-400 hover:text-stone-800 text-2xl font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {(selectedNotice.venue || selectedNotice.time) && (
                <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 text-xs space-y-1">
                  {selectedNotice.venue && (
                    <div><strong>Venue:</strong> {selectedNotice.venue}</div>
                  )}
                  {selectedNotice.time && (
                    <div><strong>Time / Hours:</strong> {selectedNotice.time}</div>
                  )}
                </div>
              )}

              <div className="text-xs sm:text-sm text-stone-700 leading-relaxed space-y-3 whitespace-pre-line text-justify font-sans">
                {selectedNotice.content}
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
                <span className="text-[11px] text-stone-500">
                  Official Ghanata SHS PTA Document
                </span>
                <button
                  onClick={() => setSelectedNotice(null)}
                  className="px-4 py-2 bg-[#14532d] hover:bg-[#0b331c] text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer"
                >
                  Close Notice
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

