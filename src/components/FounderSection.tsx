import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import { DEFAULT_FOUNDER } from '../data/defaultData';
import { SchoolCrest } from './SchoolCrest';
import { Quote, Award, Sparkles, HeartHandshake, UserX } from 'lucide-react';
import { PerspectiveSection, ParallaxLayer, Reveal3D, Tilt3DCard, Floating3D } from './Motion3D';

export const FounderSection: React.FC = () => {
  const { founder } = useSchool();
  const [imgError, setImgError] = useState(false);
  const rawImage = founder.imageUrl;
  const [resolvedImage, setResolvedImage] = useState<string>(() =>
    rawImage && rawImage.length > 20 && rawImage !== 'stored_in_google_cloud' && rawImage !== '/founder.jpg'
      ? rawImage
      : DEFAULT_FOUNDER.imageUrl
  );

  useEffect(() => {
    let isMounted = true;
    setImgError(false);

    if (rawImage && rawImage.length > 20 && rawImage !== 'stored_in_google_cloud' && rawImage !== '/founder.jpg') {
      setResolvedImage(rawImage);
      return;
    }

    import('../utils/mediaStorage').then(({ getPersistentMedia }) => {
      getPersistentMedia('founder_portrait').then(cached => {
        if (isMounted) {
          if (cached && cached.length > 20 && cached !== 'stored_in_google_cloud' && cached !== '/founder.jpg') {
            setResolvedImage(cached);
          } else {
            setResolvedImage(DEFAULT_FOUNDER.imageUrl);
          }
        }
      });
    }).catch(() => {
      if (isMounted) setResolvedImage(DEFAULT_FOUNDER.imageUrl);
    });

    return () => { isMounted = false; };
  }, [rawImage]);

  return (
    <section className="py-24 bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 text-white relative overflow-hidden">
      {/* Multi-depth Parallax Atmospheric Lighting */}
      <ParallaxLayer speed={-45} className="absolute top-0 right-1/4 w-96 h-96 pointer-events-none">
        <div className="w-full h-full bg-yellow-500/12 rounded-full blur-[100px]" />
      </ParallaxLayer>
      <ParallaxLayer speed={40} className="absolute bottom-0 left-1/4 w-96 h-96 pointer-events-none">
        <div className="w-full h-full bg-[#14532d]/45 rounded-full blur-[100px]" />
      </ParallaxLayer>

      <PerspectiveSection depthIntensity="medium">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <Reveal3D direction="zoom" className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-yellow-300 uppercase tracking-widest bg-yellow-500/20 px-3.5 py-1.5 rounded-full mb-3 border border-yellow-400/30 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              <span>Founding Father & Pioneer Visionary</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              The Founder: {founder.name}
            </h2>
            <p className="text-stone-300 font-academic italic text-sm sm:text-base mt-2">
              The heroic Ghanaian cleric and educator who lit the flame of knowledge for Ghanata in 1936.
            </p>
          </Reveal3D>

          {/* Founder Card Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-stone-800/60 rounded-3xl p-6 sm:p-10 border border-stone-700/80 backdrop-blur-md shadow-[0_28px_70px_-15px_rgba(0,0,0,0.65)]">
            {/* Left Column: 3D Interactive Founder Portrait & Title Badge */}
            <div className="lg:col-span-5 flex flex-col items-center text-center">
              <ParallaxLayer speed={-16} scaleRange={[0.94, 1.04]}>
                <Reveal3D direction="left">
                  <Tilt3DCard
                    maxTilt={8}
                    scaleOnHover={1.025}
                    glowColor="rgba(250, 204, 21, 0.22)"
                    className="rounded-2xl"
                  >
                    <div className="relative group">
                      {/* Gold & Green 3D decorative halo */}
                      <div className="absolute -inset-2.5 bg-gradient-to-r from-yellow-400 via-yellow-200 to-[#14532d] rounded-2xl opacity-75 blur-sm group-hover:opacity-100 transition-opacity duration-500" />

                      <div className="relative w-64 h-80 sm:w-72 sm:h-96 rounded-2xl overflow-hidden bg-stone-900 border-2 border-yellow-400 shadow-2xl flex items-center justify-center">
                        {!imgError && resolvedImage ? (
                          <img
                            src={resolvedImage}
                            alt={founder.name}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                            onError={() => setImgError(true)}
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center p-6 text-stone-400 text-center space-y-3 bg-stone-900/90 w-full h-full">
                            <div className="w-16 h-16 rounded-full bg-stone-800 flex items-center justify-center text-stone-500 border border-stone-700">
                              <UserX className="w-8 h-8" />
                            </div>
                            <span className="text-xs font-semibold text-stone-300">No Photo Uploaded</span>
                          </div>
                        )}

                        {/* Overlay vignette */}
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-transparent opacity-85" />

                        {/* Bottom label on image */}
                        <div className="absolute bottom-3 left-3 right-3 text-center">
                          <span className="font-heading text-sm font-bold text-yellow-300 tracking-wider block">
                            {founder.name.toUpperCase()}
                          </span>
                          <div className="text-[11px] text-stone-300 font-serif">
                            {founder.yearsOfLife}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Tilt3DCard>
                </Reveal3D>
              </ParallaxLayer>

              <Reveal3D delay={0.12} direction="up" className="mt-6 space-y-1">
                <h3 className="font-heading text-xl font-bold text-white">
                  {founder.name}
                </h3>
                <p className="text-amber-400 font-serif italic text-sm">
                  {founder.title}
                </p>
                <div className="inline-flex items-center gap-2 text-xs text-stone-400 mt-2 bg-stone-900/80 px-3 py-1 rounded-full border border-stone-700">
                  <span>Established 2nd February, {founder.foundingYear}</span>
                  <span>·</span>
                  <span>Adidome / Dodowa</span>
                </div>
              </Reveal3D>
            </div>

            {/* Right Column: Biography, Quote & Heritage */}
            <div className="lg:col-span-7 space-y-6">
              {/* Quote Box */}
              <Reveal3D delay={0.08} direction="right">
                <Tilt3DCard maxTilt={4} glowColor="rgba(251, 191, 36, 0.14)" className="rounded-2xl">
                  <div className="bg-amber-950/45 border border-amber-500/40 rounded-2xl p-6 relative shadow-lg">
                    <Floating3D duration={6} amplitude={4} rotateAmplitude={4} className="absolute top-3 right-3">
                      <Quote className="w-8 h-8 text-amber-400/40" />
                    </Floating3D>
                    <p className="text-base sm:text-lg font-academic italic text-amber-100 leading-relaxed pr-6">
                      {founder.quote}
                    </p>
                    <p className="text-xs font-heading font-semibold text-amber-400 mt-3 text-right">
                      · Rev. Emmanuel Osabutey-Aguedze
                    </p>
                  </div>
                </Tilt3DCard>
              </Reveal3D>

              {/* Detailed Biography */}
              <Reveal3D delay={0.14} direction="up">
                <div className="space-y-4 text-stone-300 text-sm sm:text-base leading-relaxed text-justify">
                  <p>{founder.biography}</p>
                </div>
              </Reveal3D>

              {/* Key Contributions */}
              <Reveal3D delay={0.2} direction="up">
                <div className="pt-4 border-t border-stone-700">
                  <h4 className="font-heading text-sm font-bold text-amber-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>Enduring Contributions to Ghanaian Education:</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {founder.keyContributions.map((contrib, idx) => (
                      <motion.div
                        key={idx}
                        whileHover={{ y: -2, scale: 1.015 }}
                        className="flex items-start gap-2 bg-stone-900/70 hover:bg-stone-900 p-3.5 rounded-xl border border-stone-700/70 hover:border-amber-500/40 transition-colors"
                      >
                        <HeartHandshake className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                        <span className="text-stone-300">{contrib}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </Reveal3D>

              {/* House & Memorial */}
              <Reveal3D delay={0.26} direction="up">
                <div className="bg-stone-900/90 rounded-xl p-4 border border-amber-400/20 flex flex-wrap items-center justify-between gap-3 shadow-inner">
                  <div className="flex items-center gap-3">
                    <SchoolCrest size="sm" />
                    <div>
                      <div className="text-xs font-bold text-white uppercase">Osabutey House (House 1)</div>
                      <div className="text-[11px] text-stone-400">Memorial hall named in everlasting honor of our founder.</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-300 bg-amber-950 px-3 py-1 rounded border border-amber-800">
                    Motto: Leadership Through Sacrifice
                  </span>
                </div>
              </Reveal3D>
            </div>
          </div>
        </div>
      </PerspectiveSection>
    </section>
  );
};
