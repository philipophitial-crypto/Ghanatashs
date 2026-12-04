import React, { useState, useEffect } from 'react';
import { useSchool } from '../context/SchoolContext';
import { GalleryCategory, GalleryItem } from '../types';
import { X, ChevronLeft, ChevronRight, Play } from 'lucide-react';

const GALLERY_CATEGORIES: ('All' | GalleryCategory)[] = ['All', 'Campus', 'Ceremonials', 'Others'];

function isVideoItem(item: GalleryItem): boolean {
  if (item.mediaType === 'video') return true;
  if (!item.imageUrl) return false;
  if (item.imageUrl.startsWith('data:video/')) return true;
  return /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(item.imageUrl);
}

export const GalleryPage: React.FC = () => {
  const { schoolInfo } = useSchool();
  const galleryItems: GalleryItem[] = Array.isArray(schoolInfo.galleryItems)
    ? schoolInfo.galleryItems
    : [];

  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedMedia, setFailedMedia] = useState<Record<string, boolean>>({});

  const filteredItems = galleryItems.filter((item) =>
    selectedCategory === 'All' ? true : item.category === selectedCategory
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight' && filteredItems.length > 1) {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
      } else if (e.key === 'ArrowLeft' && filteredItems.length > 1) {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, filteredItems.length]);

  const activeItem = activeIndex !== null ? filteredItems[activeIndex] ?? null : null;

  return (
    <div className="bg-white text-stone-900 py-14 sm:py-20 min-h-[70vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Clean Editorial Header */}
        <header className="border-b border-stone-200 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <p className="text-xs uppercase tracking-widest font-semibold text-stone-500">
              Official School Media · Dodowa
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#14532d] tracking-tight text-balance">
              School Gallery
            </h1>
            <p className="text-sm sm:text-base text-stone-600 font-academic max-w-2xl leading-relaxed">
              Pictures and videos across Campus, Ceremonials, and Others.
            </p>
          </div>

          {/* Interactive Category Filter Controls */}
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Gallery Categories">
            {GALLERY_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setActiveIndex(null);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#14532d] text-white font-semibold'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </header>

        {/* Blank Gallery Area When No Media Uploaded Yet */}
        {filteredItems.length === 0 ? (
          <div className="min-h-[38vh] flex items-center justify-center">
            <p className="text-sm text-stone-400">
              {selectedCategory === 'All'
                ? 'No pictures or videos have been uploaded yet.'
                : `No pictures or videos uploaded in ${selectedCategory} yet.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredItems.map((item, idx) => {
              const isVideo = isVideoItem(item);
              const isUnavailable = failedMedia[item.id] || !item.imageUrl || item.imageUrl.startsWith('idb_ref:');
              return (
                <figure
                  key={item.id}
                  onClick={() => setActiveIndex(idx)}
                  className="group cursor-pointer bg-white rounded-2xl border border-stone-200 overflow-hidden hover:border-stone-300 transition-colors"
                >
                  <div className="aspect-[4/3] w-full bg-stone-900 overflow-hidden relative">
                    {isUnavailable ? (
                      <div className="w-full h-full flex items-center justify-center text-xs text-stone-400 px-4 text-center bg-stone-100">
                        {item.title}
                      </div>
                    ) : isVideo ? (
                      <>
                        <video
                          src={item.imageUrl}
                          preload="metadata"
                          muted
                          playsInline
                          onError={() => setFailedMedia((prev) => ({ ...prev, [item.id]: true }))}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-white/95 text-[#14532d] flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setFailedMedia((prev) => ({ ...prev, [item.id]: true }))}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    )}
                  </div>

                  <figcaption className="p-4 space-y-1">
                    <h2 className="font-heading text-base font-bold text-stone-900 leading-snug">
                      {item.title}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span className="font-medium text-[#14532d]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{isVideo ? 'Video' : 'Photo'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.uploadedAt}</span>
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Viewer */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveIndex(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center space-y-4"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close media viewer"
              className="self-end p-2.5 rounded-lg bg-stone-900/90 text-white hover:bg-stone-800 border border-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative w-full flex items-center justify-center">
              {filteredItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (prev) =>
                        prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
                    )
                  }
                  aria-label="Previous item"
                  className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-lg bg-stone-950/80 text-white hover:bg-stone-900 border border-white/15 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {isVideoItem(activeItem) ? (
                <video
                  key={activeItem.id}
                  src={activeItem.imageUrl}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[75vh] w-auto max-w-full rounded-xl bg-black"
                />
              ) : (
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain bg-stone-950"
                />
              )}

              {filteredItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? null : (prev + 1) % filteredItems.length
                    )
                  }
                  aria-label="Next item"
                  className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-lg bg-stone-950/80 text-white hover:bg-stone-900 border border-white/15 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-heading text-lg font-bold text-white">{activeItem.title}</h3>
              <p className="text-xs text-stone-300">
                <span>{activeItem.category}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{isVideoItem(activeItem) ? 'Video' : 'Photo'}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span className="tabular-nums">{activeItem.uploadedAt}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
