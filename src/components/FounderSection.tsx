import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useSchool } from '../context/SchoolContext';
import { DEFAULT_FOUNDER } from '../data/defaultData';
import { Quote, Award, HeartHandshake, UserX } from 'lucide-react';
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
    <section className="py-20 bg-white text-stone-900 border-t border-stone-200 relative overflow-hidden">
      <PerspectiveSection depthIntensity="medium">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <Reveal3D direction="zoom" className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-yellow-900 uppercase tracking-widest bg-yellow-100 px-3.5 py-1.5 rounded-full mb-3 border border-yellow-200 shadow-2xs">
              <span>Founding Father & Pioneer Visionary</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#14532d] tracking-tight">
              The Founder: {founder.name}
            </h2>
            <p className="text-stone-600 font-academic italic text-sm sm:text-base mt-2">
              The heroic Ghanaian cleric and educator who lit the flame of knowledge for Ghanata in 1936.
            </p>
          </Reveal3D>

          {/* Founder Card Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-stone-50/70 rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-sm">
            {/* Left Column: 3D Interactive Founder Portrait & Title Badge */}
            <div className="lg:col-span-5 flex flex-col items-center text-center">
              <ParallaxLayer speed={-16} scaleRange={[0.94, 1.04]}>
                <Reveal3D direction="left">
                  <Tilt3DCard
                    maxTilt={8}
                    scaleOnHover={1.025}
                    glowColor="rgba(20, 83, 45, 0.14)"
                    className="rounded-2xl"
                  >
                    <div className="relative group">
                      {/* Subtle gold & forest editorial frame */}
                      <div className="absolute -inset-2 bg-gradient-to-br from-yellow-200/80 via-amber-100/60 to-emerald-100/80 rounded-2xl opacity-80 group-hover:opacity-100 transition-opacity duration-500" />

                      <div className="relative w-64 h-80 sm:w-72 sm:h-96 rounded-2xl overflow-hidden bg-stone-100 border-4 border-[#14532d] shadow-xl flex items-center justify-center">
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
                          <div className="flex flex-col items-center justify-center p-6 text-stone-500 text-center space-y-3 bg-stone-100 w-full h-full">
                            <div className="w-16 h-16 rounded-full bg-stone-200 flex items-center justify-center text-stone-400 border border-stone-300">
                              <UserX className="w-8 h-8" />
                            </div>
                            <span className="text-xs font-semibold text-stone-600">No Photo Uploaded</span>
                          </div>
                        )}

                        {/* Bottom vignette for caption legibility */}
                        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-stone-950/90 via-stone-950/45 to-transparent" />

                        {/* Bottom label on image */}
                        <div className="absolute bottom-3 left-3 right-3 text-center">
                          <span className="font-heading text-sm font-bold text-yellow-300 tracking-wider block">
                            {founder.name.toUpperCase()}
                          </span>
                          <div className="text-[11px] text-stone-200 font-serif">
                            {founder.yearsOfLife}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Tilt3DCard>
                </Reveal3D>
              </ParallaxLayer>

              <Reveal3D delay={0.12} direction="up" className="mt-6 space-y-1">
                <h3 className="font-heading text-xl font-bold text-stone-900">
                  {founder.name}
                </h3>
                <p className="text-yellow-800 font-serif italic text-sm font-semibold">
                  {founder.title}
                </p>
                <div className="inline-flex items-center gap-2 text-xs text-stone-600 mt-2 bg-white px-3.5 py-1.5 rounded-full border border-stone-200 shadow-2xs">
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
                <Tilt3DCard maxTilt={4} glowColor="rgba(234, 179, 8, 0.14)" className="rounded-2xl">
                  <div className="bg-amber-50/75 border border-amber-200/90 rounded-2xl p-6 relative shadow-2xs">
                    <Floating3D duration={6} amplitude={4} rotateAmplitude={4} className="absolute top-3 right-3">
                      <Quote className="w-8 h-8 text-amber-600/25" />
                    </Floating3D>
                    <p className="text-base sm:text-lg font-academic italic text-stone-800 leading-relaxed pr-6">
                      {founder.quote}
                    </p>
                    <p className="text-xs font-heading font-semibold text-[#14532d] mt-3 text-right">
                      · Rev. Emmanuel Osabutey-Aguedze
                    </p>
                  </div>
                </Tilt3DCard>
              </Reveal3D>

              {/* Detailed Biography */}
              <Reveal3D delay={0.14} direction="up">
                <div className="space-y-4 text-stone-700 text-sm sm:text-base leading-relaxed text-justify">
                  <p className="first-letter:text-3xl first-letter:font-heading first-letter:font-bold first-letter:text-[#14532d] first-letter:mr-1">
                    {founder.biography}
                  </p>
                </div>
              </Reveal3D>

              {/* Key Contributions */}
              <Reveal3D delay={0.2} direction="up">
                <div className="pt-5 border-t border-stone-200">
                  <h4 className="font-heading text-sm font-bold text-[#14532d] uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Award className="w-4 h-4 text-yellow-700" />
                    <span>Enduring Contributions to Ghanaian Education:</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {founder.keyContributions.map((contrib, idx) => (
                      <motion.div
                        key={idx}
                        whileHover={{ y: -2, scale: 1.015 }}
                        className="flex items-start gap-2.5 bg-white hover:bg-emerald-50/40 p-3.5 rounded-xl border border-stone-200 hover:border-emerald-300/80 shadow-2xs transition-colors"
                      >
                        <HeartHandshake className="w-4 h-4 text-[#14532d] mt-0.5 flex-shrink-0" />
                        <span className="text-stone-700 leading-relaxed">{contrib}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </Reveal3D>
            </div>
          </div>
        </div>
      </PerspectiveSection>
    </section>
  );
};
