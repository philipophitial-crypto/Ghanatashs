import React, { useState, useRef } from 'react';
import { useSchool } from '../context/SchoolContext';
import { GalleryCategory, GalleryItem } from '../types';
import { compressImage } from '../utils/imageCompressor';
import { setPersistentMedia, removePersistentMedia } from '../utils/mediaStorage';
import {
  Upload,
  Trash2,
  Save,
  Plus,
  Edit2,
  X,
  Image as ImageIcon,
  Video,
  AlertCircle
} from 'lucide-react';

interface Props {
  onSuccess: (msg: string) => void;
  onRegisterChange: (desc: string) => void;
}

const CATEGORIES: GalleryCategory[] = ['Campus', 'Ceremonials', 'Others'];
const MAX_VIDEO_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB limit for smooth browser & cloud sync

function isVideoMedia(item: Partial<GalleryItem>): boolean {
  if (item.mediaType === 'video') return true;
  if (!item.imageUrl) return false;
  if (item.imageUrl.startsWith('data:video/')) return true;
  return /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(item.imageUrl);
}

export const DeveloperPortalGalleryTab: React.FC<Props> = ({ onSuccess, onRegisterChange }) => {
  const { schoolInfo, updateSchoolInfo, syncToFirebaseAccount } = useSchool();
  const galleryItems: GalleryItem[] = Array.isArray(schoolInfo.galleryItems)
    ? schoolInfo.galleryItems
    : [];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Campus');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [imageUrl, setImageUrl] = useState('');
  const [titleWarning, setTitleWarning] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState<'All' | GalleryCategory>('All');
  const [isSaving, setIsSaving] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Campus');
    setMediaType('image');
    setImageUrl('');
    setTitleWarning(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadTriggerClick = (e: React.MouseEvent<HTMLLabelElement>) => {
    if (!title.trim()) {
      e.preventDefault();
      setTitleWarning('Please enter a title for the picture or video before uploading.');
      titleInputRef.current?.focus();
    } else {
      setTitleWarning(null);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!title.trim()) {
      setTitleWarning('Please enter a title for the picture or video before uploading.');
      e.target.value = '';
      titleInputRef.current?.focus();
      return;
    }

    const isVideoFile = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogg)$/i.test(file.name);

    if (isVideoFile) {
      if (file.size > MAX_VIDEO_SIZE_BYTES) {
        setTitleWarning('Video file exceeds 25MB. Please select a smaller video file (under 25MB).');
        e.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        if (dataUrl) {
          setMediaType('video');
          setImageUrl(dataUrl);
          setTitleWarning(null);
          onSuccess(`Video attached for "${title.trim()}". Click Publish to Gallery to save.`);
        }
      };
      reader.onerror = () => {
        onSuccess('Could not read video file. Please choose another video.');
      };
      reader.readAsDataURL(file);
      return;
    }

    try {
      const compressed = await compressImage(file, 1000, 0.8, false);
      setMediaType('image');
      setImageUrl(compressed);
      setTitleWarning(null);
      onSuccess(`Image attached for "${title.trim()}". Click Publish to Gallery to save.`);
    } catch {
      onSuccess('Could not process image file. Please choose another picture.');
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleWarning('A title is required before uploading or saving.');
      titleInputRef.current?.focus();
      return;
    }
    if (!imageUrl) {
      setTitleWarning('Please upload a picture or video after entering the title.');
      return;
    }

    setIsSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const itemId =
        editingId || `${mediaType}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      let updatedGallery: GalleryItem[];

      if (editingId) {
        updatedGallery = galleryItems.map((item) =>
          item.id === editingId
            ? { ...item, title: trimmedTitle, category, mediaType, imageUrl }
            : item
        );
      } else {
        const newItem: GalleryItem = {
          id: itemId,
          title: trimmedTitle,
          category,
          mediaType,
          imageUrl,
          uploadedAt: today
        };
        updatedGallery = [newItem, ...galleryItems];
      }

      if (imageUrl.startsWith('data:')) {
        await setPersistentMedia(`gallery_item_${itemId}`, imageUrl);
      }

      updateSchoolInfo({ galleryItems: updatedGallery });
      onRegisterChange(
        editingId
          ? `Updated gallery ${mediaType}: ${trimmedTitle} (${category})`
          : `Uploaded gallery ${mediaType}: ${trimmedTitle} (${category})`
      );
      await syncToFirebaseAccount({ schoolInfo: { ...schoolInfo, galleryItems: updatedGallery } });
      resetForm();
      onSuccess(
        editingId
          ? 'Gallery item updated and synced!'
          : `${mediaType === 'video' ? 'Video' : 'Picture'} "${trimmedTitle}" published to ${category}!`
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (!window.confirm(`Delete "${item.title}" from the ${item.category} gallery?`)) return;
    const updatedGallery = galleryItems.filter((g) => g.id !== item.id);
    await removePersistentMedia(`gallery_item_${item.id}`);
    updateSchoolInfo({ galleryItems: updatedGallery });
    onRegisterChange(`Removed gallery item: ${item.title}`);
    await syncToFirebaseAccount({ schoolInfo: { ...schoolInfo, galleryItems: updatedGallery } });
    if (editingId === item.id) resetForm();
    onSuccess(`Removed "${item.title}" from gallery.`);
  };

  const visibleItems = galleryItems.filter((item) =>
    filterCat === 'All' ? true : item.category === filterCat
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Title-First Upload Form */}
      <div className="lg:col-span-6 bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#14532d] flex items-center justify-center">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-stone-900">
                {editingId ? 'Edit Gallery Item' : 'Upload Picture or Video to Gallery'}
              </h3>
              <p className="text-xs text-stone-500">
                Enter a title first, select a category, then upload a picture or video.
              </p>
            </div>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-stone-600 hover:text-stone-900 inline-flex items-center gap-1 cursor-pointer px-2.5 py-1.5 rounded-lg bg-stone-100"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
          )}
        </div>

        <form onSubmit={handlePublish} className="space-y-4">
          {/* Step 1: Title Required Before Upload */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              1. Title (Picture or Video) <span className="text-rose-600">*</span>
            </label>
            <input
              ref={titleInputRef}
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (e.target.value.trim()) setTitleWarning(null);
              }}
              placeholder="e.g. Speech and Prize Giving Highlights"
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:outline-none focus:border-[#14532d]"
            />
          </div>

          {/* Step 2: Category Selection */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              2. Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GalleryCategory)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:outline-none focus:border-[#14532d]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {titleWarning && (
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-center gap-2 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>{titleWarning}</span>
            </div>
          )}

          {/* Step 3: Upload Picture or Video (Requires Title First) */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-stone-700">
              3. Upload Picture or Video
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label
                onClick={handleUploadTriggerClick}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                  title.trim()
                    ? 'bg-stone-100 hover:bg-stone-200 text-stone-900 border-stone-300 cursor-pointer'
                    : 'bg-stone-50 text-stone-400 border-stone-200 cursor-not-allowed'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>{imageUrl ? 'Replace File' : 'Choose Picture or Video'}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  disabled={!title.trim()}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {!title.trim() && (
                <span className="text-xs text-stone-500">
                  Enter a title above to unlock upload.
                </span>
              )}
            </div>
          </div>

          {imageUrl && (
            <div className="space-y-1.5">
              {mediaType === 'video' ? (
                <video
                  src={imageUrl}
                  controls
                  playsInline
                  className="w-full h-52 rounded-xl border border-stone-200 bg-black"
                />
              ) : (
                <img
                  src={imageUrl}
                  alt={title || 'Preview'}
                  className="w-full h-48 object-cover rounded-xl border border-stone-200"
                />
              )}
              <p className="text-xs text-stone-500">
                Preview: <span className="font-semibold text-stone-800">{title}</span> · {category} ·{' '}
                {mediaType === 'video' ? 'Video' : 'Photo'}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={isSaving || !title.trim() || !imageUrl}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532d] hover:bg-[#0d3b20] disabled:bg-stone-300 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors"
          >
            {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>
              {isSaving
                ? 'Saving...'
                : editingId
                ? 'Save Changes'
                : 'Publish to Gallery'}
            </span>
          </button>
        </form>
      </div>

      {/* Right: Uploaded Pictures & Videos Management */}
      <div className="lg:col-span-6 bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
          <div>
            <h3 className="font-heading text-lg font-bold text-stone-900">
              Uploaded Media ({galleryItems.length})
            </h3>
            <p className="text-xs text-stone-500">
              Manage pictures and videos shown on the public Gallery page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {(['All', ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  filterCat === cat
                    ? 'bg-[#14532d] text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="py-16 text-center text-xs text-stone-400">
            No pictures or videos uploaded {filterCat === 'All' ? 'yet' : `in ${filterCat} yet`}.
          </div>
        ) : (
          <div className="divide-y divide-stone-200 max-h-[540px] overflow-y-auto pr-1">
            {visibleItems.map((item) => {
              const isVideo = isVideoMedia(item);
              return (
                <div key={item.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {isVideo ? (
                      <div className="w-16 h-12 rounded-lg border border-stone-200 bg-stone-900 text-white flex items-center justify-center shrink-0">
                        <Video className="w-5 h-5" />
                      </div>
                    ) : (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-12 object-cover rounded-lg border border-stone-200 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-stone-900 truncate">{item.title}</div>
                      <div className="text-xs text-stone-500">
                        <span>{item.category}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{isVideo ? 'Video' : 'Photo'}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span className="tabular-nums">{item.uploadedAt}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setTitle(item.title);
                        setCategory(item.category);
                        setMediaType(isVideo ? 'video' : 'image');
                        setImageUrl(item.imageUrl);
                        setTitleWarning(null);
                      }}
                      className="p-1.5 text-stone-600 hover:bg-stone-100 rounded-lg cursor-pointer"
                      title="Edit item"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
