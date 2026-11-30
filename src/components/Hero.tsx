import React, { useState, useRef, useEffect } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import { SchoolCrest } from './SchoolCrest';
import { Tilt3DCard, Floating3D } from './Motion3D';
import {
  ArrowRight,
  Award,
  ShieldCheck,
  BookOpen,
  GraduationCap,
  ChevronRight,
  Users,
  Music,
  Building2,
  Sparkles,
} from 'lucide-react';

export const Hero: React.FC = () => {
  const { schoolInfo, setActiveTab } = useSchool();
  const heroRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);

  // Scroll-linked 3D depth transforms
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.4,
  });

  const bgY = useTransform(smoothScroll, [0, 1], ['0%', '28%']);
  const gridY = useTransform(smoothScroll, [0, 1], ['0%', '40%']);
  const gridScale = useTransform(smoothScroll, [0, 1], [1, 1.18]);
  const textY = useTransform(smoothScroll, [0, 1], [0, 56]);
  const textOpacity = useTransform(smoothScroll, [0, 0.78, 1], [1, 0.85, 0.2]);
  const cardY = useTransform(smoothScroll, [0, 1], [0, -34]);
  const cardRotateX = useTransform(smoothScroll, [0, 1], [0, 7]);
  const orbRotate = useTransform(smoothScroll, [0, 1], [0, 48]);

  // Smooth mouse parallax for floating 3D objects
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const parallaxX = useSpring(useTransform(pointerX, [-0.5, 0.5], [-18, 18]), {
    stiffness: 120,
    damping: 22,
  });
  const parallaxY = useSpring(useTransform(pointerY, [-0.5, 0.5], [-14, 14]), {
    stiffness: 120,
    damping: 22,
  });
  const deepParallaxX = useSpring(useTransform(pointerX, [-0.5, 0.5], [26, -26]), {
    stiffness: 90,
    damping: 20,
  });
  const deepParallaxY = useSpring(useTransform(pointerY, [-0.5, 0.5], [20, -20]), {
    stiffness: 90,
    damping: 20,
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setCanHover(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    }
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHover || shouldReduceMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative bg-gradient-to-br from-[#072313] via-[#0d3b20] to-[#14532d] text-white overflow-hidden perspective-1600"
    >
      {/* Layer 1 (Deepest): Atmospheric Emerald & Imperial Gold Gradient Spotlights */}
      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { y: bgY, x: deepParallaxX }}
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        <div className="absolute -top-32 -left-24 w-[34rem] h-[34rem] rounded-full bg-emerald-500/15 blur-[110px]" />
        <div className="absolute top-1/4 -right-24 w-[30rem] h-[30rem] rounded-full bg-yellow-400/14 blur-[110px]" />
        <div className="absolute -bottom-32 left-1/3 w-[28rem] h-[28rem] rounded-full bg-amber-500/10 blur-[100px]" />
      </motion.div>

      {/* Layer 2: Softly Masked 3D Perspective Horizon Grid */}
      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { y: gridY, scale: gridScale }}
        className="absolute inset-x-0 bottom-0 h-[42%] pointer-events-none opacity-30 overflow-hidden"
      >
        <div className="w-full h-full grid-3d-floor" />
      </motion.div>

      {/* Layer 3: Subtle Spatial Parallax Accents (Positioned clear of headline typography) */}
      {!shouldReduceMotion && (
        <div aria-hidden="true" className="hidden lg:block absolute inset-0 pointer-events-none z-0">
          {/* Bottom-left faceted emerald glass prism */}
          <motion.div
            style={{ x: deepParallaxX, y: deepParallaxY }}
            className="absolute bottom-14 left-[4%] w-24 h-24"
          >
            <Floating3D duration={7} amplitude={9} rotateAmplitude={6} delay={1.2}>
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-yellow-400/10 to-emerald-400/5 border border-yellow-300/15 backdrop-blur-xs rotate-12 shadow-xl" />
            </Floating3D>
          </motion.div>

          {/* Subtle golden ambient halo behind right card */}
          <motion.div
            style={{ x: parallaxX, y: parallaxY, rotate: orbRotate }}
            className="absolute top-1/2 right-10 -translate-y-1/2 w-72 h-72 opacity-20"
          >
            <div className="w-full h-full rounded-full border border-yellow-300/20 shadow-[0_0_50px_rgba(250,204,21,0.08)]" />
          </motion.div>
        </div>
      )}

      {/* Layer 4 (Foreground): Primary Grid Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Bold Typography, Entrance Animation & Quick Navigation */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: textY, opacity: textOpacity }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            {/* Clean Institutional Metadata */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs font-medium text-yellow-200/90 tracking-wide"
            >
              <span className="flex items-center gap-1.5 font-bold text-yellow-300">
                <Award className="w-4 h-4 text-yellow-400" />
                Category A Senior High School
              </span>
              <span className="text-white/30">·</span>
              <span className="text-stone-300">Dodowa, Greater Accra</span>
              <span className="text-white/30">·</span>
              <span className="text-yellow-400 font-semibold">Est. 1936</span>
            </motion.div>

            {/* Large Bold Hero Typography */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12]">
                <span className="block text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                  GHANATA
                </span>
                <span className="block mt-1 text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                  SENIOR HIGH SCHOOL
                </span>
              </h1>
              <p className="text-xl sm:text-2xl font-academic italic text-yellow-100/95 font-medium pt-1">
                "{schoolInfo.mottoLatin}" ·{' '}
                <span className="font-sans not-italic text-stone-200 text-base sm:text-lg">
                  {schoolInfo.mottoEnglish}
                </span>
              </p>
            </motion.div>

            {/* Introduction paragraph */}
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="text-stone-200/95 text-sm sm:text-base max-w-2xl leading-relaxed text-justify lg:text-left mx-auto lg:mx-0"
            >
              Founded in 1936 by <strong className="text-yellow-300">Rev. Emmanuel Osabutey-Aguedze</strong>, Ghanata Senior High School has nurtured generations of illustrious leaders, scholars, and professionals across Ghana and the globe beneath the Shai Hills of Dodowa.
            </motion.p>

            {/* Interactive 3D Action Buttons */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2"
            >
              <motion.button
                whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.03 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                onClick={() => setActiveTab('academics')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 hover:from-yellow-300 hover:to-amber-200 text-stone-950 font-bold text-sm shadow-[0_12px_30px_-8px_rgba(250,204,21,0.55)] transition-all cursor-pointer"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Explore Academic Programs</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </motion.button>

              <motion.button
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                onClick={() => setActiveTab('history')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm backdrop-blur-md border border-white/20 shadow-lg transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-yellow-300" />
                <span>School History & Founder</span>
              </motion.button>

              <motion.button
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                onClick={() => {
                  setActiveTab('academics');
                  setTimeout(() => {
                    const el = document.getElementById('school-anthem-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }, 120);
                }}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-yellow-200 font-medium text-sm backdrop-blur-md border border-yellow-400/30 shadow-lg transition-colors cursor-pointer"
              >
                <Music className="w-4 h-4 text-yellow-300" />
                <span>School Anthem & Audio</span>
              </motion.button>

              <motion.button
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                onClick={() => setActiveTab('pta')}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-stone-200 font-medium text-sm backdrop-blur-md border border-white/20 shadow-lg transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4 text-yellow-300" />
                <span>PTA Notices</span>
              </motion.button>

              <button
                onClick={() => {
                  const elem = document.getElementById('headteacher-section');
                  if (elem) elem.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg text-yellow-200/90 hover:text-white text-sm hover:underline cursor-pointer"
              >
                <span>Meet Head Teacher</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>

            {/* Key Trust Signals with 3D Depth Elevation */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-3 gap-4 pt-5 border-t border-white/15 max-w-lg mx-auto lg:mx-0 text-left"
            >
              <div className="group">
                <div className="font-heading text-xl sm:text-2xl font-bold text-yellow-400 tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5">
                  88+
                </div>
                <div className="text-[11px] sm:text-xs text-stone-300">Years of Academic Excellence</div>
              </div>
              <div className="group">
                <div className="font-heading text-xl sm:text-2xl font-bold text-yellow-400 tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5">
                  3,200+
                </div>
                <div className="text-[11px] sm:text-xs text-stone-300">Enrolled Students</div>
              </div>
              <div className="group">
                <div className="font-heading text-xl sm:text-2xl font-bold text-yellow-400 tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5">
                  6
                </div>
                <div className="text-[11px] sm:text-xs text-stone-300">Academic Programs</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Interactive 3D Perspective Ghanata Showcase Card */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 36, rotateY: -10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={shouldReduceMotion ? undefined : { y: cardY, rotateX: cardRotateX, transformPerspective: 1300 }}
            className="lg:col-span-5"
          >
            <Tilt3DCard
              maxTilt={6}
              scaleOnHover={1.015}
              glowColor="rgba(250, 204, 21, 0.16)"
              className="rounded-2xl"
            >
              <div className="bg-white/98 text-stone-900 rounded-2xl p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.65)] border-4 border-yellow-400/90 relative preserve-3d">
                {/* Floating elevated Crest emblem at higher Z plane */}
                <div className="absolute -top-6 right-6" style={{ transform: 'translateZ(26px)' }}>
                  <Floating3D duration={5} amplitude={3} rotateAmplitude={2}>
                    <div className="bg-[#14532d] p-2.5 rounded-2xl shadow-xl border-2 border-yellow-400">
                      <SchoolCrest size="sm" />
                    </div>
                  </Floating3D>
                </div>

                <div className="mb-5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-[#14532d] text-[11px] font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3 h-3 text-yellow-700" />
                    <span>Category A Public Institution</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-stone-900 font-heading">
                    Ghanata Senior High School
                  </h3>
                  <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                    Centrally located in Dodowa, Shai-Osudoku District, Greater Accra Region. Dedicated to holistic secondary education, moral uprightness, and academic distinction.
                  </p>
                </div>

                {/* Highlights Grid */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                    <span className="text-[10px] font-bold text-yellow-800 uppercase block">Curriculum</span>
                    <span className="text-xs font-bold text-stone-900">6 Specialized Courses</span>
                  </div>
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                    <span className="text-[10px] font-bold text-yellow-800 uppercase block">Residential</span>
                    <span className="text-xs font-bold text-stone-900">6 Houses of Residence</span>
                  </div>
                </div>

                {/* Quick Navigation Action */}
                <button
                  onClick={() => setActiveTab('academics')}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-[#14532d] to-[#0f4223] hover:from-[#0b331c] hover:to-[#14532d] text-white font-bold rounded-xl text-sm shadow-lg shadow-[#14532d]/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Building2 className="w-4 h-4 text-yellow-300" />
                  <span>Discover Academic Departments</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Secure / Verified Notice */}
                <div className="mt-5 pt-4 border-t border-stone-200 flex items-center gap-2 text-[11px] text-stone-500 bg-stone-100/70 p-2.5 rounded-lg">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Official Portal of Ghanata Senior High School · Est. 1936</span>
                </div>
              </div>
            </Tilt3DCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
