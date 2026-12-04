import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import { SchoolCrest } from './SchoolCrest';
import {
  Menu,
  X,
  GraduationCap,
  BookOpen,
  Users,
  Phone,
  Home,
  Compass,
  Award,
  Newspaper,
  ChevronDown,
  Music,
  Images
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { activeTab, setActiveTab, schoolInfo } = useSchool();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [schoolDropdownOpen, setSchoolDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSchoolDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const schoolSubItems = [
    { id: 'vision', label: 'Vision & Values', icon: Compass },
    { id: 'headteacher', label: 'Head Teacher', icon: Award },
    { id: 'history', label: 'History & Founder', icon: BookOpen },
    { id: 'anthem', label: 'School Anthem', icon: Music },
  ];

  const primaryLinks = [
    { id: 'academics', label: 'Academics', icon: GraduationCap },
    { id: 'gallery', label: 'Gallery', icon: Images },
    { id: 'news', label: 'News', icon: Newspaper },
    { id: 'contact', label: 'Contact', icon: Phone },
  ];

  const allMobileNavItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'academics', label: 'Academics & Houses', icon: GraduationCap },
    { id: 'gallery', label: 'Photo Gallery', icon: Images },
    { id: 'news', label: 'News', icon: Newspaper },
    { id: 'vision', label: 'Vision & Values', icon: Compass },
    { id: 'headteacher', label: 'Head Teacher', icon: Award },
    { id: 'history', label: 'History & Founder', icon: BookOpen },
    { id: 'anthem', label: 'School Anthem', icon: Music },
    { id: 'contact', label: 'Contact', icon: Phone },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    setSchoolDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isSchoolSubActive = ['vision', 'headteacher', 'history', 'anthem'].includes(activeTab);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          isScrolled
            ? 'bg-white/92 backdrop-blur-xl border-stone-200/90 shadow-md shadow-stone-900/5'
            : 'bg-white/96 backdrop-blur-md border-stone-200 shadow-xs'
        }`}
      >
        {/* Main Header */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            {/* Logo & School Name */}
            <motion.div
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none shrink-0"
            >
              <SchoolCrest size="md" className="scale-90 sm:scale-100 transition-transform duration-300 group-hover:rotate-3" />
              <div>
                <div className="font-heading font-extrabold text-sm sm:text-base lg:text-lg text-[#14532d] tracking-tight group-hover:text-emerald-800 transition-colors leading-tight uppercase whitespace-nowrap">
                  {schoolInfo.name || 'Ghanata Senior High'}
                </div>
                <div className="text-[10px] sm:text-xs text-stone-600 font-medium flex items-center gap-1.5 whitespace-nowrap">
                  <span className="text-yellow-700 font-bold tracking-wider uppercase">{schoolInfo.mottoLatin || 'CARPE DIEM'}</span>
                  <span className="text-stone-300">·</span>
                  <span className="text-stone-500">{schoolInfo.town || 'Dodowa'}</span>
                </div>
              </div>
            </motion.div>

            {/* Desktop Single-Line Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              <button
                onClick={() => handleNavClick('home')}
                className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors relative cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'home'
                    ? 'text-[#14532d] font-semibold bg-emerald-50/70'
                    : 'text-stone-700 hover:text-stone-950 hover:bg-stone-100/70'
                }`}
              >
                Home
                {activeTab === 'home' && (
                  <motion.span
                    layoutId="nav-active-bar"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#14532d] rounded-full"
                  />
                )}
              </button>

              {/* About / School Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setSchoolDropdownOpen((prev) => !prev)}
                  className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors relative cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    isSchoolSubActive
                      ? 'text-[#14532d] font-semibold bg-emerald-50/70'
                      : 'text-stone-700 hover:text-stone-950 hover:bg-stone-100/70'
                  }`}
                >
                  <span>School</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${schoolDropdownOpen ? 'rotate-180' : ''}`} />
                  {isSchoolSubActive && (
                    <motion.span
                      layoutId="nav-active-bar"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#14532d] rounded-full"
                    />
                  )}
                </button>

                <AnimatePresence>
                  {schoolDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 mt-2 w-52 bg-white rounded-xl border border-stone-200 shadow-xl py-1.5 z-50"
                    >
                      {schoolSubItems.map((sub) => {
                        const SubIcon = sub.icon;
                        const subActive = activeTab === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => handleNavClick(sub.id)}
                            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs text-left transition-colors cursor-pointer ${
                              subActive
                                ? 'bg-emerald-50 text-[#14532d] font-bold'
                                : 'text-stone-700 hover:bg-stone-50 font-medium'
                            }`}
                          >
                            <SubIcon className="w-3.5 h-3.5 text-[#14532d]" />
                            <span>{sub.label}</span>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {primaryLinks.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors relative cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-[#14532d] font-semibold bg-emerald-50/70'
                        : 'text-stone-700 hover:text-stone-950 hover:bg-stone-100/70'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-bar"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#14532d] rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Mobile Menu Toggle */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-stone-700 hover:text-stone-950 hover:bg-stone-100 focus:outline-none cursor-pointer"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5 text-stone-900" /> : <Menu className="w-5 h-5 text-stone-900" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="lg:hidden overflow-y-auto max-h-[75vh] border-t border-stone-200 bg-white/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-1 shadow-xl"
            >
              {allMobileNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 text-[#14532d] font-bold border border-emerald-200'
                        : 'text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#14532d]' : 'text-stone-500'}`} />
                      <span>{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 md:hidden flex items-center justify-around py-1.5 px-2 shadow-lg safe-bottom"
        aria-label="Mobile Navigation"
      >
        <button
          onClick={() => handleNavClick('home')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'home' ? 'text-[#14532d]' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Home className={`w-5 h-5 mb-0.5 ${activeTab === 'home' ? 'text-[#14532d] stroke-[2.5]' : 'text-stone-500'}`} />
          <span>Home</span>
        </button>

        <button
          onClick={() => handleNavClick('academics')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'academics' ? 'text-[#14532d]' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <GraduationCap className={`w-5 h-5 mb-0.5 ${activeTab === 'academics' ? 'text-[#14532d] stroke-[2.5]' : 'text-stone-500'}`} />
          <span>Academics</span>
        </button>

        <button
          onClick={() => handleNavClick('gallery')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'gallery' ? 'text-[#14532d]' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Images className={`w-5 h-5 mb-0.5 ${activeTab === 'gallery' ? 'text-[#14532d] stroke-[2.5]' : 'text-stone-500'}`} />
          <span>Gallery</span>
        </button>

        <button
          onClick={() => handleNavClick('news')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'news' ? 'text-[#14532d]' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Newspaper className={`w-5 h-5 mb-0.5 ${activeTab === 'news' ? 'text-[#14532d] stroke-[2.5]' : 'text-stone-500'}`} />
          <span>News</span>
        </button>



        <button
          onClick={() => handleNavClick('contact')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'contact' ? 'text-[#14532d]' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Phone className={`w-5 h-5 mb-0.5 ${activeTab === 'contact' ? 'text-[#14532d] stroke-[2.5]' : 'text-stone-500'}`} />
          <span>Contact</span>
        </button>
      </nav>
    </>
  );
};
