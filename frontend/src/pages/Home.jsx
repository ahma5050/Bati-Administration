// import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
// import { useSelector } from 'react-redux';
// import { useNavigate } from 'react-router-dom';
// import {
//   HiHeart,
//   HiOutlineHeart,
//   HiHandThumbDown,
//   HiOutlineHandThumbDown,
//   HiChatBubbleOvalLeftEllipsis,
//   HiShare,
//   HiCheckBadge,
//   HiFire,
//   HiMagnifyingGlass,
//   HiXMark,
//   HiChevronLeft,
//   HiChevronRight,
//   HiPlus,
//   HiTrash,
//   HiArchiveBox,
//   HiMegaphone,
//   HiInformationCircle,
//   HiPaperAirplane,
//   HiLink,
//   HiEye,
//   HiExclamationTriangle,
//   HiArrowLeft,
//   HiArrowDownTray,
//   HiLockClosed,
//   HiEllipsisVertical,
//   HiChatBubbleLeftRight,
//   HiBookmark,
//   HiOutlineBookmark,
//   HiSpeakerWave,
//   HiSpeakerXMark,
//   HiArrowUp
// } from 'react-icons/hi2';
// import { DEFAULT_20_SECTORS } from '@/lib/sectors';

// const CATEGORIES = [
//   { id: 'all', label: 'All Updates' },
//   { id: 'announcement', label: 'Announcements' },
//   { id: 'press-release', label: 'Press Releases' },
//   { id: 'emergency', label: 'Emergency Alerts' },
//   { id: 'project', label: 'City Projects' },
//   { id: 'tender', label: 'Public Tenders' },
// ];

// const getUnreadCountFromConv = (conv, userId) => {
//   if (!conv) return 0;
//   if (typeof conv.unreadCount === 'number') return Math.max(0, conv.unreadCount);
//   const uid = String(userId || '').trim();
//   if (!uid || !conv.unreadCounts) return 0;
//   if (conv.unreadCounts instanceof Map) {
//     return Math.max(0, Number(conv.unreadCounts.get(uid) || 0));
//   }
//   if (typeof conv.unreadCounts === 'object') {
//     return Math.max(0, Number(conv.unreadCounts[uid] || 0));
//   }
//   return 0;
// };

// /**
//  * Auto-plays muted when >= 65% visible in viewport, auto-pauses when scrolled past,
//  * and ensures only one feed video plays at a time.
//  */
// const FeedVideoPlayer = ({
//   src,
//   downloadAllowed,
//   isGlobalMuted,
//   onToggleMute,
//   onOpenLightbox,
//   onDoubleTapLike
// }) => {
//   const videoRef = useRef(null);
//   const lastTapRef = useRef(0);
//   const [isPlaying, setIsPlaying] = useState(false);

//   useEffect(() => {
//     const videoEl = videoRef.current;
//     if (!videoEl) return;

//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
//           document.querySelectorAll('video[data-feed-video="true"]').forEach((otherVideo) => {
//             if (otherVideo !== videoEl && !otherVideo.paused) {
//               otherVideo.pause();
//             }
//           });
//           videoEl
//             .play()
//             .then(() => setIsPlaying(true))
//             .catch(() => setIsPlaying(false));
//         } else if (!videoEl.paused) {
//           videoEl.pause();
//           setIsPlaying(false);
//         }
//       },
//       { threshold: [0, 0.35, 0.65, 0.9] }
//     );

//     observer.observe(videoEl);
//     return () => {
//       observer.disconnect();
//       if (!videoEl.paused) videoEl.pause();
//     };
//   }, [src]);

//   useEffect(() => {
//     if (videoRef.current) {
//       videoRef.current.muted = isGlobalMuted;
//     }
//   }, [isGlobalMuted]);

//   const handleVideoClick = (e) => {
//     e.stopPropagation();
//     const now = Date.now();
//     if (now - lastTapRef.current < 280) {
//       onDoubleTapLike?.();
//       lastTapRef.current = 0;
//       return;
//     }
//     lastTapRef.current = now;
//     onOpenLightbox?.();
//   };

//   return (
//     <div className="relative w-full bg-black group">
//       <video
//         ref={videoRef}
//         data-feed-video="true"
//         src={src}
//         muted={isGlobalMuted}
//         loop
//         playsInline
//         preload="metadata"
//         controls
//         controlsList={!downloadAllowed ? 'nodownload' : undefined}
//         onContextMenu={!downloadAllowed ? (e) => e.preventDefault() : undefined}
//         onPlay={() => setIsPlaying(true)}
//         onPause={() => setIsPlaying(false)}
//         onClick={handleVideoClick}
//         className="w-full max-h-[340px] object-contain bg-black cursor-zoom-in"
//       />

//       <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
//         {isPlaying && (
//           <span className="px-2 py-0.5 rounded-full bg-black/70 border border-white/15 text-[10px] font-mono text-emerald-300 pointer-events-none">
//             Playing
//           </span>
//         )}
//         <button
//           type="button"
//           onClick={(e) => {
//             e.stopPropagation();
//             onToggleMute();
//           }}
//           aria-label={isGlobalMuted ? 'Unmute video' : 'Mute video'}
//           title={isGlobalMuted ? 'Unmute' : 'Mute'}
//           className="w-8 h-8 rounded-full bg-black/75 hover:bg-slate-900 text-white border border-white/15 flex items-center justify-center shadow-lg transition cursor-pointer"
//         >
//           {isGlobalMuted ? (
//             <HiSpeakerXMark className="w-4 h-4 text-slate-200" />
//           ) : (
//             <HiSpeakerWave className="w-4 h-4 text-indigo-300" />
//           )}
//         </button>
//       </div>
//     </div>
//   );
// };

// const Home = () => {
//   const navigate = useNavigate();
//   const { currentUser } = useSelector((state) => state.user);
//   const currentUserId = currentUser?._id;
//   const currentUserName = currentUser?.userName || currentUser?.name || 'Citizen User';
//   const currentUserRole = currentUser?.role || 'user';
//   const isSuperAdmin = currentUserRole === 'superadmin';
//   const isOfficerOrAdmin = currentUserRole === 'admin' || currentUserRole === 'superadmin';
//   const userSector = currentUser?.sector || 'Office of the Mayor (Kentiba Office)';

//   const [posts, setPosts] = useState([]);
//   const [sectorsList, setSectorsList] = useState(DEFAULT_20_SECTORS);
//   const [storiesList, setStoriesList] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [errorMessage, setErrorMessage] = useState(null);

//   // Filters & Search
//   const [searchQuery, setSearchQuery] = useState('');
//   const [activeSector, setActiveSector] = useState('all');
//   const [activeCategory, setActiveCategory] = useState('all');
//   const [sortBy, setSortBy] = useState('latest');
//   const [onlySaved, setOnlySaved] = useState(false);

//   // Feed States
//   const [openCommentsPostId, setOpenCommentsPostId] = useState(null);
//   const [openMenuPostKey, setOpenMenuPostKey] = useState(null);
//   const [expandedPosts, setExpandedPosts] = useState({});
//   const [commentInput, setCommentInput] = useState('');
//   const [downloadingPostId, setDownloadingPostId] = useState(null);
//   const [isFeedVideoMuted, setIsFeedVideoMuted] = useState(true);
//   const [heartBurstPostId, setHeartBurstPostId] = useState(null);
//   const [showScrollTop, setShowScrollTop] = useState(false);
//   const lastImageTapRef = useRef({});

//   // Toast
//   const [toastMessage, setToastMessage] = useState(null);

//   const showToast = useCallback((msg) => {
//     setToastMessage(msg);
//     setTimeout(() => setToastMessage(null), 3000);
//   }, []);

//   // Saved / Bookmarked Posts synced with backend + localStorage cache
//   const savedStorageKey = `bati_saved_posts_${currentUserId || 'guest'}`;
//   const [savedPostIds, setSavedPostIds] = useState(() => {
//     try {
//       const raw = localStorage.getItem(savedStorageKey);
//       return raw ? JSON.parse(raw) : [];
//     } catch {
//       return [];
//     }
//   });

//   useEffect(() => {
//     let cachedIds = [];
//     try {
//       const raw = localStorage.getItem(savedStorageKey);
//       cachedIds = raw ? JSON.parse(raw) : [];
//     } catch {
//       cachedIds = [];
//     }
//     setSavedPostIds(cachedIds);

//     if (!currentUserId) return;

//     let cancelled = false;
//     const fetchSavedPosts = async () => {
//       try {
//         const res = await fetch(
//           `/baseApi/PostRouter/saved?userId=${encodeURIComponent(String(currentUserId))}`,
//           { credentials: 'include' }
//         );
//         const data = await res.json().catch(() => ({}));
//         if (!cancelled && res.ok && Array.isArray(data.savedPosts)) {
//           const normalized = data.savedPosts.map((id) => String(id));
//           setSavedPostIds(normalized);
//           try {
//             localStorage.setItem(savedStorageKey, JSON.stringify(normalized));
//           } catch {
//             // ignore storage limits
//           }
//         }
//       } catch {
//         // Keep localStorage cache if offline
//       }
//     };

//     fetchSavedPosts();
//     return () => {
//       cancelled = true;
//     };
//   }, [currentUserId, savedStorageKey]);

//   const toggleSavePost = async (e, postId) => {
//     if (e) e.stopPropagation();
//     setOpenMenuPostKey(null);

//     const targetId = String(postId);
//     const previousIds = savedPostIds;
//     const exists = previousIds.includes(targetId);
//     const optimisticNext = exists
//       ? previousIds.filter((id) => id !== targetId)
//       : [targetId, ...previousIds];

//     setSavedPostIds(optimisticNext);
//     try {
//       localStorage.setItem(savedStorageKey, JSON.stringify(optimisticNext));
//     } catch {
//       // ignore storage limits
//     }
//     showToast(exists ? 'Removed from saved bulletins.' : 'Bulletin saved to your account.');

//     if (!currentUserId) return;

//     try {
//       const res = await fetch(`/baseApi/PostRouter/save/${targetId}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({ userId: currentUserId }),
//       });
//       const data = await res.json().catch(() => ({}));

//       if (!res.ok) {
//         setSavedPostIds(previousIds);
//         try {
//           localStorage.setItem(savedStorageKey, JSON.stringify(previousIds));
//         } catch {
//           // ignore storage limits
//         }
//         showToast(data.message || 'Could not sync saved bulletin.');
//         return;
//       }

//       if (Array.isArray(data.savedPosts)) {
//         const normalized = data.savedPosts.map((id) => String(id));
//         setSavedPostIds(normalized);
//         try {
//           localStorage.setItem(savedStorageKey, JSON.stringify(normalized));
//         } catch {
//           // ignore storage limits
//         }
//       }
//     } catch {
//       setSavedPostIds(previousIds);
//       try {
//         localStorage.setItem(savedStorageKey, JSON.stringify(previousIds));
//       } catch {
//         // ignore storage limits
//       }
//       showToast('Network error while syncing saved bulletin.');
//     }
//   };

//   // Track scroll position for floating Scroll-to-Top button
//   useEffect(() => {
//     const onScroll = () => {
//       setShowScrollTop(window.scrollY > 520);
//     };
//     window.addEventListener('scroll', onScroll, { passive: true });
//     return () => window.removeEventListener('scroll', onScroll);
//   }, []);

//   // Unread Chat Badge Count
//   const [totalMessageCount, setTotalMessageCount] = useState(() => {
//     try {
//       const uid = currentUser?._id || currentUser?.id;
//       return uid ? Math.max(0, Number(localStorage.getItem(`chatUnreadCount_${uid}`) || 0)) : 0;
//     } catch {
//       return 0;
//     }
//   });

//   // Standalone Media Lightbox State
//   const [lightboxMedia, setLightboxMedia] = useState(null);

//   // Post Creation Modal State
//   const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
//   const [postFormData, setPostFormData] = useState({
//     title: '',
//     sector: userSector,
//     category: 'announcement',
//     priority: 'normal',
//     content: '',
//     allowDownload: true,
//     mediaFile: null
//   });
//   const [postMediaPreview, setPostMediaPreview] = useState(null);
//   const [isSubmittingPost, setIsSubmittingPost] = useState(false);

//   // Sector Profile + Archive Overlay State
//   const [activeSectorArchive, setActiveSectorArchive] = useState(null);

//   // Watched Stories Tracking
//   const watchedStorageKey = `bati_watched_stories_${currentUserId || 'guest'}`;
//   const [watchedStoryIds, setWatchedStoryIds] = useState(() => {
//     try {
//       const saved = localStorage.getItem(watchedStorageKey);
//       return saved ? JSON.parse(saved) : [];
//     } catch {
//       return [];
//     }
//   });

//   useEffect(() => {
//     try {
//       const saved = localStorage.getItem(watchedStorageKey);
//       setWatchedStoryIds(saved ? JSON.parse(saved) : []);
//     } catch {
//       setWatchedStoryIds([]);
//     }
//   }, [watchedStorageKey]);

//   // Close open 3-dot menu when clicking outside
//   useEffect(() => {
//     if (!openMenuPostKey) return;
//     const closeMenu = () => setOpenMenuPostKey(null);
//     window.addEventListener('click', closeMenu);
//     return () => window.removeEventListener('click', closeMenu);
//   }, [openMenuPostKey]);

//   // Share Modal (Fallback when native device share is unavailable)
//   const [sharePostItem, setSharePostItem] = useState(null);
//   const [linkCopied, setLinkCopied] = useState(false);

//   // Story Viewer & Multi-Slide Tracking
//   const [activeStoryIndex, setActiveStoryIndex] = useState(null);
//   const [activeSlideIndex, setActiveSlideIndex] = useState(0);
//   const [storyProgress, setStoryProgress] = useState(0);
//   const [showDeleteModal, setShowDeleteModal] = useState(false);
//   const [storyToDelete, setStoryToDelete] = useState(null);

//   // Story Creation Modal
//   const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
//   const [storyFormData, setStoryFormData] = useState({
//     title: '',
//     sector: userSector,
//     badge: 'URGENT BRIEFING',
//     content: '',
//     mediaFiles: []
//   });
//   const [storyMediaPreviews, setStoryMediaPreviews] = useState([]);
//   const [isSubmittingStory, setIsSubmittingStory] = useState(false);

//   // My Stories Archive Drawer
//   const [isArchiveOpen, setIsArchiveOpen] = useState(false);

//   const persistUnreadCount = useCallback(
//     (count) => {
//       const safe = Math.max(0, Number(count || 0));
//       setTotalMessageCount(safe);
//       if (currentUserId && typeof window !== 'undefined') {
//         try {
//           localStorage.setItem(`chatUnreadCount_${currentUserId}`, String(safe));
//         } catch {
//           // ignore storage errors
//         }
//       }
//     },
//     [currentUserId]
//   );

//   const refreshChatBadgeCount = useCallback(async () => {
//     if (!currentUserId) {
//       setTotalMessageCount(0);
//       return;
//     }
//     try {
//       const res = await fetch(
//         `/baseApi/ChatRouter/conversations?userId=${encodeURIComponent(
//           String(currentUserId)
//         )}`,
//         { credentials: 'include' }
//       );
//       const data = await res.json();
//       if (res.ok) {
//         if (typeof data.totalUnreadCount === 'number') {
//           persistUnreadCount(data.totalUnreadCount);
//         } else if (Array.isArray(data.conversations)) {
//           const sum = data.conversations.reduce(
//             (acc, conv) => acc + getUnreadCountFromConv(conv, currentUserId),
//             0
//           );
//           persistUnreadCount(sum);
//         }
//       }
//     } catch {
//       // ignore badge refresh errors
//     }
//   }, [currentUserId, persistUnreadCount]);

//   useEffect(() => {
//     if (!currentUserId) {
//       setTotalMessageCount(0);
//       return;
//     }
//     try {
//       const cached = Number(localStorage.getItem(`chatUnreadCount_${currentUserId}`) || 0);
//       setTotalMessageCount(Math.max(0, cached));
//     } catch {
//       // ignore
//     }
//     refreshChatBadgeCount();

//     const interval = setInterval(() => {
//       if (document.visibilityState === 'visible') {
//         refreshChatBadgeCount();
//       }
//     }, 6000);

//     const handleUnreadUpdate = (event) => {
//       const detail = event?.detail || {};
//       if (detail.userId && String(detail.userId) !== String(currentUserId)) return;
//       if (typeof detail.totalUnreadCount === 'number') {
//         persistUnreadCount(detail.totalUnreadCount);
//       } else {
//         refreshChatBadgeCount();
//       }
//     };

//     const handleNotificationsReset = (event) => {
//       const detail = event?.detail || {};
//       if (detail.userId && String(detail.userId) !== String(currentUserId)) return;
//       persistUnreadCount(0);
//     };

//     const handleWindowFocus = () => {
//       if (document.visibilityState === 'visible') {
//         refreshChatBadgeCount();
//       }
//     };

//     window.addEventListener('chat:unread:updated', handleUnreadUpdate);
//     window.addEventListener('chat:notifications:reset', handleNotificationsReset);
//     window.addEventListener('focus', handleWindowFocus);
//     document.addEventListener('visibilitychange', handleWindowFocus);

//     return () => {
//       clearInterval(interval);
//       window.removeEventListener('chat:unread:updated', handleUnreadUpdate);
//       window.removeEventListener('chat:notifications:reset', handleNotificationsReset);
//       window.removeEventListener('focus', handleWindowFocus);
//       document.removeEventListener('visibilitychange', handleWindowFocus);
//     };
//   }, [currentUserId, refreshChatBadgeCount, persistUnreadCount]);

//   const getPostAuthorId = (post) => {
//     if (!post) return null;
//     if (typeof post.userId === 'object' && post.userId !== null) {
//       return post.userId._id || post.userId.id || null;
//     }
//     return post.userId || null;
//   };

//   const getPostAuthorName = (post) => {
//     if (!post) return 'Post Author';
//     if (typeof post.userId === 'object' && post.userId !== null) {
//       return (
//         post.userId.userName ||
//         post.userId.name ||
//         post.poster?.name ||
//         post.sector ||
//         'Post Author'
//       );
//     }
//     return post.poster?.name || post.poster?.userName || post.sector || 'Post Author';
//   };

//   const handleOpenMessage = (e, post, targetUser) => {
//     if (e) e.stopPropagation();
//     setOpenMenuPostKey(null);

//     if (!currentUserId) {
//       showToast('Please sign in to send messages.');
//       return;
//     }

//     const targetId =
//       typeof targetUser === 'object' && targetUser !== null
//         ? targetUser?._id || targetUser?.id || targetUser?.userId
//         : targetUser;

//     if (!targetId) {
//       showToast('Recipient account information is not available.');
//       return;
//     }
//     if (String(targetId) === String(currentUserId)) {
//       showToast('You cannot send a message to yourself.');
//       return;
//     }

//     const params = new URLSearchParams({
//       targetUserId: String(targetId),
//       targetName: String(targetUser?.name || getPostAuthorName(post) || 'User'),
//     });
//     if (targetUser?.role) params.set('targetRole', String(targetUser.role));
//     if (targetUser?.sector || post?.sector) {
//       params.set('targetSector', String(targetUser?.sector || post?.sector));
//     }
//     if (post?._id) params.set('postId', String(post._id));

//     navigate(`/chat?${params.toString()}`);
//   };

//   const formatTimeAgo = (dateString) => {
//     if (!dateString) return 'Just now';
//     const now = new Date();
//     const past = new Date(dateString);
//     const diffSec = Math.floor((now - past) / 1000);

//     if (diffSec < 60) return 'Just now';
//     const diffMin = Math.floor(diffSec / 60);
//     if (diffMin < 60) return `${diffMin}m`;
//     const diffHr = Math.floor(diffMin / 60);
//     if (diffHr < 24) return `${diffHr}h`;
//     const diffDay = Math.floor(diffHr / 24);
//     if (diffDay < 7) return `${diffDay}d`;
//     return past.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
//   };

//   const getStoryViewCount = (story) => {
//     if (!story) return 0;
//     if (Array.isArray(story.views)) return story.views.length;
//     if (typeof story.viewsCount === 'number') return story.viewsCount;
//     if (typeof story.views === 'number') return story.views;
//     return 0;
//   };

//   const getStoryLikeCount = (story) => {
//     if (!story) return 0;
//     if (Array.isArray(story.likes)) return story.likes.length;
//     if (typeof story.likesCount === 'number') return story.likesCount;
//     return 0;
//   };

//   const hasUserLikedStory = (story) => {
//     if (!story || !currentUserId) return false;
//     if (Array.isArray(story.likes)) {
//       return story.likes.some((id) => String(id?._id || id) === String(currentUserId));
//     }
//     return Boolean(story.likedByCurrentUser);
//   };

//   useEffect(() => {
//     const fetchHomeData = async () => {
//       try {
//         setLoading(true);

//         const [postRes, storyRes, sectorRes] = await Promise.all([
//           fetch('/baseApi/PostRouter/getall', { credentials: 'include' }),
//           fetch('/baseApi/PostRouter/stories/getall', { credentials: 'include' }),
//           fetch('/baseApi/SectorRouter/getsectors').catch(() => null)
//         ]);

//         const postData = await postRes.json();
//         const storyData = await storyRes.json();
//         const sectorData = sectorRes ? await sectorRes.json().catch(() => null) : null;

//         if (!postRes.ok) {
//           throw new Error(postData.message || 'Failed to load bulletins.');
//         }

//         setPosts(postData.posts || postData || []);
//         if (storyRes.ok) {
//           setStoriesList(storyData.stories || []);
//         }
//         if (sectorData && sectorData.sectors && sectorData.sectors.length > 0) {
//           setSectorsList(sectorData.sectors);
//         }
//       } catch (err) {
//         setErrorMessage(err.message || 'An unexpected error occurred.');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchHomeData();
//   }, []);

//   const resolveMediaUrl = (url) => {
//     if (!url) return '';
//     if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) return url;
//     return `http://localhost:5000${url.startsWith('/') ? '' : '/'}${url}`;
//   };

//   const isVideoUrl = (url) => {
//     if (!url) return false;
//     const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
//     return videoExtensions.some((ext) => url.toLowerCase().endsWith(ext)) || url.startsWith('data:video');
//   };

//   const getPostMediaItems = (post) => {
//     if (!post) return [];
//     if (Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0) {
//       return post.mediaUrls.filter(Boolean);
//     }
//     if (post.mediaUrl) {
//       return [post.mediaUrl];
//     }
//     return [];
//   };

//   const openPostLightbox = (post, startIndex = 0) => {
//     const rawItems = getPostMediaItems(post);
//     if (rawItems.length === 0) return;
//     setLightboxMedia({
//       items: rawItems.map((u) => resolveMediaUrl(u)),
//       activeIndex: Math.min(Math.max(0, startIndex), rawItems.length - 1),
//       title: post.title,
//       post
//     });
//   };

//   const isPostDownloadAllowed = (post) => {
//     if (!post) return true;
//     if (typeof post.allowDownload === 'boolean') return post.allowDownload;
//     if (typeof post.disableDownload === 'boolean') return !post.disableDownload;
//     return true;
//   };

//   const getDownloadFileName = (post, mediaUrl, index = 0) => {
//     const cleanPath = (mediaUrl || '').split('?')[0];
//     const extMatch = cleanPath.match(/\.(mp4|webm|ogg|mov|jpg|jpeg|png|gif|webp)$/i);
//     const fallbackExt = isVideoUrl(mediaUrl) ? '.mp4' : '.jpg';
//     const ext = extMatch ? extMatch[0].toLowerCase() : fallbackExt;

//     const slug = (post?.title || 'bati-city-media')
//       .toLowerCase()
//       .replace(/[^a-z0-9]+/g, '-')
//       .replace(/^-|-$/g, '')
//       .slice(0, 40);

//     const suffix = index > 0 ? `-${index + 1}` : '';
//     return `${slug || 'bati-city-media'}${suffix}${ext}`;
//   };

//   const handleDownloadMedia = async (e, post, specificUrl = null, index = 0) => {
//     e.stopPropagation();
//     setOpenMenuPostKey(null);
//     const targetUrl = specificUrl || getPostMediaItems(post)[index] || post?.mediaUrl;
//     if (!post || !targetUrl) return;

//     if (!isPostDownloadAllowed(post)) {
//       showToast('The poster disabled downloading for this media.');
//       return;
//     }

//     const fullUrl = resolveMediaUrl(targetUrl);
//     const fileName = getDownloadFileName(post, targetUrl, index);

//     try {
//       setDownloadingPostId(post._id);
//       const response = await fetch(fullUrl);
//       if (!response.ok) throw new Error('Network response failed');

//       const blob = await response.blob();
//       const blobUrl = window.URL.createObjectURL(blob);
//       const link = document.createElement('a');
//       link.href = blobUrl;
//       link.download = fileName;
//       document.body.appendChild(link);
//       link.click();
//       link.remove();
//       window.URL.revokeObjectURL(blobUrl);
//       showToast('Download started!');
//     } catch {
//       const link = document.createElement('a');
//       link.href = fullUrl;
//       link.download = fileName;
//       link.target = '_blank';
//       link.rel = 'noopener noreferrer';
//       document.body.appendChild(link);
//       link.click();
//       link.remove();
//       showToast('Opening file download...');
//     } finally {
//       setDownloadingPostId(null);
//     }
//   };

//   const handleCopySpecificPostLink = (e, post) => {
//     e.stopPropagation();
//     setOpenMenuPostKey(null);
//     const url = `${window.location.origin}/?post=${post._id}`;
//     navigator.clipboard.writeText(url);
//     showToast('Post link copied to clipboard!');
//   };

//   const handleTogglePostDownloadPermission = async (e, post) => {
//     e.stopPropagation();
//     setOpenMenuPostKey(null);
//     const authorId = getPostAuthorId(post);
//     const canManage =
//       isSuperAdmin || (currentUserId && authorId && String(authorId) === String(currentUserId));

//     if (!canManage) {
//       showToast('Only the poster or superadmin can change download settings.');
//       return;
//     }

//     const nextAllowDownload = !isPostDownloadAllowed(post);

//     setPosts((prev) =>
//       prev.map((p) =>
//         p._id === post._id
//           ? { ...p, allowDownload: nextAllowDownload, disableDownload: !nextAllowDownload }
//           : p
//       )
//     );

//     try {
//       const res = await fetch(`/baseApi/PostRouter/update/${post._id}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({ allowDownload: nextAllowDownload })
//       });

//       if (res.ok) {
//         const data = await res.json().catch(() => ({}));
//         if (data.post) {
//           setPosts((prev) => prev.map((p) => (p._id === post._id ? data.post : p)));
//         }
//       }
//       showToast(
//         nextAllowDownload
//           ? 'Downloads enabled for this post.'
//           : 'Downloads disabled for this post.'
//       );
//     } catch {
//       showToast(
//         nextAllowDownload
//           ? 'Downloads enabled for this post.'
//           : 'Downloads disabled for this post.'
//       );
//     }
//   };

//   const handlePostFileChange = (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     setPostFormData((prev) => ({ ...prev, mediaFile: file }));
//     setPostMediaPreview({
//       url: URL.createObjectURL(file),
//       type: file.type,
//       name: file.name
//     });
//   };

//   const handleCreatePostSubmit = async (e) => {
//     e.preventDefault();
//     if (!isOfficerOrAdmin) {
//       showToast('Only designated municipal officers or Kentiba can publish posts.');
//       return;
//     }
//     if (!postFormData.title.trim() || !postFormData.content.trim()) {
//       showToast('Please enter both a title and content.');
//       return;
//     }

//     try {
//       setIsSubmittingPost(true);
//       const formData = new FormData();
//       formData.append('title', postFormData.title.trim());
//       formData.append('sector', isSuperAdmin ? postFormData.sector : userSector);
//       formData.append('category', postFormData.category);
//       formData.append('priority', postFormData.priority);
//       formData.append('content', postFormData.content.trim());
//       formData.append('allowDownload', String(postFormData.allowDownload));
//       formData.append('userId', currentUserId);

//       if (postFormData.mediaFile) {
//         formData.append('media', postFormData.mediaFile);
//       }

//       const res = await fetch('/baseApi/PostRouter/create', {
//         method: 'POST',
//         body: formData,
//         credentials: 'include'
//       });

//       const data = await res.json().catch(() => ({}));
//       if (res.ok && (data.post || data._id)) {
//         const createdPost = data.post || data;
//         const normalizedPost = {
//           allowDownload: postFormData.allowDownload,
//           ...createdPost
//         };
//         setPosts((prev) => [normalizedPost, ...prev]);
//         setIsCreatePostOpen(false);
//         setPostFormData({
//           title: '',
//           sector: userSector,
//           category: 'announcement',
//           priority: 'normal',
//           content: '',
//           allowDownload: true,
//           mediaFile: null
//         });
//         setPostMediaPreview(null);
//         showToast('Bulletin published!');
//       } else {
//         showToast(data.message || 'Failed to publish post.');
//       }
//     } catch {
//       showToast('Unable to publish post. Please try again.');
//     } finally {
//       setIsSubmittingPost(false);
//     }
//   };

//   const getStoryMediaItems = (story) => {
//     if (!story) return [];
//     if (story.mediaUrls && story.mediaUrls.length > 0) return story.mediaUrls;
//     if (story.mediaUrl) return [story.mediaUrl];
//     return [];
//   };

//   const getSectorBadgeContent = (postOrSectorName, fallbackPost = null) => {
//     const sectorName =
//       typeof postOrSectorName === 'string'
//         ? postOrSectorName
//         : postOrSectorName?.sector || 'Bati City Administration';
//     const postObj = typeof postOrSectorName === 'object' ? postOrSectorName : fallbackPost;

//     const matchedSector = sectorsList?.find((s) => s.name === sectorName);
//     const logoUrl = postObj?.sectorAvatar || matchedSector?.avatar || matchedSector?.logo;

//     if (logoUrl) {
//       return (
//         <img
//           src={resolveMediaUrl(logoUrl)}
//           alt={sectorName}
//           className="w-full h-full object-cover rounded-full"
//         />
//       );
//     }

//     if (matchedSector?.icon) {
//       return <span className="text-sm leading-none">{matchedSector.icon}</span>;
//     }

//     const words = sectorName
//       .replace(/[()]/g, '')
//       .split(/\s+/)
//       .filter((w) => !['of', 'the', 'and'].includes(w.toLowerCase()));

//     const initials = words
//       .slice(0, 2)
//       .map((w) => w[0]?.toUpperCase() || '')
//       .join('');

//     return <span className="text-xs font-black tracking-tight">{initials || 'BT'}</span>;
//   };

//   const handleOpenSectorArchive = (e, post) => {
//     e.stopPropagation();
//     const sectorName = post.sector || 'Bati City Administration';
//     setActiveSectorArchive({
//       sectorName,
//       clickedPostId: post._id,
//       samplePost: post
//     });
//   };

//   const handleExitSectorArchive = () => {
//     setActiveSectorArchive(null);
//   };

//   const handleOpenStory = async (idx) => {
//     setActiveStoryIndex(idx);
//     setActiveSlideIndex(0);
//     setStoryProgress(0);

//     const story = storiesList[idx];
//     if (!story?._id) return;

//     const alreadyWatchedLocally = watchedStoryIds.includes(story._id);
//     if (!alreadyWatchedLocally) {
//       const updatedWatched = [...watchedStoryIds, story._id];
//       setWatchedStoryIds(updatedWatched);
//       try {
//         localStorage.setItem(watchedStorageKey, JSON.stringify(updatedWatched));
//       } catch (e) { }

//       setStoriesList((prev) =>
//         prev.map((s) => {
//           if (s._id !== story._id) return s;
//           if (Array.isArray(s.views)) {
//             const viewerKey = currentUserId || 'guest';
//             const exists = s.views.some(
//               (v) => String(v?.userId || v?._id || v) === String(viewerKey)
//             );
//             return exists
//               ? s
//               : {
//                 ...s,
//                 views: [
//                   ...s.views,
//                   currentUserId ? { userId: currentUserId } : { viewer: 'guest' }
//                 ]
//               };
//           }
//           if (typeof s.viewsCount === 'number') {
//             return { ...s, viewsCount: s.viewsCount + 1 };
//           }
//           if (typeof s.views === 'number') {
//             return { ...s, views: s.views + 1 };
//           }
//           return { ...s, viewsCount: 1 };
//         })
//       );
//     }

//     try {
//       const res = await fetch(`/baseApi/PostRouter/stories/view/${story._id}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({ userId: currentUserId || null })
//       });
//       const data = await res.json().catch(() => ({}));
//       if (res.ok) {
//         setStoriesList((prev) =>
//           prev.map((s) => {
//             if (s._id !== story._id) return s;
//             if (data.story) return { ...s, ...data.story };
//             if (Array.isArray(data.views)) return { ...s, views: data.views };
//             if (typeof data.viewsCount === 'number') return { ...s, viewsCount: data.viewsCount };
//             if (typeof data.views === 'number') return { ...s, views: data.views };
//             return s;
//           })
//         );
//       }
//     } catch (err) { }
//   };

//   const handleLikeStory = async (storyId) => {
//     if (!currentUserId) {
//       showToast('Please sign in to like stories.');
//       return;
//     }

//     const viewerStr = String(currentUserId);

//     setStoriesList((prev) =>
//       prev.map((s) => {
//         if (s._id !== storyId) return s;
//         if (Array.isArray(s.likes)) {
//           const hasLiked = s.likes.some((id) => String(id?._id || id) === viewerStr);
//           return {
//             ...s,
//             likes: hasLiked
//               ? s.likes.filter((id) => String(id?._id || id) !== viewerStr)
//               : [...s.likes, currentUserId]
//           };
//         }
//         const currentlyLiked = Boolean(s.likedByCurrentUser);
//         const currentCount = typeof s.likesCount === 'number' ? s.likesCount : 0;
//         return {
//           ...s,
//           likedByCurrentUser: !currentlyLiked,
//           likesCount: currentlyLiked ? Math.max(0, currentCount - 1) : currentCount + 1
//         };
//       })
//     );

//     try {
//       const res = await fetch(`/baseApi/PostRouter/stories/like/${storyId}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({ userId: currentUserId })
//       });
//       const data = await res.json().catch(() => ({}));
//       if (res.ok) {
//         setStoriesList((prev) =>
//           prev.map((s) => {
//             if (s._id !== storyId) return s;
//             if (data.story) return { ...s, ...data.story };
//             if (Array.isArray(data.likes)) return { ...s, likes: data.likes };
//             if (typeof data.likesCount === 'number') {
//               return {
//                 ...s,
//                 likesCount: data.likesCount,
//                 likedByCurrentUser:
//                   typeof data.liked === 'boolean' ? data.liked : s.likedByCurrentUser
//               };
//             }
//             return s;
//           })
//         );
//       }
//     } catch (err) { }
//   };

//   const handleNextSlideOrStory = () => {
//     if (activeStoryIndex === null) return;
//     const currentStory = storiesList[activeStoryIndex];
//     const mediaItems = getStoryMediaItems(currentStory);

//     if (activeSlideIndex < mediaItems.length - 1) {
//       setActiveSlideIndex((prev) => prev + 1);
//       setStoryProgress(0);
//     } else if (activeStoryIndex < storiesList.length - 1) {
//       handleOpenStory(activeStoryIndex + 1);
//     } else {
//       setActiveStoryIndex(null);
//     }
//   };

//   const handlePrevSlideOrStory = () => {
//     if (activeStoryIndex === null) return;
//     if (activeSlideIndex > 0) {
//       setActiveSlideIndex((prev) => prev - 1);
//       setStoryProgress(0);
//     } else if (activeStoryIndex > 0) {
//       handleOpenStory(activeStoryIndex - 1);
//     }
//   };

//   useEffect(() => {
//     let timer;
//     let progressInterval;

//     if (activeStoryIndex !== null && storiesList.length > 0) {
//       setStoryProgress(0);
//       const duration = 8000;
//       const intervalTime = 80;
//       const increment = (intervalTime / duration) * 100;

//       progressInterval = setInterval(() => {
//         setStoryProgress((prev) => (prev >= 100 ? 100 : prev + increment));
//       }, intervalTime);

//       timer = setTimeout(() => {
//         handleNextSlideOrStory();
//       }, duration);
//     }

//     return () => {
//       clearTimeout(timer);
//       clearInterval(progressInterval);
//     };
//   }, [activeStoryIndex, activeSlideIndex, storiesList.length]);

//   const togglePostComments = (postId) => {
//     setCommentInput('');
//     setOpenCommentsPostId((prev) => (prev === postId ? null : postId));
//   };

//   const toggleExpandPost = (postId) => {
//     setExpandedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
//   };

//   const handleLike = async (postId) => {
//     if (!currentUser) {
//       showToast('Please sign in to react to bulletins.');
//       return;
//     }

//     setPosts((prev) =>
//       prev.map((p) => {
//         if (p._id !== postId) return p;
//         const likes = p.likes || [];
//         const dislikes = p.dislikes || [];
//         const hasLiked = likes.includes(currentUserId);
//         const hasDisliked = dislikes.includes(currentUserId);

//         return {
//           ...p,
//           likes: hasLiked ? likes.filter((id) => id !== currentUserId) : [...likes, currentUserId],
//           dislikes: hasDisliked ? dislikes.filter((id) => id !== currentUserId) : dislikes
//         };
//       })
//     );

//     try {
//       const res = await fetch(`/baseApi/PostRouter/like/${postId}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({ userId: currentUserId })
//       });
//       const data = await res.json();
//       if (res.ok) {
//         setPosts((prev) =>
//           prev.map((p) => (p._id === postId ? { ...p, likes: data.likes, dislikes: data.dislikes } : p))
//         );
//       }
//     } catch (err) { }
//   };

//   const triggerDoubleTapLike = (post) => {
//     setHeartBurstPostId(post._id);
//     setTimeout(() => setHeartBurstPostId((prev) => (prev === post._id ? null : prev)), 650);
//     if (!post.likes?.includes(currentUserId)) {
//       handleLike(post._id);
//     }
//   };

//   const handleDislike = async (postId) => {
//     if (!currentUser) {
//       showToast('Please sign in to react to bulletins.');
//       return;
//     }

//     setPosts((prev) =>
//       prev.map((p) => {
//         if (p._id !== postId) return p;
//         const likes = p.likes || [];
//         const dislikes = p.dislikes || [];
//         const hasLiked = likes.includes(currentUserId);
//         const hasDisliked = dislikes.includes(currentUserId);

//         return {
//           ...p,
//           dislikes: hasDisliked ? dislikes.filter((id) => id !== currentUserId) : [...dislikes, currentUserId],
//           likes: hasLiked ? likes.filter((id) => id !== currentUserId) : likes
//         };
//       })
//     );

//     try {
//       const res = await fetch(`/baseApi/PostRouter/dislike/${postId}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({ userId: currentUserId })
//       });
//       const data = await res.json();
//       if (res.ok) {
//         setPosts((prev) =>
//           prev.map((p) => (p._id === postId ? { ...p, likes: data.likes, dislikes: data.dislikes } : p))
//         );
//       }
//     } catch (err) { }
//   };

//   /**
//    * Opens the native device share sheet immediately (no network delay before gesture),
//    * and updates the share count in the background.
//    */
//   const handleShareClick = async (post) => {
//     const shareUrl = `${window.location.origin}/?post=${post._id}`;
//     const sharePayload = {
//       title: post.title,
//       text: `${post.title} - Official Announcement from ${post.sector || 'Bati City Administration'}`,
//       url: shareUrl
//     };

//     // Fire share counter increment in the background so it never blocks navigator.share
//     fetch(`/baseApi/PostRouter/share/${post._id}`, {
//       method: 'PUT',
//       headers: { 'Content-Type': 'application/json' }
//     })
//       .then((res) => (res.ok ? res.json() : null))
//       .then((data) => {
//         if (data && data.sharesCount !== undefined) {
//           setPosts((prev) =>
//             prev.map((p) => (p._id === post._id ? { ...p, sharesCount: data.sharesCount } : p))
//           );
//         }
//       })
//       .catch(() => { });

//     if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
//       try {
//         await navigator.share(sharePayload);
//         return;
//       } catch (err) {
//         // User cancelled native share sheet — do not pop fallback modal
//         if (err?.name === 'AbortError') return;
//       }
//     }

//     // Fallback modal for desktop browsers without Web Share API
//     setSharePostItem(post);
//     setLinkCopied(false);
//   };

//   const copyPostUrlToClipboard = () => {
//     const url = `${window.location.origin}/?post=${sharePostItem?._id || ''}`;
//     navigator.clipboard.writeText(url);
//     setLinkCopied(true);
//     showToast('Bulletin link copied to clipboard!');
//     setTimeout(() => setLinkCopied(false), 2500);
//   };

//   const handleAddComment = async (e, postId) => {
//     e.preventDefault();
//     if (!currentUser) {
//       showToast('Please sign in to leave a comment.');
//       return;
//     }
//     if (!commentInput.trim()) return;

//     const newCommentTemp = {
//       _id: 'temp-' + Date.now(),
//       userId: currentUserId,
//       userName: currentUserName,
//       userRole: currentUserRole,
//       text: commentInput.trim(),
//       likes: [],
//       createdAt: new Date().toISOString()
//     };

//     setPosts((prev) =>
//       prev.map((p) =>
//         p._id === postId ? { ...p, comments: [...(p.comments || []), newCommentTemp] } : p
//       )
//     );
//     const typedText = commentInput.trim();
//     setCommentInput('');

//     try {
//       const res = await fetch(`/baseApi/PostRouter/comment/${postId}`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({
//           userId: currentUserId,
//           userName: currentUserName,
//           userRole: currentUserRole,
//           text: typedText
//         })
//       });
//       const data = await res.json();

//       if (res.ok && data.comments) {
//         setPosts((prev) =>
//           prev.map((p) => (p._id === postId ? { ...p, comments: data.comments } : p))
//         );
//       }
//     } catch (err) { }
//   };

//   const handleLikeComment = async (postId, commentId) => {
//     if (!currentUserId) {
//       showToast('Please sign in to like a comment.');
//       return;
//     }

//     const viewerStr = String(currentUserId);

//     setPosts((prev) =>
//       prev.map((p) => {
//         if (p._id !== postId) return p;
//         return {
//           ...p,
//           comments: (p.comments || []).map((c) => {
//             if (String(c._id) !== String(commentId)) return c;
//             const currentLikes = Array.isArray(c.likes) ? c.likes : [];
//             const alreadyLiked = currentLikes.some(
//               (id) => String(id?._id || id) === viewerStr
//             );
//             return {
//               ...c,
//               likes: alreadyLiked
//                 ? currentLikes.filter((id) => String(id?._id || id) !== viewerStr)
//                 : [...currentLikes, currentUserId]
//             };
//           })
//         };
//       })
//     );

//     try {
//       const res = await fetch(`/baseApi/PostRouter/comment/like/${postId}/${commentId}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({ userId: currentUserId })
//       });
//       const data = await res.json().catch(() => ({}));
//       if (res.ok && data.comments) {
//         setPosts((prev) =>
//           prev.map((p) => (p._id === postId ? { ...p, comments: data.comments } : p))
//         );
//       }
//     } catch (err) { }
//   };

//   const handleDeleteComment = async (postId, commentId) => {
//     setPosts((prev) =>
//       prev.map((p) =>
//         p._id === postId
//           ? { ...p, comments: (p.comments || []).filter((c) => c._id !== commentId) }
//           : p
//       )
//     );

//     try {
//       const res = await fetch(`/baseApi/PostRouter/comment/${postId}/${commentId}`, {
//         method: 'DELETE',
//         credentials: 'include'
//       });
//       const data = await res.json();
//       if (res.ok && data.comments) {
//         setPosts((prev) =>
//           prev.map((p) => (p._id === postId ? { ...p, comments: data.comments } : p))
//         );
//         showToast('Comment deleted.');
//       }
//     } catch (err) { }
//   };

//   const handleStoryFilesChange = (e) => {
//     const selectedFiles = Array.from(e.target.files || []);
//     if (selectedFiles.length === 0) return;

//     const combinedFiles = [...storyFormData.mediaFiles, ...selectedFiles].slice(0, 10);
//     setStoryFormData({ ...storyFormData, mediaFiles: combinedFiles });

//     const newPreviews = combinedFiles.map((file) => ({
//       url: URL.createObjectURL(file),
//       type: file.type,
//       name: file.name
//     }));
//     setStoryMediaPreviews(newPreviews);
//   };

//   const handleRemoveStoryFile = (indexToRemove) => {
//     const updatedFiles = storyFormData.mediaFiles.filter((_, i) => i !== indexToRemove);
//     const updatedPreviews = storyMediaPreviews.filter((_, i) => i !== indexToRemove);
//     setStoryFormData({ ...storyFormData, mediaFiles: updatedFiles });
//     setStoryMediaPreviews(updatedPreviews);
//   };

//   const handleCreateStorySubmit = async (e) => {
//     e.preventDefault();
//     if (!isOfficerOrAdmin) {
//       showToast('Only designated municipal officers or Kentiba can publish stories.');
//       return;
//     }
//     if (!storyFormData.title || !storyFormData.content) {
//       showToast('Please provide both title and content.');
//       return;
//     }

//     try {
//       setIsSubmittingStory(true);
//       const formData = new FormData();
//       formData.append('title', storyFormData.title);
//       formData.append('sector', isSuperAdmin ? storyFormData.sector : userSector);
//       formData.append('badge', storyFormData.badge);
//       formData.append('content', storyFormData.content);
//       formData.append('userId', currentUserId);

//       storyFormData.mediaFiles.forEach((file) => {
//         formData.append('media', file);
//       });

//       const res = await fetch('/baseApi/PostRouter/stories/create', {
//         method: 'POST',
//         body: formData,
//         credentials: 'include'
//       });

//       const data = await res.json();
//       if (res.ok && data.story) {
//         setStoriesList((prev) => {
//           const filtered = prev.filter((s) => String(s.userId) !== String(currentUserId));
//           return [data.story, ...filtered];
//         });
//         setIsCreateStoryOpen(false);
//         setStoryFormData({
//           title: '',
//           sector: userSector,
//           badge: 'URGENT BRIEFING',
//           content: '',
//           mediaFiles: []
//         });
//         setStoryMediaPreviews([]);
//         showToast('24-Hour story published successfully!');
//       } else {
//         showToast(data.message || 'Failed to publish story.');
//       }
//     } catch (err) {
//     } finally {
//       setIsSubmittingStory(false);
//     }
//   };

//   const handleDeleteStory = (story, e) => {
//     if (e) e.stopPropagation();
//     if (String(story.userId) !== String(currentUserId) && !isSuperAdmin) {
//       showToast('Unauthorized to delete this story.');
//       return;
//     }

//     setStoryToDelete(story);
//     setShowDeleteModal(true);
//   };

//   const confirmDeleteStory = async () => {
//     if (!storyToDelete) return;

//     try {
//       const res = await fetch(`/baseApi/PostRouter/stories/delete/${storyToDelete._id}`, {
//         method: 'DELETE',
//         credentials: 'include'
//       });
//       const data = await res.json().catch(() => ({}));

//       if (res.ok) {
//         setStoriesList((prev) => prev.filter((s) => String(s._id) !== String(storyToDelete._id)));
//         if (activeStory && String(activeStory._id) === String(storyToDelete._id)) {
//           setActiveStoryIndex(null);
//         }
//         showToast('Story deleted successfully.');
//         setShowDeleteModal(false);
//         setStoryToDelete(null);
//       } else {
//         showToast(data.message || 'Failed to delete story. Please try again.');
//       }
//     } catch (err) {
//       showToast('Unable to delete story. Please check your connection and try again.');
//     }
//   };

//   const urgentPost = useMemo(() => {
//     return posts.find((p) => p.priority === 'urgent') || posts[0] || null;
//   }, [posts]);

//   const filteredPosts = useMemo(() => {
//     return posts
//       .filter((post) => {
//         if (onlySaved && !savedPostIds.includes(String(post._id))) return false;

//         const matchesSearch =
//           post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//           post.sector?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//           post.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//           post.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

//         const matchesSector = activeSector === 'all' || post.sector === activeSector;
//         const matchesCategory = activeCategory === 'all' || post.category === activeCategory;

//         return matchesSearch && matchesSector && matchesCategory;
//       })
//       .sort((a, b) => {
//         if (sortBy === 'popular') {
//           const aEng = (a.likes?.length || 0) + (a.comments?.length || 0) + (a.sharesCount || 0);
//           const bEng = (b.likes?.length || 0) + (b.comments?.length || 0) + (b.sharesCount || 0);
//           return bEng - aEng;
//         }
//         return new Date(b.createdAt) - new Date(a.createdAt);
//       });
//   }, [posts, searchQuery, activeSector, activeCategory, sortBy, onlySaved, savedPostIds]);

//   const latestPerSectorPosts = useMemo(() => {
//     if (onlySaved) return filteredPosts;
//     const seenSectors = new Set();
//     return filteredPosts.filter((post) => {
//       const sectorKey = (post.sector || 'Bati City Administration').trim().toLowerCase();
//       if (seenSectors.has(sectorKey)) return false;
//       seenSectors.add(sectorKey);
//       return true;
//     });
//   }, [filteredPosts, onlySaved]);

//   const sectorArchivePosts = useMemo(() => {
//     if (!activeSectorArchive) return [];
//     const matching = posts.filter(
//       (p) => (p.sector || 'Bati City Administration') === activeSectorArchive.sectorName
//     );
//     const clicked = matching.find((p) => p._id === activeSectorArchive.clickedPostId);
//     const others = matching.filter((p) => p._id !== activeSectorArchive.clickedPostId);
//     return clicked ? [clicked, ...others] : matching;
//   }, [activeSectorArchive, posts]);

//   const sectorArchiveStories = useMemo(() => {
//     if (!activeSectorArchive) return [];
//     return storiesList.filter(
//       (s) => (s.sector || 'Bati City Administration') === activeSectorArchive.sectorName
//     );
//   }, [activeSectorArchive, storiesList]);

//   const myArchivedStories = storiesList.filter(
//     (story) => story.userId && String(story.userId) === String(currentUserId)
//   );

//   const scrollToPost = (postId) => {
//     const el = document.getElementById(`post-${postId}`);
//     if (el) {
//       el.scrollIntoView({ behavior: 'smooth', block: 'center' });
//     }
//   };

//   const renderPostCard = (post, options = {}) => {
//     const { keyPrefix = '', enableSectorClick = true, domId = null } = options;
//     const menuKey = `${keyPrefix}${post._id}`;
//     const authorId = getPostAuthorId(post);
//     const authorName = getPostAuthorName(post);
//     const isPostAuthor = Boolean(currentUserId && authorId && String(authorId) === String(currentUserId));
//     const canMessageAuthor = Boolean(currentUserId && authorId && !isPostAuthor);

//     const isLiked = post.likes?.includes(currentUserId);
//     const isDisliked = post.dislikes?.includes(currentUserId);
//     const isSaved = savedPostIds.includes(String(post._id));
//     const isCommentsOpen = openCommentsPostId === post._id;
//     const isMenuOpen = openMenuPostKey === menuKey;
//     const isExpanded = !!expandedPosts[post._id];
//     const isLongText = (post.content?.length || 0) > 260;
//     const downloadAllowed = isPostDownloadAllowed(post);
//     const canManageDownload = isSuperAdmin || isPostAuthor;
//     const postMediaList = getPostMediaItems(post);

//     return (
//       <article
//         id={domId || undefined}
//         key={menuKey}
//         className="bg-slate-900 border border-slate-800 rounded-2xl shadow-lg overflow-hidden"
//       >
//         <div className="p-4 pb-2.5 flex items-start justify-between gap-3 relative">
//           <div className="flex items-center gap-3">
//             <button
//               type="button"
//               title={
//                 enableSectorClick
//                   ? `Open ${post.sector || 'Bati City Administration'} profile & posts archive`
//                   : post.sector || 'Bati City Administration'
//               }
//               onClick={enableSectorClick ? (e) => handleOpenSectorArchive(e, post) : undefined}
//               className={`w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 flex items-center justify-center text-sm font-black text-white flex-shrink-0 shadow overflow-hidden transition ${enableSectorClick
//                 ? 'hover:ring-2 hover:ring-indigo-400 cursor-pointer'
//                 : 'cursor-default'
//                 }`}
//             >
//               {getSectorBadgeContent(post)}
//             </button>
//             <div>
//               <div className="flex items-center gap-1.5 flex-wrap">
//                 <span className="text-sm font-bold text-white leading-snug">
//                   {post.sector || 'Bati City Administration'}
//                 </span>
//                 <HiCheckBadge className="w-4 h-4 text-sky-400 flex-shrink-0" />
//               </div>
//               <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
//                 <span>{formatTimeAgo(post.createdAt)}</span>
//                 <span>•</span>
//                 <span className="text-indigo-400 font-medium capitalize">
//                   {post.category || 'Official Bulletin'}
//                 </span>
//               </div>
//             </div>
//           </div>

//           <div className="flex items-center gap-1.5">
//             {canMessageAuthor && (
//               <button
//                 type="button"
//                 onClick={(e) =>
//                   handleOpenMessage(e, post, {
//                     _id: authorId,
//                     name: authorName,
//                     sector: post.sector
//                   })
//                 }
//                 title={`Message ${authorName}`}
//                 className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-[11px] font-semibold transition cursor-pointer"
//               >
//                 <HiChatBubbleLeftRight className="w-3.5 h-3.5" />
//                 <span>Message</span>
//               </button>
//             )}

//             <button
//               type="button"
//               onClick={(e) => toggleSavePost(e, post._id)}
//               title={isSaved ? 'Remove bookmark' : 'Save bulletin'}
//               aria-label={isSaved ? 'Remove bookmark' : 'Save bulletin'}
//               className={`w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer ${isSaved
//                 ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
//                 : 'bg-slate-800/70 border-slate-700/60 text-slate-300 hover:text-white'
//                 }`}
//             >
//               {isSaved ? (
//                 <HiBookmark className="w-4 h-4" />
//               ) : (
//                 <HiOutlineBookmark className="w-4 h-4" />
//               )}
//             </button>

//             {post.priority === 'urgent' && (
//               <span className="px-2.5 py-0.5 bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[10px] font-bold rounded-full">
//                 Urgent
//               </span>
//             )}

//             <div className="relative" onClick={(e) => e.stopPropagation()}>
//               <button
//                 type="button"
//                 aria-label="Post options"
//                 onClick={() => setOpenMenuPostKey(isMenuOpen ? null : menuKey)}
//                 className="group w-9 h-9 rounded-full bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-600 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
//               >
//                 <HiEllipsisVertical className="w-6 h-6 stroke-[2.2]" />
//               </button>

//               {isMenuOpen && (
//                 <div className="absolute right-0 mt-1.5 w-52 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl py-1.5 z-30 text-xs">
//                   <button
//                     type="button"
//                     onClick={(e) => toggleSavePost(e, post._id)}
//                     className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
//                   >
//                     {isSaved ? (
//                       <HiBookmark className="w-4 h-4 text-amber-400 flex-shrink-0" />
//                     ) : (
//                       <HiOutlineBookmark className="w-4 h-4 text-amber-400 flex-shrink-0" />
//                     )}
//                     <span>{isSaved ? 'Remove Saved Post' : 'Save Bulletin'}</span>
//                   </button>

//                   {canMessageAuthor && (
//                     <button
//                       type="button"
//                       onClick={(e) =>
//                         handleOpenMessage(e, post, {
//                           _id: authorId,
//                           name: authorName,
//                           sector: post.sector
//                         })
//                       }
//                       className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
//                     >
//                       <HiChatBubbleLeftRight className="w-4 h-4 text-indigo-400 flex-shrink-0" />
//                       <span>Message Poster</span>
//                     </button>
//                   )}

//                   {postMediaList.length > 0 && (
//                     downloadAllowed ? (
//                       <button
//                         type="button"
//                         onClick={(e) => handleDownloadMedia(e, post, postMediaList[0], 0)}
//                         disabled={downloadingPostId === post._id}
//                         className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
//                       >
//                         <HiArrowDownTray className="w-4 h-4 text-indigo-400 flex-shrink-0" />
//                         <span>
//                           {downloadingPostId === post._id
//                             ? 'Downloading...'
//                             : `Download ${isVideoUrl(postMediaList[0]) ? 'Video' : 'Photo'}`}
//                         </span>
//                       </button>
//                     ) : (
//                       <div className="w-full px-3.5 py-2 text-amber-300/80 flex items-center gap-2 text-[11px]">
//                         <HiLockClosed className="w-4 h-4 flex-shrink-0" />
//                         <span>Download disabled by poster</span>
//                       </div>
//                     )
//                   )}

//                   <button
//                     type="button"
//                     onClick={(e) => handleCopySpecificPostLink(e, post)}
//                     className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
//                   >
//                     <HiLink className="w-4 h-4 text-sky-400 flex-shrink-0" />
//                     <span>Copy Post Link</span>
//                   </button>

//                   {postMediaList.length > 0 && canManageDownload && (
//                     <button
//                       type="button"
//                       onClick={(e) => handleTogglePostDownloadPermission(e, post)}
//                       className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium border-t border-slate-800/80 mt-1 pt-2 transition cursor-pointer"
//                     >
//                       <HiLockClosed className="w-4 h-4 text-amber-400 flex-shrink-0" />
//                       <span>
//                         {downloadAllowed ? 'Disable Media Download' : 'Allow Media Download'}
//                       </span>
//                     </button>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         <div className="px-4 pb-3 space-y-1.5">
//           <h2 className="text-[15px] font-extrabold text-white leading-snug">
//             {post.title}
//           </h2>

//           <p className="text-[13.5px] text-slate-200 leading-relaxed whitespace-pre-line">
//             {isLongText && !isExpanded
//               ? `${post.content.slice(0, 260)}...`
//               : post.content}
//             {isLongText && (
//               <button
//                 onClick={() => toggleExpandPost(post._id)}
//                 className="ml-1.5 text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
//               >
//                 {isExpanded ? 'See less' : 'See more'}
//               </button>
//             )}
//           </p>
//         </div>

//         {postMediaList.length === 1 && (
//           <div className="relative w-full bg-slate-950 border-y border-slate-800/80">
//             {heartBurstPostId === post._id && (
//               <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
//                 <HiHeart className="w-16 h-16 text-rose-500 drop-shadow-2xl animate-ping" />
//               </div>
//             )}

//             {isVideoUrl(postMediaList[0]) ? (
//               <FeedVideoPlayer
//                 src={resolveMediaUrl(postMediaList[0])}
//                 downloadAllowed={downloadAllowed}
//                 isGlobalMuted={isFeedVideoMuted}
//                 onToggleMute={() => setIsFeedVideoMuted((m) => !m)}
//                 onOpenLightbox={() => openPostLightbox(post, 0)}
//                 onDoubleTapLike={() => triggerDoubleTapLike(post)}
//               />
//             ) : (
//               <img
//                 src={resolveMediaUrl(postMediaList[0])}
//                 alt={post.title}
//                 onContextMenu={!downloadAllowed ? (e) => e.preventDefault() : undefined}
//                 draggable={downloadAllowed}
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   const now = Date.now();
//                   const prevTap = lastImageTapRef.current[post._id] || 0;
//                   if (now - prevTap < 280) {
//                     lastImageTapRef.current[post._id] = 0;
//                     triggerDoubleTapLike(post);
//                     return;
//                   }
//                   lastImageTapRef.current[post._id] = now;
//                   openPostLightbox(post, 0);
//                 }}
//                 className="w-full max-h-[300px] object-cover cursor-zoom-in"
//               />
//             )}
//           </div>
//         )}

//         {postMediaList.length > 1 && (
//           <div className="w-full bg-slate-950 border-y border-slate-800/80 p-1">
//             <div className="grid grid-cols-2 gap-1">
//               {postMediaList.slice(0, 4).map((mediaUrl, idx) => {
//                 const remainingCount = postMediaList.length - 4;
//                 const isLastVisibleWithMore = idx === 3 && remainingCount > 0;
//                 const spansFullRow = postMediaList.length === 3 && idx === 0;

//                 return (
//                   <div
//                     key={`${post._id}-media-${idx}`}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       openPostLightbox(post, idx);
//                     }}
//                     className={`relative bg-black overflow-hidden rounded-lg cursor-zoom-in group ${spansFullRow ? 'col-span-2 h-52' : 'h-40 sm:h-44'
//                       }`}
//                   >
//                     {isVideoUrl(mediaUrl) ? (
//                       <video
//                         src={resolveMediaUrl(mediaUrl)}
//                         muted
//                         playsInline
//                         preload="metadata"
//                         className="w-full h-full object-cover"
//                       />
//                     ) : (
//                       <img
//                         src={resolveMediaUrl(mediaUrl)}
//                         alt={`${post.title} - ${idx + 1}`}
//                         onContextMenu={!downloadAllowed ? (e) => e.preventDefault() : undefined}
//                         draggable={downloadAllowed}
//                         className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-200"
//                       />
//                     )}

//                     {isLastVisibleWithMore && (
//                       <div className="absolute inset-0 bg-slate-950/75 flex items-center justify-center text-lg font-black text-white font-mono">
//                         +{remainingCount}
//                       </div>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         )}

//         <div className="px-4 py-2.5 flex items-center justify-between text-xs text-slate-400">
//           <div className="flex items-center gap-3">
//             <span className="flex items-center gap-1">
//               <span className="w-4 h-4 rounded-full bg-rose-500 text-white inline-flex items-center justify-center">
//                 <HiHeart className="w-2.5 h-2.5" />
//               </span>
//               <span>{post.likes?.length || 0}</span>
//             </span>
//             {(post.dislikes?.length || 0) > 0 && (
//               <span className="text-slate-500">
//                 {post.dislikes.length} dislikes
//               </span>
//             )}
//           </div>

//           <div className="flex items-center gap-3">
//             <button
//               onClick={() => togglePostComments(post._id)}
//               className="hover:underline cursor-pointer"
//             >
//               {post.comments?.length || 0} comments
//             </button>
//             <span>{post.sharesCount || 0} shares</span>
//           </div>
//         </div>

//         <div className="mx-3 border-t border-slate-800 py-1 grid grid-cols-4 gap-1 text-xs font-semibold text-slate-400">
//           <button
//             onClick={() => handleLike(post._id)}
//             className={`py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800/80 transition cursor-pointer ${isLiked ? 'text-rose-500 font-bold' : ''
//               }`}
//           >
//             {isLiked ? <HiHeart className="w-4 h-4" /> : <HiOutlineHeart className="w-4 h-4" />}
//             <span>Like</span>
//           </button>

//           <button
//             onClick={() => handleDislike(post._id)}
//             className={`py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800/80 transition cursor-pointer ${isDisliked ? 'text-amber-400 font-bold' : ''
//               }`}
//           >
//             {isDisliked ? (
//               <HiHandThumbDown className="w-4 h-4" />
//             ) : (
//               <HiOutlineHandThumbDown className="w-4 h-4" />
//             )}
//             <span>Dislike</span>
//           </button>

//           <button
//             onClick={() => togglePostComments(post._id)}
//             className={`py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800/80 transition cursor-pointer ${isCommentsOpen ? 'text-indigo-400 font-bold bg-slate-800/50' : ''
//               }`}
//           >
//             <HiChatBubbleOvalLeftEllipsis className="w-4 h-4" />
//             <span>Comment</span>
//           </button>

//           <button
//             onClick={() => handleShareClick(post)}
//             className="py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800/80 transition cursor-pointer"
//           >
//             <HiShare className="w-4 h-4" />
//             <span>Share</span>
//           </button>
//         </div>

//         {isCommentsOpen && (
//           <div className="px-4 py-4 bg-slate-950/80 border-t border-slate-800/90 space-y-3.5">
//             <div className="flex items-center justify-between">
//               <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
//                 Comments ({post.comments?.length || 0})
//               </span>
//               <span className="text-[10px] text-slate-500">
//                 Like any comment to show support
//               </span>
//             </div>

//             <form
//               onSubmit={(e) => handleAddComment(e, post._id)}
//               className="flex items-center gap-2.5"
//             >
//               <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-xs font-extrabold text-white flex-shrink-0 shadow">
//                 {currentUserName.slice(0, 1).toUpperCase()}
//               </div>
//               <div className="flex-1 flex items-center bg-slate-900/95 border border-slate-800 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/15 rounded-2xl px-3.5 py-2 transition">
//                 <input
//                   type="text"
//                   value={commentInput}
//                   onChange={(e) => setCommentInput(e.target.value)}
//                   placeholder={`Write a comment as ${currentUserName}...`}
//                   autoFocus
//                   className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
//                 />
//                 <button
//                   type="submit"
//                   disabled={!commentInput.trim()}
//                   className="ml-2 px-2.5 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-30 flex items-center gap-1 text-[11px] font-bold transition cursor-pointer"
//                 >
//                   <HiPaperAirplane className="w-3.5 h-3.5" />
//                   <span>Post</span>
//                 </button>
//               </div>
//             </form>

//             <div className="space-y-2.5 max-h-68 overflow-y-auto pr-1">
//               {post.comments && post.comments.length > 0 ? (
//                 post.comments.map((c, idx) => {
//                   const commentLikes = Array.isArray(c.likes) ? c.likes : [];
//                   const isCommentLiked =
//                     currentUserId &&
//                     commentLikes.some(
//                       (id) => String(id?._id || id) === String(currentUserId)
//                     );
//                   const canMessageCommenter = Boolean(
//                     currentUserId &&
//                     c.userId &&
//                     String(c.userId) !== String(currentUserId)
//                   );

//                   return (
//                     <div
//                       key={c._id || idx}
//                       className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-slate-900/65 hover:bg-slate-900 border border-slate-800/75 transition"
//                     >
//                       <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700/70 flex items-center justify-center text-xs font-extrabold text-indigo-300 flex-shrink-0 mt-0.5">
//                         {(c.userName || 'C').slice(0, 1).toUpperCase()}
//                       </div>

//                       <div className="flex-1 min-w-0 space-y-1">
//                         <div className="flex items-center justify-between gap-2">
//                           <div className="flex items-center gap-1.5 flex-wrap">
//                             <span className="text-xs font-bold text-white">
//                               {c.userName || 'Citizen'}
//                             </span>
//                             {(c.userRole === 'admin' || c.userRole === 'superadmin') && (
//                               <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 bg-sky-500/15 text-sky-400 border border-sky-500/25 rounded-full font-bold">
//                                 <HiCheckBadge className="w-3 h-3" /> Official
//                               </span>
//                             )}
//                             <span
//                               title={c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Just now'}
//                               className="text-[10px] text-slate-400 font-medium"
//                             >
//                               • {formatTimeAgo(c.createdAt)}
//                             </span>
//                           </div>

//                           {(String(c.userId) === String(currentUserId) || isOfficerOrAdmin) && (
//                             <button
//                               type="button"
//                               onClick={() => handleDeleteComment(post._id, c._id)}
//                               title="Delete comment"
//                               className="text-slate-600 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/10 transition cursor-pointer"
//                             >
//                               <HiTrash className="w-3.5 h-3.5" />
//                             </button>
//                           )}
//                         </div>

//                         <p className="text-xs text-slate-200 leading-relaxed break-words">
//                           {c.text}
//                         </p>

//                         <div className="flex items-center gap-2 pt-0.5">
//                           <button
//                             type="button"
//                             onClick={() => handleLikeComment(post._id, c._id)}
//                             className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold transition cursor-pointer ${isCommentLiked
//                               ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold'
//                               : 'text-slate-400 hover:text-rose-400 hover:bg-slate-800/80'
//                               }`}
//                           >
//                             {isCommentLiked ? (
//                               <HiHeart className="w-3.5 h-3.5 text-rose-500" />
//                             ) : (
//                               <HiOutlineHeart className="w-3.5 h-3.5" />
//                             )}
//                             <span>{isCommentLiked ? 'Liked' : 'Like'}</span>
//                             {commentLikes.length > 0 && (
//                               <span className="font-mono text-[10px] px-1 rounded-full bg-black/25">
//                                 {commentLikes.length}
//                               </span>
//                             )}
//                           </button>

//                           {canMessageCommenter && (
//                             <button
//                               type="button"
//                               onClick={(e) =>
//                                 handleOpenMessage(e, post, {
//                                   _id: c.userId,
//                                   name: c.userName || 'Citizen',
//                                   role: c.userRole || 'user'
//                                 })
//                               }
//                               className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold text-indigo-400 hover:text-white hover:bg-indigo-600/80 transition cursor-pointer"
//                             >
//                               <HiChatBubbleLeftRight className="w-3.5 h-3.5" />
//                               <span>Message</span>
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })
//               ) : (
//                 <p className="text-xs text-slate-500 text-center py-2">
//                   No comments yet. Write the first comment above.
//                 </p>
//               )}
//             </div>
//           </div>
//         )}
//       </article>
//     );
//   };

//   const activeStory = activeStoryIndex !== null ? storiesList[activeStoryIndex] : null;
//   const activeStoryMediaItems = getStoryMediaItems(activeStory);
//   const currentSlideUrl = activeStoryMediaItems[activeSlideIndex] || '';

//   const isSectorArchiveOpen = Boolean(activeSectorArchive);
//   const shouldBlurMainFeed = isSectorArchiveOpen || Boolean(lightboxMedia);
//   const matchedSectorMeta = activeSectorArchive
//     ? sectorsList.find((s) => s.name === activeSectorArchive.sectorName)
//     : null;

//   const lightboxCurrentUrl = lightboxMedia
//     ? lightboxMedia.items[lightboxMedia.activeIndex] || ''
//     : '';
//   const lightboxIsVideo = isVideoUrl(lightboxCurrentUrl);

//   return (
//     <div className="w-full min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white pt-3 pb-24 font-sans relative">
//       {/* Toast Notification */}
//       {toastMessage && (
//         <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 bg-indigo-950/95 border border-indigo-500/40 text-indigo-200 rounded-2xl shadow-2xl text-xs font-semibold">
//           <HiInformationCircle className="w-4 h-4 text-indigo-400" />
//           <span>{toastMessage}</span>
//         </div>
//       )}

//       {/* Main Feed */}
//       <div
//         className={`max-w-2xl mx-auto px-3 sm:px-4 space-y-4 transition-all duration-300 ${shouldBlurMainFeed
//           ? 'filter blur-md opacity-40 pointer-events-none select-none'
//           : ''
//           }`}
//       >
//         {/* 1. Live Emergency Banner */}
//         {urgentPost && (
//           <div
//             onClick={() => scrollToPost(urgentPost._id)}
//             className="flex items-center justify-between gap-3 bg-gradient-to-r from-rose-950/80 via-slate-900 to-slate-900 border border-rose-900/60 px-4 py-2.5 rounded-2xl shadow-lg cursor-pointer hover:border-rose-500/60 transition group"
//           >
//             <div className="flex items-center gap-2.5 overflow-hidden">
//               <span className="flex items-center gap-1 px-2.5 py-0.5 bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider rounded-full flex-shrink-0 animate-pulse">
//                 <HiMegaphone className="w-3.5 h-3.5" />
//                 Live Alert
//               </span>
//               <span className="text-xs font-bold text-white truncate group-hover:text-rose-300 transition">
//                 {urgentPost.title}
//               </span>
//             </div>
//             <span className="text-[11px] font-bold text-rose-400 font-mono flex-shrink-0">
//               View &darr;
//             </span>
//           </div>
//         )}

//         {/* 2. Compact Top Portal Bar, Inline Search & Messages */}
//         <div className="bg-slate-900 border border-slate-800 px-3.5 py-2.5 rounded-2xl shadow-lg">
//           <div className="flex items-center justify-between gap-2.5 flex-wrap sm:flex-nowrap">
//             <div className="flex items-center gap-2.5 min-w-0">
//               <div className="w-9 h-9 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-lg flex-shrink-0">
//                 🏛️
//               </div>
//               <div className="min-w-0">
//                 <div className="flex items-center gap-1">
//                   <h1 className="text-sm font-black text-white tracking-tight truncate">
//                     Bati City Administration
//                   </h1>
//                   <HiCheckBadge className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
//                 </div>
//                 <p className="text-[10px] text-slate-400 truncate">
//                   Official Civic Feed • 20 Municipal Bureaus
//                 </p>
//               </div>
//             </div>

//             <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
//               <div className="relative flex-1 sm:w-44 md:w-52">
//                 <HiMagnifyingGlass className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
//                 <input
//                   type="text"
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   placeholder="Search updates..."
//                   className="w-full bg-slate-950 border border-slate-800 rounded-full pl-8 pr-6 py-1 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
//                 />
//                 {searchQuery && (
//                   <button
//                     type="button"
//                     onClick={() => setSearchQuery('')}
//                     title="Clear search"
//                     className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs leading-none cursor-pointer"
//                   >
//                     &times;
//                   </button>
//                 )}
//               </div>

//               {currentUserId && (
//                 <button
//                   type="button"
//                   onClick={() => navigate('/chat')}
//                   className="relative flex items-center gap-1.5 px-2.5 py-1 bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/30 text-indigo-200 hover:text-white rounded-full text-[11px] font-semibold transition cursor-pointer flex-shrink-0"
//                 >
//                   <HiChatBubbleLeftRight className="w-3.5 h-3.5" />
//                   <span>Chat</span>
//                   {totalMessageCount > 0 && (
//                     <span className="min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-mono font-extrabold inline-flex items-center justify-center">
//                       {totalMessageCount > 99 ? '99+' : totalMessageCount}
//                     </span>
//                   )}
//                 </button>
//               )}

//               {isOfficerOrAdmin && (
//                 <button
//                   type="button"
//                   onClick={() => setIsArchiveOpen(true)}
//                   className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 text-indigo-300 rounded-full text-[11px] font-semibold transition cursor-pointer flex-shrink-0"
//                 >
//                   <HiArchiveBox className="w-3.5 h-3.5 text-indigo-400" />
//                   <span>Stories ({myArchivedStories.length})</span>
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* 4. Compact Filter Bar */}
//         <div className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-2xl shadow-lg space-y-2">
//           <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
//             <button
//               type="button"
//               onClick={() => {
//                 setActiveSector('all');
//                 setOnlySaved(false);
//               }}
//               className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition flex-shrink-0 cursor-pointer ${activeSector === 'all' && !onlySaved
//                 ? 'bg-indigo-600 text-white'
//                 : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
//                 }`}
//             >
//               All Bureaus ({posts.length})
//             </button>

//             <button
//               type="button"
//               onClick={() => setOnlySaved((prev) => !prev)}
//               className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition flex-shrink-0 cursor-pointer ${onlySaved
//                 ? 'bg-amber-500 text-slate-950'
//                 : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
//                 }`}
//             >
//               <HiBookmark className="w-3 h-3" />
//               <span>Saved ({savedPostIds.length})</span>
//             </button>

//             {sectorsList.map((sec) => {
//               const count = posts.filter((p) => p.sector === sec.name).length;
//               const isSelected = activeSector === sec.name;

//               return (
//                 <button
//                   type="button"
//                   key={sec._id || sec.code || sec.name}
//                   onClick={() => {
//                     setOnlySaved(false);
//                     setActiveSector(isSelected ? 'all' : sec.name);
//                   }}
//                   className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition flex-shrink-0 cursor-pointer ${isSelected
//                     ? 'bg-indigo-600 text-white'
//                     : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
//                     }`}
//                 >
//                   <span>{sec.icon || '🏢'}</span>
//                   <span className="truncate max-w-[115px]">{sec.name}</span>
//                   {count > 0 && (
//                     <span className="text-[10px] px-1.5 bg-black/30 rounded-full font-mono">
//                       {count}
//                     </span>
//                   )}
//                 </button>
//               );
//             })}
//           </div>

//           <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80">
//             <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
//               {CATEGORIES.map((cat) => (
//                 <button
//                   type="button"
//                   key={cat.id}
//                   onClick={() => setActiveCategory(cat.id)}
//                   className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition cursor-pointer flex-shrink-0 ${activeCategory === cat.id
//                     ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
//                     : 'text-slate-400 hover:text-white'
//                     }`}
//                 >
//                   {cat.label}
//                 </button>
//               ))}
//             </div>

//             <select
//               value={sortBy}
//               onChange={(e) => setSortBy(e.target.value)}
//               className="bg-slate-950 border border-slate-800 text-slate-300 text-[11px] rounded-lg px-2 py-0.5 focus:outline-none cursor-pointer flex-shrink-0"
//             >
//               <option value="latest">Newest</option>
//               <option value="popular">Top Posts</option>
//             </select>
//           </div>
//         </div>

//         {/* 3. Circular Stories Tray */}
//         <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl shadow-lg">
//           <div className="flex items-center justify-between mb-2.5 px-1">
//             <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
//               <HiFire className="text-amber-400 w-4 h-4" /> Flash Stories
//             </span>
//             <span className="text-[10px] text-slate-500 font-mono">24h Updates</span>
//           </div>

//           <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none">
//             {isOfficerOrAdmin && (
//               <div
//                 onClick={() => setIsCreateStoryOpen(true)}
//                 className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer group"
//               >
//                 <div className="w-16 h-16 rounded-full p-[3px] border-2 border-dashed border-indigo-500 group-hover:border-indigo-400 group-hover:scale-105 transition duration-200 flex items-center justify-center bg-slate-950">
//                   <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition">
//                     <HiPlus className="w-5 h-5" />
//                   </div>
//                 </div>
//                 <span className="text-[10px] font-bold text-indigo-400 group-hover:text-indigo-300 transition">
//                   Add Story
//                 </span>
//               </div>
//             )}

//             {storiesList.length === 0 && !isOfficerOrAdmin && (
//               <div className="w-full py-2.5 text-center text-xs text-slate-500 italic">
//                 No active 24-hour stories right now.
//               </div>
//             )}

//             {storiesList.map((story, idx) => {
//               const isWatched =
//                 watchedStoryIds.includes(story._id) ||
//                 (Array.isArray(story.views) &&
//                   story.views.some(
//                     (view) => String(view?.userId || view?._id || view) === String(currentUserId)
//                   ));
//               const thumbUrl = getStoryMediaItems(story)[0] || '';

//               return (
//                 <div
//                   key={story._id || idx}
//                   onClick={() => handleOpenStory(idx)}
//                   className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer group relative"
//                 >
//                   <div
//                     style={
//                       isWatched
//                         ? {
//                           background: 'conic-gradient(#475569, #334155, #64748b, #475569)'
//                         }
//                         : {
//                           background:
//                             'conic-gradient(#f59e0b, #f43f5e, #8b5cf6, #06b6d4, #10b981, #f59e0b)'
//                         }
//                     }
//                     className={`w-16 h-16 rounded-full p-[3px] transition duration-200 shadow-md flex items-center justify-center ${isWatched ? 'opacity-75' : 'group-hover:scale-105'
//                       }`}
//                   >
//                     <div className="w-full h-full rounded-full p-[2px] bg-slate-900 flex items-center justify-center overflow-hidden">
//                       <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-white overflow-hidden">
//                         {thumbUrl ? (
//                           isVideoUrl(thumbUrl) ? (
//                             <video
//                               src={resolveMediaUrl(thumbUrl)}
//                               className="w-full h-full object-cover"
//                               muted
//                             />
//                           ) : (
//                             <img
//                               src={resolveMediaUrl(thumbUrl)}
//                               alt=""
//                               className="w-full h-full object-cover"
//                             />
//                           )
//                         ) : (
//                           <span className="text-[11px] font-mono font-bold text-amber-300">
//                             {story.sector ? story.sector.slice(0, 2).toUpperCase() : 'BT'}
//                           </span>
//                         )}
//                       </div>
//                     </div>
//                   </div>

//                   <span
//                     className={`text-[10px] font-semibold transition tracking-tight max-w-[66px] truncate text-center ${isWatched
//                       ? 'text-slate-500'
//                       : 'text-slate-200 group-hover:text-amber-300'
//                       }`}
//                   >
//                     {story.title}
//                   </span>
//                 </div>
//               );
//             })}
//           </div>
//         </div>

//         {/* 5. Single-Column Post Feed */}
//         {loading ? (
//           <div className="text-center py-20 text-slate-400 flex flex-col items-center space-y-3">
//             <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
//             <p className="text-xs">Loading feed...</p>
//           </div>
//         ) : errorMessage ? (
//           <div className="bg-rose-950/40 border border-rose-800/60 p-4 rounded-2xl text-rose-300 text-xs">
//             {errorMessage}
//           </div>
//         ) : latestPerSectorPosts.length === 0 ? (
//           <div className="bg-slate-900 border border-slate-800 p-10 rounded-2xl text-center text-slate-400 space-y-1.5">
//             <p className="text-sm font-bold text-white">No posts found</p>
//             <p className="text-xs">
//               {onlySaved
//                 ? 'You have not saved any bulletins yet. Tap the bookmark icon on any post.'
//                 : 'Try clearing your search or selecting "All Bureaus".'}
//             </p>
//           </div>
//         ) : (
//           <div className="space-y-4">
//             {latestPerSectorPosts.map((post) =>
//               renderPostCard(post, {
//                 domId: `post-${post._id}`,
//                 enableSectorClick: true
//               })
//             )}
//           </div>
//         )}
//       </div>

//       {/* Floating Scroll-to-Top Button */}
//       {showScrollTop && !shouldBlurMainFeed && (
//         <button
//           type="button"
//           onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
//           aria-label="Scroll to top"
//           title="Back to top"
//           className="fixed bottom-20 right-4 z-30 w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/30 border border-indigo-400/40 flex items-center justify-center transition cursor-pointer"
//         >
//           <HiArrowUp className="w-5 h-5" />
//         </button>
//       )}

//       {/* Lightbox with All Images in Post Shown Below */}
//       {lightboxMedia && (
//         <div
//           onClick={() => setLightboxMedia(null)}
//           className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 gap-3"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="relative max-w-5xl w-full flex flex-col items-center justify-center gap-3"
//           >
//             <div className="w-full flex items-center justify-between px-1">
//               <span className="text-xs font-mono font-bold text-slate-300 bg-slate-900/90 border border-slate-800 px-3 py-1 rounded-full">
//                 {lightboxMedia.activeIndex + 1} / {lightboxMedia.items.length}
//               </span>

//               <div className="flex items-center gap-2">
//                 {lightboxMedia.post && isPostDownloadAllowed(lightboxMedia.post) && (
//                   <button
//                     type="button"
//                     onClick={(e) =>
//                       handleDownloadMedia(
//                         e,
//                         lightboxMedia.post,
//                         lightboxMedia.items[lightboxMedia.activeIndex],
//                         lightboxMedia.activeIndex
//                       )
//                     }
//                     className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-indigo-600 text-white border border-slate-700/80 flex items-center justify-center shadow-xl transition cursor-pointer"
//                     title="Download current media"
//                     aria-label="Download media"
//                   >
//                     <HiArrowDownTray className="w-5 h-5" />
//                   </button>
//                 )}

//                 <button
//                   type="button"
//                   onClick={() => setLightboxMedia(null)}
//                   className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-rose-600 text-white border border-slate-700/80 flex items-center justify-center shadow-xl transition cursor-pointer"
//                   title="Close"
//                   aria-label="Close media preview"
//                 >
//                   <HiXMark className="w-6 h-6 stroke-[2.2]" />
//                 </button>
//               </div>
//             </div>

//             <div className="relative w-full flex items-center justify-center">
//               {lightboxMedia.items.length > 1 && (
//                 <button
//                   type="button"
//                   onClick={() =>
//                     setLightboxMedia((prev) => ({
//                       ...prev,
//                       activeIndex:
//                         prev.activeIndex === 0 ? prev.items.length - 1 : prev.activeIndex - 1
//                     }))
//                   }
//                   className="absolute left-2 z-10 w-9 h-9 rounded-full bg-slate-900/85 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center shadow-lg transition cursor-pointer"
//                   aria-label="Previous image"
//                 >
//                   <HiChevronLeft className="w-5 h-5" />
//                 </button>
//               )}

//               {lightboxIsVideo ? (
//                 <video
//                   key={lightboxCurrentUrl}
//                   src={lightboxCurrentUrl}
//                   controls
//                   autoPlay
//                   playsInline
//                   controlsList={
//                     lightboxMedia.post && !isPostDownloadAllowed(lightboxMedia.post)
//                       ? 'nodownload'
//                       : undefined
//                   }
//                   onContextMenu={
//                     lightboxMedia.post && !isPostDownloadAllowed(lightboxMedia.post)
//                       ? (e) => e.preventDefault()
//                       : undefined
//                   }
//                   className="max-h-[68vh] max-w-full rounded-2xl object-contain bg-black shadow-2xl border border-slate-800/80"
//                 />
//               ) : (
//                 <img
//                   src={lightboxCurrentUrl}
//                   alt={lightboxMedia.title || 'Post media'}
//                   draggable={lightboxMedia.post ? isPostDownloadAllowed(lightboxMedia.post) : true}
//                   onContextMenu={
//                     lightboxMedia.post && !isPostDownloadAllowed(lightboxMedia.post)
//                       ? (e) => e.preventDefault()
//                       : undefined
//                   }
//                   className="max-h-[68vh] max-w-full rounded-2xl object-contain shadow-2xl border border-slate-800/80"
//                 />
//               )}

//               {lightboxMedia.items.length > 1 && (
//                 <button
//                   type="button"
//                   onClick={() =>
//                     setLightboxMedia((prev) => ({
//                       ...prev,
//                       activeIndex: (prev.activeIndex + 1) % prev.items.length
//                     }))
//                   }
//                   className="absolute right-2 z-10 w-9 h-9 rounded-full bg-slate-900/85 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center shadow-lg transition cursor-pointer"
//                   aria-label="Next image"
//                 >
//                   <HiChevronRight className="w-5 h-5" />
//                 </button>
//               )}
//             </div>

//             {lightboxMedia.items.length > 1 && (
//               <div className="w-full max-w-3xl bg-slate-900/95 border border-slate-800 rounded-2xl p-2.5 shadow-2xl">
//                 <div className="flex items-center justify-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
//                   {lightboxMedia.items.map((itemUrl, idx) => {
//                     const isSelected = idx === lightboxMedia.activeIndex;
//                     return (
//                       <button
//                         key={`lb-thumb-${idx}`}
//                         type="button"
//                         onClick={() =>
//                           setLightboxMedia((prev) => ({ ...prev, activeIndex: idx }))
//                         }
//                         className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition cursor-pointer ${isSelected
//                           ? 'border-indigo-500 ring-2 ring-indigo-500/40 scale-105'
//                           : 'border-slate-800 opacity-65 hover:opacity-100 hover:border-slate-600'
//                           }`}
//                       >
//                         {isVideoUrl(itemUrl) ? (
//                           <video src={itemUrl} muted className="w-full h-full object-cover" />
//                         ) : (
//                           <img
//                             src={itemUrl}
//                             alt={`Thumbnail ${idx + 1}`}
//                             className="w-full h-full object-cover"
//                           />
//                         )}
//                       </button>
//                     );
//                   })}
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Create Post Modal */}
//       {isCreatePostOpen && (
//         <div
//           onClick={() => setIsCreatePostOpen(false)}
//           className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
//         >
//           <form
//             onClick={(e) => e.stopPropagation()}
//             onSubmit={handleCreatePostSubmit}
//             className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl overflow-y-auto max-h-[90vh]"
//           >
//             <div className="flex items-center justify-between pb-3 border-b border-slate-800">
//               <div>
//                 <h3 className="text-sm font-bold text-white">Publish Official Bulletin</h3>
//                 <p className="text-[10px] text-slate-400">Configure post details & media download permissions</p>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setIsCreatePostOpen(false)}
//                 className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
//               >
//                 <HiXMark className="w-5 h-5" />
//               </button>
//             </div>

//             <div className="space-y-1">
//               <label className="text-[11px] font-semibold text-slate-300">Post Title</label>
//               <input
//                 type="text"
//                 placeholder="Enter bulletin title..."
//                 value={postFormData.title}
//                 onChange={(e) => setPostFormData({ ...postFormData, title: e.target.value })}
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
//               />
//             </div>

//             <div className="grid grid-cols-2 gap-3">
//               <div className="space-y-1">
//                 <label className="text-[11px] font-semibold text-slate-300">Category</label>
//                 <select
//                   value={postFormData.category}
//                   onChange={(e) => setPostFormData({ ...postFormData, category: e.target.value })}
//                   className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
//                 >
//                   {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
//                     <option key={cat.id} value={cat.id}>
//                       {cat.label}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-[11px] font-semibold text-slate-300">Priority</label>
//                 <select
//                   value={postFormData.priority}
//                   onChange={(e) => setPostFormData({ ...postFormData, priority: e.target.value })}
//                   className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
//                 >
//                   <option value="normal">Normal</option>
//                   <option value="urgent">Urgent</option>
//                 </select>
//               </div>
//             </div>

//             <div className="space-y-1">
//               <label className="text-[11px] font-semibold text-slate-300">Content</label>
//               <textarea
//                 rows={3}
//                 placeholder="Write the full post content..."
//                 value={postFormData.content}
//                 onChange={(e) => setPostFormData({ ...postFormData, content: e.target.value })}
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
//               />
//             </div>

//             <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
//               <div className="space-y-0.5">
//                 <p className="text-xs font-bold text-white">Allow Media Download</p>
//                 <p className="text-[10px] text-slate-400">
//                   {postFormData.allowDownload
//                     ? 'Anyone can download the attached photo or video.'
//                     : 'Downloading is disabled for this photo or video.'}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 role="switch"
//                 aria-checked={postFormData.allowDownload}
//                 onClick={() =>
//                   setPostFormData((prev) => ({ ...prev, allowDownload: !prev.allowDownload }))
//                 }
//                 className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer flex-shrink-0 ${postFormData.allowDownload
//                   ? 'bg-emerald-600 text-white'
//                   : 'bg-slate-800 text-amber-300 border border-amber-500/30'
//                   }`}
//               >
//                 {postFormData.allowDownload ? 'Allowed' : 'Not Allowed'}
//               </button>
//             </div>

//             <div className="space-y-2">
//               <label className="text-[11px] font-semibold text-slate-300">
//                 Attach Photo or Video (Optional)
//               </label>
//               <label className="border-2 border-dashed border-slate-800 hover:border-indigo-500/60 bg-slate-950/60 rounded-2xl p-3.5 flex flex-col items-center justify-center gap-1 cursor-pointer">
//                 <span className="text-xs font-semibold text-slate-300">
//                   {postMediaPreview ? postMediaPreview.name : 'Choose image or video file'}
//                 </span>
//                 <span className="text-[10px] text-slate-500">JPG, PNG, WEBP, MP4, MOV</span>
//                 <input
//                   type="file"
//                   accept="image/*,video/*"
//                   onChange={handlePostFileChange}
//                   className="hidden"
//                 />
//               </label>
//             </div>

//             <button
//               type="submit"
//               disabled={isSubmittingPost}
//               className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
//             >
//               {isSubmittingPost ? 'Publishing...' : 'Publish Post'}
//             </button>
//           </form>
//         </div>
//       )}

//       {/* Sector Profile + Archive Overlay */}
//       {isSectorArchiveOpen && (
//         <div
//           onClick={handleExitSectorArchive}
//           className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-md overflow-y-auto pt-4 pb-24 px-3 sm:px-4"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="max-w-2xl mx-auto space-y-4"
//           >
//             <div className="sticky top-13 z-20 bg-slate-900/95 backdrop-blur-lg border border-indigo-500/40 rounded-2xl p-4 shadow-2xl">
//               <div className="flex items-center justify-between gap-3">
//                 <div className="flex items-center gap-3.5 min-w-0">
//                   <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 ring-2 ring-indigo-400/50 flex items-center justify-center text-base font-black text-white flex-shrink-0 shadow-lg overflow-hidden">
//                     {getSectorBadgeContent(
//                       activeSectorArchive.sectorName,
//                       activeSectorArchive.samplePost
//                     )}
//                   </div>

//                   <div className="min-w-0">
//                     <div className="flex items-center gap-1.5">
//                       <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 font-bold">
//                         Sector Profile
//                       </span>
//                       <HiCheckBadge className="w-4 h-4 text-sky-400 flex-shrink-0" />
//                     </div>
//                     <h2 className="text-base font-black text-white truncate">
//                       {activeSectorArchive.sectorName}
//                     </h2>
//                     <p className="text-[11px] text-slate-400">
//                       {matchedSectorMeta?.code ? `${matchedSectorMeta.code} • ` : ''}
//                       {sectorArchivePosts.length} {sectorArchivePosts.length === 1 ? 'Post' : 'Posts'} •{' '}
//                       {sectorArchiveStories.length}{' '}
//                       {sectorArchiveStories.length === 1 ? 'Story' : 'Stories'}
//                     </p>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handleExitSectorArchive}
//                   className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-200 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 text-xs font-bold transition cursor-pointer flex-shrink-0"
//                 >
//                   <HiArrowLeft className="w-4 h-4" />
//                   <span>Exit</span>
//                 </button>
//               </div>
//             </div>

//             <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-2xl mt-14">
//               <div className="flex items-center justify-between border-b border-slate-800 pb-3">
//                 <div className="flex items-center gap-2">
//                   <HiArchiveBox className="w-4 h-4 text-indigo-400" />
//                   <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
//                     {activeSectorArchive.sectorName} Archive ({sectorArchivePosts.length})
//                   </h3>
//                 </div>
//                 <span className="text-[11px] text-slate-400">
//                   Showing all posts from this sector
//                 </span>
//               </div>

//               {sectorArchivePosts.length === 0 ? (
//                 <div className="py-10 text-center text-xs text-slate-500">
//                   No posts available for {activeSectorArchive.sectorName}.
//                 </div>
//               ) : (
//                 <div className="space-y-4">
//                   {sectorArchivePosts.map((sectorPost) => {
//                     const isClickedPost = sectorPost._id === activeSectorArchive.clickedPostId;
//                     return (
//                       <div key={sectorPost._id} className="space-y-1.5">
//                         {isClickedPost && (
//                           <div className="px-2.5 py-1 inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-[10px] font-bold text-indigo-300">
//                             <span>Selected Post</span>
//                           </div>
//                         )}
//                         {renderPostCard(sectorPost, {
//                           keyPrefix: 'sector-archive-',
//                           enableSectorClick: false
//                         })}
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}

//               {sectorArchiveStories.length > 0 && (
//                 <div className="pt-4 border-t border-slate-800 space-y-2.5">
//                   <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
//                     <HiFire className="w-4 h-4 text-amber-400" />
//                     <span>Sector Stories ({sectorArchiveStories.length})</span>
//                   </div>
//                   <div className="space-y-2">
//                     {sectorArchiveStories.map((st) => (
//                       <div
//                         key={st._id}
//                         onClick={() => {
//                           const idxInStories = storiesList.findIndex((x) => x._id === st._id);
//                           if (idxInStories !== -1) {
//                             handleExitSectorArchive();
//                             handleOpenStory(idxInStories);
//                           }
//                         }}
//                         className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950 hover:bg-slate-800/90 border border-slate-800 cursor-pointer transition"
//                       >
//                         <div className="min-w-0">
//                           <p className="text-xs font-bold text-white truncate">{st.title}</p>
//                           <p className="text-[11px] text-slate-400 line-clamp-1">{st.content}</p>
//                         </div>
//                         <span className="text-[10px] font-mono text-amber-400 flex-shrink-0">
//                           View Story &rarr;
//                         </span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Share Modal (Desktop Fallback) */}
//       {sharePostItem && (
//         <div
//           onClick={() => setSharePostItem(null)}
//           className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
//           >
//             <div className="flex items-center justify-between">
//               <h3 className="text-sm font-bold text-white">Share Post</h3>
//               <button
//                 onClick={() => setSharePostItem(null)}
//                 className="text-slate-400 hover:text-white cursor-pointer"
//               >
//                 <HiXMark className="w-5 h-5" />
//               </button>
//             </div>
//             <p className="text-xs text-slate-400 line-clamp-2">{sharePostItem.title}</p>
//             <button
//               onClick={copyPostUrlToClipboard}
//               className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
//             >
//               <HiLink className="w-4 h-4" />
//               <span>{linkCopied ? 'Link Copied!' : 'Copy Post Link'}</span>
//             </button>
//           </div>
//         </div>
//       )}

//       {/* Multi-Slide Story Viewer Modal */}
//       {activeStory && (
//         <div
//           onClick={() => setActiveStoryIndex(null)}
//           className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative flex flex-col justify-between"
//           >
//             <div className="w-full flex items-center gap-1 px-2 pt-2 bg-slate-950/60">
//               {(activeStoryMediaItems.length > 0 ? activeStoryMediaItems : [null]).map((_, slideIdx) => {
//                 let widthPercent = 0;
//                 if (slideIdx < activeSlideIndex) widthPercent = 100;
//                 else if (slideIdx === activeSlideIndex) widthPercent = storyProgress;

//                 return (
//                   <div key={slideIdx} className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
//                     <div
//                       className="h-full bg-indigo-500 transition-all duration-75"
//                       style={{ width: `${widthPercent}%` }}
//                     />
//                   </div>
//                 );
//               })}
//             </div>

//             <div className="p-4 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/60">
//               <div className="flex items-center gap-2.5">
//                 <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
//                   {activeStory.sector?.slice(0, 2).toUpperCase() || 'BT'}
//                 </div>
//                 <div>
//                   <h4 className="text-xs font-bold text-white leading-tight">
//                     {activeStory.title}
//                   </h4>
//                   <p className="text-[10px] text-slate-400">
//                     {activeStory.sector} • {formatTimeAgo(activeStory.createdAt)}
//                   </p>
//                 </div>
//               </div>
//               <div className="flex items-center gap-2">
//                 {(String(activeStory.userId) === String(currentUserId) || isSuperAdmin) && (
//                   <button
//                     type="button"
//                     title="Delete this story"
//                     aria-label="Delete this story"
//                     onClick={(e) => handleDeleteStory(activeStory, e)}
//                     className="w-8 h-8 rounded-full bg-rose-600/15 hover:bg-rose-600 text-rose-400 hover:text-white flex items-center justify-center transition cursor-pointer"
//                   >
//                     <HiTrash className="w-4 h-4" />
//                   </button>
//                 )}
//                 <button
//                   onClick={() => setActiveStoryIndex(null)}
//                   className="text-slate-400 hover:text-white p-1 cursor-pointer"
//                   aria-label="Close story"
//                 >
//                   <HiXMark className="w-5 h-5" />
//                 </button>
//               </div>
//             </div>

//             <div className="bg-black flex-1 flex items-center justify-center max-h-[380px] min-h-[240px] relative">
//               {currentSlideUrl ? (
//                 isVideoUrl(currentSlideUrl) ? (
//                   <video
//                     key={currentSlideUrl}
//                     src={resolveMediaUrl(currentSlideUrl)}
//                     controls
//                     autoPlay
//                     playsInline
//                     className="w-full max-h-[380px] object-contain bg-black"
//                   />
//                 ) : (
//                   <img
//                     src={resolveMediaUrl(currentSlideUrl)}
//                     alt=""
//                     className="w-full max-h-[380px] object-cover"
//                   />
//                 )
//               ) : (
//                 <div className="p-6 text-center text-slate-300 text-xs leading-relaxed">
//                   {activeStory.content}
//                 </div>
//               )}
//             </div>

//             <div className="p-4 space-y-3 bg-slate-950/80 border-t border-slate-800/80">
//               {currentSlideUrl && (
//                 <p className="text-xs text-slate-300 leading-relaxed">
//                   {activeStory.content}
//                 </p>
//               )}

//               <div className="flex items-center justify-between pt-1">
//                 <div className="flex items-center gap-4">
//                   <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
//                     <HiEye className="w-4 h-4 text-indigo-400" />
//                     <span>{getStoryViewCount(activeStory)}</span>
//                   </div>

//                   <button
//                     type="button"
//                     onClick={() => handleLikeStory(activeStory._id)}
//                     className={`flex items-center gap-1.5 text-xs font-bold transition cursor-pointer ${hasUserLikedStory(activeStory)
//                       ? 'text-rose-500'
//                       : 'text-slate-400 hover:text-rose-400'
//                       }`}
//                   >
//                     {hasUserLikedStory(activeStory) ? (
//                       <HiHeart className="w-4 h-4" />
//                     ) : (
//                       <HiOutlineHeart className="w-4 h-4" />
//                     )}
//                     <span>{getStoryLikeCount(activeStory)}</span>
//                   </button>
//                 </div>

//                 <div className="flex items-center gap-2">
//                   <button
//                     disabled={activeStoryIndex === 0 && activeSlideIndex === 0}
//                     onClick={handlePrevSlideOrStory}
//                     className="p-2 rounded-xl bg-slate-800 disabled:opacity-40 text-white cursor-pointer"
//                   >
//                     <HiChevronLeft className="w-4 h-4" />
//                   </button>
//                   <span className="text-[11px] text-slate-400 font-mono">
//                     {activeStoryMediaItems.length > 1
//                       ? `Slide ${activeSlideIndex + 1}/${activeStoryMediaItems.length}`
//                       : `${activeStoryIndex + 1}/${storiesList.length}`}
//                   </span>
//                   <button
//                     onClick={handleNextSlideOrStory}
//                     className="p-2 rounded-xl bg-slate-800 text-white cursor-pointer"
//                   >
//                     <HiChevronRight className="w-4 h-4" />
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Create Story Modal */}
//       {isCreateStoryOpen && (
//         <div
//           onClick={() => setIsCreateStoryOpen(false)}
//           className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
//         >
//           <form
//             onClick={(e) => e.stopPropagation()}
//             onSubmit={handleCreateStorySubmit}
//             className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative overflow-y-auto max-h-[90vh]"
//           >
//             <div className="flex items-center justify-between pb-3 border-b border-slate-800">
//               <div>
//                 <h3 className="text-sm font-bold text-white tracking-wide">Create 24-Hour Flash Story</h3>
//                 <p className="text-[10px] text-slate-400">Upload multiple photos or videos (up to 10)</p>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setIsCreateStoryOpen(false)}
//                 className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
//               >
//                 <HiXMark className="w-5 h-5" />
//               </button>
//             </div>

//             <div className="space-y-1">
//               <label className="text-[11px] font-semibold text-slate-300">Story Headline</label>
//               <input
//                 type="text"
//                 placeholder="e.g., Urgent Municipal Infrastructure Briefing..."
//                 value={storyFormData.title}
//                 onChange={(e) => setStoryFormData({ ...storyFormData, title: e.target.value })}
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
//               />
//             </div>

//             <div className="space-y-1">
//               <div className="flex items-center justify-between">
//                 <label className="text-[11px] font-semibold text-slate-300">Publishing Bureau</label>
//                 {!isSuperAdmin && (
//                   <span className="text-[10px] text-amber-400 font-mono">Assigned Sector (Locked)</span>
//                 )}
//               </div>

//               <select
//                 value={isSuperAdmin ? storyFormData.sector : userSector}
//                 onChange={(e) => {
//                   if (isSuperAdmin) {
//                     setStoryFormData({ ...storyFormData, sector: e.target.value });
//                   }
//                 }}
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition cursor-pointer"
//               >
//                 {isSuperAdmin ? (
//                   sectorsList.map((sec) => (
//                     <option key={sec._id || sec.name} value={sec.name}>
//                       {sec.name}
//                     </option>
//                   ))
//                 ) : (
//                   <option value={userSector}>{userSector}</option>
//                 )}
//               </select>
//             </div>

//             <div className="space-y-1">
//               <label className="text-[11px] font-semibold text-slate-300">Story Details</label>
//               <textarea
//                 rows={3}
//                 placeholder="Write the full briefing or announcement text..."
//                 value={storyFormData.content}
//                 onChange={(e) => setStoryFormData({ ...storyFormData, content: e.target.value })}
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition resize-none"
//               />
//             </div>

//             <div className="space-y-2">
//               <div className="flex items-center justify-between">
//                 <label className="text-[11px] font-semibold text-slate-300">
//                   Media Attachments ({storyMediaPreviews.length}/10)
//                 </label>
//                 {storyMediaPreviews.length > 0 && (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setStoryMediaPreviews([]);
//                       setStoryFormData({ ...storyFormData, mediaFiles: [] });
//                     }}
//                     className="text-[10px] text-rose-400 hover:underline cursor-pointer"
//                   >
//                     Clear All
//                   </button>
//                 )}
//               </div>

//               <label className="border-2 border-dashed border-slate-800 hover:border-indigo-500/60 bg-slate-950/50 hover:bg-slate-950 rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition group">
//                 <div className="w-9 h-9 rounded-full bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition">
//                   📁
//                 </div>
//                 <p className="text-xs font-semibold text-slate-300 group-hover:text-indigo-300 transition">
//                   Click to select photos or videos
//                 </p>
//                 <p className="text-[10px] text-slate-500">Select multiple files at once (MP4, MOV, PNG, JPG)</p>
//                 <input
//                   type="file"
//                   accept="image/*,video/*"
//                   multiple
//                   onChange={handleStoryFilesChange}
//                   className="hidden"
//                 />
//               </label>

//               {storyMediaPreviews.length > 0 && (
//                 <div className="grid grid-cols-3 gap-2 pt-1">
//                   {storyMediaPreviews.map((item, idx) => (
//                     <div
//                       key={idx}
//                       className="relative rounded-xl overflow-hidden bg-black h-24 border border-slate-800 flex items-center justify-center"
//                     >
//                       {item.type?.startsWith('video') ? (
//                         <video src={item.url} className="h-full w-full object-cover" muted />
//                       ) : (
//                         <img src={item.url} alt={`Preview ${idx + 1}`} className="h-full w-full object-cover" />
//                       )}
//                       <button
//                         type="button"
//                         onClick={() => handleRemoveStoryFile(idx)}
//                         className="absolute top-1 right-1 bg-black/75 hover:bg-rose-600 text-white p-1 rounded-full transition cursor-pointer"
//                         title="Remove file"
//                       >
//                         <HiXMark className="w-3.5 h-3.5" />
//                       </button>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>

//             <button
//               type="submit"
//               disabled={isSubmittingStory}
//               className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-indigo-600/20 cursor-pointer disabled:opacity-50"
//             >
//               {isSubmittingStory ? 'Publishing 24h Story...' : 'Publish Flash Story'}
//             </button>
//           </form>
//         </div>
//       )}

//       {/* My Stories Archive Drawer */}
//       {isArchiveOpen && (
//         <div
//           onClick={() => setIsArchiveOpen(false)}
//           className="fixed inset-0 z-50 bg-black/75 flex justify-end"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="bg-slate-900 border-l border-slate-800 w-full max-w-md h-full p-6 space-y-4 overflow-y-auto"
//           >
//             <div className="flex items-center justify-between">
//               <h3 className="text-sm font-bold text-white">
//                 My Active Stories ({myArchivedStories.length})
//               </h3>
//               <button
//                 onClick={() => setIsArchiveOpen(false)}
//                 className="text-slate-400 hover:text-white cursor-pointer"
//               >
//                 <HiXMark className="w-5 h-5" />
//               </button>
//             </div>

//             {myArchivedStories.length === 0 ? (
//               <p className="text-xs text-slate-500 italic">No active stories posted by you.</p>
//             ) : (
//               myArchivedStories.map((story) => {
//                 const thumbUrl = getStoryMediaItems(story)[0] || '';
//                 const slideCount = getStoryMediaItems(story).length;

//                 return (
//                   <div
//                     key={story._id}
//                     className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between gap-3"
//                   >
//                     <div className="flex items-center gap-3">
//                       {thumbUrl ? (
//                         isVideoUrl(thumbUrl) ? (
//                           <video
//                             src={resolveMediaUrl(thumbUrl)}
//                             className="w-14 h-14 rounded-xl object-cover bg-black flex-shrink-0"
//                             muted
//                           />
//                         ) : (
//                           <img
//                             src={resolveMediaUrl(thumbUrl)}
//                             alt={story.title}
//                             className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
//                           />
//                         )
//                       ) : (
//                         <div className="w-14 h-14 rounded-xl bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300 flex-shrink-0">
//                           BT
//                         </div>
//                       )}
//                       <div className="space-y-1">
//                         <p className="text-xs font-bold text-white leading-tight">{story.title}</p>
//                         <p className="text-[11px] text-slate-400">{story.sector}</p>
//                         <div className="flex items-center gap-2.5 text-[10px] font-mono">
//                           <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 rounded-full">
//                             {formatTimeAgo(story.createdAt)}
//                           </span>
//                           <span className="flex items-center gap-1 text-slate-400">
//                             <HiEye className="w-3.5 h-3.5 text-indigo-400" />
//                             {getStoryViewCount(story)}
//                           </span>
//                           <span className="flex items-center gap-1 text-slate-400">
//                             <HiHeart className="w-3.5 h-3.5 text-rose-400" />
//                             {getStoryLikeCount(story)}
//                           </span>
//                           {slideCount > 1 && (
//                             <span className="text-emerald-400">{slideCount} slides</span>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                     <button
//                       onClick={(e) => handleDeleteStory(story, e)}
//                       className="p-2 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded-xl transition cursor-pointer flex-shrink-0"
//                       title="Delete story"
//                     >
//                       <HiTrash className="w-4 h-4" />
//                     </button>
//                   </div>
//                 );
//               })
//             )}
//           </div>
//         </div>
//       )}

//       {/* Delete Confirmation Modal */}
//       {showDeleteModal && (
//         <div
//           className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fadeIn"
//           onClick={() => {
//             setShowDeleteModal(false);
//             setStoryToDelete(null);
//           }}
//         >
//           <div
//             className="bg-slate-900 border border-rose-900/40 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-center"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mx-auto">
//               <HiExclamationTriangle className="w-6 h-6" />
//             </div>

//             <div>
//               <h3 className="text-base font-bold text-white">Delete Story?</h3>
//               <p className="text-xs text-slate-400 mt-1">
//                 Are you sure you want to permanently delete
//                 {storyToDelete?.title ? ` “${storyToDelete.title}”` : ' this story'}?
//                 This action cannot be undone.
//               </p>
//             </div>

//             <div className="flex items-center justify-center gap-3 pt-2">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setShowDeleteModal(false);
//                   setStoryToDelete(null);
//                 }}
//                 className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 onClick={confirmDeleteStory}
//                 className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition shadow-lg shadow-rose-600/30 cursor-pointer"
//               >
//                 Delete Story
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Home;





import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  HiHeart,
  HiOutlineHeart,
  HiHandThumbDown,
  HiOutlineHandThumbDown,
  HiChatBubbleOvalLeftEllipsis,
  HiShare,
  HiCheckBadge,
  HiFire,
  HiMagnifyingGlass,
  HiXMark,
  HiChevronLeft,
  HiChevronRight,
  HiPlus,
  HiTrash,
  HiArchiveBox,
  HiMegaphone,
  HiInformationCircle,
  HiPaperAirplane,
  HiLink,
  HiEye,
  HiExclamationTriangle,
  HiArrowLeft,
  HiArrowDownTray,
  HiLockClosed,
  HiEllipsisVertical,
  HiChatBubbleLeftRight,
  HiBookmark,
  HiOutlineBookmark,
  HiSpeakerWave,
  HiSpeakerXMark,
  HiArrowUp,
  HiSquares2X2,
  HiChevronDown,
  HiBuildingOffice2,
  HiClock,
  HiMapPin,
  HiEnvelope,
  HiPhone,
  HiUser
} from 'react-icons/hi2';
import { DEFAULT_20_SECTORS, getSectorOperatingStatus } from '@/lib/sectors';

const CATEGORIES = [
  { id: 'all', label: 'All Updates' },
  { id: 'announcement', label: 'Announcements' },
  { id: 'press-release', label: 'Press Releases' },
  { id: 'emergency', label: 'Emergency Alerts' },
  { id: 'project', label: 'City Projects' },
  { id: 'tender', label: 'Public Tenders' },
];

const getUnreadCountFromConv = (conv, userId) => {
  if (!conv) return 0;
  if (typeof conv.unreadCount === 'number') return Math.max(0, conv.unreadCount);
  const uid = String(userId || '').trim();
  if (!uid || !conv.unreadCounts) return 0;
  if (conv.unreadCounts instanceof Map) {
    return Math.max(0, Number(conv.unreadCounts.get(uid) || 0));
  }
  if (typeof conv.unreadCounts === 'object') {
    return Math.max(0, Number(conv.unreadCounts[uid] || 0));
  }
  return 0;
};

/**
 * Auto-plays muted when >= 65% visible in viewport, auto-pauses when scrolled past,
 * and ensures only one feed video plays at a time.
 */
const FeedVideoPlayer = ({
  src,
  downloadAllowed,
  isGlobalMuted,
  onToggleMute,
  onOpenLightbox,
  onDoubleTapLike
}) => {
  const videoRef = useRef(null);
  const lastTapRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
          document.querySelectorAll('video[data-feed-video="true"]').forEach((otherVideo) => {
            if (otherVideo !== videoEl && !otherVideo.paused) {
              otherVideo.pause();
            }
          });
          videoEl
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        } else if (!videoEl.paused) {
          videoEl.pause();
          setIsPlaying(false);
        }
      },
      { threshold: [0, 0.35, 0.65, 0.9] }
    );

    observer.observe(videoEl);
    return () => {
      observer.disconnect();
      if (!videoEl.paused) videoEl.pause();
    };
  }, [src]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isGlobalMuted;
    }
  }, [isGlobalMuted]);

  const handleVideoClick = (e) => {
    e.stopPropagation();
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      onDoubleTapLike?.();
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
    onOpenLightbox?.();
  };

  return (
    <div className="relative w-full bg-black group">
      <video
        ref={videoRef}
        data-feed-video="true"
        src={src}
        muted={isGlobalMuted}
        loop
        playsInline
        preload="metadata"
        controls
        controlsList={!downloadAllowed ? 'nodownload' : undefined}
        onContextMenu={!downloadAllowed ? (e) => e.preventDefault() : undefined}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onClick={handleVideoClick}
        className="w-full max-h-[340px] object-contain bg-black cursor-zoom-in"
      />

      <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
        {isPlaying && (
          <span className="px-2 py-0.5 rounded-full bg-black/70 border border-white/15 text-[10px] font-mono text-emerald-300 pointer-events-none">
            Playing
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMute();
          }}
          aria-label={isGlobalMuted ? 'Unmute video' : 'Mute video'}
          title={isGlobalMuted ? 'Unmute' : 'Mute'}
          className="w-8 h-8 rounded-full bg-black/75 hover:bg-slate-900 text-white border border-white/15 flex items-center justify-center shadow-lg transition cursor-pointer"
        >
          {isGlobalMuted ? (
            <HiSpeakerXMark className="w-4 h-4 text-slate-200" />
          ) : (
            <HiSpeakerWave className="w-4 h-4 text-indigo-300" />
          )}
        </button>
      </div>
    </div>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const { currentUser } = useSelector((state) => state.user);
  const currentUserId = currentUser?._id;
  const currentUserName = currentUser?.userName || currentUser?.name || 'Citizen User';
  const currentUserRole = currentUser?.role || 'user';
  const isSuperAdmin = currentUserRole === 'superadmin';
  const isOfficerOrAdmin = currentUserRole === 'admin' || currentUserRole === 'superadmin';
  const userSector = currentUser?.sector || 'Office of the Mayor (Kentiba Office)';

  const [posts, setPosts] = useState([]);
  const [sectorsList, setSectorsList] = useState(DEFAULT_20_SECTORS);
  const [storiesList, setStoriesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSector, setActiveSector] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [onlySaved, setOnlySaved] = useState(false);

  // Combined Quick Hub Popover (Chat + Stories + Saved + Sectors)
  const [isQuickHubOpen, setIsQuickHubOpen] = useState(false);
  const [isHubSectorsExpanded, setIsHubSectorsExpanded] = useState(false);
  const quickHubRef = useRef(null);

  // Feed States
  const [openCommentsPostId, setOpenCommentsPostId] = useState(null);
  const [openMenuPostKey, setOpenMenuPostKey] = useState(null);
  const [openHoursPostKey, setOpenHoursPostKey] = useState(null);
  const [expandedPosts, setExpandedPosts] = useState({});
  const [commentInput, setCommentInput] = useState('');
  const [downloadingPostId, setDownloadingPostId] = useState(null);
  const [isFeedVideoMuted, setIsFeedVideoMuted] = useState(true);
  const [heartBurstPostId, setHeartBurstPostId] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const lastImageTapRef = useRef({});

  // Toast
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Saved / Bookmarked Posts synced with backend + localStorage cache
  const savedStorageKey = `bati_saved_posts_${currentUserId || 'guest'}`;
  const [savedPostIds, setSavedPostIds] = useState(() => {
    try {
      const raw = localStorage.getItem(savedStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let cachedIds = [];
    try {
      const raw = localStorage.getItem(savedStorageKey);
      cachedIds = raw ? JSON.parse(raw) : [];
    } catch {
      cachedIds = [];
    }
    setSavedPostIds(cachedIds);

    if (!currentUserId) return;

    let cancelled = false;
    const fetchSavedPosts = async () => {
      try {
        const res = await fetch(
          `/baseApi/PostRouter/saved?userId=${encodeURIComponent(String(currentUserId))}`,
          { credentials: 'include' }
        );
        const data = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && Array.isArray(data.savedPosts)) {
          const normalized = data.savedPosts.map((id) => String(id));
          setSavedPostIds(normalized);
          try {
            localStorage.setItem(savedStorageKey, JSON.stringify(normalized));
          } catch {
            // ignore storage limits
          }
        }
      } catch {
        // Keep localStorage cache if offline
      }
    };

    fetchSavedPosts();
    return () => {
      cancelled = true;
    };
  }, [currentUserId, savedStorageKey]);

  const toggleSavePost = async (e, postId) => {
    if (e) e.stopPropagation();
    setOpenMenuPostKey(null);

    const targetId = String(postId);
    const previousIds = savedPostIds;
    const exists = previousIds.includes(targetId);
    const optimisticNext = exists
      ? previousIds.filter((id) => id !== targetId)
      : [targetId, ...previousIds];

    setSavedPostIds(optimisticNext);
    try {
      localStorage.setItem(savedStorageKey, JSON.stringify(optimisticNext));
    } catch {
      // ignore storage limits
    }
    showToast(exists ? 'Removed from saved bulletins.' : 'Bulletin saved to your account.');

    if (!currentUserId) return;

    try {
      const res = await fetch(`/baseApi/PostRouter/save/${targetId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setSavedPostIds(previousIds);
        try {
          localStorage.setItem(savedStorageKey, JSON.stringify(previousIds));
        } catch {
          // ignore storage limits
        }
        showToast(data.message || 'Could not sync saved bulletin.');
        return;
      }

      if (Array.isArray(data.savedPosts)) {
        const normalized = data.savedPosts.map((id) => String(id));
        setSavedPostIds(normalized);
        try {
          localStorage.setItem(savedStorageKey, JSON.stringify(normalized));
        } catch {
          // ignore storage limits
        }
      }
    } catch {
      setSavedPostIds(previousIds);
      try {
        localStorage.setItem(savedStorageKey, JSON.stringify(previousIds));
      } catch {
        // ignore storage limits
      }
      showToast('Network error while syncing saved bulletin.');
    }
  };

  const handleClearSavedPosts = async () => {
    if (savedPostIds.length === 0) return;

    const previousIds = savedPostIds;
    setSavedPostIds([]);
    setOnlySaved(false);
    try {
      localStorage.setItem(savedStorageKey, JSON.stringify([]));
    } catch {
      // ignore storage limits
    }
    showToast('Cleared all saved bulletins.');

    if (!currentUserId) return;

    try {
      const res = await fetch('/baseApi/PostRouter/saved/clear', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setSavedPostIds(previousIds);
        try {
          localStorage.setItem(savedStorageKey, JSON.stringify(previousIds));
        } catch {
          // ignore storage limits
        }
        showToast(data.message || 'Could not clear saved bulletins on server.');
      }
    } catch {
      setSavedPostIds(previousIds);
      try {
        localStorage.setItem(savedStorageKey, JSON.stringify(previousIds));
      } catch {
        // ignore storage limits
      }
      showToast('Network error while clearing saved bulletins.');
    }
  };

  // Track scroll position for floating Scroll-to-Top button
  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Unread Chat Badge Count
  const [totalMessageCount, setTotalMessageCount] = useState(() => {
    try {
      const uid = currentUser?._id || currentUser?.id;
      return uid ? Math.max(0, Number(localStorage.getItem(`chatUnreadCount_${uid}`) || 0)) : 0;
    } catch {
      return 0;
    }
  });

  // Standalone Media Lightbox State
  const [lightboxMedia, setLightboxMedia] = useState(null);

  // Post Creation Modal State
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [postFormData, setPostFormData] = useState({
    title: '',
    sector: userSector,
    category: 'announcement',
    priority: 'normal',
    content: '',
    allowDownload: true,
    mediaFile: null
  });
  const [postMediaPreview, setPostMediaPreview] = useState(null);
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);

  // Sector Profile + Archive Overlay State
  const [activeSectorArchive, setActiveSectorArchive] = useState(null);
  const [isSectorProfileModalOpen, setIsSectorProfileModalOpen] = useState(false);

  // Watched Stories Tracking
  const watchedStorageKey = `bati_watched_stories_${currentUserId || 'guest'}`;
  const [watchedStoryIds, setWatchedStoryIds] = useState(() => {
    try {
      const saved = localStorage.getItem(watchedStorageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(watchedStorageKey);
      setWatchedStoryIds(saved ? JSON.parse(saved) : []);
    } catch {
      setWatchedStoryIds([]);
    }
  }, [watchedStorageKey]);

  // Close open 3-dot menu, hours popover, or quick hub popover when clicking outside
  useEffect(() => {
    if (!openMenuPostKey && !openHoursPostKey && !isQuickHubOpen) return;
    const handleOutsideClick = (e) => {
      if (openMenuPostKey) {
        setOpenMenuPostKey(null);
      }
      if (openHoursPostKey) {
        setOpenHoursPostKey(null);
      }
      if (isQuickHubOpen && quickHubRef.current && !quickHubRef.current.contains(e.target)) {
        setIsQuickHubOpen(false);
        setIsHubSectorsExpanded(false);
      }
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [openMenuPostKey, openHoursPostKey, isQuickHubOpen]);

  // Share Modal (Fallback when native device share is unavailable)
  const [sharePostItem, setSharePostItem] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);

  // Story Viewer & Multi-Slide Tracking
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [storyProgress, setStoryProgress] = useState(0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [storyToDelete, setStoryToDelete] = useState(null);

  // Story Creation Modal
  const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
  const [storyFormData, setStoryFormData] = useState({
    title: '',
    sector: userSector,
    badge: 'URGENT BRIEFING',
    content: '',
    mediaFiles: []
  });
  const [storyMediaPreviews, setStoryMediaPreviews] = useState([]);
  const [isSubmittingStory, setIsSubmittingStory] = useState(false);

  // My Stories Archive Drawer
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  const persistUnreadCount = useCallback(
    (count) => {
      const safe = Math.max(0, Number(count || 0));
      setTotalMessageCount(safe);
      if (currentUserId && typeof window !== 'undefined') {
        try {
          localStorage.setItem(`chatUnreadCount_${currentUserId}`, String(safe));
        } catch {
          // ignore storage errors
        }
      }
    },
    [currentUserId]
  );

  const refreshChatBadgeCount = useCallback(async () => {
    if (!currentUserId) {
      setTotalMessageCount(0);
      return;
    }
    try {
      const res = await fetch(
        `/baseApi/ChatRouter/conversations?userId=${encodeURIComponent(
          String(currentUserId)
        )}`,
        { credentials: 'include' }
      );
      const data = await res.json();
      if (res.ok) {
        if (typeof data.totalUnreadCount === 'number') {
          persistUnreadCount(data.totalUnreadCount);
        } else if (Array.isArray(data.conversations)) {
          const sum = data.conversations.reduce(
            (acc, conv) => acc + getUnreadCountFromConv(conv, currentUserId),
            0
          );
          persistUnreadCount(sum);
        }
      }
    } catch {
      // ignore badge refresh errors
    }
  }, [currentUserId, persistUnreadCount]);

  useEffect(() => {
    if (!currentUserId) {
      setTotalMessageCount(0);
      return;
    }
    try {
      const cached = Number(localStorage.getItem(`chatUnreadCount_${currentUserId}`) || 0);
      setTotalMessageCount(Math.max(0, cached));
    } catch {
      // ignore
    }
    refreshChatBadgeCount();

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshChatBadgeCount();
      }
    }, 6000);

    const handleUnreadUpdate = (event) => {
      const detail = event?.detail || {};
      if (detail.userId && String(detail.userId) !== String(currentUserId)) return;
      if (typeof detail.totalUnreadCount === 'number') {
        persistUnreadCount(detail.totalUnreadCount);
      } else {
        refreshChatBadgeCount();
      }
    };

    const handleNotificationsReset = (event) => {
      const detail = event?.detail || {};
      if (detail.userId && String(detail.userId) !== String(currentUserId)) return;
      persistUnreadCount(0);
    };

    const handleWindowFocus = () => {
      if (document.visibilityState === 'visible') {
        refreshChatBadgeCount();
      }
    };

    window.addEventListener('chat:unread:updated', handleUnreadUpdate);
    window.addEventListener('chat:notifications:reset', handleNotificationsReset);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('visibilitychange', handleWindowFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('chat:unread:updated', handleUnreadUpdate);
      window.removeEventListener('chat:notifications:reset', handleNotificationsReset);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('visibilitychange', handleWindowFocus);
    };
  }, [currentUserId, refreshChatBadgeCount, persistUnreadCount]);

  const getPostAuthorId = (post) => {
    if (!post) return null;
    if (typeof post.userId === 'object' && post.userId !== null) {
      return post.userId._id || post.userId.id || null;
    }
    return post.userId || null;
  };

  const getPostAuthorName = (post) => {
    if (!post) return 'Post Author';
    if (typeof post.userId === 'object' && post.userId !== null) {
      return (
        post.userId.userName ||
        post.userId.name ||
        post.poster?.name ||
        post.sector ||
        'Post Author'
      );
    }
    return post.poster?.name || post.poster?.userName || post.sector || 'Post Author';
  };

  const handleOpenMessage = (e, post, targetUser) => {
    if (e) e.stopPropagation();
    setOpenMenuPostKey(null);

    if (!currentUserId) {
      showToast('Please sign in to submit a Civic Ticket.');
      return;
    }

    const params = new URLSearchParams();
    if (targetUser?.sector || post?.sector) {
      params.set('sector', String(targetUser?.sector || post?.sector));
    }
    if (post?._id) params.set('postId', String(post._id));

    navigate(`/tickets?${params.toString()}`);
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'Just now';
    const now = new Date();
    const past = new Date(dateString);
    const diffSec = Math.floor((now - past) / 1000);

    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return `${diffDay}d`;
    return past.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getStoryViewCount = (story) => {
    if (!story) return 0;
    if (Array.isArray(story.views)) return story.views.length;
    if (typeof story.viewsCount === 'number') return story.viewsCount;
    if (typeof story.views === 'number') return story.views;
    return 0;
  };

  const getStoryLikeCount = (story) => {
    if (!story) return 0;
    if (Array.isArray(story.likes)) return story.likes.length;
    if (typeof story.likesCount === 'number') return story.likesCount;
    return 0;
  };

  const hasUserLikedStory = (story) => {
    if (!story || !currentUserId) return false;
    if (Array.isArray(story.likes)) {
      return story.likes.some((id) => String(id?._id || id) === String(currentUserId));
    }
    return Boolean(story.likedByCurrentUser);
  };

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);

        const [postRes, storyRes, sectorRes] = await Promise.all([
          fetch('/baseApi/PostRouter/getall', { credentials: 'include' }),
          fetch('/baseApi/PostRouter/stories/getall', { credentials: 'include' }),
          fetch('/baseApi/SectorRouter/getsectors').catch(() => null)
        ]);

        const postData = await postRes.json();
        const storyData = await storyRes.json();
        const sectorData = sectorRes ? await sectorRes.json().catch(() => null) : null;

        if (!postRes.ok) {
          throw new Error(postData.message || 'Failed to load bulletins.');
        }

        setPosts(postData.posts || postData || []);
        if (storyRes.ok) {
          setStoriesList(storyData.stories || []);
        }
        if (sectorData && sectorData.sectors && sectorData.sectors.length > 0) {
          setSectorsList(sectorData.sectors);
        }
      } catch (err) {
        setErrorMessage(err.message || 'An unexpected error occurred.');
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) return url;
    return `http://localhost:5000${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const isVideoUrl = (url) => {
    if (!url) return false;
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
    return videoExtensions.some((ext) => url.toLowerCase().endsWith(ext)) || url.startsWith('data:video');
  };

  const getPostMediaItems = (post) => {
    if (!post) return [];
    if (Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0) {
      return post.mediaUrls.filter(Boolean);
    }
    if (post.mediaUrl) {
      return [post.mediaUrl];
    }
    return [];
  };

  const openPostLightbox = (post, startIndex = 0) => {
    const rawItems = getPostMediaItems(post);
    if (rawItems.length === 0) return;
    setLightboxMedia({
      items: rawItems.map((u) => resolveMediaUrl(u)),
      activeIndex: Math.min(Math.max(0, startIndex), rawItems.length - 1),
      title: post.title,
      post
    });
  };

  const isPostDownloadAllowed = (post) => {
    if (!post) return true;
    if (typeof post.allowDownload === 'boolean') return post.allowDownload;
    if (typeof post.disableDownload === 'boolean') return !post.disableDownload;
    return true;
  };

  const getDownloadFileName = (post, mediaUrl, index = 0) => {
    const cleanPath = (mediaUrl || '').split('?')[0];
    const extMatch = cleanPath.match(/\.(mp4|webm|ogg|mov|jpg|jpeg|png|gif|webp)$/i);
    const fallbackExt = isVideoUrl(mediaUrl) ? '.mp4' : '.jpg';
    const ext = extMatch ? extMatch[0].toLowerCase() : fallbackExt;

    const slug = (post?.title || 'bati-city-media')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40);

    const suffix = index > 0 ? `-${index + 1}` : '';
    return `${slug || 'bati-city-media'}${suffix}${ext}`;
  };

  const handleDownloadMedia = async (e, post, specificUrl = null, index = 0) => {
    e.stopPropagation();
    setOpenMenuPostKey(null);
    const targetUrl = specificUrl || getPostMediaItems(post)[index] || post?.mediaUrl;
    if (!post || !targetUrl) return;

    if (!isPostDownloadAllowed(post)) {
      showToast('The poster disabled downloading for this media.');
      return;
    }

    const fullUrl = resolveMediaUrl(targetUrl);
    const fileName = getDownloadFileName(post, targetUrl, index);

    try {
      setDownloadingPostId(post._id);
      const response = await fetch(fullUrl);
      if (!response.ok) throw new Error('Network response failed');

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
      showToast('Download started!');
    } catch {
      const link = document.createElement('a');
      link.href = fullUrl;
      link.download = fileName;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast('Opening file download...');
    } finally {
      setDownloadingPostId(null);
    }
  };

  const handleCopySpecificPostLink = (e, post) => {
    e.stopPropagation();
    setOpenMenuPostKey(null);
    const url = `${window.location.origin}/?post=${post._id}`;
    navigator.clipboard.writeText(url);
    showToast('Post link copied to clipboard!');
  };

  const handleTogglePostDownloadPermission = async (e, post) => {
    e.stopPropagation();
    setOpenMenuPostKey(null);
    const authorId = getPostAuthorId(post);
    const canManage =
      isSuperAdmin || (currentUserId && authorId && String(authorId) === String(currentUserId));

    if (!canManage) {
      showToast('Only the poster or superadmin can change download settings.');
      return;
    }

    const nextAllowDownload = !isPostDownloadAllowed(post);

    setPosts((prev) =>
      prev.map((p) =>
        p._id === post._id
          ? { ...p, allowDownload: nextAllowDownload, disableDownload: !nextAllowDownload }
          : p
      )
    );

    try {
      const res = await fetch(`/baseApi/PostRouter/update/${post._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ allowDownload: nextAllowDownload })
      });

      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.post) {
          setPosts((prev) => prev.map((p) => (p._id === post._id ? data.post : p)));
        }
      }
      showToast(
        nextAllowDownload
          ? 'Downloads enabled for this post.'
          : 'Downloads disabled for this post.'
      );
    } catch {
      showToast(
        nextAllowDownload
          ? 'Downloads enabled for this post.'
          : 'Downloads disabled for this post.'
      );
    }
  };

  const handlePostFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPostFormData((prev) => ({ ...prev, mediaFile: file }));
    setPostMediaPreview({
      url: URL.createObjectURL(file),
      type: file.type,
      name: file.name
    });
  };

  const handleCreatePostSubmit = async (e) => {
    e.preventDefault();
    if (!isOfficerOrAdmin) {
      showToast('Only designated municipal officers or Kentiba can publish posts.');
      return;
    }
    if (!postFormData.title.trim() || !postFormData.content.trim()) {
      showToast('Please enter both a title and content.');
      return;
    }

    try {
      setIsSubmittingPost(true);
      const formData = new FormData();
      formData.append('title', postFormData.title.trim());
      formData.append('sector', isSuperAdmin ? postFormData.sector : userSector);
      formData.append('category', postFormData.category);
      formData.append('priority', postFormData.priority);
      formData.append('content', postFormData.content.trim());
      formData.append('allowDownload', String(postFormData.allowDownload));
      formData.append('userId', currentUserId);

      if (postFormData.mediaFile) {
        formData.append('media', postFormData.mediaFile);
      }

      const res = await fetch('/baseApi/PostRouter/create', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.post || data._id)) {
        const createdPost = data.post || data;
        const normalizedPost = {
          allowDownload: postFormData.allowDownload,
          ...createdPost
        };
        setPosts((prev) => [normalizedPost, ...prev]);
        setIsCreatePostOpen(false);
        setPostFormData({
          title: '',
          sector: userSector,
          category: 'announcement',
          priority: 'normal',
          content: '',
          allowDownload: true,
          mediaFile: null
        });
        setPostMediaPreview(null);
        showToast('Bulletin published!');
      } else {
        showToast(data.message || 'Failed to publish post.');
      }
    } catch {
      showToast('Unable to publish post. Please try again.');
    } finally {
      setIsSubmittingPost(false);
    }
  };

  const getStoryMediaItems = (story) => {
    if (!story) return [];
    if (story.mediaUrls && story.mediaUrls.length > 0) return story.mediaUrls;
    if (story.mediaUrl) return [story.mediaUrl];
    return [];
  };

  const getSectorBadgeContent = (postOrSectorName, fallbackPost = null) => {
    const sectorName =
      typeof postOrSectorName === 'string'
        ? postOrSectorName
        : postOrSectorName?.sector || 'Bati City Administration';
    const postObj = typeof postOrSectorName === 'object' ? postOrSectorName : fallbackPost;

    const matchedSector = sectorsList?.find((s) => s.name === sectorName);
    const logoUrl =
      matchedSector?.profileImage ||
      matchedSector?.profilePic ||
      postObj?.sectorAvatar ||
      matchedSector?.avatar ||
      matchedSector?.logo;

    if (logoUrl) {
      return (
        <img
          src={resolveMediaUrl(logoUrl)}
          alt={sectorName}
          className="w-full h-full object-cover rounded-full"
        />
      );
    }

    const words = sectorName
      .replace(/[()]/g, '')
      .split(/\s+/)
      .filter((w) => !['of', 'the', 'and'].includes(w.toLowerCase()));

    const initials = words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    return <span className="text-xs font-black tracking-tight">{initials || 'BT'}</span>;
  };

  const handleOpenSectorArchive = (e, post) => {
    e.stopPropagation();
    const sectorName = post.sector || 'Bati City Administration';
    setIsSectorProfileModalOpen(false);
    setActiveSectorArchive({
      sectorName,
      clickedPostId: post._id,
      samplePost: post
    });
  };

  const handleExitSectorArchive = () => {
    setIsSectorProfileModalOpen(false);
    setActiveSectorArchive(null);
  };

  const handleOpenStory = async (idx) => {
    setActiveStoryIndex(idx);
    setActiveSlideIndex(0);
    setStoryProgress(0);

    const story = storiesList[idx];
    if (!story?._id) return;

    const alreadyWatchedLocally = watchedStoryIds.includes(story._id);
    if (!alreadyWatchedLocally) {
      const updatedWatched = [...watchedStoryIds, story._id];
      setWatchedStoryIds(updatedWatched);
      try {
        localStorage.setItem(watchedStorageKey, JSON.stringify(updatedWatched));
      } catch (e) { }

      setStoriesList((prev) =>
        prev.map((s) => {
          if (s._id !== story._id) return s;
          if (Array.isArray(s.views)) {
            const viewerKey = currentUserId || 'guest';
            const exists = s.views.some(
              (v) => String(v?.userId || v?._id || v) === String(viewerKey)
            );
            return exists
              ? s
              : {
                ...s,
                views: [
                  ...s.views,
                  currentUserId ? { userId: currentUserId } : { viewer: 'guest' }
                ]
              };
          }
          if (typeof s.viewsCount === 'number') {
            return { ...s, viewsCount: s.viewsCount + 1 };
          }
          if (typeof s.views === 'number') {
            return { ...s, views: s.views + 1 };
          }
          return { ...s, viewsCount: 1 };
        })
      );
    }

    try {
      const res = await fetch(`/baseApi/PostRouter/stories/view/${story._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId || null })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStoriesList((prev) =>
          prev.map((s) => {
            if (s._id !== story._id) return s;
            if (data.story) return { ...s, ...data.story };
            if (Array.isArray(data.views)) return { ...s, views: data.views };
            if (typeof data.viewsCount === 'number') return { ...s, viewsCount: data.viewsCount };
            if (typeof data.views === 'number') return { ...s, views: data.views };
            return s;
          })
        );
      }
    } catch (err) { }
  };

  const handleLikeStory = async (storyId) => {
    if (!currentUserId) {
      showToast('Please sign in to like stories.');
      return;
    }

    const viewerStr = String(currentUserId);

    setStoriesList((prev) =>
      prev.map((s) => {
        if (s._id !== storyId) return s;
        if (Array.isArray(s.likes)) {
          const hasLiked = s.likes.some((id) => String(id?._id || id) === viewerStr);
          return {
            ...s,
            likes: hasLiked
              ? s.likes.filter((id) => String(id?._id || id) !== viewerStr)
              : [...s.likes, currentUserId]
          };
        }
        const currentlyLiked = Boolean(s.likedByCurrentUser);
        const currentCount = typeof s.likesCount === 'number' ? s.likesCount : 0;
        return {
          ...s,
          likedByCurrentUser: !currentlyLiked,
          likesCount: currentlyLiked ? Math.max(0, currentCount - 1) : currentCount + 1
        };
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
      if (res.ok) {
        setStoriesList((prev) =>
          prev.map((s) => {
            if (s._id !== storyId) return s;
            if (data.story) return { ...s, ...data.story };
            if (Array.isArray(data.likes)) return { ...s, likes: data.likes };
            if (typeof data.likesCount === 'number') {
              return {
                ...s,
                likesCount: data.likesCount,
                likedByCurrentUser:
                  typeof data.liked === 'boolean' ? data.liked : s.likedByCurrentUser
              };
            }
            return s;
          })
        );
      }
    } catch (err) { }
  };

  const handleNextSlideOrStory = () => {
    if (activeStoryIndex === null) return;
    const currentStory = storiesList[activeStoryIndex];
    const mediaItems = getStoryMediaItems(currentStory);

    if (activeSlideIndex < mediaItems.length - 1) {
      setActiveSlideIndex((prev) => prev + 1);
      setStoryProgress(0);
    } else if (activeStoryIndex < storiesList.length - 1) {
      handleOpenStory(activeStoryIndex + 1);
    } else {
      setActiveStoryIndex(null);
    }
  };

  const handlePrevSlideOrStory = () => {
    if (activeStoryIndex === null) return;
    if (activeSlideIndex > 0) {
      setActiveSlideIndex((prev) => prev - 1);
      setStoryProgress(0);
    } else if (activeStoryIndex > 0) {
      handleOpenStory(activeStoryIndex - 1);
    }
  };

  useEffect(() => {
    let timer;
    let progressInterval;

    if (activeStoryIndex !== null && storiesList.length > 0) {
      setStoryProgress(0);
      const duration = 8000;
      const intervalTime = 80;
      const increment = (intervalTime / duration) * 100;

      progressInterval = setInterval(() => {
        setStoryProgress((prev) => (prev >= 100 ? 100 : prev + increment));
      }, intervalTime);

      timer = setTimeout(() => {
        handleNextSlideOrStory();
      }, duration);
    }

    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval);
    };
  }, [activeStoryIndex, activeSlideIndex, storiesList.length]);

  const togglePostComments = (postId) => {
    setCommentInput('');
    setOpenCommentsPostId((prev) => (prev === postId ? null : postId));
  };

  const toggleExpandPost = (postId) => {
    setExpandedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleLike = async (postId) => {
    if (!currentUser) {
      showToast('Please sign in to react to bulletins.');
      return;
    }

    setPosts((prev) =>
      prev.map((p) => {
        if (p._id !== postId) return p;
        const likes = p.likes || [];
        const dislikes = p.dislikes || [];
        const hasLiked = likes.includes(currentUserId);
        const hasDisliked = dislikes.includes(currentUserId);

        return {
          ...p,
          likes: hasLiked ? likes.filter((id) => id !== currentUserId) : [...likes, currentUserId],
          dislikes: hasDisliked ? dislikes.filter((id) => id !== currentUserId) : dislikes
        };
      })
    );

    try {
      const res = await fetch(`/baseApi/PostRouter/like/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId })
      });
      const data = await res.json();
      if (res.ok) {
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, likes: data.likes, dislikes: data.dislikes } : p))
        );
      }
    } catch (err) { }
  };

  const triggerDoubleTapLike = (post) => {
    setHeartBurstPostId(post._id);
    setTimeout(() => setHeartBurstPostId((prev) => (prev === post._id ? null : prev)), 650);
    if (!post.likes?.includes(currentUserId)) {
      handleLike(post._id);
    }
  };

  const handleDislike = async (postId) => {
    if (!currentUser) {
      showToast('Please sign in to react to bulletins.');
      return;
    }

    setPosts((prev) =>
      prev.map((p) => {
        if (p._id !== postId) return p;
        const likes = p.likes || [];
        const dislikes = p.dislikes || [];
        const hasLiked = likes.includes(currentUserId);
        const hasDisliked = dislikes.includes(currentUserId);

        return {
          ...p,
          dislikes: hasDisliked ? dislikes.filter((id) => id !== currentUserId) : [...dislikes, currentUserId],
          likes: hasLiked ? likes.filter((id) => id !== currentUserId) : likes
        };
      })
    );

    try {
      const res = await fetch(`/baseApi/PostRouter/dislike/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId })
      });
      const data = await res.json();
      if (res.ok) {
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, likes: data.likes, dislikes: data.dislikes } : p))
        );
      }
    } catch (err) { }
  };

  /**
   * Opens the native device share sheet immediately (no network delay before gesture),
   * and updates the share count in the background.
   */
  const handleShareClick = async (post) => {
    const shareUrl = `${window.location.origin}/?post=${post._id}`;
    const sharePayload = {
      title: post.title,
      text: `${post.title} - Official Announcement from ${post.sector || 'Bati City Administration'}`,
      url: shareUrl
    };

    fetch(`/baseApi/PostRouter/share/${post._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.sharesCount !== undefined) {
          setPosts((prev) =>
            prev.map((p) => (p._id === post._id ? { ...p, sharesCount: data.sharesCount } : p))
          );
        }
      })
      .catch(() => { });

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(sharePayload);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    setSharePostItem(post);
    setLinkCopied(false);
  };

  const copyPostUrlToClipboard = () => {
    const url = `${window.location.origin}/?post=${sharePostItem?._id || ''}`;
    navigator.clipboard.writeText(url);
    setLinkCopied(true);
    showToast('Bulletin link copied to clipboard!');
    setTimeout(() => setLinkCopied(false), 2500);
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    if (!currentUser) {
      showToast('Please sign in to leave a comment.');
      return;
    }
    if (!commentInput.trim()) return;

    const newCommentTemp = {
      _id: 'temp-' + Date.now(),
      userId: currentUserId,
      userName: currentUserName,
      userRole: currentUserRole,
      text: commentInput.trim(),
      likes: [],
      createdAt: new Date().toISOString()
    };

    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId ? { ...p, comments: [...(p.comments || []), newCommentTemp] } : p
      )
    );
    const typedText = commentInput.trim();
    setCommentInput('');

    try {
      const res = await fetch(`/baseApi/PostRouter/comment/${postId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: currentUserId,
          userName: currentUserName,
          userRole: currentUserRole,
          text: typedText
        })
      });
      const data = await res.json();

      if (res.ok && data.comments) {
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, comments: data.comments } : p))
        );
      }
    } catch (err) { }
  };

  const handleLikeComment = async (postId, commentId) => {
    if (!currentUserId) {
      showToast('Please sign in to like a comment.');
      return;
    }

    const viewerStr = String(currentUserId);

    setPosts((prev) =>
      prev.map((p) => {
        if (p._id !== postId) return p;
        return {
          ...p,
          comments: (p.comments || []).map((c) => {
            if (String(c._id) !== String(commentId)) return c;
            const currentLikes = Array.isArray(c.likes) ? c.likes : [];
            const alreadyLiked = currentLikes.some(
              (id) => String(id?._id || id) === viewerStr
            );
            return {
              ...c,
              likes: alreadyLiked
                ? currentLikes.filter((id) => String(id?._id || id) !== viewerStr)
                : [...currentLikes, currentUserId]
            };
          })
        };
      })
    );

    try {
      const res = await fetch(`/baseApi/PostRouter/comment/like/${postId}/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.comments) {
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, comments: data.comments } : p))
        );
      }
    } catch (err) { }
  };

  const handleDeleteComment = async (postId, commentId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId
          ? { ...p, comments: (p.comments || []).filter((c) => c._id !== commentId) }
          : p
      )
    );

    try {
      const res = await fetch(`/baseApi/PostRouter/comment/${postId}/${commentId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok && data.comments) {
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, comments: data.comments } : p))
        );
        showToast('Comment deleted.');
      }
    } catch (err) { }
  };

  const handleStoryFilesChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const combinedFiles = [...storyFormData.mediaFiles, ...selectedFiles].slice(0, 10);
    setStoryFormData({ ...storyFormData, mediaFiles: combinedFiles });

    const newPreviews = combinedFiles.map((file) => ({
      url: URL.createObjectURL(file),
      type: file.type,
      name: file.name
    }));
    setStoryMediaPreviews(newPreviews);
  };

  const handleRemoveStoryFile = (indexToRemove) => {
    const updatedFiles = storyFormData.mediaFiles.filter((_, i) => i !== indexToRemove);
    const updatedPreviews = storyMediaPreviews.filter((_, i) => i !== indexToRemove);
    setStoryFormData({ ...storyFormData, mediaFiles: updatedFiles });
    setStoryMediaPreviews(updatedPreviews);
  };

  const handleCreateStorySubmit = async (e) => {
    e.preventDefault();
    if (!isOfficerOrAdmin) {
      showToast('Only designated municipal officers or Kentiba can publish stories.');
      return;
    }
    if (!storyFormData.title || !storyFormData.content) {
      showToast('Please provide both title and content.');
      return;
    }

    try {
      setIsSubmittingStory(true);
      const formData = new FormData();
      formData.append('title', storyFormData.title);
      formData.append('sector', isSuperAdmin ? storyFormData.sector : userSector);
      formData.append('badge', storyFormData.badge);
      formData.append('content', storyFormData.content);
      formData.append('userId', currentUserId);

      storyFormData.mediaFiles.forEach((file) => {
        formData.append('media', file);
      });

      const res = await fetch('/baseApi/PostRouter/stories/create', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      const data = await res.json();
      if (res.ok && data.story) {
        setStoriesList((prev) => {
          const filtered = prev.filter((s) => String(s.userId) !== String(currentUserId));
          return [data.story, ...filtered];
        });
        setIsCreateStoryOpen(false);
        setStoryFormData({
          title: '',
          sector: userSector,
          badge: 'URGENT BRIEFING',
          content: '',
          mediaFiles: []
        });
        setStoryMediaPreviews([]);
        showToast('24-Hour story published successfully!');
      } else {
        showToast(data.message || 'Failed to publish story.');
      }
    } catch (err) {
    } finally {
      setIsSubmittingStory(false);
    }
  };

  const handleDeleteStory = (story, e) => {
    if (e) e.stopPropagation();
    if (String(story.userId) !== String(currentUserId) && !isSuperAdmin) {
      showToast('Unauthorized to delete this story.');
      return;
    }

    setStoryToDelete(story);
    setShowDeleteModal(true);
  };

  const confirmDeleteStory = async () => {
    if (!storyToDelete) return;

    try {
      const res = await fetch(`/baseApi/PostRouter/stories/delete/${storyToDelete._id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setStoriesList((prev) => prev.filter((s) => String(s._id) !== String(storyToDelete._id)));
        if (activeStory && String(activeStory._id) === String(storyToDelete._id)) {
          setActiveStoryIndex(null);
        }
        showToast('Story deleted successfully.');
        setShowDeleteModal(false);
        setStoryToDelete(null);
      } else {
        showToast(data.message || 'Failed to delete story. Please try again.');
      }
    } catch (err) {
      showToast('Unable to delete story. Please check your connection and try again.');
    }
  };

  const urgentPost = useMemo(() => {
    return posts.find((p) => p.priority === 'urgent') || posts[0] || null;
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts
      .filter((post) => {
        if (onlySaved && !savedPostIds.includes(String(post._id))) return false;

        const matchesSearch =
          post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.sector?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesSector = activeSector === 'all' || post.sector === activeSector;
        const matchesCategory = activeCategory === 'all' || post.category === activeCategory;

        return matchesSearch && matchesSector && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === 'popular') {
          const aEng = (a.likes?.length || 0) + (a.comments?.length || 0) + (a.sharesCount || 0);
          const bEng = (b.likes?.length || 0) + (b.comments?.length || 0) + (b.sharesCount || 0);
          return bEng - aEng;
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [posts, searchQuery, activeSector, activeCategory, sortBy, onlySaved, savedPostIds]);

  const latestPerSectorPosts = useMemo(() => {
    if (onlySaved) return filteredPosts;
    const seenSectors = new Set();
    return filteredPosts.filter((post) => {
      const sectorKey = (post.sector || 'Bati City Administration').trim().toLowerCase();
      if (seenSectors.has(sectorKey)) return false;
      seenSectors.add(sectorKey);
      return true;
    });
  }, [filteredPosts, onlySaved]);

  const sectorArchivePosts = useMemo(() => {
    if (!activeSectorArchive) return [];
    const matching = posts.filter(
      (p) => (p.sector || 'Bati City Administration') === activeSectorArchive.sectorName
    );
    const clicked = matching.find((p) => p._id === activeSectorArchive.clickedPostId);
    const others = matching.filter((p) => p._id !== activeSectorArchive.clickedPostId);
    return clicked ? [clicked, ...others] : matching;
  }, [activeSectorArchive, posts]);

  const sectorArchiveStories = useMemo(() => {
    if (!activeSectorArchive) return [];
    return storiesList.filter(
      (s) => (s.sector || 'Bati City Administration') === activeSectorArchive.sectorName
    );
  }, [activeSectorArchive, storiesList]);

  const myArchivedStories = storiesList.filter(
    (story) => story.userId && String(story.userId) === String(currentUserId)
  );

  const scrollToPost = (postId) => {
    const el = document.getElementById(`post-${postId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const renderPostCard = (post, options = {}) => {
    const { keyPrefix = '', enableSectorClick = true, domId = null } = options;
    const menuKey = `${keyPrefix}${post._id}`;
    const authorId = getPostAuthorId(post);
    const authorName = getPostAuthorName(post);
    const isPostAuthor = Boolean(currentUserId && authorId && String(authorId) === String(currentUserId));
    const canMessageAuthor = Boolean(currentUserId && authorId && !isPostAuthor);

    const isLiked = post.likes?.includes(currentUserId);
    const isDisliked = post.dislikes?.includes(currentUserId);
    const isSaved = savedPostIds.includes(String(post._id));
    const isCommentsOpen = openCommentsPostId === post._id;
    const isMenuOpen = openMenuPostKey === menuKey;
    const isExpanded = !!expandedPosts[post._id];
    const isLongText = (post.content?.length || 0) > 260;
    const downloadAllowed = isPostDownloadAllowed(post);
    const canManageDownload = isSuperAdmin || isPostAuthor;
    const postMediaList = getPostMediaItems(post);
    const postSectorMeta = sectorsList?.find(
      (s) => s.name === (post.sector || 'Bati City Administration')
    );
    const sectorOpStatus = getSectorOperatingStatus(postSectorMeta);

    return (
      <article
        id={domId || undefined}
        key={menuKey}
        className="relative bg-slate-900 border border-slate-800 rounded-2xl shadow-lg"
      >
        <div className="p-4 pb-2.5 flex items-start justify-between gap-2 sm:gap-3 relative">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              title={
                enableSectorClick
                  ? `Open ${post.sector || 'Bati City Administration'} profile & posts archive`
                  : post.sector || 'Bati City Administration'
              }
              onClick={enableSectorClick ? (e) => handleOpenSectorArchive(e, post) : undefined}
              className={`w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 flex items-center justify-center text-sm font-black text-white flex-shrink-0 shadow overflow-hidden transition ${enableSectorClick
                ? 'hover:ring-2 hover:ring-indigo-400 cursor-pointer'
                : 'cursor-default'
                }`}
            >
              {getSectorBadgeContent(post)}
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-bold text-white leading-snug break-words">
                  {post.sector || 'Bati City Administration'}
                </span>
                <HiCheckBadge className="w-4 h-4 text-sky-400 flex-shrink-0" />
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 flex-wrap mt-0.5">
                <span>{formatTimeAgo(post.createdAt)}</span>
                <span>•</span>
                <span className="text-indigo-400 font-medium capitalize">
                  {post.category || 'Official Bulletin'}
                </span>
                <span>•</span>
                <div
                  className="relative inline-flex items-center group/hours"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenHoursPostKey((prev) => (prev === menuKey ? null : menuKey))
                    }
                    aria-expanded={openHoursPostKey === menuKey}
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold whitespace-nowrap transition cursor-pointer hover:underline ${
                      sectorOpStatus.isOpen
                        ? 'text-emerald-400'
                        : 'text-slate-400 hover:text-indigo-300'
                    }`}
                  >
                    <HiClock className="w-3 h-3 shrink-0" />
                    <span>
                      {sectorOpStatus.isOpen ? 'Official Sector • Active' : 'Official Sector • Hours'}
                    </span>
                  </button>

                  {/* Hover / Click Institutional Hours Popover */}
                  <div
                    className={`absolute left-0 top-full mt-1.5 w-56 rounded-xl bg-slate-950 border border-slate-800 shadow-2xl p-3 z-30 text-left space-y-2 transition-all duration-150 ${
                      openHoursPostKey === menuKey
                        ? 'opacity-100 pointer-events-auto translate-y-0'
                        : 'opacity-0 pointer-events-none -translate-y-1 group-hover/hours:opacity-100 group-hover/hours:pointer-events-auto group-hover/hours:translate-y-0'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                        Institutional Status
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                          sectorOpStatus.isOpen
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {sectorOpStatus.isOpen ? 'Active' : 'Closed'}
                      </span>
                    </div>
                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">Hours:</span>
                        <span className="font-semibold text-white">{sectorOpStatus.hoursLabel}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">Days:</span>
                        <span className="font-medium text-slate-200">{sectorOpStatus.daysLabel}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">Zone:</span>
                        <span className="font-mono text-[10px] text-slate-300">{sectorOpStatus.timezone}</span>
                      </div>
                    </div>
                    {enableSectorClick && (
                      <button
                        type="button"
                        onClick={(e) => {
                          setOpenHoursPostKey(null);
                          handleOpenSectorArchive(e, post);
                          setIsSectorProfileModalOpen(true);
                        }}
                        className="w-full pt-1.5 border-t border-slate-800 text-left text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                      >
                        Open Full Sector Profile &rarr;
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {canMessageAuthor && (
              <button
                type="button"
                onClick={(e) =>
                  handleOpenMessage(e, post, {
                    _id: authorId,
                    name: authorName,
                    sector: post.sector
                  })
                }
                title={`Message ${authorName}`}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-[11px] font-semibold transition cursor-pointer"
              >
                <HiChatBubbleLeftRight className="w-3.5 h-3.5" />
                <span>Civic Ticket</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => toggleSavePost(e, post._id)}
              title={isSaved ? 'Remove bookmark' : 'Save bulletin'}
              aria-label={isSaved ? 'Remove bookmark' : 'Save bulletin'}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer ${isSaved
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-slate-800/70 border-slate-700/60 text-slate-300 hover:text-white'
                }`}
            >
              {isSaved ? (
                <HiBookmark className="w-4 h-4" />
              ) : (
                <HiOutlineBookmark className="w-4 h-4" />
              )}
            </button>

            {post.priority === 'urgent' && (
              <span className="px-2.5 py-0.5 bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[10px] font-bold rounded-full">
                Urgent
              </span>
            )}

            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                aria-label="Post options"
                onClick={() => setOpenMenuPostKey(isMenuOpen ? null : menuKey)}
                className="group w-9 h-9 rounded-full bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-600 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <HiEllipsisVertical className="w-6 h-6 stroke-[2.2]" />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-52 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl py-1.5 z-30 text-xs">
                  <button
                    type="button"
                    onClick={(e) => toggleSavePost(e, post._id)}
                    className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                  >
                    {isSaved ? (
                      <HiBookmark className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    ) : (
                      <HiOutlineBookmark className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    )}
                    <span>{isSaved ? 'Remove Saved Post' : 'Save Bulletin'}</span>
                  </button>

                  {canMessageAuthor && (
                    <button
                      type="button"
                      onClick={(e) =>
                        handleOpenMessage(e, post, {
                          _id: authorId,
                          name: authorName,
                          sector: post.sector
                        })
                      }
                      className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                    >
                      <HiChatBubbleLeftRight className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                      <span>Civic Ticket</span>
                    </button>
                  )}

                  {postMediaList.length > 0 && (
                    downloadAllowed ? (
                      <button
                        type="button"
                        onClick={(e) => handleDownloadMedia(e, post, postMediaList[0], 0)}
                        disabled={downloadingPostId === post._id}
                        className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                      >
                        <HiArrowDownTray className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                        <span>
                          {downloadingPostId === post._id
                            ? 'Downloading...'
                            : `Download ${isVideoUrl(postMediaList[0]) ? 'Video' : 'Photo'}`}
                        </span>
                      </button>
                    ) : (
                      <div className="w-full px-3.5 py-2 text-amber-300/80 flex items-center gap-2 text-[11px]">
                        <HiLockClosed className="w-4 h-4 flex-shrink-0" />
                        <span>Download disabled by poster</span>
                      </div>
                    )
                  )}

                  <button
                    type="button"
                    onClick={(e) => handleCopySpecificPostLink(e, post)}
                    className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                  >
                    <HiLink className="w-4 h-4 text-sky-400 flex-shrink-0" />
                    <span>Copy Post Link</span>
                  </button>

                  {postMediaList.length > 0 && canManageDownload && (
                    <button
                      type="button"
                      onClick={(e) => handleTogglePostDownloadPermission(e, post)}
                      className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium border-t border-slate-800/80 mt-1 pt-2 transition cursor-pointer"
                    >
                      <HiLockClosed className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      <span>
                        {downloadAllowed ? 'Disable Media Download' : 'Allow Media Download'}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-4 pb-3 space-y-1.5">
          <h2 className="text-[15px] font-extrabold text-white leading-snug">
            {post.title}
          </h2>

          <p className="text-[13.5px] text-slate-200 leading-relaxed whitespace-pre-line">
            {isLongText && !isExpanded
              ? `${post.content.slice(0, 260)}...`
              : post.content}
            {isLongText && (
              <button
                onClick={() => toggleExpandPost(post._id)}
                className="ml-1.5 text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                {isExpanded ? 'See less' : 'See more'}
              </button>
            )}
          </p>
        </div>

        {postMediaList.length === 1 && (
          <div className="relative w-full bg-slate-950 border-y border-slate-800/80">
            {heartBurstPostId === post._id && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                <HiHeart className="w-16 h-16 text-rose-500 drop-shadow-2xl animate-ping" />
              </div>
            )}

            {isVideoUrl(postMediaList[0]) ? (
              <FeedVideoPlayer
                src={resolveMediaUrl(postMediaList[0])}
                downloadAllowed={downloadAllowed}
                isGlobalMuted={isFeedVideoMuted}
                onToggleMute={() => setIsFeedVideoMuted((m) => !m)}
                onOpenLightbox={() => openPostLightbox(post, 0)}
                onDoubleTapLike={() => triggerDoubleTapLike(post)}
              />
            ) : (
              <img
                src={resolveMediaUrl(postMediaList[0])}
                alt={post.title}
                onContextMenu={!downloadAllowed ? (e) => e.preventDefault() : undefined}
                draggable={downloadAllowed}
                onClick={(e) => {
                  e.stopPropagation();
                  const now = Date.now();
                  const prevTap = lastImageTapRef.current[post._id] || 0;
                  if (now - prevTap < 280) {
                    lastImageTapRef.current[post._id] = 0;
                    triggerDoubleTapLike(post);
                    return;
                  }
                  lastImageTapRef.current[post._id] = now;
                  openPostLightbox(post, 0);
                }}
                className="w-full max-h-[300px] object-cover cursor-zoom-in"
              />
            )}
          </div>
        )}

        {postMediaList.length > 1 && (
          <div className="w-full bg-slate-950 border-y border-slate-800/80 p-1">
            <div className="grid grid-cols-2 gap-1">
              {postMediaList.slice(0, 4).map((mediaUrl, idx) => {
                const remainingCount = postMediaList.length - 4;
                const isLastVisibleWithMore = idx === 3 && remainingCount > 0;
                const spansFullRow = postMediaList.length === 3 && idx === 0;

                return (
                  <div
                    key={`${post._id}-media-${idx}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      openPostLightbox(post, idx);
                    }}
                    className={`relative bg-black overflow-hidden rounded-lg cursor-zoom-in group ${spansFullRow ? 'col-span-2 h-52' : 'h-40 sm:h-44'
                      }`}
                  >
                    {isVideoUrl(mediaUrl) ? (
                      <video
                        src={resolveMediaUrl(mediaUrl)}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={resolveMediaUrl(mediaUrl)}
                        alt={`${post.title} - ${idx + 1}`}
                        onContextMenu={!downloadAllowed ? (e) => e.preventDefault() : undefined}
                        draggable={downloadAllowed}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-200"
                      />
                    )}

                    {isLastVisibleWithMore && (
                      <div className="absolute inset-0 bg-slate-800/75 flex items-center justify-center text-lg font-black text-white font-mono">
                        +{remainingCount}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="px-4 py-2.5 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white inline-flex items-center justify-center">
                <HiHeart className="w-2.5 h-2.5" />
              </span>
              <span>{post.likes?.length || 0}</span>
            </span>
            {(post.dislikes?.length || 0) > 0 && (
              <span className="text-slate-500">
                {post.dislikes.length} dislikes
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => togglePostComments(post._id)}
              className="hover:underline cursor-pointer"
            >
              {post.comments?.length || 0} comments
            </button>
            <span>{post.sharesCount || 0} shares</span>
          </div>
        </div>

        <div className="mx-3 border-t border-slate-800 py-1 grid grid-cols-4 gap-1 text-xs font-semibold text-slate-400">
          <button
            onClick={() => handleLike(post._id)}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800/80 transition cursor-pointer ${isLiked ? 'text-rose-500 font-bold' : ''
              }`}
          >
            {isLiked ? <HiHeart className="w-4 h-4" /> : <HiOutlineHeart className="w-4 h-4" />}
            <span>Like</span>
          </button>

          <button
            onClick={() => handleDislike(post._id)}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800/80 transition cursor-pointer ${isDisliked ? 'text-amber-400 font-bold' : ''
              }`}
          >
            {isDisliked ? (
              <HiHandThumbDown className="w-4 h-4" />
            ) : (
              <HiOutlineHandThumbDown className="w-4 h-4" />
            )}
            <span>Dislike</span>
          </button>

          <button
            onClick={() => togglePostComments(post._id)}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800/80 transition cursor-pointer ${isCommentsOpen ? 'text-indigo-400 font-bold bg-slate-800/50' : ''
              }`}
          >
            <HiChatBubbleOvalLeftEllipsis className="w-4 h-4" />
            <span>Comment</span>
          </button>

          <button
            onClick={() => handleShareClick(post)}
            className="py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800/80 transition cursor-pointer"
          >
            <HiShare className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>

        {isCommentsOpen && (
          <div className="px-4 py-4 bg-slate-950/80 border-t border-slate-800/90 rounded-b-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Comments ({post.comments?.length || 0})
              </span>
              <span className="text-[10px] text-slate-500">
                Like any comment to show support
              </span>
            </div>

            <form
              onSubmit={(e) => handleAddComment(e, post._id)}
              className="flex items-center gap-2.5"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-xs font-extrabold text-white flex-shrink-0 shadow">
                {currentUserName.slice(0, 1).toUpperCase()}
              </div>
              <div className="flex-1 flex items-center bg-slate-900/95 border border-slate-800 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/15 rounded-2xl px-3.5 py-2 transition">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder={`Write a comment as ${currentUserName}...`}
                  autoFocus
                  className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!commentInput.trim()}
                  className="ml-2 px-2.5 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-30 flex items-center gap-1 text-[11px] font-bold transition cursor-pointer"
                >
                  <HiPaperAirplane className="w-3.5 h-3.5" />
                  <span>Post</span>
                </button>
              </div>
            </form>

            <div className="space-y-2.5 max-h-68 overflow-y-auto pr-1">
              {post.comments && post.comments.length > 0 ? (
                post.comments.map((c, idx) => {
                  const commentLikes = Array.isArray(c.likes) ? c.likes : [];
                  const isCommentLiked =
                    currentUserId &&
                    commentLikes.some(
                      (id) => String(id?._id || id) === String(currentUserId)
                    );
                  const canMessageCommenter = Boolean(
                    currentUserId &&
                    c.userId &&
                    String(c.userId) !== String(currentUserId)
                  );

                  return (
                    <div
                      key={c._id || idx}
                      className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-slate-900/65 hover:bg-slate-900 border border-slate-800/75 transition"
                    >
                      <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700/70 flex items-center justify-center text-xs font-extrabold text-indigo-300 flex-shrink-0 mt-0.5">
                        {(c.userName || 'C').slice(0, 1).toUpperCase()}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-white">
                              {c.userName || 'Citizen'}
                            </span>
                            {(c.userRole === 'admin' || c.userRole === 'superadmin') && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 bg-sky-500/15 text-sky-400 border border-sky-500/25 rounded-full font-bold">
                                <HiCheckBadge className="w-3 h-3" /> Official
                              </span>
                            )}
                            <span
                              title={c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Just now'}
                              className="text-[10px] text-slate-400 font-medium"
                            >
                              • {formatTimeAgo(c.createdAt)}
                            </span>
                          </div>

                          {(String(c.userId) === String(currentUserId) || isOfficerOrAdmin) && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(post._id, c._id)}
                              title="Delete comment"
                              className="text-slate-600 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/10 transition cursor-pointer"
                            >
                              <HiTrash className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <p className="text-xs text-slate-200 leading-relaxed break-words">
                          {c.text}
                        </p>

                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleLikeComment(post._id, c._id)}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold transition cursor-pointer ${isCommentLiked
                              ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold'
                              : 'text-slate-400 hover:text-rose-400 hover:bg-slate-800/80'
                              }`}
                          >
                            {isCommentLiked ? (
                              <HiHeart className="w-3.5 h-3.5 text-rose-500" />
                            ) : (
                              <HiOutlineHeart className="w-3.5 h-3.5" />
                            )}
                            <span>{isCommentLiked ? 'Liked' : 'Like'}</span>
                            {commentLikes.length > 0 && (
                              <span className="font-mono text-[10px] px-1 rounded-full bg-black/25">
                                {commentLikes.length}
                              </span>
                            )}
                          </button>

                          {canMessageCommenter && (
                            <button
                              type="button"
                              onClick={(e) =>
                                handleOpenMessage(e, post, {
                                  _id: c.userId,
                                  name: c.userName || 'Citizen',
                                  role: c.userRole || 'user'
                                })
                              }
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold text-indigo-400 hover:text-white hover:bg-indigo-600/80 transition cursor-pointer"
                            >
                              <HiChatBubbleLeftRight className="w-3.5 h-3.5" />
                              <span>Message</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-500 text-center py-2">
                  No comments yet. Write the first comment above.
                </p>
              )}
            </div>
          </div>
        )}
      </article>
    );
  };

  const activeStory = activeStoryIndex !== null ? storiesList[activeStoryIndex] : null;
  const activeStoryMediaItems = getStoryMediaItems(activeStory);
  const currentSlideUrl = activeStoryMediaItems[activeSlideIndex] || '';

  const isSectorArchiveOpen = Boolean(activeSectorArchive);
  const shouldBlurMainFeed = isSectorArchiveOpen || Boolean(lightboxMedia);
  const matchedSectorMeta = activeSectorArchive
    ? sectorsList.find((s) => s.name === activeSectorArchive.sectorName)
    : null;

  const lightboxCurrentUrl = lightboxMedia
    ? lightboxMedia.items[lightboxMedia.activeIndex] || ''
    : '';
  const lightboxIsVideo = isVideoUrl(lightboxCurrentUrl);

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white pt-3 pb-24 font-sans relative overflow-x-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 max-w-[calc(100vw-2rem)] flex items-center gap-2 px-4 py-2.5 bg-indigo-950/95 border border-indigo-500/40 text-indigo-200 rounded-2xl shadow-2xl text-xs font-semibold">
          <HiInformationCircle className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Main Feed */}
      <div
        className={`max-w-2xl mx-auto px-3 sm:px-4 space-y-4 transition-all duration-300 ${shouldBlurMainFeed
          ? 'filter blur-md opacity-40 pointer-events-none select-none'
          : ''
          }`}
      >
        {/* 1. Live Emergency Banner */}
        {urgentPost && (
          <div
            onClick={() => scrollToPost(urgentPost._id)}
            className="flex items-center justify-between gap-3 bg-gradient-to-r from-rose-950/80 via-slate-900 to-slate-900 border border-rose-900/60 px-4 py-2.5 rounded-2xl shadow-lg cursor-pointer hover:border-rose-500/60 transition group"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <span className="flex items-center gap-1 px-2.5 py-0.5 bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider rounded-full flex-shrink-0 animate-pulse">
                <HiMegaphone className="w-3.5 h-3.5" />
                Live Alert
              </span>
              <span className="text-xs font-bold text-white truncate group-hover:text-rose-300 transition">
                {urgentPost.title}
              </span>
            </div>
            <span className="text-[11px] font-bold text-rose-400 font-mono flex-shrink-0">
              View &darr;
            </span>
          </div>
        )}

        {/* 2. Compact Top Portal Bar, Inline Search & Combined Quick Hub */}
        <div className="bg-slate-900 border border-slate-800 px-3.5 py-2.5 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between gap-2.5 flex-wrap sm:flex-nowrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-lg flex-shrink-0">
                🏛️
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <h1 className="text-sm font-black text-white tracking-tight truncate">
                    Bati City Administration
                  </h1>
                  <HiCheckBadge className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                </div>
                <p className="text-[10px] text-slate-400 truncate">
                  Official Civic Feed • 20 Municipal Bureaus
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <div className="relative flex-1 sm:w-44 md:w-52">
                <HiMagnifyingGlass className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search updates..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-full pl-8 pr-6 py-1 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    title="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs leading-none cursor-pointer"
                  >
                    &times;
                  </button>
                )}
              </div>

              {/* Single Container Button with One Indicator Icon for Chat, Stories, Saved & Sectors */}
              <div className="relative flex-shrink-0" ref={quickHubRef}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsQuickHubOpen((prev) => {
                      const next = !prev;
                      if (!next) setIsHubSectorsExpanded(false);
                      return next;
                    });
                  }}
                  aria-expanded={isQuickHubOpen}
                  aria-label="Open Chat, Stories, Saved, and Sectors menu"
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold transition cursor-pointer ${isQuickHubOpen
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/25'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80'
                    }`}
                >
                  <HiSquares2X2 className={`w-3.5 h-3.5 ${isQuickHubOpen ? 'text-white' : 'text-indigo-600 dark:text-indigo-300'}`} />
                  <span>Hub</span>
                  {totalMessageCount > 0 && (
                    <span className="min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-mono font-extrabold inline-flex items-center justify-center">
                      {totalMessageCount > 99 ? '99+' : totalMessageCount}
                    </span>
                  )}
                  <HiChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${isQuickHubOpen ? 'rotate-180' : ''
                      }`}
                  />
                </button>

                {isQuickHubOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-1.5 z-40 text-xs space-y-1"
                  >
                    {currentUserId && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsQuickHubOpen(false);
                          setIsHubSectorsExpanded(false);
                          navigate('/chat');
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-slate-200 hover:bg-slate-900 flex items-center justify-between gap-2 transition cursor-pointer"
                      >
                        <span className="flex items-center gap-2 font-semibold">
                          <HiChatBubbleLeftRight className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                          <span>Chat</span>
                        </span>
                        {totalMessageCount > 0 && (
                          <span className="min-w-5 h-5 px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-mono font-extrabold inline-flex items-center justify-center">
                            {totalMessageCount > 99 ? '99+' : totalMessageCount}
                          </span>
                        )}
                      </button>
                    )}

                    {isOfficerOrAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsQuickHubOpen(false);
                          setIsHubSectorsExpanded(false);
                          setIsArchiveOpen(true);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-slate-200 hover:bg-slate-900 flex items-center justify-between gap-2 transition cursor-pointer"
                      >
                        <span className="flex items-center gap-2 font-semibold">
                          <HiArchiveBox className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <span>Stories ({myArchivedStories.length})</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          Archive
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setIsQuickHubOpen(false);
                        setIsHubSectorsExpanded(false);
                        if (!currentUserId) {
                          showToast('Please sign in to submit a Civic Ticket.');
                          return;
                        }
                        navigate('/tickets');
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-indigo-200 bg-indigo-500/10 hover:bg-indigo-600 hover:text-white border border-indigo-500/25 flex items-center justify-between gap-2 transition cursor-pointer"
                    >
                      <span className="flex items-center gap-2 font-semibold">
                        <HiChatBubbleLeftRight className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                        <span>Civic Tickets</span>
                      </span>
                      <span className="text-[10px] font-mono text-indigo-300">
                        Send
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setOnlySaved((prev) => !prev);
                        setIsQuickHubOpen(false);
                        setIsHubSectorsExpanded(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition cursor-pointer ${onlySaved
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'text-slate-200 hover:bg-slate-900'
                        }`}
                    >
                      <span className="flex items-center gap-2 font-semibold">
                        <HiBookmark className="w-4 h-4 text-amber-400 flex-shrink-0" />
                        <span>Saved ({savedPostIds.length})</span>
                      </span>
                      <span className="text-[10px] font-mono text-amber-300">
                        {onlySaved ? 'Active' : 'Filter'}
                      </span>
                    </button>

                    {/* Sectors Row inside Hub with Expandable All Sectors List */}
                    <div className="pt-0.5">
                      <button
                        type="button"
                        onClick={() => setIsHubSectorsExpanded((prev) => !prev)}
                        aria-expanded={isHubSectorsExpanded}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition cursor-pointer ${activeSector !== 'all' || isHubSectorsExpanded
                          ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                          : 'text-slate-200 hover:bg-slate-900'
                          }`}
                      >
                        <span className="flex items-center gap-2 font-semibold min-w-0">
                          <HiBuildingOffice2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
                          <span className="truncate">
                            {activeSector === 'all'
                              ? `Sectors (${sectorsList.length})`
                              : activeSector}
                          </span>
                        </span>
                        <HiChevronDown
                          className={`w-3.5 h-3.5 flex-shrink-0 transition-transform ${isHubSectorsExpanded ? 'rotate-180' : ''
                            }`}
                        />
                      </button>

                      {isHubSectorsExpanded && (
                        <div className="mt-1 p-1 rounded-xl bg-slate-900/95 border border-slate-800 max-h-56 overflow-y-auto space-y-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setOnlySaved(false);
                              setActiveSector('all');
                              setIsQuickHubOpen(false);
                              setIsHubSectorsExpanded(false);
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-lg text-left text-[11px] font-bold flex items-center justify-between transition cursor-pointer ${activeSector === 'all' && !onlySaved
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-300 hover:bg-slate-800'
                              }`}
                          >
                            <span>All Bureaus</span>
                            <span className="font-mono text-[10px] opacity-80">
                              {posts.length}
                            </span>
                          </button>

                          {sectorsList.map((sec) => {
                            const count = posts.filter((p) => p.sector === sec.name).length;
                            const isSelected = activeSector === sec.name;

                            return (
                              <div
                                key={sec._id || sec.code || sec.name}
                                className={`w-full px-2 py-1 rounded-lg text-[11px] font-medium flex items-center justify-between gap-1.5 transition ${isSelected
                                  ? 'bg-indigo-600 text-white font-semibold'
                                  : 'text-slate-300 hover:bg-slate-800'
                                  }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOnlySaved(false);
                                    setActiveSector(isSelected ? 'all' : sec.name);
                                    setIsQuickHubOpen(false);
                                    setIsHubSectorsExpanded(false);
                                  }}
                                  className="flex-1 text-left flex items-center gap-1.5 min-w-0 py-0.5 cursor-pointer"
                                >
                                  <span className="flex-shrink-0">{sec.icon || '🏢'}</span>
                                  <span className="truncate">{sec.name}</span>
                                  {count > 0 && (
                                    <span className="font-mono text-[10px] px-1.5 rounded-full bg-black/30 flex-shrink-0">
                                      {count}
                                    </span>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setIsQuickHubOpen(false);
                                    setIsHubSectorsExpanded(false);
                                    if (!currentUserId) {
                                      showToast('Please sign in to send a Civic Ticket.');
                                      return;
                                    }
                                    navigate(`/tickets?sector=${encodeURIComponent(sec.name)}`);
                                  }}
                                  title={`Send Civic Ticket to ${sec.name}`}
                                  className="px-2 py-0.5 rounded-md bg-indigo-500/20 hover:bg-indigo-500 text-indigo-300 hover:text-white border border-indigo-500/30 text-[10px] font-semibold shrink-0 cursor-pointer transition"
                                >
                                  Ticket
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {savedPostIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsQuickHubOpen(false);
                          setIsHubSectorsExpanded(false);
                          handleClearSavedPosts();
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-rose-300 hover:bg-rose-500/15 flex items-center gap-2 font-semibold border-t border-slate-800/80 mt-1 pt-2 transition cursor-pointer"
                      >
                        <HiTrash className="w-4 h-4 text-rose-400 flex-shrink-0" />
                        <span>Clear Saved ({savedPostIds.length})</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 4. Compact Category & Sort Filter Bar */}
        <div className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition cursor-pointer flex-shrink-0 ${activeCategory === cat.id
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-white'
                    }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-300 text-[11px] rounded-lg px-2 py-0.5 focus:outline-none cursor-pointer flex-shrink-0"
            >
              <option value="latest">Newest</option>
              <option value="popular">Top Posts</option>
            </select>
          </div>
        </div>

        {/* 3. Circular Stories Tray */}
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <HiFire className="text-amber-400 w-4 h-4" /> Flash Stories
            </span>
            <span className="text-[10px] text-slate-500 font-mono">24h Updates</span>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none">
            {isOfficerOrAdmin && (
              <div
                onClick={() => setIsCreateStoryOpen(true)}
                className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer group"
              >
                <div className="w-16 h-16 rounded-full p-[3px] border-2 border-dashed border-indigo-500 group-hover:border-indigo-400 group-hover:scale-105 transition duration-200 flex items-center justify-center bg-slate-950">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition">
                    <HiPlus className="w-5 h-5" />
                  </div>
                </div>
                <span className="text-[10px] font-bold text-indigo-400 group-hover:text-indigo-300 transition">
                  Add Story
                </span>
              </div>
            )}

            {storiesList.length === 0 && !isOfficerOrAdmin && (
              <div className="w-full py-2.5 text-center text-xs text-slate-500 italic">
                No active 24-hour stories right now.
              </div>
            )}

            {storiesList.map((story, idx) => {
              const isWatched =
                watchedStoryIds.includes(story._id) ||
                (Array.isArray(story.views) &&
                  story.views.some(
                    (view) => String(view?.userId || view?._id || view) === String(currentUserId)
                  ));
              const thumbUrl = getStoryMediaItems(story)[0] || '';

              return (
                <div
                  key={story._id || idx}
                  onClick={() => handleOpenStory(idx)}
                  className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer group relative"
                >
                  <div
                    style={{
                      borderRadius: '50%',
                      ...(isWatched
                        ? {
                          background: 'conic-gradient(#475569, #334155, #64748b, #475569)'
                        }
                        : {
                          background:
                            'conic-gradient(#f59e0b, #f43f5e, #8b5cf6, #06b6d4, #10b981, #f59e0b)'
                        })
                    }}
                    className={`w-16 h-16 aspect-square shrink-0 rounded-full p-[3px] transition duration-200 shadow-md flex items-center justify-center ${isWatched ? 'opacity-75' : 'group-hover:scale-105'
                      }`}
                  >
                    <div
                      style={{ borderRadius: '50%' }}
                      className="w-full h-full aspect-square rounded-full p-[2px] bg-slate-900 flex items-center justify-center overflow-hidden"
                    >
                      <div
                        style={{ borderRadius: '50%' }}
                        className="w-full h-full aspect-square rounded-full bg-slate-950 flex items-center justify-center text-white overflow-hidden"
                      >
                        {thumbUrl ? (
                          isVideoUrl(thumbUrl) ? (
                            <video
                              src={resolveMediaUrl(thumbUrl)}
                              style={{ borderRadius: '50%' }}
                              className="w-full h-full object-cover rounded-full"
                              muted
                            />
                          ) : (
                            <img
                              src={resolveMediaUrl(thumbUrl)}
                              alt=""
                              style={{ borderRadius: '50%' }}
                              className="w-full h-full object-cover rounded-full"
                            />
                          )
                        ) : (
                          <span className="text-[11px] font-mono font-bold text-amber-300">
                            {story.sector ? story.sector.slice(0, 2).toUpperCase() : 'BT'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-semibold transition tracking-tight max-w-[66px] truncate text-center ${isWatched
                      ? 'text-slate-500'
                      : 'text-slate-200 group-hover:text-amber-300'
                      }`}
                  >
                    {story.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. Single-Column Post Feed */}
        {loading ? (
          <div className="text-center py-20 text-slate-400 flex flex-col items-center space-y-3">
            <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs">Loading feed...</p>
          </div>
        ) : errorMessage ? (
          <div className="bg-rose-950/40 border border-rose-800/60 p-4 rounded-2xl text-rose-300 text-xs">
            {errorMessage}
          </div>
        ) : latestPerSectorPosts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 p-10 rounded-2xl text-center text-slate-400 space-y-1.5">
            <p className="text-sm font-bold text-white">No posts found</p>
            <p className="text-xs">
              {onlySaved
                ? 'You have not saved any bulletins yet. Tap the bookmark icon on any post.'
                : 'Try clearing your search or choosing "All Bureaus" inside Hub > Sectors.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {latestPerSectorPosts.map((post) =>
              renderPostCard(post, {
                domId: `post-${post._id}`,
                enableSectorClick: true
              })
            )}
          </div>
        )}
      </div>

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && !shouldBlurMainFeed && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          title="Back to top"
          className="fixed bottom-20 right-4 z-30 w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/30 border border-indigo-400/40 flex items-center justify-center transition cursor-pointer"
        >
          <HiArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Lightbox with All Images in Post Shown Below */}
      {lightboxMedia && (
        <div
          onClick={() => setLightboxMedia(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 gap-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center justify-center gap-3"
          >
            <div className="w-full flex items-center justify-between px-1">
              <span className="text-xs font-mono font-bold text-white bg-black/75 border border-white/20 px-3 py-1 rounded-full">
                {lightboxMedia.activeIndex + 1} / {lightboxMedia.items.length}
              </span>

              <div className="flex items-center gap-2">
                {lightboxMedia.post && isPostDownloadAllowed(lightboxMedia.post) && (
                  <button
                    type="button"
                    onClick={(e) =>
                      handleDownloadMedia(
                        e,
                        lightboxMedia.post,
                        lightboxMedia.items[lightboxMedia.activeIndex],
                        lightboxMedia.activeIndex
                      )
                    }
                    className="w-10 h-10 rounded-full bg-black/75 hover:bg-indigo-600 text-white border border-white/20 flex items-center justify-center shadow-xl transition cursor-pointer"
                    title="Download current media"
                    aria-label="Download media"
                  >
                    <HiArrowDownTray className="w-5 h-5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxMedia(null)}
                  className="w-10 h-10 rounded-full bg-black/75 hover:bg-rose-600 text-white border border-white/20 flex items-center justify-center shadow-xl transition cursor-pointer"
                  title="Close"
                  aria-label="Close media preview"
                >
                  <HiXMark className="w-6 h-6 stroke-[2.2]" />
                </button>
              </div>
            </div>

            <div className="relative w-full flex items-center justify-center">
              {lightboxMedia.items.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxMedia((prev) => ({
                      ...prev,
                      activeIndex:
                        prev.activeIndex === 0 ? prev.items.length - 1 : prev.activeIndex - 1
                    }))
                  }
                  className="absolute left-2 z-10 w-9 h-9 rounded-full bg-black/75 hover:bg-indigo-600 border border-white/20 text-white flex items-center justify-center shadow-lg transition cursor-pointer"
                  aria-label="Previous image"
                >
                  <HiChevronLeft className="w-5 h-5" />
                </button>
              )}

              {lightboxIsVideo ? (
                <video
                  key={lightboxCurrentUrl}
                  src={lightboxCurrentUrl}
                  controls
                  autoPlay
                  playsInline
                  controlsList={
                    lightboxMedia.post && !isPostDownloadAllowed(lightboxMedia.post)
                      ? 'nodownload'
                      : undefined
                  }
                  onContextMenu={
                    lightboxMedia.post && !isPostDownloadAllowed(lightboxMedia.post)
                      ? (e) => e.preventDefault()
                      : undefined
                  }
                  className="max-h-[68vh] max-w-full rounded-2xl object-contain bg-black shadow-2xl border border-slate-800/80"
                />
              ) : (
                <img
                  src={lightboxCurrentUrl}
                  alt={lightboxMedia.title || 'Post media'}
                  draggable={lightboxMedia.post ? isPostDownloadAllowed(lightboxMedia.post) : true}
                  onContextMenu={
                    lightboxMedia.post && !isPostDownloadAllowed(lightboxMedia.post)
                      ? (e) => e.preventDefault()
                      : undefined
                  }
                  className="max-h-[68vh] max-w-full rounded-2xl object-contain shadow-2xl border border-slate-800/80"
                />
              )}

              {lightboxMedia.items.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxMedia((prev) => ({
                      ...prev,
                      activeIndex: (prev.activeIndex + 1) % prev.items.length
                    }))
                  }
                  className="absolute right-2 z-10 w-9 h-9 rounded-full bg-black/75 hover:bg-indigo-600 border border-white/20 text-white flex items-center justify-center shadow-lg transition cursor-pointer"
                  aria-label="Next image"
                >
                  <HiChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {lightboxMedia.items.length > 1 && (
              <div className="w-full max-w-3xl bg-slate-900/95 border border-slate-800 rounded-2xl p-2.5 shadow-2xl">
                <div className="flex items-center justify-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
                  {lightboxMedia.items.map((itemUrl, idx) => {
                    const isSelected = idx === lightboxMedia.activeIndex;
                    return (
                      <button
                        key={`lb-thumb-${idx}`}
                        type="button"
                        onClick={() =>
                          setLightboxMedia((prev) => ({ ...prev, activeIndex: idx }))
                        }
                        className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition cursor-pointer ${isSelected
                          ? 'border-indigo-500 ring-2 ring-indigo-500/40 scale-105'
                          : 'border-slate-800 opacity-65 hover:opacity-100 hover:border-slate-600'
                          }`}
                      >
                        {isVideoUrl(itemUrl) ? (
                          <video src={itemUrl} muted className="w-full h-full object-cover" />
                        ) : (
                          <img
                            src={itemUrl}
                            alt={`Thumbnail ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Post Modal */}
      {isCreatePostOpen && (
        <div
          onClick={() => setIsCreatePostOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreatePostSubmit}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl overflow-y-auto max-h-[90vh]"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white">Publish Official Bulletin</h3>
                <p className="text-[10px] text-slate-400">Configure post details & media download permissions</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatePostOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300">Post Title</label>
              <input
                type="text"
                placeholder="Enter bulletin title..."
                value={postFormData.title}
                onChange={(e) => setPostFormData({ ...postFormData, title: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Category</label>
                <select
                  value={postFormData.category}
                  onChange={(e) => setPostFormData({ ...postFormData, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">Priority</label>
                <select
                  value={postFormData.priority}
                  onChange={(e) => setPostFormData({ ...postFormData, priority: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300">Content</label>
              <textarea
                rows={3}
                placeholder="Write the full post content..."
                value={postFormData.content}
                onChange={(e) => setPostFormData({ ...postFormData, content: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-white">Allow Media Download</p>
                <p className="text-[10px] text-slate-400">
                  {postFormData.allowDownload
                    ? 'Anyone can download the attached photo or video.'
                    : 'Downloading is disabled for this photo or video.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={postFormData.allowDownload}
                onClick={() =>
                  setPostFormData((prev) => ({ ...prev, allowDownload: !prev.allowDownload }))
                }
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer flex-shrink-0 ${postFormData.allowDownload
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-amber-300 border border-amber-500/30'
                  }`}
              >
                {postFormData.allowDownload ? 'Allowed' : 'Not Allowed'}
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-slate-300">
                Attach Photo or Video (Optional)
              </label>
              <label className="border-2 border-dashed border-slate-800 hover:border-indigo-500/60 bg-slate-950/60 rounded-2xl p-3.5 flex flex-col items-center justify-center gap-1 cursor-pointer">
                <span className="text-xs font-semibold text-slate-300">
                  {postMediaPreview ? postMediaPreview.name : 'Choose image or video file'}
                </span>
                <span className="text-[10px] text-slate-500">JPG, PNG, WEBP, MP4, MOV</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handlePostFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmittingPost}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
            >
              {isSubmittingPost ? 'Publishing...' : 'Publish Post'}
            </button>
          </form>
        </div>
      )}

      {/* Sector Profile + Archive Overlay */}
      {isSectorArchiveOpen && (
        <div
          onClick={handleExitSectorArchive}
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-md overflow-y-auto pt-4 pb-24 px-3 sm:px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl mx-auto space-y-4"
          >
            <div className="sticky top-13 z-20 bg-slate-900/95 backdrop-blur-lg border border-indigo-500/40 rounded-2xl p-4 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsSectorProfileModalOpen(true)}
                  title={`Open full profile for ${activeSectorArchive.sectorName}`}
                  className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer group rounded-xl p-1.5 -m-1.5 hover:bg-slate-800/60 transition"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 ring-2 ring-indigo-400/50 group-hover:ring-indigo-300 flex items-center justify-center text-base font-black text-white flex-shrink-0 shadow-lg overflow-hidden transition">
                    {getSectorBadgeContent(
                      activeSectorArchive.sectorName,
                      activeSectorArchive.samplePost
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 font-bold">
                        Sector Profile
                      </span>
                      <HiCheckBadge className="w-4 h-4 text-sky-400 flex-shrink-0" />
                      <span className="text-[10px] text-indigo-300 opacity-80 group-hover:opacity-100 underline">
                        View Full Details &rarr;
                      </span>
                    </div>
                    <h2 className="text-base font-black text-white group-hover:text-indigo-300 transition truncate">
                      {activeSectorArchive.sectorName}
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      {matchedSectorMeta?.code ? `${matchedSectorMeta.code} • ` : ''}
                      {sectorArchivePosts.length} {sectorArchivePosts.length === 1 ? 'Post' : 'Posts'} •{' '}
                      {sectorArchiveStories.length}{' '}
                      {sectorArchiveStories.length === 1 ? 'Story' : 'Stories'}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleExitSectorArchive}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-200 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 text-xs font-bold transition cursor-pointer flex-shrink-0"
                >
                  <HiArrowLeft className="w-4 h-4" />
                  <span>Exit</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-2xl mt-14">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <HiArchiveBox className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                    {activeSectorArchive.sectorName} Archive ({sectorArchivePosts.length})
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400">
                  Showing all posts from this sector
                </span>
              </div>

              {sectorArchivePosts.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  No posts available for {activeSectorArchive.sectorName}.
                </div>
              ) : (
                <div className="space-y-4">
                  {sectorArchivePosts.map((sectorPost) => {
                    const isClickedPost = sectorPost._id === activeSectorArchive.clickedPostId;
                    return (
                      <div key={sectorPost._id} className="space-y-1.5">
                        {isClickedPost && (
                          <div className="px-2.5 py-1 inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-[10px] font-bold text-indigo-300">
                            <span>Selected Post</span>
                          </div>
                        )}
                        {renderPostCard(sectorPost, {
                          keyPrefix: 'sector-archive-',
                          enableSectorClick: false
                        })}
                      </div>
                    );
                  })}
                </div>
              )}

              {sectorArchiveStories.length > 0 && (
                <div className="pt-4 border-t border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                    <HiFire className="w-4 h-4 text-amber-400" />
                    <span>Sector Stories ({sectorArchiveStories.length})</span>
                  </div>
                  <div className="space-y-2">
                    {sectorArchiveStories.map((st) => (
                      <div
                        key={st._id}
                        onClick={() => {
                          const idxInStories = storiesList.findIndex((x) => x._id === st._id);
                          if (idxInStories !== -1) {
                            handleExitSectorArchive();
                            handleOpenStory(idxInStories);
                          }
                        }}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950 hover:bg-slate-800/90 border border-slate-800 cursor-pointer transition"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{st.title}</p>
                          <p className="text-[11px] text-slate-400 line-clamp-1">{st.content}</p>
                        </div>
                        <span className="text-[10px] font-mono text-amber-400 flex-shrink-0">
                          View Story &rarr;
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Sector Profile Modal (Opened by clicking Sector Header/Avatar in Archive View) */}
      {isSectorProfileModalOpen && activeSectorArchive && (() => {
        const opStatus = getSectorOperatingStatus(matchedSectorMeta);
        return (
          <div
            onClick={() => setIsSectorProfileModalOpen(false)}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-indigo-500/40 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 ring-2 ring-indigo-400/50 flex items-center justify-center text-lg font-black text-white flex-shrink-0 shadow-lg overflow-hidden">
                    {getSectorBadgeContent(
                      activeSectorArchive.sectorName,
                      activeSectorArchive.samplePost
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {matchedSectorMeta?.code && (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-[10px] font-mono font-bold text-indigo-300">
                          {matchedSectorMeta.code}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-400">
                        <HiCheckBadge className="w-3.5 h-3.5" />
                        Verified Bureau
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-white leading-snug mt-1">
                      {activeSectorArchive.sectorName}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border mt-1 ${
                        opStatus.isOpen
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      <HiClock className="w-3 h-3" />
                      <span>{opStatus.badgeText}</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsSectorProfileModalOpen(false)}
                  aria-label="Close sector profile"
                  className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <HiXMark className="w-5 h-5" />
                </button>
              </div>

              {matchedSectorMeta?.description && (
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5">
                  {matchedSectorMeta.description}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                    <HiUser className="w-3.5 h-3.5 text-indigo-400" /> Sector Head
                  </span>
                  <p className="font-semibold text-white">
                    {matchedSectorMeta?.headName || 'Sector Director'}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                    <HiClock className="w-3.5 h-3.5 text-emerald-400" /> Operating Hours
                  </span>
                  <p className="font-semibold text-white">{opStatus.hoursLabel}</p>
                  <p className="text-[10px] text-slate-400">
                    {opStatus.daysLabel} ({opStatus.timezone})
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                    <HiMapPin className="w-3.5 h-3.5 text-amber-400" /> Office Location
                  </span>
                  <p className="font-semibold text-white">
                    {matchedSectorMeta?.location || 'Bati Municipal Administrative Complex'}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                    <HiPhone className="w-3.5 h-3.5 text-sky-400" /> Contact Info
                  </span>
                  <p className="font-semibold text-white truncate">
                    {matchedSectorMeta?.phone || '+251 33 666 0100'}
                  </p>
                  {matchedSectorMeta?.email && (
                    <p className="text-[10px] text-indigo-300 truncate flex items-center gap-1">
                      <HiEnvelope className="w-3 h-3 shrink-0" />
                      <span>{matchedSectorMeta.email}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800">
                <div className="text-[11px] text-slate-400 font-mono">
                  {sectorArchivePosts.length} Bulletins • {sectorArchiveStories.length} Stories
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSectorProfileModalOpen(false);
                      handleExitSectorArchive();
                      if (!currentUserId) {
                        showToast('Please sign in to submit a Civic Ticket.');
                        return;
                      }
                      navigate(`/tickets?sector=${encodeURIComponent(activeSectorArchive.sectorName)}`);
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <HiChatBubbleLeftRight className="w-4 h-4" />
                    <span>Civic Ticket</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSectorProfileModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Share Modal (Desktop Fallback) */}
      {sharePostItem && (
        <div
          onClick={() => setSharePostItem(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Share Post</h3>
              <button
                onClick={() => setSharePostItem(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400 line-clamp-2">{sharePostItem.title}</p>
            <button
              onClick={copyPostUrlToClipboard}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <HiLink className="w-4 h-4" />
              <span>{linkCopied ? 'Link Copied!' : 'Copy Post Link'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Multi-Slide Story Viewer Modal */}
      {activeStory && (
        <div
          onClick={() => setActiveStoryIndex(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative flex flex-col justify-between"
          >
            <div className="w-full flex items-center gap-1 px-2 pt-2 bg-slate-950/60">
              {(activeStoryMediaItems.length > 0 ? activeStoryMediaItems : [null]).map((_, slideIdx) => {
                let widthPercent = 0;
                if (slideIdx < activeSlideIndex) widthPercent = 100;
                else if (slideIdx === activeSlideIndex) widthPercent = storyProgress;

                return (
                  <div key={slideIdx} className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-75"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="p-4 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/60">
              <div className="flex items-center gap-2.5 min-w-0">
                {(() => {
                  const secMeta = sectorsList.find((s) => s.name === activeStory.sector);
                  const secPic = secMeta?.profilePic || secMeta?.avatar;
                  const slideFallback = activeStoryMediaItems[0];
                  const avatarSrc = secPic ? resolveMediaUrl(secPic) : slideFallback && !isVideoUrl(slideFallback) ? resolveMediaUrl(slideFallback) : '';
                  return avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={activeStory.sector || 'Sector'}
                      style={{ borderRadius: '50%' }}
                      className="w-10 h-10 aspect-square shrink-0 rounded-full object-cover border-2 border-indigo-400/60 shadow-md"
                    />
                  ) : (
                    <div
                      style={{ borderRadius: '50%' }}
                      className="w-10 h-10 aspect-square shrink-0 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs border-2 border-indigo-400/50"
                    >
                      {activeStory.sector?.slice(0, 2).toUpperCase() || 'BT'}
                    </div>
                  );
                })()}
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-white leading-tight">
                    {activeStory.title}
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    {activeStory.sector} • {formatTimeAgo(activeStory.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {(String(activeStory.userId) === String(currentUserId) || isSuperAdmin) && (
                  <button
                    type="button"
                    title="Delete this story"
                    aria-label="Delete this story"
                    onClick={(e) => handleDeleteStory(activeStory, e)}
                    className="w-8 h-8 rounded-full bg-rose-600/15 hover:bg-rose-600 text-rose-400 hover:text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <HiTrash className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setActiveStoryIndex(null)}
                  className="text-slate-400 hover:text-white p-1 cursor-pointer"
                  aria-label="Close story"
                >
                  <HiXMark className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="bg-black flex-1 flex items-center justify-center max-h-[380px] min-h-[240px] relative">
              {currentSlideUrl ? (
                isVideoUrl(currentSlideUrl) ? (
                  <video
                    key={currentSlideUrl}
                    src={resolveMediaUrl(currentSlideUrl)}
                    controls
                    autoPlay
                    playsInline
                    className="w-full max-h-[380px] object-contain bg-black"
                  />
                ) : (
                  <img
                    src={resolveMediaUrl(currentSlideUrl)}
                    alt=""
                    className="w-full max-h-[380px] object-cover"
                  />
                )
              ) : (
                <div className="p-6 text-center text-slate-300 text-xs leading-relaxed">
                  {activeStory.content}
                </div>
              )}
            </div>

            <div className="p-4 space-y-3 bg-slate-950/80 border-t border-slate-800/80">
              {currentSlideUrl && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeStory.content}
                </p>
              )}

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                    <HiEye className="w-4 h-4 text-indigo-400" />
                    <span>{getStoryViewCount(activeStory)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLikeStory(activeStory._id)}
                    className={`flex items-center gap-1.5 text-xs font-bold transition cursor-pointer ${hasUserLikedStory(activeStory)
                      ? 'text-rose-500'
                      : 'text-slate-400 hover:text-rose-400'
                      }`}
                  >
                    {hasUserLikedStory(activeStory) ? (
                      <HiHeart className="w-4 h-4" />
                    ) : (
                      <HiOutlineHeart className="w-4 h-4" />
                    )}
                    <span>{getStoryLikeCount(activeStory)}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    disabled={activeStoryIndex === 0 && activeSlideIndex === 0}
                    onClick={handlePrevSlideOrStory}
                    className="p-2 rounded-xl bg-slate-800 disabled:opacity-40 text-white cursor-pointer"
                  >
                    <HiChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {activeStoryMediaItems.length > 1
                      ? `Slide ${activeSlideIndex + 1}/${activeStoryMediaItems.length}`
                      : `${activeStoryIndex + 1}/${storiesList.length}`}
                  </span>
                  <button
                    onClick={handleNextSlideOrStory}
                    className="p-2 rounded-xl bg-slate-800 text-white cursor-pointer"
                  >
                    <HiChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Story Modal */}
      {isCreateStoryOpen && (
        <div
          onClick={() => setIsCreateStoryOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateStorySubmit}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative overflow-y-auto max-h-[90vh]"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">Create 24-Hour Flash Story</h3>
                <p className="text-[10px] text-slate-400">Upload multiple photos or videos (up to 10)</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateStoryOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300">Story Headline</label>
              <input
                type="text"
                placeholder="e.g., Urgent Municipal Infrastructure Briefing..."
                value={storyFormData.title}
                onChange={(e) => setStoryFormData({ ...storyFormData, title: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-slate-300">Publishing Bureau</label>
                {!isSuperAdmin && (
                  <span className="text-[10px] text-amber-400 font-mono">Assigned Sector (Locked)</span>
                )}
              </div>

              <select
                value={isSuperAdmin ? storyFormData.sector : userSector}
                onChange={(e) => {
                  if (isSuperAdmin) {
                    setStoryFormData({ ...storyFormData, sector: e.target.value });
                  }
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition cursor-pointer"
              >
                {isSuperAdmin ? (
                  sectorsList.map((sec) => (
                    <option key={sec._id || sec.name} value={sec.name}>
                      {sec.name}
                    </option>
                  ))
                ) : (
                  <option value={userSector}>{userSector}</option>
                )}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300">Story Details</label>
              <textarea
                rows={3}
                placeholder="Write the full briefing or announcement text..."
                value={storyFormData.content}
                onChange={(e) => setStoryFormData({ ...storyFormData, content: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition resize-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-slate-300">
                  Media Attachments ({storyMediaPreviews.length}/10)
                </label>
                {storyMediaPreviews.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setStoryMediaPreviews([]);
                      setStoryFormData({ ...storyFormData, mediaFiles: [] });
                    }}
                    className="text-[10px] text-rose-400 hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <label className="border-2 border-dashed border-slate-800 hover:border-indigo-500/60 bg-slate-950/50 hover:bg-slate-950 rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition group">
                <div className="w-9 h-9 rounded-full bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition">
                  📁
                </div>
                <p className="text-xs font-semibold text-slate-300 group-hover:text-indigo-300 transition">
                  Click to select photos or videos
                </p>
                <p className="text-[10px] text-slate-500">Select multiple files at once (MP4, MOV, PNG, JPG)</p>
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={handleStoryFilesChange}
                  className="hidden"
                />
              </label>

              {storyMediaPreviews.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {storyMediaPreviews.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative rounded-xl overflow-hidden bg-black h-24 border border-slate-800 flex items-center justify-center"
                    >
                      {item.type?.startsWith('video') ? (
                        <video src={item.url} className="h-full w-full object-cover" muted />
                      ) : (
                        <img src={item.url} alt={`Preview ${idx + 1}`} className="h-full w-full object-cover" />
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveStoryFile(idx)}
                        className="absolute top-1 right-1 bg-black/75 hover:bg-rose-600 text-white p-1 rounded-full transition cursor-pointer"
                        title="Remove file"
                      >
                        <HiXMark className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmittingStory}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-indigo-600/20 cursor-pointer disabled:opacity-50"
            >
              {isSubmittingStory ? 'Publishing 24h Story...' : 'Publish Flash Story'}
            </button>
          </form>
        </div>
      )}

      {/* My Stories Archive Drawer */}
      {isArchiveOpen && (
        <div
          onClick={() => setIsArchiveOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border-l border-slate-800 w-full max-w-md h-full p-6 space-y-4 overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                My Active Stories ({myArchivedStories.length})
              </h3>
              <button
                onClick={() => setIsArchiveOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            {myArchivedStories.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No active stories posted by you.</p>
            ) : (
              myArchivedStories.map((story) => {
                const thumbUrl = getStoryMediaItems(story)[0] || '';
                const slideCount = getStoryMediaItems(story).length;

                return (
                  <div
                    key={story._id}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      {thumbUrl ? (
                        isVideoUrl(thumbUrl) ? (
                          <video
                            src={resolveMediaUrl(thumbUrl)}
                            className="w-14 h-14 rounded-xl object-cover bg-black flex-shrink-0"
                            muted
                          />
                        ) : (
                          <img
                            src={resolveMediaUrl(thumbUrl)}
                            alt={story.title}
                            className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
                          />
                        )
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300 flex-shrink-0">
                          BT
                        </div>
                      )}
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-white leading-tight">{story.title}</p>
                        <p className="text-[11px] text-slate-400">{story.sector}</p>
                        <div className="flex items-center gap-2.5 text-[10px] font-mono">
                          <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 rounded-full">
                            {formatTimeAgo(story.createdAt)}
                          </span>
                          <span className="flex items-center gap-1 text-slate-400">
                            <HiEye className="w-3.5 h-3.5 text-indigo-400" />
                            {getStoryViewCount(story)}
                          </span>
                          <span className="flex items-center gap-1 text-slate-400">
                            <HiHeart className="w-3.5 h-3.5 text-rose-400" />
                            {getStoryLikeCount(story)}
                          </span>
                          {slideCount > 1 && (
                            <span className="text-emerald-400">{slideCount} slides</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDeleteStory(story, e)}
                      className="p-2 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded-xl transition cursor-pointer flex-shrink-0"
                      title="Delete story"
                    >
                      <HiTrash className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fadeIn"
          onClick={() => {
            setShowDeleteModal(false);
            setStoryToDelete(null);
          }}
        >
          <div
            className="bg-slate-900 border border-rose-900/40 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mx-auto">
              <HiExclamationTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white">Delete Story?</h3>
              <p className="text-xs text-slate-400 mt-1">
                Are you sure you want to permanently delete
                {storyToDelete?.title ? ` “${storyToDelete.title}”` : ' this story'}?
                This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setStoryToDelete(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteStory}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                Delete Story
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;