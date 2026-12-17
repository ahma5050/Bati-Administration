





import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import QRCode from 'qrcode';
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
  HiArrowUp,
  HiSquares2X2,
  HiChevronDown,
  HiBuildingOffice2,
  HiClock,
  HiMapPin,
  HiEnvelope,
  HiPhone,
  HiUser,
  HiArrowPathRoundedSquare,
  HiCamera,
  HiQrCode,
  HiPencilSquare,
  HiDocumentDuplicate,
  HiArrowPath,
  HiEllipsisHorizontal,
  HiCheck,
  HiArrowTopRightOnSquare,
  HiPrinter,
  HiArrowUturnLeft,
  HiArrowUturnRight,
  HiChevronUp,
  HiBookOpen,
  HiArrowsPointingOut,
  HiPlayCircle,
  HiPlay,
  HiPause,
  HiSpeakerWave,
  HiSpeakerXMark
} from 'react-icons/hi2';
import { Pin, PinOff } from 'lucide-react';
import { DEFAULT_20_SECTORS, getSectorOperatingStatus } from '@/lib/sectors';
import { resolveMediaUrl } from '@/utils/media';
import { useTheme } from '@/context/ThemeContext';
import FormattedBulletinText from '@/components/FormattedBulletinText';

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

const formatMediaDuration = (secs = 0) => {
  const safe = Number.isFinite(secs) && secs > 0 ? Math.floor(secs) : 0;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
};

const STORY_BADGE_PRESETS = [
  { value: 'RED EMERGENCY', label: 'Red Emergency', tone: 'crimson' },
  { value: 'URGENT BRIEFING', label: 'Urgent Briefing', tone: 'crimson' },
  { value: 'LIVE UPDATE', label: 'Live Update', tone: 'indigo' },
  { value: 'CITY PROJECT', label: 'City Project', tone: 'emerald' },
  { value: 'PUBLIC NOTICE', label: 'Public Notice', tone: 'amber' }
];

const STORY_THEME_STYLES = {
  crimson: {
    label: 'Crimson Red',
    bg: 'from-rose-950 via-red-900/95 to-slate-950',
    pill: 'bg-rose-600/90 border border-rose-400/50 text-white shadow-sm shadow-rose-600/30',
    ring: 'conic-gradient(#ef4444, #f43f5e, #fb7185, #f59e0b, #ef4444)',
    swatch: 'bg-gradient-to-tr from-rose-600 to-red-500',
    btnGradient: 'from-rose-600 via-red-600 to-rose-500 shadow-rose-600/25'
  },
  indigo: {
    label: 'Royal Indigo',
    bg: 'from-indigo-950 via-slate-950 to-slate-900',
    pill: 'bg-indigo-600/85 border border-indigo-400/40 text-white',
    ring: 'conic-gradient(#06b6d4, #6366f1, #8b5cf6, #10b981, #06b6d4)',
    swatch: 'bg-gradient-to-tr from-indigo-600 to-cyan-500',
    btnGradient: 'from-indigo-600 to-indigo-500 shadow-indigo-600/20'
  },
  emerald: {
    label: 'Emerald Civic',
    bg: 'from-emerald-950 via-teal-950 to-slate-950',
    pill: 'bg-emerald-600/85 border border-emerald-400/40 text-white',
    ring: 'conic-gradient(#10b981, #06b6d4, #34d399, #10b981)',
    swatch: 'bg-gradient-to-tr from-emerald-600 to-teal-500',
    btnGradient: 'from-emerald-600 to-teal-500 shadow-emerald-600/20'
  },
  amber: {
    label: 'Amber Alert',
    bg: 'from-amber-950 via-orange-950 to-slate-950',
    pill: 'bg-amber-600/85 border border-amber-400/45 text-white',
    ring: 'conic-gradient(#f59e0b, #f97316, #fbbf24, #f43f5e, #f59e0b)',
    swatch: 'bg-gradient-to-tr from-amber-500 to-orange-600',
    btnGradient: 'from-amber-600 to-orange-500 shadow-amber-600/20'
  },
  slate: {
    label: 'Obsidian Slate',
    bg: 'from-slate-900 via-slate-950 to-black',
    pill: 'bg-slate-700/85 border border-slate-400/35 text-white',
    ring: 'conic-gradient(#38bdf8, #818cf8, #94a3b8, #38bdf8)',
    swatch: 'bg-gradient-to-tr from-slate-700 to-slate-500',
    btnGradient: 'from-slate-700 to-slate-600 shadow-slate-700/20'
  }
};

// Module-scoped press-and-hold tracker for active-story post avatars
let activeAvatarLongPressTimer = null;
let activeAvatarLongPressStart = { x: 0, y: 0 };
let activeAvatarLongPressTriggered = false;

const clearActiveAvatarLongPress = () => {
  if (activeAvatarLongPressTimer) {
    clearTimeout(activeAvatarLongPressTimer);
    activeAvatarLongPressTimer = null;
  }
};

const getStoryTheme = (story) => {
  if (!story) return STORY_THEME_STYLES.indigo;
  if (story.themeColor && STORY_THEME_STYLES[story.themeColor]) {
    return STORY_THEME_STYLES[story.themeColor];
  }
  if (/red|emerg|urgent/i.test(String(story.badge || ''))) {
    return STORY_THEME_STYLES.crimson;
  }
  return STORY_THEME_STYLES.indigo;
};

/**
 * Standardized compact responsive feed video player using custom unified HUD
 * (no native `controls` attribute, so mobile/desktop NEVER render doubled center play triangles).
 * Auto-pauses when scrolled out of view or when expanding into the Lightbox viewer.
 */
const FeedVideoPlayer = ({
  src,
  downloadAllowed,
  isGlobalMuted,
  onMuteChange,
  onOpenLightbox,
  onDoubleTapLike
}) => {
  const videoRef = useRef(null);
  const lastTapRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if ((!entry.isIntersecting || entry.intersectionRatio < 0.25) && !videoEl.paused) {
          videoEl.pause();
          setIsPlaying(false);
        }
      },
      { threshold: [0, 0.25] }
    );

    observer.observe(videoEl);
    return () => {
      observer.disconnect();
      if (!videoEl.paused) videoEl.pause();
    };
  }, [src]);

  useEffect(() => {
    if (videoRef.current && videoRef.current.muted !== isGlobalMuted) {
      videoRef.current.muted = isGlobalMuted;
    }
  }, [isGlobalMuted]);

  const togglePlayPause = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (videoEl.paused) {
      document.querySelectorAll('video[data-feed-video="true"]').forEach((otherVideo) => {
        if (otherVideo !== videoEl && !otherVideo.paused) {
          otherVideo.pause();
        }
      });
      setHasStarted(true);
      videoEl
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  };

  const handleVideoSurfaceClick = (e) => {
    e.stopPropagation();
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      onDoubleTapLike?.();
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
    togglePlayPause();
  };

  const handleSeekChange = (e) => {
    e.stopPropagation();
    const nextTime = Number(e.target.value);
    if (videoRef.current && Number.isFinite(nextTime)) {
      videoRef.current.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const handleExpandToLightbox = (e) => {
    if (e) e.stopPropagation();
    document.querySelectorAll('video[data-feed-video="true"]').forEach((vid) => {
      if (!vid.paused) vid.pause();
    });
    setIsPlaying(false);
    onOpenLightbox?.();
  };

  return (
    <div className="relative w-full aspect-video max-h-[240px] sm:max-h-[280px] md:max-h-[300px] bg-black overflow-hidden group select-none">
      <video
        ref={videoRef}
        data-feed-video="true"
        src={src}
        muted={isGlobalMuted}
        loop
        playsInline
        preload="metadata"
        onContextMenu={!downloadAllowed ? (e) => e.preventDefault() : undefined}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onPlay={() => {
          document.querySelectorAll('video[data-feed-video="true"]').forEach((otherVideo) => {
            if (otherVideo !== videoRef.current && !otherVideo.paused) {
              otherVideo.pause();
            }
          });
          setHasStarted(true);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onClick={handleVideoSurfaceClick}
        className="block w-full h-full object-contain bg-black cursor-pointer"
      />

      {/* Unified Center Play Triangle Overlay (high contrast in both Light & Dark mode) */}
      <button
        type="button"
        onClick={handleVideoSurfaceClick}
        aria-label={isPlaying ? 'Pause video' : 'Play video'}
        className={`absolute inset-x-0 top-0 bottom-10 z-10 flex items-center justify-center border-0 cursor-pointer transition ${isPlaying ? 'bg-transparent opacity-0' : 'bg-black/25 opacity-100'
          }`}
      >
        {!isPlaying && (
          <span className="feed-video-play-btn w-12 h-12 sm:w-14 sm:h-14 rounded-full backdrop-blur-md flex items-center justify-center group-hover:scale-105">
            <HiPlay className="w-6 h-6 sm:w-7 sm:h-7 translate-x-0.5" />
          </span>
        )}
      </button>

      {/* Compact Unified Bottom Control Strip */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-x-0 bottom-0 z-20 px-2.5 sm:px-3 py-1.5 bg-gradient-to-t from-black/85 via-black/55 to-transparent flex items-center gap-2 transition-opacity ${hasStarted || !isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
      >
        <button
          type="button"
          onClick={togglePlayPause}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className="w-7 h-7 rounded-full bg-white/15 hover:bg-indigo-600 text-white flex items-center justify-center shrink-0 transition cursor-pointer"
        >
          {isPlaying ? (
            <HiPause className="w-3.5 h-3.5" />
          ) : (
            <HiPlay className="w-3.5 h-3.5 translate-x-[0.5px]" />
          )}
        </button>

        <span className="text-[10px] sm:text-[11px] font-mono text-white/90 tabular-nums shrink-0">
          {formatMediaDuration(currentTime)} / {formatMediaDuration(duration)}
        </span>

        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(currentTime, duration || 0)}
          onChange={handleSeekChange}
          aria-label="Seek video"
          className="flex-1 min-w-0 h-1 accent-indigo-500 cursor-pointer"
        />

        <button
          type="button"
          onClick={() => onMuteChange?.(!isGlobalMuted)}
          aria-label={isGlobalMuted ? 'Unmute video' : 'Mute video'}
          title={isGlobalMuted ? 'Unmute' : 'Mute'}
          className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 transition cursor-pointer"
        >
          {isGlobalMuted ? (
            <HiSpeakerXMark className="w-3.5 h-3.5 text-slate-200" />
          ) : (
            <HiSpeakerWave className="w-3.5 h-3.5 text-indigo-300" />
          )}
        </button>

        <button
          type="button"
          onClick={handleExpandToLightbox}
          aria-label="Expand video to lightbox viewer"
          title="Expand (View, Download & Share)"
          className="w-7 h-7 rounded-full bg-white/15 hover:bg-indigo-600 text-white flex items-center justify-center shrink-0 transition cursor-pointer"
        >
          <HiArrowsPointingOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

const CircularUserAvatar = ({
  src = '',
  name = 'Citizen',
  sizeClass = 'w-8 h-8',
  textClass = 'text-xs',
  ringClass = 'border border-slate-700/70',
  gradientClass = 'bg-gradient-to-tr from-indigo-600 to-sky-500 text-white'
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolved = src && !imgFailed ? resolveMediaUrl(src) : '';
  const initial = (name || 'C').trim().slice(0, 1).toUpperCase();

  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover flex-shrink-0 ${ringClass}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full flex items-center justify-center text-center leading-none font-extrabold flex-shrink-0 select-none ${textClass} ${gradientClass} ${ringClass}`}
    >
      {initial}
    </div>
  );
};

const StoryProgressSlideFill = ({ duration = 8000, paused = false, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (paused) return undefined;
    const intervalTime = 80;
    const increment = (intervalTime / duration) * 100;
    let completed = false;

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + increment);
        if (next >= 100 && !completed) {
          completed = true;
          setTimeout(() => {
            if (typeof onCompleteRef.current === 'function') {
              onCompleteRef.current();
            }
          }, 0);
        }
        return next;
      });
    }, intervalTime);

    return () => {
      clearInterval(progressInterval);
    };
  }, [duration, paused]);

  return (
    <div
      className="h-full bg-white transition-all duration-75"
      style={{ width: `${progress}%` }}
    />
  );
};

const StoryProgressBar = ({ totalSlides, activeSlideIndex, storyKey, duration = 8000, paused = false, onComplete }) => {
  return (
    <div className="w-full flex items-center gap-1 px-2.5 pt-2.5">
      {Array.from({ length: Math.max(1, totalSlides) }).map((_, slideIdx) => (
        <div key={slideIdx} className="flex-1 h-[3px] bg-white/30 rounded-full overflow-hidden">
          {slideIdx < activeSlideIndex ? (
            <div className="h-full w-full bg-white" />
          ) : slideIdx === activeSlideIndex ? (
            <StoryProgressSlideFill
              key={`${storyKey}-${activeSlideIndex}`}
              duration={duration}
              paused={paused}
              onComplete={onComplete}
            />
          ) : (
            <div className="h-full w-0 bg-white" />
          )}
        </div>
      ))}
    </div>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useTheme();
  const { currentUser } = useSelector((state) => state.user);
  const currentUserId = currentUser?._id || currentUser?.id;
  const currentUserName = currentUser?.userName || currentUser?.name || 'Citizen User';
  const currentUserAvatar = currentUser?.profilepic || currentUser?.profilePicture || '';
  const currentUserRole = currentUser?.role || 'user';
  const isSuperAdmin = Boolean(currentUser?.isSuperAdmin || currentUserRole === 'superadmin');
  const isSectorAdmin = currentUserRole === 'admin';
  const isSectorStaff = currentUserRole === 'sector_staff';
  const canCreateBulletin =
    isSuperAdmin ||
    isSectorAdmin ||
    (isSectorStaff && currentUser?.permissions?.canPublishPosts === true);
  const isOfficerOrAdmin = canCreateBulletin;
  const userSector = currentUser?.sector || 'Office of the Mayor (Kentiba Office)';
  const { t } = useTranslation();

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
  const filterSignature = `${searchQuery}|${activeSector}|${activeCategory}|${sortBy}|${onlySaved}`;
  const [feedPaging, setFeedPaging] = useState({ key: '', limit: 12 });
  const effectiveFeedLimit = feedPaging.key === filterSignature ? feedPaging.limit : 12;

  // Combined Quick Hub Popover (Chat + Stories + Saved + Sectors)
  const [isQuickHubOpen, setIsQuickHubOpen] = useState(false);
  const [isHubSectorsExpanded, setIsHubSectorsExpanded] = useState(false);
  const quickHubRef = useRef(null);

  // Feed States
  const [openCommentsPostId, setOpenCommentsPostId] = useState(null);
  const [openMenuPostKey, setOpenMenuPostKey] = useState(null);
  const [openHoursPostKey, setOpenHoursPostKey] = useState(null);
  const [expandedPosts, setExpandedPosts] = useState({});
  const [expandedReplyThreads, setExpandedReplyThreads] = useState({});
  const [articleModalPost, setArticleModalPost] = useState(null);
  const [highlightedPostId, setHighlightedPostId] = useState(null);
  const [sharedPostFetchState, setSharedPostFetchState] = useState({ id: '', post: null, error: false });
  const [commentInput, setCommentInput] = useState('');
  const [replyingToComment, setReplyingToComment] = useState(null);
  const [replyInput, setReplyInput] = useState('');
  const [downloadingPostId, setDownloadingPostId] = useState(null);
  const [isFeedVideoMuted, setIsFeedVideoMuted] = useState(false);
  const [heartBurstPostId, setHeartBurstPostId] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const lastImageTapRef = useRef({});
  const pendingTempReactionsRef = useRef({});
  const deletedTempIdsRef = useRef(new Set());
  const [readerFontSize, setReaderFontSize] = useState('base'); // 'sm' | 'base' | 'lg'
  const [commentSheetTarget, setCommentSheetTarget] = useState(null);
  const commentLongPressTimerRef = useRef(null);
  const commentPressStartPosRef = useRef({ x: 0, y: 0 });
  const commentLongPressTriggeredRef = useRef(false);

  // Toast
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  const getShareablePostPayload = useCallback((post) => {
    const configuredSiteUrl = String(import.meta.env.VITE_PUBLIC_SITE_URL || '')
      .trim()
      .replace(/\/$/, '');
    const origin =
      configuredSiteUrl || (typeof window !== 'undefined' ? window.location.origin : '');
    if (!post?._id) {
      return {
        url: origin,
        title: 'Bati City Administration',
        sector: 'Bati City Administration',
        text: '',
      };
    }
    const url = `${origin}/post/${post._id}`;
    const title = (post.title || 'Municipal Bulletin').trim();
    const sector = (post.sector || 'Bati City Administration').trim();
    const cleanBody = (post.content || '').trim().replace(/\s+/g, ' ');
    const excerpt = cleanBody.length > 140 ? `${cleanBody.slice(0, 140)}…` : cleanBody;
    const text = excerpt
      ? `🏛️ ${sector} — ${title}\n\n${excerpt}`
      : `🏛️ ${sector} — ${title}`;
    return { url, title, sector, text };
  }, []);

  const copyTextToClipboard = useCallback(async (text) => {
    const value = String(text || '');
    if (!value) return false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch {
      // Fallback for non-HTTPS LAN mobile access
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }, []);

  const clearCommentLongPress = useCallback(() => {
    if (commentLongPressTimerRef.current) {
      clearTimeout(commentLongPressTimerRef.current);
      commentLongPressTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearCommentLongPress(), [clearCommentLongPress]);

  const getLongPressHandlers = useCallback(
    (payload) => ({
      onTouchStart: (e) => {
        if (e.target.closest('button, a, input, textarea')) return;
        e.stopPropagation();
        const touch = e.touches?.[0];
        if (!touch) return;
        commentLongPressTriggeredRef.current = false;
        commentPressStartPosRef.current = { x: touch.clientX, y: touch.clientY };
        clearCommentLongPress();
        commentLongPressTimerRef.current = setTimeout(() => {
          commentLongPressTriggeredRef.current = true;
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(16);
          }
          setCommentSheetTarget(payload);
        }, 420);
      },
      onTouchMove: (e) => {
        if (!commentLongPressTimerRef.current) return;
        e.stopPropagation();
        const touch = e.touches?.[0];
        if (!touch) return;
        const dx = Math.abs(touch.clientX - commentPressStartPosRef.current.x);
        const dy = Math.abs(touch.clientY - commentPressStartPosRef.current.y);
        if (dx > 10 || dy > 10) {
          clearCommentLongPress();
        }
      },
      onTouchEnd: (e) => {
        if (e.target.closest('button, a, input, textarea')) return;
        e.stopPropagation();
        clearCommentLongPress();
        if (commentLongPressTriggeredRef.current) {
          commentLongPressTriggeredRef.current = false;
          e.preventDefault();
        }
      },
      onTouchCancel: (e) => {
        e.stopPropagation();
        clearCommentLongPress();
        commentLongPressTriggeredRef.current = false;
      },
      onMouseDown: (e) => {
        if (e.button !== 0 || e.target.closest('button, a, input, textarea')) return;
        e.stopPropagation();
        commentLongPressTriggeredRef.current = false;
        commentPressStartPosRef.current = { x: e.clientX, y: e.clientY };
        clearCommentLongPress();
        commentLongPressTimerRef.current = setTimeout(() => {
          commentLongPressTriggeredRef.current = true;
          setCommentSheetTarget(payload);
        }, 450);
      },
      onMouseMove: (e) => {
        if (!commentLongPressTimerRef.current) return;
        e.stopPropagation();
        const dx = Math.abs(e.clientX - commentPressStartPosRef.current.x);
        const dy = Math.abs(e.clientY - commentPressStartPosRef.current.y);
        if (dx > 8 || dy > 8) {
          clearCommentLongPress();
        }
      },
      onMouseUp: (e) => {
        if (e.target.closest('button, a, input, textarea')) return;
        e.stopPropagation();
        clearCommentLongPress();
      },
      onMouseLeave: (e) => {
        e.stopPropagation();
        clearCommentLongPress();
      },
      onContextMenu: (e) => {
        if (e.target.closest('input, textarea')) return;
        e.preventDefault();
        e.stopPropagation();
        clearCommentLongPress();
        setCommentSheetTarget(payload);
      },
    }),
    [clearCommentLongPress]
  );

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

  // Personal Pin-to-Top Posts (available to all users in 3-dot menu across all screens)
  const personalPinnedStorageKey = `bati_pinned_posts_${currentUserId || 'guest'}`;
  const [personalPinnedPostIds, setPersonalPinnedPostIds] = useState(() => {
    try {
      const raw = localStorage.getItem(personalPinnedStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(personalPinnedStorageKey);
      setPersonalPinnedPostIds(raw ? JSON.parse(raw) : []);
    } catch {
      setPersonalPinnedPostIds([]);
    }
  }, [personalPinnedStorageKey]);

  const togglePersonalPinPost = (e, postId) => {
    if (e) e.stopPropagation();
    setOpenMenuPostKey(null);
    const targetId = String(postId);
    const exists = personalPinnedPostIds.includes(targetId);
    const nextIds = exists
      ? personalPinnedPostIds.filter((id) => id !== targetId)
      : [targetId, ...personalPinnedPostIds];
    setPersonalPinnedPostIds(nextIds);
    try {
      localStorage.setItem(personalPinnedStorageKey, JSON.stringify(nextIds));
    } catch {
      // ignore storage limits
    }
    showToast(exists ? 'Post unpinned from your feed.' : 'Post pinned to top of your feed.');
  };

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
  const [lightboxRatioMode, setLightboxRatioMode] = useState('auto'); // 'auto' | '1:1' | '4:3' | '16:9' | '9:16' | '21:9'
  const [lightboxRatioMenuOpen, setLightboxRatioMenuOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [lightboxRotation, setLightboxRotation] = useState(0);
  const [lightboxShowInfo, setLightboxShowInfo] = useState(false);
  const [lightboxActionMenuOpen, setLightboxActionMenuOpen] = useState(false);
  const [lightboxImageError, setLightboxImageError] = useState(false);
  const [selectedImageMenu, setSelectedImageMenu] = useState(null);
  const imageLongPressTimerRef = useRef(null);
  const imageLongPressTriggeredRef = useRef(false);
  const imageLongPressStartRef = useRef({ x: 0, y: 0 });

  const startImageLongPress = (e, post, rawUrl, index = 0) => {
    if (imageLongPressTimerRef.current) clearTimeout(imageLongPressTimerRef.current);
    imageLongPressTriggeredRef.current = false;
    const point = e.touches?.[0] || e;
    imageLongPressStartRef.current = { x: point.clientX || 0, y: point.clientY || 0 };
    imageLongPressTimerRef.current = setTimeout(() => {
      imageLongPressTriggeredRef.current = true;
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate(18); } catch { /* ignore */ }
      }
      setSelectedImageMenu({
        post,
        rawUrl,
        imageUrl: resolveMediaUrl(rawUrl),
        index,
        showInfo: false,
      });
    }, 450);
  };

  const moveImageLongPress = (e) => {
    if (!imageLongPressTimerRef.current) return;
    const point = e.touches?.[0] || e;
    const dx = Math.abs((point.clientX || 0) - imageLongPressStartRef.current.x);
    const dy = Math.abs((point.clientY || 0) - imageLongPressStartRef.current.y);
    if (dx > 8 || dy > 8) {
      clearTimeout(imageLongPressTimerRef.current);
      imageLongPressTimerRef.current = null;
    }
  };

  const cancelImageLongPress = () => {
    if (imageLongPressTimerRef.current) {
      clearTimeout(imageLongPressTimerRef.current);
      imageLongPressTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!selectedImageMenu && !openCommentsPostId) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (selectedImageMenu) setSelectedImageMenu(null);
        else if (openCommentsPostId) closePostComments();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedImageMenu, openCommentsPostId]);
  const lightboxTouchStartXRef = useRef(null);

  useEffect(() => {
    if (!lightboxMedia) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxRatioMenuOpen(false);
        setLightboxMedia(null);
      } else if (e.key === 'ArrowLeft' && lightboxMedia.items?.length > 1) {
        setLightboxMedia((prev) =>
          prev
            ? {
              ...prev,
              activeIndex: prev.activeIndex === 0 ? prev.items.length - 1 : prev.activeIndex - 1
            }
            : null
        );
      } else if (e.key === 'ArrowRight' && lightboxMedia.items?.length > 1) {
        setLightboxMedia((prev) =>
          prev
            ? {
              ...prev,
              activeIndex: (prev.activeIndex + 1) % prev.items.length
            }
            : null
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxMedia]);

  // Share Sheet Quick-Contacts & More Options State
  const [shareContacts, setShareContacts] = useState([]);
  const [shareContactsLoading, setShareContactsLoading] = useState(false);
  const [selectedShareUserIds, setSelectedShareUserIds] = useState([]);
  const [shareDirectNote, setShareDirectNote] = useState('');
  const [isSendingShareToUsers, setIsSendingShareToUsers] = useState(false);
  const [sentShareUserIds, setSentShareUserIds] = useState({});
  const [showMoreShareOptions, setShowMoreShareOptions] = useState(false);
  const [shareContactQuery, setShareContactQuery] = useState('');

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
  const [isEditingSectorProfile, setIsEditingSectorProfile] = useState(false);
  const [savingSectorProfile, setSavingSectorProfile] = useState(false);
  const [uploadingSectorAvatar, setUploadingSectorAvatar] = useState(false);
  const [refreshingFeed, setRefreshingFeed] = useState(false);
  const [sectorEditForm, setSectorEditForm] = useState({
    name: '',
    code: '',
    headName: '',
    email: '',
    phone: '',
    location: '',
    description: '',
    operatingStart: '08:00',
    operatingEnd: '17:00',
    operatingDays: 'Mon, Tue, Wed, Thu, Fri',
  });
  const [sectorEditFile, setSectorEditFile] = useState(null);
  const [sectorEditPreview, setSectorEditPreview] = useState('');

  // Repost Modal State
  const [repostTarget, setRepostTarget] = useState(null);
  const [repostNote, setRepostNote] = useState('');
  const [isRepostSubmitting, setIsRepostSubmitting] = useState(false);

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

  // Telegram-style Long-Press Popover on Story-Linked Post Avatars
  const [avatarStoryMenuKey, setAvatarStoryMenuKey] = useState(null);

  useEffect(() => clearActiveAvatarLongPress, []);

  // Close open 3-dot menu, hours popover, avatar story menu, or quick hub popover when clicking outside or scrolling
  useEffect(() => {
    if (!openMenuPostKey && !openHoursPostKey && !isQuickHubOpen && !avatarStoryMenuKey) return;
    const handleOutsidePress = (e) => {
      const target = e.target;
      if (openMenuPostKey && !(target instanceof Element && target.closest('[data-post-menu-root="true"]'))) {
        setOpenMenuPostKey(null);
      }
      if (openHoursPostKey && !(target instanceof Element && target.closest('[data-hours-popover-root="true"]'))) {
        setOpenHoursPostKey(null);
      }
      if (avatarStoryMenuKey) {
        setAvatarStoryMenuKey(null);
      }
      if (isQuickHubOpen && quickHubRef.current && !quickHubRef.current.contains(target)) {
        setIsQuickHubOpen(false);
        setIsHubSectorsExpanded(false);
      }
    };
    const handleScrollClose = () => {
      if (openMenuPostKey) setOpenMenuPostKey(null);
      if (openHoursPostKey) setOpenHoursPostKey(null);
      if (avatarStoryMenuKey) setAvatarStoryMenuKey(null);
    };
    document.addEventListener('pointerdown', handleOutsidePress, true);
    window.addEventListener('scroll', handleScrollClose, { passive: true, capture: true });
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePress, true);
      window.removeEventListener('scroll', handleScrollClose, true);
    };
  }, [openMenuPostKey, openHoursPostKey, isQuickHubOpen, avatarStoryMenuKey]);

  // Share Modal (Fallback when native device share is unavailable)
  const [sharePostItem, setSharePostItem] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);

  // Reposters List Modal & Official Bulletin QR Verification Modal
  const [repostersModalData, setRepostersModalData] = useState(null);
  const [qrModalPost, setQrModalPost] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const handleOpenQrModal = async (targetPost) => {
    if (!targetPost?._id) return;
    setOpenMenuPostKey(null);
    setQrModalPost(targetPost);
    setQrDataUrl('');
    try {
      const canonicalUrl = `${window.location.origin}/posts/${targetPost._id}`;
      const url = await QRCode.toDataURL(canonicalUrl, {
        width: 280,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      });
      setQrDataUrl(url);
    } catch {
      showToast('Failed to generate verification QR code.');
    }
  };

  const handleArchivePost = async (targetPost) => {
    if (!targetPost?._id) return;
    setOpenMenuPostKey(null);
    try {
      const res = await fetch(`/api/posts/${targetPost._id}/archive`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isArchived: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not archive bulletin.');
      setPosts((prev) => prev.filter((item) => String(item._id) !== String(targetPost._id)));
      showToast(data.message || 'Bulletin moved to Official Archive.');
    } catch (err) {
      showToast(err.message || 'Could not archive bulletin.');
    }
  };

  // Story Viewer & Multi-Slide Tracking
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isStoryPaused, setIsStoryPaused] = useState(false);
  const [isStoryMuted, setIsStoryMuted] = useState(false);
  const [storyFitContain, setStoryFitContain] = useState(false);
  const [isStoryCaptionExpanded, setIsStoryCaptionExpanded] = useState(false);
  const storyVideoRef = useRef(null);
  const storyTouchRef = useRef({ x: null, y: null });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [storyToDelete, setStoryToDelete] = useState(null);

  // Story Creation Modal (Rich Red / Multi-Theme Story Studio)
  const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
  const [storyFormData, setStoryFormData] = useState({
    title: '',
    sector: userSector,
    badge: 'RED EMERGENCY',
    themeColor: 'crimson',
    content: '',
    textFormatting: { align: 'left', fontSize: 'base' },
    mediaFiles: []
  });
  const [storyMediaPreviews, setStoryMediaPreviews] = useState([]);
  const [isSubmittingStory, setIsSubmittingStory] = useState(false);
  const storyContentRef = useRef(null);

  // My Stories Archive Drawer
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  // Prevent background page scrolling/overlap while Archive overlays are open
  useEffect(() => {
    if (!activeSectorArchive && !isArchiveOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [activeSectorArchive, isArchiveOpen]);

  const persistUnreadCount = useCallback(
    (count) => {
      const safe = Math.max(0, Number(count || 0));
      setTotalMessageCount((prev) => (prev === safe ? prev : safe));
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
    }, 45000);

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

    let lastFocusRefreshAt = Date.now();
    const handleWindowFocus = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastFocusRefreshAt < 15000) return;
      lastFocusRefreshAt = now;
      refreshChatBadgeCount();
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

  const fetchHomeData = useCallback(async ({ isManualRefresh = false } = {}) => {
    try {
      setErrorMessage(null);
      if (isManualRefresh) {
        setRefreshingFeed(true);
      } else {
        setLoading(true);
      }

      const [postRes, storyRes, sectorRes] = await Promise.all([
        fetch('/baseApi/PostRouter/getall', { credentials: 'include', cache: 'no-store' }),
        fetch('/baseApi/PostRouter/stories/getall', { credentials: 'include', cache: 'no-store' }),
        fetch('/baseApi/SectorRouter/getsectors', { cache: 'no-store' }).catch(() => null)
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
      if (isManualRefresh) {
        showToast('Feed refreshed!');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
      setRefreshingFeed(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchHomeData({ isManualRefresh: false });
  }, [fetchHomeData]);

  const urlSearchParams = new URLSearchParams(location.search);
  const urlPostId = urlSearchParams.get('post') || '';
  const isNotificationDeepLink = Boolean(
    urlSearchParams.get('openComments') === '1' ||
    urlSearchParams.has('nt') ||
    location.state?.fromNotification
  );
  const activeSharedPostId = urlPostId && !isNotificationDeepLink ? urlPostId : '';

  // Deep-link handler for shared links (/?post=ID) and notification clicks (?post=ID&openComments=1&nt=N)
  useEffect(() => {
    if (!urlPostId) return undefined;
    if (isNotificationDeepLink && loading) return undefined;

    const shouldOpenComments = urlSearchParams.get('openComments') === '1';
    let cancelled = false;
    let clearHighlightTimer = null;

    const focusNotifiedPost = async () => {
      if (isNotificationDeepLink) {
        setActiveSector('all');
        setActiveCategory('all');
        setOnlySaved(false);
        setSearchQuery('');
        setActiveSectorArchive(null);
        setLightboxMedia(null);
        setArticleModalPost(null);
        setHighlightedPostId(String(urlPostId));

        if (shouldOpenComments) {
          setOpenCommentsPostId(String(urlPostId));
        }
      }

      const existsInFeed = posts.some((p) => String(p._id) === String(urlPostId));
      if (!existsInFeed) {
        try {
          const res = await fetch(`/baseApi/PostRouter/getpost/${urlPostId}`, {
            credentials: 'include'
          });
          const data = await res.json().catch(() => ({}));
          if (!cancelled && res.ok && data?.post?._id) {
            setPosts((prev) =>
              prev.some((p) => String(p._id) === String(data.post._id))
                ? prev
                : [data.post, ...prev]
            );
            setSharedPostFetchState({ id: String(urlPostId), post: data.post, error: false });
          } else if (!cancelled && !res.ok) {
            setSharedPostFetchState({ id: String(urlPostId), post: null, error: true });
          }
        } catch {
          if (!cancelled) {
            setSharedPostFetchState({ id: String(urlPostId), post: null, error: true });
          }
        }
      } else if (!cancelled) {
        const matched = posts.find((p) => String(p._id) === String(urlPostId)) || null;
        setSharedPostFetchState({ id: String(urlPostId), post: matched, error: false });
      }

      if (!cancelled && isNotificationDeepLink) {
        // Remove one-time notification query params so manual browser refresh starts clean
        const cleanParams = new URLSearchParams(location.search);
        cleanParams.delete('post');
        cleanParams.delete('openComments');
        cleanParams.delete('nt');
        const nextQuery = cleanParams.toString();
        navigate(nextQuery ? `${location.pathname}?${nextQuery}` : location.pathname || '/', {
          replace: true,
        });

        setTimeout(() => {
          const el = document.getElementById(`post-${urlPostId}`);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 160);

        clearHighlightTimer = setTimeout(() => {
          setHighlightedPostId((prev) =>
            String(prev) === String(urlPostId) ? null : prev
          );
        }, 4500);
      }
    };

    const runTimer = setTimeout(() => {
      void focusNotifiedPost();
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(runTimer);
      if (clearHighlightTimer) clearTimeout(clearHighlightTimer);
    };
  }, [urlPostId, isNotificationDeepLink, loading, location.search, location.pathname, navigate]);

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

    // Pause every background feed/story video before opening wide lightbox so sound never mixes
    if (typeof document !== 'undefined') {
      document.querySelectorAll('video').forEach((vid) => {
        if (!vid.paused) vid.pause();
      });
    }

    setLightboxRatioMode('auto');
    setLightboxRatioMenuOpen(false);
    setLightboxZoom(1);
    setLightboxRotation(0);
    setLightboxShowInfo(false);
    setLightboxActionMenuOpen(false);
    setLightboxImageError(false);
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
      const response = await fetch(fullUrl, { credentials: 'include' });
      if (!response.ok) throw new Error('Network response failed');
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        throw new Error('Media file unavailable');
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1500);
      showToast('Saved to gallery / downloads!');
    } catch {
      showToast('Could not download media file directly. Please try again.');
    } finally {
      setDownloadingPostId(null);
    }
  };

  const handleCopySpecificPostLink = (e, post) => {
    e.stopPropagation();
    setOpenMenuPostKey(null);
    const { url } = getShareablePostPayload(post);
    copyTextToClipboard(url);
    showToast('Post link copied to clipboard!');
  };

  const handleTogglePostDownloadPermission = async (e, post) => {
    if (e) e.stopPropagation();
    setOpenMenuPostKey(null);
    if (!post?._id) return;

    const authorId = getPostAuthorId(post);
    const canManage =
      isSuperAdmin || (currentUserId && authorId && String(authorId) === String(currentUserId));

    if (!canManage) {
      showToast('Only the poster or superadmin can change download settings.');
      return;
    }

    const nextAllowDownload = !isPostDownloadAllowed(post);
    const previousPosts = posts;
    const targetId = String(post._id);

    const applyFlagToPostTree = (nextFlag, serverPost = null) => (p) => {
      if (String(p._id) === targetId) {
        return serverPost
          ? { ...p, ...serverPost, allowDownload: nextFlag, disableDownload: !nextFlag }
          : { ...p, allowDownload: nextFlag, disableDownload: !nextFlag };
      }
      if (
        p.isRepost &&
        p.originalPostId &&
        String(p.originalPostId._id || p.originalPostId) === targetId
      ) {
        return {
          ...p,
          originalPostId: serverPost
            ? { ...p.originalPostId, ...serverPost, allowDownload: nextFlag, disableDownload: !nextFlag }
            : { ...p.originalPostId, allowDownload: nextFlag, disableDownload: !nextFlag },
        };
      }
      return p;
    };

    setPosts((prev) => prev.map(applyFlagToPostTree(nextAllowDownload)));
    setLightboxMedia((prev) =>
      prev && String(prev.post?._id) === targetId
        ? {
          ...prev,
          post: { ...prev.post, allowDownload: nextAllowDownload, disableDownload: !nextAllowDownload },
        }
        : prev
    );

    try {
      const res = await fetch(`/baseApi/PostRouter/update/${targetId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          allowDownload: nextAllowDownload,
          disableDownload: !nextAllowDownload,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Could not update download permission.');
      }

      if (data.post) {
        const syncedFlag =
          typeof data.post.allowDownload === 'boolean'
            ? data.post.allowDownload
            : nextAllowDownload;
        setPosts((prev) => prev.map(applyFlagToPostTree(syncedFlag, data.post)));
        setLightboxMedia((prev) =>
          prev && String(prev.post?._id) === targetId
            ? { ...prev, post: { ...prev.post, ...data.post, allowDownload: syncedFlag, disableDownload: !syncedFlag } }
            : prev
        );
      }

      showToast(
        nextAllowDownload
          ? 'Downloads enabled for this post.'
          : 'Downloads disabled for this post.'
      );
    } catch (err) {
      setPosts(previousPosts);
      showToast(err.message || 'Failed to update download permission.');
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

    const normalizedName = String(sectorName || '').trim().toLowerCase();
    const matchedSector = sectorsList?.find(
      (s) => String(s.name || '').trim().toLowerCase() === normalizedName
    );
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

  const handleOpenSectorProfileDirectly = (e, post) => {
    e.stopPropagation();
    const sectorName = post.sector || 'Bati City Administration';
    setActiveSectorArchive({
      sectorName,
      clickedPostId: post._id,
      samplePost: post
    });
    setIsSectorProfileModalOpen(true);
  };

  const clearAvatarLongPressTimer = useCallback(() => {
    clearActiveAvatarLongPress();
  }, []);

  const handleStoryAvatarPointerDown = useCallback((e, menuKey) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activeAvatarLongPressTriggered = false;
    activeAvatarLongPressStart = { x: e.clientX, y: e.clientY };
    clearActiveAvatarLongPress();
    activeAvatarLongPressTimer = setTimeout(() => {
      activeAvatarLongPressTriggered = true;
      setAvatarStoryMenuKey(menuKey);
    }, 450);
  }, []);

  const handleStoryAvatarPointerMove = useCallback((e) => {
    if (!activeAvatarLongPressTimer) return;
    const dx = Math.abs(e.clientX - activeAvatarLongPressStart.x);
    const dy = Math.abs(e.clientY - activeAvatarLongPressStart.y);
    if (dx > 10 || dy > 10) {
      clearActiveAvatarLongPress();
    }
  }, []);

  const handleStoryAvatarContextMenu = useCallback((e, menuKey) => {
    e.preventDefault();
    e.stopPropagation();
    clearActiveAvatarLongPress();
    setAvatarStoryMenuKey(menuKey);
  }, []);

  const handleStoryAvatarTap = useCallback((e) => {
    e.stopPropagation();
    if (activeAvatarLongPressTriggered) {
      activeAvatarLongPressTriggered = false;
      return false;
    }
    setAvatarStoryMenuKey(null);
    return true;
  }, []);

  const handleExitSectorArchive = () => {
    setIsSectorProfileModalOpen(false);
    setIsEditingSectorProfile(false);
    setActiveSectorArchive(null);
  };

  const matchedSectorMeta = activeSectorArchive
    ? sectorsList.find(
      (s) =>
        String(s.name || '').trim().toLowerCase() ===
        String(activeSectorArchive.sectorName || '').trim().toLowerCase()
    )
    : null;

  const openSectorProfileEdit = (sectorMeta, fallbackSectorName = '') => {
    const existingImg = sectorMeta?.profileImage || sectorMeta?.profilePic || '';
    const op = sectorMeta?.operatingHours || {};
    setSectorEditForm({
      name: sectorMeta?.name || fallbackSectorName || '',
      code: sectorMeta?.code || '',
      headName: sectorMeta?.headName || 'Sector Director',
      email: sectorMeta?.email || '',
      phone: sectorMeta?.phone || '+251 33 666 0100',
      location: sectorMeta?.location || 'Bati Municipal Administrative Complex',
      description: sectorMeta?.description || '',
      operatingStart: op.start || '08:00',
      operatingEnd: op.end || '17:00',
      operatingDays: Array.isArray(op.days) && op.days.length > 0 ? op.days.join(', ') : 'Mon, Tue, Wed, Thu, Fri',
    });
    setSectorEditFile(null);
    setSectorEditPreview(existingImg ? resolveMediaUrl(existingImg) : '');
    setIsEditingSectorProfile(true);
  };

  const syncUpdatedSectorInFeed = useCallback((updatedSector) => {
    if (!updatedSector) return;
    const nextAvatar = updatedSector.profileImage || updatedSector.profilePic || '';
    const updatedName = String(updatedSector.name || '').trim().toLowerCase();

    setSectorsList((prev) =>
      prev.map((sec) => (sec._id === updatedSector._id ? updatedSector : sec))
    );
    if (nextAvatar) {
      setPosts((prev) =>
        prev.map((p) =>
          String(p.sector || '').trim().toLowerCase() === updatedName
            ? { ...p, sectorAvatar: nextAvatar }
            : p
        )
      );
    }
    setActiveSectorArchive((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sectorName: updatedSector.name || prev.sectorName,
        samplePost:
          nextAvatar && prev.samplePost
            ? { ...prev.samplePost, sectorAvatar: nextAvatar }
            : prev.samplePost,
      };
    });
  }, []);

  const handleSectorAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const previewUrl = URL.createObjectURL(file);
    setSectorEditFile(file);
    setSectorEditPreview(previewUrl);

    // If user clicked the profile image directly from the modal view (outside the Edit form),
    // upload and save the new profile emblem immediately in place.
    if (!isEditingSectorProfile && matchedSectorMeta?._id) {
      try {
        setUploadingSectorAvatar(true);
        const payload = new FormData();
        payload.append('profileImage', file);
        const res = await fetch(`/baseApi/SectorRouter/update/${matchedSectorMeta._id}`, {
          method: 'PUT',
          credentials: 'include',
          body: payload,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to update sector photo.');

        syncUpdatedSectorInFeed(data.sector);
        setSectorEditFile(null);
        setSectorEditPreview('');
        showToast('Sector profile photo updated!');
      } catch (err) {
        showToast(err.message || 'Could not update sector photo.');
      } finally {
        setUploadingSectorAvatar(false);
      }
    }
  };

  const handleSaveSectorProfile = async (e) => {
    e.preventDefault();
    if (!matchedSectorMeta?._id) {
      showToast('This sector entry must be saved in the 20 Sectors Registry before inline editing.');
      return;
    }

    try {
      setSavingSectorProfile(true);
      const payload = new FormData();
      if (isSuperAdmin) {
        payload.append('name', sectorEditForm.name);
        payload.append('code', sectorEditForm.code);
      }
      payload.append('headName', sectorEditForm.headName);
      payload.append('email', sectorEditForm.email);
      payload.append('phone', sectorEditForm.phone);
      payload.append('location', sectorEditForm.location);
      payload.append('description', sectorEditForm.description);

      const daysArray = String(sectorEditForm.operatingDays || '')
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean);

      payload.append(
        'operatingHours',
        JSON.stringify({
          start: sectorEditForm.operatingStart || '08:00',
          end: sectorEditForm.operatingEnd || '17:00',
          days: daysArray.length > 0 ? daysArray : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
          timezone: 'Africa/Addis_Ababa',
        })
      );

      if (sectorEditFile) {
        payload.append('profileImage', sectorEditFile);
      }

      const res = await fetch(`/baseApi/SectorRouter/update/${matchedSectorMeta._id}`, {
        method: 'PUT',
        credentials: 'include',
        body: payload,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update sector profile.');

      syncUpdatedSectorInFeed(data.sector);
      setIsEditingSectorProfile(false);
      setSectorEditFile(null);
      showToast('Sector profile and emblem updated!');
    } catch (err) {
      showToast(err.message || 'Could not update sector profile.');
    } finally {
      setSavingSectorProfile(false);
    }
  };

  const handleOpenStory = async (idx) => {
    setActiveStoryIndex(idx);
    setActiveSlideIndex(0);
    setIsStoryPaused(false);
    setIsStoryCaptionExpanded(false);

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
    } else if (activeStoryIndex > 0) {
      handleOpenStory(activeStoryIndex - 1);
    }
  };

  const closePostComments = () => {
    setOpenCommentsPostId(null);
    setCommentInput('');
    setReplyingToComment(null);
    setReplyInput('');
  };

  const togglePostComments = (postId) => {
    setCommentInput('');
    setReplyingToComment(null);
    setReplyInput('');
    setOpenCommentsPostId((prev) => (prev === postId ? null : postId));
  };

  const toggleExpandPost = (postId) => {
    setExpandedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleLike = async (postId) => {
    if (!currentUserId) {
      showToast('Please sign in to react to bulletins.');
      return;
    }

    const viewerIdStr = String(currentUserId);
    let previousPostSnapshot = null;

    setPosts((prev) =>
      prev.map((p) => {
        if (String(p._id) !== String(postId)) return p;
        previousPostSnapshot = { likes: p.likes || [], dislikes: p.dislikes || [] };
        const likes = Array.isArray(p.likes) ? p.likes : [];
        const dislikes = Array.isArray(p.dislikes) ? p.dislikes : [];
        const hasLiked = likes.some((id) => String(id) === viewerIdStr);

        return {
          ...p,
          likes: hasLiked ? likes.filter((id) => String(id) !== viewerIdStr) : [...likes, currentUserId],
          dislikes: dislikes.filter((id) => String(id) !== viewerIdStr)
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
      if (!res.ok && previousPostSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, ...previousPostSnapshot } : p))
        );
      }
    } catch {
      if (previousPostSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, ...previousPostSnapshot } : p))
        );
      }
    }
  };

  const triggerDoubleTapLike = (post) => {
    setHeartBurstPostId(post._id);
    setTimeout(() => setHeartBurstPostId((prev) => (prev === post._id ? null : prev)), 650);
    if (!post.likes?.some((id) => String(id) === String(currentUserId))) {
      handleLike(post._id);
    }
  };

  const handleDislike = async (postId) => {
    if (!currentUserId) {
      showToast('Please sign in to react to bulletins.');
      return;
    }

    const viewerIdStr = String(currentUserId);
    let previousPostSnapshot = null;

    setPosts((prev) =>
      prev.map((p) => {
        if (String(p._id) !== String(postId)) return p;
        previousPostSnapshot = { likes: p.likes || [], dislikes: p.dislikes || [] };
        const likes = Array.isArray(p.likes) ? p.likes : [];
        const dislikes = Array.isArray(p.dislikes) ? p.dislikes : [];
        const hasDisliked = dislikes.some((id) => String(id) === viewerIdStr);

        return {
          ...p,
          dislikes: hasDisliked
            ? dislikes.filter((id) => String(id) !== viewerIdStr)
            : [...dislikes, currentUserId],
          likes: likes.filter((id) => String(id) !== viewerIdStr)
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
      if (!res.ok && previousPostSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, ...previousPostSnapshot } : p))
        );
      }
    } catch {
      if (previousPostSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, ...previousPostSnapshot } : p))
        );
      }
    }
  };

  /**
   * Records a completed share action on the backend and updates the post's share count.
   */
  const recordPostShare = (postId) => {
    if (!postId) return;
    setPosts((prev) =>
      prev.map((p) => (p._id === postId ? { ...p, sharesCount: (p.sharesCount || 0) + 1 } : p))
    );
    setSharePostItem((prev) =>
      prev && prev._id === postId ? { ...prev, sharesCount: (prev.sharesCount || 0) + 1 } : prev
    );

    fetch(`/baseApi/PostRouter/share/${postId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.sharesCount !== undefined) {
          setPosts((prev) =>
            prev.map((p) => (p._id === postId ? { ...p, sharesCount: data.sharesCount } : p))
          );
        }
      })
      .catch(() => { });
  };

  /**
   * Opens the Share Sheet without counting a share until the user completes a share action.
   */
  const handleShareClick = (post) => {
    setSharePostItem(post);
    setLinkCopied(false);
    setSelectedShareUserIds([]);
    setShareDirectNote('');
    setIsSendingShareToUsers(false);
    setSentShareUserIds({});
    setShowMoreShareOptions(false);
    setShareContactQuery('');

    if (currentUserId && shareContacts.length === 0 && !shareContactsLoading) {
      setShareContactsLoading(true);
      fetch(`/baseApi/UserRouter/share-contacts?excludeId=${encodeURIComponent(currentUserId || '')}`, {
        credentials: 'include'
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (Array.isArray(data?.contacts)) {
            setShareContacts(data.contacts);
          }
        })
        .catch(() => { })
        .finally(() => setShareContactsLoading(false));
    }
  };

  const toggleShareUserSelection = (targetUser) => {
    if (!targetUser?._id) return;
    if (!currentUserId) {
      showToast('Please sign in to select and send bulletins to users.');
      return;
    }
    const uid = String(targetUser._id);
    if (sentShareUserIds[uid]) return;
    setSelectedShareUserIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleSendShareToSelectedUsers = async () => {
    if (!sharePostItem || selectedShareUserIds.length === 0 || isSendingShareToUsers) return;
    if (!currentUserId) {
      showToast('Please sign in to send bulletins directly to users.');
      return;
    }

    const targetPostId = sharePostItem._id;
    const targets = [...selectedShareUserIds];
    const noteText = shareDirectNote.trim();
    setIsSendingShareToUsers(true);

    // Dismiss Share Sheet immediately after clicking Send (standard Share UX)
    setSharePostItem(null);
    setSelectedShareUserIds([]);
    setShareDirectNote('');
    setShowMoreShareOptions(false);
    setPosts((prev) =>
      prev.map((p) =>
        p._id === targetPostId
          ? { ...p, sharesCount: (p.sharesCount || 0) + targets.length }
          : p
      )
    );

    try {
      const results = await Promise.all(
        targets.map(async (uid) => {
          try {
            const res = await fetch(`/baseApi/PostRouter/share-user/${targetPostId}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ recipientId: uid, note: noteText })
            });
            const data = await res.json().catch(() => ({}));
            return { uid, ok: res.ok, sharesCount: data.sharesCount };
          } catch {
            return { uid, ok: false };
          }
        })
      );

      const failedIds = results.filter((r) => !r.ok).map((r) => r.uid);
      const latestCount = [...results].reverse().find((r) => r.sharesCount !== undefined)?.sharesCount;
      if (latestCount !== undefined) {
        setPosts((prev) =>
          prev.map((p) =>
            p._id === targetPostId ? { ...p, sharesCount: latestCount } : p
          )
        );
      }

      if (failedIds.length === 0) {
        showToast(
          targets.length === 1
            ? 'Bulletin sent to selected user!'
            : `Bulletin sent to ${targets.length} selected users!`
        );
      } else {
        showToast('Some recipients could not receive the bulletin.');
      }
    } finally {
      setIsSendingShareToUsers(false);
    }
  };

  const copyPostUrlToClipboard = async (customText = null) => {
    const { url } = getShareablePostPayload(sharePostItem);
    const valueToCopy = customText || url;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(valueToCopy);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = valueToCopy;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setLinkCopied(true);
      recordPostShare(sharePostItem?._id);
      showToast(customText ? 'Bulletin details copied to clipboard!' : 'Bulletin link copied to clipboard!');
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      showToast('Could not copy automatically. Please copy the link shown above.');
    }
  };

  const handleMoreShareOptions = async () => {
    if (!sharePostItem) return;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      const { url, title, text } = getShareablePostPayload(sharePostItem);
      try {
        await navigator.share({
          title,
          text,
          url
        });
        recordPostShare(sharePostItem._id);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    setShowMoreShareOptions((prev) => !prev);
  };

  const handleOpenRepostModal = (post, initialNote = '') => {
    if (!currentUser) {
      showToast('Please sign in to repost municipal bulletins.');
      return;
    }
    if (isSectorStaff && currentUser?.permissions?.canRepost !== true) {
      showToast('Repost permission is not enabled for your staff account.');
      return;
    }
    setRepostTarget(post);
    setRepostNote(typeof initialNote === 'string' ? initialNote : '');
  };

  const handleSubmitRepost = async (noteOverride = null) => {
    if (!repostTarget) return;
    if (isRepostSubmitting) return;
    const targetId = repostTarget._id;
    const targetRootId =
      repostTarget.isRepost && repostTarget.originalPostId
        ? String(repostTarget.originalPostId._id || repostTarget.originalPostId)
        : String(targetId);
    const noteToSend = typeof noteOverride === 'string' ? noteOverride : repostNote;
    const previousPosts = posts;
    const prevScrollY = window.scrollY;
    const prevDocHeight = document.documentElement.scrollHeight;

    // Optimistically reflect the repost count/badge and close the modal immediately
    setRepostTarget(null);
    setRepostNote('');
    setPosts((prev) =>
      prev.map((item) => {
        const itemRootId =
          item.isRepost && item.originalPostId
            ? String(item.originalPostId._id || item.originalPostId)
            : String(item._id);
        if (String(item._id) === targetRootId) {
          const nextArr = Array.isArray(item.repostedBy) ? [...item.repostedBy] : [];
          if (currentUserId && !nextArr.some((id) => String(id) === String(currentUserId))) {
            nextArr.push(currentUserId);
          }
          return {
            ...item,
            repostCount: (item.repostCount ?? 0) + 1,
            repostedBy: nextArr,
          };
        }
        if (itemRootId === targetRootId && item.isRepost && item.originalPostId) {
          const origArr = Array.isArray(item.originalPostId.repostedBy)
            ? [...item.originalPostId.repostedBy]
            : [];
          if (currentUserId && !origArr.some((id) => String(id) === String(currentUserId))) {
            origArr.push(currentUserId);
          }
          return {
            ...item,
            originalPostId: {
              ...item.originalPostId,
              repostCount: (item.originalPostId.repostCount ?? 0) + 1,
              repostedBy: origArr,
            },
          };
        }
        return item;
      })
    );

    try {
      setIsRepostSubmitting(true);
      const res = await fetch(`/api/posts/${targetId}/repost`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ repostNote: noteToSend.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not repost bulletin.');
      }

      setPosts((prev) => {
        const updated = prev.map((item) => {
          const itemRootId =
            item.isRepost && item.originalPostId
              ? String(item.originalPostId._id || item.originalPostId)
              : String(item._id);

          if (String(item._id) === String(data.rootPostId)) {
            if (data.post) {
              return { ...item, ...data.post };
            }
            const nextArr = Array.isArray(item.repostedBy) ? [...item.repostedBy] : [];
            if (currentUserId && !nextArr.some((id) => String(id) === String(currentUserId))) {
              nextArr.push(currentUserId);
            }
            return { ...item, repostCount: data.repostCount, repostedBy: nextArr };
          }
          if (itemRootId === String(data.rootPostId) && item.isRepost && item.originalPostId) {
            return {
              ...item,
              originalPostId: data.post
                ? { ...item.originalPostId, ...data.post }
                : { ...item.originalPostId, repostCount: data.repostCount },
            };
          }
          return item;
        });
        return updated;
      });

      // Preserve user reading position when inserting the new repost card at the top of the feed
      if (prevScrollY > 120) {
        requestAnimationFrame(() => {
          const delta = document.documentElement.scrollHeight - prevDocHeight;
          if (delta > 0) {
            window.scrollBy(0, delta);
          }
        });
      }

      showToast('Bulletin reposted to timeline!');
    } catch (err) {
      setPosts(previousPosts);
      showToast(err.message || 'Unable to repost.');
    } finally {
      setIsRepostSubmitting(false);
    }
  };

  const handleDeleteRepost = async (postOrRoot) => {
    if (!postOrRoot || !currentUserId) return;
    const targetId = String(postOrRoot._id);
    const rootId =
      postOrRoot.isRepost && postOrRoot.originalPostId
        ? String(postOrRoot.originalPostId._id || postOrRoot.originalPostId)
        : targetId;
    const previousPosts = posts;

    setOpenMenuPostKey(null);
    setRepostTarget(null);
    setRepostNote('');

    setPosts((prev) =>
      prev
        .filter((item) => {
          if (!item.isRepost) return true;
          if (String(item._id) === targetId) return false;
          const itemRoot = item.originalPostId
            ? String(item.originalPostId._id || item.originalPostId)
            : '';
          if (
            itemRoot === rootId &&
            String(item.userId || item.reposter?.userId || '') === String(currentUserId)
          ) {
            return false;
          }
          return true;
        })
        .map((item) => {
          const itemRoot =
            item.isRepost && item.originalPostId
              ? String(item.originalPostId._id || item.originalPostId)
              : String(item._id);
          if (String(item._id) === rootId) {
            return {
              ...item,
              repostCount: Math.max(0, (item.repostCount ?? 1) - 1),
              repostedBy: (item.repostedBy || []).filter(
                (id) => String(id) !== String(currentUserId)
              ),
            };
          }
          if (itemRoot === rootId && item.isRepost && item.originalPostId) {
            return {
              ...item,
              originalPostId: {
                ...item.originalPostId,
                repostCount: Math.max(0, (item.originalPostId.repostCount ?? 1) - 1),
                repostedBy: (item.originalPostId.repostedBy || []).filter(
                  (id) => String(id) !== String(currentUserId)
                ),
              },
            };
          }
          return item;
        })
    );

    try {
      const res = await fetch(`/api/posts/${targetId}/repost`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Could not remove repost.');
      }

      if (data.rootPostId) {
        setPosts((prev) =>
          prev.map((item) => {
            if (String(item._id) === String(data.rootPostId)) {
              return {
                ...item,
                repostCount: data.repostCount ?? item.repostCount,
                repostedBy: Array.isArray(data.repostedBy) ? data.repostedBy : item.repostedBy,
              };
            }
            if (
              item.isRepost &&
              item.originalPostId &&
              String(item.originalPostId._id || item.originalPostId) === String(data.rootPostId)
            ) {
              return {
                ...item,
                originalPostId: {
                  ...item.originalPostId,
                  repostCount: data.repostCount ?? item.originalPostId.repostCount,
                },
              };
            }
            return item;
          })
        );
      }

      showToast('Repost removed from timeline.');
    } catch (err) {
      setPosts(previousPosts);
      showToast(err.message || 'Unable to remove repost.');
    }
  };

  const handleDeleteBulletin = async (targetPost) => {
    if (!targetPost) return;
    if (targetPost.isRepost) {
      await handleDeleteRepost(targetPost);
      return;
    }

    const previousPosts = posts;
    const deletedId = String(targetPost._id);
    setOpenMenuPostKey(null);
    setPosts((prev) =>
      prev.filter((item) => {
        if (String(item._id) === deletedId) return false;
        if (
          item.isRepost &&
          item.originalPostId &&
          String(item.originalPostId._id || item.originalPostId) === deletedId
        ) {
          return false;
        }
        return true;
      })
    );

    try {
      const res = await fetch(`/baseApi/PostRouter/delete/${deletedId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Could not delete bulletin.');
      }
      showToast('Bulletin deleted.');
    } catch (err) {
      setPosts(previousPosts);
      showToast(err.message || 'Unable to delete bulletin.');
    }
  };

  const handleCopyPostText = async (source) => {
    if (!source) return;
    setOpenMenuPostKey(null);
    const { url: shareUrl } = getShareablePostPayload(source);
    const summaryText = [
      `${source.sector || 'Bati City Administration'} — ${source.title || 'Municipal Bulletin'}`,
      source.content || '',
      shareUrl,
    ]
      .filter(Boolean)
      .join('\n\n');

    const copied = await copyTextToClipboard(summaryText);
    showToast(copied ? 'Official bulletin text copied!' : 'Could not copy text on this device.');
  };

  const handleTogglePinPost = async (post) => {
    const nextPinned = !post.isPinned;
    const previousPosts = posts;
    setOpenMenuPostKey(null);
    setPosts((prev) => {
      const mapped = prev.map((item) =>
        item._id === post._id
          ? { ...item, isPinned: nextPinned, pinnedAt: nextPinned ? new Date().toISOString() : null }
          : item
      );
      return [...mapped].sort((a, b) => {
        if (Boolean(b.isPinned) !== Boolean(a.isPinned)) return b.isPinned ? 1 : -1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    });

    try {
      const res = await fetch(`/api/posts/${post._id}/pin`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isPinned: nextPinned }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not update pin state.');

      setPosts((prev) => {
        const mapped = prev.map((item) =>
          item._id === post._id
            ? { ...item, isPinned: data.post.isPinned, pinnedAt: data.post.pinnedAt }
            : item
        );
        return [...mapped].sort((a, b) => {
          if (Boolean(b.isPinned) !== Boolean(a.isPinned)) return b.isPinned ? 1 : -1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
      });
      showToast(data.message);
    } catch (err) {
      setPosts(previousPosts);
      showToast(err.message || 'Failed to pin notice.');
    }
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    if (!currentUser) {
      showToast('Please sign in to leave a comment.');
      return;
    }
    const typedText = commentInput.trim();
    if (!typedText) return;

    const tempId = 'temp-' + Date.now();
    const newCommentTemp = {
      _id: tempId,
      userId: currentUserId,
      userName: currentUserName,
      userRole: currentUserRole,
      userAvatar: currentUserAvatar,
      text: typedText,
      likes: [],
      dislikes: [],
      createdAt: new Date().toISOString()
    };

    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId ? { ...p, comments: [...(p.comments || []), newCommentTemp] } : p
      )
    );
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
          userAvatar: currentUserAvatar,
          text: typedText
        })
      });
      const data = await res.json();

      if (res.ok && data.comments) {
        const savedComments = data.comments;
        const createdComment = savedComments[savedComments.length - 1];

        if (deletedTempIdsRef.current.has(tempId)) {
          deletedTempIdsRef.current.delete(tempId);
          delete pendingTempReactionsRef.current[tempId];
          if (createdComment?._id) {
            setPosts((prev) =>
              prev.map((p) =>
                String(p._id) === String(postId)
                  ? {
                    ...p,
                    comments: savedComments.filter(
                      (item) => String(item._id) !== String(createdComment._id)
                    ),
                  }
                  : p
              )
            );
            void fetch(`/baseApi/PostRouter/comment/${postId}/${createdComment._id}`, {
              method: 'DELETE',
              credentials: 'include',
            }).catch(() => { });
          }
          return;
        }

        const queuedAction = pendingTempReactionsRef.current[tempId];
        delete pendingTempReactionsRef.current[tempId];

        let syncedComments = savedComments;
        if (queuedAction && createdComment?._id) {
          syncedComments = savedComments.map((item) => {
            if (String(item._id) !== String(createdComment._id)) return item;
            return queuedAction === 'like'
              ? { ...item, likes: [currentUserId], dislikes: [] }
              : { ...item, dislikes: [currentUserId], likes: [] };
          });
        }

        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, comments: syncedComments } : p))
        );

        if (queuedAction && createdComment?._id) {
          const endpoint =
            queuedAction === 'like'
              ? `/baseApi/PostRouter/comment/like/${postId}/${createdComment._id}`
              : `/baseApi/PostRouter/comment/dislike/${postId}/${createdComment._id}`;
          void fetch(endpoint, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ userId: currentUserId })
          }).catch(() => { });
        }
      }
    } catch {
      delete pendingTempReactionsRef.current[tempId];
    }
  };

  const handleLikeComment = async (postId, commentId) => {
    if (!currentUserId) {
      showToast('Please sign in to like a comment.');
      return;
    }

    const viewerStr = String(currentUserId);
    const isTemp = String(commentId).startsWith('temp-');
    let previousCommentsSnapshot = null;
    let nextReaction = null;

    setPosts((prev) =>
      prev.map((p) => {
        if (String(p._id) !== String(postId)) return p;
        previousCommentsSnapshot = p.comments || [];
        return {
          ...p,
          comments: (p.comments || []).map((c) => {
            if (String(c._id) !== String(commentId)) return c;
            const currentLikes = Array.isArray(c.likes) ? c.likes : [];
            const currentDislikes = Array.isArray(c.dislikes) ? c.dislikes : [];
            const alreadyLiked = currentLikes.some(
              (id) => String(id?._id || id) === viewerStr
            );
            nextReaction = alreadyLiked ? null : 'like';
            return {
              ...c,
              likes: alreadyLiked
                ? currentLikes.filter((id) => String(id?._id || id) !== viewerStr)
                : [...currentLikes, currentUserId],
              dislikes: alreadyLiked
                ? currentDislikes
                : currentDislikes.filter((id) => String(id?._id || id) !== viewerStr)
            };
          })
        };
      })
    );

    if (isTemp) {
      pendingTempReactionsRef.current[commentId] = nextReaction;
      return;
    }

    try {
      const res = await fetch(`/baseApi/PostRouter/comment/like/${postId}/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId })
      });
      if (!res.ok && previousCommentsSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p))
        );
      }
    } catch {
      if (previousCommentsSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p))
        );
      }
    }
  };

  const handleDislikeComment = async (postId, commentId) => {
    if (!currentUserId) {
      showToast('Please sign in to react to a comment.');
      return;
    }

    const viewerStr = String(currentUserId);
    const isTemp = String(commentId).startsWith('temp-');
    let previousCommentsSnapshot = null;
    let nextReaction = null;

    setPosts((prev) =>
      prev.map((p) => {
        if (String(p._id) !== String(postId)) return p;
        previousCommentsSnapshot = p.comments || [];
        return {
          ...p,
          comments: (p.comments || []).map((c) => {
            if (String(c._id) !== String(commentId)) return c;
            const currentDislikes = Array.isArray(c.dislikes) ? c.dislikes : [];
            const currentLikes = Array.isArray(c.likes) ? c.likes : [];
            const alreadyDisliked = currentDislikes.some(
              (id) => String(id?._id || id) === viewerStr
            );
            nextReaction = alreadyDisliked ? null : 'dislike';
            return {
              ...c,
              dislikes: alreadyDisliked
                ? currentDislikes.filter((id) => String(id?._id || id) !== viewerStr)
                : [...currentDislikes, currentUserId],
              likes: alreadyDisliked
                ? currentLikes
                : currentLikes.filter((id) => String(id?._id || id) !== viewerStr)
            };
          })
        };
      })
    );

    if (isTemp) {
      pendingTempReactionsRef.current[commentId] = nextReaction;
      return;
    }

    try {
      const res = await fetch(`/baseApi/PostRouter/comment/dislike/${postId}/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId })
      });
      if (!res.ok && previousCommentsSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p))
        );
      }
    } catch {
      if (previousCommentsSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p))
        );
      }
    }
  };

  const handleReplySubmit = async (e, postId, commentId) => {
    e.preventDefault();
    if (!currentUserId) {
      showToast('Please sign in to reply to comments.');
      return;
    }
    const trimmed = replyInput.trim();
    if (!trimmed) return;

    const tempReply = {
      _id: `temp-reply-${Date.now()}`,
      userId: currentUserId,
      userName: currentUserName,
      userRole: currentUserRole,
      userSector: currentUser?.sector || '',
      userAvatar: currentUserAvatar,
      text: trimmed,
      likes: [],
      dislikes: [],
      createdAt: new Date().toISOString()
    };

    setPosts((prev) =>
      prev.map((p) => {
        if (p._id !== postId) return p;
        return {
          ...p,
          comments: (p.comments || []).map((c) =>
            String(c._id) === String(commentId)
              ? { ...c, replies: [...(c.replies || []), tempReply] }
              : c
          )
        };
      })
    );
    setReplyInput('');
    setReplyingToComment(null);

    try {
      const res = await fetch(`/baseApi/PostRouter/comment/reply/${postId}/${commentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: currentUserId,
          userName: currentUserName,
          userRole: currentUserRole,
          userSector: currentUser?.sector || '',
          userAvatar: currentUserAvatar,
          text: trimmed
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.comments) {
        const tempReplyId = tempReply._id;
        if (deletedTempIdsRef.current.has(tempReplyId)) {
          deletedTempIdsRef.current.delete(tempReplyId);
          const parentComment = data.comments.find((c) => String(c._id) === String(commentId));
          const createdReply = parentComment?.replies?.[parentComment.replies.length - 1];
          if (createdReply?._id) {
            setPosts((prev) =>
              prev.map((p) =>
                String(p._id) === String(postId)
                  ? {
                    ...p,
                    comments: data.comments.map((c) =>
                      String(c._id) === String(commentId)
                        ? {
                          ...c,
                          replies: (c.replies || []).filter(
                            (r) => String(r._id) !== String(createdReply._id)
                          ),
                        }
                        : c
                    ),
                  }
                  : p
              )
            );
            void fetch(
              `/baseApi/PostRouter/comment/reply/${postId}/${commentId}/${createdReply._id}`,
              { method: 'DELETE', credentials: 'include' }
            ).catch(() => { });
          }
          return;
        }
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, comments: data.comments } : p))
        );
      }
    } catch {
      // ignore network error
    }
  };

  const handleReactReply = async (postId, commentId, replyId, reactionType) => {
    if (!currentUserId) {
      showToast('Please sign in to react to replies.');
      return;
    }
    const viewerStr = String(currentUserId);
    const isLikeAction = reactionType === 'like';
    let previousCommentsSnapshot = null;

    setPosts((prev) =>
      prev.map((p) => {
        if (String(p._id) !== String(postId)) return p;
        previousCommentsSnapshot = p.comments || [];
        return {
          ...p,
          comments: (p.comments || []).map((c) => {
            if (String(c._id) !== String(commentId)) return c;
            return {
              ...c,
              replies: (c.replies || []).map((r) => {
                if (String(r._id) !== String(replyId)) return r;
                const likes = Array.isArray(r.likes) ? r.likes : [];
                const dislikes = Array.isArray(r.dislikes) ? r.dislikes : [];
                if (isLikeAction) {
                  const has = likes.some((id) => String(id?._id || id) === viewerStr);
                  return {
                    ...r,
                    likes: has
                      ? likes.filter((id) => String(id?._id || id) !== viewerStr)
                      : [...likes, currentUserId],
                    dislikes: has ? dislikes : dislikes.filter((id) => String(id?._id || id) !== viewerStr)
                  };
                }
                const hasDis = dislikes.some((id) => String(id?._id || id) === viewerStr);
                return {
                  ...r,
                  dislikes: hasDis
                    ? dislikes.filter((id) => String(id?._id || id) !== viewerStr)
                    : [...dislikes, currentUserId],
                  likes: hasDis ? likes : likes.filter((id) => String(id?._id || id) !== viewerStr)
                };
              })
            };
          })
        };
      })
    );

    try {
      const endpoint = isLikeAction
        ? `/baseApi/PostRouter/comment/reply/like/${postId}/${commentId}/${replyId}`
        : `/baseApi/PostRouter/comment/reply/dislike/${postId}/${commentId}/${replyId}`;
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId })
      });
      if (!res.ok && previousCommentsSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p))
        );
      }
    } catch {
      if (previousCommentsSnapshot) {
        setPosts((prev) =>
          prev.map((p) => (String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p))
        );
      }
    }
  };

  const handleDeleteReply = async (postId, commentId, replyId) => {
    const replyIdStr = String(replyId);
    let previousCommentsSnapshot = null;

    setPosts((prev) =>
      prev.map((p) => {
        if (String(p._id) !== String(postId)) return p;
        previousCommentsSnapshot = p.comments || [];
        return {
          ...p,
          comments: (p.comments || []).map((c) =>
            String(c._id) === String(commentId)
              ? {
                ...c,
                replies: (c.replies || []).filter((r) => String(r._id) !== replyIdStr),
              }
              : c
          ),
        };
      })
    );

    if (replyIdStr.startsWith('temp-')) {
      deletedTempIdsRef.current.add(replyIdStr);
      showToast('Reply deleted.');
      return;
    }

    try {
      const res = await fetch(
        `/baseApi/PostRouter/comment/reply/${postId}/${commentId}/${replyId}`,
        { method: 'DELETE', credentials: 'include' }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (previousCommentsSnapshot) {
          setPosts((prev) =>
            prev.map((p) =>
              String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p
            )
          );
        }
        showToast(data.message || 'Could not remove reply.');
        return;
      }
      showToast('Reply deleted.');
    } catch {
      if (previousCommentsSnapshot) {
        setPosts((prev) =>
          prev.map((p) =>
            String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p
          )
        );
      }
      showToast('Network error while removing reply.');
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    const commentIdStr = String(commentId);
    let previousCommentsSnapshot = null;

    setPosts((prev) =>
      prev.map((p) => {
        if (String(p._id) !== String(postId)) return p;
        previousCommentsSnapshot = p.comments || [];
        return {
          ...p,
          comments: (p.comments || []).filter((c) => String(c._id) !== commentIdStr),
        };
      })
    );

    if (commentIdStr.startsWith('temp-')) {
      deletedTempIdsRef.current.add(commentIdStr);
      delete pendingTempReactionsRef.current[commentIdStr];
      showToast('Comment deleted.');
      return;
    }

    try {
      const res = await fetch(`/baseApi/PostRouter/comment/${postId}/${commentId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (previousCommentsSnapshot) {
          setPosts((prev) =>
            prev.map((p) =>
              String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p
            )
          );
        }
        showToast(data.message || 'Could not delete comment.');
        return;
      }
      showToast('Comment deleted.');
    } catch {
      if (previousCommentsSnapshot) {
        setPosts((prev) =>
          prev.map((p) =>
            String(p._id) === String(postId) ? { ...p, comments: previousCommentsSnapshot } : p
          )
        );
      }
      showToast('Network error while removing comment.');
    }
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

  const handleMakeStoryCover = (indexToPromote) => {
    if (indexToPromote <= 0) return;
    const files = [...storyFormData.mediaFiles];
    const previews = [...storyMediaPreviews];
    const [pickedFile] = files.splice(indexToPromote, 1);
    const [pickedPreview] = previews.splice(indexToPromote, 1);
    files.unshift(pickedFile);
    previews.unshift(pickedPreview);
    setStoryFormData((prev) => ({ ...prev, mediaFiles: files }));
    setStoryMediaPreviews(previews);
  };

  const applyStoryTextToken = (tokenType) => {
    const textarea = storyContentRef.current;
    const current = storyFormData.content || '';
    if (!textarea) {
      const snippet =
        tokenType === 'bold'
          ? '**Urgent Notice**'
          : tokenType === 'highlight'
            ? '==Key Highlight=='
            : '- Action item';
      setStoryFormData((prev) => ({
        ...prev,
        content: prev.content ? `${prev.content}\n${snippet}` : snippet
      }));
      return;
    }

    const start = textarea.selectionStart ?? current.length;
    const end = textarea.selectionEnd ?? current.length;
    const selected = current.slice(start, end);
    let nextText = current;
    let cursorPos = start;

    if (tokenType === 'bold') {
      const inner = selected || 'Important Text';
      nextText = `${current.slice(0, start)}**${inner}**${current.slice(end)}`;
      cursorPos = start + inner.length + 4;
    } else if (tokenType === 'highlight') {
      const inner = selected || 'Highlighted Alert';
      nextText = `${current.slice(0, start)}==${inner}==${current.slice(end)}`;
      cursorPos = start + inner.length + 4;
    } else if (tokenType === 'bullet') {
      const block = (selected || 'Key update point')
        .split('\n')
        .map((line) => (line.trim().startsWith('- ') ? line : `- ${line}`))
        .join('\n');
      nextText = `${current.slice(0, start)}${block}${current.slice(end)}`;
      cursorPos = start + block.length;
    }

    setStoryFormData((prev) => ({ ...prev, content: nextText }));
    requestAnimationFrame(() => {
      if (storyContentRef.current) {
        storyContentRef.current.focus();
        storyContentRef.current.setSelectionRange(cursorPos, cursorPos);
      }
    });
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
      formData.append('badge', storyFormData.badge || 'RED EMERGENCY');
      formData.append('themeColor', storyFormData.themeColor || 'crimson');
      formData.append('textFormatting', JSON.stringify(storyFormData.textFormatting || { align: 'left', fontSize: 'base' }));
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
          const filtered = prev.filter((s) => String(s._id) !== String(data.story._id));
          return [data.story, ...filtered];
        });
        setIsCreateStoryOpen(false);
        setStoryFormData({
          title: '',
          sector: userSector,
          badge: 'RED EMERGENCY',
          themeColor: 'crimson',
          content: '',
          textFormatting: { align: 'left', fontSize: 'base' },
          mediaFiles: []
        });
        setStoryMediaPreviews([]);
        showToast('24-Hour flash story published successfully!');
      } else {
        showToast(data.message || 'Failed to publish story.');
      }
    } catch {
      showToast('Network error while publishing story. Please try again.');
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

    setIsStoryPaused(true);
    setStoryToDelete(story);
    setShowDeleteModal(true);
  };

  const confirmDeleteStory = async () => {
    if (!storyToDelete) return;
    const deletedStory = storyToDelete;
    const deletedId = String(deletedStory._id);
    const previousStories = storiesList;
    const previousActiveIndex = activeStoryIndex;

    // Optimistic removal so Delete reacts instantaneously
    setStoriesList((prev) => prev.filter((s) => String(s._id) !== deletedId));
    if (activeStory && String(activeStory._id) === deletedId) {
      setActiveStoryIndex(null);
    }
    setShowDeleteModal(false);
    setStoryToDelete(null);

    try {
      const res = await fetch(`/baseApi/PostRouter/stories/delete/${deletedId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        showToast('Story deleted successfully.');
      } else {
        setStoriesList(previousStories);
        setActiveStoryIndex(previousActiveIndex);
        showToast(data.message || 'Failed to delete story. Please try again.');
      }
    } catch {
      setStoriesList(previousStories);
      setActiveStoryIndex(previousActiveIndex);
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
        if (Boolean(b.isPinned) !== Boolean(a.isPinned)) return b.isPinned ? 1 : -1;
        const aPersonalPin = personalPinnedPostIds.includes(String(a._id));
        const bPersonalPin = personalPinnedPostIds.includes(String(b._id));
        if (bPersonalPin !== aPersonalPin) return bPersonalPin ? 1 : -1;
        if (sortBy === 'popular') {
          const aEng = (a.likes?.length || 0) + (a.comments?.length || 0) + (a.sharesCount || 0);
          const bEng = (b.likes?.length || 0) + (b.comments?.length || 0) + (b.sharesCount || 0);
          return bEng - aEng;
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [posts, searchQuery, activeSector, activeCategory, sortBy, onlySaved, savedPostIds, personalPinnedPostIds]);

  const latestPerSectorPosts = useMemo(() => {
    if (onlySaved) return filteredPosts;
    const seenSectors = new Set();
    return filteredPosts.filter((post) => {
      const sectorKey = (post.sector || 'Bati City Administration').trim().toLowerCase();
      if (
        post.isPinned ||
        personalPinnedPostIds.includes(String(post._id)) ||
        (highlightedPostId && String(post._id) === String(highlightedPostId))
      ) {
        seenSectors.add(sectorKey);
        return true;
      }
      if (seenSectors.has(sectorKey)) return false;
      seenSectors.add(sectorKey);
      return true;
    });
  }, [filteredPosts, onlySaved, highlightedPostId, personalPinnedPostIds]);

  const sectorStoryMap = useMemo(() => {
    const map = new Map();
    (storiesList || []).forEach((story, idx) => {
      const secKey = String(story?.sector || 'Bati City Administration').trim().toLowerCase();
      if (!map.has(secKey)) {
        map.set(secKey, { story, index: idx });
      }
    });
    return map;
  }, [storiesList]);

  const latestPostIdBySector = useMemo(() => {
    const map = new Map();
    const latestTime = new Map();
    (posts || []).forEach((p) => {
      const secKey = String(p?.sector || 'Bati City Administration').trim().toLowerCase();
      const t = new Date(p?.createdAt || 0).getTime();
      if (!map.has(secKey) || t > (latestTime.get(secKey) ?? -1)) {
        map.set(secKey, String(p._id));
        latestTime.set(secKey, t);
      }
    });
    return map;
  }, [posts]);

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
    const {
      keyPrefix = '',
      enableSectorClick = true,
      domId = null,
      expandedByDefault = false
    } = options;
    const menuKey = `${keyPrefix}${post._id}`;
    const authorId = getPostAuthorId(post);
    const authorName = getPostAuthorName(post);
    const isPostAuthor = Boolean(currentUserId && authorId && String(authorId) === String(currentUserId));
    const canMessageAuthor = Boolean(post?.sector || authorId);

    const viewerIdStr = currentUserId ? String(currentUserId) : '';
    const isLiked = Boolean(viewerIdStr && post.likes?.some((id) => String(id) === viewerIdStr));
    const isDisliked = Boolean(viewerIdStr && post.dislikes?.some((id) => String(id) === viewerIdStr));
    const isSaved = savedPostIds.includes(String(post._id));
    const isPersonalPinned = personalPinnedPostIds.includes(String(post._id));
    const isCommentsOpen = openCommentsPostId === post._id;
    const isMenuOpen = openMenuPostKey === menuKey;
    const isExpanded =
      expandedByDefault ? expandedPosts[post._id] !== false : !!expandedPosts[post._id];
    const isRepostCard = Boolean(post.isRepost && post.originalPostId && typeof post.originalPostId === 'object');
    const sourcePost = isRepostCard ? post.originalPostId : post;
    const sourceAuthorId = getPostAuthorId(sourcePost);
    const downloadAllowed = isPostDownloadAllowed(sourcePost);
    const canManageDownload = Boolean(
      isSuperAdmin || (currentUserId && sourceAuthorId && String(sourceAuthorId) === String(currentUserId))
    );
    const sourceSectorName = sourcePost.sector || post.sector || 'Bati City Administration';
    const postMediaList = getPostMediaItems(sourcePost);
    const postSectorMeta = sectorsList?.find((s) => s.name === sourceSectorName);

    const sectorStoryKey = String(sourceSectorName).trim().toLowerCase();
    const sectorStoryEntry = sectorStoryMap.get(sectorStoryKey) || null;
    const isLatestSectorPost =
      latestPostIdBySector.get(sectorStoryKey) === String(post._id) ||
      latestPostIdBySector.get(sectorStoryKey) === String(sourcePost._id);
    const hasActivePostStory = Boolean(enableSectorClick && sectorStoryEntry && isLatestSectorPost);
    const isPostStoryWatched = Boolean(
      hasActivePostStory &&
      (watchedStoryIds.includes(sectorStoryEntry.story._id) ||
        (Array.isArray(sectorStoryEntry.story.views) &&
          sectorStoryEntry.story.views.some(
            (v) => String(v?.userId || v?._id || v) === String(currentUserId)
          )))
    );
    const postStoryTheme = hasActivePostStory ? getStoryTheme(sectorStoryEntry.story) : null;
    const isAvatarMenuOpen = hasActivePostStory && avatarStoryMenuKey === menuKey;
    const sectorOpStatus = getSectorOperatingStatus(postSectorMeta);
    const sourceText = sourcePost.content || '';
    const isSourceLongText = sourceText.length > 260;

    const rootRepostsArr = Array.isArray(sourcePost.repostedBy) ? sourcePost.repostedBy : [];
    const isAlreadyReposted = Boolean(
      currentUserId && rootRepostsArr.some((id) => String(id) === String(currentUserId))
    );
    const liveRepostCount = sourcePost.repostCount ?? post.repostCount ?? 0;

    const normalizeSector = (val) => String(val || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const canPinThisPost = Boolean(
      !isRepostCard &&
      (isSuperAdmin ||
        (isSectorAdmin &&
          normalizeSector(userSector) === normalizeSector(sourceSectorName)))
    );

    const samePostSector =
      String(userSector || '').trim().toLowerCase() ===
      String(post.sector || sourceSectorName || '').trim().toLowerCase();
    const canDeleteRepost = Boolean(
      isRepostCard &&
      currentUserId &&
      (String(post.userId || '') === String(currentUserId) ||
        String(post.reposter?.userId || '') === String(currentUserId) ||
        isSuperAdmin ||
        (isSectorAdmin && samePostSector))
    );
    const canDeleteBulletin = Boolean(
      !isRepostCard &&
      currentUserId &&
      (isSuperAdmin ||
        isPostAuthor ||
        (isSectorAdmin && samePostSector) ||
        (isSectorStaff && currentUser?.permissions?.canPublishPosts === true && samePostSector))
    );

    const reposterName =
      post.reposter?.name || post.poster?.name || 'Portal Member';
    const reposterAvatar =
      post.reposter?.avatar || post.poster?.avatar || '';
    const reposterLabel =
      post.reposter?.role === 'admin' && post.reposter?.sector
        ? post.reposter.sector
        : post.reposter?.role === 'sector_staff' && post.reposter?.sector
          ? `${reposterName} (Staff • ${post.reposter.sector})`
          : reposterName;

    const readMinutes = Math.max(
      1,
      Math.ceil((sourceText.trim().split(/\s+/).filter(Boolean).length || 20) / 180)
    );

    const renderPostMetadataRow = (extraClass = '', showUrgentBadge = true) => (
      <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400 leading-none ${extraClass}`}>
        {showUrgentBadge && sourcePost.priority === 'urgent' && (
          <span className="inline-flex items-center px-2 py-0.5 bg-rose-500/15 border border-rose-500/35 text-rose-400 text-[9px] font-bold uppercase tracking-wider rounded-full leading-none shrink-0">
            {t('post.urgent')}
          </span>
        )}
        <span className="px-2 py-0.5 rounded-md bg-indigo-500/12 border border-indigo-500/20 text-indigo-300 font-semibold capitalize text-[10px]">
          {sourcePost.category === 'announcement'
            ? t('post.announcement')
            : sourcePost.category === 'press-release'
              ? t('post.pressRelease')
              : sourcePost.category || t('post.generalUpdate')}
        </span>
        <span className="font-medium whitespace-nowrap">{formatTimeAgo(sourcePost.createdAt)}</span>
        <span aria-hidden="true">•</span>
        <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
          {readMinutes} {t('post.minRead')}
        </span>
        {sourcePost.poster?.role?.startsWith('Staff •') && (
          <span className="inline-flex px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-[9px] font-bold text-indigo-300 shrink-0 truncate max-w-[160px]">
            {sourcePost.poster.role}
          </span>
        )}

        <div
          className="static sm:relative inline-flex items-center group/hours"
          data-hours-popover-root={openHoursPostKey === menuKey ? 'true' : undefined}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() =>
              setOpenHoursPostKey((prev) => (prev === menuKey ? null : menuKey))
            }
            aria-expanded={openHoursPostKey === menuKey}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold whitespace-nowrap transition cursor-pointer ${sectorOpStatus.isOpen
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
              : 'bg-slate-800/60 border-slate-700/70 text-slate-300 hover:border-indigo-500/40 hover:text-indigo-300'
              }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${sectorOpStatus.isOpen ? 'bg-emerald-400' : 'bg-slate-400'}`}
            />
            <span>{sectorOpStatus.isOpen ? t('sectorStatus.open') : t('sectorStatus.hours')}</span>
          </button>

          {/* Hover / Click Institutional Hours Popover */}
          <div
            className={`absolute left-3 right-3 sm:left-0 sm:right-auto sm:w-56 top-full mt-1.5 rounded-xl border shadow-2xl p-3 z-30 text-left space-y-2 transition-all duration-150 ${isDark
              ? 'bg-slate-950 border-slate-800 text-slate-100'
              : 'bg-white border-slate-200 text-slate-900'
              } ${openHoursPostKey === menuKey
                ? 'opacity-100 pointer-events-auto translate-y-0'
                : 'opacity-0 pointer-events-none -translate-y-1 group-hover/hours:opacity-100 group-hover/hours:pointer-events-auto group-hover/hours:translate-y-0'
              }`}
          >
            <div
              className={`flex items-center justify-between gap-2 border-b pb-1.5 ${isDark ? 'border-slate-800' : 'border-slate-200'
                }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                {t('sectorStatus.institutionalStatus')}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${sectorOpStatus.isOpen
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : isDark
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-100 text-slate-700'
                  }`}
              >
                {sectorOpStatus.isOpen ? t('sectorStatus.active') : t('sectorStatus.closed')}
              </span>
            </div>
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between gap-2">
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>{t('sectorStatus.hoursLabel')}</span>
                <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {sectorOpStatus.hoursLabel}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>{t('sectorStatus.daysLabel')}</span>
                <span className={`font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  {sectorOpStatus.daysLabel}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>{t('sectorStatus.zoneLabel')}</span>
                <span className={`font-mono text-[10px] ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {sectorOpStatus.timezone}
                </span>
              </div>
            </div>
            {enableSectorClick && (
              <button
                type="button"
                onClick={(e) => {
                  setOpenHoursPostKey(null);
                  handleOpenSectorArchive(e, sourcePost);
                  setIsSectorProfileModalOpen(true);
                }}
                className={`w-full pt-1.5 border-t text-left text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition cursor-pointer ${isDark ? 'border-slate-800' : 'border-slate-200'
                  }`}
              >
                {t('sectorStatus.openProfile')} &rarr;
              </button>
            )}
          </div>
        </div>
      </div>
    );

    return (
      <article
        id={domId || undefined}
        key={menuKey}
        className={`relative bg-slate-900/95 border rounded-2xl shadow-xl transition-all duration-200 ${highlightedPostId && String(highlightedPostId) === String(post._id)
          ? 'border-indigo-500 ring-2 ring-indigo-500/45 shadow-indigo-500/20'
          : post.isPinned
            ? 'border-amber-500/50 ring-1 ring-amber-500/20'
            : 'border-slate-800/90 hover:border-slate-700'
          }`}
      >
        {/* Pinned Official Notice Banner */}
        {post.isPinned && (
          <div className="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/25 rounded-t-2xl flex items-center justify-between gap-2 text-[11px] font-bold text-amber-300">
            <span className="inline-flex items-center gap-1.5">
              <Pin className="w-3.5 h-3.5 text-amber-400 -rotate-12" />
              <span>Pinned Notice • Critical Municipal Alert</span>
            </span>
            <span className="text-[10px] font-mono text-amber-400/80 uppercase">Priority</span>
          </div>
        )}
        {!post.isPinned && isPersonalPinned && (
          <div className="px-4 py-1.5 bg-indigo-500/10 border-b border-indigo-500/25 rounded-t-2xl flex items-center justify-between gap-2 text-[11px] font-bold text-indigo-300">
            <span className="inline-flex items-center gap-1.5">
              <Pin className="w-3.5 h-3.5 text-indigo-400 -rotate-12" />
              <span>Pinned to Top</span>
            </span>
            <span className="text-[10px] font-mono text-indigo-400/80 uppercase">Pinned</span>
          </div>
        )}

        {/* Repost Attribution Header + Overlapping Reposter Stack + Optional Commentary */}
        {(() => {
          const rawReposters =
            Array.isArray(sourcePost?.reposters) && sourcePost.reposters.length > 0
              ? sourcePost.reposters
              : Array.isArray(post?.reposters) && post.reposters.length > 0
                ? post.reposters
                : [];
          const fallbackList = isRepostCard
            ? [
              {
                _id: post.reposter?._id || post.userId || `${post._id}-rp`,
                name: reposterLabel,
                avatar: reposterAvatar,
                sector: post.reposter?.sector || post.sector || '',
                role: post.reposter?.role || 'user',
              },
            ]
            : [];
          const reposters = rawReposters.length > 0 ? rawReposters : fallbackList;
          if (reposters.length === 0) return null;

          const visibleReposters = reposters.slice(0, 3);
          const lastReposter = reposters[reposters.length - 1];
          const formatReposterName = (rp) =>
            rp?.role === 'admin' && rp?.sector
              ? rp.sector
              : rp?.role === 'sector_staff' && rp?.sector
                ? `${rp.name || 'Staff'} (${rp.sector})`
                : rp?.name || reposterLabel;
          const lastReposterName = formatReposterName(lastReposter);
          const totalReposts = Math.max(reposters.length, Number(liveRepostCount || 0));

          return (


            <div className="px-3 sm:px-4 pt-2.5 pb-2 space-y-1.5 border-b border-slate-800/70 bg-slate-950/50 rounded-t-2xl">
              <div className="flex items-center justify-between gap-2.5 text-xs text-indigo-300 font-semibold">
                <div className="inline-flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    title={visibleReposters.map(formatReposterName).join(', ')}
                    onClick={(e) => {
                      e.stopPropagation();
                      setRepostersModalData({ post: sourcePost, reposters });
                    }}
                    className="inline-flex items-center rounded-full bg-slate-100/95 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700/70 p-1 shadow-sm transition-transform duration-150 hover:scale-[1.03] cursor-pointer focus:outline-none shrink-0"
                  >
                    <span className="relative inline-flex items-center">

                      {/* Bold cyan and purple Instagram-inspired outer rings */}
                      <span className="flex items-center -space-x-[12px]" aria-hidden="true">
                        {visibleReposters.map((rp, rpIdx) => (
                          <span
                            key={`ring-${rp?._id || rp?.user || `${post._id}-rp-${rpIdx}`}`}
                            className="w-[36px] h-[36px] lg:w-[38px] lg:h-[38px] rounded-full shrink-0
                  bg-[conic-gradient(#00E5FF_0%,#2563EB_22%,#7C3AED_48%,#D500F9_70%,#EC4899_85%,#00E5FF_100%)]"
                          />
                        ))}
                      </span>

                      {/* Middle circular layer: 2px inset */}
                      <span className="absolute inset-[2px] z-[5] flex items-center -space-x-[8px]" aria-hidden="true">
                        {visibleReposters.map((rp, rpIdx) => (
                          <span
                            key={`gap-${rp?._id || rp?.user || `${post._id}-rp-${rpIdx}`}`}
                            className="w-[32px] h-[32px] lg:w-[34px] lg:h-[34px] rounded-full bg-slate-100 dark:bg-slate-900 shrink-0"
                          />
                        ))}
                      </span>

                      {/* Front circular avatars: 4px inset */}
                      <span className="absolute inset-[4px] z-10 flex items-center -space-x-[4px]">
                        {visibleReposters.map((rp, rpIdx) => {
                          const rpLabel = formatReposterName(rp);
                          return (
                            <CircularUserAvatar
                              key={rp?._id || rp?.user || `${post._id}-rp-${rpIdx}`}
                              src={rp?.avatar || ''}
                              name={rpLabel}
                              sizeClass="w-[28px] h-[28px] lg:w-[30px] lg:h-[30px]"
                              textClass="text-[11px] lg:text-xs"
                              gradientClass="bg-gradient-to-br from-[#4F00CC] via-[#9333EA] to-[#00CFFF] text-white"
                              ringClass="border-0"
                            />
                          );
                        })}
                      </span>

                    </span>
                  </button>

                  <HiArrowPathRoundedSquare className="w-4 h-4 text-[#00D9FF] shrink-0" />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRepostersModalData({ post: sourcePost, reposters });
                    }}
                    className="truncate text-left hover:underline cursor-pointer"
                  >
                    {totalReposts > 1
                      ? t('post.repostAndOthers', {
                        name: lastReposterName,
                        count: totalReposts - 1
                      })
                      : t('post.repostedByUser', {
                        name: lastReposterName
                      })}
                  </button>
                </div>

                <span className="text-[10px] sm:text-[11px] text-slate-400 font-normal shrink-0">
                  {formatTimeAgo(
                    lastReposter?.createdAt ||
                    (isRepostCard
                      ? post.createdAt
                      : sourcePost.lastActivityAt || sourcePost.createdAt)
                  )}
                </span>
              </div>

              {isRepostCard && post.repostNote && (
                <p className="text-xs text-slate-100 leading-relaxed whitespace-pre-line pb-0.5 pl-11">
                  {post.repostNote}
                </p>
              )}
            </div>

          );
        })()}

        <div className={isRepostCard ? 'mx-1 sm:mx-2.5 mb-1.5 sm:mb-2.5 mt-1 sm:mt-2 rounded-xl sm:rounded-2xl border border-slate-800/90 bg-slate-950/60 overflow-x-clip' : ''}>
          {/* Symmetrical Editorial News Card Header */}
          <div className="px-3 sm:px-4 py-2.5 sm:py-3 relative border-b border-slate-800/60">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
                <div className="relative flex-shrink-0 w-[54px] h-[54px] sm:w-[50px] sm:h-[50px] aspect-square flex items-center justify-center">
                  <button
                    type="button"
                    title={
                      hasActivePostStory
                        ? `Tap to watch ${sourceSectorName}'s active story • Press & hold for Profile or Archive`
                        : enableSectorClick
                          ? `Open ${sourceSectorName} profile & posts archive`
                          : sourceSectorName
                    }
                    onPointerDown={
                      hasActivePostStory
                        ? (e) => handleStoryAvatarPointerDown(e, menuKey)
                        : undefined
                    }
                    onPointerMove={
                      hasActivePostStory
                        ? handleStoryAvatarPointerMove
                        : undefined
                    }
                    onPointerUp={
                      hasActivePostStory
                        ? clearAvatarLongPressTimer
                        : undefined
                    }
                    onPointerCancel={
                      hasActivePostStory
                        ? clearAvatarLongPressTimer
                        : undefined
                    }
                    onContextMenu={
                      hasActivePostStory
                        ? (e) => handleStoryAvatarContextMenu(e, menuKey)
                        : undefined
                    }
                    onClick={
                      hasActivePostStory
                        ? (e) => {
                          if (handleStoryAvatarTap(e)) {
                            handleOpenStory(sectorStoryEntry.index);
                          }
                        }
                        : enableSectorClick
                          ? (e) => handleOpenSectorArchive(e, sourcePost)
                          : undefined
                    }
                    style={
                      hasActivePostStory
                        ? {
                          borderRadius: '50%',
                          background: isPostStoryWatched
                            ? 'conic-gradient(#64748b, #475569, #64748b)'
                            : postStoryTheme?.ring || 'conic-gradient(#06b6d4, #6366f1, #f43f5e, #10b981, #06b6d4)'
                        }
                        : { borderRadius: '50%' }
                    }
                    className={
                      hasActivePostStory
                        ? 'relative block w-full h-full aspect-square rounded-full p-[2px] flex-shrink-0 overflow-hidden shadow-md hover:scale-[1.03] active:scale-95 transition cursor-pointer select-none touch-manipulation box-border'
                        : `w-full h-full aspect-square rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 flex items-center justify-center text-sm font-black text-white flex-shrink-0 shadow-md ring-2 ring-indigo-500/25 overflow-hidden transition ${enableSectorClick
                          ? 'hover:ring-indigo-400 hover:scale-[1.03] cursor-pointer'
                          : 'cursor-default'
                        }`
                    }
                  >
                    {hasActivePostStory ? (
                      <span
                        style={{ borderRadius: '50%' }}
                        className="block w-full h-full aspect-square rounded-full p-[2px] bg-white dark:bg-slate-900 overflow-hidden box-border"
                      >
                        <span
                          style={{ borderRadius: '50%' }}
                          className="w-full h-full aspect-square rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 flex items-center justify-center text-sm font-black text-white overflow-hidden"
                        >
                          {getSectorBadgeContent(sourcePost)}
                        </span>
                      </span>
                    ) : (
                      getSectorBadgeContent(sourcePost)
                    )}
                  </button>

                  {(hasActivePostStory || sectorOpStatus.isOpen) && (
                    <span
                      className={`pointer-events-none absolute bottom-[2px] right-[2px] z-10 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border-2 border-white dark:border-slate-900 shadow-sm ${hasActivePostStory
                        ? isPostStoryWatched
                          ? sectorOpStatus.isOpen
                            ? 'bg-emerald-500'
                            : 'bg-slate-400'
                          : sectorStoryEntry.story?.themeColor === 'crimson' ||
                            /red|emerg|urgent/i.test(String(sectorStoryEntry.story?.badge || ''))
                            ? 'bg-rose-500 animate-pulse'
                            : 'bg-cyan-400'
                        : 'bg-emerald-500'
                        }`}
                      title={
                        hasActivePostStory
                          ? `Active 24h Story${sectorOpStatus.isOpen ? ' • Bureau Online' : ''} (hold for Profile / Archive)`
                          : `${sourceSectorName} • Online (${sectorOpStatus.hoursLabel})`
                      }
                    />
                  )}

                  {isAvatarMenuOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute left-0 top-13 sm:top-14 z-40 w-56 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 shadow-2xl p-1.5 space-y-1 animate-fade-in"
                    >
                      <div className="px-2.5 py-1.5 border-b border-slate-800 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-slate-300 truncate">
                          {sourceSectorName}
                        </span>
                        <span className="text-[9px] font-mono uppercase text-rose-400 shrink-0">
                          Live Story
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAvatarStoryMenuKey(null);
                          handleOpenStory(sectorStoryEntry.index);
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-white hover:bg-indigo-600/20 hover:text-indigo-300 transition text-left cursor-pointer"
                      >
                        <HiPlayCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>Watch Active Story</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          setAvatarStoryMenuKey(null);
                          handleOpenSectorProfileDirectly(e, sourcePost);
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-800 hover:text-white transition text-left cursor-pointer"
                      >
                        <HiBuildingOffice2 className="w-4 h-4 text-sky-400 shrink-0" />
                        <span>View Sector Profile</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          setAvatarStoryMenuKey(null);
                          handleOpenSectorArchive(e, sourcePost);
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-800 hover:text-white transition text-left cursor-pointer"
                      >
                        <HiArchiveBox className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Open Sector Archive</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  {/* Line 1: Clickable Sector Title + Inline Verified Badge */}
                  <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                    <button
                      type="button"
                      onClick={enableSectorClick ? (e) => handleOpenSectorArchive(e, sourcePost) : undefined}
                      className={`min-w-0 text-left group/sector ${enableSectorClick ? 'cursor-pointer' : 'cursor-default'}`}
                      title={sourceSectorName}
                    >
                      <h3 className="text-[14px] sm:text-[15.5px] font-extrabold text-white group-hover/sector:text-indigo-400 leading-[1.24] tracking-tight line-clamp-2 transition">
                        <span>{sourceSectorName}</span>
                        <HiCheckBadge
                          className="inline-block w-4 h-4 text-sky-400 ml-1 -mt-0.5 align-middle"
                          title="Verified Municipal Bureau"
                        />
                      </h3>
                    </button>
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
                    title={`Send Civic Ticket to ${authorName}`}
                    className="h-8 sm:h-9 flex items-center gap-1 px-2.5 sm:px-3 rounded-full bg-indigo-500/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-[10.5px] sm:text-[11px] font-semibold transition cursor-pointer"
                  >
                    <HiChatBubbleLeftRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span className="sm:hidden">{t('post.civicTicket')}</span>
                    <span className="hidden sm:inline">{t('post.civicTicket')}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => toggleSavePost(e, post._id)}
                  title={isSaved ? 'Remove bookmark' : 'Save bulletin'}
                  aria-label={isSaved ? 'Remove bookmark' : 'Save bulletin'}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${isSaved
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                    : 'bg-slate-800/70 border-slate-700/60 text-slate-300 hover:text-white'
                    }`}
                >
                  {isSaved ? (
                    <HiBookmark className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  ) : (
                    <HiOutlineBookmark className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  )}
                </button>

                <div
                  className="relative"
                  data-post-menu-root={isMenuOpen ? 'true' : undefined}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label="Post options"
                    onClick={() => setOpenMenuPostKey(isMenuOpen ? null : menuKey)}
                    className="group w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-600 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <HiEllipsisVertical className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2.2]" />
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
                        <span>{isSaved ? t('post.removeSaved') : t('post.saveBulletin')}</span>
                      </button>

                      {canPinThisPost ? (
                        <button
                          type="button"
                          onClick={() => handleTogglePinPost(post)}
                          className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                        >
                          {post.isPinned ? (
                            <PinOff className="w-4 h-4 text-amber-400 flex-shrink-0" />
                          ) : (
                            <Pin className="w-4 h-4 text-amber-400 flex-shrink-0 -rotate-12" />
                          )}
                          <span>{post.isPinned ? t('post.unpinPost') : t('post.pinToTop')}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => togglePersonalPinPost(e, post._id)}
                          className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                        >
                          {isPersonalPinned ? (
                            <PinOff className="w-4 h-4 text-amber-400 flex-shrink-0" />
                          ) : (
                            <Pin className="w-4 h-4 text-indigo-400 flex-shrink-0 -rotate-12" />
                          )}
                          <span>{isPersonalPinned ? t('post.unpinForMe') : t('post.pinForMe')}</span>
                        </button>
                      )}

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
                          <span>{t('post.civicTicket')}</span>
                        </button>
                      )}

                      {postMediaList.length > 0 && (
                        downloadAllowed ? (
                          <button
                            type="button"
                            onClick={(e) => handleDownloadMedia(e, sourcePost, postMediaList[0], 0)}
                            disabled={downloadingPostId === sourcePost._id}
                            className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                          >
                            <HiArrowDownTray className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                            <span>
                              {downloadingPostId === sourcePost._id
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
                        onClick={() => handleOpenQrModal(sourcePost)}
                        className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                      >
                        <HiQrCode className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                        <span>{t('post.verifyQr')}</span>
                      </button>

                      {canPinThisPost && (
                        <button
                          type="button"
                          onClick={() => handleArchivePost(sourcePost)}
                          className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                        >
                          <HiArchiveBox className="w-4 h-4 text-amber-400 flex-shrink-0" />
                          <span>{t('post.archivePost')}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={(e) => handleCopySpecificPostLink(e, post)}
                        className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                      >
                        <HiLink className="w-4 h-4 text-sky-400 flex-shrink-0" />
                        <span>Copy Post Link</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyPostText(sourcePost)}
                        className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium transition cursor-pointer"
                      >
                        <HiDocumentDuplicate className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span>Copy Bulletin Text</span>
                      </button>

                      {postMediaList.length > 0 && canManageDownload && (
                        <button
                          type="button"
                          onClick={(e) => handleTogglePostDownloadPermission(e, sourcePost)}
                          className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-900 flex items-center gap-2.5 font-medium border-t border-slate-800/80 mt-1 pt-2 transition cursor-pointer"
                        >
                          <HiLockClosed className="w-4 h-4 text-amber-400 flex-shrink-0" />
                          <span>
                            {downloadAllowed ? 'Disable Media Download' : 'Allow Media Download'}
                          </span>
                        </button>
                      )}

                      {(canDeleteRepost || canDeleteBulletin) && (
                        <button
                          type="button"
                          onClick={() =>
                            canDeleteRepost ? handleDeleteRepost(post) : handleDeleteBulletin(post)
                          }
                          className="w-full px-3.5 py-2 text-left text-rose-400 hover:bg-rose-500/15 flex items-center gap-2.5 font-semibold border-t border-slate-800/80 mt-1 pt-2 transition cursor-pointer"
                        >
                          <HiTrash className="w-4 h-4 text-rose-400 flex-shrink-0" />
                          <span>{canDeleteRepost ? 'Remove Repost' : 'Delete Bulletin'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-Width Metadata Row (structured clean layout on both mobile and large screens) */}
            {renderPostMetadataRow('mt-2', true)}
          </div>

          {/* Editorial International News Headline & Formatted Body */}
          <div className="px-3 sm:px-4 py-2.5 sm:py-3 space-y-2.5">
            <div
              className={`border-l-[3.5px] pl-3 pb-2 border-b border-slate-800/55 ${sourcePost.priority === 'urgent'
                ? 'border-l-rose-500'
                : sourcePost.isPinned
                  ? 'border-l-amber-400'
                  : 'border-l-indigo-500'
                }`}
            >
              {(sourcePost.priority === 'urgent' || sourcePost.isPinned) && (
                <span
                  className={`inline-block text-[9px] font-mono font-black uppercase tracking-widest mb-1 ${sourcePost.priority === 'urgent' ? 'text-rose-400' : 'text-amber-400'
                    }`}
                >
                  {sourcePost.priority === 'urgent' ? 'Breaking Bulletin' : 'Pinned Directive'}
                </span>
              )}
              <h2 className="text-[17px] sm:text-[19px] font-black text-white leading-[1.28] tracking-[-0.015em] line-clamp-2">
                {sourcePost.title}
              </h2>
            </div>

            <div
              onClick={(e) => {
                if (!isSourceLongText) return;
                if (e.target.closest('a, button')) return;
                toggleExpandPost(post._id);
              }}
              title={isSourceLongText ? (isExpanded ? 'Click to collapse' : 'Click to read more') : undefined}
              className={`relative ${isSourceLongText ? 'cursor-pointer' : ''}`}
            >
              <FormattedBulletinText
                content={sourceText}
                formatting={sourcePost.textFormatting}
                clamped={isSourceLongText && !isExpanded}
                className="text-slate-300"
              />
            </div>

            {isSourceLongText && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => toggleExpandPost(post._id)}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  {isExpanded ? 'Show less' : 'Read more'}
                </button>
                <span className="text-slate-600">•</span>
                <button
                  type="button"
                  onClick={() => setArticleModalPost(sourcePost)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 hover:bg-indigo-500/20 transition cursor-pointer"
                >
                  <HiBookOpen className="w-3.5 h-3.5" />
                  <span>Full Reader View</span>
                </button>
              </div>
            )}
          </div>

          {postMediaList.length === 1 && (
            <div className="relative w-full overflow-hidden bg-slate-950 border-y border-slate-800/80">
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
                  onMuteChange={(nextMuted) => setIsFeedVideoMuted(nextMuted)}
                  onOpenLightbox={() => openPostLightbox(sourcePost, 0)}
                  onDoubleTapLike={() => triggerDoubleTapLike(post)}
                />
              ) : (
                <img
                  src={resolveMediaUrl(postMediaList[0])}
                  alt={sourcePost.title}
                  loading="lazy"
                  decoding="async"
                  onPointerDown={(e) => startImageLongPress(e, sourcePost, postMediaList[0], 0)}
                  onPointerMove={moveImageLongPress}
                  onPointerUp={cancelImageLongPress}
                  onPointerCancel={cancelImageLongPress}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedImageMenu({
                      post: sourcePost,
                      rawUrl: postMediaList[0],
                      imageUrl: resolveMediaUrl(postMediaList[0]),
                      index: 0,
                      showInfo: false,
                    });
                  }}
                  draggable={downloadAllowed}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (imageLongPressTriggeredRef.current) {
                      imageLongPressTriggeredRef.current = false;
                      return;
                    }
                    const now = Date.now();
                    const prevTap = lastImageTapRef.current[post._id] || 0;
                    if (now - prevTap < 280) {
                      lastImageTapRef.current[post._id] = 0;
                      triggerDoubleTapLike(post);
                      return;
                    }
                    lastImageTapRef.current[post._id] = now;
                    openPostLightbox(sourcePost, 0);
                  }}
                  className="w-full max-h-[240px] sm:max-h-[280px] md:max-h-[300px] object-cover cursor-zoom-in select-none"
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
                      onPointerDown={(e) => !isVideoUrl(mediaUrl) && startImageLongPress(e, sourcePost, mediaUrl, idx)}
                      onPointerMove={moveImageLongPress}
                      onPointerUp={cancelImageLongPress}
                      onPointerCancel={cancelImageLongPress}
                      onContextMenu={(e) => {
                        if (isVideoUrl(mediaUrl)) return;
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedImageMenu({
                          post: sourcePost,
                          rawUrl: mediaUrl,
                          imageUrl: resolveMediaUrl(mediaUrl),
                          index: idx,
                          showInfo: false,
                        });
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (imageLongPressTriggeredRef.current) {
                          imageLongPressTriggeredRef.current = false;
                          return;
                        }
                        openPostLightbox(sourcePost, idx);
                      }}
                      className={`relative bg-black overflow-hidden rounded-lg cursor-zoom-in group select-none ${spansFullRow ? 'col-span-2 h-36 sm:h-40 md:h-44' : 'h-32 sm:h-36'
                        }`}
                    >
                      {isVideoUrl(mediaUrl) ? (
                        <div className="relative w-full h-full">
                          <video
                            src={resolveMediaUrl(mediaUrl)}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover pointer-events-none"
                          />
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                            <HiPlayCircle className="w-9 h-9 text-white/90 drop-shadow-lg" />
                          </span>
                        </div>
                      ) : (
                        <img
                          src={resolveMediaUrl(mediaUrl)}
                          alt={`${sourcePost.title} - ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          onContextMenu={!downloadAllowed ? (e) => e.preventDefault() : undefined}
                          draggable={downloadAllowed}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-200"
                        />
                      )}

                      {isLastVisibleWithMore && (
                        <div
                          style={{ backgroundColor: 'rgba(15, 23, 42, 0.72)' }}
                          className="force-light-on-dark absolute inset-0 backdrop-blur-[1px] flex items-center justify-center text-xl font-black text-white font-mono drop-shadow-md"
                        >
                          +{remainingCount}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Fixed-Height Stats Bar (Zero reflow/wrapping on Like/Dislike) */}
        <div className="px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-400">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white inline-flex items-center justify-center">
                <HiHeart className="w-2.5 h-2.5" />
              </span>
              <span>{post.likes?.length || 0}</span>
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums text-slate-400">
              <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 inline-flex items-center justify-center">
                <HiHandThumbDown className="w-2.5 h-2.5" />
              </span>
              <span>{post.dislikes?.length || 0}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-x-2.5 gap-y-1 sm:gap-3 min-w-0 tabular-nums">
            <button
              type="button"
              onClick={() => togglePostComments(post._id)}
              className="hover:underline cursor-pointer whitespace-nowrap"
            >
              {post.comments?.length || 0} {t('post.comments')}
            </button>
            <span className="whitespace-nowrap">{liveRepostCount} {t('post.repost')}</span>
            <span className="whitespace-nowrap">{post.sharesCount || 0} {t('post.share')}</span>
          </div>
        </div>

        <div className="mx-2.5 sm:mx-3 border-t border-slate-800 py-1 flex items-center justify-between gap-0.5 text-[10.5px] sm:text-[11px] font-semibold text-slate-400 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleLike(post._id);
            }}
            className={`py-2 px-1.5 sm:px-2 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-800/80 transition cursor-pointer min-w-0 ${isLiked ? 'text-rose-500 bg-rose-500/10' : ''
              }`}
          >
            {isLiked ? <HiHeart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> : <HiOutlineHeart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />}
            <span className="hidden xs:inline sm:inline truncate">{t('post.like')}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleDislike(post._id);
            }}
            className={`py-2 px-1.5 sm:px-2 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-800/80 transition cursor-pointer min-w-0 ${isDisliked ? 'text-amber-400 bg-amber-500/10' : ''
              }`}
          >
            {isDisliked ? (
              <HiHandThumbDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            ) : (
              <HiOutlineHandThumbDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            )}
            <span className="hidden xs:inline sm:inline truncate">{t('post.dislike')}</span>
          </button>

          <button
            type="button"
            onClick={() => togglePostComments(post._id)}
            className={`py-2 px-1.5 sm:px-2 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-800/80 transition cursor-pointer min-w-0 ${isCommentsOpen ? 'text-indigo-400 bg-slate-800/50' : ''
              }`}
          >
            <HiChatBubbleOvalLeftEllipsis className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden sm:inline truncate">{t('post.comment')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenRepostModal(sourcePost)}
            title={isAlreadyReposted ? 'Already reposted' : 'Repost to timeline'}
            className={`py-2 px-1.5 sm:px-2 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-800/80 transition cursor-pointer min-w-0 ${isAlreadyReposted ? 'text-emerald-400 bg-emerald-500/10' : ''
              }`}
          >
            <HiArrowPathRoundedSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden xs:inline sm:inline truncate">{t('post.repost')}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleShareClick(sourcePost);
            }}
            className="py-2 px-1.5 sm:px-2 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-800/80 transition cursor-pointer min-w-0"
          >
            <HiShare className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden xs:inline sm:inline truncate">{t('post.share')}</span>
          </button>
        </div>
      </article>
    );
  };

  const activeStory = activeStoryIndex !== null ? storiesList[activeStoryIndex] : null;
  const activeStoryMediaItems = getStoryMediaItems(activeStory);
  const currentSlideUrl = activeStoryMediaItems[activeSlideIndex] || '';

  const isSectorArchiveOpen = Boolean(activeSectorArchive);
  const shouldBlurMainFeed = isSectorArchiveOpen || Boolean(lightboxMedia) || Boolean(sharePostItem) || Boolean(selectedImageMenu) || Boolean(openCommentsPostId);

  const activeSharedPost = useMemo(() => {
    if (!activeSharedPostId) return null;
    const fromFeed = posts.find((p) => String(p._id) === String(activeSharedPostId));
    if (fromFeed) return fromFeed;
    return sharedPostFetchState.id === activeSharedPostId ? sharedPostFetchState.post : null;
  }, [activeSharedPostId, posts, sharedPostFetchState]);

  const isSharedPostLoading = Boolean(
    activeSharedPostId && !activeSharedPost && sharedPostFetchState.id !== activeSharedPostId
  );
  const isSharedPostError = Boolean(
    activeSharedPostId &&
    !activeSharedPost &&
    sharedPostFetchState.id === activeSharedPostId &&
    sharedPostFetchState.error
  );

  const lightboxCurrentUrl = lightboxMedia
    ? lightboxMedia.items[lightboxMedia.activeIndex] || ''
    : '';
  const lightboxIsVideo = isVideoUrl(lightboxCurrentUrl);

  return (
    <div className="w-full min-h-screen overflow-x-clip bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white pt-3 pb-24 font-sans relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          key={toastMessage}
          role="status"
          aria-live="polite"
          className={`fixed inset-x-3 top-[68px] mx-auto w-auto max-w-sm sm:inset-x-auto sm:right-4 sm:top-20 sm:mx-0 sm:w-80 z-50 overflow-hidden flex items-center gap-2 px-4 py-2.5 pb-3 rounded-2xl shadow-2xl text-xs font-semibold border backdrop-blur-md animate-telegram-in ${isDark
            ? 'bg-indigo-950/95 border-indigo-500/40 text-indigo-200'
            : 'bg-white/95 border-indigo-200 text-indigo-900'
            }`}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-indigo-500/15">
            <div className="h-full bg-gradient-to-r from-sky-500 via-indigo-500 to-cyan-400 animate-telegram-progress" style={{ animationDuration: '3.5s' }} />
          </div>
          <HiInformationCircle className={`w-4 h-4 shrink-0 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Main Feed / Dedicated Shared Post View */}
      <div
        className={`${activeSharedPostId ? 'max-w-2xl' : 'max-w-xl'} mx-auto px-3 sm:px-4 space-y-3.5 transition-opacity duration-150 ${shouldBlurMainFeed
          ? 'opacity-30 pointer-events-none select-none'
          : ''
          }`}
      >
        {activeSharedPostId ? (
          <div className="space-y-4">
            {/* Shared Bulletin Navigation Header */}
            <div className="bg-slate-900 border border-slate-800 px-3.5 py-2.5 rounded-2xl shadow-lg flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => navigate('/', { replace: true })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100 transition cursor-pointer shrink-0"
                >
                  <HiArrowLeft className="w-3.5 h-3.5" />
                  <span>All Bulletins</span>
                </button>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 truncate">
                  Shared Municipal Bulletin
                </span>
              </div>

              {activeSharedPost && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleShareClick(activeSharedPost);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/35 text-xs font-bold text-indigo-300 hover:text-white transition cursor-pointer shrink-0"
                >
                  <HiShare className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              )}
            </div>

            {isSharedPostLoading ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 flex flex-col items-center space-y-3 shadow-lg">
                <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-medium">Loading shared bulletin...</p>
              </div>
            ) : activeSharedPost ? (
              renderPostCard(activeSharedPost, {
                keyPrefix: 'shared-',
                domId: 'shared-post-spotlight',
                enableSectorClick: true,
                expandedByDefault: true,
              })
            ) : isSharedPostError || !loading ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3 shadow-lg">
                <p className="text-sm font-bold text-white">Shared Bulletin Unavailable</p>
                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  This official bulletin may have been archived or removed, or the link is invalid.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/', { replace: true })}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
                >
                  Browse All Municipal Bulletins
                </button>
              </div>
            ) : null}

            {/* Guest Authentication Callout for Reactions, Comments, Replies & Tickets */}
            {!currentUser && activeSharedPost && (
              <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/50 border border-indigo-500/35 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold text-white">
                    Want to react, comment, save, or contact this bureau?
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Anyone can read shared bulletins openly. Sign in or create an account to interact — you will return straight back to this post.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/Login?redirect=${encodeURIComponent(`/?post=${activeSharedPostId}`)}`)
                    }
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer shadow-md"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/Signup?redirect=${encodeURIComponent(`/?post=${activeSharedPostId}`)}`)
                    }
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold transition cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => navigate('/', { replace: true })}
                className="px-4 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer"
              >
                Explore All Bati City Bulletins &rarr;
              </button>
            </div>
          </div>
        ) : (
          <>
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
                      placeholder={t('home.searchPlaceholder')}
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

                  <button
                    type="button"
                    onClick={() => fetchHomeData({ isManualRefresh: true })}
                    disabled={refreshingFeed}
                    title="Refresh feed"
                    aria-label="Refresh feed"
                    className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-slate-200 transition cursor-pointer shrink-0 disabled:opacity-60 disabled:brightness-75"
                  >
                    <HiArrowPath className={`w-3.5 h-3.5 ${refreshingFeed ? 'animate-spin' : ''}`} />
                  </button>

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
                      {cat.id === 'all'
                        ? t('home.allUpdates')
                        : cat.id === 'announcement'
                          ? t('home.announcements')
                          : cat.id === 'press-release'
                            ? t('home.pressReleases')
                            : cat.label}
                    </button>
                  ))}
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-slate-300 text-[11px] rounded-lg px-2 py-0.5 focus:outline-none cursor-pointer flex-shrink-0"
                >
                  <option value="latest">{t('home.newest')}</option>
                  <option value="popular">{t('home.topPosts')}</option>
                </select>
              </div>
            </div>

            {/* 3. Circular Stories Tray */}
            {Boolean(currentUser && (isOfficerOrAdmin || storiesList.length > 0)) && (
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl shadow-lg">
                <div className="flex items-center justify-between mb-1 px-1">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <HiFire className="text-amber-400 w-4 h-4" /> {t('home.flashStories')}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">{t('home.updates24h')}</span>
                </div>

                <div className="flex flex-nowrap items-start gap-3.5 sm:gap-4 overflow-x-auto py-2 px-2 no-scrollbar">
                  {isOfficerOrAdmin && (
                    <div
                      onClick={() => setIsCreateStoryOpen(true)}
                      className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group"
                    >
                      <div className="w-[60px] h-[60px] sm:w-[54px] sm:h-[54px] aspect-square rounded-full p-[2px] border-2 border-dashed border-indigo-500 group-hover:border-indigo-400 group-hover:scale-105 transition duration-200 flex items-center justify-center bg-slate-100 dark:bg-slate-950 box-border">
                        <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition">
                          <HiPlus className="w-5 h-5" />
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-300 transition">
                        {t('home.addStory')}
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
                    const storyTheme = getStoryTheme(story);
                    const isRedAlertStory =
                      story?.themeColor === 'crimson' ||
                      /red|emerg|urgent/i.test(String(story?.badge || ''));

                    return (
                      <div
                        key={story._id || idx}
                        onClick={() => handleOpenStory(idx)}
                        className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group"
                      >
                        <div className="relative w-[60px] h-[60px] sm:w-[54px] sm:h-[54px] aspect-square shrink-0">
                          {isRedAlertStory && !isWatched && (
                            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 inline-flex items-center justify-center px-1.5 py-[1.5px] rounded-full bg-rose-600 text-white text-[7.5px] leading-none font-black uppercase tracking-wider shadow-md ring-2 ring-white dark:ring-slate-900 whitespace-nowrap pointer-events-none">
                              RED
                            </span>
                          )}
                          <div
                            style={{
                              borderRadius: '50%',
                              ...(isWatched
                                ? {
                                  background: 'conic-gradient(#475569, #334155, #64748b, #475569)'
                                }
                                : {
                                  background: storyTheme.ring
                                })
                            }}
                            className={`block w-full h-full aspect-square rounded-full p-[2px] transition duration-200 shadow-md overflow-hidden box-border ${isWatched ? 'opacity-75' : 'group-hover:scale-105'
                              }`}
                          >
                            <div
                              style={{ borderRadius: '50%' }}
                              className="w-full h-full aspect-square rounded-full p-[2px] bg-white dark:bg-slate-900 overflow-hidden box-border"
                            >
                              <div
                                style={{ borderRadius: '50%' }}
                                className="w-full h-full aspect-square rounded-full bg-slate-100 dark:bg-slate-950 flex items-center justify-center text-slate-900 dark:text-white overflow-hidden"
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
            )}

            {/* 5. Single-Column Post Feed */}
            {loading ? (
              <div className="text-center py-20 text-slate-400 flex flex-col items-center space-y-3">
                <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs">Loading feed...</p>
              </div>
            ) : errorMessage ? (
              <div className="bg-rose-950/40 border border-rose-800/60 p-4 rounded-2xl text-rose-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <HiExclamationTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => fetchHomeData({ isManualRefresh: true })}
                  disabled={refreshingFeed}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition cursor-pointer shrink-0 disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
                >
                  <HiArrowPath className={`w-3.5 h-3.5 ${refreshingFeed ? 'animate-spin' : ''}`} />
                  <span>{refreshingFeed ? 'Retrying...' : 'Retry'}</span>
                </button>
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
                {latestPerSectorPosts.slice(0, effectiveFeedLimit).map((post) =>
                  renderPostCard(post, {
                    domId: `post-${post._id}`,
                    enableSectorClick: true
                  })
                )}
                {latestPerSectorPosts.length > effectiveFeedLimit && (
                  <div className="pt-2 flex justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        setFeedPaging((prev) => ({
                          key: filterSignature,
                          limit: (prev.key === filterSignature ? prev.limit : 12) + 12,
                        }))
                      }
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition cursor-pointer shadow-md"
                    >
                      Load More Bulletins ({latestPerSectorPosts.length - effectiveFeedLimit} remaining)
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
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

      {/* Professional Full-Viewport Media Lightbox (Facebook & TikTok / YouTube Ratio Fit) */}
      {lightboxMedia && (() => {
        const lbPost = lightboxMedia.post;
        const lbSectorName = lbPost?.sector || lightboxMedia.sector || '';
        const lbDownloadAllowed = lbPost ? isPostDownloadAllowed(lbPost) : (lightboxMedia.downloadAllowed ?? true);
        const lbAuthorId = lbPost ? getPostAuthorId(lbPost) : '';
        const lbCanToggleDownload = Boolean(
          lbPost && (isSuperAdmin || (currentUserId && lbAuthorId && String(lbAuthorId) === String(currentUserId)))
        );

        const LIGHTBOX_RATIOS = [
          { id: 'auto', label: 'Fit', menuLabel: 'Fit (Original)' },
          { id: '1:1', label: '1:1', menuLabel: '1:1 Square' },
          { id: '4:3', label: '4:3', menuLabel: '4:3 Standard' },
          { id: '16:9', label: '16:9', menuLabel: '16:9 Widescreen' },
          { id: '9:16', label: '9:16', menuLabel: '9:16 Portrait' },
          { id: '21:9', label: '21:9', menuLabel: '21:9 Cinema' },
        ];
        const activeRatioOption =
          LIGHTBOX_RATIOS.find((opt) => opt.id === lightboxRatioMode) || LIGHTBOX_RATIOS[0];

        const mediaBoxClass =
          lightboxRatioMode === '16:9'
            ? `w-full max-w-6xl max-h-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border flex items-center justify-center ${isDark ? 'border-slate-800' : 'border-slate-300'
            }`
            : lightboxRatioMode === '21:9'
              ? `w-full max-w-6xl max-h-full aspect-[21/9] bg-black rounded-xl overflow-hidden shadow-2xl border flex items-center justify-center ${isDark ? 'border-slate-800' : 'border-slate-300'
              }`
              : lightboxRatioMode === '4:3'
                ? `w-full max-w-4xl max-h-full aspect-[4/3] bg-black rounded-xl overflow-hidden shadow-2xl border flex items-center justify-center ${isDark ? 'border-slate-800' : 'border-slate-300'
                }`
                : lightboxRatioMode === '1:1'
                  ? `h-full max-h-[82dvh] max-w-full aspect-square bg-black rounded-xl overflow-hidden shadow-2xl border flex items-center justify-center ${isDark ? 'border-slate-800' : 'border-slate-300'
                  }`
                  : lightboxRatioMode === '9:16'
                    ? `h-full max-h-full max-w-full aspect-[9/16] bg-black rounded-2xl overflow-hidden shadow-2xl border flex items-center justify-center ${isDark ? 'border-slate-800' : 'border-slate-300'
                    }`
                    : 'w-full h-full flex items-center justify-center';

        const mediaElementClass =
          lightboxRatioMode === 'auto'
            ? 'w-full h-full max-w-full max-h-full object-contain rounded-lg sm:rounded-xl transition-transform duration-200'
            : lightboxIsVideo
              ? 'w-full h-full object-contain bg-black transition-transform duration-200'
              : 'w-full h-full object-cover transition-transform duration-200';

        const activeMediaStyle = !lightboxIsVideo
          ? { transform: `scale(${lightboxZoom}) rotate(${lightboxRotation}deg)` }
          : undefined;

        const handleOpenArchiveFromLightbox = (e) => {
          e.stopPropagation();
          const sectorTarget = lbSectorName || lbPost?.sector || '';
          const postPayload = lbPost || (sectorTarget ? { sector: sectorTarget, title: lightboxMedia.title } : null);
          setLightboxMedia(null);
          if (postPayload) {
            handleOpenSectorArchive(e, postPayload);
          }
        };

        return (
          <div
            onClick={() => {
              setLightboxRatioMenuOpen(false);
              setLightboxActionMenuOpen(false);
              setLightboxMedia(null);
            }}
            className={`fixed inset-0 z-[70] backdrop-blur-md flex flex-col justify-between select-none transition-colors ${isDark ? 'bg-slate-950/95 text-white' : 'bg-white/95 text-slate-900'
              }`}
          >
            {/* Standardized Top Header Bar */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                setLightboxRatioMenuOpen(false);
                setLightboxActionMenuOpen(false);
              }}
              className={`relative z-40 w-full flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2 sm:py-2.5 border-b shrink-0 backdrop-blur-md ${isDark
                ? 'bg-slate-950/90 border-slate-800 text-white'
                : 'bg-white/95 border-slate-200 text-slate-900 shadow-xs'
                }`}
            >
              {/* Clickable Sector Profile Identity -> Navigates into Sector Archive (then click profile for details / picture) */}
              <button
                type="button"
                onClick={handleOpenArchiveFromLightbox}
                title={lbSectorName ? `Open ${lbSectorName} archive & profile` : 'Open sector archive'}
                className={`order-1 flex items-center gap-2 min-w-0 flex-1 text-left rounded-xl px-2 py-1 -mx-2 -my-1 transition cursor-pointer group ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'
                  }`}
              >
                <div
                  className={`w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 ring-1 group-hover:ring-2 group-hover:ring-indigo-400 flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow overflow-hidden transition ${isDark ? 'ring-white/25' : 'ring-slate-300'
                    }`}
                >
                  {getSectorBadgeContent(
                    lbPost || lbSectorName || 'Bati City',
                    lbPost
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs sm:text-sm font-bold truncate group-hover:text-indigo-400 transition ${isDark ? 'text-white' : 'text-slate-900'
                      }`}
                  >
                    {lightboxMedia.title || lbSectorName || 'Municipal Media'}
                  </p>
                  <div
                    className={`flex items-center gap-2 text-[11px] font-medium min-w-0 ${isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                  >
                    <span className="truncate group-hover:underline">
                      {lbSectorName || 'Official Gallery'}
                    </span>
                    {lightboxMedia.items.length > 1 && (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold tabular-nums shrink-0 ${isDark
                          ? 'bg-white/15 border-white/20 text-white'
                          : 'bg-slate-100 border-slate-300 text-slate-800'
                          }`}
                      >
                        {lightboxIsVideo ? 'Video' : 'Photo'} {lightboxMedia.activeIndex + 1} /{' '}
                        {lightboxMedia.items.length}
                      </span>
                    )}
                  </div>
                </div>
              </button>

              {/* Primary Top-Right Actions (Always pinned top-right on mobile & desktop) */}
              <div className="order-2 md:order-3 flex items-center gap-1.5 shrink-0">
                {lbDownloadAllowed || !lbPost ? (
                  <button
                    type="button"
                    onClick={(e) =>
                      handleDownloadMedia(
                        e,
                        lbPost || { title: lightboxMedia.title || lbSectorName || 'bati-media' },
                        lightboxMedia.items[lightboxMedia.activeIndex],
                        lightboxMedia.activeIndex
                      )
                    }
                    disabled={lbPost && downloadingPostId === lbPost._id}
                    className="h-8 px-2.5 sm:px-3 rounded-full bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition cursor-pointer disabled:opacity-60"
                    title="Download current media"
                    aria-label="Download media"
                  >
                    <HiArrowDownTray className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span>
                      {lbPost && downloadingPostId === lbPost._id ? 'Saving...' : 'Download'}
                    </span>
                  </button>
                ) : (
                  <span
                    title="Poster disabled downloads for this media"
                    className={`h-8 px-2.5 rounded-full border text-[11px] font-semibold flex items-center gap-1 ${isDark
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      : 'bg-amber-50 border-amber-300 text-amber-700'
                      }`}
                  >
                    <HiLockClosed className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">Locked</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxMedia(null)}
                  className={`h-8 px-2.5 sm:px-3 rounded-full border text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer ${isDark
                    ? 'bg-white/15 hover:bg-rose-600 border-white/20 text-white'
                    : 'bg-slate-100 hover:bg-rose-600 hover:text-white hover:border-rose-600 border-slate-300 text-slate-800'
                    }`}
                  title="Close viewer (Esc)"
                  aria-label="Close media preview"
                >
                  <HiXMark className="w-4 h-4 stroke-[2.2]" />
                  <span className="hidden sm:inline">Close</span>
                </button>
              </div>

              {/* Standardized Aligned Media Tools Strip */}
              <div
                className={`order-3 md:order-2 w-full md:w-auto flex flex-wrap items-center justify-between md:justify-end gap-1.5 pt-2 mt-0.5 border-t md:border-t-0 md:pt-0 md:mt-0 ${isDark ? 'border-slate-800/80' : 'border-slate-200'
                  }`}
              >
                {/* Single Frame Size Dropdown Button (Fit / 1:1 / 4:3 / 16:9 / 9:16 / 21:9) */}
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setLightboxRatioMenuOpen((prev) => !prev)}
                    aria-expanded={lightboxRatioMenuOpen}
                    aria-haspopup="menu"
                    title="Select frame size preset"
                    className={`h-8 px-2.5 sm:px-3 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${lightboxRatioMode !== 'auto'
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow'
                      : isDark
                        ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                      }`}
                  >
                    <HiArrowsPointingOut className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeRatioOption.label}</span>
                    <HiChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform ${lightboxRatioMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {lightboxRatioMenuOpen && (
                    <div
                      role="menu"
                      className={`absolute left-0 md:left-auto md:right-0 mt-1.5 w-44 max-w-[calc(100vw-1.5rem)] rounded-2xl border shadow-2xl py-1.5 z-50 ${isDark
                        ? 'bg-slate-900 border-slate-700 text-slate-100'
                        : 'bg-white border-slate-200 text-slate-900'
                        }`}
                    >
                      <div
                        className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider border-b mb-1 ${isDark
                          ? 'text-slate-400 border-slate-800'
                          : 'text-slate-500 border-slate-100'
                          }`}
                      >
                        Frame Size
                      </div>
                      {LIGHTBOX_RATIOS.map((opt) => {
                        const isSelectedRatio = lightboxRatioMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isSelectedRatio}
                            onClick={() => {
                              setLightboxRatioMode(opt.id);
                              setLightboxRatioMenuOpen(false);
                            }}
                            className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${isSelectedRatio
                              ? isDark
                                ? 'bg-indigo-600/20 text-indigo-300 font-bold'
                                : 'bg-indigo-50 text-indigo-700 font-bold'
                              : isDark
                                ? 'hover:bg-slate-800 text-slate-200'
                                : 'hover:bg-slate-100 text-slate-800'
                              }`}
                          >
                            <span>{opt.menuLabel}</span>
                            {isSelectedRatio && (
                              <HiCheck className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-indigo-300' : 'text-indigo-600'}`} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {/* Photo Zoom & Rotate Tools */}
                  {!lightboxIsVideo && (
                    <div
                      className={`h-8 inline-flex items-center rounded-full border px-0.5 ${isDark ? 'border-slate-700 bg-slate-900/90' : 'border-slate-300 bg-slate-100'
                        }`}
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                        title="Zoom Out"
                        className={`w-6 h-7 rounded-full text-xs font-bold flex items-center justify-center cursor-pointer ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-950'
                          }`}
                      >
                        &minus;
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxZoom(1);
                          setLightboxRotation(0);
                        }}
                        title="Reset Zoom & Rotation"
                        className={`px-1.5 h-7 rounded-full text-[10px] font-mono font-bold tabular-nums flex items-center justify-center cursor-pointer ${lightboxZoom !== 1 || lightboxRotation !== 0
                          ? isDark ? 'text-indigo-300' : 'text-indigo-700'
                          : isDark ? 'text-slate-300' : 'text-slate-700'
                          }`}
                      >
                        {Math.round(lightboxZoom * 100)}%
                      </button>
                      <button
                        type="button"
                        onClick={() => setLightboxZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                        title="Zoom In"
                        className={`w-6 h-7 rounded-full text-xs font-bold flex items-center justify-center cursor-pointer ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-950'
                          }`}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => setLightboxRotation((r) => (r + 90) % 360)}
                        title="Rotate 90°"
                        aria-label="Rotate image 90 degrees"
                        className={`w-6 h-7 rounded-full text-xs flex items-center justify-center cursor-pointer ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-950'
                          }`}
                      >
                        <HiArrowPath className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Toggle Metadata Info Drawer */}
                  <button
                    type="button"
                    onClick={() => setLightboxShowInfo((prev) => !prev)}
                    title="Media Details & Shortcut Guide"
                    aria-label="Media Info"
                    className={`h-8 px-2.5 rounded-full border text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${lightboxShowInfo
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : isDark
                        ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                      }`}
                  >
                    <HiInformationCircle className="w-4 h-4 shrink-0" />
                    <span className="hidden lg:inline">Info</span>
                  </button>

                  {lbCanToggleDownload && (
                    <button
                      type="button"
                      onClick={(e) => handleTogglePostDownloadPermission(e, lbPost)}
                      title={lbDownloadAllowed ? 'Disable media downloads' : 'Allow media downloads'}
                      className={`h-8 px-2.5 rounded-full border text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer ${lbDownloadAllowed
                        ? isDark
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                        : isDark
                          ? 'bg-amber-500/15 border-amber-500/35 text-amber-300 hover:bg-amber-500/25'
                          : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                        }`}
                    >
                      <HiLockClosed className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden md:inline">
                        {lbDownloadAllowed ? 'Download On' : 'Allow Download'}
                      </span>
                    </button>
                  )}

                  {lbPost && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => handleCopySpecificPostLink(e, lbPost)}
                        className={`h-8 px-2.5 rounded-full border text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${isDark
                          ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                          }`}
                        title="Copy direct bulletin link"
                        aria-label="Copy link"
                      >
                        <HiLink className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden lg:inline">Link</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const targetPost = lbPost;
                          setLightboxMedia(null);
                          handleShareClick(targetPost);
                        }}
                        className={`h-8 px-2.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${isDark
                          ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                          }`}
                        title="Share media"
                        aria-label="Share media"
                      >
                        <HiShare className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">Share</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Center Media Viewport Filling Full Available Free Space */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                setLightboxRatioMenuOpen(false);
                setLightboxActionMenuOpen(false);
              }}
              onTouchStart={(e) => {
                lightboxTouchStartXRef.current = e.touches?.[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (
                  lightboxTouchStartXRef.current === null ||
                  lightboxMedia.items.length <= 1
                ) {
                  return;
                }
                const endX = e.changedTouches?.[0]?.clientX ?? lightboxTouchStartXRef.current;
                const deltaX = endX - lightboxTouchStartXRef.current;
                lightboxTouchStartXRef.current = null;
                if (Math.abs(deltaX) < 42) return;
                setLightboxMedia((prev) =>
                  prev
                    ? {
                      ...prev,
                      activeIndex:
                        deltaX > 0
                          ? prev.activeIndex === 0
                            ? prev.items.length - 1
                            : prev.activeIndex - 1
                          : (prev.activeIndex + 1) % prev.items.length
                    }
                    : null
                );
              }}
              className={`relative flex-1 min-h-0 w-full flex items-center justify-center p-1 sm:p-3 overflow-hidden ${isDark ? 'bg-slate-950/60' : 'bg-slate-100/80'
                }`}
            >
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
                  className={`hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full backdrop-blur-md border items-center justify-center shadow-xl transition hover:scale-105 cursor-pointer ${isDark
                    ? 'bg-black/60 hover:bg-white/25 border-white/25 text-white'
                    : 'bg-white/90 hover:bg-white border-slate-300 text-slate-900'
                    }`}
                  title="Previous photo"
                  aria-label="Previous media"
                >
                  <HiChevronLeft className="w-6 h-6 stroke-[2]" />
                </button>
              )}

              <div className={mediaBoxClass}>
                {lightboxIsVideo ? (
                  <video
                    key={lightboxCurrentUrl}
                    src={lightboxCurrentUrl}
                    controls
                    autoPlay
                    playsInline
                    onPlay={() => {
                      document.querySelectorAll('video[data-feed-video="true"]').forEach((vid) => {
                        if (!vid.paused) vid.pause();
                      });
                    }}
                    controlsList={!lbDownloadAllowed ? 'nodownload' : undefined}
                    onContextMenu={!lbDownloadAllowed ? (e) => e.preventDefault() : undefined}
                    className={`${mediaElementClass} bg-black`}
                  />
                ) : lightboxImageError ? (
                  <div className="flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-dashed border-slate-400/50 bg-slate-200/70 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 gap-2">
                    <HiExclamationTriangle className="w-8 h-8 text-amber-500" />
                    <p className="text-xs font-semibold">Image preview unavailable</p>
                  </div>
                ) : (
                  <img
                    src={lightboxCurrentUrl}
                    alt={lightboxMedia.title || 'Post media'}
                    style={activeMediaStyle}
                    onLoad={() => setLightboxImageError(false)}
                    onError={() => setLightboxImageError(true)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxActionMenuOpen((prev) => !prev);
                    }}
                    onDoubleClick={() => setLightboxZoom((z) => (z === 1 ? 1.75 : 1))}
                    draggable={lbDownloadAllowed}
                    onContextMenu={!lbDownloadAllowed ? (e) => e.preventDefault() : undefined}
                    className={`${mediaElementClass} cursor-pointer`}
                  />
                )}
              </div>

              {lightboxMedia.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoom(1);
                    setLightboxRotation(0);
                    setLightboxMedia((prev) => ({
                      ...prev,
                      activeIndex: (prev.activeIndex + 1) % prev.items.length
                    }));
                  }}
                  className={`hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full backdrop-blur-md border items-center justify-center shadow-xl transition hover:scale-105 cursor-pointer ${isDark
                    ? 'bg-black/60 hover:bg-white/25 border-white/25 text-white'
                    : 'bg-white/90 hover:bg-white border-slate-300 text-slate-900'
                    }`}
                  title="Next photo"
                  aria-label="Next media"
                >
                  <HiChevronRight className="w-6 h-6 stroke-[2]" />
                </button>
              )}

              {/* WhatsApp/Telegram-Style Floating Action Menu on Image Click */}
              {lightboxActionMenuOpen && !lightboxIsVideo && (() => {
                const isLbFavorited = lbPost ? savedPostIds.includes(String(lbPost._id)) : false;
                const canDeleteLbPost = Boolean(
                  lbPost &&
                  (isSuperAdmin ||
                    (currentUserId && String(lbPost.userId) === String(currentUserId)) ||
                    (isSectorAdmin && lbPost.sector === userSector))
                );
                return (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxActionMenuOpen(false);
                    }}
                    className="absolute inset-0 z-30 bg-slate-900/20 dark:bg-slate-950/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
                  >
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className={`w-60 rounded-2xl border shadow-2xl py-1.5 overflow-hidden animate-fadeIn ${isDark
                        ? 'bg-slate-900/95 border-slate-800 text-slate-100'
                        : 'bg-white/95 border-slate-200 text-slate-800'
                        }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxActionMenuOpen(false);
                          if (lbPost) {
                            setLightboxMedia(null);
                            handleShareClick(lbPost);
                          } else {
                            copyPostUrlToClipboard?.(lightboxCurrentUrl);
                          }
                        }}
                        className={`w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                          }`}
                      >
                        <HiShare className="w-4 h-4 text-sky-500 shrink-0" />
                        <span>Share</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          setLightboxActionMenuOpen(false);
                          if (!lbDownloadAllowed && lbPost) {
                            showToast('Downloads are disabled by the publisher for this media.');
                            return;
                          }
                          handleDownloadMedia(
                            e,
                            lbPost || { title: lightboxMedia.title || lbSectorName || 'bati-media' },
                            lightboxMedia.items[lightboxMedia.activeIndex],
                            lightboxMedia.activeIndex
                          );
                        }}
                        className={`w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                          }`}
                      >
                        <HiArrowDownTray className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Save to Gallery</span>
                      </button>

                      {lbPost && (
                        <button
                          type="button"
                          onClick={(e) => {
                            setLightboxActionMenuOpen(false);
                            toggleSavePost(e, lbPost._id);
                          }}
                          className={`w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                            }`}
                        >
                          <HiBookmark className={`w-4 h-4 shrink-0 ${isLbFavorited ? 'text-amber-400' : 'text-amber-500'}`} />
                          <span>{isLbFavorited ? 'Remove Favorite' : 'Favorite'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setLightboxActionMenuOpen(false);
                          setLightboxShowInfo(true);
                        }}
                        className={`w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                          }`}
                      >
                        <HiInformationCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span>Info</span>
                      </button>

                      {canDeleteLbPost && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = lbPost;
                            setLightboxActionMenuOpen(false);
                            setLightboxMedia(null);
                            handleArchivePost(target);
                          }}
                          className={`w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 text-rose-500 transition cursor-pointer border-t mt-1 pt-2.5 ${isDark ? 'border-slate-800 hover:bg-rose-500/10' : 'border-slate-100 hover:bg-rose-50'
                            }`}
                        >
                          <HiTrash className="w-4 h-4 shrink-0" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            {lightboxShowInfo && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`w-full border-t px-4 sm:px-6 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0 ${isDark
                  ? 'bg-slate-950/95 border-slate-800 text-slate-300'
                  : 'bg-white/95 border-slate-200 text-slate-700'
                  }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <p className={`font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {lightboxMedia.title || lbSectorName || 'Municipal Media'}
                  </p>
                  <p className="text-[11px] opacity-80">
                    {lbSectorName ? `${lbSectorName} • ` : ''}
                    {lbPost?.createdAt ? `${formatTimeAgo(lbPost.createdAt)} • ` : ''}
                    Frame: {lightboxRatioMode.toUpperCase()}
                    {!lightboxIsVideo ? ` • Zoom ${Math.round(lightboxZoom * 100)}% • Rotation ${lightboxRotation}°` : ''}
                  </p>
                </div>
                <span className="text-[10px] font-mono opacity-75">
                  Esc to close • Double-click image to zoom
                </span>
              </div>
            )}

            {/* Multi-Item Thumbnail Rail (Hidden for single media so viewer maximizes free space) */}
            {lightboxMedia.items.length > 1 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`w-full border-t px-3 sm:px-6 py-2 flex flex-col items-center gap-1.5 shrink-0 backdrop-blur-md ${isDark
                  ? 'bg-slate-950/95 border-slate-800'
                  : 'bg-white/95 border-slate-200'
                  }`}
              >
                <div className="flex items-center justify-center gap-2 overflow-x-auto max-w-full py-0.5 px-1">
                  {lightboxMedia.items.map((itemUrl, idx) => {
                    const isSelected = idx === lightboxMedia.activeIndex;
                    return (
                      <button
                        key={`lb-thumb-${idx}`}
                        type="button"
                        onClick={() =>
                          setLightboxMedia((prev) => ({ ...prev, activeIndex: idx }))
                        }
                        className={`relative w-11 h-11 sm:w-13 sm:h-13 rounded-lg overflow-hidden border-2 flex-shrink-0 transition cursor-pointer ${isSelected
                          ? isDark
                            ? 'border-white ring-2 ring-indigo-400/70 scale-105 opacity-100'
                            : 'border-indigo-600 ring-2 ring-indigo-500/40 scale-105 opacity-100'
                          : isDark
                            ? 'border-white/15 opacity-50 hover:opacity-90 hover:border-white/40'
                            : 'border-slate-300 opacity-60 hover:opacity-100 hover:border-indigo-400'
                          }`}
                      >
                        {isVideoUrl(itemUrl) ? (
                          <video src={itemUrl} muted playsInline className="w-full h-full object-cover" />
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
                <div className="flex items-center gap-1.5">
                  {lightboxMedia.items.map((_, dotIdx) => (
                    <button
                      key={`lb-dot-${dotIdx}`}
                      type="button"
                      onClick={() =>
                        setLightboxMedia((prev) => ({ ...prev, activeIndex: dotIdx }))
                      }
                      aria-label={`Jump to media ${dotIdx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${dotIdx === lightboxMedia.activeIndex
                        ? isDark
                          ? 'w-5 bg-white'
                          : 'w-5 bg-indigo-600'
                        : isDark
                          ? 'w-1.5 bg-white/35 hover:bg-white/60'
                          : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                        }`}
                    />
                  ))}
                  <span
                    className={`ml-2 text-[11px] font-bold tabular-nums ${isDark ? 'text-slate-300' : 'text-slate-700'
                      }`}
                  >
                    {lightboxMedia.activeIndex + 1} / {lightboxMedia.items.length}
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Editorial Full Bulletin Reader Modal (Clean Article Reading Experience for Long News) */}
      {articleModalPost && (() => {
        const readerMedia = getPostMediaItems(articleModalPost);
        const wordCount = (articleModalPost.content || '').trim().split(/\s+/).filter(Boolean).length;
        const readMins = Math.max(1, Math.ceil(wordCount / 180));

        return (
          <div
            onClick={() => setArticleModalPost(null)}
            className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`rounded-2xl sm:rounded-3xl max-w-2xl w-full shadow-2xl max-h-[92dvh] overflow-y-auto overscroll-contain border ${isDark
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
                }`}
            >
              <div
                className={`sticky top-0 z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b backdrop-blur-md ${isDark
                  ? 'bg-slate-900/95 border-slate-800'
                  : 'bg-white/95 border-slate-200'
                  }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-[54px] h-[54px] sm:w-[50px] sm:h-[50px] rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 flex items-center justify-center text-xs font-black text-white shrink-0 overflow-hidden shadow-md">
                    {getSectorBadgeContent(articleModalPost)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold truncate">
                      {articleModalPost.sector || 'Bati City Administration'}
                      <HiCheckBadge className="inline-block w-4 h-4 text-sky-400 ml-1 align-text-bottom" />
                    </h3>
                    <p className={`text-[11px] sm:text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {formatTimeAgo(articleModalPost.createdAt)} • {readMins} min read ({wordCount} words)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div
                    className={`inline-flex items-center rounded-xl border p-0.5 ${isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-100'
                      }`}
                    title="Reading text size"
                  >
                    {[
                      { id: 'sm', label: 'A-' },
                      { id: 'base', label: 'A' },
                      { id: 'lg', label: 'A+' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={readerFontSize === opt.id}
                        onClick={() => setReaderFontSize(opt.id)}
                        className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer ${readerFontSize === opt.id
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : isDark
                            ? 'text-slate-400 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-label="Close full reader"
                    onClick={() => setArticleModalPost(null)}
                    className={`p-2 rounded-full cursor-pointer transition ${isDark
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                  >
                    <HiXMark className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
                <div
                  className={`border-l-[4px] pl-3.5 sm:pl-4 pb-3 border-b ${articleModalPost.priority === 'urgent'
                    ? 'border-l-rose-500'
                    : articleModalPost.isPinned
                      ? 'border-l-amber-400'
                      : 'border-l-indigo-500'
                    } ${isDark ? 'border-b-slate-800' : 'border-b-slate-200'}`}
                >
                  <h2
                    className={`font-black leading-snug tracking-tight transition-all duration-150 ${readerFontSize === 'sm'
                      ? 'text-lg sm:text-xl'
                      : readerFontSize === 'lg'
                        ? 'text-2xl sm:text-[28px]'
                        : 'text-xl sm:text-2xl'
                      }`}
                  >
                    {articleModalPost.title}
                  </h2>
                </div>

                {readerMedia.length > 0 && (
                  <div className="rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black">
                    {isVideoUrl(readerMedia[0]) ? (
                      <video
                        src={resolveMediaUrl(readerMedia[0])}
                        controls
                        playsInline
                        className="w-full max-h-[300px] object-contain"
                      />
                    ) : (
                      <img
                        src={resolveMediaUrl(readerMedia[0])}
                        alt={articleModalPost.title}
                        onClick={() => {
                          const target = articleModalPost;
                          setArticleModalPost(null);
                          openPostLightbox(target, 0);
                        }}
                        className="w-full max-h-[300px] object-cover cursor-zoom-in"
                      />
                    )}
                  </div>
                )}

                <FormattedBulletinText
                  content={articleModalPost.content}
                  formatting={articleModalPost.textFormatting}
                  overrideSizeClass={
                    readerFontSize === 'sm'
                      ? 'text-[13px] sm:text-[13.5px] leading-6'
                      : readerFontSize === 'lg'
                        ? 'text-[18px] sm:text-[20px] leading-8 sm:leading-9'
                        : 'text-[15px] sm:text-[16px] leading-7'
                  }
                  className={isDark ? 'text-slate-200' : 'text-slate-800'}
                />

                <div
                  className={`flex flex-wrap items-center justify-between gap-2 pt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'
                    }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = articleModalPost;
                        setArticleModalPost(null);
                        handleShareClick(target);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <HiShare className="w-4 h-4" />
                      <span>Share Bulletin</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyPostText(articleModalPost)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${isDark
                        ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                        : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
                        }`}
                    >
                      <HiDocumentDuplicate className="w-4 h-4" />
                      <span>Copy Text</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${isDark
                        ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                        : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
                        }`}
                    >
                      <HiPrinter className="w-4 h-4" />
                      <span>Print</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setArticleModalPost(null)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${isDark
                      ? 'bg-slate-800 text-slate-300 hover:text-white'
                      : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                      }`}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Create Post Modal */}
      {isCreatePostOpen && (
        <div
          onClick={() => setIsCreatePostOpen(false)}
          className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overscroll-contain"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreatePostSubmit}
            className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 space-y-4 shadow-2xl overflow-y-auto overscroll-contain max-h-[92dvh]"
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
              data-saving={isSubmittingPost ? 'true' : undefined}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed"
            >
              {isSubmittingPost ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Saving...</span>
                </>
              ) : (
                'Publish Post'
              )}
            </button>
          </form>
        </div>
      )}

      {/* Sector Profile + Archive Overlay */}
      {isSectorArchiveOpen && (
        <div
          onClick={handleExitSectorArchive}
          className="fixed inset-0 z-[60] bg-white/80 dark:bg-slate-950/80 backdrop-blur-md overflow-y-auto overflow-x-hidden overscroll-contain pt-3 sm:pt-5 pb-24 px-1.5 sm:px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl mx-auto space-y-3 sm:space-y-4 overflow-x-hidden"
          >
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border border-indigo-500/40 rounded-2xl p-3 sm:p-4 shadow-2xl">
              <div className="flex items-center justify-between gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsSectorProfileModalOpen(true)}
                  title={`Open full profile for ${activeSectorArchive.sectorName}`}
                  className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1 text-left cursor-pointer group rounded-xl p-1 sm:p-1.5 -m-1 sm:-m-1.5 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition"
                >
                  <div className="w-[54px] h-[54px] sm:w-[50px] sm:h-[50px] rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 ring-2 ring-indigo-400/50 group-hover:ring-indigo-300 flex items-center justify-center text-sm font-black text-white flex-shrink-0 shadow-lg overflow-hidden transition">
                    {getSectorBadgeContent(
                      activeSectorArchive.sectorName,
                      activeSectorArchive.samplePost
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold">
                        Sector Profile
                      </span>
                      <HiCheckBadge className="w-4 h-4 text-sky-500 dark:text-sky-400 flex-shrink-0" />
                      <span className="text-[10px] text-indigo-600 dark:text-indigo-300 opacity-85 group-hover:opacity-100 underline">
                        View Details &rarr;
                      </span>
                    </div>
                    <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition truncate">
                      {activeSectorArchive.sectorName}
                    </h2>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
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
                  className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-600/20 text-slate-800 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-300 border border-slate-300 dark:border-slate-700 hover:border-rose-400 dark:hover:border-rose-500/40 text-xs font-bold transition cursor-pointer flex-shrink-0"
                >
                  <HiArrowLeft className="w-4 h-4" />
                  <span>Exit</span>
                </button>
              </div>
            </div>

            <div className="bg-transparent sm:bg-white dark:sm:bg-slate-900/90 border-0 sm:border sm:border-slate-200 dark:sm:border-slate-800 rounded-none sm:rounded-2xl p-0 sm:p-4 space-y-3 sm:space-y-4 shadow-none sm:shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3 bg-white dark:bg-slate-900/95 sm:bg-transparent dark:sm:bg-transparent border border-slate-200 dark:border-slate-800 sm:border-0 sm:border-b sm:border-slate-200 dark:sm:border-slate-800 rounded-2xl sm:rounded-none px-3.5 py-2.5 sm:px-0 sm:pt-0 sm:pb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <HiArchiveBox className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-slate-200 truncate">
                    {activeSectorArchive.sectorName} Archive ({sectorArchivePosts.length})
                  </h3>
                </div>
                <span className="text-[11px] text-slate-600 dark:text-slate-400 shrink-0">
                  Showing all posts from this sector
                </span>
              </div>

              {sectorArchivePosts.length === 0 ? (
                <div className="py-10 px-4 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900/90 sm:bg-transparent dark:sm:bg-transparent border border-slate-200 dark:border-slate-800 sm:border-0 rounded-2xl">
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
                <div className="bg-white dark:bg-slate-900/90 sm:bg-transparent dark:sm:bg-transparent border border-slate-200 dark:border-slate-800 sm:border-0 sm:border-t sm:border-slate-200 dark:sm:border-slate-800 rounded-2xl sm:rounded-none p-3.5 sm:p-0 sm:pt-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-300">
                    <HiFire className="w-4 h-4 text-amber-500 dark:text-amber-400" />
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
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/90 border border-slate-200 dark:border-slate-800 cursor-pointer transition"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{st.title}</p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-1">{st.content}</p>
                        </div>
                        <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 flex-shrink-0">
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
        const hasMatchingSectorId =
          Boolean(currentUser?.sectorId && matchedSectorMeta?._id) &&
          String(currentUser.sectorId) === String(matchedSectorMeta._id);
        const hasMatchingSectorUuid =
          Boolean(currentUser?.sectorID && matchedSectorMeta?.sectorID) &&
          String(currentUser.sectorID) === String(matchedSectorMeta.sectorID);
        const hasMatchingSectorName =
          Boolean(currentUser?.sector && activeSectorArchive.sectorName) &&
          String(currentUser.sector).trim().toLowerCase() ===
          String(activeSectorArchive.sectorName).trim().toLowerCase();
        const canEditThisSectorProfile = Boolean(
          matchedSectorMeta?._id &&
          (isSuperAdmin ||
            (isSectorAdmin && (hasMatchingSectorId || hasMatchingSectorUuid || hasMatchingSectorName)))
        );
        const rawSectorAvatar =
          matchedSectorMeta?.profileImage ||
          matchedSectorMeta?.profilePic ||
          activeSectorArchive.samplePost?.sectorAvatar ||
          matchedSectorMeta?.avatar ||
          matchedSectorMeta?.logo ||
          '';
        const resolvedSectorAvatarUrl = rawSectorAvatar ? resolveMediaUrl(rawSectorAvatar) : '';
        const avatarPreviewUrl = sectorEditPreview || resolvedSectorAvatarUrl;

        const handleOpenSectorAvatarLightbox = () => {
          const targetImageUrl = avatarPreviewUrl || resolvedSectorAvatarUrl;
          if (!targetImageUrl) return;
          setIsSectorProfileModalOpen(false);
          setIsEditingSectorProfile(false);
          setLightboxMedia({
            items: [targetImageUrl],
            activeIndex: 0,
            title: activeSectorArchive.sectorName,
            sector: activeSectorArchive.sectorName,
            downloadAllowed: true,
          });
        };

        return (
          <div
            onClick={() => {
              setIsSectorProfileModalOpen(false);
              setIsEditingSectorProfile(false);
            }}
            className="fixed inset-0 z-[60] bg-white/80 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-slate-900 border border-indigo-500/40 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 space-y-5 shadow-2xl max-h-[92dvh] overflow-y-auto overscroll-contain"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {canEditThisSectorProfile && isEditingSectorProfile ? (
                    <label
                      htmlFor="sector-profile-avatar-upload"
                      title="Click to change sector profile picture"
                      className="relative group w-16 h-16 sm:w-15 sm:h-15 rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 ring-2 ring-indigo-400/60 hover:ring-indigo-300 flex items-center justify-center text-lg font-black text-white flex-shrink-0 shadow-lg cursor-pointer transition"
                    >
                      <span className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                        {avatarPreviewUrl ? (
                          <img
                            src={avatarPreviewUrl}
                            alt={activeSectorArchive.sectorName}
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          getSectorBadgeContent(
                            activeSectorArchive.sectorName,
                            activeSectorArchive.samplePost
                          )
                        )}
                      </span>
                      {uploadingSectorAvatar ? (
                        <span className="absolute inset-0 rounded-full bg-slate-950/75 flex items-center justify-center">
                          <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        </span>
                      ) : (
                        <>
                          <span className="absolute inset-0 rounded-full bg-slate-950/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                            <HiCamera className="w-5 h-5 text-white" />
                          </span>
                          <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-indigo-600 border-2 border-slate-900 flex items-center justify-center shadow">
                            <HiCamera className="w-3.5 h-3.5 text-white" />
                          </span>
                        </>
                      )}
                    </label>
                  ) : (
                    <div className="relative flex-shrink-0">
                      <button
                        type="button"
                        onClick={handleOpenSectorAvatarLightbox}
                        title={
                          avatarPreviewUrl
                            ? `View ${activeSectorArchive.sectorName} profile image`
                            : activeSectorArchive.sectorName
                        }
                        className={`relative w-16 h-16 sm:w-15 sm:h-15 rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 ring-2 ring-indigo-400/50 flex items-center justify-center text-lg font-black text-white shadow-lg overflow-hidden transition ${avatarPreviewUrl
                          ? 'cursor-pointer hover:ring-indigo-300 hover:scale-[1.03]'
                          : 'cursor-default'
                          }`}
                      >
                        {avatarPreviewUrl ? (
                          <img
                            src={avatarPreviewUrl}
                            alt={activeSectorArchive.sectorName}
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          getSectorBadgeContent(
                            activeSectorArchive.sectorName,
                            activeSectorArchive.samplePost
                          )
                        )}
                        {uploadingSectorAvatar && (
                          <span className="absolute inset-0 rounded-full bg-slate-950/75 flex items-center justify-center">
                            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          </span>
                        )}
                      </button>

                      {canEditThisSectorProfile && (
                        <label
                          htmlFor="sector-profile-avatar-upload"
                          onClick={(e) => e.stopPropagation()}
                          title="Change sector profile picture"
                          className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-indigo-600 hover:bg-indigo-500 border-2 border-slate-900 flex items-center justify-center shadow cursor-pointer transition"
                        >
                          <HiCamera className="w-3.5 h-3.5 text-white" />
                        </label>
                      )}
                    </div>
                  )}
                  <input
                    id="sector-profile-avatar-upload"
                    type="file"
                    accept="image/*"
                    disabled={uploadingSectorAvatar}
                    onChange={handleSectorAvatarFileChange}
                    className="hidden"
                  />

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
                    <h3 className="text-base sm:text-lg font-black text-white leading-snug mt-1 break-words">
                      {activeSectorArchive.sectorName}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border mt-1 ${opStatus.isOpen
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                    >
                      <HiClock className="w-3 h-3" />
                      <span>{opStatus.badgeText}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {canEditThisSectorProfile && !isEditingSectorProfile && (
                    <button
                      type="button"
                      onClick={() =>
                        openSectorProfileEdit(matchedSectorMeta, activeSectorArchive.sectorName)
                      }
                      title="Edit Sector Profile & Image"
                      className="px-2.5 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
                    >
                      <HiPencilSquare className="w-3.5 h-3.5" />
                      <span className="hidden xs:inline">Edit</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSectorProfileModalOpen(false);
                      setIsEditingSectorProfile(false);
                    }}
                    aria-label="Close sector profile"
                    className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                  >
                    <HiXMark className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {isEditingSectorProfile ? (
                <form onSubmit={handleSaveSectorProfile} className="space-y-3.5 text-xs">
                  <div className="flex items-center justify-between bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                    <span className="text-[11px] text-slate-300">
                      Click the sector image above or choose a new emblem photo:
                    </span>
                    <button
                      type="button"
                      onClick={() => document.getElementById('sector-profile-avatar-upload')?.click()}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 font-semibold cursor-pointer"
                    >
                      Change Photo
                    </button>
                  </div>

                  {isSuperAdmin && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                          Sector Name
                        </label>
                        <input
                          type="text"
                          required
                          value={sectorEditForm.name}
                          onChange={(e) =>
                            setSectorEditForm({ ...sectorEditForm, name: e.target.value })
                          }
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                          Department Code
                        </label>
                        <input
                          type="text"
                          required
                          value={sectorEditForm.code}
                          onChange={(e) =>
                            setSectorEditForm({ ...sectorEditForm, code: e.target.value })
                          }
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white uppercase font-mono"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Sector Head
                      </label>
                      <input
                        type="text"
                        value={sectorEditForm.headName}
                        onChange={(e) =>
                          setSectorEditForm({ ...sectorEditForm, headName: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Office Location
                      </label>
                      <input
                        type="text"
                        value={sectorEditForm.location}
                        onChange={(e) =>
                          setSectorEditForm({ ...sectorEditForm, location: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Official Phone
                      </label>
                      <input
                        type="text"
                        value={sectorEditForm.phone}
                        onChange={(e) =>
                          setSectorEditForm({ ...sectorEditForm, phone: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Official Email
                      </label>
                      <input
                        type="email"
                        value={sectorEditForm.email}
                        onChange={(e) =>
                          setSectorEditForm({ ...sectorEditForm, email: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      About & Public Mandate
                    </label>
                    <textarea
                      rows="3"
                      value={sectorEditForm.description}
                      onChange={(e) =>
                        setSectorEditForm({ ...sectorEditForm, description: e.target.value })
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Opens
                      </label>
                      <input
                        type="time"
                        value={sectorEditForm.operatingStart}
                        onChange={(e) =>
                          setSectorEditForm({ ...sectorEditForm, operatingStart: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Closes
                      </label>
                      <input
                        type="time"
                        value={sectorEditForm.operatingEnd}
                        onChange={(e) =>
                          setSectorEditForm({ ...sectorEditForm, operatingEnd: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Working Days
                      </label>
                      <input
                        type="text"
                        value={sectorEditForm.operatingDays}
                        onChange={(e) =>
                          setSectorEditForm({ ...sectorEditForm, operatingDays: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setIsEditingSectorProfile(false)}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingSectorProfile}
                      data-saving={savingSectorProfile ? 'true' : undefined}
                      className="w-full sm:w-auto px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed transition"
                    >
                      {savingSectorProfile ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        'Save Sector Profile'
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <>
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

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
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
                        <span>{t('post.civicTicket')}</span>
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
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* TikTok-Style Long-Press Column Action Sheet for Comments & Replies */}
      {commentSheetTarget && createPortal(
        <div
          onClick={() => setCommentSheetTarget(null)}
          className="fixed inset-0 z-[95] bg-white/80 dark:bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl border shadow-2xl overflow-hidden ${isDark
              ? 'bg-slate-900 border-slate-800 text-white'
              : 'bg-white border-slate-200 text-slate-900'
              }`}
          >
            <div className="pt-2.5 pb-1 sm:hidden flex justify-center">
              <span
                className={`w-10 h-1 rounded-full ${isDark ? 'bg-slate-700' : 'bg-slate-300'
                  }`}
              />
            </div>

            <div
              className={`px-4 py-3 border-b flex items-start gap-2.5 ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'
                }`}
            >
              <CircularUserAvatar
                src={commentSheetTarget.authorAvatar}
                name={commentSheetTarget.authorName}
                sizeClass="w-9 h-9 sm:w-8 sm:h-8 mt-0.5"
                textClass="text-xs"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold truncate">
                    {commentSheetTarget.authorName}
                  </span>
                  <span
                    className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}
                  >
                    • {formatTimeAgo(commentSheetTarget.createdAt)}
                  </span>
                </div>
                <p
                  className={`text-xs mt-0.5 line-clamp-2 break-words ${isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                >
                  {commentSheetTarget.text}
                </p>
              </div>
            </div>

            <div
              className={`flex flex-col divide-y ${isDark ? 'divide-slate-800/80' : 'divide-slate-200'
                }`}
            >
              {commentSheetTarget.canReply && (
                <button
                  type="button"
                  onClick={() => {
                    const target = commentSheetTarget;
                    setCommentSheetTarget(null);
                    setReplyingToComment({
                      postId: target.post._id,
                      commentId: target.comment._id,
                      userName: target.authorName || 'Citizen',
                    });
                    setReplyInput(
                      target.type === 'reply' ? `@${target.authorName || 'User'} ` : ''
                    );
                  }}
                  className={`w-full px-5 py-3.5 text-left text-sm font-semibold flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800/70' : 'hover:bg-slate-100'
                    }`}
                >
                  <HiArrowUturnLeft className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Reply</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const target = commentSheetTarget;
                  setCommentSheetTarget(null);
                  const quote = `💬 "${String(target.text || '').trim().slice(0, 220)}" — ${target.authorName}`;
                  handleOpenRepostModal(target.sourcePost, quote);
                }}
                className={`w-full px-5 py-3.5 text-left text-sm font-semibold flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800/70' : 'hover:bg-slate-100'
                  }`}
              >
                <HiArrowPathRoundedSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  {commentSheetTarget.type === 'reply' ? 'Repost Reply' : 'Repost Comment'}
                </span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  const textToCopy = commentSheetTarget.text;
                  const targetType = commentSheetTarget.type;
                  setCommentSheetTarget(null);
                  const copied = await copyTextToClipboard(textToCopy);
                  showToast(
                    copied
                      ? `${targetType === 'reply' ? 'Reply' : 'Comment'} copied!`
                      : 'Could not copy text.'
                  );
                }}
                className={`w-full px-5 py-3.5 text-left text-sm font-semibold flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800/70' : 'hover:bg-slate-100'
                  }`}
              >
                <HiDocumentDuplicate className="w-4 h-4 text-sky-400 shrink-0" />
                <span>
                  {commentSheetTarget.type === 'reply' ? 'Copy Reply' : 'Copy Comment'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = commentSheetTarget;
                  setCommentSheetTarget(null);
                  if (target.type === 'reply' && target.reply?._id) {
                    handleReactReply(target.post._id, target.comment._id, target.reply._id, 'like');
                  } else {
                    handleLikeComment(target.post._id, target.comment._id);
                  }
                }}
                className={`w-full px-5 py-3.5 text-left text-sm font-semibold flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800/70' : 'hover:bg-slate-100'
                  }`}
              >
                {commentSheetTarget.isLiked ? (
                  <HiHeart className="w-4 h-4 text-rose-500 shrink-0" />
                ) : (
                  <HiOutlineHeart className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>{commentSheetTarget.isLiked ? 'Remove Like' : 'Like'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = commentSheetTarget;
                  setCommentSheetTarget(null);
                  if (target.type === 'reply' && target.reply?._id) {
                    handleReactReply(target.post._id, target.comment._id, target.reply._id, 'dislike');
                  } else {
                    handleDislikeComment(target.post._id, target.comment._id);
                  }
                }}
                className={`w-full px-5 py-3.5 text-left text-sm font-semibold flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800/70' : 'hover:bg-slate-100'
                  }`}
              >
                {commentSheetTarget.isDisliked ? (
                  <HiHandThumbDown className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <HiOutlineHandThumbDown className="w-4 h-4 text-amber-400 shrink-0" />
                )}
                <span>{commentSheetTarget.isDisliked ? 'Remove Dislike' : 'Dislike'}</span>
              </button>

              {commentSheetTarget.canMessage && (
                <button
                  type="button"
                  onClick={() => {
                    const target = commentSheetTarget;
                    setCommentSheetTarget(null);
                    handleOpenMessage(null, target.post, {
                      _id: target.authorId,
                      name: target.authorName,
                      role: target.authorRole,
                    });
                  }}
                  className={`w-full px-5 py-3.5 text-left text-sm font-semibold flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-slate-800/70' : 'hover:bg-slate-100'
                    }`}
                >
                  <HiChatBubbleLeftRight className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Send Message</span>
                </button>
              )}

              {commentSheetTarget.canDelete && (
                <button
                  type="button"
                  onClick={() => {
                    const target = commentSheetTarget;
                    setCommentSheetTarget(null);
                    if (target.type === 'reply' && target.reply?._id) {
                      handleDeleteReply(target.post._id, target.comment._id, target.reply._id);
                    } else {
                      handleDeleteComment(target.post._id, target.comment._id);
                    }
                  }}
                  className={`w-full px-5 py-3.5 text-left text-sm font-bold text-rose-500 flex items-center gap-3 transition cursor-pointer ${isDark ? 'hover:bg-rose-500/15' : 'hover:bg-rose-50'
                    }`}
                >
                  <HiTrash className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>
                    {commentSheetTarget.type === 'reply' ? 'Delete Reply' : 'Delete Comment'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setCommentSheetTarget(null)}
                className={`w-full px-5 py-3.5 text-center text-sm font-bold transition cursor-pointer ${isDark
                  ? 'bg-slate-950/60 text-slate-300 hover:bg-slate-800/70'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Repost Modal (Instant Repost, With Commentary, or Undo Repost) */}
      {repostTarget && (() => {
        const isTargetAlreadyReposted = Boolean(
          currentUserId &&
          (repostTarget.repostedBy || []).some((id) => String(id) === String(currentUserId))
        );
        return (
          <div
            onClick={() => setRepostTarget(null)}
            className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl max-h-[92dvh] overflow-y-auto overscroll-contain"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <HiArrowPathRoundedSquare className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">
                    {isTargetAlreadyReposted ? 'Manage Your Repost' : 'Repost Official Bulletin'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRepostTarget(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <HiXMark className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-indigo-400">
                  {repostTarget.sector || 'Bati City Administration'}
                </span>
                <p className="text-xs font-semibold text-white line-clamp-2">{repostTarget.title}</p>
              </div>

              {isTargetAlreadyReposted ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                    <HiArrowPathRoundedSquare className="w-4 h-4 shrink-0" />
                    <span>You have already reposted this bulletin to your timeline.</span>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setRepostTarget(null)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer transition"
                    >
                      Keep Repost
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRepost(repostTarget)}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition"
                    >
                      <HiTrash className="w-3.5 h-3.5" />
                      <span>Remove Repost</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase text-slate-400">
                      Optional Note / Commentary
                    </label>
                    <textarea
                      rows="3"
                      maxLength={500}
                      value={repostNote}
                      onChange={(e) => setRepostNote(e.target.value)}
                      placeholder="Add an optional public note above the original bulletin..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      disabled={isRepostSubmitting}
                      data-saving={isRepostSubmitting ? 'true' : undefined}
                      onClick={() => handleSubmitRepost('')}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed transition"
                    >
                      {isRepostSubmitting ? 'Saving...' : 'Instant Repost'}
                    </button>
                    <button
                      type="button"
                      disabled={isRepostSubmitting}
                      data-saving={isRepostSubmitting ? 'true' : undefined}
                      onClick={() => handleSubmitRepost()}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed transition"
                    >
                      {isRepostSubmitting ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        'Repost to Timeline'
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* Reposters List Modal */}
      {repostersModalData && (
        <div
          onClick={() => setRepostersModalData(null)}
          className="fixed inset-0 z-[70] bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-4 sm:p-5 space-y-3.5 shadow-2xl max-h-[82dvh] flex flex-col"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <HiArrowPathRoundedSquare className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('post.repostersModalTitle', { count: repostersModalData.reposters.length })}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRepostersModalData(null)}
                className="p-1.5 rounded-full text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 pr-1">
              {[...repostersModalData.reposters].reverse().map((rp, idx) => {
                const rpDisplay =
                  rp?.role === 'admin' && rp?.sector
                    ? rp.sector
                    : rp?.name || 'Portal Member';
                return (
                  <div
                    key={rp?._id || rp?.user || idx}
                    onClick={(e) => {
                      setRepostersModalData(null);
                      if (rp?.sector && (rp?.role === 'admin' || rp?.role === 'sector_staff')) {
                        handleOpenSectorArchive(e, { sector: rp.sector });
                      } else {
                        handleOpenSectorArchive(e, repostersModalData.post);
                      }
                    }}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 transition cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CircularUserAvatar
                          src={rp?.avatar || ''}
                          name={rpDisplay}
                          sizeClass="w-8 h-8 lg:w-8.5 lg:h-8.5"
                          textClass="text-xs"
                          gradientClass="bg-gradient-to-tr from-emerald-600 to-teal-500 text-white"
                          ringClass="border border-emerald-500/40"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {rpDisplay}
                          </p>
                          <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold truncate">
                            {rp?.sector || (rp?.role === 'superadmin' ? t('nav.roles.superadmin') : t('nav.roles.citizen'))}
                          </p>
                        </div>
                      </div>
                      {rp?.createdAt && (
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {formatTimeAgo(rp.createdAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                      {rp?.comment ? rp.comment : <span className="italic text-slate-400">{t('post.noRepostComment')}</span>}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Official Bulletin QR Code Verification Modal */}
      {qrModalPost && (
        <div
          onClick={() => setQrModalPost(null)}
          className="fixed inset-0 z-[70] bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl text-center"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HiQrCode className="w-5 h-5 text-indigo-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('post.verifyQrTitle')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQrModalPost(null)}
                className="p-1.5 rounded-full text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs font-bold text-indigo-600 dark:text-indigo-300 truncate">
              {qrModalPost.title}
            </p>

            <div className="mx-auto w-56 h-56 rounded-2xl bg-white p-3 border border-slate-200 shadow-inner flex items-center justify-center">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Official Bulletin Verification QR" className="w-full h-full object-contain" />
              ) : (
                <div className="w-7 h-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              )}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('post.verifyQrDesc')}
            </p>

            <p className="text-[10px] font-mono text-slate-400 break-all bg-slate-100 dark:bg-slate-950 px-2.5 py-1.5 rounded-lg">
              {`${window.location.origin}/posts/${qrModalPost._id}`}
            </p>

            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`bati-verify-${qrModalPost._id}.png`}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/20"
              >
                <HiArrowDownTray className="w-4 h-4" />
                <span>{t('post.downloadQr')}</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Facebook-Style Share Sheet (Phone & Desktop) */}
      {sharePostItem && (() => {
        const {
          url: shareUrl,
          title: shareTitle,
          sector: shareSector,
          text: shareMessage,
        } = getShareablePostPayload(sharePostItem);
        const encodedUrl = encodeURIComponent(shareUrl);
        const encodedText = encodeURIComponent(shareMessage);
        const encodedFull = encodeURIComponent(`${shareMessage}\n${shareUrl}`);

        const shareChannels = [
          {
            id: 'whatsapp',
            label: 'WhatsApp',
            href: `https://wa.me/?text=${encodedFull}`,
            badgeClass: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
            icon: (
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                <path d="M12.04 2a9.93 9.93 0 0 0-8.48 15.17L2 22l4.98-1.52A9.94 9.94 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.32-1.72-.63-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.63-1.23-3.11 0-1.48.78-2.21 1.05-2.51.28-.3.61-.37.81-.37h.58c.19 0 .44-.07.69.52.25.6.86 2.09.94 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.32-.13.62.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.45 1.51.3.15.48.13.66-.08.18-.2.76-.88.96-1.19.2-.3.41-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.23.58.35.08.13.08.73-.17 1.41Z" />
              </svg>
            )
          },
          {
            id: 'telegram',
            label: 'Telegram',
            href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
            badgeClass: 'bg-sky-500/15 text-sky-500 border-sky-500/30',
            icon: <HiPaperAirplane className="w-5 h-5 -rotate-12" />
          },
          {
            id: 'facebook',
            label: 'Facebook',
            href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
            badgeClass: 'bg-blue-600/15 text-blue-500 border-blue-500/30',
            icon: (
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3H13.5V9.1c0-.87.24-1.46 1.5-1.46H16.7V4.95c-.3-.04-1.32-.13-2.5-.13-2.48 0-4.18 1.51-4.18 4.29V11H7.3v3h2.72v8h3.48Z" />
              </svg>
            )
          },
          {
            id: 'instagram',
            label: 'Instagram',
            isCopyAndPrompt: true,
            promptPlatform: 'Instagram',
            href: 'https://www.instagram.com/',
            badgeClass:
              'bg-gradient-to-tr from-amber-500/20 via-pink-500/20 to-purple-600/20 text-pink-500 border-pink-500/35',
            icon: (
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.1 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8A3.2 3.2 0 1 0 12 15.2 3.2 3.2 0 0 0 12 8.8Z" />
              </svg>
            )
          },
          {
            id: 'tiktok',
            label: 'TikTok',
            isCopyAndPrompt: true,
            promptPlatform: 'TikTok',
            href: 'https://www.tiktok.com/',
            badgeClass: 'bg-slate-900/15 dark:bg-white/10 text-slate-800 dark:text-white border-slate-500/30',
            icon: (
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.77 1.52V6.88a4.82 4.82 0 0 1-1.01-.19Z" />
              </svg>
            )
          },
          {
            id: 'x',
            label: 'X / Twitter',
            href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
            badgeClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-200 border-slate-500/30',
            icon: (
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M18.244 2H21l-6.52 7.45L22.14 22h-6l-4.7-6.15L6.06 22H3.3l6.97-7.97L2 2h6.15l4.25 5.62L18.244 2Zm-1.05 18.2h1.66L7.02 3.7H5.24L17.194 20.2Z" />
              </svg>
            )
          },
          {
            id: 'linkedin',
            label: 'LinkedIn',
            href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
            badgeClass: 'bg-sky-700/15 text-sky-600 dark:text-sky-400 border-sky-600/30',
            icon: (
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
              </svg>
            )
          },
          {
            id: 'sms',
            label: 'SMS',
            href: `sms:?&body=${encodedFull}`,
            badgeClass: 'bg-teal-500/15 text-teal-500 border-teal-500/30',
            icon: <HiChatBubbleLeftRight className="w-5 h-5" />
          },
          {
            id: 'email',
            label: 'Email',
            href: `mailto:?subject=${encodeURIComponent(sharePostItem.title)}&body=${encodedFull}`,
            badgeClass: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
            icon: <HiEnvelope className="w-5 h-5" />
          }
        ];

        return (
          <div
            onClick={() => setSharePostItem(null)}
            className="fixed inset-0 z-[60] bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-x-hidden overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl max-w-md sm:max-w-xl lg:max-w-2xl w-full min-w-0 p-4 sm:p-6 space-y-4 shadow-2xl max-h-[85vh] sm:max-h-[92dvh] overflow-y-auto overflow-x-hidden overscroll-contain"
            >
              {/* Centered Drag Pill on Small Screens */}
              <div className="flex justify-center pb-0.5 sm:hidden">
                <span className="h-1.5 w-11 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>
              {/* Header */}
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <HiShare className="w-4 h-4 text-indigo-500 shrink-0" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">Share Municipal Bulletin</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSharePostItem(null)}
                  className="p-1.5 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  <HiXMark className="w-5 h-5" />
                </button>
              </div>

              {/* Rich Preview Card */}
              {(() => {
                const shareMediaThumb = getPostMediaItems(sharePostItem)[0] || '';
                const shareMediaIsVid = isVideoUrl(shareMediaThumb);
                return (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-800 flex items-center gap-3 min-w-0 w-full overflow-hidden">
                    {shareMediaThumb && (
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-900 border border-slate-300/60 dark:border-slate-800 shrink-0 flex items-center justify-center relative">
                        {shareMediaIsVid ? (
                          <video
                            src={resolveMediaUrl(shareMediaThumb)}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={resolveMediaUrl(shareMediaThumb)}
                            alt={shareTitle}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5 overflow-hidden">
                      <span className="flex items-center gap-1 max-w-full min-w-0 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        <span className="truncate min-w-0">{shareSector}</span>
                        <HiCheckBadge className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 break-words leading-snug">
                        {shareTitle}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate block max-w-full">
                        Public bulletin &bull; Sign In / Create Account prompt for guests
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Direct Internal Share Contacts Strip */}
              <div className="space-y-2.5 min-w-0 w-full">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                    Send Inside Portal
                  </span>
                  {selectedShareUserIds.length > 0 ? (
                    <span className="text-[10px] font-bold text-indigo-500 shrink-0">
                      {selectedShareUserIds.length} selected
                    </span>
                  ) : shareContactsLoading ? (
                    <span className="text-[10px] text-slate-400 shrink-0">Loading users...</span>
                  ) : (
                    <span className="text-[10px] text-slate-400 shrink-0">Tap avatars, then Send</span>
                  )}
                </div>

                {shareContacts.length > 4 && (
                  <div className="relative">
                    <HiMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={shareContactQuery}
                      onChange={(e) => setShareContactQuery(e.target.value)}
                      placeholder="Filter people or sectors..."
                      className="w-full pl-8 pr-3 py-1.5 text-[11px] rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                )}

                <div className="w-full max-w-full flex items-start gap-2.5 sm:gap-3 overflow-x-auto pb-1.5 min-h-[84px] no-scrollbar">
                  {/* Repost to Feed Shortcut Circle */}
                  {currentUser && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = sharePostItem;
                        setSharePostItem(null);
                        handleOpenRepostModal(target);
                      }}
                      className="flex flex-col items-center gap-1.5 shrink-0 w-16 group cursor-pointer"
                    >
                      <div className="relative">
                        <CircularUserAvatar
                          src={currentUserAvatar}
                          name={currentUserName}
                          sizeClass="w-12 h-12 sm:w-11 sm:h-11"
                          textClass="text-sm"
                          ringClass="border-2 border-emerald-500 shadow-md group-hover:scale-105 transition"
                        />
                        <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-600 border-2 border-white dark:border-slate-900 flex items-center justify-center text-white">
                          <HiArrowPathRoundedSquare className="w-3 h-3" />
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 text-center line-clamp-1 w-full">
                        Repost
                      </span>
                    </button>
                  )}

                  {/* Selectable Portal Users Circular Avatars */}
                  {shareContacts
                    .filter((contact) => {
                      const q = shareContactQuery.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        String(contact.userName || '').toLowerCase().includes(q) ||
                        String(contact.sector || '').toLowerCase().includes(q)
                      );
                    })
                    .map((contact) => {
                      const uid = String(contact._id);
                      const isSent = Boolean(sentShareUserIds[uid]);
                      const isSelected = selectedShareUserIds.includes(uid);
                      const firstName = (contact.userName || 'User').trim().split(/\s+/)[0];
                      return (
                        <button
                          key={contact._id}
                          type="button"
                          onClick={() => toggleShareUserSelection(contact)}
                          title={`Select ${contact.userName}${contact.sector ? ` (${contact.sector})` : ''}`}
                          className="flex flex-col items-center gap-1.5 shrink-0 w-16 group cursor-pointer"
                        >
                          <div className="relative">
                            <CircularUserAvatar
                              src={contact.profilepic}
                              name={contact.userName || 'U'}
                              sizeClass="w-12 h-12 sm:w-11 sm:h-11"
                              textClass="text-sm"
                              ringClass={`border-2 transition ${isSent
                                ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                                : isSelected
                                  ? 'border-indigo-500 ring-2 ring-indigo-500/40 scale-105'
                                  : 'border-slate-300 dark:border-slate-700 group-hover:border-indigo-400 group-hover:scale-105'
                                }`}
                            />
                            {isSent ? (
                              <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 flex items-center justify-center text-white">
                                <HiCheck className="w-3 h-3 stroke-[2.5]" />
                              </span>
                            ) : isSelected ? (
                              <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-indigo-600 border-2 border-white dark:border-slate-900 flex items-center justify-center text-white">
                                <HiCheck className="w-3 h-3 stroke-[2.5]" />
                              </span>
                            ) : (contact.isVerified || contact.role === 'admin' || contact.role === 'superadmin') ? (
                              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-sky-500 border-2 border-white dark:border-slate-900 flex items-center justify-center text-white">
                                <HiCheckBadge className="w-3 h-3" />
                              </span>
                            ) : null}
                          </div>
                          <span
                            className={`text-[11px] font-medium text-center line-clamp-1 w-full ${isSelected
                              ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                              : isSent
                                ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                                : 'text-slate-700 dark:text-slate-200'
                              }`}
                          >
                            {isSent ? 'Sent!' : firstName}
                          </span>
                        </button>
                      );
                    })}
                </div>

                {/* Explicit Send Action Bar when users are selected */}
                {selectedShareUserIds.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center gap-2">
                    <input
                      type="text"
                      value={shareDirectNote}
                      onChange={(e) => setShareDirectNote(e.target.value)}
                      placeholder="Add optional message..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      disabled={isSendingShareToUsers}
                      onClick={handleSendShareToSelectedUsers}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 transition cursor-pointer disabled:opacity-60"
                    >
                      <HiPaperAirplane className="w-3.5 h-3.5" />
                      <span>
                        {isSendingShareToUsers
                          ? 'Sending...'
                          : `Send (${selectedShareUserIds.length})`}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Social Channels & Repost Icon */}
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800 min-w-0 w-full">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Share to Social Media
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 w-full min-w-0">
                  {/* Dedicated Repost Icon Tile */}
                  <button
                    type="button"
                    onClick={() => {
                      const target = sharePostItem;
                      setSharePostItem(null);
                      handleOpenRepostModal(target);
                    }}
                    className="min-w-0 w-full overflow-hidden flex flex-col items-center justify-center gap-1.5 py-2 px-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-full border border-emerald-500/40 bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <HiArrowPathRoundedSquare className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 text-center leading-tight truncate max-w-full">
                      Repost
                    </span>
                  </button>

                  {shareChannels.map((channel) => (
                    <a
                      key={channel.id}
                      href={channel.href}
                      target={channel.id === 'sms' || channel.id === 'email' ? undefined : '_blank'}
                      rel={channel.id === 'sms' || channel.id === 'email' ? undefined : 'noopener noreferrer'}
                      onClick={(e) => {
                        if (channel.isCopyAndPrompt) {
                          e.preventDefault();
                          copyPostUrlToClipboard(`${shareMessage}\n${shareUrl}`);
                          showToast(`Link copied! Open ${channel.promptPlatform} to paste & share.`);
                          window.open(channel.href, '_blank', 'noopener,noreferrer');
                          return;
                        }
                        recordPostShare(sharePostItem?._id);
                        setTimeout(() => setSharePostItem(null), 150);
                      }}
                      className="min-w-0 w-full overflow-hidden flex flex-col items-center justify-center gap-1.5 py-2 px-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition cursor-pointer"
                    >
                      <span className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${channel.badgeClass}`}>
                        {channel.icon}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 text-center leading-tight truncate max-w-full">
                        {channel.label}
                      </span>
                    </a>
                  ))}

                  <button
                    type="button"
                    onClick={() => copyPostUrlToClipboard()}
                    className="min-w-0 w-full overflow-hidden flex flex-col items-center justify-center gap-1.5 py-2 px-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 transition cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-full border border-indigo-500/40 bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <HiLink className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 text-center leading-tight truncate max-w-full">
                      {linkCopied ? 'Copied!' : 'Copy Link'}
                    </span>
                  </button>

                  {/* More Options Button - always present on both Phone & PC */}
                  <button
                    type="button"
                    onClick={handleMoreShareOptions}
                    className="min-w-0 w-full overflow-hidden flex flex-col items-center justify-center gap-1.5 py-2 px-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-full border border-purple-500/30 bg-purple-500/15 text-purple-500 flex items-center justify-center shrink-0">
                      <HiEllipsisHorizontal className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 text-center leading-tight truncate max-w-full">
                      More
                    </span>
                  </button>
                </div>
              </div>

              {/* Expanded More Share Options Drawer (for HTTP Phone & Desktop) */}
              {showMoreShareOptions && (
                <div className="p-3 rounded-xl bg-slate-100/90 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0 w-full">
                  <a
                    href={`https://www.threads.net/intent/post?text=${encodedFull}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => recordPostShare(sharePostItem?._id)}
                    className="min-w-0 flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 transition"
                  >
                    <HiArrowTopRightOnSquare className="w-4 h-4 text-purple-500 shrink-0" />
                    <span className="truncate">Threads</span>
                  </a>
                  <a
                    href={`https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => recordPostShare(sharePostItem?._id)}
                    className="min-w-0 flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 transition"
                  >
                    <HiArrowTopRightOnSquare className="w-4 h-4 text-orange-500 shrink-0" />
                    <span className="truncate">Reddit</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => copyPostUrlToClipboard(`${shareMessage}\n${shareUrl}`)}
                    className="min-w-0 flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 transition cursor-pointer"
                  >
                    <HiLink className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span className="truncate">Copy Text + Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSharePostItem(null);
                      window.print();
                    }}
                    className="min-w-0 flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 transition cursor-pointer"
                  >
                    <HiPrinter className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="truncate">Print Bulletin</span>
                  </button>
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sm:col-span-2 min-w-0 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 transition"
                  >
                    <HiArrowTopRightOnSquare className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="truncate">Open Bulletin in New Tab</span>
                  </a>
                </div>
              )}

              {/* Bottom URL Quick Copy + More Options Trigger */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2 min-w-0 w-full">
                <div className="flex items-center gap-2 min-w-0 w-full">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    onFocus={(e) => e.target.select()}
                    className="flex-1 min-w-0 px-3 py-2 text-[11px] rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => copyPostUrlToClipboard()}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shrink-0 transition cursor-pointer"
                  >
                    <HiLink className="w-3.5 h-3.5" />
                    <span>{linkCopied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                    <button
                      type="button"
                      onClick={handleMoreShareOptions}
                      className="flex-1 min-w-[130px] py-2 px-3 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <HiShare className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Device Share Sheet</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowMoreShareOptions((prev) => !prev)}
                    className="flex-1 min-w-[130px] py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <HiEllipsisHorizontal className="w-4 h-4 text-purple-500 shrink-0" />
                    <span className="truncate">{showMoreShareOptions ? 'Hide More Options' : 'More Options'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TikTok-Style Vertical Full-Screen Multi-Slide Story Viewer */}
      {activeStory && (() => {
        const isCurrentSlideVideo = Boolean(currentSlideUrl && isVideoUrl(currentSlideUrl));
        const secMeta = sectorsList.find(
          (s) => String(s.name || '').trim().toLowerCase() === String(activeStory.sector || '').trim().toLowerCase()
        );
        const secPic = secMeta?.profileImage || secMeta?.profilePic || secMeta?.avatar;
        const slideFallback = activeStoryMediaItems[0];
        const avatarSrc = secPic
          ? resolveMediaUrl(secPic)
          : slideFallback && !isVideoUrl(slideFallback)
            ? resolveMediaUrl(slideFallback)
            : '';

        const toggleStoryPlayState = () => {
          if (isCurrentSlideVideo && storyVideoRef.current) {
            if (storyVideoRef.current.paused) {
              storyVideoRef.current.play().catch(() => { });
              setIsStoryPaused(false);
            } else {
              storyVideoRef.current.pause();
              setIsStoryPaused(true);
            }
          } else {
            setIsStoryPaused((prev) => !prev);
          }
        };

        const storySwipeNext = () => {
          setIsStoryPaused(false);
          setIsStoryCaptionExpanded(false);
          if (activeStoryIndex < storiesList.length - 1) {
            handleOpenStory(activeStoryIndex + 1);
          } else {
            setActiveStoryIndex(null);
          }
        };

        const storySwipePrev = () => {
          setIsStoryPaused(false);
          setIsStoryCaptionExpanded(false);
          if (activeStoryIndex > 0) {
            handleOpenStory(activeStoryIndex - 1);
          }
        };

        return (
          <div
            onClick={() => setActiveStoryIndex(null)}
            className="fixed inset-0 z-[75] bg-white/95 dark:bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 overscroll-contain"
          >
            <div className="flex w-full max-w-5xl items-center justify-center gap-6 h-full sm:h-auto">
              {/* Previous Story Preview on Large Screens */}
              <div className="hidden lg:flex h-[460px] w-52 shrink-0 items-center justify-center">
                {activeStoryIndex > 0 ? (() => {
                  const prevSt = storiesList[activeStoryIndex - 1];
                  const prevThumb = getStoryMediaItems(prevSt)[0];
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenStory(activeStoryIndex - 1);
                      }}
                      className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 opacity-55 hover:opacity-90 transition shadow-xl cursor-pointer group"
                      title={`Previous: ${prevSt?.sector || prevSt?.title || 'Story'}`}
                    >
                      {prevThumb && !isVideoUrl(prevThumb) ? (
                        <img
                          src={resolveMediaUrl(prevThumb)}
                          alt={prevSt?.title || 'Previous story'}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                      ) : (
                        <div className="w-full h-full bg-slate-200 dark:bg-slate-900 flex items-center justify-center p-4 text-xs font-bold text-slate-600 dark:text-slate-300 text-center">
                          {prevSt?.title || prevSt?.sector || 'Previous Story'}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-3 text-left">
                        <span className="text-xs font-bold text-white truncate w-full">
                          &larr; {prevSt?.sector || prevSt?.title}
                        </span>
                      </div>
                    </button>
                  );
                })() : (
                  <div className="w-full h-full rounded-2xl border border-dashed border-slate-300/40 dark:border-slate-800/60" />
                )}
              </div>
            <div
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                const t = e.touches?.[0];
                if (t) storyTouchRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={(e) => {
                const start = storyTouchRef.current;
                const t = e.changedTouches?.[0];
                storyTouchRef.current = { x: null, y: null };
                if (!t || start.x === null || start.y === null) return;
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                if (Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx)) {
                  if (dy < 0) storySwipeNext();
                  else storySwipePrev();
                } else if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                  if (dx < 0) handleNextSlideOrStory();
                  else handlePrevSlideOrStory();
                }
              }}
              className="force-light-on-dark relative w-full h-[100dvh] sm:h-[min(90dvh,780px)] sm:max-w-[420px] sm:rounded-3xl bg-white dark:bg-slate-950 border-0 sm:border sm:border-slate-200 dark:sm:border-slate-800 shadow-2xl overflow-hidden flex flex-col justify-between select-none"
            >
              {/* Full-Bleed Vertical Media Canvas */}
              <div
                onClick={toggleStoryPlayState}
                className="absolute inset-0 bg-slate-100 dark:bg-slate-950 flex items-center justify-center cursor-pointer"
              >
                {currentSlideUrl ? (
                  isCurrentSlideVideo ? (
                    <video
                      ref={storyVideoRef}
                      key={currentSlideUrl}
                      src={resolveMediaUrl(currentSlideUrl)}
                      autoPlay
                      playsInline
                      muted={isStoryMuted}
                      onPlay={() => setIsStoryPaused(false)}
                      onPause={() => setIsStoryPaused(true)}
                      onEnded={handleNextSlideOrStory}
                      className={`w-full h-full bg-slate-100 dark:bg-slate-950 transition-all ${storyFitContain ? 'object-contain' : 'object-cover'}`}
                    />
                  ) : (
                    <img
                      src={resolveMediaUrl(currentSlideUrl)}
                      alt={activeStory.title || 'Story slide'}
                      className={`w-full h-full bg-slate-100 dark:bg-slate-950 transition-all ${storyFitContain ? 'object-contain' : 'object-cover'}`}
                    />
                  )
                ) : (
                  (() => {
                    const activeStoryTheme = getStoryTheme(activeStory);
                    return (
                      <div className={`w-full h-full bg-gradient-to-br ${activeStoryTheme.bg} flex flex-col items-center justify-center px-6 text-center space-y-4 overflow-y-auto`}>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest ${activeStoryTheme.pill}`}>
                          {activeStory.badge || activeStory.sector || 'Municipal Briefing'}
                        </span>
                        <h3 className="text-xl font-black text-white leading-snug max-w-sm">
                          {activeStory.title}
                        </h3>
                        <div className="text-slate-100 max-w-sm w-full">
                          <FormattedBulletinText
                            content={activeStory.content}
                            formatting={activeStory.textFormatting}
                          />
                        </div>
                      </div>
                    );
                  })()
                )}

                {isStoryPaused && (
                  <div className="pointer-events-none absolute inset-0 bg-black/20 flex items-center justify-center z-10">
                    <span className="feed-video-play-btn w-16 h-16 rounded-full flex items-center justify-center">
                      <HiPlay className="w-8 h-8 translate-x-0.5" />
                    </span>
                  </div>
                )}
              </div>

              {/* Left / Right Subtle Slide Tap Zones (on edges) */}
              {activeStoryMediaItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevSlideOrStory();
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
                      handleNextSlideOrStory();
                    }}
                    className="hidden sm:flex absolute right-14 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white items-center justify-center transition cursor-pointer"
                  >
                    <HiChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Top Frosted Progress & Clickable Sector Profile Header */}
              <div className="relative z-30 bg-gradient-to-b from-black/85 via-black/45 to-transparent pb-8">
                <StoryProgressBar
                  totalSlides={activeStoryMediaItems.length}
                  activeSlideIndex={activeSlideIndex}
                  storyKey={activeStory._id || activeStoryIndex}
                  duration={isCurrentSlideVideo ? 20000 : 8000}
                  paused={isStoryPaused}
                  onComplete={handleNextSlideOrStory}
                />

                <div className="px-3.5 pt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const secName = activeStory.sector || 'Bati City Administration';
                      setActiveStoryIndex(null);
                      handleOpenSectorArchive(e, { sector: secName });
                    }}
                    className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
                    title={`Open ${activeStory.sector || 'Sector'} archive`}
                  >
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={activeStory.sector || 'Sector'}
                        style={{ borderRadius: '50%' }}
                        className="w-[54px] h-[54px] sm:w-[50px] sm:h-[50px] aspect-square shrink-0 rounded-full object-cover border-2 border-white/80 shadow-md"
                      />
                    ) : (
                      <div
                        style={{ borderRadius: '50%' }}
                        className="w-[54px] h-[54px] sm:w-[50px] sm:h-[50px] aspect-square shrink-0 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm border-2 border-white/70 shadow-md"
                      >
                        {activeStory.sector?.slice(0, 2).toUpperCase() || 'BT'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-xs sm:text-[13px] font-extrabold text-white truncate group-hover:underline">
                          {activeStory.sector || 'Bati City'}
                        </span>
                        <HiCheckBadge className="w-4 h-4 text-sky-400 shrink-0" />
                      </div>
                      <p className="text-[10px] text-white/75 font-medium">
                        {formatTimeAgo(activeStory.createdAt)} • Story {activeStoryIndex + 1}/{storiesList.length}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleStoryPlayState();
                      }}
                      aria-label={isStoryPaused ? 'Resume story' : 'Pause story'}
                      className="w-8 h-8 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-white/30 text-white shadow-lg backdrop-blur-md flex items-center justify-center cursor-pointer transition"
                    >
                      {isStoryPaused ? <HiPlay className="w-4 h-4 translate-x-0.5" /> : <HiPause className="w-4 h-4" />}
                    </button>

                    {isCurrentSlideVideo && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsStoryMuted((m) => !m);
                        }}
                        aria-label={isStoryMuted ? 'Unmute story video' : 'Mute story video'}
                        className="w-8 h-8 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-white/30 text-white shadow-lg backdrop-blur-md flex items-center justify-center cursor-pointer transition"
                      >
                        {isStoryMuted ? <HiSpeakerXMark className="w-4 h-4" /> : <HiSpeakerWave className="w-4 h-4" />}
                      </button>
                    )}

                    {(String(activeStory.userId) === String(currentUserId) || isSuperAdmin) && (
                      <button
                        type="button"
                        title="Delete this story"
                        aria-label="Delete this story"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteStory(activeStory, e);
                        }}
                        className="w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-600 border border-white/30 text-white shadow-lg backdrop-blur-md flex items-center justify-center transition cursor-pointer"
                      >
                        <HiTrash className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveStoryIndex(null);
                      }}
                      className="w-8 h-8 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-white/30 text-white shadow-lg backdrop-blur-md flex items-center justify-center cursor-pointer transition"
                      aria-label="Close story"
                    >
                      <HiXMark className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right-Side Floating TikTok Action Rail */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-3 bottom-24 sm:bottom-28 z-30 flex flex-col items-center gap-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleLikeStory(activeStory._id)}
                  className="flex flex-col items-center gap-1 cursor-pointer group"
                >
                  <span
                    className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center shadow-lg transition group-active:scale-90 ${hasUserLikedStory(activeStory)
                      ? 'bg-rose-600 border-rose-300 text-white'
                      : 'bg-slate-950/80 border-white/30 text-white hover:bg-slate-900'
                      }`}
                  >
                    {hasUserLikedStory(activeStory) ? (
                      <HiHeart className="w-6 h-6" />
                    ) : (
                      <HiOutlineHeart className="w-6 h-6" />
                    )}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-white/25 text-[11px] font-bold text-white shadow-lg backdrop-blur-md tabular-nums">
                    {getStoryLikeCount(activeStory)}
                  </span>
                </button>

                <div className="flex flex-col items-center gap-1">
                  <span className="w-11 h-11 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shadow-lg">
                    <HiEye className="w-5 h-5" />
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-white/25 text-[11px] font-bold text-white shadow-lg backdrop-blur-md tabular-nums">
                    {getStoryViewCount(activeStory)}
                  </span>
                </div>

                {currentSlideUrl && (
                  <button
                    type="button"
                    onClick={() => setStoryFitContain((prev) => !prev)}
                    title={storyFitContain ? 'Fill Full Screen' : 'Fit Full Frame'}
                    className="flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-full bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shadow-lg">
                      <HiArrowsPointingOut className="w-4 h-4" />
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-white/25 text-[10px] font-semibold text-white shadow-lg backdrop-blur-md">
                      {storyFitContain ? 'Fill' : 'Fit'}
                    </span>
                  </button>
                )}

                {storiesList.length > 1 && (
                  <div className="flex flex-col items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      disabled={activeStoryIndex === 0}
                      onClick={storySwipePrev}
                      aria-label="Previous story"
                      className="w-9 h-9 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-white/30 text-white shadow-lg backdrop-blur-md disabled:opacity-35 flex items-center justify-center cursor-pointer transition"
                    >
                      <HiChevronLeft className="w-4 h-4 rotate-90" />
                    </button>
                    <button
                      type="button"
                      onClick={storySwipeNext}
                      aria-label="Next story"
                      className="w-9 h-9 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-white/30 text-white shadow-lg backdrop-blur-md flex items-center justify-center cursor-pointer transition"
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
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStoryTheme(activeStory).pill}`}>
                    {activeStory.badge || 'Official Story'}
                  </span>
                  {activeStoryMediaItems.length > 1 && (
                    <span className="px-2 py-0.5 rounded-full bg-white/15 text-white text-[10px] font-mono tabular-nums">
                      Slide {activeSlideIndex + 1} / {activeStoryMediaItems.length}
                    </span>
                  )}
                </div>

                <h4 className="text-sm sm:text-base font-black text-white leading-snug drop-shadow">
                  {activeStory.title}
                </h4>

                {currentSlideUrl && activeStory.content && (
                  <div>
                    <div
                      onClick={() => setIsStoryCaptionExpanded((p) => !p)}
                      className={`text-xs text-white/90 leading-relaxed cursor-pointer ${isStoryCaptionExpanded ? 'max-h-36 overflow-y-auto pr-1' : 'line-clamp-2'
                        }`}
                    >
                      <FormattedBulletinText
                        content={activeStory.content}
                        formatting={activeStory.textFormatting}
                      />
                    </div>
                    {activeStory.content.length > 90 && (
                      <button
                        type="button"
                        onClick={() => setIsStoryCaptionExpanded((p) => !p)}
                        className="text-[11px] font-bold text-indigo-300 mt-0.5 cursor-pointer"
                      >
                        {isStoryCaptionExpanded ? 'Show less' : 'More'}
                      </button>
                    )}
                  </div>
                )}

                <p className="text-[10px] text-white/60 sm:hidden pt-0.5">
                  Swipe up/down for next story • Tap video to pause
                </p>
                {storiesList.length > 1 && (
                  <div className="flex items-center justify-between gap-2 pt-1.5">
                    <button
                      type="button"
                      disabled={activeStoryIndex === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        storySwipePrev();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-white/30 text-white text-xs font-bold shadow-lg backdrop-blur-md disabled:opacity-35 cursor-pointer transition"
                    >
                      &larr; Back
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        storySwipeNext();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-white/30 text-white text-xs font-bold shadow-lg backdrop-blur-md cursor-pointer transition"
                    >
                      {activeStoryIndex < storiesList.length - 1 ? 'Next Story →' : 'Finish'}
                    </button>
                  </div>
                )}
              </div>
            </div>

              {/* Next Story Preview on Large Screens */}
              <div className="hidden lg:flex h-[460px] w-52 shrink-0 items-center justify-center">
                {activeStoryIndex < storiesList.length - 1 ? (() => {
                  const nextSt = storiesList[activeStoryIndex + 1];
                  const nextThumb = getStoryMediaItems(nextSt)[0];
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenStory(activeStoryIndex + 1);
                      }}
                      className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 opacity-55 hover:opacity-90 transition shadow-xl cursor-pointer group"
                      title={`Next: ${nextSt?.sector || nextSt?.title || 'Story'}`}
                    >
                      {nextThumb && !isVideoUrl(nextThumb) ? (
                        <img
                          src={resolveMediaUrl(nextThumb)}
                          alt={nextSt?.title || 'Next story'}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                      ) : (
                        <div className="w-full h-full bg-slate-200 dark:bg-slate-900 flex items-center justify-center p-4 text-xs font-bold text-slate-600 dark:text-slate-300 text-center">
                          {nextSt?.title || nextSt?.sector || 'Next Story'}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-3 text-left">
                        <span className="text-xs font-bold text-white truncate w-full">
                          {nextSt?.sector || nextSt?.title} &rarr;
                        </span>
                      </div>
                    </button>
                  );
                })() : (
                  <div className="w-full h-full rounded-2xl border border-dashed border-slate-300/40 dark:border-slate-800/60" />
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Create Story Modal */}
      {isCreateStoryOpen && (
        <div
          onClick={() => setIsCreateStoryOpen(false)}
          className="fixed inset-0 z-[60] bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overscroll-contain animate-fade-in"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateStorySubmit}
            className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 space-y-4 shadow-2xl relative overflow-y-auto overscroll-contain max-h-[92dvh]"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-400 flex items-center justify-center shrink-0">
                  <HiFire className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">Create 24-Hour Flash Story</h3>
                  <p className="text-[10px] text-slate-400">Red Emergency, Badges, Text Studio & up to 10 slides</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateStoryOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            {/* Badge Presets + Red/Urgent Theme Picker */}
            <div className="space-y-2.5 bg-slate-950/70 border border-slate-800/90 rounded-2xl p-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-bold text-slate-300">Alert Badge &amp; Red Mode</label>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${(STORY_THEME_STYLES[storyFormData.themeColor] || STORY_THEME_STYLES.crimson).pill}`}>
                  {storyFormData.badge || 'RED EMERGENCY'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {STORY_BADGE_PRESETS.map((preset) => {
                  const isActive = storyFormData.badge === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() =>
                        setStoryFormData((prev) => ({
                          ...prev,
                          badge: preset.value,
                          themeColor: preset.tone
                        }))
                      }
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition cursor-pointer ${isActive
                        ? preset.tone === 'crimson'
                          ? 'bg-rose-600 text-white border-rose-400 shadow-sm shadow-rose-600/30'
                          : 'bg-indigo-600 text-white border-indigo-400'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                        }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <input
                  type="text"
                  maxLength={32}
                  placeholder="Custom badge tag..."
                  value={storyFormData.badge}
                  onChange={(e) => setStoryFormData({ ...storyFormData, badge: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition"
                />
                <div className="flex items-center justify-between gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1">
                  <span className="text-[10px] font-semibold text-slate-400">Theme:</span>
                  <div className="flex items-center gap-1.5">
                    {Object.entries(STORY_THEME_STYLES).map(([key, cfg]) => (
                      <button
                        key={key}
                        type="button"
                        title={cfg.label}
                        onClick={() => setStoryFormData((prev) => ({ ...prev, themeColor: key }))}
                        className={`w-5 h-5 rounded-full ${cfg.swatch} transition cursor-pointer ${storyFormData.themeColor === key
                          ? 'ring-2 ring-white scale-110'
                          : 'opacity-70 hover:opacity-100'
                          }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300">Story Headline</label>
              <input
                type="text"
                placeholder="e.g., Red Emergency Water & Road Closure Alert..."
                value={storyFormData.title}
                onChange={(e) => setStoryFormData({ ...storyFormData, title: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition"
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

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-semibold text-slate-300">Story Text Studio</label>
                <span className="text-[10px] text-slate-500 font-mono tabular-nums">
                  {(storyFormData.content || '').length} chars
                </span>
              </div>

              {/* Alignment, Size & Inline Rich Helpers */}
              <div className="flex flex-wrap items-center justify-between gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2 py-1.5">
                <div className="flex items-center gap-1">
                  {[
                    { id: 'left', label: 'Left' },
                    { id: 'center', label: 'Center' },
                    { id: 'right', label: 'Right' },
                    { id: 'justify', label: 'Justify' }
                  ].map((al) => (
                    <button
                      key={al.id}
                      type="button"
                      onClick={() =>
                        setStoryFormData((prev) => ({
                          ...prev,
                          textFormatting: { ...(prev.textFormatting || {}), align: al.id }
                        }))
                      }
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold cursor-pointer transition ${(storyFormData.textFormatting?.align || 'left') === al.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                    >
                      {al.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  {[
                    { id: 'sm', label: 'S' },
                    { id: 'base', label: 'M' },
                    { id: 'lg', label: 'L' }
                  ].map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() =>
                        setStoryFormData((prev) => ({
                          ...prev,
                          textFormatting: { ...(prev.textFormatting || {}), fontSize: sz.id }
                        }))
                      }
                      className={`w-6 h-5 rounded-md text-[10px] font-bold cursor-pointer transition ${(storyFormData.textFormatting?.fontSize || 'base') === sz.id
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => applyStoryTextToken('bold')}
                    className="px-2 py-0.5 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-200 text-[10px] font-black cursor-pointer"
                    title="Bold selected text"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStoryTextToken('highlight')}
                    className="px-2 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 text-[10px] font-bold cursor-pointer"
                    title="Highlight key phrase"
                  >
                    Hi
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStoryTextToken('bullet')}
                    className="px-2 py-0.5 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-200 text-[10px] font-bold cursor-pointer"
                    title="Add bullet item"
                  >
                    • List
                  </button>
                </div>
              </div>

              <textarea
                ref={storyContentRef}
                rows={4}
                placeholder="Write the emergency alert, briefing, or announcement text..."
                value={storyFormData.content}
                onChange={(e) => setStoryFormData({ ...storyFormData, content: e.target.value })}
                style={{ textAlign: storyFormData.textFormatting?.align || 'left' }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition resize-y"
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
                      {idx === 0 ? (
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-indigo-600/90 text-[9px] font-bold text-white">
                          Cover
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMakeStoryCover(idx)}
                          className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/75 hover:bg-indigo-600 text-[9px] font-bold text-white transition cursor-pointer"
                          title="Set as first slide"
                        >
                          ← Cover
                        </button>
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
              data-saving={isSubmittingStory ? 'true' : undefined}
              className={`w-full py-3 bg-gradient-to-r ${(STORY_THEME_STYLES[storyFormData.themeColor] || STORY_THEME_STYLES.crimson).btnGradient} text-white text-xs font-bold rounded-xl transition shadow-lg cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed`}
            >
              {isSubmittingStory ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Publishing Story...</span>
                </>
              ) : (
                'Publish 24-Hour Flash Story'
              )}
            </button>
          </form>
        </div>
      )}

      {/* My Stories Archive Drawer */}
      {isArchiveOpen && (
        <div
          onClick={() => setIsArchiveOpen(false)}
          className="fixed inset-0 z-[60] bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex justify-end overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border-l border-slate-800 w-full max-w-md h-full p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain"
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

      {/* Delete Confirmation Modal (always above Story Viewer z-[75] and Archive z-50) */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-white/85 dark:bg-slate-950/85 backdrop-blur-md p-3 sm:p-4 overscroll-contain animate-fadeIn"
          onClick={() => {
            setShowDeleteModal(false);
            setStoryToDelete(null);
            setIsStoryPaused(false);
          }}
        >
          <div
            className="bg-slate-900 border border-rose-900/40 rounded-2xl sm:rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl space-y-4 text-center max-h-[92dvh] overflow-y-auto overscroll-contain"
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
                  setIsStoryPaused(false);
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

      {/* Responsive Comment Modal: Facebook bottom-up fullscreen on mobile, Instagram split-view on lg+ */}
      {openCommentsPostId && (() => {
        const post = posts.find((item) => String(item._id) === String(openCommentsPostId));
        if (!post) return null;
        const sourcePost =
          post.isRepost && post.originalPostId && typeof post.originalPostId === 'object'
            ? post.originalPostId
            : post;
        const isPostAuthor = Boolean(
          currentUserId &&
          getPostAuthorId(post) &&
          String(getPostAuthorId(post)) === String(currentUserId)
        );
        const commentMediaList = getPostMediaItems(sourcePost);
        const firstMedia = commentMediaList[0] || '';
        const commentSectorName = sourcePost.sector || 'Bati City Administration';

        return (
          <div
            onClick={closePostComments}
            className="fixed inset-0 z-[60] bg-white/80 dark:bg-slate-950/85 backdrop-blur-md flex items-end lg:items-center justify-center p-0 lg:p-6 overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[80vh] h-[80vh] lg:h-[min(86dvh,760px)] lg:max-h-[86dvh] lg:max-w-5xl bg-white dark:bg-slate-900 border-t lg:border border-slate-200 dark:border-slate-800 rounded-t-3xl lg:rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:grid lg:grid-cols-12 animate-slideUp"
            >
              {/* Instagram-Style Left Media & Bulletin Pane (lg+ only) */}
              <div className="hidden lg:flex lg:col-span-6 bg-slate-100 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex-col overflow-y-auto overscroll-contain">
                {firstMedia ? (
                  <div className="w-full bg-slate-200/70 dark:bg-black flex items-center justify-center max-h-[55%] min-h-[260px] overflow-hidden shrink-0">
                    {isVideoUrl(firstMedia) ? (
                      <video
                        src={resolveMediaUrl(firstMedia)}
                        controls
                        playsInline
                        className="w-full h-full max-h-[400px] object-contain"
                      />
                    ) : (
                      <img
                        src={resolveMediaUrl(firstMedia)}
                        alt={sourcePost.title || 'Bulletin media'}
                        className="w-full h-full max-h-[400px] object-contain"
                      />
                    )}
                  </div>
                ) : null}
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-300 font-bold">
                    <span>{commentSectorName}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500 dark:text-slate-400 font-normal">
                      {formatTimeAgo(sourcePost.createdAt)}
                    </span>
                  </div>
                  {sourcePost.title && (
                    <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                      {sourcePost.title}
                    </h3>
                  )}
                  <FormattedBulletinText
                    content={sourcePost.content || sourcePost.desc || ''}
                    formatting={sourcePost.textFormatting}
                    className="text-xs text-slate-700 dark:text-slate-300"
                  />
                </div>
              </div>

              {/* Comments Column (Bottom sheet on mobile, right column on lg+) */}
              <div className="flex-1 min-h-0 lg:col-span-6 flex flex-col bg-white dark:bg-slate-900">
                {/* Centered Top Drag Pill on Mobile */}
                <div className="flex justify-center pt-2.5 pb-1 lg:hidden shrink-0">
                  <span className="h-1.5 w-11 rounded-full bg-slate-300 dark:bg-slate-700" />
                </div>
                {/* Sticky Top Header */}
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">
                      {t('post.comments')} ({post.comments?.length || 0})
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate lg:hidden">
                      {sourcePost.title || commentSectorName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closePostComments}
                    aria-label="Close comments"
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition cursor-pointer shrink-0"
                  >
                    <HiXMark className="w-4 h-4" />
                  </button>
                </div>

                {/* Scrollable Comments List */}
                <div
                  style={{ overflowAnchor: 'none' }}
                  className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 sm:px-4 py-3 space-y-3"
                >
              {post.comments && post.comments.length > 0 ? (
                post.comments.map((c, idx) => {
                  const commentLikes = Array.isArray(c.likes) ? c.likes : [];
                  const commentDislikes = Array.isArray(c.dislikes) ? c.dislikes : [];
                  const commentOwnerId = c.userId?._id || c.userId || '';
                  const isCommentLiked =
                    currentUserId &&
                    commentLikes.some(
                      (id) => String(id?._id || id) === String(currentUserId)
                    );
                  const isCommentDisliked =
                    currentUserId &&
                    commentDislikes.some(
                      (id) => String(id?._id || id) === String(currentUserId)
                    );
                  const canMessageCommenter = Boolean(
                    currentUserId &&
                    commentOwnerId &&
                    String(commentOwnerId) !== String(currentUserId)
                  );
                  const canDeleteThisComment = Boolean(
                    currentUserId &&
                    (String(commentOwnerId) === String(currentUserId) ||
                      isPostAuthor ||
                      isOfficerOrAdmin)
                  );
                  const commentReplies = Array.isArray(c.replies) ? c.replies : [];
                  const canReplyComment = Boolean(currentUserId);
                  const commentSheetPayload = {
                    type: 'comment',
                    post,
                    sourcePost,
                    comment: c,
                    reply: null,
                    canDelete: canDeleteThisComment,
                    canReply: canReplyComment,
                    canMessage: canMessageCommenter,
                    isLiked: Boolean(isCommentLiked),
                    isDisliked: Boolean(isCommentDisliked),
                    authorId: commentOwnerId,
                    authorName: c.userName || 'Citizen',
                    authorRole: c.userRole || 'user',
                    authorAvatar: c.userAvatar || '',
                    text: c.text || '',
                    createdAt: c.createdAt,
                  };

                  return (
                    <div
                      key={c._id || idx}
                      {...getLongPressHandlers(commentSheetPayload)}
                      style={{ WebkitTouchCallout: 'none' }}
                      className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-slate-900/65 hover:bg-slate-900 active:scale-[0.99] border border-slate-800/75 transition select-none sm:select-text"
                    >
                      <CircularUserAvatar
                        src={c.userAvatar}
                        name={c.userName || 'Citizen'}
                        sizeClass="w-9 h-9 sm:w-8 sm:h-8 mt-0.5"
                        textClass="text-xs"
                        ringClass="border border-slate-700/70"
                        gradientClass="bg-slate-800 text-indigo-300"
                      />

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

                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCommentSheetTarget(commentSheetPayload);
                            }}
                            aria-label="Comment options"
                            title="More options"
                            className="hidden sm:inline-flex items-center justify-center p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition cursor-pointer"
                          >
                            <HiEllipsisHorizontal className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-slate-200 leading-relaxed break-words">
                          {c.text}
                        </p>

                        <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLikeComment(post._id, c._id);
                            }}
                            className={`inline-flex items-center justify-center gap-1 h-6 min-w-[58px] px-2 rounded-full border text-[11px] font-semibold transition cursor-pointer tabular-nums ${isCommentLiked
                              ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                              : 'border-transparent text-slate-400 hover:text-rose-400 hover:bg-slate-800/80'
                              }`}
                          >
                            {isCommentLiked ? (
                              <HiHeart className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            ) : (
                              <HiOutlineHeart className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>Like</span>
                            <span className={`font-mono text-[10px] ${commentLikes.length > 0 ? 'opacity-90' : 'opacity-45'}`}>
                              {commentLikes.length}
                            </span>
                          </button>

                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDislikeComment(post._id, c._id);
                            }}
                            className={`inline-flex items-center justify-center gap-1 h-6 min-w-[66px] px-2 rounded-full border text-[11px] font-semibold transition cursor-pointer tabular-nums ${isCommentDisliked
                              ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                              : 'border-transparent text-slate-400 hover:text-amber-400 hover:bg-slate-800/80'
                              }`}
                          >
                            {isCommentDisliked ? (
                              <HiHandThumbDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            ) : (
                              <HiOutlineHandThumbDown className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>Dislike</span>
                            <span className={`font-mono text-[10px] ${commentDislikes.length > 0 ? 'opacity-90' : 'opacity-45'}`}>
                              {commentDislikes.length}
                            </span>
                          </button>

                          {canReplyComment && (
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingToComment((prev) =>
                                  prev?.commentId === c._id
                                    ? null
                                    : { postId: post._id, commentId: c._id, userName: c.userName || 'Citizen' }
                                );
                                setReplyInput('');
                              }}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-semibold transition cursor-pointer ${replyingToComment?.commentId === c._id
                                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/35'
                                : 'border-transparent text-slate-400 hover:text-indigo-300 hover:bg-slate-800/80'
                                }`}
                            >
                              <HiArrowUturnLeft className="w-3.5 h-3.5" />
                              <span>Reply</span>
                              {commentReplies.length > 0 && (
                                <span className="font-mono text-[10px] px-1 rounded-full bg-black/25">
                                  {commentReplies.length}
                                </span>
                              )}
                            </button>
                          )}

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

                        {/* Inline Reply Input (for Sector Admin, Staff, or Citizens) */}
                        {replyingToComment?.postId === post._id &&
                          String(replyingToComment?.commentId) === String(c._id) && (
                            <form
                              onSubmit={(e) => handleReplySubmit(e, post._id, c._id)}
                              className="flex items-center gap-2 pt-2"
                            >
                              <CircularUserAvatar
                                src={currentUserAvatar}
                                name={currentUserName}
                                sizeClass="w-8 h-8 sm:w-7 sm:h-7"
                                textClass="text-[11px]"
                              />
                              <input
                                type="text"
                                value={replyInput}
                                onChange={(e) => setReplyInput(e.target.value)}
                                placeholder={`Reply to ${c.userName || 'commenter'}...`}
                                autoFocus
                                className="flex-1 min-w-0 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500 focus:outline-none"
                              />
                              <button
                                type="submit"
                                disabled={!replyInput.trim()}
                                className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold disabled:opacity-40 cursor-pointer shrink-0"
                              >
                                Reply
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingToComment(null);
                                  setReplyInput('');
                                }}
                                className="px-2 py-1.5 rounded-xl text-[11px] text-slate-400 hover:text-white cursor-pointer shrink-0"
                              >
                                Cancel
                              </button>
                            </form>
                          )}

                        {/* YouTube-Style Curved Threaded Replies */}
                        {Array.isArray(c.replies) && c.replies.length > 0 && (() => {
                          const isThreadExpanded = Boolean(expandedReplyThreads[c._id]);
                          const visibleReplies = isThreadExpanded ? c.replies : c.replies.slice(0, 1);
                          const hiddenReplyCount = c.replies.length - visibleReplies.length;
                          return (
                          <div className="relative mt-2.5 ml-3 pl-5 border-l-2 border-slate-300 dark:border-slate-700 space-y-2.5">
                            {visibleReplies.map((r, rIdx) => {
                              const replyLikes = Array.isArray(r.likes) ? r.likes : [];
                              const replyDislikes = Array.isArray(r.dislikes) ? r.dislikes : [];
                              const isReplyLiked =
                                currentUserId &&
                                replyLikes.some((id) => String(id?._id || id) === String(currentUserId));
                              const isReplyDisliked =
                                currentUserId &&
                                replyDislikes.some((id) => String(id?._id || id) === String(currentUserId));
                              const isOfficialReplier =
                                r.userRole === 'admin' ||
                                r.userRole === 'superadmin' ||
                                r.userRole === 'sector_staff';

                              const replyOwnerId = r.userId?._id || r.userId || '';
                              const canDeleteThisReply = Boolean(
                                currentUserId &&
                                (String(replyOwnerId) === String(currentUserId) ||
                                  isPostAuthor ||
                                  isOfficerOrAdmin)
                              );
                              const canReplyToThisReply = Boolean(currentUserId);
                              const canMessageReplier = Boolean(
                                currentUserId &&
                                replyOwnerId &&
                                String(replyOwnerId) !== String(currentUserId)
                              );
                              const replySheetPayload = {
                                type: 'reply',
                                post,
                                sourcePost,
                                comment: c,
                                reply: r,
                                canDelete: canDeleteThisReply,
                                canReply: canReplyToThisReply,
                                canMessage: canMessageReplier,
                                isLiked: Boolean(isReplyLiked),
                                isDisliked: Boolean(isReplyDisliked),
                                authorId: replyOwnerId,
                                authorName: r.userName || 'Citizen',
                                authorRole: r.userRole || 'user',
                                authorAvatar: r.userAvatar || '',
                                text: r.text || '',
                                createdAt: r.createdAt,
                              };

                              return (
                                <div
                                  key={r._id || rIdx}
                                  {...getLongPressHandlers(replySheetPayload)}
                                  style={{ WebkitTouchCallout: 'none' }}
                                  className="relative flex items-start gap-2 p-2 rounded-xl bg-slate-950/60 border border-slate-800/70 active:scale-[0.99] transition select-none sm:select-text"
                                >
                                  {/* Curved YouTube-style branch connector into reply avatar */}
                                  <span
                                    aria-hidden="true"
                                    className="absolute -left-[22px] -top-2.5 w-5 h-7 border-l-2 border-b-2 border-slate-300 dark:border-slate-700 rounded-bl-xl pointer-events-none"
                                  />
                                  <CircularUserAvatar
                                    src={r.userAvatar}
                                    name={r.userName || 'User'}
                                    sizeClass="w-8 h-8 sm:w-7 sm:h-7 mt-0.5"
                                    textClass="text-[11px]"
                                  />
                                  <div className="flex-1 min-w-0 space-y-0.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-[11px] font-bold text-white">
                                          {r.userName || 'Citizen'}
                                        </span>
                                        {isOfficialReplier && (
                                          <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 bg-sky-500/15 text-sky-400 border border-sky-500/25 rounded-full font-bold">
                                            <HiCheckBadge className="w-2.5 h-2.5" />
                                            {r.userSector ? `Official • ${r.userSector}` : 'Official Reply'}
                                          </span>
                                        )}
                                        <span className="text-[10px] text-slate-400">
                                          • {formatTimeAgo(r.createdAt)}
                                        </span>
                                      </div>

                                      <button
                                        type="button"
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setCommentSheetTarget(replySheetPayload);
                                        }}
                                        aria-label="Reply options"
                                        title="More options"
                                        className="hidden sm:inline-flex items-center justify-center p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition cursor-pointer"
                                      >
                                        <HiEllipsisHorizontal className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <p className="text-[11px] text-slate-200 leading-relaxed break-words">
                                      {r.text}
                                    </p>

                                    <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
                                      <button
                                        type="button"
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleReactReply(post._id, c._id, r._id, 'like');
                                        }}
                                        className={`inline-flex items-center justify-center gap-1 h-5 min-w-[52px] px-1.5 rounded-full border text-[10px] font-semibold transition cursor-pointer tabular-nums ${isReplyLiked
                                          ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                                          : 'border-transparent text-slate-400 hover:text-rose-400'
                                          }`}
                                      >
                                        {isReplyLiked ? (
                                          <HiHeart className="w-3 h-3 text-rose-500 shrink-0" />
                                        ) : (
                                          <HiOutlineHeart className="w-3 h-3 shrink-0" />
                                        )}
                                        <span>Like</span>
                                        <span className={`font-mono text-[9px] ${replyLikes.length > 0 ? 'opacity-90' : 'opacity-45'}`}>
                                          {replyLikes.length}
                                        </span>
                                      </button>

                                      <button
                                        type="button"
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleReactReply(post._id, c._id, r._id, 'dislike');
                                        }}
                                        className={`inline-flex items-center justify-center gap-1 h-5 min-w-[60px] px-1.5 rounded-full border text-[10px] font-semibold transition cursor-pointer tabular-nums ${isReplyDisliked
                                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                          : 'border-transparent text-slate-400 hover:text-amber-400'
                                          }`}
                                      >
                                        {isReplyDisliked ? (
                                          <HiHandThumbDown className="w-3 h-3 text-amber-400 shrink-0" />
                                        ) : (
                                          <HiOutlineHandThumbDown className="w-3 h-3 shrink-0" />
                                        )}
                                        <span>Dislike</span>
                                        <span className={`font-mono text-[9px] ${replyDislikes.length > 0 ? 'opacity-90' : 'opacity-45'}`}>
                                          {replyDislikes.length}
                                        </span>
                                      </button>

                                      {canReplyToThisReply && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setReplyingToComment({
                                              postId: post._id,
                                              commentId: c._id,
                                              userName: r.userName || 'Citizen'
                                            });
                                            setReplyInput(`@${r.userName || 'User'} `);
                                          }}
                                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                                        >
                                          <HiArrowUturnLeft className="w-3 h-3" />
                                          <span>Reply</span>
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                            {c.replies.length > 1 && (
                              <div className="relative pt-0.5">
                                <span
                                  aria-hidden="true"
                                  className="absolute -left-[22px] -top-2 w-5 h-5 border-l-2 border-b-2 border-slate-300 dark:border-slate-700 rounded-bl-xl pointer-events-none"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedReplyThreads((prev) => ({
                                      ...prev,
                                      [c._id]: !prev[c._id],
                                    }))
                                  }
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-indigo-500 dark:text-indigo-400 hover:bg-indigo-500/10 transition cursor-pointer"
                                >
                                  <span>
                                    {isThreadExpanded
                                      ? 'Hide replies'
                                      : `${hiddenReplyCount} more ${hiddenReplyCount === 1 ? 'reply' : 'replies'}`}
                                  </span>
                                  <HiChevronDown
                                    className={`w-3.5 h-3.5 transition-transform ${isThreadExpanded ? 'rotate-180' : ''}`}
                                  />
                                </button>
                              </div>
                            )}
                          </div>
                          );
                        })()}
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

                {/* Sticky Bottom Comment Input */}
                <form
                  onSubmit={(e) => handleAddComment(e, post._id)}
                  className="px-3.5 sm:px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2.5 shrink-0"
                >
                  <CircularUserAvatar
                    src={currentUserAvatar}
                    name={currentUserName}
                    sizeClass="w-8 h-8"
                    textClass="text-xs"
                    ringClass="border border-indigo-500/40 shadow"
                  />
                  <div className="flex-1 flex items-center bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/15 rounded-2xl px-3.5 py-2 transition">
                    <input
                      type="text"
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder={`Write a comment as ${currentUserName}...`}
                      className="flex-1 bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none"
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
              </div>
            </div>
          </div>
        );
      })()}

      {/* Press-and-Hold Selected Image Blurred Overlay & Floating Action Menu */}
      {selectedImageMenu && (() => {
        const imgPost = selectedImageMenu.post;
        const isImgFavorited = imgPost ? savedPostIds.includes(String(imgPost._id)) : false;
        const imgDownloadAllowed = imgPost ? isPostDownloadAllowed(imgPost) : true;
        const canDeleteImgPost = Boolean(
          imgPost &&
          (isSuperAdmin ||
            (currentUserId && String(imgPost.userId) === String(currentUserId)) ||
            (isSectorAdmin && imgPost.sector === userSector))
        );

        return (
          <div
            onClick={() => setSelectedImageMenu(null)}
            className="fixed inset-0 z-[90] bg-slate-950/45 backdrop-blur-md flex items-center justify-center p-4 overscroll-contain animate-fadeIn"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm flex flex-col items-center gap-3"
            >
              {/* Selected Image Preview Card */}
              <div className="w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-200/80 dark:border-slate-700/80 bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100">
                <img
                  src={selectedImageMenu.imageUrl}
                  alt={imgPost?.title || 'Selected media'}
                  className="w-full max-h-[38dvh] object-contain bg-slate-100 dark:bg-slate-950"
                />
                {selectedImageMenu.showInfo && (
                  <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-xs space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white truncate">
                      {imgPost?.title || 'Municipal Media'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {imgPost?.sector || 'Bati City Administration'}
                      {imgPost?.createdAt ? ` • ${formatTimeAgo(imgPost.createdAt)}` : ''}
                    </p>
                  </div>
                )}
              </div>

              {/* WhatsApp/Telegram-Style Floating Action Menu */}
              <div className="w-full max-w-[270px] self-start sm:self-center rounded-2xl bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/80 shadow-2xl py-1.5 overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    const target = imgPost;
                    setSelectedImageMenu(null);
                    if (target) handleShareClick(target);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <HiArrowUturnRight className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>Forward</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const target = imgPost;
                    setSelectedImageMenu(null);
                    if (target) handleShareClick(target);
                    else copyTextToClipboard(selectedImageMenu.imageUrl);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <HiShare className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>Share</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    const target = imgPost;
                    const imgUrl = selectedImageMenu.imageUrl;
                    setSelectedImageMenu(null);
                    if (target) handleCopySpecificPostLink(e, target);
                    else {
                      copyTextToClipboard(imgUrl);
                      showToast('Image link copied!');
                    }
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <HiDocumentDuplicate className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span>Copy</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    const target = imgPost || { title: 'bati-media' };
                    const rawUrl = selectedImageMenu.rawUrl;
                    const idx = selectedImageMenu.index;
                    setSelectedImageMenu(null);
                    if (!imgDownloadAllowed && imgPost) {
                      showToast('Downloads are disabled by the publisher for this media.');
                      return;
                    }
                    handleDownloadMedia(e, target, rawUrl, idx);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <HiArrowDownTray className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Save to Gallery</span>
                </button>

                {imgPost && (
                  <button
                    type="button"
                    onClick={(e) => {
                      const pid = imgPost._id;
                      setSelectedImageMenu(null);
                      toggleSavePost(e, pid);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    <HiBookmark className={`w-4 h-4 shrink-0 ${isImgFavorited ? 'text-amber-400' : 'text-amber-500'}`} />
                    <span>{isImgFavorited ? 'Remove Favorite' : 'Favorite'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setSelectedImageMenu((prev) => (prev ? { ...prev, showInfo: !prev.showInfo } : null))
                  }
                  className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <HiInformationCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>Info</span>
                </button>

                {canDeleteImgPost && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = imgPost;
                      setSelectedImageMenu(null);
                      setLightboxMedia(null);
                      handleArchivePost(target);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-medium flex items-center gap-3 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 border-t border-slate-100 dark:border-slate-800 mt-1 pt-2.5 transition cursor-pointer"
                  >
                    <HiTrash className="w-4 h-4 shrink-0" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};

export default Home;