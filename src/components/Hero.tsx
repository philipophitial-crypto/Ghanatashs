import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import { DEFAULT_SCHOOL_INFO } from '../data/defaultData';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  ChevronRight,
  Users,
  Music,
  Compass
} from 'lucide-react';

export const Hero: React.FC = () => {
  const { schoolInfo, setActiveTab } = useSchool();
  const heroCfg = { ...DEFAULT_SCHOOL_INFO.hero!, ...(schoolInfo.hero || {}) };
  const heroBgUrl =
    heroCfg.backgroundImageUrl && heroCfg.backgroundImageUrl !== 'stored_in_google_cloud'
      ? heroCfg.backgroundImageUrl
      : DEFAULT_SCHOOL_INFO.hero!.backgroundImageUrl;
  const overlayBlurClass =
    heroCfg.overlayBlur === 'none'
      ? ''
      : heroCfg.overlayBlur === 'md'
      ? 'backdrop-blur-md'
      : 'backdrop-blur-sm';
  const overlayOpacityClass =
    heroCfg.overlayOpacity === 'light'
      ? ''
      : heroCfg.overlayOpacity === 'dark'
      ? 'bg-gradient-to-br from-[#072313]/92 via-[#0d3b20]/88 to-[#14532d]/92'
      : 'bg-gradient-to-br from-[#072313]/65 via-[#0d3b20]/60 to-[#14532d]/65';
  const heroRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.4,
  });

  const textY = useTransform(smoothScroll, [0, 1], [0, 56]);
  const textOpacity = useTransform(smoothScroll, [0, 0.78, 1], [1, 0.85, 0.2]);

  return (
    <section
      ref={heroRef}
      className="relative bg-white text-white overflow-hidden"
    >
      {/* Pure Hero Background Picture */}
      <img
        src={heroBgUrl}
        alt={`${schoolInfo.name} Campus`}
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none blur-[1.5px] scale-[1.02]"
      />
      {(overlayOpacityClass || overlayBlurClass) && (
        <div className={`absolute inset-0 ${overlayOpacityClass} ${overlayBlurClass} pointer-events-none`} />
      )}

      {/* Layer 4 (Foreground): Transparent Showcase Positioned Lower Over Clear Background */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 sm:pt-36 sm:pb-14 lg:pt-48 lg:pb-16 relative z-10 flex flex-col items-center justify-center text-center">
        {/* Centered Transparent Hero Container with Quick Navigation & Stats */}
        <motion.div
          style={shouldReduceMotion ? undefined : { y: textY, opacity: textOpacity }}
          className="w-full max-w-4xl bg-transparent border-0 shadow-none px-4 py-6 sm:px-8 sm:py-8 space-y-5 flex flex-col items-center justify-center"
        >
          {/* Preserved vertical spacing so lower buttons and stats sit lower over the clear background */}
          <div
            aria-hidden="true"
            className="invisible pointer-events-none select-none text-sm sm:text-base max-w-2xl leading-relaxed text-center mx-auto font-medium px-5 py-4 border border-transparent"
          >
            {heroCfg.introText}
          </div>

          {/* Interactive Action Buttons — All Styled Matching Explore Academic Programs */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
          >
            <motion.button
              whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => {
                setActiveTab('academics');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 hover:from-yellow-300 hover:to-amber-200 text-stone-950 font-bold text-sm border border-yellow-200 shadow-[0_10px_26px_-6px_rgba(250,204,21,0.55)] transition-all cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Explore Academic Programs</span>
              <ArrowRight className="w-4 h-4 ml-0.5" />
            </motion.button>

            <motion.button
              whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => {
                setActiveTab('vision');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 hover:from-yellow-300 hover:to-amber-200 text-stone-950 font-bold text-sm border border-yellow-200 shadow-[0_10px_26px_-6px_rgba(250,204,21,0.45)] transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4 text-stone-950" />
              <span>Vision & Core Values</span>
            </motion.button>

            <motion.button
              whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => {
                setActiveTab('history');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 hover:from-yellow-300 hover:to-amber-200 text-stone-950 font-bold text-sm border border-yellow-200 shadow-[0_10px_26px_-6px_rgba(250,204,21,0.45)] transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-stone-950" />
              <span>School History & Founder</span>
            </motion.button>

            <motion.button
              whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => {
                setActiveTab('anthem');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 hover:from-yellow-300 hover:to-amber-200 text-stone-950 font-bold text-sm border border-yellow-200 shadow-[0_10px_26px_-6px_rgba(250,204,21,0.45)] transition-all cursor-pointer"
            >
              <Music className="w-4 h-4 text-stone-950" />
              <span>School Anthem & Audio</span>
            </motion.button>

            <motion.button
              whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => {
                setActiveTab('pta');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 hover:from-yellow-300 hover:to-amber-200 text-stone-950 font-bold text-sm border border-yellow-200 shadow-[0_10px_26px_-6px_rgba(250,204,21,0.45)] transition-all cursor-pointer"
            >
              <Users className="w-4 h-4 text-stone-950" />
              <span>PTA Notices</span>
            </motion.button>

            <motion.button
              whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => {
                setActiveTab('headteacher');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 hover:from-yellow-300 hover:to-amber-200 text-stone-950 font-bold text-sm border border-yellow-200 shadow-[0_10px_26px_-6px_rgba(250,204,21,0.45)] transition-all cursor-pointer"
            >
              <span>Meet Head Teacher</span>
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </motion.div>

          {/* Key Trust Signals with Bold Gold & Forest Contrast */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 max-w-2xl mx-auto text-center w-full"
          >
            <div className="group bg-[#0b3b20] border border-yellow-400/60 rounded-2xl px-4 py-3 shadow-md">
              <div className="font-heading text-2xl sm:text-3xl font-extrabold text-yellow-300 tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5">
                {heroCfg.stat1Value}
              </div>
              <div className="text-xs font-semibold text-white mt-0.5">{heroCfg.stat1Label}</div>
            </div>
            <div className="group bg-[#0b3b20] border border-yellow-400/60 rounded-2xl px-4 py-3 shadow-md">
              <div className="font-heading text-2xl sm:text-3xl font-extrabold text-yellow-300 tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5">
                {heroCfg.stat2Value}
              </div>
              <div className="text-xs font-semibold text-white mt-0.5">{heroCfg.stat2Label}</div>
            </div>
            <div className="group bg-[#0b3b20] border border-yellow-400/60 rounded-2xl px-4 py-3 shadow-md">
              <div className="font-heading text-2xl sm:text-3xl font-extrabold text-yellow-300 tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5">
                {heroCfg.stat3Value}
              </div>
              <div className="text-xs font-semibold text-white mt-0.5">{heroCfg.stat3Label}</div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
