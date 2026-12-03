import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import { DEFAULT_NEWS_ITEMS } from '../data/defaultData';
import { NewsItem } from '../types';
import { compressImage } from '../utils/imageCompressor';
import {
  Plus,
  Trash2,
  Save,
  Upload,
  Newspaper,
  Edit2,
  X
} from 'lucide-react';

interface Props {
  onSuccess: (msg: string) => void;
  onRegisterChange: (desc: string) => void;
}

export const DeveloperPortalCommunityTab: React.FC<Props> = ({ onSuccess, onRegisterChange }) => {
  const { schoolInfo, updateSchoolInfo, syncToFirebaseAccount } = useSchool();

  const newsItems =
    schoolInfo.newsItems !== undefined ? schoolInfo.newsItems : DEFAULT_NEWS_ITEMS;

  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleForm, setArticleForm] = useState<Omit<NewsItem, 'id'>>({
    title: '',
    category: 'Academic',
    date: new Date().toISOString().split('T')[0],
    author: 'Ghanata SHS Communications Desk',
    readTime: '3 min read',
    featured: false,
    imageUrl: '',
    summary: '',
    content: ''
  });

  const handleArticleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 900, 0.78, false);
      setArticleForm((prev) => ({ ...prev, imageUrl: compressed }));
      onSuccess('News photo uploaded and ready to publish.');
    } catch {
      onSuccess('Could not process image file.');
    }
  };

  const resetForm = () => {
    setEditingArticleId(null);
    setArticleForm({
      title: '',
      category: 'Academic',
      date: new Date().toISOString().split('T')[0],
      author: 'Ghanata SHS Communications Desk',
      readTime: '3 min read',
      featured: false,
      imageUrl: '',
      summary: '',
      content: ''
    });
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleForm.title.trim() || !articleForm.summary.trim()) return;

    const payload: Omit<NewsItem, 'id'> = {
      ...articleForm,
      content: articleForm.content.trim() || articleForm.summary.trim()
    };

    let updatedNews: NewsItem[];
    if (editingArticleId) {
      updatedNews = newsItems.map((n) =>
        n.id === editingArticleId ? { ...payload, id: editingArticleId } : n
      );
    } else {
      const created: NewsItem = {
        ...payload,
        id: `news_${Date.now()}`
      };
      updatedNews = [created, ...newsItems];
    }

    if (payload.featured) {
      const targetId = editingArticleId || updatedNews[0]?.id;
      updatedNews = updatedNews.map((n) => ({ ...n, featured: n.id === targetId }));
    }

    updateSchoolInfo({ newsItems: updatedNews });
    onRegisterChange(
      editingArticleId ? `Updated news story: ${payload.title}` : `Published news story: ${payload.title}`
    );
    await syncToFirebaseAccount({ schoolInfo: { ...schoolInfo, newsItems: updatedNews } });
    resetForm();
    onSuccess(editingArticleId ? 'News story updated!' : 'News story published to the News page!');
  };

  const handleDeleteArticle = async (id: string) => {
    const updatedNews = newsItems.filter((n) => n.id !== id);
    updateSchoolInfo({ newsItems: updatedNews });
    onRegisterChange('Removed a news article');
    await syncToFirebaseAccount({ schoolInfo: { ...schoolInfo, newsItems: updatedNews } });
    if (editingArticleId === id) resetForm();
    onSuccess('News article deleted.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Compose / Edit News Article */}
      <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#14532d] flex items-center justify-center">
              <Newspaper className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-stone-900">
                {editingArticleId ? 'Edit News Story' : 'Post News to Campus Page'}
              </h3>
              <p className="text-xs text-stone-500">
                Articles published here appear immediately on the public News page.
              </p>
            </div>
          </div>

          {editingArticleId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-stone-600 hover:text-stone-900 inline-flex items-center gap-1 cursor-pointer px-2.5 py-1.5 rounded-lg bg-stone-100"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSaveArticle} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Headline Title
            </label>
            <input
              type="text"
              required
              value={articleForm.title}
              onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
              placeholder="Enter news headline..."
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:outline-none focus:border-[#14532d]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Category
              </label>
              <select
                value={articleForm.category}
                onChange={(e) =>
                  setArticleForm({ ...articleForm, category: e.target.value as NewsItem['category'] })
                }
                className="w-full px-3 py-2.5 text-xs border border-stone-300 rounded-xl bg-stone-50"
              >
                <option value="90th Anniversary">90th Anniversary</option>
                <option value="Academic">Academic</option>
                <option value="Administration">Administration</option>
                <option value="Sports & Clubs">Sports &amp; Clubs</option>
                <option value="Alumni">Alumni</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Publication Date
              </label>
              <input
                type="date"
                value={articleForm.date}
                onChange={(e) => setArticleForm({ ...articleForm, date: e.target.value })}
                className="w-full px-3 py-2.5 text-xs border border-stone-300 rounded-xl bg-stone-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Author / Desk
              </label>
              <input
                type="text"
                value={articleForm.author}
                onChange={(e) => setArticleForm({ ...articleForm, author: e.target.value })}
                placeholder="Ghanata SHS Communications Desk"
                className="w-full px-3 py-2.5 text-xs border border-stone-300 rounded-xl bg-stone-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Read Time
              </label>
              <input
                type="text"
                value={articleForm.readTime}
                onChange={(e) => setArticleForm({ ...articleForm, readTime: e.target.value })}
                placeholder="3 min read"
                className="w-full px-3 py-2.5 text-xs border border-stone-300 rounded-xl bg-stone-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Short Summary
            </label>
            <input
              type="text"
              required
              value={articleForm.summary}
              onChange={(e) => setArticleForm({ ...articleForm, summary: e.target.value })}
              placeholder="1-2 sentence summary shown on news cards..."
              className="w-full px-3.5 py-2.5 text-xs border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:outline-none focus:border-[#14532d]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Full Story Content
            </label>
            <textarea
              rows={5}
              value={articleForm.content}
              onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
              placeholder="Write the full campus news article..."
              className="w-full px-3.5 py-2.5 text-xs border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:outline-none focus:border-[#14532d]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold border border-stone-300 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{articleForm.imageUrl ? 'Replace Story Photo' : 'Upload Story Photo'}</span>
                <input type="file" accept="image/*" onChange={handleArticleImageUpload} className="hidden" />
              </label>
              {articleForm.imageUrl && (
                <button
                  type="button"
                  onClick={() => setArticleForm({ ...articleForm, imageUrl: '' })}
                  className="text-xs text-rose-600 hover:underline cursor-pointer"
                >
                  Remove Photo
                </button>
              )}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={!!articleForm.featured}
                onChange={(e) => setArticleForm({ ...articleForm, featured: e.target.checked })}
              />
              <span>Feature as Lead Story</span>
            </label>
          </div>

          {articleForm.imageUrl && (
            <img
              src={articleForm.imageUrl}
              alt="Story preview"
              className="w-full h-40 object-cover rounded-xl border border-stone-200"
            />
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532d] hover:bg-[#0d3b20] text-white text-xs sm:text-sm font-bold rounded-xl cursor-pointer shadow-xs"
          >
            {editingArticleId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingArticleId ? 'Update News Story' : 'Publish News Story'}</span>
          </button>
        </form>
      </div>

      {/* Published News List */}
      <div className="lg:col-span-5 bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-4">
        <div className="border-b border-stone-200 pb-4">
          <h3 className="font-heading text-lg font-bold text-stone-900">
            Published News ({newsItems.length})
          </h3>
          <p className="text-xs text-stone-500">
            Manage or edit stories currently shown on the News page.
          </p>
        </div>

        {newsItems.length === 0 ? (
          <div className="bg-stone-50 rounded-2xl p-8 text-center border border-stone-200 space-y-2">
            <Newspaper className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="text-sm font-semibold text-stone-700">No news posted yet</p>
            <p className="text-xs text-stone-500">
              Use the form on the left to publish your first campus news article.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-200 max-h-[540px] overflow-y-auto pr-1">
            {newsItems.map((n) => (
              <div key={n.id} className="py-3.5 flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-3 min-w-0">
                  {n.imageUrl && (
                    <img
                      src={n.imageUrl}
                      alt={n.title}
                      className="w-14 h-14 object-cover rounded-lg border border-stone-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="font-bold text-stone-900 leading-snug">
                      {n.featured ? '★ ' : ''}
                      {n.title}
                    </div>
                    <div className="text-stone-500">
                      {n.category} · {n.date}
                    </div>
                    <p className="text-stone-600 line-clamp-2">{n.summary}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingArticleId(n.id);
                      setArticleForm({
                        title: n.title,
                        category: n.category,
                        date: n.date,
                        author: n.author,
                        readTime: n.readTime,
                        featured: !!n.featured,
                        imageUrl: n.imageUrl || '',
                        summary: n.summary,
                        content: n.content
                      });
                    }}
                    className="p-1.5 text-stone-600 hover:bg-stone-100 rounded-lg cursor-pointer"
                    title="Edit article"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(n.id)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    title="Delete article"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
