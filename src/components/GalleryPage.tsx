import React, { useState, useEffect } from 'react';
import { useSchool } from '../context/SchoolContext';
import { GalleryCategory, GalleryItem } from '../types';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

const GALLERY_CATEGORIES: ('All' | GalleryCategory)[] = ['All', 'Campus', 'Ceremonials', 'Others'];

export const GalleryPage: React.FC = () => {
  const { schoolInfo } = useSchool();
  const galleryItems: GalleryItem[] = Array.isArray(schoolInfo.galleryItems)
    ? schoolInfo.galleryItems
    : [];

  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredPhotos = galleryItems.filter((item) =>
    selectedCategory === 'All' ? true : item.category === selectedCategory
  );

  useEffect(() => {
    if (activePhotoIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePhotoIndex(null);
      } else if (e.key === 'ArrowRight' && filteredPhotos.length > 1) {
        setActivePhotoIndex((prev) => (prev === null ? null : (prev + 1) % filteredPhotos.length));
      } else if (e.key === 'ArrowLeft' && filteredPhotos.length > 1) {
        setActivePhotoIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhotoIndex, filteredPhotos.length]);

  const activePhoto = activePhotoIndex !== null ? filteredPhotos[activePhotoIndex] ?? null : null;

  return (
    <div className="bg-white text-stone-900 py-14 sm:py-20 min-h-[70vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Clean Editorial Header */}
        <header className="border-b border-stone-200 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <p className="text-xs uppercase tracking-widest font-semibold text-stone-500">
              Official School Photography · Dodowa
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#14532d] tracking-tight text-balance">
              School Photo Gallery
            </h1>
            <p className="text-sm sm:text-base text-stone-600 font-academic max-w-2xl leading-relaxed">
              Photographs across Campus, Ceremonials, and Others.
            </p>
          </div>

          {/* Interactive Category Filter Controls */}
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Photo Categories">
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
                    setActivePhotoIndex(null);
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

        {/* Blank Gallery Area When No Pictures Uploaded Yet */}
        {filteredPhotos.length === 0 ? (
          <div className="min-h-[38vh] flex items-center justify-center">
            <p className="text-sm text-stone-400">
              {selectedCategory === 'All'
                ? 'No pictures have been uploaded yet.'
                : `No pictures uploaded in ${selectedCategory} yet.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredPhotos.map((item, idx) => (
              <figure
                key={item.id}
                onClick={() => setActivePhotoIndex(idx)}
                className="group cursor-pointer bg-white rounded-2xl border border-stone-200 overflow-hidden hover:border-stone-300 transition-colors"
              >
                <div className="aspect-[4/3] w-full bg-stone-100 overflow-hidden">
                  {!failedImages[item.id] ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-stone-500 px-4 text-center">
                      {item.title}
                    </div>
                  )}
                </div>

                <figcaption className="p-4 space-y-1">
                  <h2 className="font-heading text-base font-bold text-stone-900 leading-snug">
                    {item.title}
                  </h2>
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span className="font-medium text-[#14532d]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.uploadedAt}</span>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Viewer */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActivePhotoIndex(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center space-y-4"
          >
            <button
              type="button"
              onClick={() => setActivePhotoIndex(null)}
              aria-label="Close photo viewer"
              className="self-end p-2.5 rounded-lg bg-stone-900/90 text-white hover:bg-stone-800 border border-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative w-full flex items-center justify-center">
              {filteredPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex(
                      (prev) =>
                        prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
                    )
                  }
                  aria-label="Previous photo"
                  className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-lg bg-stone-950/80 text-white hover:bg-stone-900 border border-white/15 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain bg-stone-950"
              />

              {filteredPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) =>
                      prev === null ? null : (prev + 1) % filteredPhotos.length
                    )
                  }
                  aria-label="Next photo"
                  className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-lg bg-stone-950/80 text-white hover:bg-stone-900 border border-white/15 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-heading text-lg font-bold text-white">{activePhoto.title}</h3>
              <p className="text-xs text-stone-300">
                <span>{activePhoto.category}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span className="tabular-nums">{activePhoto.uploadedAt}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
