import { useEffect, useState, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import { resolveMediaUrl } from '@/utils/media';
import PaginatedListContainer from './PaginatedListContainer';
import {
  HiFire,
  HiCalendar,
  HiXMark,
  HiTrash,
  HiEye,
  HiHeart,
  HiExclamationTriangle,
  HiMagnifyingGlass,
  HiArrowPath,
  HiPlayCircle,
  HiRectangleStack,
  HiChevronLeft,
  HiChevronRight,
  HiClock,
  HiBuildingOffice2
} from 'react-icons/hi2';

const TIME_FILTERS = [
  { id: '6h', label: 'Last 6h', hours: 6 },
  { id: '12h', label: 'Last 12h', hours: 12 },
  { id: '24h', label: 'Last 24h', hours: 24 },
  { id: 'all', label: 'All Active', hours: null }
];

const getLocalDateKey = (dateInput) => {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getTodayLocalKey = () => getLocalDateKey(new Date());

const getBadgeFontSize = (val) => {
  const len = String(val).length;
  if (len >= 6) return 'text-[9px]';
  if (len >= 5) return 'text-[10px]';
  if (len >= 4) return 'text-[11px]';
  return 'text-xs';
};

const Storys = () => {
  const { currentUser } = useSelector((state) => state.user || {});
  const currentUserId = currentUser?._id;
  const currentUserRole = currentUser?.role || 'user';
  const isSuperAdmin = currentUserRole === 'superadmin';
  const userSector = currentUser?.sector || 'Office of the Mayor (Kentiba Office)';

  const dateInputRef = useRef(null);

  const [storiesList, setStoriesList] = useState([]);
  const [statsSummary, setStatsSummary] = useState({
    totalActiveStories: 0,
    totalStoryViews: 0,
    totalStoryLikes: 0
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & Modal States
  const [storyTimeFilter, setStoryTimeFilter] = useState('24h');
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStory, setSelectedStory] = useState(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [storyToDelete, setStoryToDelete] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const openCalendarPicker = () => {
    const inputEl = dateInputRef.current;
    if (!inputEl) return;
    try {
      if (typeof inputEl.showPicker === 'function') {
        inputEl.showPicker();
      } else {
        inputEl.focus();
        inputEl.click();
      }
    } catch {
      inputEl.focus();
    }
  };

  const isVideoUrl = (url) => {
    if (!url) return false;
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
    return videoExtensions.some((ext) => url.toLowerCase().endsWith(ext)) || url.startsWith('data:video');
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'Just now';
    const past = new Date(dateString);
    if (Number.isNaN(past.getTime())) return 'Just now';
    const diffSec = Math.max(0, Math.floor((Date.now() - past.getTime()) / 1000));

    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay}d ago`;
  };

  const formatExactDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return 'N/A';
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStoryMediaList = (story) => {
    if (!story) return [];
    if (Array.isArray(story.mediaUrls) && story.mediaUrls.length > 0) return story.mediaUrls;
    if (story.mediaUrl) return [story.mediaUrl];
    return [];
  };

  const getStoryCounts = (story) => {
    const views = Array.isArray(story?.views)
      ? story.views.length
      : Number(story?.viewsCount ?? story?.views ?? 0);
    const likes = Array.isArray(story?.likes)
      ? story.likes.length
      : Number(story?.likesCount ?? 0);
    const likeRate = views > 0 ? Math.min(100, Math.round((likes / views) * 100)) : 0;
    return { views, likes, likeRate };
  };

  const openStoryModal = (story) => {
    setActiveSlideIdx(0);
    setSelectedStory(story);
  };

  const fetchStoriesStats = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await fetch('/baseApi/PostRouter/stories/stats', { credentials: 'include' });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        const fetchedStories = data.stories || [];
        setStoriesList(fetchedStories);
        setStatsSummary({
          totalActiveStories: data.totalActiveStories ?? fetchedStories.length,
          totalStoryViews: data.totalStoryViews ?? 0,
          totalStoryLikes: data.totalStoryLikes ?? 0
        });
        if (isManualRefresh) showToast('Flash stories synced.');
      }
    } catch (err) {
      console.error('Failed to fetch stories stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStoriesStats(false);
  }, []);

  const confirmDeleteStory = async () => {
    if (!storyToDelete) return;
    const deletedStory = storyToDelete;
    const previousStories = storiesList;
    const previousTotalActive = statsSummary.totalActiveStories;

    setStoriesList((prev) => prev.filter((s) => s._id !== deletedStory._id));
    setStatsSummary((prev) => ({
      ...prev,
      totalActiveStories: Math.max(0, prev.totalActiveStories - 1)
    }));
    if (selectedStory?._id === deletedStory._id) {
      setSelectedStory(null);
    }
    setStoryToDelete(null);

    try {
      const res = await fetch(`/baseApi/PostRouter/stories/delete/${deletedStory._id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (res.ok) {
        showToast('Flash story removed.');
      } else {
        setStoriesList(previousStories);
        setStatsSummary((prev) => ({
          ...prev,
          totalActiveStories: previousTotalActive
        }));
        showToast('Failed to delete story.');
      }
    } catch (err) {
      setStoriesList(previousStories);
      setStatsSummary((prev) => ({
        ...prev,
        totalActiveStories: previousTotalActive
      }));
      console.error('Delete story error:', err);
    }
  };

  const filteredStoriesList = useMemo(() => {
    const nowMs = Date.now();
    const activeTimeObj = TIME_FILTERS.find((t) => t.id === storyTimeFilter);

    return storiesList.filter((st) => {
      if (!isSuperAdmin && userSector && st.sector !== userSector) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = st.title?.toLowerCase().includes(q);
        const matchesSector = st.sector?.toLowerCase().includes(q);
        const matchesContent = st.content?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesSector && !matchesContent) return false;
      }

      if (activeTimeObj && activeTimeObj.hours !== null && st.createdAt) {
        const createdMs = new Date(st.createdAt).getTime();
        if (!Number.isNaN(createdMs)) {
          const elapsedHours = (nowMs - createdMs) / (1000 * 60 * 60);
          if (elapsedHours < 0 || elapsedHours > activeTimeObj.hours) {
            return false;
          }
        }
      }

      if (selectedDateFilter) {
        const storyLocalKey = getLocalDateKey(st.createdAt);
        if (storyLocalKey !== selectedDateFilter) {
          return false;
        }
      }

      return true;
    });
  }, [storiesList, storyTimeFilter, selectedDateFilter, searchQuery, isSuperAdmin, userSector]);

  const avgLikeRate = useMemo(() => {
    if (statsSummary.totalStoryViews <= 0) return 0;
    return Math.min(
      100,
      Math.round((statsSummary.totalStoryLikes / statsSummary.totalStoryViews) * 100)
    );
  }, [statsSummary]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedDateFilter || storyTimeFilter !== '24h'
  );

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDateFilter('');
    setStoryTimeFilter('all');
  };

  const todayKey = getTodayLocalKey();

  return (
    <div className="w-full bg-slate-950 p-4 text-slate-100 select-none pb-16">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 bg-slate-900 border border-indigo-500/40 text-slate-100 rounded-xl shadow-2xl text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Story Inspection & Carousel Modal */}
      {selectedStory && (() => {
        const mediaList = getStoryMediaList(selectedStory);
        const safeIdx = Math.min(activeSlideIdx, Math.max(0, mediaList.length - 1));
        const currentMedia = mediaList[safeIdx] || '';
        const isVid = isVideoUrl(currentMedia);
        const counts = getStoryCounts(selectedStory);
        const canDelete =
          isSuperAdmin || String(selectedStory.userId) === String(currentUserId);

        return (
          <div
            onClick={() => setSelectedStory(null)}
            className="fixed inset-0 z-50 bg-black/80 flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full overflow-y-auto max-h-[92dvh] my-auto shadow-2xl"
            >
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {currentMedia && !isVid ? (
                    <img
                      src={resolveMediaUrl(currentMedia)}
                      alt={selectedStory.sector || 'Sector'}
                      style={{ borderRadius: '50%' }}
                      className="w-9 h-9 aspect-square shrink-0 rounded-full object-cover border-2 border-amber-400/50"
                    />
                  ) : (
                    <div
                      style={{ borderRadius: '50%' }}
                      className="w-9 h-9 aspect-square shrink-0 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold text-xs flex items-center justify-center"
                    >
                      {(selectedStory.sector || 'BT').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase text-amber-400 font-bold block truncate">
                      {selectedStory.sector || 'Municipal Bureau'}
                    </span>
                    <h3 className="text-sm font-extrabold text-white truncate">
                      {selectedStory.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStory(null)}
                  className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer flex-shrink-0"
                >
                  <HiXMark className="w-4 h-4" />
                </button>
              </div>

              {currentMedia && (
                <div className="relative bg-black border-b border-slate-800 flex items-center justify-center h-64 overflow-hidden">
                  {isVid ? (
                    <video
                      key={currentMedia}
                      src={resolveMediaUrl(currentMedia)}
                      controls
                      autoPlay
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <img
                      src={resolveMediaUrl(currentMedia)}
                      alt={selectedStory.title}
                      className="w-full h-full object-contain"
                    />
                  )}

                  {mediaList.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIdx((prev) =>
                            prev === 0 ? mediaList.length - 1 : prev - 1
                          )
                        }
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/75 hover:bg-indigo-600 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                      >
                        <HiChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIdx((prev) =>
                            prev === mediaList.length - 1 ? 0 : prev + 1
                          )
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/75 hover:bg-indigo-600 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                      >
                        <HiChevronRight className="w-4 h-4" />
                      </button>
                      <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-black/75 border border-white/20 text-[10px] font-mono text-white">
                        {safeIdx + 1} / {mediaList.length}
                      </span>
                    </>
                  )}
                </div>
              )}

              <div className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                  <span>
                    {formatTimeAgo(selectedStory.createdAt)} •{' '}
                    {formatExactDateTime(selectedStory.createdAt)}
                  </span>
                  <span className="text-emerald-400 font-bold">{counts.likeRate}% like rate</span>
                </div>

                {selectedStory.content && (
                  <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                    {selectedStory.content}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-xs">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-2">
                    <span className="text-[10px] text-slate-400 block">Views</span>
                    <span className="font-bold text-indigo-400">{counts.views}</span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-2">
                    <span className="text-[10px] text-slate-400 block">Likes</span>
                    <span className="font-bold text-rose-400">{counts.likes}</span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-2">
                    <span className="text-[10px] text-slate-400 block">Slides</span>
                    <span className="font-bold text-slate-200">{mediaList.length || 1}</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setStoryToDelete(selectedStory)}
                      className="px-3 py-1.5 rounded-xl bg-rose-600/15 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/30 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                    >
                      <HiTrash className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedStory(null)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Delete Confirmation Modal */}
      {storyToDelete && (
        <div
          onClick={() => setStoryToDelete(null)}
          className="fixed inset-0 z-[60] bg-black/80 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-rose-500/30 rounded-2xl max-w-xs w-full p-5 space-y-3.5 shadow-2xl text-center my-auto max-h-[92dvh] overflow-y-auto"
          >
            <div className="w-10 h-10 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-400 flex items-center justify-center mx-auto">
              <HiExclamationTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-extrabold text-white">Delete Flash Story?</h3>
              <p className="text-[11px] text-slate-400">
                Remove <span className="text-white font-semibold">“{storyToDelete.title}”</span>?
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStoryToDelete(null)}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteStory}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Single Unified Flash Stories Interface with Dot Pattern */}
      <div
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px)',
          backgroundSize: '18px 18px'
        }}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4"
      >
        {/* Top Header + Sized Circular Number Badges */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-800/90 pb-4 bg-slate-900 rounded-xl p-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-400 flex-shrink-0">
              <HiFire className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black text-white">
                Flash Stories Hub
              </h1>
              <p className="text-[11px] text-slate-400 font-mono">
                {isSuperAdmin ? 'All Bureaus' : userSector} • {filteredStoriesList.length} shown
              </p>
            </div>
          </div>

          {/* Sized Circular Number Badges */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-full pl-3 pr-1 py-1">
              <span className="text-[10px] font-semibold text-slate-400">Stories</span>
              <span
                className={`w-9 h-9 rounded-full bg-amber-500/15 border border-amber-400/50 text-amber-300 font-mono font-black flex items-center justify-center ${getBadgeFontSize(statsSummary.totalActiveStories)}`}
              >
                {loading ? '—' : statsSummary.totalActiveStories}
              </span>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-full pl-3 pr-1 py-1">
              <span className="text-[10px] font-semibold text-slate-400">Views</span>
              <span
                className={`w-9 h-9 rounded-full bg-indigo-500/15 border border-indigo-400/50 text-indigo-300 font-mono font-black flex items-center justify-center ${getBadgeFontSize(statsSummary.totalStoryViews)}`}
              >
                {loading ? '—' : statsSummary.totalStoryViews}
              </span>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-full pl-3 pr-1 py-1">
              <span className="text-[10px] font-semibold text-slate-400">Likes</span>
              <span
                className={`w-9 h-9 rounded-full bg-rose-500/15 border border-rose-400/50 text-rose-300 font-mono font-black flex items-center justify-center ${getBadgeFontSize(statsSummary.totalStoryLikes)}`}
              >
                {loading ? '—' : statsSummary.totalStoryLikes}
              </span>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-full pl-3 pr-1 py-1">
              <span className="text-[10px] font-semibold text-slate-400">Rate</span>
              <span
                className={`w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 font-mono font-black flex items-center justify-center ${getBadgeFontSize(`${avgLikeRate}%`)}`}
              >
                {loading ? '—' : `${avgLikeRate}%`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => fetchStoriesStats(true)}
              disabled={refreshing}
              title="Sync stories"
              className="w-9 h-9 rounded-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer disabled:opacity-50"
            >
              <HiArrowPath className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Time & Clickable Calendar Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-slate-900 border border-slate-800/80 rounded-xl p-2.5">
          <div className="relative w-full lg:w-60">
            <HiMagnifyingGlass className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, bureau, content..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Time Window Buttons */}
            <div className="inline-flex items-center gap-0.5 bg-slate-950 border border-slate-800 rounded-lg p-0.5">
              <HiClock className="w-3.5 h-3.5 text-indigo-400 ml-2 mr-1" />
              {TIME_FILTERS.map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setStoryTimeFilter(tf.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold transition cursor-pointer ${
                    storyTimeFilter === tf.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>

            {/* Clickable Calendar Trigger + Date Input */}
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 hover:border-emerald-500/40 rounded-lg px-2.5 py-1 transition">
              <button
                type="button"
                onClick={openCalendarPicker}
                title="Open calendar"
                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 cursor-pointer flex-shrink-0"
              >
                <HiCalendar className="w-4 h-4" />
              </button>
              <input
                ref={dateInputRef}
                type="date"
                value={selectedDateFilter}
                onChange={(e) => setSelectedDateFilter(e.target.value)}
                onClick={openCalendarPicker}
                className="bg-transparent text-slate-200 text-[11px] font-mono focus:outline-none cursor-pointer"
              />
              {selectedDateFilter !== todayKey && (
                <button
                  type="button"
                  onClick={() => setSelectedDateFilter(todayKey)}
                  className="text-[10px] font-mono font-bold text-emerald-400 hover:text-emerald-300 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 cursor-pointer"
                >
                  Today
                </button>
              )}
              {selectedDateFilter && (
                <button
                  type="button"
                  onClick={() => setSelectedDateFilter('')}
                  title="Clear calendar date"
                  className="text-slate-500 hover:text-white cursor-pointer"
                >
                  <HiXMark className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Paginated Flash Story Cards Grid */}
        <PaginatedListContainer
          items={filteredStoriesList}
          pageSize={8}
          filterKey={`${storyTimeFilter}|${selectedDateFilter}|${searchQuery}`}
          loading={loading}
          loadingContent={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="bg-slate-950 border border-slate-800 rounded-2xl h-64 animate-pulse"
                />
              ))}
            </div>
          }
          emptyContent={
            <div className="py-10 px-4 text-center space-y-2">
              <p className="text-xs font-bold text-white">No flash stories match these filters.</p>
              <p className="text-[11px] text-slate-400">
                {selectedDateFilter
                  ? `Selected date: ${selectedDateFilter}`
                  : `Time window: ${TIME_FILTERS.find((t) => t.id === storyTimeFilter)?.label || 'All'}`}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          }
          containerClassName="bg-slate-950/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
          renderBody={(pageStories, { startIndex }) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
              {pageStories.map((st, idx) => {
                const isOwner = String(st.userId) === String(currentUserId);
                const canDelete = isSuperAdmin || isOwner;
                const mediaList = getStoryMediaList(st);
                const thumbUrl = mediaList[0] || '';
                const isVid = isVideoUrl(thumbUrl);
                const { views, likes, likeRate } = getStoryCounts(st);

                return (
                  <article
                    key={st._id}
                    onClick={() => openStoryModal(st)}
                    className="bg-slate-950 border border-slate-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer group"
                  >
                    <div>
                      <div className="h-32 w-full bg-slate-900 border-b border-slate-800 relative overflow-hidden flex items-center justify-center">
                        {thumbUrl ? (
                          isVid ? (
                            <video
                              src={resolveMediaUrl(thumbUrl)}
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                              muted
                            />
                          ) : (
                            <img
                              src={resolveMediaUrl(thumbUrl)}
                              alt={st.title}
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          )
                        ) : (
                          <div
                            style={{
                              backgroundImage:
                                'radial-gradient(rgba(251, 191, 36, 0.16) 1px, transparent 1px)',
                              backgroundSize: '12px 12px',
                            }}
                            className="w-full h-full bg-slate-900 flex flex-col items-center justify-center gap-1.5 text-amber-400"
                          >
                            <HiFire className="w-6 h-6" />
                            <span className="text-[10px] font-mono uppercase text-slate-400">
                              Text Briefing
                            </span>
                          </div>
                        )}

                        <div className="absolute inset-x-0 top-0 p-2 bg-black/75 flex items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-white bg-black/60 border border-white/20 px-2 py-0.5 rounded-full truncate">
                            <HiBuildingOffice2 className="w-3 h-3 text-amber-400 flex-shrink-0" />
                            <span className="truncate">{st.sector || 'Bureau'}</span>
                          </span>

                          {canDelete && (
                            <button
                              type="button"
                              title="Delete Story"
                              onClick={(e) => {
                                e.stopPropagation();
                                setStoryToDelete(st);
                              }}
                              className="w-6 h-6 rounded-full bg-black/75 hover:bg-rose-600 text-white border border-white/20 flex items-center justify-center transition cursor-pointer flex-shrink-0"
                            >
                              <HiTrash className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-1.5">
                          <span className="text-[10px] font-mono bg-black/75 text-white border border-white/20 px-2 py-0.5 rounded-full">
                            {formatExactDateTime(st.createdAt)}
                          </span>

                          <div className="flex items-center gap-1">
                            {isVid && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold bg-black/75 text-sky-300 border border-sky-400/40 px-1.5 py-0.5 rounded-full">
                                <HiPlayCircle className="w-2.5 h-2.5" /> Vid
                              </span>
                            )}
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold bg-black/75 text-amber-300 border border-amber-400/40 px-1.5 py-0.5 rounded-full">
                              <HiRectangleStack className="w-2.5 h-2.5" /> {mediaList.length || 1}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                          <span className="text-indigo-300 font-semibold">
                            {formatTimeAgo(st.createdAt)}
                          </span>
                          <span className="text-emerald-400 font-bold">{likeRate}% like rate</span>
                        </div>

                        <h3 className="text-xs sm:text-sm font-extrabold text-white group-hover:text-indigo-300 transition line-clamp-1">
                          {st.title}
                        </h3>

                        {st.content ? (
                          <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                            {st.content}
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-500 italic">
                            Visual / quick flash update
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="bg-slate-900 border-t border-slate-800">
                      <div className="px-3.5 py-2 flex items-center justify-between text-[11px] font-mono">
                        <span className="inline-flex items-center gap-1 text-indigo-300 font-semibold">
                          <HiEye className="w-3.5 h-3.5 text-indigo-400" />
                          {views}
                        </span>
                        <span className="inline-flex items-center gap-1 text-rose-300 font-semibold">
                          <HiHeart className="w-3.5 h-3.5 text-rose-400" />
                          {likes}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          #{startIndex + idx + 1} &bull; {mediaList.length || 1}{' '}
                          {mediaList.length === 1 ? 'slide' : 'slides'}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-slate-950">
                        <div
                          className="h-full bg-indigo-500 transition-all duration-300"
                          style={{ width: `${likeRate}%` }}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default Storys;