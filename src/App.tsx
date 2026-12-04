import React from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { SchoolProvider, useSchool } from './context/SchoolContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BriefHistory } from './components/BriefHistory';
import { VisionMissionMotto } from './components/VisionMissionMotto';
import { FounderSection } from './components/FounderSection';
import { HeadTeacherSection } from './components/HeadTeacherSection';
import { ContactInfoSection } from './components/ContactInfoSection';
import { DeveloperPortal } from './components/DeveloperPortal';
import { AcademicsSection } from './components/AcademicsSection';
import { NewsEventsPage } from './components/NewsEventsPage';
import { GalleryPage } from './components/GalleryPage';
import { PortalSectionsNav } from './components/PortalSectionsNav';
import { Footer } from './components/Footer';

const MainContent: React.FC = () => {
  const { activeTab } = useSchool();

  return (
    <main className="min-h-screen flex flex-col justify-between pb-16 md:pb-0 overflow-x-clip">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeTab === 'home' && (
            <>
              <Hero />
              <PortalSectionsNav />
            </>
          )}

          {activeTab === 'vision' && <VisionMissionMotto />}

          {activeTab === 'headteacher' && <HeadTeacherSection />}

          {activeTab === 'news' && <NewsEventsPage />}

          {activeTab === 'gallery' && <GalleryPage />}

          {activeTab === 'developer' && <DeveloperPortal />}

          {activeTab === 'academics' && <AcademicsSection key="academics-programs" initialSection="programs" />}

          {activeTab === 'anthem' && <AcademicsSection key="academics-anthem" initialSection="anthem" />}

          {activeTab === 'history' && (
            <>
              <BriefHistory />
              <FounderSection />
            </>
          )}

          {activeTab === 'contact' && <ContactInfoSection />}

          {(activeTab === 'results' || activeTab === 'teacher') && (
            <div className="py-20 text-center text-stone-500">
              <h2 className="text-xl font-bold">Results checking has been removed from this portal.</h2>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <Footer />
    </main>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SchoolProvider>
        <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col font-sans">
          <Navbar />
          <MainContent />
        </div>
      </SchoolProvider>
    </MotionConfig>
  );
}
