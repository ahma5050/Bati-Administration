// import { useEffect, useState, useMemo, useRef } from 'react';
// import { useSelector } from 'react-redux';
// import { resolveMediaUrl } from '@/utils/media';
// import PaginatedListContainer from './PaginatedListContainer';
// import {
//   HiFire,
//   HiCalendarDays,
//   HiXMark,
//   HiTrash,
//   HiEye,
//   HiHeart,
//   HiExclamationTriangle,
//   HiMagnifyingGlass,
//   HiArrowPath,
//   HiVideoCamera,
//   HiSquare2Stack,
//   HiChevronLeft,
//   HiChevronRight,
//   HiClock,
//   HiBuildingOffice2
// } from 'react-icons/hi2';

// const TIME_FILTERS = [
//   { id: '6h', label: 'Last 6h', hours: 6 },
//   { id: '12h', label: 'Last 12h', hours: 12 },
//   { id: '24h', label: 'Last 24h', hours: 24 },
//   { id: 'all', label: 'All Active', hours: null }
// ];

// const getLocalDateKey = (dateInput) => {
//   if (!dateInput) return '';
//   const d = new Date(dateInput);
//   if (Number.isNaN(d.getTime())) return '';
//   const year = d.getFullYear();
//   const month = String(d.getMonth() + 1).padStart(2, '0');
//   const day = String(d.getDate()).padStart(2, '0');
//   return `${year}-${month}-${day}`;
// };

// const getTodayLocalKey = () => getLocalDateKey(new Date());

// const getBadgeFontSize = (val) => {
//   const len = String(val).length;
//   if (len >= 6) return 'text-[9px]';
//   if (len >= 5) return 'text-[10px]';
//   if (len >= 4) return 'text-[11px]';
//   return 'text-xs';
// };

// const Storys = () => {
//   const { currentUser } = useSelector((state) => state.user || {});
//   const currentUserId = currentUser?._id;
//   const currentUserRole = currentUser?.role || 'user';
//   const isSuperAdmin = currentUserRole === 'superadmin';
//   const userSector = currentUser?.sector || 'Office of the Mayor (Kentiba Office)';

//   const dateInputRef = useRef(null);

//   const [storiesList, setStoriesList] = useState([]);
//   const [statsSummary, setStatsSummary] = useState({
//     totalActiveStories: 0,
//     totalStoryViews: 0,
//     totalStoryLikes: 0
//   });
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // Filters & Modal States
//   const [storyTimeFilter, setStoryTimeFilter] = useState('24h');
//   const [selectedDateFilter, setSelectedDateFilter] = useState('');
//   const [searchQuery, setSearchQuery] = useState('');
//   const [selectedStory, setSelectedStory] = useState(null);
//   const [activeSlideIdx, setActiveSlideIdx] = useState(0);
//   const [storyToDelete, setStoryToDelete] = useState(null);
//   const [toastMessage, setToastMessage] = useState(null);

//   const showToast = (msg) => {
//     setToastMessage(msg);
//     setTimeout(() => setToastMessage(null), 3000);
//   };

//   const openCalendarPicker = () => {
//     const inputEl = dateInputRef.current;
//     if (!inputEl) return;
//     try {
//       if (typeof inputEl.showPicker === 'function') {
//         inputEl.showPicker();
//       } else {
//         inputEl.focus();
//         inputEl.click();
//       }
//     } catch {
//       inputEl.focus();
//     }
//   };

//   const isVideoUrl = (url) => {
//     if (!url) return false;
//     const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
//     return videoExtensions.some((ext) => url.toLowerCase().endsWith(ext)) || url.startsWith('data:video');
//   };

//   const formatTimeAgo = (dateString) => {
//     if (!dateString) return 'Just now';
//     const past = new Date(dateString);
//     if (Number.isNaN(past.getTime())) return 'Just now';
//     const diffSec = Math.max(0, Math.floor((Date.now() - past.getTime()) / 1000));

//     if (diffSec < 60) return 'Just now';
//     const diffMin = Math.floor(diffSec / 60);
//     if (diffMin < 60) return `${diffMin}m ago`;
//     const diffHr = Math.floor(diffMin / 60);
//     if (diffHr < 24) return `${diffHr}h ago`;
//     const diffDay = Math.floor(diffHr / 24);
//     return `${diffDay}d ago`;
//   };

//   const formatExactDateTime = (dateString) => {
//     if (!dateString) return 'N/A';
//     const d = new Date(dateString);
//     if (Number.isNaN(d.getTime())) return 'N/A';
//     return d.toLocaleString(undefined, {
//       month: 'short',
//       day: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit'
//     });
//   };

//   const getStoryMediaList = (story) => {
//     if (!story) return [];
//     if (Array.isArray(story.mediaUrls) && story.mediaUrls.length > 0) return story.mediaUrls;
//     if (story.mediaUrl) return [story.mediaUrl];
//     return [];
//   };

//   const getStoryCounts = (story) => {
//     const views = Array.isArray(story?.views)
//       ? story.views.length
//       : Number(story?.viewsCount ?? story?.views ?? 0);
//     const likes = Array.isArray(story?.likes)
//       ? story.likes.length
//       : Number(story?.likesCount ?? 0);
//     const likeRate = views > 0 ? Math.min(100, Math.round((likes / views) * 100)) : 0;
//     return { views, likes, likeRate };
//   };

//   const openStoryModal = (story) => {
//     setActiveSlideIdx(0);
//     setSelectedStory(story);
//   };

//   const fetchStoriesStats = async (isManualRefresh = false) => {
//     try {
//       if (isManualRefresh) setRefreshing(true);
//       else setLoading(true);

//       const res = await fetch('/baseApi/PostRouter/stories/stats', { credentials: 'include' });
//       const data = await res.json().catch(() => ({}));

//       if (res.ok) {
//         const fetchedStories = data.stories || [];
//         setStoriesList(fetchedStories);
//         setStatsSummary({
//           totalActiveStories: data.totalActiveStories ?? fetchedStories.length,
//           totalStoryViews: data.totalStoryViews ?? 0,
//           totalStoryLikes: data.totalStoryLikes ?? 0
//         });
//         if (isManualRefresh) showToast('Flash stories synced.');
//       }
//     } catch (err) {
//       console.error('Failed to fetch stories stats:', err);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   useEffect(() => {
//     fetchStoriesStats(false);
//   }, []);

//   const confirmDeleteStory = async () => {
//     if (!storyToDelete) return;
//     const deletedStory = storyToDelete;
//     const previousStories = storiesList;
//     const previousTotalActive = statsSummary.totalActiveStories;

//     setStoriesList((prev) => prev.filter((s) => s._id !== deletedStory._id));
//     setStatsSummary((prev) => ({
//       ...prev,
//       totalActiveStories: Math.max(0, prev.totalActiveStories - 1)
//     }));
//     if (selectedStory?._id === deletedStory._id) {
//       setSelectedStory(null);
//     }
//     setStoryToDelete(null);

//     try {
//       const res = await fetch(`/baseApi/PostRouter/stories/delete/${deletedStory._id}`, {
//         method: 'DELETE',
//         credentials: 'include'
//       });

//       if (res.ok) {
//         showToast('Flash story removed.');
//       } else {
//         setStoriesList(previousStories);
//         setStatsSummary((prev) => ({
//           ...prev,
//           totalActiveStories: previousTotalActive
//         }));
//         showToast('Failed to delete story.');
//       }
//     } catch (err) {
//       setStoriesList(previousStories);
//       setStatsSummary((prev) => ({
//         ...prev,
//         totalActiveStories: previousTotalActive
//       }));
//       console.error('Delete story error:', err);
//     }
//   };

//   const filteredStoriesList = useMemo(() => {
//     const nowMs = Date.now();
//     const activeTimeObj = TIME_FILTERS.find((t) => t.id === storyTimeFilter);

//     return storiesList.filter((st) => {
//       if (!isSuperAdmin && userSector && st.sector !== userSector) {
//         return false;
//       }

//       if (searchQuery.trim()) {
//         const q = searchQuery.toLowerCase();
//         const matchesTitle = st.title?.toLowerCase().includes(q);
//         const matchesSector = st.sector?.toLowerCase().includes(q);
//         const matchesContent = st.content?.toLowerCase().includes(q);
//         if (!matchesTitle && !matchesSector && !matchesContent) return false;
//       }

//       if (activeTimeObj && activeTimeObj.hours !== null && st.createdAt) {
//         const createdMs = new Date(st.createdAt).getTime();
//         if (!Number.isNaN(createdMs)) {
//           const elapsedHours = (nowMs - createdMs) / (1000 * 60 * 60);
//           if (elapsedHours < 0 || elapsedHours > activeTimeObj.hours) {
//             return false;
//           }
//         }
//       }

//       if (selectedDateFilter) {
//         const storyLocalKey = getLocalDateKey(st.createdAt);
//         if (storyLocalKey !== selectedDateFilter) {
//           return false;
//         }
//       }

//       return true;
//     });
//   }, [storiesList, storyTimeFilter, selectedDateFilter, searchQuery, isSuperAdmin, userSector]);

//   const avgLikeRate = useMemo(() => {
//     if (statsSummary.totalStoryViews <= 0) return 0;
//     return Math.min(
//       100,
//       Math.round((statsSummary.totalStoryLikes / statsSummary.totalStoryViews) * 100)
//     );
//   }, [statsSummary]);

//   const hasActiveFilters = Boolean(
//     searchQuery.trim() || selectedDateFilter || storyTimeFilter !== '24h'
//   );

//   const resetFilters = () => {
//     setSearchQuery('');
//     setSelectedDateFilter('');
//     setStoryTimeFilter('all');
//   };

//   const todayKey = getTodayLocalKey();

//   return (
//     <div className="w-full bg-slate-50 dark:bg-slate-950 px-0 py-0 sm:p-4 text-slate-900 dark:text-slate-100 select-none pb-16">
//       {/* Toast */}
//       {toastMessage && (
//         <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-indigo-200 dark:border-indigo-500/40 text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl text-xs font-semibold">
//           <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400" />
//           <span>{toastMessage}</span>
//         </div>
//       )}

//       {/* Story Inspection & Carousel Modal */}
//       {selectedStory && (() => {
//         const mediaList = getStoryMediaList(selectedStory);
//         const safeIdx = Math.min(activeSlideIdx, Math.max(0, mediaList.length - 1));
//         const currentMedia = mediaList[safeIdx] || '';
//         const isVid = isVideoUrl(currentMedia);
//         const counts = getStoryCounts(selectedStory);
//         const canDelete =
//           isSuperAdmin || String(selectedStory.userId) === String(currentUserId);

//         return (
//           <div
//             onClick={() => setSelectedStory(null)}
//             className="fixed inset-0 z-50 bg-black/80 flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto overscroll-contain"
//           >
//             <div
//               onClick={(e) => e.stopPropagation()}
//               className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full overflow-x-hidden overflow-y-auto max-h-[92dvh] my-auto shadow-2xl"
//             >
//               <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2.5">
//                 <div className="flex items-center gap-2.5 min-w-0 flex-1">
//                   {currentMedia && !isVid ? (
//                     <img
//                       src={resolveMediaUrl(currentMedia)}
//                       alt={selectedStory.sector || 'Sector'}
//                       style={{ borderRadius: '50%' }}
//                       className="w-9 h-9 sm:w-8 sm:h-8 aspect-square shrink-0 rounded-full object-cover border-2 border-amber-400/50"
//                     />
//                   ) : (
//                     <div
//                       style={{ borderRadius: '50%' }}
//                       className="w-9 h-9 sm:w-8 sm:h-8 aspect-square shrink-0 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold text-xs flex items-center justify-center"
//                     >
//                       {(selectedStory.sector || 'BT').slice(0, 2).toUpperCase()}
//                     </div>
//                   )}
//                   <div className="min-w-0">
//                     <span className="text-[10px] font-mono uppercase text-amber-400 font-bold block truncate">
//                       {selectedStory.sector || 'Municipal Bureau'}
//                     </span>
//                     <h3 className="text-sm font-extrabold text-white truncate">
//                       {selectedStory.title}
//                     </h3>
//                   </div>
//                 </div>
//                 <button
//                   type="button"
//                   aria-label="Close modal"
//                   onClick={() => setSelectedStory(null)}
//                   className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition cursor-pointer flex-shrink-0"
//                 >
//                   <HiXMark className="w-4 h-4 shrink-0" />
//                 </button>
//               </div>

//               {currentMedia && (
//                 <div
//                   style={{ backgroundColor: '#020617' }}
//                   className="relative w-full max-w-full bg-black border-b border-slate-200 dark:border-slate-800 flex items-center justify-center h-64 overflow-hidden"
//                 >
//                   {isVid ? (
//                     <video
//                       key={currentMedia}
//                       src={resolveMediaUrl(currentMedia)}
//                       controls
//                       autoPlay
//                       playsInline
//                       className="w-full max-w-full h-full object-contain"
//                     />
//                   ) : (
//                     <img
//                       src={resolveMediaUrl(currentMedia)}
//                       alt={selectedStory.title}
//                       className="w-full max-w-full h-full object-contain"
//                     />
//                   )}

//                   {mediaList.length > 1 && (
//                     <>
//                       <button
//                         type="button"
//                         onClick={() =>
//                           setActiveSlideIdx((prev) =>
//                             prev === 0 ? mediaList.length - 1 : prev - 1
//                           )
//                         }
//                         className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/75 hover:bg-indigo-600 border border-white/20 text-white flex items-center justify-center cursor-pointer"
//                       >
//                         <HiChevronLeft className="w-4 h-4" />
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() =>
//                           setActiveSlideIdx((prev) =>
//                             prev === mediaList.length - 1 ? 0 : prev + 1
//                           )
//                         }
//                         className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/75 hover:bg-indigo-600 border border-white/20 text-white flex items-center justify-center cursor-pointer"
//                       >
//                         <HiChevronRight className="w-4 h-4" />
//                       </button>
//                       <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-black/75 border border-white/20 text-[10px] font-mono text-white">
//                         {safeIdx + 1} / {mediaList.length}
//                       </span>
//                     </>
//                   )}
//                 </div>
//               )}

//               <div className="p-4 space-y-3">
//                 <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
//                   <span>
//                     {formatTimeAgo(selectedStory.createdAt)} •{' '}
//                     {formatExactDateTime(selectedStory.createdAt)}
//                   </span>
//                   <span className="text-emerald-400 font-bold">{counts.likeRate}% like rate</span>
//                 </div>

//                 {selectedStory.content && (
//                   <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
//                     {selectedStory.content}
//                   </p>
//                 )}

//                 <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-xs">
//                   <div className="min-w-0 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2">
//                     <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Views</span>
//                     <span className="font-bold text-indigo-600 dark:text-indigo-400">{counts.views}</span>
//                   </div>
//                   <div className="min-w-0 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2">
//                     <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Likes</span>
//                     <span className="font-bold text-rose-600 dark:text-rose-400">{counts.likes}</span>
//                   </div>
//                   <div className="min-w-0 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2">
//                     <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Slides</span>
//                     <span className="font-bold text-slate-800 dark:text-slate-200">{mediaList.length || 1}</span>
//                   </div>
//                 </div>

//                 <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
//                   {canDelete && (
//                     <button
//                       type="button"
//                       onClick={() => setStoryToDelete(selectedStory)}
//                       className="h-9 px-3.5 rounded-xl bg-rose-500/10 dark:bg-rose-600/15 hover:bg-rose-600 text-rose-600 dark:text-rose-400 hover:text-white border border-rose-500/30 text-xs font-bold inline-flex items-center justify-center gap-1.5 leading-none transition cursor-pointer shrink-0 itmes-center"
//                     >
//                       <HiTrash className="w-4 h-4 shrink-0" />
//                       <span>Delete</span>
//                     </button>
//                   )}
//                   <button
//                     type="button"
//                     onClick={() => setSelectedStory(null)}
//                     className="h-9 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white text-xs font-bold inline-flex items-center justify-center leading-none transition cursor-pointer shrink-0"
//                   >
//                     Close
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         );
//       })()}

//       {/* Delete Confirmation Modal */}
//       {storyToDelete && (
//         <div
//           onClick={() => setStoryToDelete(null)}
//           className="fixed inset-0 z-[60] bg-black/80 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="bg-slate-900 border border-rose-500/30 rounded-2xl max-w-xs w-full p-5 space-y-3.5 shadow-2xl text-center my-auto max-h-[92dvh] overflow-y-auto"
//           >
//             <div className="w-10 h-10 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-400 flex items-center justify-center mx-auto">
//               <HiExclamationTriangle className="w-5 h-5" />
//             </div>
//             <div className="space-y-1">
//               <h3 className="text-xs font-extrabold text-white">Delete Flash Story?</h3>
//               <p className="text-[11px] text-slate-400">
//                 Remove <span className="text-white font-semibold">“{storyToDelete.title}”</span>?
//               </p>
//             </div>
//             <div className="flex items-center gap-2 pt-1">
//               <button
//                 type="button"
//                 onClick={() => setStoryToDelete(null)}
//                 className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition cursor-pointer"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 onClick={confirmDeleteStory}
//                 className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
//               >
//                 Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Single Unified Flash Stories Interface with Dot Pattern */}
//       <div
//         style={{
//           backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px)',
//           backgroundSize: '18px 18px'
//         }}
//         className="bg-transparent sm:bg-white dark:sm:bg-slate-900 border-0 sm:border sm:border-slate-200 dark:sm:border-slate-800 rounded-none sm:rounded-2xl p-0 sm:p-5 shadow-none sm:shadow-xl space-y-3 sm:space-y-4"
//       >
//         {/* Top Header + Sized Circular Number Badges */}
//         <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-800/90 pb-4 bg-slate-900 rounded-xl p-3">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-400 flex-shrink-0">
//               <HiFire className="w-5 h-5" />
//             </div>
//             <div>
//               <h1 className="text-sm sm:text-base font-black text-white">
//                 Flash Stories Hub
//               </h1>
//               <p className="text-[11px] text-slate-400 font-mono">
//                 {isSuperAdmin ? 'All Bureaus' : userSector} • {filteredStoriesList.length} shown
//               </p>
//             </div>
//           </div>

//           {/* Sized Circular Number Badges */}
//           <div className="flex flex-wrap items-center gap-2.5">
//             <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-full pl-3 pr-1 py-1">
//               <span className="text-[10px] font-semibold text-slate-400">Stories</span>
//               <span
//                 className={`w-9 h-9 rounded-full bg-amber-500/15 border border-amber-400/50 text-amber-300 font-mono font-black flex items-center justify-center ${getBadgeFontSize(statsSummary.totalActiveStories)}`}
//               >
//                 {loading ? '—' : statsSummary.totalActiveStories}
//               </span>
//             </div>

//             <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-full pl-3 pr-1 py-1">
//               <span className="text-[10px] font-semibold text-slate-400">Views</span>
//               <span
//                 className={`w-9 h-9 rounded-full bg-indigo-500/15 border border-indigo-400/50 text-indigo-300 font-mono font-black flex items-center justify-center ${getBadgeFontSize(statsSummary.totalStoryViews)}`}
//               >
//                 {loading ? '—' : statsSummary.totalStoryViews}
//               </span>
//             </div>

//             <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-full pl-3 pr-1 py-1">
//               <span className="text-[10px] font-semibold text-slate-400">Likes</span>
//               <span
//                 className={`w-9 h-9 rounded-full bg-rose-500/15 border border-rose-400/50 text-rose-300 font-mono font-black flex items-center justify-center ${getBadgeFontSize(statsSummary.totalStoryLikes)}`}
//               >
//                 {loading ? '—' : statsSummary.totalStoryLikes}
//               </span>
//             </div>

//             <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-full pl-3 pr-1 py-1">
//               <span className="text-[10px] font-semibold text-slate-400">Rate</span>
//               <span
//                 className={`w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 font-mono font-black flex items-center justify-center ${getBadgeFontSize(`${avgLikeRate}%`)}`}
//               >
//                 {loading ? '—' : `${avgLikeRate}%`}
//               </span>
//             </div>

//             <button
//               type="button"
//               onClick={() => fetchStoriesStats(true)}
//               disabled={refreshing}
//               title="Sync stories"
//               className="w-9 h-9 rounded-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer disabled:opacity-50"
//             >
//               <HiArrowPath className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
//             </button>
//           </div>
//         </div>

//         {/* Time & Clickable Calendar Filter Bar */}
//         <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-slate-900 border border-slate-800/80 rounded-xl p-2.5">
//           <div className="relative w-full lg:w-60">
//             <HiMagnifyingGlass className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
//             <input
//               type="text"
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               placeholder="Search title, bureau, content..."
//               className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none transition"
//             />
//             {searchQuery && (
//               <button
//                 type="button"
//                 onClick={() => setSearchQuery('')}
//                 className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
//               >
//                 <HiXMark className="w-3.5 h-3.5" />
//               </button>
//             )}
//           </div>

//           <div className="flex flex-wrap items-center gap-2">
//             {/* Time Window Buttons */}
//             <div className="inline-flex items-center gap-0.5 bg-slate-950 border border-slate-800 rounded-lg p-0.5">
//               <HiClock className="w-3.5 h-3.5 text-indigo-400 ml-2 mr-1" />
//               {TIME_FILTERS.map((tf) => (
//                 <button
//                   key={tf.id}
//                   type="button"
//                   onClick={() => setStoryTimeFilter(tf.id)}
//                   className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold transition cursor-pointer ${
//                     storyTimeFilter === tf.id
//                       ? 'bg-indigo-600 text-white'
//                       : 'text-slate-400 hover:text-white'
//                   }`}
//                 >
//                   {tf.label}
//                 </button>
//               ))}
//             </div>

//             {/* Clickable Calendar Trigger + Date Input */}
//             <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 hover:border-emerald-500/40 rounded-lg px-2.5 py-1 transition">
//               <button
//                 type="button"
//                 onClick={openCalendarPicker}
//                 title="Open calendar"
//                 className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 cursor-pointer flex-shrink-0"
//               >
//                 <HiCalendarDays className="w-4 h-4" />
//               </button>
//               <input
//                 ref={dateInputRef}
//                 type="date"
//                 value={selectedDateFilter}
//                 onChange={(e) => setSelectedDateFilter(e.target.value)}
//                 onClick={openCalendarPicker}
//                 className="bg-transparent text-slate-200 text-[11px] font-mono focus:outline-none cursor-pointer"
//               />
//               {selectedDateFilter !== todayKey && (
//                 <button
//                   type="button"
//                   onClick={() => setSelectedDateFilter(todayKey)}
//                   className="text-[10px] font-mono font-bold text-emerald-400 hover:text-emerald-300 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 cursor-pointer"
//                 >
//                   Today
//                 </button>
//               )}
//               {selectedDateFilter && (
//                 <button
//                   type="button"
//                   onClick={() => setSelectedDateFilter('')}
//                   title="Clear calendar date"
//                   className="text-slate-500 hover:text-white cursor-pointer"
//                 >
//                   <HiXMark className="w-3.5 h-3.5" />
//                 </button>
//               )}
//             </div>

//             {hasActiveFilters && (
//               <button
//                 type="button"
//                 onClick={resetFilters}
//                 className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 transition cursor-pointer"
//               >
//                 Reset
//               </button>
//             )}
//           </div>
//         </div>

//         {/* Paginated Flash Story Cards Grid */}
//         <PaginatedListContainer
//           items={filteredStoriesList}
//           pageSize={8}
//           filterKey={`${storyTimeFilter}|${selectedDateFilter}|${searchQuery}`}
//           loading={loading}
//           loadingContent={
//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 p-0 sm:p-4">
//               {[1, 2, 3, 4].map((skeleton) => (
//                 <div
//                   key={skeleton}
//                   className="bg-slate-950 border border-slate-800 rounded-2xl h-64 animate-pulse"
//                 />
//               ))}
//             </div>
//           }
//           emptyContent={
//             <div className="py-10 px-4 text-center space-y-2">
//               <p className="text-xs font-bold text-white">No flash stories match these filters.</p>
//               <p className="text-[11px] text-slate-400">
//                 {selectedDateFilter
//                   ? `Selected date: ${selectedDateFilter}`
//                   : `Time window: ${TIME_FILTERS.find((t) => t.id === storyTimeFilter)?.label || 'All'}`}
//               </p>
//               {hasActiveFilters && (
//                 <button
//                   type="button"
//                   onClick={resetFilters}
//                   className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition cursor-pointer"
//                 >
//                   Reset Filters
//                 </button>
//               )}
//             </div>
//           }
//           containerClassName="bg-transparent sm:bg-slate-50/80 dark:sm:bg-slate-950/60 border-0 sm:border sm:border-slate-200 dark:sm:border-slate-800 rounded-none sm:rounded-2xl overflow-hidden shadow-none sm:shadow-xl"
//           renderBody={(pageStories, { startIndex }) => (
//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 p-0 sm:p-4">
//               {pageStories.map((st, idx) => {
//                 const isOwner = String(st.userId) === String(currentUserId);
//                 const canDelete = isSuperAdmin || isOwner;
//                 const mediaList = getStoryMediaList(st);
//                 const thumbUrl = mediaList[0] || '';
//                 const isVid = isVideoUrl(thumbUrl);
//                 const { views, likes, likeRate } = getStoryCounts(st);

//                 return (
//                   <article
//                     key={st._id}
//                     onClick={() => openStoryModal(st)}
//                     className="bg-slate-950 border border-slate-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer group"
//                   >
//                     <div>
//                       <div
//                         style={thumbUrl ? { backgroundColor: '#020617' } : undefined}
//                         className="h-44 sm:h-36 w-full bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 relative overflow-hidden flex items-center justify-center"
//                       >
//                         {thumbUrl ? (
//                           isVid ? (
//                             <video
//                               src={resolveMediaUrl(thumbUrl)}
//                               preload="metadata"
//                               playsInline
//                               className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
//                               muted
//                             />
//                           ) : (
//                             <img
//                               src={resolveMediaUrl(thumbUrl)}
//                               alt={st.title}
//                               className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
//                             />
//                           )
//                         ) : (
//                           <div
//                             style={{
//                               backgroundImage:
//                                 'radial-gradient(rgba(251, 191, 36, 0.16) 1px, transparent 1px)',
//                               backgroundSize: '12px 12px',
//                             }}
//                             className="w-full h-full bg-slate-900 flex flex-col items-center justify-center gap-1.5 text-amber-400"
//                           >
//                             <HiFire className="w-6 h-6" />
//                             <span className="text-[10px] font-mono uppercase text-slate-400">
//                               Text Briefing
//                             </span>
//                           </div>
//                         )}

//                         <div className="absolute inset-x-0 top-0 p-2 bg-black/75 flex items-center justify-between gap-1.5">
//                           <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-white bg-black/60 border border-white/20 px-2 py-0.5 rounded-full truncate">
//                             <HiBuildingOffice2 className="w-3 h-3 text-amber-400 flex-shrink-0" />
//                             <span className="truncate">{st.sector || 'Bureau'}</span>
//                           </span>

//                           {canDelete && (
//                             <button
//                               type="button"
//                               title="Delete Story"
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 setStoryToDelete(st);
//                               }}
//                               className="w-6 h-6 rounded-full bg-black/75 hover:bg-rose-600 text-white border border-white/20 flex items-center justify-center transition cursor-pointer flex-shrink-0"
//                             >
//                               <HiTrash className="w-3 h-3" />
//                             </button>
//                           )}
//                         </div>

//                         <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-1.5">
//                           <span className="text-[10px] font-mono bg-black/75 text-white border border-white/20 px-2 py-0.5 rounded-full">
//                             {formatExactDateTime(st.createdAt)}
//                           </span>

//                           <div className="flex items-center gap-1">
//                             {isVid && (
//                               <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold bg-black/75 text-sky-300 border border-sky-400/40 px-1.5 py-0.5 rounded-full">
//                                 <HiVideoCamera className="w-2.5 h-2.5" /> Vid
//                               </span>
//                             )}
//                             <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold bg-black/75 text-amber-300 border border-amber-400/40 px-1.5 py-0.5 rounded-full">
//                               <HiSquare2Stack className="w-2.5 h-2.5" /> {mediaList.length || 1}
//                             </span>
//                           </div>
//                         </div>
//                       </div>

//                       <div className="p-3.5 space-y-1.5">
//                         <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
//                           <span className="text-indigo-300 font-semibold">
//                             {formatTimeAgo(st.createdAt)}
//                           </span>
//                           <span className="text-emerald-400 font-bold">{likeRate}% like rate</span>
//                         </div>

//                         <h3 className="text-xs sm:text-sm font-extrabold text-white group-hover:text-indigo-300 transition line-clamp-1">
//                           {st.title}
//                         </h3>

//                         {st.content ? (
//                           <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
//                             {st.content}
//                           </p>
//                         ) : (
//                           <p className="text-[11px] text-slate-500 italic">
//                             Visual / quick flash update
//                           </p>
//                         )}
//                       </div>
//                     </div>

//                     <div className="bg-slate-900 border-t border-slate-800">
//                       <div className="px-3.5 py-2 flex items-center justify-between text-[11px] font-mono">
//                         <span className="inline-flex items-center gap-1 text-indigo-300 font-semibold">
//                           <HiEye className="w-3.5 h-3.5 text-indigo-400" />
//                           {views}
//                         </span>
//                         <span className="inline-flex items-center gap-1 text-rose-300 font-semibold">
//                           <HiHeart className="w-3.5 h-3.5 text-rose-400" />
//                           {likes}
//                         </span>
//                         <span className="text-[10px] text-slate-400">
//                           #{startIndex + idx + 1} &bull; {mediaList.length || 1}{' '}
//                           {mediaList.length === 1 ? 'slide' : 'slides'}
//                         </span>
//                       </div>
//                       <div className="h-1 w-full bg-slate-950">
//                         <div
//                           className="h-full bg-indigo-500 transition-all duration-300"
//                           style={{ width: `${likeRate}%` }}
//                         />
//                       </div>
//                     </div>
//                   </article>
//                 );
//               })}
//             </div>
//           )}
//         />
//       </div>
//     </div>
//   );
// };

// export default Storys;




import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { resolveMediaUrl } from '@/utils/media';
import PaginatedListContainer from './PaginatedListContainer';
import { TrendingUp } from 'lucide-react';
import {
  HiFire,
  HiCalendarDays,
  HiXMark,
  HiTrash,
  HiEye,
  HiHeart,
  HiOutlineHeart,
  HiExclamationTriangle,
  HiMagnifyingGlass,
  HiArrowPath,
  HiVideoCamera,
  HiSquare2Stack,
  HiChevronLeft,
  HiChevronRight,
  HiChevronDown,
  HiClock,
  HiBuildingOffice2,
  HiCheckBadge,
  HiPlay,
  HiPause,
  HiSpeakerWave,
  HiSpeakerXMark,
  HiArrowsPointingOut,
  HiCheck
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

const StorySlideProgressFill = ({ duration, paused, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (paused) return undefined;
    const stepMs = 80;
    const delta = (stepMs / duration) * 100;
    let done = false;
    const id = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + delta);
        if (next >= 100 && !done) {
          done = true;
          setTimeout(() => {
            if (typeof onCompleteRef.current === 'function') onCompleteRef.current();
          }, 0);
        }
        return next;
      });
    }, stepMs);
    return () => clearInterval(id);
  }, [duration, paused]);

  return <div className="h-full bg-white transition-all duration-75" style={{ width: `${progress}%` }} />;
};

const Storys = () => {
  const { t } = useTranslation();
  const { currentUser } = useSelector((state) => state.user || {});
  const currentUserId = currentUser?._id;
  const currentUserRole = currentUser?.role || 'user';
  const isSuperAdmin = currentUserRole === 'superadmin';
  const userSector = currentUser?.sector || 'Office of the Mayor (Kentiba Office)';

  const dateInputRef = useRef(null);
  const timeDropdownRef = useRef(null);
  const storyVideoRef = useRef(null);
  const storyTouchStartRef = useRef({ x: 0, y: 0 });

  const [storiesList, setStoriesList] = useState([]);
  const [statsSummary, setStatsSummary] = useState({
    totalActiveStories: 0,
    totalStoryViews: 0,
    totalStoryLikes: 0
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & TikTok Story Viewer States
  const [storyTimeFilter, setStoryTimeFilter] = useState('24h');
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isStoryPaused, setIsStoryPaused] = useState(false);
  const [isStoryMuted, setIsStoryMuted] = useState(false);
  const [storyFitContain, setStoryFitContain] = useState(false);
  const [isCaptionExpanded, setIsCaptionExpanded] = useState(false);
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

  const selectedStory = useMemo(
    () => storiesList.find((s) => String(s._id) === String(selectedStoryId)) || null,
    [storiesList, selectedStoryId]
  );

  const openStoryModal = (story) => {
    setActiveSlideIdx(0);
    setIsStoryPaused(false);
    setStoryFitContain(false);
    setIsCaptionExpanded(false);
    setSelectedStoryId(story?._id || null);
    if (story?._id && currentUserId) {
      fetch(`/baseApi/PostRouter/stories/view/${story._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId })
      })
        .then((res) => (res.ok ? res.json().catch(() => null) : null))
        .then((data) => {
          if (data?.story) {
            setStoriesList((prev) =>
              prev.map((s) => (String(s._id) === String(story._id) ? { ...s, ...data.story } : s))
            );
          }
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (timeDropdownRef.current && !timeDropdownRef.current.contains(e.target)) {
        setIsTimeDropdownOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setIsTimeDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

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
    if (String(selectedStoryId) === String(deletedStory._id)) {
      setSelectedStoryId(null);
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

  const activeFilteredIdx = useMemo(
    () =>
      selectedStory
        ? filteredStoriesList.findIndex((s) => String(s._id) === String(selectedStory._id))
        : -1,
    [filteredStoriesList, selectedStory]
  );

  const handleToggleStoryLike = async (storyId) => {
    if (!currentUserId || !storyId) return;
    const viewerStr = String(currentUserId);
    setStoriesList((prev) =>
      prev.map((s) => {
        if (String(s._id) !== String(storyId)) return s;
        if (Array.isArray(s.likes)) {
          const liked = s.likes.some((id) => String(id?._id || id) === viewerStr);
          return {
            ...s,
            likes: liked ? s.likes.filter((id) => String(id?._id || id) !== viewerStr) : [...s.likes, currentUserId]
          };
        }
        const liked = Boolean(s.likedByCurrentUser);
        const count = Number(s.likesCount ?? 0);
        return { ...s, likedByCurrentUser: !liked, likesCount: liked ? Math.max(0, count - 1) : count + 1 };
      })
    );
    try {
      const res = await fetch(`/baseApi/PostRouter/stories/like/${storyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.story) {
        setStoriesList((prev) =>
          prev.map((s) => (String(s._id) === String(storyId) ? { ...s, ...data.story } : s))
        );
      }
    } catch {
      // keep optimistic state if transient failure
    }
  };

  const openViewerAtIndex = useCallback(
    (nextIdx) => {
      if (nextIdx < 0 || nextIdx >= filteredStoriesList.length) {
        setSelectedStoryId(null);
        return;
      }
      const nextStory = filteredStoriesList[nextIdx];
      setActiveSlideIdx(0);
      setIsStoryPaused(false);
      setIsCaptionExpanded(false);
      setSelectedStoryId(nextStory._id);
    },
    [filteredStoriesList]
  );

  const handleViewerNextSlideOrStory = useCallback(() => {
    if (!selectedStory) return;
    const media = getStoryMediaList(selectedStory);
    if (activeSlideIdx < media.length - 1) {
      setActiveSlideIdx((p) => p + 1);
      setIsStoryPaused(false);
      return;
    }
    openViewerAtIndex(activeFilteredIdx + 1);
  }, [selectedStory, activeSlideIdx, activeFilteredIdx, openViewerAtIndex]);

  const handleViewerPrevSlideOrStory = useCallback(() => {
    if (!selectedStory) return;
    if (activeSlideIdx > 0) {
      setActiveSlideIdx((p) => p - 1);
      setIsStoryPaused(false);
      return;
    }
    if (activeFilteredIdx > 0) {
      openViewerAtIndex(activeFilteredIdx - 1);
    }
  }, [selectedStory, activeSlideIdx, activeFilteredIdx, openViewerAtIndex]);

  const toggleViewerPlayState = useCallback(() => {
    const vid = storyVideoRef.current;
    if (vid) {
      if (vid.paused) {
        vid.play().catch(() => {});
        setIsStoryPaused(false);
      } else {
        vid.pause();
        setIsStoryPaused(true);
      }
    } else {
      setIsStoryPaused((p) => !p);
    }
  }, []);

  const todayKey = getTodayLocalKey();
  const activeTimeLabel = TIME_FILTERS.find((t) => t.id === storyTimeFilter)?.label || 'Last 24h';

  return (
    <div className="min-h-screen w-full bg-slate-50 px-0 py-0 pb-16 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:p-2 md:p-4">
      {/* Telegram-style popup toast notification */}
      {toastMessage && (
        <div
          key={toastMessage}
          role="status"
          aria-live="polite"
          className="fixed inset-x-3 top-4 mx-auto w-auto max-w-sm sm:inset-x-auto sm:right-5 sm:top-5 sm:mx-0 sm:w-80 z-[100] overflow-hidden flex items-center gap-3 rounded-2xl border border-sky-200/80 bg-white/95 px-3.5 py-2.5 pb-3 shadow-[0_14px_34px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:border-sky-500/30 dark:bg-slate-900/95 dark:shadow-[0_16px_38px_rgba(0,0,0,0.55)] animate-telegram-in"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-sky-500/15 dark:bg-sky-400/15">
            <div className="h-full bg-gradient-to-r from-sky-500 via-cyan-400 to-indigo-500 animate-telegram-progress" style={{ animationDuration: '3.2s' }} />
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white shadow-sm">
            <HiFire className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Flash Stories
            </p>
            <p className="truncate text-xs font-semibold text-slate-800 dark:text-white">
              {toastMessage}
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToastMessage(null)}
            className="cursor-pointer rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <HiXMark className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* TikTok-Style Vertical Story Viewer Modal */}
      {selectedStory && (() => {
        const mediaList = getStoryMediaList(selectedStory);
        const safeIdx = Math.min(activeSlideIdx, Math.max(0, mediaList.length - 1));
        const currentMedia = mediaList[safeIdx] || '';
        const isVid = isVideoUrl(currentMedia);
        const counts = getStoryCounts(selectedStory);
        const isLiked = Boolean(
          currentUserId &&
            (Array.isArray(selectedStory.likes)
              ? selectedStory.likes.some((id) => String(id?._id || id) === String(currentUserId))
              : selectedStory.likedByCurrentUser)
        );
        const canDelete = isSuperAdmin || String(selectedStory.userId) === String(currentUserId);

        return (
          <div
            onClick={() => setSelectedStoryId(null)}
            className="fixed inset-0 z-50 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                const t = e.touches?.[0];
                if (t) storyTouchStartRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={(e) => {
                const t = e.changedTouches?.[0];
                if (!t) return;
                const dx = t.clientX - storyTouchStartRef.current.x;
                const dy = t.clientY - storyTouchStartRef.current.y;
                if (Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx)) {
                  if (dy < 0 && activeFilteredIdx < filteredStoriesList.length - 1) {
                    openViewerAtIndex(activeFilteredIdx + 1);
                  } else if (dy > 0 && activeFilteredIdx > 0) {
                    openViewerAtIndex(activeFilteredIdx - 1);
                  }
                } else if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                  if (dx < 0) handleViewerNextSlideOrStory();
                  else handleViewerPrevSlideOrStory();
                }
              }}
              className="force-light-on-dark relative w-full h-[100dvh] sm:h-[min(86dvh,690px)] sm:max-w-[390px] sm:rounded-3xl bg-white dark:bg-slate-950 border-0 sm:border sm:border-slate-200 dark:sm:border-slate-800 shadow-2xl overflow-hidden flex flex-col justify-between select-none"
            >
              {/* Full-Bleed Vertical Media Canvas */}
              <div
                onClick={toggleViewerPlayState}
                className="absolute inset-0 bg-slate-100 dark:bg-slate-950 flex items-center justify-center cursor-pointer"
              >
                {currentMedia ? (
                  isVid ? (
                    <video
                      ref={storyVideoRef}
                      key={currentMedia}
                      src={resolveMediaUrl(currentMedia)}
                      autoPlay
                      playsInline
                      muted={isStoryMuted}
                      onPlay={() => setIsStoryPaused(false)}
                      onPause={() => setIsStoryPaused(true)}
                      onEnded={handleViewerNextSlideOrStory}
                      className={`w-full h-full bg-black transition-all ${storyFitContain ? 'object-contain' : 'object-cover'}`}
                    />
                  ) : (
                    <img
                      src={resolveMediaUrl(currentMedia)}
                      alt={selectedStory.title || 'Story media'}
                      className={`w-full h-full bg-black transition-all ${storyFitContain ? 'object-contain' : 'object-cover'}`}
                    />
                  )
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex flex-col items-center justify-center px-6 text-center space-y-4 overflow-y-auto">
                    <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-widest">
                      {selectedStory.badge || selectedStory.sector || 'Municipal Briefing'}
                    </span>
                    <h3 className="text-xl font-black text-white leading-snug max-w-xs">
                      {selectedStory.title}
                    </h3>
                    {selectedStory.content && (
                      <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line max-w-xs">
                        {selectedStory.content}
                      </p>
                    )}
                  </div>
                )}

                {isStoryPaused && (
                  <div className="pointer-events-none absolute inset-0 bg-black/20 flex items-center justify-center z-10">
                    <span className="w-16 h-16 rounded-full bg-black/55 border border-white/25 text-white flex items-center justify-center backdrop-blur-md">
                      <HiPlay className="w-8 h-8 translate-x-0.5" />
                    </span>
                  </div>
                )}
              </div>

              {/* Left / Right Slide Chevrons */}
              {mediaList.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewerPrevSlideOrStory();
                    }}
                    className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white items-center justify-center transition cursor-pointer"
                  >
                    <HiChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewerNextSlideOrStory();
                    }}
                    className="hidden sm:flex absolute right-14 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white items-center justify-center transition cursor-pointer"
                  >
                    <HiChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Top Frosted Progress & Bureau Identity */}
              <div className="relative z-30 bg-gradient-to-b from-black/85 via-black/45 to-transparent pb-8">
                <div className="w-full flex items-center gap-1 px-2.5 pt-2.5">
                  {Array.from({ length: Math.max(1, mediaList.length) }).map((_, sIdx) => (
                    <div key={sIdx} className="flex-1 h-[3px] bg-white/30 rounded-full overflow-hidden">
                      {sIdx < safeIdx ? (
                        <div className="h-full w-full bg-white" />
                      ) : sIdx === safeIdx ? (
                        <StorySlideProgressFill
                          key={`${selectedStory._id}-${safeIdx}`}
                          duration={isVid ? 20000 : 8000}
                          paused={isStoryPaused || Boolean(storyToDelete)}
                          onComplete={handleViewerNextSlideOrStory}
                        />
                      ) : (
                        <div className="h-full w-0 bg-white" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="px-3.5 pt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs border-2 border-white/75 shadow-md shrink-0 overflow-hidden">
                      {currentMedia && !isVid ? (
                        <img src={resolveMediaUrl(currentMedia)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        (selectedStory.sector || 'BT').slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-extrabold text-white truncate">
                          {selectedStory.sector || 'Bati City'}
                        </span>
                        <HiCheckBadge className="w-4 h-4 text-sky-400 shrink-0" />
                      </div>
                      <p className="text-[10px] text-white/80 font-medium">
                        {formatTimeAgo(selectedStory.createdAt)} • Story {Math.max(1, activeFilteredIdx + 1)}/{Math.max(1, filteredStoriesList.length)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleViewerPlayState();
                      }}
                      aria-label={isStoryPaused ? 'Resume story' : 'Pause story'}
                      className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center cursor-pointer transition"
                    >
                      {isStoryPaused ? <HiPlay className="w-4 h-4 translate-x-0.5" /> : <HiPause className="w-4 h-4" />}
                    </button>

                    {isVid && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsStoryMuted((m) => !m);
                        }}
                        aria-label={isStoryMuted ? 'Unmute story video' : 'Mute story video'}
                        className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center cursor-pointer transition"
                      >
                        {isStoryMuted ? <HiSpeakerXMark className="w-4 h-4" /> : <HiSpeakerWave className="w-4 h-4" />}
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        title="Delete story"
                        aria-label="Delete story"
                        onClick={(e) => {
                          e.stopPropagation();
                          setStoryToDelete(selectedStory);
                        }}
                        className="w-8 h-8 rounded-full bg-rose-600/85 hover:bg-rose-600 text-white flex items-center justify-center transition cursor-pointer"
                      >
                        <HiTrash className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedStoryId(null);
                      }}
                      aria-label="Close story"
                      className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center cursor-pointer transition"
                    >
                      <HiXMark className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right-Side Floating TikTok Action Rail */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-3 bottom-24 z-30 flex flex-col items-center gap-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleToggleStoryLike(selectedStory._id)}
                  aria-label="Like story"
                  className="flex flex-col items-center gap-1 cursor-pointer group"
                >
                  <span
                    className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center shadow-lg transition group-active:scale-90 ${
                      isLiked
                        ? 'bg-rose-600 border-rose-400 text-white'
                        : 'bg-black/50 border-white/20 text-white hover:bg-black/75'
                    }`}
                  >
                    {isLiked ? <HiHeart className="w-6 h-6" /> : <HiOutlineHeart className="w-6 h-6" />}
                  </span>
                  <span className="text-[11px] font-bold text-white drop-shadow tabular-nums">
                    {counts.likes}
                  </span>
                </button>

                <div className="flex flex-col items-center gap-1">
                  <span className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white flex items-center justify-center shadow-lg">
                    <HiEye className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-white drop-shadow tabular-nums">
                    {counts.views}
                  </span>
                </div>

                {currentMedia && (
                  <button
                    type="button"
                    onClick={() => setStoryFitContain((prev) => !prev)}
                    title={storyFitContain ? 'Fill Screen' : 'Fit Frame'}
                    className="flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center shadow-lg">
                      <HiArrowsPointingOut className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-semibold text-white/80 drop-shadow">
                      {storyFitContain ? 'Fill' : 'Fit'}
                    </span>
                  </button>
                )}

                {filteredStoriesList.length > 1 && (
                  <div className="flex flex-col items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      disabled={activeFilteredIdx <= 0}
                      onClick={() => openViewerAtIndex(activeFilteredIdx - 1)}
                      aria-label="Previous story"
                      className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 text-white disabled:opacity-35 flex items-center justify-center cursor-pointer transition"
                    >
                      <HiChevronLeft className="w-4 h-4 rotate-90" />
                    </button>
                    <button
                      type="button"
                      disabled={activeFilteredIdx >= filteredStoriesList.length - 1}
                      onClick={() => openViewerAtIndex(activeFilteredIdx + 1)}
                      aria-label="Next story"
                      className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 text-white disabled:opacity-35 flex items-center justify-center cursor-pointer transition"
                    >
                      <HiChevronRight className="w-4 h-4 rotate-90" />
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Gradient Caption & Slide Overlay */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative z-20 bg-gradient-to-t from-black/95 via-black/70 to-transparent pt-14 pb-5 px-4 pr-16 space-y-1.5"
              >
                <div className="flex items-center flex-wrap gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                    {selectedStory.badge || 'Official Story'}
                  </span>
                  {mediaList.length > 1 && (
                    <span className="px-2 py-0.5 rounded-full bg-white/15 text-white text-[10px] font-mono tabular-nums">
                      Slide {safeIdx + 1} / {mediaList.length}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold tabular-nums">
                    {counts.likeRate}% rate
                  </span>
                </div>

                <h4 className="text-sm sm:text-base font-black text-white leading-snug drop-shadow">
                  {selectedStory.title}
                </h4>

                {currentMedia && selectedStory.content && (
                  <div>
                    <div
                      onClick={() => setIsCaptionExpanded((p) => !p)}
                      className={`text-xs text-white/80 leading-relaxed cursor-pointer ${
                        isCaptionExpanded ? 'max-h-36 overflow-y-auto pr-1' : 'line-clamp-2'
                      }`}
                    >
                      {selectedStory.content}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Delete confirmation */}
      {storyToDelete && (
        <div onClick={() => setStoryToDelete(null)} className="fixed inset-0 z-[70] flex items-center justify-center bg-white/85 dark:bg-slate-950/85 p-4 backdrop-blur-md">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl border border-rose-500/20 bg-white p-6 text-center shadow-2xl dark:bg-slate-900">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500"><HiExclamationTriangle className="h-7 w-7" /></div>
            <h3 className="mt-4 text-lg font-black text-slate-900 dark:text-white">Delete this story?</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">You are about to remove <span className="font-bold text-slate-800 dark:text-slate-200">“{storyToDelete.title}”</span>. This action cannot be undone.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setStoryToDelete(null)} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Cancel</button>
              <button type="button" onClick={confirmDeleteStory} className="cursor-pointer rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-rose-900/20 transition hover:bg-rose-500">Delete story</button>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-5xl xl:max-w-6xl space-y-4 sm:space-y-5">
        {/* Premium page heading */}
        <section className="relative isolate overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="pointer-events-none absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-1/3 -z-10 h-40 w-64 rounded-full bg-indigo-500/[0.06] blur-3xl" />
          <div className="flex flex-col gap-3.5 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-400/20 to-orange-500/10 text-amber-500 shadow-inner"><HiFire className="h-6 w-6" /><span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" /></div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2"><p className="text-[10px] font-black uppercase tracking-[.2em] text-amber-600 dark:text-amber-400">{t('sidebar.brand')}</p><span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">{t('storys.liveHub')}</span></div>
                <h1 className="mt-0.5 text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">{t('storys.title')}</h1>
                <p className="mt-0.5 max-w-xl text-xs leading-5 text-slate-500 dark:text-slate-400">{t('storys.subtitle')}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 xl:justify-end">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"><p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">{t('storys.viewingScope')}</p><p className="mt-0.5 max-w-[230px] truncate text-xs font-bold text-slate-700 dark:text-slate-200">{isSuperAdmin ? t('storys.allBureaus') : userSector}</p></div>
              <button type="button" onClick={() => fetchStoriesStats(true)} disabled={refreshing} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"><HiArrowPath className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />{refreshing ? t('team.syncing') : t('storys.refreshData')}</button>
            </div>
          </div>

          {/* Compact executive metrics ribbon */}
          <div className="relative border-t border-slate-200/80 bg-gradient-to-r from-white via-slate-50 to-white px-2 py-2.5 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900/80 dark:to-slate-900 sm:px-5 sm:py-4">
            <div className="grid grid-cols-2 divide-x divide-y divide-slate-200/80 dark:divide-slate-800 sm:grid-cols-4 sm:divide-y-0">
              {[
                {
                  label: t('storys.activeStories'),
                  value: statsSummary.totalActiveStories,
                  caption: t('storys.publishedUpdates'),
                  icon: <HiFire className="h-[17px] w-[17px]" />,
                  tone: 'amber'
                },
                {
                  label: t('storys.totalViews'),
                  value: statsSummary.totalStoryViews,
                  caption: t('storys.audienceReach'),
                  icon: <HiEye className="h-[17px] w-[17px]" />,
                  tone: 'indigo'
                },
                {
                  label: t('storys.totalLikes'),
                  value: statsSummary.totalStoryLikes,
                  caption: t('storys.publicReactions'),
                  icon: <HiHeart className="h-[17px] w-[17px]" />,
                  tone: 'rose'
                },
                {
                  label: t('storys.likeRate'),
                  value: `${avgLikeRate}%`,
                  caption: t('storys.viewsToLikes'),
                  icon: <TrendingUp className="h-[17px] w-[17px]" />,
                  tone: 'emerald'
                }
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="group flex min-w-0 items-center gap-2.5 px-2.5 py-3 transition-colors hover:bg-slate-100/70 dark:hover:bg-slate-800/35 sm:gap-3 sm:px-4 sm:py-2"
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${metric.tone === 'amber'
                        ? 'bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400'
                        : metric.tone === 'indigo'
                          ? 'bg-indigo-500/10 text-indigo-600 ring-indigo-500/15 dark:text-indigo-400'
                          : metric.tone === 'rose'
                            ? 'bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400'
                            : 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400'
                      }`}
                  >
                    {metric.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[9px] font-extrabold uppercase tracking-[.12em] text-slate-500 dark:text-slate-400 sm:text-[10px]">
                      {metric.label}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0">
                      <p className="text-xl font-black leading-none tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                        {loading ? '—' : metric.value}
                      </p>
                      <p className="hidden truncate text-[9px] font-medium text-slate-400 lg:block">
                        {metric.caption}
                      </p>
                    </div>
                    <p className="mt-1 truncate text-[9px] font-medium text-slate-400 lg:hidden">
                      {metric.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-sm font-black text-slate-900 dark:text-white">{t('storys.libraryTitle')}</h2><p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{t('storys.librarySubtitle')}</p></div><span className="rounded-full bg-indigo-50 px-3 py-1.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">{filteredStoriesList.length} {t('storys.results')}</span></div>
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1"><HiMagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t('storys.searchPlaceholder')} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 sm:py-3 pl-10 pr-10 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:bg-slate-950" />{searchQuery && <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-white"><HiXMark className="h-4 w-4" /></button>}</div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Compact Clickable Time Filter Icon Dropdown */}
              <div className="relative" ref={timeDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsTimeDropdownOpen((prev) => !prev)}
                  aria-expanded={isTimeDropdownOpen}
                  aria-label="Filter stories by time window"
                  className={`inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-[11px] font-bold transition ${
                    isTimeDropdownOpen || storyTimeFilter !== '24h'
                      ? 'border-indigo-400 bg-indigo-50 text-indigo-700 dark:border-indigo-500/60 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-600'
                  }`}
                >
                  <HiClock className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <span className="whitespace-nowrap">{activeTimeLabel}</span>
                  <HiChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${isTimeDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isTimeDropdownOpen && (
                  <div className="absolute left-0 top-full z-40 mt-1.5 w-44 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                    {TIME_FILTERS.map((tf) => {
                      const active = storyTimeFilter === tf.id;
                      return (
                        <button
                          key={tf.id}
                          type="button"
                          onClick={() => {
                            setStoryTimeFilter(tf.id);
                            setIsTimeDropdownOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                            active
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span>{tf.label}</span>
                          {active && <HiCheck className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-slate-700 dark:bg-slate-950"><button type="button" onClick={openCalendarPicker} aria-label="Choose date" className="cursor-pointer text-emerald-600 dark:text-emerald-400"><HiCalendarDays className="h-4 w-4" /></button><input ref={dateInputRef} type="date" value={selectedDateFilter} onChange={(e) => setSelectedDateFilter(e.target.value)} onClick={openCalendarPicker} className="w-[112px] cursor-pointer bg-transparent text-[11px] font-semibold text-slate-600 outline-none dark:text-slate-300 [&::-webkit-calendar-picker-indicator]:hidden" />{selectedDateFilter && selectedDateFilter !== todayKey && <button type="button" onClick={() => setSelectedDateFilter(todayKey)} className="cursor-pointer rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400">Today</button>}{selectedDateFilter && <button type="button" aria-label="Clear date" onClick={() => setSelectedDateFilter('')} className="cursor-pointer text-slate-400 hover:text-rose-500"><HiXMark className="h-4 w-4" /></button>}</div>
              {hasActiveFilters && <button type="button" onClick={resetFilters} className="cursor-pointer rounded-xl border border-slate-200 px-3 py-2.5 text-[11px] font-bold text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-400">Reset filters</button>}
            </div>
          </div>
        </section>

        {/* Premium responsive story gallery */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,.65)]" />
                <p className="text-[10px] font-black uppercase tracking-[.22em] text-amber-600 dark:text-amber-400">
                  City stories collection
                </p>
              </div>
              <h2 className="mt-1 text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Published stories
              </h2>
              <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500 dark:text-slate-400">
                A visual overview of the latest updates shared by city bureaus.
              </p>
            </div>
            <div className="flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 sm:self-auto">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {filteredStoriesList.length} {filteredStoriesList.length === 1 ? 'story' : 'stories'} available
            </div>
          </div>

          <PaginatedListContainer
            items={filteredStoriesList}
            pageSize={8}
            filterKey={`${storyTimeFilter}|${selectedDateFilter}|${searchQuery}`}
            loading={loading}
            loadingContent={
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 sm:gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="aspect-[16/10] animate-pulse rounded-[1.15rem] bg-slate-200 dark:bg-slate-800" />
                    <div className="space-y-3 px-2.5 pb-2.5 pt-4">
                      <div className="h-2.5 w-1/3 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
                      <div className="h-4 w-3/4 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
                      <div className="h-3 w-full animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
                    </div>
                  </div>
                ))}
              </div>
            }
            emptyContent={
              <div className="overflow-hidden rounded-[2rem] border border-dashed border-slate-300 bg-white px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] border border-amber-500/20 bg-gradient-to-br from-amber-500/15 to-orange-500/5 text-amber-500">
                  <HiFire className="h-8 w-8" />
                </div>
                <h3 className="mt-5 text-lg font-black tracking-tight text-slate-900 dark:text-white">
                  No stories found
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500 dark:text-slate-400">
                  There are no flash stories matching your current search and filters. Try adjusting your filters to explore more updates.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-500"
                  >
                    <HiArrowPath className="h-4 w-4" />
                    Clear all filters
                  </button>
                )}
              </div>
            }
            containerClassName="overflow-hidden rounded-2xl border-0 sm:border sm:border-slate-200/80 bg-transparent sm:bg-white/60 dark:bg-transparent dark:sm:border-slate-800/80 dark:sm:bg-slate-900/40"
            renderBody={(pageStories, { startIndex }) => (
              <div className="grid grid-cols-1 gap-4 p-0.5 sm:grid-cols-2 sm:gap-5 sm:p-4 lg:grid-cols-3">
                {pageStories.map((st, idx) => {
                  const canDelete = isSuperAdmin || String(st.userId) === String(currentUserId);
                  const mediaList = getStoryMediaList(st);
                  const thumbUrl = mediaList[0] || '';
                  const isVid = isVideoUrl(thumbUrl);
                  const { views, likes, likeRate } = getStoryCounts(st);
                  const slideCount = mediaList.length || 1;

                  return (
                    <article
                      key={st._id}
                      onClick={() => openStoryModal(st)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openStoryModal(st);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Open story: ${st.title || 'Untitled story'}`}
                      className="group relative flex min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-[1.5rem] border border-slate-200/90 bg-white p-2.5 shadow-[0_8px_24px_-4px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-[0_18px_45px_rgba(79,70,229,0.14)] focus:outline-none focus:ring-4 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_12px_28px_-4px_rgba(0,0,0,0.65),0_0_0_1px_rgba(148,163,184,0.08)] dark:hover:border-indigo-500/50 dark:hover:shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
                    >
                      <div>
                        {/* Comfortable responsive media canvas */}
                        <div
                          style={{ backgroundColor: '#020617' }}
                          className="force-light-on-dark relative isolate aspect-[16/10] min-h-[195px] w-full overflow-hidden rounded-[1.15rem] bg-slate-950"
                        >
                          {thumbUrl ? (
                            isVid ? (
                              <video
                                src={resolveMediaUrl(thumbUrl)}
                                preload="metadata"
                                playsInline
                                muted
                                className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
                              />
                            ) : (
                              <img
                                src={resolveMediaUrl(thumbUrl)}
                                alt={st.title || 'Flash story'}
                                loading="lazy"
                                className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
                              />
                            )
                          ) : (
                            <div className="force-light-on-dark absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-amber-400">
                              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/5" />
                              <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full border border-white/5" />
                              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-400/10 shadow-[0_0_35px_rgba(245,158,11,.12)]">
                                <HiFire className="h-7 w-7 text-amber-300" />
                              </div>
                              <span className="relative mt-3 text-[9px] font-black uppercase tracking-[.24em] text-slate-300">
                                City briefing
                              </span>
                            </div>
                          )}

                          {/* Cinematic image treatment */}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/85 opacity-90" />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                          {/* Top metadata: bureau badge + media/delete actions */}
                          <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                            <span className="inline-flex min-w-0 max-w-[calc(100%-3rem)] items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-2.5 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-xl">
                              <HiBuildingOffice2 className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                              <span className="truncate">{st.sector || 'Municipal Bureau'}</span>
                            </span>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {isVid && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/40 px-2 py-1 text-[9px] font-bold text-white backdrop-blur-xl">
                                  <HiVideoCamera className="h-3 w-3 text-sky-300" />
                                  Vid
                                </span>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  title="Delete story"
                                  aria-label="Delete story"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setStoryToDelete(st);
                                  }}
                                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-white shadow-lg backdrop-blur-xl transition hover:border-rose-300/70 hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-300"
                                >
                                  <HiTrash className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Story title & clean bottom bar anchored cleanly */}
                          <div className="absolute inset-x-3 bottom-3">
                            <div className="mb-1.5 flex items-center gap-2">
                              <span className="h-px w-4 bg-amber-400" />
                              <span className="text-[9px] font-black uppercase tracking-[.2em] text-amber-300">
                                Flash update
                              </span>
                            </div>
                            <h3 className="line-clamp-2 text-base font-black leading-snug tracking-tight text-white drop-shadow-md sm:text-[17px]">
                              {st.title || 'Untitled story'}
                            </h3>
                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-white/80">
                                <HiClock className="h-3.5 w-3.5 text-amber-300" />
                                {formatTimeAgo(st.createdAt)}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] font-bold text-white backdrop-blur-md transition group-hover:bg-white/20">
                                View story
                                <HiChevronRight className="h-3 w-3" />
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Story information */}
                        <div className="px-2 pt-3.5">
                          <div className="flex min-h-[38px] items-start justify-between gap-2.5">
                            <p className="line-clamp-2 min-w-0 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                              {st.content || 'A visual update shared by this bureau.'}
                            </p>
                            <span className="shrink-0 rounded-lg bg-indigo-50 px-2 py-1 text-[10px] font-black text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                              #{startIndex + idx + 1}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Engagement & Compact metrics footer */}
                      <div className="px-2 pb-1.5 pt-2.5">
                        <div className="border-t border-slate-100 pt-2.5 dark:border-slate-800">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="text-[9px] font-bold uppercase tracking-[.13em] text-slate-400">
                              Engagement
                            </span>
                            <span className="text-[10px] font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                              {likeRate}%
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-all duration-700"
                              style={{ width: `${likeRate}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-2.5 grid grid-cols-3 divide-x divide-slate-200/80 rounded-xl bg-slate-50 py-2 dark:divide-slate-800 dark:bg-slate-950/70">
                          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                            <HiEye className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                            <span className="tabular-nums">{views}</span>
                          </div>
                          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                            <HiHeart className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                            <span className="tabular-nums">{likes}</span>
                          </div>
                          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                            <HiSquare2Stack className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                            <span className="tabular-nums">
                              {slideCount} {slideCount === 1 ? 'slide' : 'slides'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          />
        </section>
      </main>
    </div>
  );
};

export default Storys;
