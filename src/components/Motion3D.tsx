import React, { useRef, useState, useEffect } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionTemplate,
  useReducedMotion,
  HTMLMotionProps,
} from 'motion/react';

/**
 * Top Scroll Progress Indicator
 * Smooth GPU-scaled gradient bar tracking page vertical scroll.
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="no-print fixed top-0 left-0 right-0 h-[3px] z-50 origin-left bg-gradient-to-r from-[#14532d] via-yellow-400 to-emerald-400 shadow-[0_0_12px_rgba(250,204,21,0.65)] pointer-events-none"
      style={{ scaleX }}
    />
  );
};

interface PerspectiveSectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  depthIntensity?: 'subtle' | 'medium' | 'dramatic';
}

/**
 * PerspectiveSection
 * Turns any website section into a continuous 3D scroll-driven stage.
 * Responds naturally to scroll position (emerging from 3D depth on entry
 * and softly receding on exit) using GPU-composited transforms only.
 */
export const PerspectiveSection: React.FC<PerspectiveSectionProps> = ({
  children,
  className = '',
  id,
  depthIntensity = 'medium',
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }

  return (
    <PerspectiveSectionAnimated id={id} className={className} depthIntensity={depthIntensity}>
      {children}
    </PerspectiveSectionAnimated>
  );
};

const PerspectiveSectionAnimated: React.FC<PerspectiveSectionProps> = ({
  children,
  className = '',
  id,
  depthIntensity = 'medium',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.5,
  });

  const config =
    depthIntensity === 'dramatic'
      ? { scaleEdge: 0.94, rotateEdge: 4.5, yOffset: 36 }
      : depthIntensity === 'subtle'
      ? { scaleEdge: 0.985, rotateEdge: 1.5, yOffset: 14 }
      : { scaleEdge: 0.965, rotateEdge: 2.8, yOffset: 24 };

  const scale = useTransform(
    smoothProgress,
    [0, 0.22, 0.78, 1],
    [config.scaleEdge, 1, 1, config.scaleEdge]
  );
  const rotateX = useTransform(
    smoothProgress,
    [0, 0.24, 0.76, 1],
    [config.rotateEdge, 0, 0, -config.rotateEdge * 0.65]
  );
  const y = useTransform(
    smoothProgress,
    [0, 0.22, 0.78, 1],
    [config.yOffset, 0, 0, -config.yOffset * 0.5]
  );
  const opacity = useTransform(smoothProgress, [0, 0.14, 0.88, 1], [0.55, 1, 1, 0.72]);

  return (
    <div ref={ref} id={id} className={`perspective-1600 ${className}`}>
      <motion.div
        style={{
          scale,
          rotateX,
          y,
          opacity,
          transformStyle: 'preserve-3d',
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};

interface ParallaxLayerProps {
  children: React.ReactNode;
  speed?: number; // Negative = moves slower/upward, Positive = moves faster/downward
  rotateRange?: number; // Optional subtle scroll-linked rotation
  scaleRange?: [number, number]; // Optional zoom-in / zoom-out with scroll
  className?: string;
}

/**
 * ParallaxLayer
 * Scroll-scrubbed depth layer so elements move, scale, or rotate at distinct speeds
 * based on their spatial depth plane.
 */
export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  speed = -40,
  rotateRange = 0,
  scaleRange,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <ParallaxLayerAnimated
      speed={speed}
      rotateRange={rotateRange}
      scaleRange={scaleRange}
      className={className}
    >
      {children}
    </ParallaxLayerAnimated>
  );
};

const ParallaxLayerAnimated: React.FC<ParallaxLayerProps> = ({
  children,
  speed = -40,
  rotateRange = 0,
  scaleRange,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });

  const y = useTransform(smooth, [0, 1], [speed, -speed]);
  const rotate = useTransform(smooth, [0, 1], [-rotateRange, rotateRange]);
  const scale = useTransform(
    smooth,
    [0, 0.5, 1],
    scaleRange ? [scaleRange[0], 1, scaleRange[1]] : [1, 1, 1]
  );

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{
          y,
          rotate: rotateRange !== 0 ? rotate : 0,
          scale: scaleRange ? scale : 1,
          willChange: 'transform',
        }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
};

interface Reveal3DProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'zoom';
  className?: string;
}

/**
 * Reveal3D
 * Viewport-triggered 3D spatial entrance animation using IntersectionObserver.
 */
export const Reveal3D: React.FC<Reveal3DProps> = ({
  children,
  delay = 0,
  direction = 'up',
  className = '',
  ...rest
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const initialVariant = (() => {
    switch (direction) {
      case 'left':
        return { opacity: 0, x: -36, rotateY: 12, scale: 0.96 };
      case 'right':
        return { opacity: 0, x: 36, rotateY: -12, scale: 0.96 };
      case 'zoom':
        return { opacity: 0, scale: 0.88, rotateX: 8, y: 20 };
      case 'up':
      default:
        return { opacity: 0, y: 34, rotateX: 10, scale: 0.96 };
    }
  })();

  return (
    <motion.div
      initial={initialVariant}
      whileInView={{ opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.72,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ transformPerspective: 1100 }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
  scaleOnHover?: number;
}

/**
 * Tilt3DCard
 * Interactive 3D perspective card with smooth pointer-tracking tilt
 * and dynamic specular lighting sheen on desktop hover. Automatically disables tilt
 * on coarse touch devices & reduced motion to keep mobile scrolling crisp.
 */
export const Tilt3DCard: React.FC<Tilt3DCardProps> = ({
  children,
  className = '',
  maxTilt = 7,
  glowColor = 'rgba(250, 204, 21, 0.16)',
  scaleOnHover = 1.018,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [maxTilt, -maxTilt]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-maxTilt, maxTilt]), {
    stiffness: 260,
    damping: 22,
  });
  const spotX = useSpring(useTransform(mouseX, [0, 1], [0, 100]), { stiffness: 280, damping: 28 });
  const spotY = useSpring(useTransform(mouseY, [0, 1], [0, 100]), { stiffness: 280, damping: 28 });
  const spotlightBackground = useMotionTemplate`radial-gradient(360px circle at ${spotX}% ${spotY}%, ${glowColor}, transparent 70%)`;

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setCanHover(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    }
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHover || shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, x)));
    mouseY.set(Math.max(0, Math.min(1, y)));
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  if (shouldReduceMotion || !canHover) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      whileHover={{ scale: scaleOnHover }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      style={{
        transformPerspective: 1100,
        rotateX: isHovered ? rotateX : 0,
        rotateY: isHovered ? rotateY : 0,
        transformStyle: 'preserve-3d',
      }}
      className={`relative ${className}`}
    >
      {/* Dynamic pointer specular highlight */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20"
        style={{
          opacity: isHovered ? 1 : 0,
          background: spotlightBackground,
        }}
      />
      {children}
    </motion.div>
  );
};

interface Floating3DProps {
  children: React.ReactNode;
  duration?: number;
  amplitude?: number;
  rotateAmplitude?: number;
  delay?: number;
  className?: string;
}

/**
 * Floating3D
 * Subtle GPU-composited continuous floating motion for decorative 3D frames & emblems.
 */
export const Floating3D: React.FC<Floating3DProps> = ({
  children,
  duration = 6,
  amplitude = 10,
  rotateAmplitude = 3,
  delay = 0,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{
        y: [-amplitude, amplitude, -amplitude],
        rotateZ: [-rotateAmplitude, rotateAmplitude, -rotateAmplitude],
        rotateX: [-rotateAmplitude * 0.6, rotateAmplitude * 0.6, -rotateAmplitude * 0.6],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      style={{ transformPerspective: 900, willChange: 'transform' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
