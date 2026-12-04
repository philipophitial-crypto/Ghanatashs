import React, { useState, useEffect } from 'react';
import { useSchool } from '../context/SchoolContext';
import { DEFAULT_HEADTEACHER } from '../data/defaultData';
import { SchoolCrest } from './SchoolCrest';
import { Quote, CheckCircle2, UserX } from 'lucide-react';

export const HeadTeacherSection: React.FC = () => {
  const { headTeacher } = useSchool();
  const [imgError, setImgError] = useState(false);
  const rawImage = headTeacher.imageUrl;
  const [resolvedImage, setResolvedImage] = useState<string>(() =>
    rawImage && rawImage.length > 20 && rawImage !== 'stored_in_google_cloud'
      ? rawImage
      : DEFAULT_HEADTEACHER.imageUrl
  );

  useEffect(() => {
    let isMounted = true;
    setImgError(false);

    if (rawImage && rawImage.length > 20 && rawImage !== 'stored_in_google_cloud') {
      setResolvedImage(rawImage);
      return;
    }

    import('../utils/mediaStorage').then(({ getPersistentMedia }) => {
      getPersistentMedia('headteacher_photo').then(cached => {
        if (isMounted) {
          if (cached && cached.length > 20 && cached !== 'stored_in_google_cloud') {
            setResolvedImage(cached);
          } else {
            setResolvedImage(DEFAULT_HEADTEACHER.imageUrl);
          }
        }
      });
    }).catch(() => {
      if (isMounted) setResolvedImage(DEFAULT_HEADTEACHER.imageUrl);
    });

    return () => { isMounted = false; };
  }, [rawImage]);

  return (
    <section id="headteacher-section" className="py-20 bg-stone-50 border-b border-stone-200 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-stone-200 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#14532d] mb-1.5">
              Office of the Administration
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#14532d] tracking-tight">
              Current Head Teacher
            </h2>
            <p className="text-stone-600 font-academic italic text-sm sm:text-base mt-1">
              Leadership, stewardship, and visionary guidance for modern Ghanata scholars.
            </p>
          </div>
        </div>

        {/* Headteacher Profile Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Official Headmistress Portrait */}
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <div className="w-56 h-72 sm:w-64 sm:h-80 rounded-2xl overflow-hidden bg-stone-100 border-4 border-[#14532d] shadow-lg relative flex items-center justify-center">
                {!imgError && resolvedImage ? (
                  <img
                    src={resolvedImage}
                    alt={headTeacher.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-stone-400 text-center space-y-3 bg-stone-100/90 w-full h-full">
                    <div className="w-16 h-16 rounded-full bg-stone-200 flex items-center justify-center text-stone-400">
                      <UserX className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-semibold text-stone-500">No Photo Uploaded</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/85 to-transparent p-3 text-white">
                  <span className="text-[11px] font-bold tracking-wider uppercase bg-[#14532d] px-2.5 py-0.5 rounded shadow-sm">
                    {headTeacher.title || 'Headmistress'} in Office
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-1">
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-stone-900">
                  {headTeacher.name}
                </h3>
                <p className="text-yellow-800 font-semibold text-sm">
                  {headTeacher.title}
                </p>
                <p className="text-xs text-stone-500 font-mono">
                  Tenure: {headTeacher.tenure}
                </p>
              </div>
            </div>

            {/* Right Column: Headteacher Welcome Speech & Vision */}
            <div className="lg:col-span-8 space-y-6">
              {/* Institutional quote introduction */}
              <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-6 relative">
                <Quote className="w-8 h-8 text-[#14532d]/20 absolute top-4 right-4" />
                <h4 className="font-heading text-sm font-bold text-[#14532d] uppercase tracking-wider mb-2">
                  Welcome Address from the {headTeacher.title || 'Headmistress'}'s Desk
                </h4>
                <p className="text-stone-700 text-sm sm:text-base leading-relaxed text-justify font-academic italic pr-6">
                  "{headTeacher.welcomeMessage}"
                </p>
              </div>

              {/* Qualifications and credentials (rendered only if provided) */}
              {headTeacher.qualification && headTeacher.qualification.trim().length > 0 ? (
                <div>
                  <h5 className="font-heading text-xs font-bold text-stone-900 uppercase tracking-wider mb-2">
                    Academic Background & Credentials:
                  </h5>
                  <p className="text-xs sm:text-sm text-stone-600 bg-yellow-50/50 p-3 rounded-lg border border-yellow-200/60 font-mono">
                    {headTeacher.qualification}
                  </p>
                </div>
              ) : null}

              {/* Core administrative priorities */}
              <div className="space-y-2.5">
                <h5 className="font-heading text-xs font-bold text-stone-900 uppercase tracking-wider">
                  Key Priorities for Ghanata Senior High:
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-stone-700">
                  {(headTeacher.priorities && headTeacher.priorities.length > 0
                    ? headTeacher.priorities
                    : DEFAULT_HEADTEACHER.priorities || []
                  ).map((priority, pIdx) => (
                    <div
                      key={pIdx}
                      className="flex items-center gap-2 bg-stone-50 p-3 rounded-xl border border-stone-200 transition-colors shadow-2xs"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>{priority}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Digital signature & Official Stamp */}
              <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <SchoolCrest size="sm" />
                  <div className="text-xs">
                    <div className="font-bold text-stone-900">Official Office of the {headTeacher.title || 'Headmistress'}</div>
                    <div className="text-stone-500">Ghanata Senior High School, Dodowa</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-academic italic font-bold text-[#14532d] text-lg">
                    {headTeacher.name}
                  </div>
                  <div className="text-[11px] text-stone-500 uppercase font-mono">
                    Official Certified Seal
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
