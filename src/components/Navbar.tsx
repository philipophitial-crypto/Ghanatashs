import React, { useState, useEffect } from 'react';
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
  Award
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { activeTab, setActiveTab, schoolInfo } = useSchool();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'vision', label: 'Vision & Values', icon: Compass },
    { id: 'headteacher', label: 'Head Teacher', icon: Award },
    { id: 'history', label: 'History & Founder', icon: BookOpen },
    { id: 'academics', label: 'Academics', icon: GraduationCap },
    { id: 'pta', label: 'PTA', icon: Users, isPta: true },
    { id: 'contact', label: 'Contact', icon: Phone },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          isScrolled
            ? 'bg-white/88 backdrop-blur-xl border-stone-200/90 shadow-md shadow-stone-900/5'
            : 'bg-white/95 backdrop-blur-md border-stone-200 shadow-xs'
        }`}
      >
        {/* Main Header */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo & School Name */}
            <motion.div
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-2.5 sm:gap-3.5 cursor-pointer group select-none"
            >
              <SchoolCrest size="md" className="scale-90 sm:scale-100 transition-transform duration-300 group-hover:rotate-3" />
              <div>
                <div className="font-heading font-extrabold text-sm sm:text-lg md:text-xl text-[#14532d] tracking-tight group-hover:text-emerald-800 transition-colors leading-tight uppercase">
                  {schoolInfo.name || 'Ghanata Senior High'}
                </div>
                <div className="text-[10px] sm:text-xs text-stone-600 font-medium flex items-center gap-1.5">
                  <span className="text-yellow-700 font-bold tracking-wider uppercase">{schoolInfo.mottoLatin || 'CARPE DIEM'}</span>
                  <span className="text-stone-300">·</span>
                  <span className="text-stone-500">{schoolInfo.town || 'Dodowa'}</span>
                </div>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1.5">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id || (item.id === 'academics' && activeTab === 'anthem');
                


                if (item.isPta) {
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors relative cursor-pointer ${
                        isActive
                          ? 'text-[#14532d] bg-yellow-50/90 font-bold border border-yellow-200'
                          : 'text-stone-700 hover:text-stone-950 hover:bg-stone-100/70'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 text-yellow-700" />
                        <span>{item.label}</span>
                      </span>
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-bar"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#14532d] rounded-full"
                        />
                      )}
                    </button>
                  );
                }

                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors relative cursor-pointer ${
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

            {/* Quick Mobile Action Buttons */}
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
              className="lg:hidden overflow-hidden border-t border-stone-200 bg-white/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-1.5 shadow-xl"
            >
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id || (item.id === 'academics' && activeTab === 'anthem');
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold text-left transition-colors cursor-pointer ${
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

      {/* Mobile Sticky Bottom Navigation Bar (Thumb-Friendly on Phones) */}
      <nav 
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 md:hidden flex items-center justify-around py-1.5 px-2 shadow-lg safe-bottom"
        aria-label="Mobile Navigation"
      >
        <button
          onClick={() => handleNavClick('home')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'home' ? 'text-[#14532d]' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Home className={`w-5 h-5 mb-0.5 ${activeTab === 'home' ? 'text-[#14532d] stroke-[2.5]' : 'text-stone-500'}`} />
          <span>Home</span>
        </button>

        <button
          onClick={() => handleNavClick('history')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer relative ${
            activeTab === 'history' ? 'text-[#14532d]' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <BookOpen className={`w-5 h-5 mb-0.5 ${activeTab === 'history' ? 'text-[#14532d] stroke-[2.5]' : 'text-stone-500'}`} />
          <span>History</span>
        </button>

        <button
          onClick={() => handleNavClick('pta')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'pta' ? 'text-[#14532d]' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Users className={`w-5 h-5 mb-0.5 ${activeTab === 'pta' ? 'text-[#14532d] stroke-[2.5]' : 'text-stone-500'}`} />
          <span>PTA</span>
        </button>

        <button
          onClick={() => handleNavClick('academics')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'academics' ? 'text-[#14532d]' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <GraduationCap className={`w-5 h-5 mb-0.5 ${activeTab === 'academics' ? 'text-[#14532d] stroke-[2.5]' : 'text-stone-500'}`} />
          <span>Courses</span>
        </button>

        <button
          onClick={() => handleNavClick('contact')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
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
