import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import { DEFAULT_NEWS_ITEMS } from '../data/defaultData';
import { NewsItem } from '../types';
import {
  Search,
  Calendar,
  ArrowRight,
  X,
  Newspaper
} from 'lucide-react';

export const NewsEventsPage: React.FC = () => {
  const { schoolInfo } = useSchool();
  const newsItems =
    schoolInfo.newsItems !== undefined ? schoolInfo.newsItems : DEFAULT_NEWS_ITEMS;

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<NewsItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const newsCategories = ['All', '90th Anniversary', 'Academic', 'Administration', 'Sports & Clubs', 'Alumni'];

  const featuredArticle = newsItems.find((item) => item.featured) || newsItems[0];
  const remainingNews = newsItems.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const renderNewsMedia = (item: NewsItem, aspectClass: string) => {
    if (!item.imageUrl || failedImages[item.id]) {
      return null;
    }

    return (
      <img
        src={item.imageUrl}
        alt={item.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
        className={`${aspectClass} w-full object-cover`}
      />
    );
  };

  return (
    <div className="bg-white text-stone-900 py-14 sm:py-20 min-h-[70vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <header className="border-b border-stone-200 pb-8 space-y-3">
          <p className="text-xs uppercase tracking-widest font-semibold text-stone-500">
            Official Campus Updates · Dodowa
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#14532d] tracking-tight text-balance">
            News
          </h1>
          <p className="text-sm sm:text-base text-stone-600 font-academic max-w-2xl leading-relaxed">
            Official campus news and announcements published from the Ghanata Senior High School Developer Portal.
          </p>
        </header>

        {newsItems.length === 0 ? (
          <section className="bg-stone-50 rounded-3xl p-12 sm:p-16 text-center border border-stone-200 space-y-3">
            <Newspaper className="w-10 h-10 text-[#14532d]/45 mx-auto" />
            <h2 className="font-heading text-xl font-bold text-stone-900">
              No News Posted Yet
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
              Campus updates and official announcements will appear here as soon as they are published through the Developer Portal.
            </p>
          </section>
        ) : (
          <>
            {/* Tier 1: Lead Editorial Story */}
            {featuredArticle && (() => {
              const hasFeaturedImg = !!featuredArticle.imageUrl && !failedImages[featuredArticle.id];
              return (
                <section
                  className={`bg-stone-50 rounded-3xl border border-stone-200 overflow-hidden ${
                    hasFeaturedImg ? 'grid grid-cols-1 lg:grid-cols-12 items-stretch' : ''
                  }`}
                >
                  {hasFeaturedImg && (
                    <div className="lg:col-span-6 bg-stone-100">
                      {renderNewsMedia(featuredArticle, 'h-64 sm:h-80 lg:h-full')}
                    </div>
                  )}
                  <div
                    className={`${
                      hasFeaturedImg ? 'lg:col-span-6' : ''
                    } p-6 sm:p-10 flex flex-col justify-between space-y-6`}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-medium">
                        <span className="text-[#14532d] font-bold">{featuredArticle.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{featuredArticle.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{featuredArticle.readTime}</span>
                      </div>

                      <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-stone-900 leading-tight text-balance">
                        {featuredArticle.title}
                      </h2>

                      <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-4xl">
                        {featuredArticle.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
                      <span className="text-xs text-stone-500 font-serif italic">{featuredArticle.author}</span>
                      <button
                        type="button"
                        onClick={() => setActiveArticle(featuredArticle)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#0d3b20] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Read Full Story</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* Tier 2: News Search, Filter & Grid */}
            <section className="space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-5">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search news & announcements..."
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl bg-stone-50 focus:outline-none focus:border-[#14532d]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {newsCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        selectedCategory === cat
                          ? 'bg-[#14532d] text-white font-bold'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {remainingNews.length === 0 ? (
                <div className="bg-stone-50 rounded-2xl p-10 text-center border border-stone-200 text-stone-500 text-sm">
                  No news stories match your current filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {remainingNews.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white rounded-2xl border border-stone-200 overflow-hidden flex flex-col justify-between hover:border-stone-300 transition-colors"
                    >
                      <div>
                        {item.imageUrl && !failedImages[item.id] && (
                          <div className="bg-stone-100 overflow-hidden">
                            {renderNewsMedia(item, 'h-48')}
                          </div>
                        )}
                        <div className="p-6 space-y-2.5">
                          <div className="flex items-center gap-2 text-xs text-stone-500">
                            <span className="font-semibold text-[#14532d]">{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{item.date}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.readTime}</span>
                          </div>
                          <h3 className="font-heading text-lg font-bold text-stone-900 leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{item.summary}</p>
                        </div>
                      </div>

                      <div className="px-6 py-4 border-t border-stone-100 flex items-center justify-between gap-3">
                        <span className="text-xs text-stone-500 truncate">{item.author}</span>
                        <button
                          type="button"
                          onClick={() => setActiveArticle(item)}
                          className="text-xs font-bold text-[#14532d] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <span>Read</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 shadow-2xl"
          >
            {activeArticle.imageUrl && !failedImages[activeArticle.id] && (
              <div className="bg-stone-100">{renderNewsMedia(activeArticle, 'h-56 sm:h-72')}</div>
            )}
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
                <div className="space-y-1.5">
                  <div className="text-xs text-stone-500 flex items-center gap-2">
                    <span className="font-bold text-[#14532d]">{activeArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeArticle.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeArticle.readTime}</span>
                  </div>
                  <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-stone-900">
                    {activeArticle.title}
                  </h2>
                  <p className="text-xs text-stone-500 font-serif italic">{activeArticle.author}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="p-2 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                  aria-label="Close article"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="text-sm sm:text-base text-stone-700 leading-relaxed whitespace-pre-line font-sans">
                {activeArticle.content}
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Ghanata Senior High School, Dodowa
                </span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="px-4 py-2 rounded-lg bg-[#14532d] hover:bg-[#0d3b20] text-white font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
