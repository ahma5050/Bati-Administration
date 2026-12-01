import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  HiPhoto,
  HiVideoCamera,
  HiTag,
  HiCheckCircle,
  HiXMark,
  HiGlobeAlt,
  HiPaintBrush,
  HiEye,
  HiEyeSlash,
  HiUserCircle,
  HiLockClosed,
  HiPlus
} from 'react-icons/hi2';

import { DEFAULT_20_SECTORS } from '@/lib/sectors';

const CreatPost = () => {
  const { currentUser } = useSelector((state) => state.user);

  const [availableSectors, setAvailableSectors] = useState(DEFAULT_20_SECTORS);

  // Form States
  const [formData, setFormData] = useState({
    title: '',
    sector: currentUser?.sector || 'Office of the Mayor (Kentiba Office)',
    category: 'announcement',
    priority: 'standard',
    tags: '',
    caption: '',
    content: '',
    watermarkText: currentUser?.sector ? `${currentUser.sector.toUpperCase()} - BATI` : 'BATI MUNICIPALITY',
    enableWatermark: false,
  });

  // Fetch live sectors if available
  useEffect(() => {
    fetch('/baseApi/SectorRouter/getsectors')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.sectors && data.sectors.length > 0) {
          setAvailableSectors(data.sectors);
        }
      })
      .catch(() => {});
  }, []);

  // AUTO-SET SECTOR FROM LOGGED-IN SECTOR ADMIN
  useEffect(() => {
    if (currentUser?.sector) {
      setFormData((prev) => ({
        ...prev,
        sector: currentUser.sector,
        watermarkText: `${currentUser.sector.toUpperCase()} - BATI`,
      }));
    }
  }, [currentUser]);

  // Multi-Media States: [{ id, file, preview, type }]
  const [mediaItems, setMediaItems] = useState([]);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  // Image Studio Transform States
  const [aspectRatio, setAspectRatio] = useState('aspect-video');
  const [rotation, setRotation] = useState(0);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);

  // Filter States
  const [imageFilters, setImageFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    grayscale: false,
    sepia: false,
    invert: false,
  });

  // Video Studio States
  const [videoPlaybackRate] = useState(1);
  const [isMuted] = useState(false);
  const [isLooping] = useState(false);

  // UI States
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const activeMedia = mediaItems[activeMediaIndex] || null;
  const imageCount = mediaItems.filter((m) => m.type === 'image').length;

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      mediaItems.forEach((item) => {
        if (item.preview?.startsWith('blob:')) URL.revokeObjectURL(item.preview);
      });
    };
  }, [mediaItems]);

  const handleMediaChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newEntries = files.map((file, i) => ({
      id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      type: file.type.startsWith('video') ? 'video' : 'image',
      preview: URL.createObjectURL(file),
    }));

    setMediaItems((prev) => {
      const updated = [...prev, ...newEntries];
      setActiveMediaIndex(prev.length);
      return updated;
    });

    e.target.value = '';
  };

  const removeMediaAt = (indexToRemove) => {
    setMediaItems((prev) => {
      const target = prev[indexToRemove];
      if (target?.preview?.startsWith('blob:')) {
        URL.revokeObjectURL(target.preview);
      }
      const next = prev.filter((_, idx) => idx !== indexToRemove);
      setActiveMediaIndex((currIdx) => {
        if (next.length === 0) return 0;
        if (indexToRemove < currIdx) return Math.max(0, currIdx - 1);
        if (currIdx >= next.length) return next.length - 1;
        return currIdx;
      });
      return next;
    });
  };

  const clearAllMedia = () => {
    mediaItems.forEach((item) => {
      if (item.preview?.startsWith('blob:')) URL.revokeObjectURL(item.preview);
    });
    setMediaItems([]);
    setActiveMediaIndex(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const submissionData = new FormData();
      submissionData.append('title', formData.title);
      submissionData.append('sector', formData.sector);
      submissionData.append('category', formData.category);
      submissionData.append('priority', formData.priority);
      submissionData.append('tags', formData.tags);
      submissionData.append('caption', formData.caption);
      submissionData.append('content', formData.content);
      submissionData.append('watermarkText', formData.watermarkText);
      submissionData.append('enableWatermark', formData.enableWatermark);

      mediaItems.forEach((item) => {
        if (item.file) {
          submissionData.append('media', item.file);
        }
      });

      const res = await fetch('/baseApi/PostRouter/create', {
        method: 'POST',
        body: submissionData,
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.message || 'Failed to publish post.');
        setLoading(false);
        return;
      }

      setLoading(false);
      setSuccessMessage(true);
      setFormData({
        title: '',
        sector: currentUser?.sector || 'Administration',
        category: 'announcement',
        priority: 'standard',
        tags: '',
        caption: '',
        content: '',
        watermarkText: currentUser?.sector ? `${currentUser.sector.toUpperCase()} - BATI` : 'BATI MUNICIPALITY',
        enableWatermark: false,
      });
      clearAllMedia();

      setTimeout(() => setSuccessMessage(false), 4000);
    } catch (err) {
      console.error('Post creation error:', err);
      setErrorMessage('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  const getImageFilterStyle = () => {
    const filters = [
      `brightness(${imageFilters.brightness}%)`,
      `contrast(${imageFilters.contrast}%)`,
      `saturate(${imageFilters.saturation}%)`,
      `blur(${imageFilters.blur}px)`,
    ];
    if (imageFilters.grayscale) filters.push('grayscale(100%)');
    if (imageFilters.sepia) filters.push('sepia(100%)');
    if (imageFilters.invert) filters.push('invert(100%)');

    const transforms = [
      `rotate(${rotation}deg)`,
      flipHorizontal ? 'scaleX(-1)' : 'scaleX(1)',
      flipVertical ? 'scaleY(-1)' : 'scaleY(1)',
    ];

    return {
      filter: filters.join(' '),
      transform: transforms.join(' '),
    };
  };

  return (
    <div className="p-1 sm:p-4 md:p-6 w-full max-w-6xl mx-auto space-y-4 text-slate-200 font-sans relative">

      {/* HEADER BANNER */}
      <div className="sm:sticky sm:top-0 z-30 bg-slate-950/90 backdrop-blur-xl p-3.5 sm:p-4 md:p-5 rounded-2xl border border-slate-800 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg md:text-xl font-extrabold text-white tracking-tight">
              Municipal Portal Studio & Publisher
            </h1>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Publish official departmental updates & multi-photo media content for Bati Municipality.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setShowLivePreview(!showLivePreview)}
            className="w-full sm:w-auto justify-center px-3.5 py-2.5 sm:py-2 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-xs font-bold text-slate-200 transition flex items-center gap-1.5 cursor-pointer shadow-inner"
          >
            {showLivePreview ? <HiEyeSlash className="w-4 h-4 text-rose-400" /> : <HiEye className="w-4 h-4 text-indigo-400" />}
            <span>{showLivePreview ? 'Hide Preview' : 'Citizen Preview'}</span>
          </button>

          {/* POSTER INFO BADGE */}
          {currentUser && (
            <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl">
              {currentUser.profilePicture ? (
                <img src={currentUser.profilePicture} alt="Poster" className="w-6 h-6 rounded-full object-cover border border-indigo-500" />
              ) : (
                <HiUserCircle className="w-6 h-6 text-indigo-400" />
              )}
              <div className="flex flex-col text-left">
                <span className="text-[11px] font-bold text-white leading-tight">{currentUser.userName || currentUser.name}</span>
                <span className="text-[9px] text-indigo-400 font-semibold">{currentUser.sector || currentUser.role || 'IT Officer'}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MAIN CONTENT CONTAINER */}
      <div className="space-y-4">

        {successMessage && (
          <div className="flex items-center gap-3 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-semibold shadow-lg">
            <HiCheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>Post published successfully and broadcasted under <strong>{formData.sector}</strong>!</span>
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center gap-3 p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-semibold shadow-lg">
            <HiXMark className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className={`grid grid-cols-1 ${showLivePreview ? 'lg:grid-cols-12' : ''} gap-5`}>

          {/* Form Container */}
          <form
            onSubmit={handleSubmit}
            className={`${showLivePreview ? 'lg:col-span-7' : 'w-full'} bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-xl backdrop-blur-md space-y-4 transition-all`}
          >
            {/* Title Input */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Article Title <span className="text-indigo-400">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter official municipal headline..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3.5 py-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-inner"
              />
            </div>

            {/* Sector & Category Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1">Publishing Sector</span>
                  {(currentUser?.role === 'admin' || currentUser?.sector) && (
                    <span className="text-[9px] text-amber-400 font-bold flex items-center gap-0.5">
                      <HiLockClosed className="w-3 h-3" /> Locked to Sector
                    </span>
                  )}
                </label>
                {currentUser?.role === 'admin' ? (
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={currentUser?.sector || formData.sector}
                    className="w-full bg-slate-900/90 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-indigo-300 font-bold cursor-not-allowed opacity-85"
                  />
                ) : (
                  <select
                    value={formData.sector}
                    disabled={Boolean(currentUser?.sector && currentUser?.role !== 'superadmin')}
                    onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                    className={`w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer shadow-inner font-medium ${currentUser?.sector && currentUser?.role !== 'superadmin' ? 'opacity-80 cursor-not-allowed bg-slate-900/90 text-indigo-300 font-bold' : ''
                      }`}
                  >
                    {availableSectors.map((sec) => (
                      <option key={sec._id || sec.code || sec.name} value={sec.name}>
                        {sec.name} {sec.code ? `(${sec.code})` : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Post Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer shadow-inner"
                >
                  <option value="announcement">Announcement</option>
                  <option value="infrastructure">Infrastructure</option>
                  <option value="bureau">Bureau Report</option>
                  <option value="community">Community</option>
                  <option value="technology">IT & Digital</option>
                </select>
              </div>
            </div>

            {/* Priority & Tags Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Priority Flag
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer shadow-inner"
                >
                  <option value="standard">Standard</option>
                  <option value="urgent">Breaking News</option>
                  <option value="featured">Mayor Spotlight</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Tags (Comma Separated)
                </label>
                <div className="relative">
                  <HiTag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type="text"
                    placeholder="Bati, Municipal, Public"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-inner"
                  />
                </div>
              </div>
            </div>

            {/* Multi-Photo & Studio Editor Section */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                    <HiPaintBrush className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <span>Pro Media Studio</span>
                      {mediaItems.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-600/25 border border-indigo-500/40 text-indigo-300 text-[10px] font-mono">
                          {mediaItems.length} {mediaItems.length === 1 ? 'File' : 'Files'} ({imageCount} {imageCount === 1 ? 'Photo' : 'Photos'})
                        </span>
                      )}
                    </h3>
                    <p className="text-[10px] text-slate-400">Select multiple photos at once or add more to attach to one post.</p>
                  </div>
                </div>

                {activeMedia && activeMedia.type === 'image' && (
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-lg self-start sm:self-auto">
                    {[
                      { label: '16:9', val: 'aspect-video' },
                      { label: '1:1', val: 'aspect-square' },
                      { label: '9:16', val: 'aspect-[9/16] max-h-[350px]' },
                    ].map((ratio) => (
                      <button
                        key={ratio.val}
                        type="button"
                        onClick={() => setAspectRatio(ratio.val)}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${aspectRatio === ratio.val ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                          }`}
                      >
                        {ratio.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {mediaItems.length > 0 && activeMedia ? (
                <div className="space-y-3">
                  {/* Active Media Stage */}
                  <div className={`relative w-full ${aspectRatio} rounded-xl overflow-hidden border border-slate-800 group shadow-xl bg-slate-950 flex items-center justify-center transition-all duration-300 mx-auto`}>
                    {activeMedia.type === 'video' ? (
                      <video
                        key={activeMedia.id}
                        src={activeMedia.preview}
                        controls
                        muted={isMuted}
                        loop={isLooping}
                        ref={(vid) => { if (vid) vid.playbackRate = videoPlaybackRate; }}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                        <img
                          src={activeMedia.preview}
                          alt={`Selected ${activeMediaIndex + 1}`}
                          style={getImageFilterStyle()}
                          className="w-full h-full object-cover transition-all duration-300"
                        />

                        {formData.enableWatermark && (
                          <div className="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-md border border-slate-700/80 px-2.5 py-1 rounded-lg text-[9px] font-extrabold text-indigo-300 tracking-widest uppercase shadow-xl pointer-events-none">
                            {formData.watermarkText}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Top Controls: Item Counter, Remove Current, Clear All */}
                    <div className="absolute top-3 inset-x-3 z-10 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-black/75 border border-white/20 text-[10px] font-mono font-bold text-white">
                        {activeMediaIndex + 1} / {mediaItems.length}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => removeMediaAt(activeMediaIndex)}
                          className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold shadow-md transition flex items-center gap-1 cursor-pointer"
                        >
                          <HiXMark className="w-3.5 h-3.5" /> Remove
                        </button>
                        {mediaItems.length > 1 && (
                          <button
                            type="button"
                            onClick={clearAllMedia}
                            className="px-2.5 py-1.5 bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-xs font-semibold transition cursor-pointer"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Multi-Photo Thumbnail Strip + Add More */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {mediaItems.map((item, idx) => {
                      const isSelected = idx === activeMediaIndex;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setActiveMediaIndex(idx)}
                          className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 cursor-pointer transition group/thumb ${
                            isSelected
                              ? 'border-indigo-500 ring-2 ring-indigo-500/30'
                              : 'border-slate-800 hover:border-slate-600 opacity-80 hover:opacity-100'
                          }`}
                        >
                          {item.type === 'video' ? (
                            <video
                              src={item.preview}
                              muted
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={item.preview}
                              alt={`Photo ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          )}

                          <span className="absolute bottom-1 left-1 px-1.5 py-0.2 rounded bg-black/75 text-[9px] font-mono font-bold text-white">
                            #{idx + 1}
                          </span>

                          <button
                            type="button"
                            title="Remove photo"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeMediaAt(idx);
                            }}
                            className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition cursor-pointer"
                          >
                            <HiXMark className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      );
                    })}

                    <label
                      title="Add more photos or videos"
                      className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-700 hover:border-indigo-500 bg-slate-950/70 hover:bg-indigo-500/10 flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-indigo-300 flex-shrink-0 cursor-pointer transition"
                    >
                      <HiPlus className="w-4 h-4" />
                      <span className="text-[9px] font-bold">Add</span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        onChange={handleMediaChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-950/60 hover:bg-slate-950 rounded-xl cursor-pointer transition-all group shadow-inner">
                  <div className="flex flex-col items-center justify-center pt-3 pb-4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg group-hover:scale-110 transition-transform">
                        <HiPhoto className="w-4 h-4" />
                      </span>
                      <span className="p-1.5 bg-violet-500/10 text-violet-400 rounded-lg group-hover:scale-110 transition-transform">
                        <HiVideoCamera className="w-4 h-4" />
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-300">Click to upload one or multiple photos/videos</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Select multiple PNG, JPG, MP4 or MOV files (Max. 50MB each)</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handleMediaChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Media Subtitle / Caption */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                Media Subtitle / Caption Summary
              </label>
              <input
                type="text"
                placeholder="Add a brief caption or summary for this media..."
                value={formData.caption}
                onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-inner"
              />
            </div>

            {/* Article Content Body */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                Article Body Content <span className="text-indigo-400">*</span>
              </label>
              <textarea
                rows="5"
                placeholder="Provide full official details regarding this municipal publication..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
                className="w-full bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-inner resize-y"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-indigo-600/20 transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 text-center cursor-pointer disabled:opacity-50 active:scale-[0.99]"
            >
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0"></span>
                  <span>Publishing Post ({mediaItems.length} {mediaItems.length === 1 ? 'file' : 'files'})...</span>
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center justify-center gap-2">
                    <HiGlobeAlt className="w-4 h-4 shrink-0" />
                    <span>Publish Official Post</span>
                  </span>
                  <span className="text-[10px] font-semibold bg-white/15 px-2.5 py-0.5 rounded-full max-w-full truncate">
                    {formData.sector}
                    {mediaItems.length > 0 ? ` • ${mediaItems.length} ${mediaItems.length === 1 ? 'Media' : 'Media Files'}` : ''}
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Citizen Live Preview Column */}
          {showLivePreview && (
            <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-xl backdrop-blur-md space-y-4 h-fit sticky top-24">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                    <HiEye className="w-4 h-4" />
                  </span>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Citizen Feed Live Preview</h3>
                </div>
                <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded text-[10px] font-bold uppercase">
                  {formData.priority}
                </span>
              </div>

              <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800/80 shadow-inner">

                {/* POSTER & SECTOR PREVIEW BANNER */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-900">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-xs">
                      {currentUser?.userName ? currentUser.userName.charAt(0).toUpperCase() : 'M'}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white leading-none">
                        {currentUser?.userName || currentUser?.name || 'Municipal Officer'}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {currentUser?.sector ? `${currentUser.sector} Admin` : (currentUser?.role || 'IT Admin')}
                      </p>
                    </div>
                  </div>

                  <span className="px-2 py-1 bg-indigo-950/80 border border-indigo-800/60 rounded-md text-[10px] font-bold text-indigo-300">
                    {formData.sector}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-indigo-400 uppercase tracking-wider">{formData.category}</span>
                  <span>Just now</span>
                </div>

                <h2 className="text-sm md:text-base font-bold text-white leading-snug">
                  {formData.title || 'Official Municipal Post Headline Preview...'}
                </h2>

                {/* Multi-Photo / Media Preview */}
                {mediaItems.length === 1 && (
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-slate-900 border border-slate-800">
                    {mediaItems[0].type === 'video' ? (
                      <video src={mediaItems[0].preview} className="w-full h-full object-cover" />
                    ) : (
                      <img src={mediaItems[0].preview} alt="Live Preview" style={getImageFilterStyle()} className="w-full h-full object-cover" />
                    )}
                    {formData.enableWatermark && (
                      <div className="absolute bottom-2 right-2 bg-slate-950/80 px-2 py-0.5 rounded text-[8px] font-bold text-indigo-300 uppercase tracking-widest">
                        {formData.watermarkText}
                      </div>
                    )}
                  </div>
                )}

                {mediaItems.length > 1 && (
                  <div className="grid grid-cols-2 gap-1.5 rounded-lg overflow-hidden bg-slate-900 border border-slate-800 p-1">
                    {mediaItems.slice(0, 4).map((item, idx) => {
                      const extraCount = mediaItems.length - 4;
                      const showExtraOverlay = idx === 3 && extraCount > 0;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setActiveMediaIndex(idx)}
                          className={`relative aspect-video rounded-md overflow-hidden bg-slate-950 cursor-pointer ${
                            mediaItems.length === 3 && idx === 0 ? 'col-span-2' : ''
                          }`}
                        >
                          {item.type === 'video' ? (
                            <video src={item.preview} muted className="w-full h-full object-cover" />
                          ) : (
                            <img
                              src={item.preview}
                              alt={`Preview ${idx + 1}`}
                              style={idx === activeMediaIndex ? getImageFilterStyle() : undefined}
                              className="w-full h-full object-cover"
                            />
                          )}
                          {showExtraOverlay && (
                            <div className="absolute inset-0 bg-black/75 flex items-center justify-center text-sm font-black text-white font-mono">
                              +{extraCount}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {formData.caption && (
                  <p className="text-xs text-slate-300 font-medium italic">
                    "{formData.caption}"
                  </p>
                )}

                <p className="text-xs text-slate-400 whitespace-pre-wrap leading-relaxed pt-1 border-t border-slate-900">
                  {formData.content || 'Full article description content will appear here once entered in the publishing studio form...'}
                </p>

                {formData.tags && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {formData.tags.split(',').map((tag, idx) => tag.trim() && (
                      <span key={idx} className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded-md border border-slate-800">
                        #{tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatPost;