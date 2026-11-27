// import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
// import { useSelector } from 'react-redux';
// import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
// import {
//   HiArrowLeft,
//   HiMagnifyingGlass,
//   HiPaperAirplane,
//   HiPhoto,
//   HiMicrophone,
//   HiStop,
//   HiVideoCamera,
//   HiXMark,
//   HiCheckBadge,
//   HiChatBubbleLeftRight,
//   HiPlus,
//   HiTrash,
//   HiArrowUturnLeft,
//   HiPencilSquare,
//   HiArrowUturnRight,
//   HiCheck,
//   HiNoSymbol,
//   HiCog6Tooth,
//   HiClock,
//   HiBookmark,
//   HiMapPin,
//   HiClipboardDocument,
//   HiFaceSmile,
//   HiEnvelopeOpen,
//   HiArrowDownTray,
//   HiChevronDown,
//   HiArrowsPointingOut
// } from 'react-icons/hi2';

// const BACKEND_URL = 'http://localhost:5000';

// const EDIT_WINDOW_MS = 15 * 60 * 1000;         // 15 minutes
// const FORWARD_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
// const PRESS_HOLD_MS = 350;                     // Press & hold threshold for menus
// const MIC_HOLD_MS = 220;                       // Press & hold threshold for voice note

// const AUTO_DELETE_OPTIONS = [
//   { value: 'off', label: 'Off (Keep forever)' },
//   { value: '1h', label: '1 Hour' },
//   { value: '24h', label: '24 Hours' },
//   { value: '7d', label: '7 Days' }
// ];

// const REACTION_EMOJIS = ['👍', '❤️', '😂', '🙏', '🔥', '😮'];

// const EMOJI_CATEGORIES = {
//   faces: [
//     '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂',
//     '🙂', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘',
//     '😋', '😛', '😜', '🤪', '🤗', '🤭', '🤫', '🤔',
//     '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄',
//     '😔', '😪', '😴', '😷', '🤒', '🤕', '🥳', '😎',
//     '🤓', '😕', '😟', '🙁', '😮', '😯', '😲', '😳',
//     '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭',
//     '😱', '😖', '😣', '😞', '😓', '😩', '😫', '😡'
//   ],
//   gestures: [
//     '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏',
//     '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆',
//     '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜',
//     '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💪',
//     '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍',
//     '🤎', '💔', '❤️‍🔥', '💕', '💞', '💓', '💗', '💖'
//   ],
//   symbols: [
//     '🔥', '✨', '💫', '⭐', '🌟', '💥', '💯', '✅',
//     '☑️', '❌', '⚠️', '🚫', '💬', '💭', '📢', '📌',
//     '📍', '⏰', '⏳', '📅', '📁', '📄', '📊', '📈',
//     '☕', '🍵', '🍞', '🍎', '🍌', '🌱', '🌿', '🌍',
//     '⚽', '🏆', '🎯', '🎉', '🎊', '🎁', '💡', '🔧'
//   ]
// };

// const isWithinWindow = (createdAt, windowMs) => {
//   if (!createdAt) return false;
//   const ts = new Date(createdAt).getTime();
//   if (Number.isNaN(ts)) return false;
//   return Date.now() - ts <= windowMs;
// };

// const formatRemainingTime = (createdAt, windowMs) => {
//   if (!createdAt) return '';
//   const ts = new Date(createdAt).getTime();
//   if (Number.isNaN(ts)) return '';
//   const remainingMs = Math.max(0, windowMs - (Date.now() - ts));
//   const totalMins = Math.ceil(remainingMs / 60000);
//   if (totalMins >= 60) {
//     const hrs = Math.floor(totalMins / 60);
//     const mins = totalMins % 60;
//     return mins > 0 ? `${hrs}h ${mins}m left` : `${hrs}h left`;
//   }
//   return `${totalMins}m left`;
// };

// const formatExpiresIn = (expiresAt) => {
//   if (!expiresAt) return '';
//   const diffMs = new Date(expiresAt).getTime() - Date.now();
//   if (diffMs <= 0) return 'Expiring';
//   const totalMins = Math.ceil(diffMs / 60000);
//   if (totalMins >= 60) {
//     const hrs = Math.floor(totalMins / 60);
//     const mins = totalMins % 60;
//     return mins > 0 ? `Auto-del ${hrs}h ${mins}m` : `Auto-del ${hrs}h`;
//   }
//   return `Auto-del ${totalMins}m`;
// };

// const resolveMediaUrl = (url = '') => {
//   if (!url) return '';
//   if (
//     url.startsWith('http://') ||
//     url.startsWith('https://') ||
//     url.startsWith('blob:') ||
//     url.startsWith('data:')
//   ) {
//     return url;
//   }
//   const normalized = String(url).replace(/\\/g, '/');
//   return `${BACKEND_URL}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
// };

// const getDownloadFilename = (src = '', type = 'image') => {
//   try {
//     const clean = String(src).split('?')[0].split('#')[0];
//     const lastSeg = clean.substring(clean.lastIndexOf('/') + 1);
//     if (lastSeg && lastSeg.includes('.')) {
//       return lastSeg;
//     }
//   } catch {
//     // fallback below
//   }
//   const ext = type === 'video' ? 'mp4' : 'jpg';
//   return `bati-chat-${type}-${Date.now()}.${ext}`;
// };

// const extractId = (val) => {
//   if (!val) return '';
//   if (typeof val === 'object') {
//     return String(val._id || val.id || val.userId || val._id?.$oid || '');
//   }
//   return String(val).trim();
// };

// const isTempId = (id) => String(id || '').startsWith('temp-');

// const isLeaderRole = (role = '') => {
//   const r = String(role || '').toLowerCase().trim();
//   return (
//     r === 'admin' ||
//     r === 'superadmin' ||
//     r === 'sector_admin' ||
//     r === 'kentiba' ||
//     r === 'poster'
//   );
// };

// const pickFirstString = (...values) => {
//   for (const v of values) {
//     if (typeof v === 'string' && v.trim()) return v.trim();
//   }
//   return '';
// };

// const isGenericFallbackName = (name = '') => {
//   const n = String(name || '').trim().toLowerCase();
//   return (
//     !n ||
//     n === 'account' ||
//     n === 'user' ||
//     n === 'member' ||
//     n.startsWith('account (') ||
//     n.startsWith('member (') ||
//     n.startsWith('user (')
//   );
// };

// const hasRealName = (name = '') => !isGenericFallbackName(name);

// const buildPersonInfo = (raw, fallback = {}) => {
//   const obj = typeof raw === 'object' && raw !== null ? raw : {};
//   const fb = typeof fallback === 'object' && fallback !== null ? fallback : {};
//   const posterObj =
//     typeof obj.poster === 'object' && obj.poster !== null
//       ? obj.poster
//       : typeof fb.poster === 'object' && fb.poster !== null
//         ? fb.poster
//         : {};

//   const id =
//     extractId(raw) ||
//     extractId(fb) ||
//     extractId(obj.userId) ||
//     extractId(fb.userId);

//   const userName = pickFirstString(
//     obj.userName,
//     obj.username,
//     posterObj.userName,
//     posterObj.username,
//     fb.userName,
//     fb.username
//   );

//   const email = pickFirstString(obj.email, posterObj.email, fb.email);

//   const sector = pickFirstString(
//     obj.sector,
//     posterObj.sector,
//     fb.sector,
//     obj.department,
//     posterObj.department,
//     fb.department
//   );

//   const role = pickFirstString(
//     obj.role,
//     posterObj.role,
//     fb.role,
//     sector ? 'admin' : 'user'
//   );

//   const status = pickFirstString(obj.status, posterObj.status, fb.status);

//   const avatar = pickFirstString(
//     obj.profilepic,
//     obj.profilePicture,
//     obj.avatar,
//     obj.photo,
//     obj.image,
//     posterObj.profilepic,
//     posterObj.profilePicture,
//     posterObj.avatar,
//     fb.profilepic,
//     fb.avatar
//   );

//   const rawNameCandidate = pickFirstString(
//     hasRealName(obj.name) ? obj.name : '',
//     hasRealName(obj.fullName) ? obj.fullName : '',
//     hasRealName(posterObj.name) ? posterObj.name : '',
//     hasRealName(posterObj.fullName) ? posterObj.fullName : '',
//     hasRealName(fb.name) ? fb.name : '',
//     hasRealName(fb.fullName) ? fb.fullName : '',
//     userName,
//     email ? email.split('@')[0] : '',
//     sector
//   );

//   const displayName =
//     rawNameCandidate || (id ? `Member (${id.slice(-4)})` : 'Member');

//   const isOnline = Boolean(obj.isOnline ?? fb.isOnline ?? false);
//   const lastSeen = obj.lastSeen || obj.updatedAt || fb.lastSeen || null;

//   return {
//     _id: id,
//     name: displayName,
//     userName,
//     email,
//     role,
//     sector,
//     status,
//     avatar,
//     isOnline,
//     lastSeen
//   };
// };

// const mergeTwoPeople = (primary, secondary) => {
//   if (!primary && !secondary) return null;
//   const a = primary || {};
//   const b = secondary || {};
//   const id = a._id || b._id || '';

//   const bestName = hasRealName(a.name)
//     ? a.name
//     : hasRealName(b.name)
//       ? b.name
//       : a.name || b.name || (id ? `Member (${id.slice(-4)})` : 'Member');

//   return {
//     _id: id,
//     name: bestName,
//     userName: a.userName || b.userName || '',
//     email: a.email || b.email || '',
//     role: isLeaderRole(a.role)
//       ? a.role
//       : isLeaderRole(b.role)
//         ? b.role
//         : a.role || b.role || 'user',
//     sector: a.sector || b.sector || '',
//     status: a.status || b.status || '',
//     avatar: a.avatar || b.avatar || '',
//     isOnline: a.isOnline !== undefined ? Boolean(a.isOnline) : Boolean(b.isOnline),
//     lastSeen: a.lastSeen || b.lastSeen || null
//   };
// };

// const mergePersonWithLookup = (person, lookupMap) => {
//   if (!person) return null;
//   const known = person._id && lookupMap ? lookupMap.get(String(person._id)) : null;
//   if (!known) return person;
//   return mergeTwoPeople(person, known);
// };

// const getOtherParticipant = (conv, currentUserId, lookupMap) => {
//   const meStr = String(currentUserId || '').trim();

//   if (conv?.peer && typeof conv.peer === 'object') {
//     const backendPeer = buildPersonInfo(conv.peer, { sector: conv?.sector || '' });
//     if (backendPeer._id && backendPeer._id !== meStr) {
//       return mergePersonWithLookup(backendPeer, lookupMap);
//     }
//   }

//   const rawList = [
//     ...(Array.isArray(conv?.participants) ? conv.participants : []),
//     ...(Array.isArray(conv?.members) ? conv.members : []),
//     ...(Array.isArray(conv?.users) ? conv.users : [])
//   ];

//   let other = rawList.find((p) => {
//     const pid = extractId(p);
//     return pid && pid !== meStr;
//   });

//   if (!other) {
//     const candidates = [
//       conv?.otherUser,
//       conv?.recipient,
//       conv?.senderId,
//       conv?.recipientId,
//       conv?.lastMessage?.senderId
//     ].filter(Boolean);

//     other = candidates.find((c) => {
//       const cid = extractId(c);
//       return cid && cid !== meStr;
//     });
//   }

//   const built = buildPersonInfo(other, {
//     sector: conv?.sector || ''
//   });

//   return mergePersonWithLookup(built, lookupMap);
// };

// const getConversationUnreadCount = (conv, currentUserId) => {
//   if (!conv) return 0;
//   if (typeof conv.unreadCount === 'number') return Math.max(0, conv.unreadCount);
//   const uid = String(currentUserId || '').trim();
//   if (!uid || !conv.unreadCounts) return 0;
//   if (conv.unreadCounts instanceof Map) {
//     return Math.max(0, Number(conv.unreadCounts.get(uid) || 0));
//   }
//   if (typeof conv.unreadCounts === 'object') {
//     return Math.max(0, Number(conv.unreadCounts[uid] || 0));
//   }
//   return 0;
// };

// const formatListTime = (dateString) => {
//   if (!dateString) return '';
//   const d = new Date(dateString);
//   if (Number.isNaN(d.getTime())) return '';

//   const now = new Date();
//   const sameDay =
//     d.getFullYear() === now.getFullYear() &&
//     d.getMonth() === now.getMonth() &&
//     d.getDate() === now.getDate();

//   if (sameDay) {
//     return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
//   }

//   const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
//   if (diffDays < 7) {
//     return d.toLocaleDateString([], { weekday: 'short' });
//   }

//   return d.toLocaleDateString([], {
//     day: '2-digit',
//     month: '2-digit',
//     year: 'numeric'
//   });
// };

// const formatDateDivider = (dateString) => {
//   if (!dateString) return '';
//   const d = new Date(dateString);
//   if (Number.isNaN(d.getTime())) return '';

//   const now = new Date();
//   const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//   const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
//   const diffDays = Math.round((today - target) / (1000 * 60 * 60 * 24));

//   if (diffDays === 0) return 'Today';
//   if (diffDays === 1) return 'Yesterday';
//   return d.toLocaleDateString([], {
//     month: 'long',
//     day: 'numeric',
//     year: 'numeric'
//   });
// };

// const formatBubbleTime = (dateString) => {
//   if (!dateString) return '';
//   const d = new Date(dateString);
//   if (Number.isNaN(d.getTime())) return '';
//   return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
// };

// const formatDuration = (totalSeconds = 0) => {
//   const mins = Math.floor(totalSeconds / 60);
//   const secs = totalSeconds % 60;
//   return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
// };

// const getPreviewMeta = (conv) => {
//   const last = conv?.lastMessage;
//   if (last && typeof last === 'object') {
//     if (last.text && String(last.text).trim()) {
//       return { text: String(last.text).trim(), type: last.messageType || 'text' };
//     }
//     if (last.messageType === 'image') return { text: 'Photo', type: 'image' };
//     if (last.messageType === 'video') return { text: 'Video', type: 'video' };
//     if (last.messageType === 'audio') return { text: 'Voice message', type: 'audio' };
//   }
//   if (typeof last === 'string' && last.trim()) {
//     return { text: last.trim(), type: 'text' };
//   }
//   return { text: 'No messages yet', type: 'text' };
// };

// const avatarPalette = [
//   'bg-sky-600',
//   'bg-indigo-600',
//   'bg-emerald-600',
//   'bg-amber-600',
//   'bg-rose-600',
//   'bg-violet-600'
// ];

// const getAvatarColor = (label = '') => {
//   let hash = 0;
//   for (let i = 0; i < label.length; i += 1) {
//     hash = label.charCodeAt(i) + ((hash << 5) - hash);
//   }
//   return avatarPalette[Math.abs(hash) % avatarPalette.length];
// };

// const ChatPage = () => {
//   const { currentUser } = useSelector((state) => state.user || {});
//   const currentUserId = extractId(currentUser);
//   const currentUserIsLeader = isLeaderRole(currentUser?.role);
//   const currentUserSector = String(currentUser?.sector || '')
//     .trim()
//     .toLowerCase();

//   const navigate = useNavigate();
//   const { conversationId: paramConvId } = useParams();
//   const [searchParams] = useSearchParams();

//   const queryTargetUserId = searchParams.get('targetUserId') || '';
//   const queryTargetName = searchParams.get('targetName') || '';
//   const queryTargetRole = searchParams.get('targetRole') || '';
//   const queryTargetSector = searchParams.get('targetSector') || '';
//   const queryPostId = searchParams.get('postId') || '';

//   const [conversations, setConversations] = useState([]);
//   const [convFilter, setConvFilter] = useState('all'); // 'all' | 'unread'
//   const [pinnedConvIds, setPinnedConvIds] = useState(() => {
//     if (!currentUserId || typeof window === 'undefined') return [];
//     try {
//       const raw = localStorage.getItem(`chatPinnedConvs_${currentUserId}`);
//       const parsed = raw ? JSON.parse(raw) : [];
//       return Array.isArray(parsed) ? parsed.map(String) : [];
//     } catch {
//       return [];
//     }
//   });
//   const [messageReactions, setMessageReactions] = useState(() => {
//     if (typeof window === 'undefined') return {};
//     try {
//       const raw = localStorage.getItem('chatMessageReactions_v1');
//       return raw && typeof JSON.parse(raw) === 'object' ? JSON.parse(raw) : {};
//     } catch {
//       return {};
//     }
//   });

//   // Press-and-hold / right-click menus & confirmation modals
//   const [activeMenuMsgId, setActiveMenuMsgId] = useState('');
//   const [activeConvMenuKey, setActiveConvMenuKey] = useState('');
//   const [deleteConvTarget, setDeleteConvTarget] = useState(null);
//   const [deletingConv, setDeletingConv] = useState(false);

//   const [copiedMsgId, setCopiedMsgId] = useState('');
//   const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
//   const [emojiCategory, setEmojiCategory] = useState('faces');

//   const [loadingConvs, setLoadingConvs] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');

//   const [activeConvId, setActiveConvId] = useState(paramConvId || '');
//   const [activePeerId, setActivePeerId] = useState(queryTargetUserId || '');
//   const [selectedPeer, setSelectedPeer] = useState(
//     queryTargetUserId
//       ? buildPersonInfo(null, {
//         _id: queryTargetUserId,
//         name: queryTargetName,
//         role: queryTargetRole,
//         sector: queryTargetSector
//       })
//       : null
//   );
//   const [activePostId, setActivePostId] = useState(queryPostId || '');

//   const [messages, setMessages] = useState([]);
//   const [loadingMessages, setLoadingMessages] = useState(false);
//   const [text, setText] = useState('');
//   const [mediaFile, setMediaFile] = useState(null);
//   const [mediaPreviewUrl, setMediaPreviewUrl] = useState('');
//   const [replyTarget, setReplyTarget] = useState(null);
//   const [threadSearchOpen, setThreadSearchOpen] = useState(false);
//   const [threadSearchQuery, setThreadSearchQuery] = useState('');
//   const [starredOnly, setStarredOnly] = useState(false);
//   const [sending, setSending] = useState(false);
//   const [errorBanner, setErrorBanner] = useState('');
//   const [showScrollBottom, setShowScrollBottom] = useState(false);

//   const [autoDeleteDuration, setAutoDeleteDuration] = useState('off');
//   const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
//   const [lightboxMedia, setLightboxMedia] = useState(null);
//   const [downloadingMedia, setDownloadingMedia] = useState(false);

//   const [editingMsgId, setEditingMsgId] = useState('');
//   const [editDraft, setEditDraft] = useState('');
//   const [savingEdit, setSavingEdit] = useState(false);

//   const [deleteModalMsg, setDeleteModalMsg] = useState(null);
//   const [deletingMsg, setDeletingMsg] = useState(false);

//   const [forwardModalMsg, setForwardModalMsg] = useState(null);
//   const [forwardSearch, setForwardSearch] = useState('');
//   const [forwarding, setForwarding] = useState(false);

//   const [isRecording, setIsRecording] = useState(false);
//   const [recordingSeconds, setRecordingSeconds] = useState(0);

//   const [mobilePane, setMobilePane] = useState(
//     paramConvId || queryTargetUserId ? 'thread' : 'list'
//   );

//   const [isNewChatOpen, setIsNewChatOpen] = useState(false);
//   const [directoryContacts, setDirectoryContacts] = useState([]);
//   const [learnedPeers, setLearnedPeers] = useState(() => {
//     if (!currentUserId || typeof window === 'undefined') return {};
//     try {
//       const raw = window.sessionStorage.getItem(`chatLearnedPeers_${currentUserId}`);
//       return raw ? JSON.parse(raw) : {};
//     } catch {
//       return {};
//     }
//   });
//   const [loadingDirectory, setLoadingDirectory] = useState(false);
//   const [directorySearch, setDirectorySearch] = useState('');
//   const [userCreatedSectors, setUserCreatedSectors] = useState([]);

//   const requestSeqRef = useRef(0);
//   const abortControllerRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const textInputRef = useRef(null);
//   const bottomRef = useRef(null);
//   const messagesScrollRef = useRef(null);
//   const messageNodeRefs = useRef({});
//   const conversationsRef = useRef([]);
//   const readConvIdsRef = useRef(new Set());

//   const holdTimerRef = useRef(null);
//   const holdStartPosRef = useRef({ x: 0, y: 0 });
//   const holdOpenedRef = useRef(false);

//   const convHoldTimerRef = useRef(null);
//   const convHoldStartPosRef = useRef({ x: 0, y: 0 });
//   const convHoldOpenedRef = useRef(false);

//   const micHoldTimerRef = useRef(null);
//   const micHoldActiveRef = useRef(false);

//   const mediaRecorderRef = useRef(null);
//   const audioStreamRef = useRef(null);
//   const audioChunksRef = useRef([]);
//   const recordingTimerRef = useRef(null);
//   const discardAudioRef = useRef(false);
//   const sendVoiceAfterStopRef = useRef(false);

//   useEffect(() => {
//     conversationsRef.current = conversations;
//   }, [conversations]);

//   useEffect(() => {
//     if (!activeMenuMsgId) return;
//     const handleDocClick = (e) => {
//       if (e.target.closest('[data-msg-menu-container="true"]')) return;
//       if (e.target.closest('[data-msg-bubble="true"]')) return;
//       setActiveMenuMsgId('');
//     };
//     document.addEventListener('pointerdown', handleDocClick);
//     return () => document.removeEventListener('pointerdown', handleDocClick);
//   }, [activeMenuMsgId]);

//   useEffect(() => {
//     if (!activeConvMenuKey) return;
//     const handleConvOutside = (e) => {
//       if (e.target.closest('[data-conv-menu-container="true"]')) return;
//       if (e.target.closest('[data-conv-row="true"]')) return;
//       setActiveConvMenuKey('');
//     };
//     document.addEventListener('pointerdown', handleConvOutside);
//     return () => document.removeEventListener('pointerdown', handleConvOutside);
//   }, [activeConvMenuKey]);

//   useEffect(() => {
//     if (!emojiPickerOpen) return;
//     const handleEmojiOutside = (e) => {
//       if (e.target.closest('[data-emoji-picker-box="true"]')) return;
//       if (e.target.closest('[data-emoji-toggle-btn="true"]')) return;
//       setEmojiPickerOpen(false);
//     };
//     document.addEventListener('pointerdown', handleEmojiOutside);
//     return () => document.removeEventListener('pointerdown', handleEmojiOutside);
//   }, [emojiPickerOpen]);

//   const clearHoldTimer = useCallback(() => {
//     if (holdTimerRef.current) {
//       clearTimeout(holdTimerRef.current);
//       holdTimerRef.current = null;
//     }
//   }, []);

//   const clearConvHoldTimer = useCallback(() => {
//     if (convHoldTimerRef.current) {
//       clearTimeout(convHoldTimerRef.current);
//       convHoldTimerRef.current = null;
//     }
//   }, []);

//   const clearMicHoldTimer = useCallback(() => {
//     if (micHoldTimerRef.current) {
//       clearTimeout(micHoldTimerRef.current);
//       micHoldTimerRef.current = null;
//     }
//   }, []);

//   useEffect(() => {
//     return () => {
//       clearHoldTimer();
//       clearConvHoldTimer();
//       clearMicHoldTimer();
//     };
//   }, [clearHoldTimer, clearConvHoldTimer, clearMicHoldTimer]);

//   const handleBubblePointerDown = (e, msgId, isDeleted) => {
//     if (isDeleted || !msgId || isTempId(msgId)) return;
//     if (e.target.closest('button, audio, video, img, textarea, a')) return;

//     holdOpenedRef.current = false;
//     holdStartPosRef.current = { x: e.clientX, y: e.clientY };
//     clearHoldTimer();

//     holdTimerRef.current = setTimeout(() => {
//       holdOpenedRef.current = true;
//       setActiveConvMenuKey('');
//       setActiveMenuMsgId(String(msgId));
//     }, PRESS_HOLD_MS);
//   };

//   const handleBubblePointerMove = (e) => {
//     if (!holdTimerRef.current) return;
//     const dx = Math.abs(e.clientX - holdStartPosRef.current.x);
//     const dy = Math.abs(e.clientY - holdStartPosRef.current.y);
//     if (dx > 8 || dy > 8) {
//       clearHoldTimer();
//     }
//   };

//   const handleBubblePointerUpOrCancel = () => {
//     clearHoldTimer();
//   };

//   const handleBubbleClick = (e, msgId, isDeleted) => {
//     if (isDeleted || !msgId || isTempId(msgId)) return;
//     if (e.target.closest('button, audio, video, img, textarea, a')) return;
//     if (holdOpenedRef.current) {
//       holdOpenedRef.current = false;
//       return;
//     }
//     setActiveMenuMsgId((prev) => (prev === String(msgId) ? '' : String(msgId)));
//   };

//   const handleConvPointerDown = (e, rowKey) => {
//     if (!rowKey || e.button === 2) return;
//     convHoldOpenedRef.current = false;
//     convHoldStartPosRef.current = { x: e.clientX, y: e.clientY };
//     clearConvHoldTimer();

//     convHoldTimerRef.current = setTimeout(() => {
//       convHoldOpenedRef.current = true;
//       setActiveMenuMsgId('');
//       setActiveConvMenuKey(String(rowKey));
//     }, PRESS_HOLD_MS);
//   };

//   const handleConvPointerMove = (e) => {
//     if (!convHoldTimerRef.current) return;
//     const dx = Math.abs(e.clientX - convHoldStartPosRef.current.x);
//     const dy = Math.abs(e.clientY - convHoldStartPosRef.current.y);
//     if (dx > 8 || dy > 8) {
//       clearConvHoldTimer();
//     }
//   };

//   const handleConvPointerUpOrCancel = () => {
//     clearConvHoldTimer();
//   };

//   const handleConvContextMenu = (e, rowKey) => {
//     e.preventDefault();
//     clearConvHoldTimer();
//     convHoldOpenedRef.current = true;
//     setActiveMenuMsgId('');
//     setActiveConvMenuKey(String(rowKey));
//   };

//   const handleDownloadLightboxMedia = async () => {
//     if (!lightboxMedia?.src || downloadingMedia) return;
//     const { src, type = 'image' } = lightboxMedia;
//     const filename = getDownloadFilename(src, type);

//     try {
//       setDownloadingMedia(true);
//       const response = await fetch(src);
//       if (!response.ok) throw new Error('Fetch failed');
//       const blob = await response.blob();
//       const blobUrl = URL.createObjectURL(blob);
//       const link = document.createElement('a');
//       link.href = blobUrl;
//       link.download = filename;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
//     } catch {
//       const link = document.createElement('a');
//       link.href = src;
//       link.download = filename;
//       link.target = '_blank';
//       link.rel = 'noopener noreferrer';
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//     } finally {
//       setDownloadingMedia(false);
//     }
//   };

//   const scrollToMessage = (msgId) => {
//     if (!msgId) return;
//     const el = messageNodeRefs.current[String(msgId)];
//     if (el && typeof el.scrollIntoView === 'function') {
//       el.scrollIntoView({ behavior: 'smooth', block: 'center' });
//     }
//   };

//   const handleMessagesScroll = () => {
//     const el = messagesScrollRef.current;
//     if (!el) return;
//     const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
//     setShowScrollBottom(distanceFromBottom > 160);
//   };

//   useEffect(() => {
//     if (!currentUserId || typeof window === 'undefined') return;
//     try {
//       const raw = localStorage.getItem(`chatPinnedConvs_${currentUserId}`);
//       const parsed = raw ? JSON.parse(raw) : [];
//       setPinnedConvIds(Array.isArray(parsed) ? parsed.map(String) : []);
//     } catch {
//       // ignore
//     }
//   }, [currentUserId]);

//   useEffect(() => {
//     if (!currentUserId || typeof window === 'undefined') return;
//     try {
//       localStorage.setItem(
//         `chatPinnedConvs_${currentUserId}`,
//         JSON.stringify(pinnedConvIds)
//       );
//     } catch {
//       // ignore
//     }
//   }, [currentUserId, pinnedConvIds]);

//   useEffect(() => {
//     if (typeof window === 'undefined') return;
//     try {
//       localStorage.setItem(
//         'chatMessageReactions_v1',
//         JSON.stringify(messageReactions)
//       );
//     } catch {
//       // ignore
//     }
//   }, [messageReactions]);

//   const handleCopyMessage = async (msg) => {
//     const content = String(msg?.text || '').trim();
//     if (!content) return;
//     try {
//       if (navigator?.clipboard?.writeText) {
//         await navigator.clipboard.writeText(content);
//       } else {
//         const area = document.createElement('textarea');
//         area.value = content;
//         document.body.appendChild(area);
//         area.select();
//         document.execCommand('copy');
//         document.body.removeChild(area);
//       }
//       setCopiedMsgId(String(msg._id));
//       setTimeout(() => {
//         setCopiedMsgId('');
//         setActiveMenuMsgId('');
//       }, 900);
//     } catch {
//       setErrorBanner('Unable to copy text to clipboard.');
//     }
//   };

//   // Append emoji without forcing keyboard resize or layout bounce on mobile
//   const handleInsertEmoji = (emoji) => {
//     setText((prev) => `${prev}${emoji}`);
//   };

//   const handleToggleReaction = (msgId, emoji) => {
//     if (!msgId || !emoji || !currentUserId) return;
//     const mid = String(msgId);
//     const uid = String(currentUserId);
//     setMessageReactions((prev) => {
//       const currentForMsg = { ...(prev[mid] || {}) };
//       const usersForEmoji = Array.isArray(currentForMsg[emoji])
//         ? [...currentForMsg[emoji]]
//         : [];
//       const idx = usersForEmoji.indexOf(uid);
//       if (idx >= 0) {
//         usersForEmoji.splice(idx, 1);
//       } else {
//         usersForEmoji.push(uid);
//       }
//       if (usersForEmoji.length === 0) {
//         delete currentForMsg[emoji];
//       } else {
//         currentForMsg[emoji] = usersForEmoji;
//       }
//       return {
//         ...prev,
//         [mid]: currentForMsg
//       };
//     });
//     setActiveMenuMsgId('');
//   };

//   useEffect(() => {
//     if (!mediaFile) {
//       setMediaPreviewUrl('');
//       return;
//     }
//     const objUrl = URL.createObjectURL(mediaFile);
//     setMediaPreviewUrl(objUrl);
//     return () => URL.revokeObjectURL(objUrl);
//   }, [mediaFile]);

//   const syncGlobalUnreadBadge = useCallback(
//     (convList, explicitTotal = null) => {
//       if (!currentUserId || typeof window === 'undefined') return;
//       const total =
//         typeof explicitTotal === 'number'
//           ? Math.max(0, explicitTotal)
//           : (convList || []).reduce(
//             (acc, c) => acc + getConversationUnreadCount(c, currentUserId),
//             0
//           );
//       try {
//         localStorage.setItem(`chatUnreadCount_${currentUserId}`, String(total));
//       } catch {
//         // ignore storage error
//       }
//       window.dispatchEvent(
//         new CustomEvent('chat:unread:updated', {
//           detail: { userId: currentUserId, totalUnreadCount: total }
//         })
//       );
//     },
//     [currentUserId]
//   );

//   const markConversationReadRemote = useCallback(
//     async (convId) => {
//       if (!currentUserId || !convId) return;
//       const cidStr = String(convId);
//       readConvIdsRef.current.add(cidStr);

//       let nextTotalFromState = 0;

//       setConversations((prev) => {
//         const updated = prev.map((c) => {
//           const isTarget =
//             String(c._id) === cidStr || readConvIdsRef.current.has(String(c._id));
//           return isTarget
//             ? {
//               ...c,
//               unreadCount: 0,
//               unreadCounts: {
//                 ...(c.unreadCounts && typeof c.unreadCounts === 'object'
//                   ? c.unreadCounts
//                   : {}),
//                 [String(currentUserId)]: 0
//               }
//             }
//             : c;
//         });

//         nextTotalFromState = updated.reduce(
//           (acc, c) => acc + getConversationUnreadCount(c, currentUserId),
//           0
//         );
//         syncGlobalUnreadBadge(updated, nextTotalFromState);
//         return updated;
//       });

//       try {
//         const res = await fetch('/baseApi/ChatRouter/mark-read', {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           credentials: 'include',
//           keepalive: true,
//           body: JSON.stringify({
//             userId: currentUserId,
//             conversationId: cidStr
//           })
//         });
//         const data = await res.json().catch(() => ({}));
//         if (res.ok && typeof data.totalUnreadCount === 'number') {
//           const finalCount = Math.min(nextTotalFromState, data.totalUnreadCount);
//           syncGlobalUnreadBadge(null, finalCount);
//         }
//       } catch {
//         // ignore transient error
//       }
//     },
//     [currentUserId, syncGlobalUnreadBadge]
//   );

//   const loadConversations = useCallback(
//     async (silent = false) => {
//       if (!currentUserId) return;
//       try {
//         if (!silent) setLoadingConvs(true);
//         const res = await fetch(
//           `/baseApi/ChatRouter/conversations?userId=${encodeURIComponent(currentUserId)}`,
//           { credentials: 'include' }
//         );
//         const data = await res.json().catch(() => ({}));
//         if (res.ok && Array.isArray(data.conversations)) {
//           const prevById = new Map(
//             (conversationsRef.current || []).map((c) => [String(c._id), c])
//           );

//           const normalized = data.conversations.map((incomingConv) => {
//             const cid = String(incomingConv._id);
//             const prevConv = prevById.get(cid);
//             const incomingPeer = incomingConv.peer
//               ? buildPersonInfo(incomingConv.peer)
//               : null;
//             const prevPeer = prevConv?.peer
//               ? buildPersonInfo(prevConv.peer)
//               : null;
//             const mergedPeer =
//               incomingPeer || prevPeer
//                 ? mergeTwoPeople(incomingPeer, prevPeer)
//                 : null;

//             if (
//               mergedPeer?._id &&
//               mergedPeer._id !== currentUserId &&
//               hasRealName(mergedPeer.name)
//             ) {
//               recordLearnedPeer(mergedPeer);
//             }

//             (incomingConv.participants || []).forEach((p) => {
//               const info = buildPersonInfo(p);
//               if (info._id && info._id !== currentUserId && hasRealName(info.name)) {
//                 recordLearnedPeer(info);
//               }
//             });

//             const isReadOrOpen =
//               (activeConvId && cid === String(activeConvId)) ||
//               readConvIdsRef.current.has(cid);
//             const unreadCount = isReadOrOpen
//               ? 0
//               : getConversationUnreadCount(incomingConv, currentUserId);

//             return {
//               ...prevConv,
//               ...incomingConv,
//               unreadCount,
//               peer: mergedPeer || incomingConv.peer || prevConv?.peer || null
//             };
//           });

//           setConversations(normalized);
//           const computedTotal = normalized.reduce(
//             (acc, c) => acc + getConversationUnreadCount(c, currentUserId),
//             0
//           );
//           syncGlobalUnreadBadge(normalized, computedTotal);
//         }
//       } catch {
//         // keep current list on transient error
//       } finally {
//         if (!silent) setLoadingConvs(false);
//       }
//     },
//     [currentUserId, activeConvId, syncGlobalUnreadBadge] // eslint-disable-line react-hooks/exhaustive-deps
//   );

//   const handleMarkUnread = async (conv) => {
//     setActiveConvMenuKey('');
//     if (!currentUserId || !conv?._id) return;
//     const cidStr = String(conv._id);
//     readConvIdsRef.current.delete(cidStr);
//     try {
//       await fetch('/baseApi/ChatRouter/mark-unread', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({ userId: currentUserId, conversationId: cidStr })
//       });
//       await loadConversations(true);
//     } catch {
//       // ignore
//     }
//   };

//   const requestDeleteConversation = (conv, peer) => {
//     setActiveConvMenuKey('');
//     if (!conv?._id) return;
//     setDeleteConvTarget({
//       conv,
//       peerName: peer?.name || 'this conversation'
//     });
//   };

//   const handleConfirmDeleteConversation = async () => {
//     const targetConv = deleteConvTarget?.conv;
//     if (!targetConv?._id || !currentUserId || deletingConv) return;
//     const cid = String(targetConv._id);

//     setDeletingConv(true);
//     setErrorBanner('');
//     setConversations((prev) => prev.filter((c) => String(c._id) !== cid));

//     if (String(activeConvId) === cid) {
//       setActiveConvId('');
//       setActivePeerId('');
//       setSelectedPeer(null);
//       setMessages([]);
//       setMobilePane('list');
//       navigate('/chat', { replace: true });
//     }

//     try {
//       const res = await fetch(
//         `/baseApi/ChatRouter/conversations/${cid}?userId=${encodeURIComponent(
//           currentUserId
//         )}`,
//         {
//           method: 'DELETE',
//           headers: { 'Content-Type': 'application/json' },
//           credentials: 'include',
//           body: JSON.stringify({ userId: currentUserId })
//         }
//       );
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         await loadConversations(true);
//         setErrorBanner(data.message || 'Unable to delete conversation.');
//       }
//       setDeleteConvTarget(null);
//     } catch {
//       await loadConversations(true);
//       setErrorBanner('Network error while deleting conversation.');
//       setDeleteConvTarget(null);
//     } finally {
//       setDeletingConv(false);
//     }
//   };

//   useEffect(() => {
//     if (!currentUserId || typeof window === 'undefined') return;
//     try {
//       const raw = window.sessionStorage.getItem(`chatLearnedPeers_${currentUserId}`);
//       if (raw) {
//         const parsed = JSON.parse(raw);
//         if (parsed && typeof parsed === 'object') {
//           setLearnedPeers((prev) => {
//             const merged = { ...prev };
//             Object.values(parsed).forEach((item) => {
//               if (item?._id) {
//                 merged[String(item._id)] = mergeTwoPeople(
//                   merged[String(item._id)],
//                   item
//                 );
//               }
//             });
//             return merged;
//           });
//         }
//       }
//     } catch {
//       // ignore storage errors
//     }
//   }, [currentUserId]);

//   useEffect(() => {
//     if (!currentUserId || typeof window === 'undefined') return;
//     try {
//       window.sessionStorage.setItem(
//         `chatLearnedPeers_${currentUserId}`,
//         JSON.stringify(learnedPeers)
//       );
//     } catch {
//       // ignore storage errors
//     }
//   }, [currentUserId, learnedPeers]);

//   const recordLearnedPeer = useCallback((person) => {
//     if (!person || !person._id) return;
//     const pid = String(person._id);
//     setLearnedPeers((prev) => {
//       const existing = prev[pid] || null;
//       const merged = mergeTwoPeople(person, existing);
//       if (!merged) return prev;

//       if (
//         existing &&
//         existing.name === merged.name &&
//         existing.userName === merged.userName &&
//         existing.email === merged.email &&
//         existing.role === merged.role &&
//         existing.sector === merged.sector &&
//         existing.status === merged.status &&
//         existing.avatar === merged.avatar &&
//         existing.isOnline === merged.isOnline
//       ) {
//         return prev;
//       }

//       return {
//         ...prev,
//         [pid]: merged
//       };
//     });
//   }, []);

//   const upsertConversationInState = useCallback(
//     (incomingConv) => {
//       if (!incomingConv?._id) return;
//       const cid = String(incomingConv._id);
//       setConversations((prev) => {
//         const existing = prev.find((c) => String(c._id) === cid);
//         const mergedPeer = mergeTwoPeople(
//           incomingConv.peer ? buildPersonInfo(incomingConv.peer) : null,
//           existing?.peer ? buildPersonInfo(existing.peer) : null
//         );
//         if (mergedPeer?._id && mergedPeer._id !== currentUserId && hasRealName(mergedPeer.name)) {
//           recordLearnedPeer(mergedPeer);
//         }

//         const isReadOrOpen =
//           (activeConvId && String(activeConvId) === cid) ||
//           readConvIdsRef.current.has(cid);

//         const mergedConv = {
//           ...existing,
//           ...incomingConv,
//           unreadCount: isReadOrOpen
//             ? 0
//             : Number(incomingConv.unreadCount ?? existing?.unreadCount ?? 0),
//           peer: mergedPeer || incomingConv.peer || existing?.peer || null
//         };

//         const withoutCurrent = prev.filter((c) => String(c._id) !== cid);
//         const nextList = [mergedConv, ...withoutCurrent].sort(
//           (a, b) =>
//             new Date(b.lastMessage?.createdAt || b.updatedAt || 0) -
//             new Date(a.lastMessage?.createdAt || a.updatedAt || 0)
//         );
//         syncGlobalUnreadBadge(nextList);
//         return nextList;
//       });
//     },
//     [currentUserId, activeConvId, recordLearnedPeer, syncGlobalUnreadBadge]
//   );

//   const contactsById = useMemo(() => {
//     const map = new Map();
//     directoryContacts.forEach((c) => {
//       if (c?._id) {
//         map.set(String(c._id), c);
//       }
//     });
//     Object.values(learnedPeers).forEach((lp) => {
//       if (lp?._id) {
//         const existing = map.get(String(lp._id));
//         map.set(String(lp._id), mergeTwoPeople(lp, existing));
//       }
//     });
//     return map;
//   }, [directoryContacts, learnedPeers]);

//   const handleTogglePinConversation = useCallback(
//     (conv) => {
//       setActiveConvMenuKey('');
//       const key = String(
//         conv?._id || getOtherParticipant(conv, currentUserId, contactsById)?._id || ''
//       );
//       if (!key) return;
//       setPinnedConvIds((prev) =>
//         prev.includes(key) ? prev.filter((id) => id !== key) : [key, ...prev]
//       );
//     },
//     [currentUserId, contactsById]
//   );

//   const resolvedSelectedPeer = useMemo(() => {
//     return mergePersonWithLookup(selectedPeer, contactsById);
//   }, [selectedPeer, contactsById]);

//   useEffect(() => {
//     if (resolvedSelectedPeer?._id) {
//       recordLearnedPeer(resolvedSelectedPeer);
//     }
//   }, [resolvedSelectedPeer, recordLearnedPeer]);

//   const openPicker = useCallback((acceptStr, captureMode = null) => {
//     if (!fileInputRef.current) return;
//     fileInputRef.current.accept = acceptStr;
//     if (captureMode) {
//       fileInputRef.current.setAttribute('capture', captureMode);
//     } else {
//       fileInputRef.current.removeAttribute('capture');
//     }
//     fileInputRef.current.value = '';
//     fileInputRef.current.click();
//   }, []);

//   const stopRecordingCleanup = useCallback(() => {
//     if (recordingTimerRef.current) {
//       clearInterval(recordingTimerRef.current);
//       recordingTimerRef.current = null;
//     }
//     if (audioStreamRef.current) {
//       audioStreamRef.current.getTracks().forEach((track) => track.stop());
//       audioStreamRef.current = null;
//     }
//     mediaRecorderRef.current = null;
//     setIsRecording(false);
//     setRecordingSeconds(0);
//   }, []);

//   useEffect(() => {
//     return () => {
//       discardAudioRef.current = true;
//       sendVoiceAfterStopRef.current = false;
//       if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
//         try {
//           mediaRecorderRef.current.stop();
//         } catch {
//           // ignore
//         }
//       }
//       stopRecordingCleanup();
//     };
//   }, [stopRecordingCleanup]);

//   const sendDirectMediaFile = useCallback(
//     async (fileToSend) => {
//       if (!fileToSend || !currentUserId) return;
//       const peerId = activePeerId || extractId(resolvedSelectedPeer) || '';
//       if (!peerId) {
//         setMediaFile(fileToSend);
//         return;
//       }

//       const tempId = `temp-${Date.now()}`;
//       const inferredType = fileToSend.type.startsWith('video/')
//         ? 'video'
//         : fileToSend.type.startsWith('audio/')
//           ? 'audio'
//           : 'image';
//       const optimisticUrl = URL.createObjectURL(fileToSend);

//       setMessages((prev) => [
//         ...prev,
//         {
//           _id: tempId,
//           senderId: currentUserId,
//           recipientId: peerId,
//           text: '',
//           messageType: inferredType,
//           mediaUrl: optimisticUrl,
//           createdAt: new Date().toISOString()
//         }
//       ]);

//       try {
//         setSending(true);
//         const formData = new FormData();
//         formData.append('senderId', String(currentUserId));
//         formData.append('recipientId', String(peerId));
//         formData.append('receiverId', String(peerId));
//         formData.append('text', '');
//         formData.append('autoDeleteDuration', autoDeleteDuration);
//         if (activeConvId) formData.append('conversationId', String(activeConvId));
//         if (activePostId) formData.append('postId', String(activePostId));
//         formData.append('media', fileToSend);

//         const res = await fetch('/baseApi/ChatRouter/send', {
//           method: 'POST',
//           body: formData,
//           credentials: 'include'
//         });
//         const data = await res.json().catch(() => ({}));
//         if (!res.ok) {
//           setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
//           setErrorBanner(data.message || 'Failed to send voice message.');
//           return;
//         }
//         if (data.conversation) {
//           upsertConversationInState({ ...data.conversation, unreadCount: 0 });
//         }
//         if (data.conversation?._id && !activeConvId) {
//           const newCid = String(data.conversation._id);
//           readConvIdsRef.current.add(newCid);
//           setActiveConvId(newCid);
//           navigate(`/chat/${newCid}`, { replace: true });
//         }
//         if (data.message) {
//           setMessages((prev) =>
//             prev.map((m) => (String(m._id) === tempId ? data.message : m))
//           );
//         }
//         loadConversations(true);
//       } catch (err) {
//         setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
//         setErrorBanner(err.message || 'Error sending voice note.');
//       } finally {
//         URL.revokeObjectURL(optimisticUrl);
//         setSending(false);
//       }
//     },
//     [
//       currentUserId,
//       activePeerId,
//       resolvedSelectedPeer,
//       autoDeleteDuration,
//       activeConvId,
//       activePostId,
//       upsertConversationInState,
//       navigate,
//       loadConversations
//     ]
//   );

//   const startVoiceRecording = async () => {
//     if (isRecording) return;
//     setErrorBanner('');
//     setEmojiPickerOpen(false);
//     discardAudioRef.current = false;
//     sendVoiceAfterStopRef.current = false;

//     const isSecureContext =
//       typeof window !== 'undefined' &&
//       (window.isSecureContext ||
//         window.location.hostname === 'localhost' ||
//         window.location.hostname === '127.0.0.1');

//     const hasMediaDevices =
//       typeof navigator !== 'undefined' &&
//       navigator.mediaDevices &&
//       typeof navigator.mediaDevices.getUserMedia === 'function';

//     const hasRecorder =
//       typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined';

//     if (!isSecureContext || !hasMediaDevices || !hasRecorder) {
//       setErrorBanner(
//         !isSecureContext
//           ? 'Browser blocks live mic on HTTP LAN links. Opening phone voice recorder...'
//           : 'Opening device audio recorder...'
//       );
//       openPicker('audio/*', 'user');
//       return;
//     }

//     try {
//       let stream = null;
//       try {
//         stream = await navigator.mediaDevices.getUserMedia({
//           audio: {
//             echoCancellation: true,
//             noiseSuppression: true
//           }
//         });
//       } catch {
//         stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//       }

//       audioStreamRef.current = stream;
//       audioChunksRef.current = [];

//       const candidates = [
//         'audio/webm;codecs=opus',
//         'audio/webm',
//         'audio/ogg;codecs=opus',
//         'audio/ogg',
//         'audio/mp4'
//       ];
//       const supportedMime =
//         typeof MediaRecorder.isTypeSupported === 'function'
//           ? candidates.find((m) => MediaRecorder.isTypeSupported(m)) || ''
//           : '';

//       const recorder = supportedMime
//         ? new MediaRecorder(stream, { mimeType: supportedMime })
//         : new MediaRecorder(stream);

//       mediaRecorderRef.current = recorder;

//       recorder.ondataavailable = (event) => {
//         if (event.data && event.data.size > 0) {
//           audioChunksRef.current.push(event.data);
//         }
//       };

//       recorder.onerror = () => {
//         stopRecordingCleanup();
//         setErrorBanner('Microphone recording failed. Opening audio picker...');
//         openPicker('audio/*', 'user');
//       };

//       recorder.onstop = () => {
//         const shouldSendNow = sendVoiceAfterStopRef.current;
//         sendVoiceAfterStopRef.current = false;

//         if (discardAudioRef.current) {
//           audioChunksRef.current = [];
//           discardAudioRef.current = false;
//           stopRecordingCleanup();
//           return;
//         }
//         if (typeof recorder.requestData === 'function') {
//           try {
//             recorder.requestData();
//           } catch {
//             // ignore
//           }
//         }
//         const blobType = recorder.mimeType || supportedMime || 'audio/webm';
//         const blob = new Blob(audioChunksRef.current, { type: blobType });
//         if (blob.size > 0) {
//           const ext = blobType.includes('ogg')
//             ? 'ogg'
//             : blobType.includes('mp4') || blobType.includes('mpeg')
//               ? 'm4a'
//               : 'webm';
//           const file = new File([blob], `voice-note-${Date.now()}.${ext}`, {
//             type: blobType
//           });
//           if (shouldSendNow) {
//             sendDirectMediaFile(file);
//           } else {
//             setMediaFile(file);
//           }
//         } else {
//           setErrorBanner(
//             'Hold the mic button slightly longer while speaking to capture audio.'
//           );
//         }
//         stopRecordingCleanup();
//       };

//       recorder.start(150);
//       setIsRecording(true);
//       setRecordingSeconds(0);

//       recordingTimerRef.current = setInterval(() => {
//         setRecordingSeconds((prev) => prev + 1);
//       }, 1000);
//     } catch (err) {
//       stopRecordingCleanup();
//       const name = err?.name || '';
//       if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
//         setErrorBanner(
//           'Microphone permission blocked. Opening phone audio recorder instead...'
//         );
//       } else {
//         setErrorBanner('Opening device audio recorder...');
//       }
//       openPicker('audio/*', 'user');
//     }
//   };

//   const stopVoiceRecording = (discard = false, sendImmediately = false) => {
//     discardAudioRef.current = Boolean(discard);
//     sendVoiceAfterStopRef.current = !discard && Boolean(sendImmediately);
//     const recorder = mediaRecorderRef.current;
//     if (recorder && recorder.state !== 'inactive') {
//       try {
//         if (typeof recorder.requestData === 'function') {
//           recorder.requestData();
//         }
//         recorder.stop();
//       } catch {
//         stopRecordingCleanup();
//       }
//     } else {
//       stopRecordingCleanup();
//     }
//   };

//   const handleMicPointerDown = (e) => {
//     if (e.button && e.button !== 0) return;
//     micHoldActiveRef.current = false;
//     clearMicHoldTimer();
//     micHoldTimerRef.current = setTimeout(() => {
//       micHoldActiveRef.current = true;
//       startVoiceRecording();
//     }, MIC_HOLD_MS);
//   };

//   const handleMicPointerUp = () => {
//     clearMicHoldTimer();
//     if (micHoldActiveRef.current) {
//       micHoldActiveRef.current = false;
//       if (isRecording) {
//         stopVoiceRecording(false, true);
//       }
//     } else if (!isRecording) {
//       startVoiceRecording();
//     }
//   };

//   const handleMicPointerCancel = () => {
//     clearMicHoldTimer();
//     if (micHoldActiveRef.current) {
//       micHoldActiveRef.current = false;
//       if (isRecording) {
//         stopVoiceRecording(true, false);
//       }
//     }
//   };

//   useEffect(() => {
//     if (!currentUserId) return;
//     const sendPulse = () => {
//       if (document.visibilityState !== 'visible') return;
//       fetch('/baseApi/ChatRouter/heartbeat', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         keepalive: true,
//         body: JSON.stringify({ userId: currentUserId })
//       }).catch(() => { });
//     };
//     sendPulse();
//     const timer = setInterval(sendPulse, 30000);
//     return () => clearInterval(timer);
//   }, [currentUserId]);

//   const syncContactsDirectory = useCallback(async () => {
//     if (!currentUserId) return;
//     try {
//       setLoadingDirectory(true);
//       const map = new Map();
//       const ownedSectors = new Set();
//       if (currentUserSector) ownedSectors.add(currentUserSector);

//       const addContact = (raw, extra = {}) => {
//         const info = buildPersonInfo(raw, extra);
//         if (!info._id || info._id === currentUserId) return;
//         const existing = map.get(info._id) || null;
//         map.set(info._id, mergeTwoPeople(info, existing));
//       };

//       const userEndpoints = [
//         '/baseApi/UserRouter/getusers',
//         '/baseApi/UserRouter/all',
//         '/baseApi/UserRouter/users'
//       ];
//       for (const ep of userEndpoints) {
//         try {
//           const uRes = await fetch(ep, { credentials: 'include' });
//           if (uRes.ok) {
//             const uData = await uRes.json().catch(() => ({}));
//             const list = Array.isArray(uData.users)
//               ? uData.users
//               : Array.isArray(uData.data)
//                 ? uData.data
//                 : Array.isArray(uData)
//                   ? uData
//                   : [];
//             list.forEach((u) => addContact(u));
//             if (list.length > 0) break;
//           }
//         } catch {
//           // ignore optional endpoint
//         }
//       }

//       const pRes = await fetch('/baseApi/PostRouter/getall', {
//         credentials: 'include'
//       });
//       const pData = await pRes.json().catch(() => ({}));
//       const postArr = Array.isArray(pData.posts)
//         ? pData.posts
//         : Array.isArray(pData.data)
//           ? pData.data
//           : Array.isArray(pData)
//             ? pData
//             : [];

//       postArr.forEach((p) => {
//         const posterObj =
//           typeof p.poster === 'object' && p.poster !== null ? p.poster : {};
//         const authorObj =
//           typeof p.userId === 'object' && p.userId !== null ? p.userId : null;
//         const aid = extractId(p.userId || authorObj || posterObj);
//         const postSector = pickFirstString(
//           p.sector,
//           posterObj.sector,
//           authorObj?.sector
//         );

//         if (aid && aid === currentUserId && postSector) {
//           ownedSectors.add(postSector.toLowerCase());
//         }

//         if (aid && aid !== currentUserId) {
//           addContact(authorObj || aid, {
//             name: pickFirstString(
//               posterObj.name,
//               authorObj?.name,
//               posterObj.userName,
//               authorObj?.userName,
//               postSector
//             ),
//             userName: pickFirstString(posterObj.userName, authorObj?.userName),
//             email: pickFirstString(posterObj.email, authorObj?.email),
//             role: pickFirstString(posterObj.role, authorObj?.role, 'admin'),
//             sector: postSector,
//             avatar: pickFirstString(
//               authorObj?.profilepic,
//               posterObj.profilepic,
//               posterObj.avatar
//             ),
//             poster: posterObj
//           });
//         }

//         (p.comments || []).forEach((c) => {
//           const cObj =
//             typeof c.userId === 'object' && c.userId !== null ? c.userId : null;
//           const cid = extractId(cObj || c.userId);
//           if (cid && cid !== currentUserId) {
//             addContact(cObj || cid, {
//               name: pickFirstString(cObj?.userName, c.userName, cObj?.name),
//               userName: pickFirstString(cObj?.userName, c.userName),
//               email: pickFirstString(cObj?.email, c.email),
//               role: pickFirstString(cObj?.role, c.userRole, 'user'),
//               sector: pickFirstString(cObj?.sector, c.sector),
//               avatar: pickFirstString(cObj?.profilepic)
//             });
//           }
//         });
//       });

//       conversationsRef.current.forEach((conv) => {
//         const peer = getOtherParticipant(conv, currentUserId, map);
//         addContact(peer);
//       });

//       setUserCreatedSectors(Array.from(ownedSectors));
//       setDirectoryContacts(Array.from(map.values()));
//     } catch {
//       // keep current directory
//     } finally {
//       setLoadingDirectory(false);
//     }
//   }, [currentUserId, currentUserSector]);

//   const conversationPeerSignature = useMemo(() => {
//     return conversations
//       .map((c) => getOtherParticipant(c, currentUserId, new Map())._id)
//       .filter(Boolean)
//       .sort()
//       .join(',');
//   }, [conversations, currentUserId]);

//   useEffect(() => {
//     if (currentUserId) {
//       syncContactsDirectory();
//     }
//   }, [currentUserId, conversationPeerSignature, syncContactsDirectory]);

//   const roleFilteredDirectory = useMemo(() => {
//     const ownedSet = new Set(userCreatedSectors.map((s) => s.toLowerCase()));

//     return directoryContacts.filter((contact) => {
//       const contactSector = String(contact.sector || '')
//         .trim()
//         .toLowerCase();
//       const contactIsLeader = isLeaderRole(contact.role);

//       if (currentUserIsLeader) {
//         return true;
//       }

//       if (contactSector && ownedSet.has(contactSector)) {
//         return false;
//       }
//       return contactIsLeader || Boolean(contactSector);
//     });
//   }, [directoryContacts, currentUserIsLeader, userCreatedSectors]);

//   const filteredDirectory = useMemo(() => {
//     const q = directorySearch.trim().toLowerCase();
//     if (!q) return roleFilteredDirectory;
//     return roleFilteredDirectory.filter((u) => {
//       return (
//         (u.name || '').toLowerCase().includes(q) ||
//         (u.sector || '').toLowerCase().includes(q) ||
//         (u.role || '').toLowerCase().includes(q) ||
//         (u.userName || '').toLowerCase().includes(q) ||
//         (u.email || '').toLowerCase().includes(q)
//       );
//     });
//   }, [roleFilteredDirectory, directorySearch]);

//   const filteredForwardTargets = useMemo(() => {
//     const q = forwardSearch.trim().toLowerCase();
//     const targets = roleFilteredDirectory.filter(
//       (u) => u._id && String(u._id) !== String(currentUserId)
//     );
//     if (!q) return targets;
//     return targets.filter(
//       (u) =>
//         (u.name || '').toLowerCase().includes(q) ||
//         (u.sector || '').toLowerCase().includes(q) ||
//         (u.userName || '').toLowerCase().includes(q) ||
//         (u.email || '').toLowerCase().includes(q)
//     );
//   }, [roleFilteredDirectory, forwardSearch, currentUserId]);

//   const loadThread = useCallback(
//     async ({ convId, peerId, postId }, { silent = false } = {}) => {
//       if (!currentUserId || (!convId && !peerId)) return;

//       if (abortControllerRef.current) {
//         abortControllerRef.current.abort();
//       }
//       const controller = new AbortController();
//       abortControllerRef.current = controller;

//       const seq = ++requestSeqRef.current;

//       try {
//         if (!silent) {
//           setLoadingMessages(true);
//           setErrorBanner('');
//         }

//         const params = new URLSearchParams({ userId: currentUserId });
//         if (convId) params.set('conversationId', String(convId));
//         if (peerId) params.set('otherUserId', String(peerId));
//         if (postId) params.set('postId', String(postId));

//         const res = await fetch(`/baseApi/ChatRouter/thread?${params.toString()}`, {
//           credentials: 'include',
//           signal: controller.signal
//         });
//         const data = await res.json().catch(() => ({}));

//         if (seq !== requestSeqRef.current) return;

//         if (!res.ok) {
//           if (!silent) setErrorBanner(data.message || 'Unable to load messages.');
//           return;
//         }

//         if (data.conversation?._id) {
//           const fetchedConvId = String(data.conversation._id);
//           readConvIdsRef.current.add(fetchedConvId);
//           setActiveConvId((prev) => (prev === fetchedConvId ? prev : fetchedConvId));
//           if (data.conversation.defaultAutoDelete) {
//             setAutoDeleteDuration(String(data.conversation.defaultAutoDelete));
//           }
//           upsertConversationInState({ ...data.conversation, unreadCount: 0 });
//         }

//         if (typeof data.totalUnreadCount === 'number') {
//           syncGlobalUnreadBadge(null, data.totalUnreadCount);
//         }

//         const threadMsgs = Array.isArray(data.messages) ? data.messages : null;
//         if (threadMsgs) {
//           setMessages((prev) => {
//             const pendingOptimistic = prev.filter((m) => isTempId(m._id));
//             return [...threadMsgs, ...pendingOptimistic];
//           });
//         }

//         const other = data.conversation
//           ? getOtherParticipant(data.conversation, currentUserId, contactsById)
//           : null;

//         if (other?._id) {
//           recordLearnedPeer(other);
//         }

//         let resolvedPeerId = other?._id || '';
//         if (!resolvedPeerId && threadMsgs) {
//           const msgPeer = threadMsgs.find((m) => {
//             const sId = extractId(m.senderId);
//             const rId = extractId(m.recipientId);
//             return (sId && sId !== currentUserId) || (rId && rId !== currentUserId);
//           });
//           if (msgPeer) {
//             const sId = extractId(msgPeer.senderId);
//             const rId = extractId(msgPeer.recipientId);
//             resolvedPeerId = sId && sId !== currentUserId ? sId : rId;
//           }
//         }

//         if (resolvedPeerId) {
//           setActivePeerId((prev) =>
//             prev === resolvedPeerId ? prev : resolvedPeerId
//           );
//           setSelectedPeer((prev) => {
//             const merged = mergeTwoPeople(
//               mergePersonWithLookup(
//                 buildPersonInfo(other, { _id: resolvedPeerId }),
//                 contactsById
//               ),
//               prev
//             );
//             if (merged) {
//               recordLearnedPeer(merged);
//             }
//             if (
//               prev &&
//               merged &&
//               prev._id === merged._id &&
//               prev.name === merged.name &&
//               prev.role === merged.role &&
//               prev.sector === merged.sector &&
//               prev.email === merged.email &&
//               prev.userName === merged.userName &&
//               prev.avatar === merged.avatar &&
//               prev.isOnline === merged.isOnline
//             ) {
//               return prev;
//             }
//             return merged;
//           });
//         }
//       } catch (err) {
//         if (err.name === 'AbortError') return;
//         if (seq === requestSeqRef.current && !silent) {
//           setErrorBanner(err.message || 'Network error loading thread.');
//         }
//       } finally {
//         if (seq === requestSeqRef.current && !silent) {
//           setLoadingMessages(false);
//         }
//       }
//     },
//     [
//       currentUserId,
//       contactsById,
//       recordLearnedPeer,
//       upsertConversationInState,
//       syncGlobalUnreadBadge
//     ]
//   );

//   useEffect(() => {
//     if (!currentUserId) return;
//     loadConversations(false);
//   }, [currentUserId, loadConversations]);

//   useEffect(() => {
//     if (!activeConvId || activePeerId || conversations.length === 0) return;
//     const matched = conversations.find(
//       (c) => String(c._id) === String(activeConvId)
//     );
//     if (matched) {
//       const other = getOtherParticipant(matched, currentUserId, contactsById);
//       if (other._id) {
//         setActivePeerId(other._id);
//         setSelectedPeer((prev) => mergeTwoPeople(other, prev));
//       }
//     }
//   }, [activeConvId, activePeerId, conversations, currentUserId, contactsById]);

//   useEffect(() => {
//     if (paramConvId && paramConvId !== activeConvId) {
//       setActiveConvId(String(paramConvId));
//       setMobilePane('thread');
//       markConversationReadRemote(String(paramConvId));
//     }
//   }, [paramConvId]); // eslint-disable-line react-hooks/exhaustive-deps

//   useEffect(() => {
//     if (queryTargetUserId && queryTargetUserId !== activePeerId) {
//       setActiveConvId('');
//       setActivePeerId(String(queryTargetUserId));
//       setSelectedPeer(
//         buildPersonInfo(null, {
//           _id: String(queryTargetUserId),
//           name: queryTargetName,
//           role: queryTargetRole,
//           sector: queryTargetSector
//         })
//       );
//       setActivePostId(queryPostId || '');
//       setMobilePane('thread');
//     }
//   }, [queryTargetUserId]); // eslint-disable-line react-hooks/exhaustive-deps

//   useEffect(() => {
//     if (!currentUserId || (!activeConvId && !activePeerId)) return;
//     loadThread(
//       { convId: activeConvId, peerId: activePeerId, postId: activePostId },
//       { silent: false }
//     );
//   }, [currentUserId, activeConvId, activePeerId, activePostId, loadThread]);

//   useEffect(() => {
//     if (!currentUserId) return;
//     const interval = setInterval(() => {
//       if (document.visibilityState !== 'visible') return;
//       loadConversations(true);
//       if (activeConvId || activePeerId) {
//         loadThread(
//           { convId: activeConvId, peerId: activePeerId, postId: activePostId },
//           { silent: true }
//         );
//       }
//     }, 2500);

//     return () => clearInterval(interval);
//   }, [
//     currentUserId,
//     activeConvId,
//     activePeerId,
//     activePostId,
//     loadConversations,
//     loadThread
//   ]);

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: 'auto' });
//   }, [messages.length, activeConvId]);

//   const hydratedConversations = useMemo(() => {
//     return conversations.map((conv) => {
//       const rawParticipants = Array.isArray(conv?.participants)
//         ? conv.participants
//         : [];
//       const nextParticipants = rawParticipants.map((p) => {
//         const built = buildPersonInfo(p);
//         return mergePersonWithLookup(built, contactsById);
//       });
//       const nextPeer = conv?.peer
//         ? mergePersonWithLookup(buildPersonInfo(conv.peer), contactsById)
//         : null;
//       return {
//         ...conv,
//         participants: nextParticipants,
//         peer: nextPeer
//       };
//     });
//   }, [conversations, contactsById]);

//   const totalUnreadChats = useMemo(() => {
//     return hydratedConversations.reduce((count, conv) => {
//       const cidStr = String(conv._id || '');
//       const isReadOrOpen =
//         (activeConvId && cidStr === String(activeConvId)) ||
//         readConvIdsRef.current.has(cidStr);
//       const unread = isReadOrOpen
//         ? 0
//         : getConversationUnreadCount(conv, currentUserId);
//       return unread > 0 ? count + 1 : count;
//     }, 0);
//   }, [hydratedConversations, activeConvId, currentUserId]);

//   const filteredConversations = useMemo(() => {
//     const q = searchTerm.trim().toLowerCase();
//     const byPeer = new Map();

//     hydratedConversations.forEach((conv) => {
//       const peer = getOtherParticipant(conv, currentUserId, contactsById);
//       const key = peer?._id ? `peer:${peer._id}` : `conv:${conv._id}`;
//       const preview = getPreviewMeta(conv);
//       const isReadOrOpen =
//         (activeConvId && String(conv._id) === String(activeConvId)) ||
//         readConvIdsRef.current.has(String(conv._id));
//       const unread = isReadOrOpen
//         ? 0
//         : getConversationUnreadCount(conv, currentUserId);
//       const timeMs = new Date(
//         conv.lastMessage?.createdAt || conv.updatedAt || 0
//       ).getTime();

//       if (!byPeer.has(key)) {
//         byPeer.set(key, { conv, peer, preview, unread, timeMs });
//         return;
//       }

//       const current = byPeer.get(key);
//       const currentHasMsg =
//         current.preview.text && current.preview.text !== 'No messages yet';
//       const incomingHasMsg =
//         preview.text && preview.text !== 'No messages yet';

//       const pickIncoming =
//         (!currentHasMsg && incomingHasMsg) ||
//         (currentHasMsg === incomingHasMsg && timeMs >= current.timeMs);

//       const winner = pickIncoming ? { conv, peer, preview, timeMs } : current;
//       const loser = pickIncoming ? current : { conv, peer, preview, timeMs };

//       const combinedUnread = Math.max(current.unread, unread);

//       const mergedConv = {
//         ...loser.conv,
//         ...winner.conv,
//         unreadCount: combinedUnread,
//         lastMessage:
//           winner.preview.text && winner.preview.text !== 'No messages yet'
//             ? winner.conv.lastMessage
//             : loser.conv.lastMessage,
//         updatedAt:
//           winner.timeMs >= loser.timeMs ? winner.conv.updatedAt : loser.conv.updatedAt
//       };

//       byPeer.set(key, {
//         conv: mergedConv,
//         peer: mergeTwoPeople(winner.peer, loser.peer),
//         preview: getPreviewMeta(mergedConv),
//         unread: combinedUnread,
//         timeMs: Math.max(winner.timeMs, loser.timeMs)
//       });
//     });

//     const uniqueList = Array.from(byPeer.values())
//       .sort((a, b) => {
//         const aKey = String(a.conv?._id || a.peer?._id || '');
//         const bKey = String(b.conv?._id || b.peer?._id || '');
//         const aPinned = pinnedConvIds.includes(aKey) ? 1 : 0;
//         const bPinned = pinnedConvIds.includes(bKey) ? 1 : 0;
//         if (aPinned !== bPinned) return bPinned - aPinned;
//         return b.timeMs - a.timeMs;
//       })
//       .map((entry) => entry.conv);

//     return uniqueList.filter((conv) => {
//       const cidStr = String(conv._id || '');
//       const isReadOrOpen =
//         (activeConvId && cidStr === String(activeConvId)) ||
//         readConvIdsRef.current.has(cidStr);
//       const unread = isReadOrOpen
//         ? 0
//         : getConversationUnreadCount(conv, currentUserId);

//       if (convFilter === 'unread' && unread === 0) {
//         return false;
//       }

//       if (!q) return true;
//       const peer = getOtherParticipant(conv, currentUserId, contactsById);
//       const preview = getPreviewMeta(conv);
//       return (
//         peer.name.toLowerCase().includes(q) ||
//         (peer.sector || '').toLowerCase().includes(q) ||
//         (peer.email || '').toLowerCase().includes(q) ||
//         preview.text.toLowerCase().includes(q)
//       );
//     });
//   }, [
//     hydratedConversations,
//     searchTerm,
//     convFilter,
//     currentUserId,
//     contactsById,
//     activeConvId,
//     pinnedConvIds
//   ]);

//   const pinnedMessages = useMemo(
//     () => messages.filter((m) => Boolean(m.isPinned) && !m.deletedAt),
//     [messages]
//   );

//   const visibleMessages = useMemo(() => {
//     const q = threadSearchQuery.trim().toLowerCase();
//     return messages.filter((m) => {
//       if (starredOnly) {
//         const stars = Array.isArray(m.starredBy) ? m.starredBy : [];
//         const isStarred = stars.some((id) => extractId(id) === currentUserId);
//         if (!isStarred) return false;
//       }
//       if (!q) return true;
//       return String(m.text || '').toLowerCase().includes(q);
//     });
//   }, [messages, threadSearchQuery, starredOnly, currentUserId]);

//   const handleSelectConversationRow = (conv, rowKey) => {
//     if (rowKey && convHoldOpenedRef.current) {
//       convHoldOpenedRef.current = false;
//       return;
//     }

//     setActiveConvMenuKey('');
//     const peer = getOtherParticipant(conv, currentUserId, contactsById);
//     const cid = String(conv._id || '');

//     if (peer?._id) {
//       recordLearnedPeer(peer);
//     }

//     setErrorBanner('');
//     setReplyTarget(null);
//     setEditingMsgId('');
//     setEditDraft('');
//     setActiveMenuMsgId('');
//     setEmojiPickerOpen(false);
//     setSettingsMenuOpen(false);
//     setStarredOnly(false);
//     setShowScrollBottom(false);
//     if (conv.defaultAutoDelete) {
//       setAutoDeleteDuration(String(conv.defaultAutoDelete));
//     }
//     if (cid && cid !== activeConvId) {
//       setMessages([]);
//     }
//     if (cid) {
//       readConvIdsRef.current.add(cid);
//       setActiveConvId(cid);
//       markConversationReadRemote(cid);
//     }
//     if (peer._id) {
//       setActivePeerId(peer._id);
//       setSelectedPeer((prev) => mergeTwoPeople(peer, prev));
//     }
//     setActivePostId(extractId(conv.postId));
//     setMobilePane('thread');

//     if (cid) {
//       navigate(`/chat/${cid}`, { replace: true });
//     }
//   };

//   const handleStartChatWithUser = (userObj) => {
//     const person = mergePersonWithLookup(buildPersonInfo(userObj), contactsById);
//     if (!person._id || person._id === currentUserId) return;

//     recordLearnedPeer(person);

//     const existing = hydratedConversations.find((c) => {
//       const other = getOtherParticipant(c, currentUserId, contactsById);
//       return other._id === person._id;
//     });

//     setIsNewChatOpen(false);

//     if (existing) {
//       handleSelectConversationRow(existing);
//     } else {
//       setMessages([]);
//       setReplyTarget(null);
//       setEditingMsgId('');
//       setEditDraft('');
//       setActiveMenuMsgId('');
//       setActiveConvMenuKey('');
//       setEmojiPickerOpen(false);
//       setErrorBanner('');
//       setSettingsMenuOpen(false);
//       setStarredOnly(false);
//       setActiveConvId('');
//       setActivePeerId(person._id);
//       setActivePostId('');
//       setSelectedPeer(person);
//       setMobilePane('thread');
//       navigate('/chat', { replace: true });
//     }
//   };

//   const handleUpdateAutoDeleteDuration = async (nextDuration) => {
//     setAutoDeleteDuration(nextDuration);
//     setSettingsMenuOpen(false);
//     if (!activeConvId || !currentUserId) return;
//     try {
//       await fetch(
//         `/baseApi/ChatRouter/conversations/${activeConvId}/auto-delete?userId=${encodeURIComponent(
//           currentUserId
//         )}`,
//         {
//           method: 'PATCH',
//           headers: { 'Content-Type': 'application/json' },
//           credentials: 'include',
//           body: JSON.stringify({
//             userId: currentUserId,
//             defaultAutoDelete: nextDuration
//           })
//         }
//       );
//       loadConversations(true);
//     } catch {
//       // keep local selection
//     }
//   };

//   const resolveRecipientIdNow = () => {
//     if (activePeerId) return String(activePeerId);
//     if (extractId(resolvedSelectedPeer)) return extractId(resolvedSelectedPeer);
//     if (activeConvId) {
//       const matched = hydratedConversations.find(
//         (c) => String(c._id) === String(activeConvId)
//       );
//       const other = matched
//         ? getOtherParticipant(matched, currentUserId, contactsById)
//         : null;
//       if (other?._id) return String(other._id);
//     }
//     const fromMsg = messages.find((m) => {
//       const sId = extractId(m.senderId);
//       const rId = extractId(m.recipientId);
//       return (sId && sId !== currentUserId) || (rId && rId !== currentUserId);
//     });
//     if (fromMsg) {
//       const sId = extractId(fromMsg.senderId);
//       const rId = extractId(fromMsg.recipientId);
//       return sId && sId !== currentUserId ? sId : rId;
//     }
//     return '';
//   };

//   const handleSend = async (e) => {
//     e.preventDefault();

//     if (isRecording) {
//       stopVoiceRecording(false, true);
//       return;
//     }

//     const peerId = resolveRecipientIdNow();

//     if (!currentUserId) {
//       setErrorBanner('You must be signed in to send a message.');
//       return;
//     }
//     if (!peerId) {
//       setErrorBanner('Select a conversation or contact before sending.');
//       return;
//     }
//     if (sending || (!text.trim() && !mediaFile)) return;

//     const trimmedText = text.trim();
//     const fileToSend = mediaFile;
//     const replyToSend = replyTarget;
//     const tempId = `temp-${Date.now()}`;
//     const inferredType = fileToSend
//       ? fileToSend.type.startsWith('video/')
//         ? 'video'
//         : fileToSend.type.startsWith('audio/')
//           ? 'audio'
//           : 'image'
//       : 'text';
//     const optimisticPreviewUrl = fileToSend ? URL.createObjectURL(fileToSend) : '';

//     const optimisticMsg = {
//       _id: tempId,
//       senderId: currentUserId,
//       recipientId: peerId,
//       text: trimmedText,
//       messageType: inferredType,
//       mediaUrl: optimisticPreviewUrl,
//       createdAt: new Date().toISOString(),
//       replyTo: replyToSend
//         ? {
//           messageId: replyToSend._id,
//           text: replyToSend.text,
//           senderName: replyToSend.senderName
//         }
//         : undefined
//     };

//     try {
//       setSending(true);
//       setErrorBanner('');
//       setEmojiPickerOpen(false);
//       setText('');
//       setMediaFile(null);
//       setReplyTarget(null);
//       setMessages((prev) => [...prev, optimisticMsg]);

//       if (resolvedSelectedPeer?._id) {
//         recordLearnedPeer(resolvedSelectedPeer);
//       }

//       if (!activePeerId) {
//         setActivePeerId(peerId);
//       }

//       const formData = new FormData();
//       formData.append('senderId', String(currentUserId));
//       formData.append('recipientId', String(peerId));
//       formData.append('receiverId', String(peerId));
//       formData.append('text', trimmedText);
//       formData.append('autoDeleteDuration', autoDeleteDuration);
//       if (activeConvId) formData.append('conversationId', String(activeConvId));
//       if (activePostId) formData.append('postId', String(activePostId));
//       if (fileToSend) formData.append('media', fileToSend);

//       if (replyToSend) {
//         formData.append('replyToMessageId', String(replyToSend._id || ''));
//         formData.append('replyToText', String(replyToSend.text || ''));
//         formData.append('replyToSender', String(replyToSend.senderName || ''));
//       }

//       const res = await fetch('/baseApi/ChatRouter/send', {
//         method: 'POST',
//         body: formData,
//         credentials: 'include'
//       });

//       const rawText = await res.text();
//       let data = {};
//       try {
//         data = rawText ? JSON.parse(rawText) : {};
//       } catch {
//         data = { message: rawText || `Server error (${res.status})` };
//       }

//       if (!res.ok) {
//         setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
//         setText(trimmedText);
//         if (fileToSend) setMediaFile(fileToSend);
//         if (replyToSend) setReplyTarget(replyToSend);
//         setErrorBanner(data.message || `Failed to send message (${res.status}).`);
//         return;
//       }

//       if (data.conversation) {
//         upsertConversationInState({ ...data.conversation, unreadCount: 0 });
//         const convPeer = getOtherParticipant(
//           data.conversation,
//           currentUserId,
//           contactsById
//         );
//         if (convPeer?._id && hasRealName(convPeer.name)) {
//           recordLearnedPeer(convPeer);
//         }
//       }

//       const returnedConvId =
//         data.conversation?._id || data.conversationId || activeConvId;

//       if (returnedConvId) {
//         const newCid = String(returnedConvId);
//         readConvIdsRef.current.add(newCid);
//         setActiveConvId(newCid);
//         navigate(`/chat/${newCid}`, { replace: true });
//       }

//       const createdMsg = data.message || data.newMessage || data.data;
//       if (createdMsg) {
//         const enrichedMsg =
//           replyToSend && !createdMsg.replyTo
//             ? {
//               ...createdMsg,
//               replyTo: {
//                 messageId: replyToSend._id,
//                 text: replyToSend.text,
//                 senderName: replyToSend.senderName
//               }
//             }
//             : createdMsg;
//         setMessages((prev) =>
//           prev.map((m) => (String(m._id) === tempId ? enrichedMsg : m))
//         );
//       } else if (returnedConvId) {
//         setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
//         await loadThread(
//           { convId: String(returnedConvId), peerId, postId: activePostId },
//           { silent: true }
//         );
//       }

//       if (optimisticPreviewUrl) {
//         URL.revokeObjectURL(optimisticPreviewUrl);
//       }
//       loadConversations(true);
//     } catch (err) {
//       if (optimisticPreviewUrl) {
//         URL.revokeObjectURL(optimisticPreviewUrl);
//       }
//       setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
//       setErrorBanner(err.message || 'Network error while sending message.');
//     } finally {
//       setSending(false);
//     }
//   };

//   const startEditingMessage = (msg) => {
//     setActiveMenuMsgId('');
//     setErrorBanner('');
//     setEditingMsgId(String(msg._id));
//     setEditDraft(String(msg.text || ''));
//   };

//   const cancelEditingMessage = () => {
//     setEditingMsgId('');
//     setEditDraft('');
//   };

//   const handleSaveEdit = async (msgId) => {
//     const trimmed = editDraft.trim();
//     if (!trimmed || !msgId || savingEdit) return;
//     try {
//       setSavingEdit(true);
//       setErrorBanner('');
//       const res = await fetch(
//         `/baseApi/ChatRouter/messages/${msgId}?userId=${encodeURIComponent(
//           currentUserId
//         )}`,
//         {
//           method: 'PATCH',
//           headers: { 'Content-Type': 'application/json' },
//           credentials: 'include',
//           body: JSON.stringify({
//             userId: currentUserId,
//             text: trimmed
//           })
//         }
//       );
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         setErrorBanner(data.message || 'Unable to edit message.');
//         return;
//       }
//       setMessages((prev) =>
//         prev.map((m) =>
//           String(m._id) === String(msgId) ? { ...m, ...data.message } : m
//         )
//       );
//       setEditingMsgId('');
//       setEditDraft('');
//       loadConversations(true);
//     } catch (err) {
//       setErrorBanner(err.message || 'Network error while editing message.');
//     } finally {
//       setSavingEdit(false);
//     }
//   };

//   const handleConfirmDelete = async (scope) => {
//     if (!deleteModalMsg?._id || deletingMsg) return;
//     const targetId = String(deleteModalMsg._id);
//     try {
//       setDeletingMsg(true);
//       setErrorBanner('');
//       const res = await fetch(
//         `/baseApi/ChatRouter/messages/${targetId}?userId=${encodeURIComponent(
//           currentUserId
//         )}&scope=${encodeURIComponent(scope)}`,
//         {
//           method: 'DELETE',
//           headers: { 'Content-Type': 'application/json' },
//           credentials: 'include',
//           body: JSON.stringify({ userId: currentUserId, scope })
//         }
//       );
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         setErrorBanner(data.message || 'Unable to delete message.');
//         return;
//       }
//       if (scope === 'me') {
//         setMessages((prev) => prev.filter((m) => String(m._id) !== targetId));
//       } else {
//         setMessages((prev) =>
//           prev.map((m) =>
//             String(m._id) === targetId
//               ? {
//                 ...m,
//                 text: '',
//                 mediaUrl: '',
//                 mediaMimeType: '',
//                 isPinned: false,
//                 deletedAt: data.message?.deletedAt || new Date().toISOString()
//               }
//               : m
//           )
//         );
//       }
//       if (editingMsgId === targetId) {
//         cancelEditingMessage();
//       }
//       setDeleteModalMsg(null);
//       loadConversations(true);
//     } catch (err) {
//       setErrorBanner(err.message || 'Network error while deleting message.');
//     } finally {
//       setDeletingMsg(false);
//     }
//   };

//   const handleTogglePin = async (msg) => {
//     if (!msg?._id || !currentUserId || isTempId(msg._id)) return;
//     const mid = String(msg._id);
//     const nextPinned = !Boolean(msg.isPinned);
//     setActiveMenuMsgId('');
//     setErrorBanner('');

//     setMessages((prev) =>
//       prev.map((m) => (String(m._id) === mid ? { ...m, isPinned: nextPinned } : m))
//     );

//     try {
//       const res = await fetch(
//         `/baseApi/ChatRouter/messages/${mid}/pin?userId=${encodeURIComponent(
//           currentUserId
//         )}`,
//         {
//           method: 'PATCH',
//           headers: { 'Content-Type': 'application/json' },
//           credentials: 'include',
//           body: JSON.stringify({ userId: currentUserId })
//         }
//       );
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         setMessages((prev) =>
//           prev.map((m) =>
//             String(m._id) === mid ? { ...m, isPinned: !nextPinned } : m
//           )
//         );
//         setErrorBanner(
//           data.message || `Unable to pin message (HTTP ${res.status}).`
//         );
//         return;
//       }
//       const serverPinned =
//         typeof data.message?.isPinned === 'boolean'
//           ? data.message.isPinned
//           : nextPinned;
//       setMessages((prev) =>
//         prev.map((m) =>
//           String(m._id) === mid
//             ? {
//               ...m,
//               ...(data.message || {}),
//               isPinned: serverPinned
//             }
//             : m
//         )
//       );
//     } catch (err) {
//       setMessages((prev) =>
//         prev.map((m) => (String(m._id) === mid ? { ...m, isPinned: !nextPinned } : m))
//       );
//       setErrorBanner(err.message || 'Network error while pinning message.');
//     }
//   };

//   const handleToggleStar = async (msg) => {
//     if (!msg?._id || !currentUserId || isTempId(msg._id)) return;
//     const mid = String(msg._id);
//     const prevStars = Array.isArray(msg.starredBy) ? msg.starredBy : [];
//     const alreadyStarred = prevStars.some(
//       (id) => extractId(id) === String(currentUserId)
//     );
//     const nextStars = alreadyStarred
//       ? prevStars.filter((id) => extractId(id) !== String(currentUserId))
//       : [...prevStars, String(currentUserId)];

//     setActiveMenuMsgId('');
//     setErrorBanner('');

//     setMessages((prev) =>
//       prev.map((m) => (String(m._id) === mid ? { ...m, starredBy: nextStars } : m))
//     );

//     try {
//       const res = await fetch(
//         `/baseApi/ChatRouter/messages/${mid}/star?userId=${encodeURIComponent(
//           currentUserId
//         )}`,
//         {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           credentials: 'include',
//           body: JSON.stringify({ userId: currentUserId })
//         }
//       );
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         setMessages((prev) =>
//           prev.map((m) => (String(m._id) === mid ? { ...m, starredBy: prevStars } : m))
//         );
//         setErrorBanner(
//           data.message || `Unable to star message (HTTP ${res.status}).`
//         );
//         return;
//       }
//       const serverStars = Array.isArray(data.message?.starredBy)
//         ? data.message.starredBy
//         : nextStars;
//       setMessages((prev) =>
//         prev.map((m) =>
//           String(m._id) === mid
//             ? {
//               ...m,
//               ...(data.message || {}),
//               starredBy: serverStars
//             }
//             : m
//         )
//       );
//     } catch (err) {
//       setMessages((prev) =>
//         prev.map((m) => (String(m._id) === mid ? { ...m, starredBy: prevStars } : m))
//       );
//       setErrorBanner(err.message || 'Network error while starring message.');
//     }
//   };

//   const handleConfirmForward = async (targetPerson) => {
//     if (!forwardModalMsg?._id || !targetPerson?._id || forwarding) return;
//     try {
//       setForwarding(true);
//       setErrorBanner('');
//       const res = await fetch('/baseApi/ChatRouter/messages/forward', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         credentials: 'include',
//         body: JSON.stringify({
//           userId: currentUserId,
//           messageId: forwardModalMsg._id,
//           recipientId: targetPerson._id
//         })
//       });
//       const data = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         setErrorBanner(data.message || 'Unable to forward message.');
//         return;
//       }
//       if (data.conversation?._id) {
//         upsertConversationInState(data.conversation);
//         if (String(data.conversation._id) === String(activeConvId) && data.message) {
//           setMessages((prev) => [...prev, data.message]);
//         }
//       }
//       setForwardModalMsg(null);
//       setForwardSearch('');
//       loadConversations(true);
//     } catch (err) {
//       setErrorBanner(err.message || 'Network error while forwarding message.');
//     } finally {
//       setForwarding(false);
//     }
//   };

//   if (!currentUserId) {
//     return (
//       <div className="min-h-[85dvh] bg-slate-950 text-slate-100 flex items-center justify-center p-4">
//         <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full text-center space-y-3">
//           <HiChatBubbleLeftRight className="w-8 h-8 text-indigo-400 mx-auto" />
//           <h2 className="text-sm font-bold text-white">Sign in to use Chat</h2>
//           <p className="text-xs text-slate-400">
//             Please sign in with your account to message users and municipal sectors.
//           </p>
//           <button
//             type="button"
//             onClick={() => navigate('/')}
//             className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer"
//           >
//             Back to Feed
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const peerName = resolvedSelectedPeer?.name || 'Member';
//   const peerIsOfficial = isLeaderRole(resolvedSelectedPeer?.role);
//   const peerOnline = Boolean(resolvedSelectedPeer?.isOnline);
//   const peerSublineParts = [
//     peerOnline ? 'Online' : 'Offline',
//     resolvedSelectedPeer?.sector,
//     peerIsOfficial ? 'Sector Leader' : 'User',
//     resolvedSelectedPeer?.userName ? `@${resolvedSelectedPeer.userName}` : '',
//     resolvedSelectedPeer?.email || ''
//   ].filter(Boolean);

//   const canDeleteForEveryone = Boolean(
//     deleteModalMsg &&
//     extractId(deleteModalMsg.senderId) === currentUserId &&
//     !deleteModalMsg.deletedAt
//   );

//   const activeAutoDeleteLabel =
//     AUTO_DELETE_OPTIONS.find((o) => o.value === autoDeleteDuration)?.label ||
//     'Off';

//   const currentEmojiList = EMOJI_CATEGORIES[emojiCategory] || EMOJI_CATEGORIES.faces;

//   return (
//     <div className="h-[calc(108dvh-3.5rem)] sm:h-[calc(108dvh-3.5rem)] md:h-[calc(107dvh-3.5rem)] w-full max-w-full bg-slate-950 text-slate-100 flex flex-col overflow-hidden overscroll-y-contain">
//       <header className="h-12 bg-slate-900 border-b border-slate-800 px-3 sm:px-3.5 flex items-center justify-between gap-2 flex-shrink-0">
//         <div className="flex items-center gap-2 min-w-0">
//           <button
//             type="button"
//             onClick={() => navigate('/')}
//             className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/70 text-xs font-semibold text-slate-200 cursor-pointer flex-shrink-0"
//           >
//             <HiArrowLeft className="w-4 h-4" />
//             <span>Feed</span>
//           </button>
//           <span className="text-xs font-bold text-white tracking-wide truncate">
//             Bati Messages
//           </span>
//         </div>

//         <button
//           type="button"
//           onClick={() => {
//             setDirectorySearch('');
//             setIsNewChatOpen(true);
//           }}
//           className="flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer flex-shrink-0"
//         >
//           <HiPlus className="w-3.5 h-3.5" />
//           <span>New Chat</span>
//         </button>
//       </header>

//       <div className="flex-1 flex min-h-0 min-w-0">
//         <aside
//           className={`w-full md:w-80 lg:w-96 bg-slate-900 border-r border-slate-800 flex flex-col min-h-0 flex-shrink-0 ${mobilePane === 'thread' ? 'hidden md:flex' : 'flex'
//             }`}
//         >
//           <div className="p-2.5 border-b border-slate-800 space-y-2">
//             <div className="relative">
//               <HiMagnifyingGlass className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
//               <input
//                 type="text"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 placeholder="Search chats..."
//                 className="w-full bg-slate-950 border border-slate-800 rounded-full pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
//               />
//             </div>

//             <div className="flex items-center gap-1.5">
//               <button
//                 type="button"
//                 onClick={() => setConvFilter('all')}
//                 className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition ${convFilter === 'all'
//                   ? 'bg-indigo-600 text-white'
//                   : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
//                   }`}
//               >
//                 All
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setConvFilter('unread')}
//                 className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition ${convFilter === 'unread'
//                   ? 'bg-indigo-600 text-white'
//                   : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
//                   }`}
//               >
//                 <span>Unread</span>
//                 {totalUnreadChats > 0 && (
//                   <span className="px-1.5 py-0.2 rounded-full bg-slate-950/70 text-[10px] font-bold">
//                     {totalUnreadChats}
//                   </span>
//                 )}
//               </button>
//             </div>
//           </div>

//           <div className="flex-1 overflow-y-auto overscroll-y-contain divide-y divide-slate-800/60 pb-[env(safe-area-inset-bottom)]">
//             {loadingConvs ? (
//               <div className="py-12 text-center text-xs text-slate-400">
//                 Loading conversations...
//               </div>
//             ) : filteredConversations.length === 0 ? (
//               <div className="p-6 text-center text-xs text-slate-400 space-y-2">
//                 <p>
//                   {convFilter === 'unread'
//                     ? 'No unread conversations.'
//                     : 'No conversations found.'}
//                 </p>
//                 {convFilter === 'unread' ? (
//                   <button
//                     type="button"
//                     onClick={() => setConvFilter('all')}
//                     className="text-indigo-400 hover:underline font-semibold cursor-pointer"
//                   >
//                     Show all conversations
//                   </button>
//                 ) : (
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setDirectorySearch('');
//                       setIsNewChatOpen(true);
//                     }}
//                     className="text-indigo-400 hover:underline font-semibold cursor-pointer"
//                   >
//                     Start a new conversation
//                   </button>
//                 )}
//               </div>
//             ) : (
//               filteredConversations.map((conv) => {
//                 const basePeer = getOtherParticipant(conv, currentUserId, contactsById);
//                 const cidStr = String(conv._id || '');
//                 const pinKey = String(conv._id || basePeer._id || '');
//                 const rowKey = String(conv._id || basePeer._id || '');
//                 const isPinnedConv = pinKey && pinnedConvIds.includes(pinKey);
//                 const isConvMenuOpen = rowKey && activeConvMenuKey === rowKey;
//                 const isActive =
//                   (activeConvId && cidStr === String(activeConvId)) ||
//                   (activePeerId && String(basePeer._id) === String(activePeerId));
//                 const peer =
//                   isActive && resolvedSelectedPeer?._id === basePeer._id
//                     ? mergeTwoPeople(resolvedSelectedPeer, basePeer)
//                     : basePeer;
//                 const preview = getPreviewMeta(conv);
//                 const unread =
//                   isActive || readConvIdsRef.current.has(cidStr)
//                     ? 0
//                     : getConversationUnreadCount(conv, currentUserId);
//                 const timeText = formatListTime(
//                   conv.lastMessage?.createdAt || conv.updatedAt
//                 );
//                 const avatarUrl = resolveMediaUrl(peer.avatar);
//                 const rowSubline = [
//                   peer.sector,
//                   isLeaderRole(peer.role) ? 'Sector Leader' : 'User',
//                   peer.userName ? `@${peer.userName}` : '',
//                   peer.email || ''
//                 ]
//                   .filter(Boolean)
//                   .join(' • ');

//                 return (
//                   <div key={peer._id || conv._id} className="relative">
//                     <div
//                       data-conv-row="true"
//                       onClick={() => handleSelectConversationRow(conv, rowKey)}
//                       onContextMenu={(e) => handleConvContextMenu(e, rowKey)}
//                       onPointerDown={(e) => handleConvPointerDown(e, rowKey)}
//                       onPointerMove={handleConvPointerMove}
//                       onPointerUp={handleConvPointerUpOrCancel}
//                       onPointerCancel={handleConvPointerUpOrCancel}
//                       onTouchStart={(e) => {
//                         const t = e.touches?.[0];
//                         if (t) {
//                           handleConvPointerDown(
//                             {
//                               ...e,
//                               button: 0,
//                               clientX: t.clientX,
//                               clientY: t.clientY
//                             },
//                             rowKey
//                           );
//                         }
//                       }}
//                       onTouchMove={(e) => {
//                         const t = e.touches?.[0];
//                         if (t) {
//                           handleConvPointerMove({
//                             clientX: t.clientX,
//                             clientY: t.clientY
//                           });
//                         }
//                       }}
//                       onTouchEnd={handleConvPointerUpOrCancel}
//                       onTouchCancel={handleConvPointerUpOrCancel}
//                       role="button"
//                       tabIndex={0}
//                       onKeyDown={(e) => {
//                         if (e.key === 'Enter' || e.key === ' ') {
//                           e.preventDefault();
//                           handleSelectConversationRow(conv);
//                         }
//                       }}
//                       className={`select-none w-full h-[68px] px-3.5 flex items-center gap-3 text-left cursor-pointer overflow-hidden transition-colors ${isActive
//                         ? 'bg-indigo-600/20 border-l-2 border-l-indigo-500'
//                         : 'hover:bg-slate-800/60'
//                         }`}
//                     >
//                       <div className="relative flex-shrink-0">
//                         {avatarUrl ? (
//                           <img
//                             src={avatarUrl}
//                             alt={peer.name}
//                             className="w-11 h-11 rounded-full object-cover border border-slate-700"
//                           />
//                         ) : (
//                           <div
//                             className={`w-11 h-11 rounded-full ${getAvatarColor(
//                               peer.name
//                             )} text-white font-bold text-sm flex items-center justify-center`}
//                           >
//                             {(peer.name || 'M').slice(0, 1).toUpperCase()}
//                           </div>
//                         )}
//                         <span
//                           title={peer.isOnline ? 'Online' : 'Offline'}
//                           className={`w-3 h-3 rounded-full border-2 border-slate-900 absolute bottom-0 right-0 ${peer.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
//                             }`}
//                         />
//                       </div>

//                       <div className="flex-1 min-w-0">
//                         <div className="flex items-center justify-between gap-2 h-5">
//                           <div className="flex items-center gap-1 min-w-0">
//                             {isPinnedConv && (
//                               <HiMapPin className="w-3 h-3 text-amber-400 flex-shrink-0" />
//                             )}
//                             <span className="text-xs font-bold text-white truncate">
//                               {peer.name}
//                             </span>
//                             {isLeaderRole(peer.role) && (
//                               <HiCheckBadge className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
//                             )}
//                           </div>
//                           <span
//                             className={`leading-none text-[10px] flex-shrink-0 ${unread > 0
//                               ? 'text-indigo-400 font-bold'
//                               : 'text-slate-400'
//                               }`}
//                           >
//                             {timeText}
//                           </span>
//                         </div>

//                         {rowSubline && (
//                           <p className="text-[10px] leading-4 text-slate-400 truncate">
//                             {rowSubline}
//                           </p>
//                         )}

//                         <div className="flex items-center justify-between gap-2 h-4 mt-0.5">
//                           <div className="flex items-center gap-1 min-w-0 text-[11px] leading-4 text-slate-400">
//                             {preview.type === 'image' && (
//                               <HiPhoto className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
//                             )}
//                             {preview.type === 'video' && (
//                               <HiVideoCamera className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
//                             )}
//                             {preview.type === 'audio' && (
//                               <HiMicrophone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
//                             )}
//                             <span
//                               className={`truncate ${unread > 0
//                                 ? 'text-white font-semibold'
//                                 : preview.type !== 'text'
//                                   ? 'text-sky-300'
//                                   : ''
//                                 }`}
//                             >
//                               {preview.text}
//                             </span>
//                           </div>

//                           {unread > 0 && (
//                             <span className="min-w-5 h-4 px-1.5 rounded-full bg-indigo-500 text-white text-[10px] font-extrabold flex items-center justify-center flex-shrink-0">
//                               {unread > 99 ? '99+' : unread}
//                             </span>
//                           )}
//                         </div>
//                       </div>
//                     </div>

//                     {isConvMenuOpen && (
//                       <div
//                         data-conv-menu-container="true"
//                         className="absolute right-3 top-12 z-40 w-44 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl py-1.5 overflow-hidden"
//                       >
//                         <button
//                           type="button"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             handleTogglePinConversation(conv);
//                           }}
//                           className="w-full px-3.5 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
//                         >
//                           <HiMapPin
//                             className={`w-3.5 h-3.5 flex-shrink-0 ${isPinnedConv ? 'text-amber-300' : 'text-slate-400'
//                               }`}
//                           />
//                           <span>
//                             {isPinnedConv ? 'Unpin conversation' : 'Pin conversation'}
//                           </span>
//                         </button>

//                         {!isActive && unread === 0 && conv._id && (
//                           <button
//                             type="button"
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               handleMarkUnread(conv);
//                             }}
//                             className="w-full px-3.5 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
//                           >
//                             <HiEnvelopeOpen className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
//                             <span>Mark as unread</span>
//                           </button>
//                         )}

//                         {conv._id && (
//                           <>
//                             <div className="my-1 border-t border-slate-800" />
//                             <button
//                               type="button"
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 requestDeleteConversation(conv, peer);
//                               }}
//                               className="w-full px-3.5 py-2 text-left text-xs text-rose-400 hover:bg-rose-950/50 flex items-center gap-2.5 cursor-pointer"
//                             >
//                               <HiTrash className="w-3.5 h-3.5 flex-shrink-0" />
//                               <span>Delete conversation</span>
//                             </button>
//                           </>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 );
//               })
//             )}
//           </div>
//         </aside>

//         <section
//           className={`flex-1 flex flex-col min-w-0 min-h-0 bg-slate-950 relative overflow-hidden ${mobilePane === 'list' ? 'hidden md:flex' : 'flex'
//             }`}
//         >
//           {!activePeerId && !activeConvId ? (
//             <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
//               <div className="px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300">
//                 Select a chat or click New Chat
//               </div>
//               <p className="text-xs text-slate-500 max-w-xs">
//                 {currentUserIsLeader
//                   ? 'Message users or coordinate with other sector leaders using text, media, or voice notes.'
//                   : 'Message any sector or post author using text, media, or voice notes.'}
//               </p>
//             </div>
//           ) : (
//             <>
//               <div className="relative min-h-14 py-2 px-2.5 sm:px-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 flex-shrink-0">
//                 <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
//                   <button
//                     type="button"
//                     onClick={() => setMobilePane('list')}
//                     className="md:hidden w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-300 cursor-pointer flex-shrink-0"
//                     aria-label="Back to conversations"
//                   >
//                     <HiArrowLeft className="w-4 h-4" />
//                   </button>

//                   <div className="relative flex-shrink-0">
//                     {resolveMediaUrl(resolvedSelectedPeer?.avatar) ? (
//                       <img
//                         src={resolveMediaUrl(resolvedSelectedPeer.avatar)}
//                         alt={peerName}
//                         className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-slate-700"
//                       />
//                     ) : (
//                       <div
//                         className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${getAvatarColor(
//                           peerName
//                         )} text-white font-bold text-xs flex items-center justify-center`}
//                       >
//                         {peerName.slice(0, 1).toUpperCase()}
//                       </div>
//                     )}
//                     <span
//                       className={`w-2.5 h-2.5 rounded-full border-2 border-slate-900 absolute bottom-0 right-0 ${peerOnline ? 'bg-emerald-400' : 'bg-slate-500'
//                         }`}
//                     />
//                   </div>

//                   <div className="min-w-0 flex-1">
//                     <div className="flex items-center gap-1">
//                       <h2 className="text-xs sm:text-sm font-bold text-white truncate">
//                         {peerName}
//                       </h2>
//                       {peerIsOfficial && (
//                         <HiCheckBadge className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400 flex-shrink-0" />
//                       )}
//                       {autoDeleteDuration !== 'off' && (
//                         <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-semibold flex items-center gap-0.5 flex-shrink-0">
//                           <HiClock className="w-3 h-3" />
//                           <span>{autoDeleteDuration}</span>
//                         </span>
//                       )}
//                     </div>
//                     <p className="text-[10px] sm:text-[11px] text-slate-400 truncate">
//                       {peerSublineParts.join(' • ') ||
//                         (peerIsOfficial ? 'Sector Leader' : 'User')}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-0.5 flex-shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => setStarredOnly((prev) => !prev)}
//                     className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${starredOnly
//                       ? 'bg-amber-500/20 text-amber-300'
//                       : 'hover:bg-slate-800 text-slate-300'
//                       }`}
//                     title="Filter starred messages"
//                   >
//                     <HiBookmark className="w-4 h-4" />
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => {
//                       setThreadSearchOpen((prev) => !prev);
//                       setThreadSearchQuery('');
//                     }}
//                     className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-300 cursor-pointer"
//                     title="Search messages in conversation"
//                   >
//                     <HiMagnifyingGlass className="w-4 h-4" />
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => setSettingsMenuOpen((prev) => !prev)}
//                     className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-300 cursor-pointer"
//                     title="Chat & auto-delete settings"
//                   >
//                     <HiCog6Tooth className="w-4 h-4" />
//                   </button>
//                 </div>

//                 {settingsMenuOpen && (
//                   <div className="absolute right-3 top-14 z-30 w-64 bg-slate-900 border border-slate-700 rounded-2xl p-3 shadow-2xl space-y-2">
//                     <div className="flex items-center justify-between border-b border-slate-800 pb-2">
//                       <span className="text-xs font-bold text-white flex items-center gap-1.5">
//                         <HiClock className="w-4 h-4 text-amber-400" />
//                         <span>Auto-Delete Messages</span>
//                       </span>
//                       <button
//                         type="button"
//                         onClick={() => setSettingsMenuOpen(false)}
//                         className="text-slate-400 hover:text-white cursor-pointer"
//                       >
//                         <HiXMark className="w-4 h-4" />
//                       </button>
//                     </div>
//                     <p className="text-[10px] text-slate-400">
//                       Automatically delete newly sent messages after:
//                     </p>
//                     <div className="space-y-1">
//                       {AUTO_DELETE_OPTIONS.map((opt) => (
//                         <button
//                           key={opt.value}
//                           type="button"
//                           onClick={() => handleUpdateAutoDeleteDuration(opt.value)}
//                           className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between cursor-pointer ${autoDeleteDuration === opt.value
//                             ? 'bg-indigo-600 text-white font-semibold'
//                             : 'hover:bg-slate-800 text-slate-200'
//                             }`}
//                         >
//                           <span>{opt.label}</span>
//                           {autoDeleteDuration === opt.value && (
//                             <HiCheck className="w-3.5 h-3.5" />
//                           )}
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//               </div>

//               {pinnedMessages.length > 0 && (
//                 <button
//                   type="button"
//                   onClick={() =>
//                     scrollToMessage(pinnedMessages[pinnedMessages.length - 1]._id)
//                   }
//                   className="w-full px-3.5 py-1.5 bg-slate-900/80 hover:bg-slate-900 border-b border-slate-800/80 flex items-center justify-between gap-2 text-xs text-left cursor-pointer flex-shrink-0"
//                 >
//                   <div className="flex items-center gap-1.5 min-w-0 text-amber-300">
//                     <HiMapPin className="w-3.5 h-3.5 flex-shrink-0" />
//                     <span className="font-bold flex-shrink-0">Pinned:</span>
//                     <span className="text-slate-200 truncate">
//                       {pinnedMessages[pinnedMessages.length - 1].text ||
//                         `Shared ${pinnedMessages[pinnedMessages.length - 1].messageType || 'media'}`}
//                     </span>
//                   </div>
//                   <span className="text-[10px] text-indigo-400 font-semibold flex-shrink-0">
//                     Jump
//                   </span>
//                 </button>
//               )}

//               {(threadSearchOpen || starredOnly) && (
//                 <div className="px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center gap-2 flex-shrink-0">
//                   {threadSearchOpen && (
//                     <input
//                       type="text"
//                       value={threadSearchQuery}
//                       onChange={(e) => setThreadSearchQuery(e.target.value)}
//                       placeholder="Find a message in this chat..."
//                       className="flex-1 min-w-0 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
//                     />
//                   )}
//                   {starredOnly && (
//                     <span className="text-[11px] text-amber-300 font-semibold">
//                       Showing starred messages
//                     </span>
//                   )}
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setThreadSearchOpen(false);
//                       setThreadSearchQuery('');
//                       setStarredOnly(false);
//                     }}
//                     className="ml-auto text-xs text-slate-400 hover:text-white cursor-pointer flex-shrink-0"
//                   >
//                     Clear
//                   </button>
//                 </div>
//               )}

//               <div
//                 ref={messagesScrollRef}
//                 onScroll={handleMessagesScroll}
//                 className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y px-2.5 sm:px-6 py-3 sm:py-4 space-y-2.5"
//               >
//                 {errorBanner && (
//                   <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-800/60 text-xs text-rose-300 text-center">
//                     {errorBanner}
//                   </div>
//                 )}

//                 {loadingMessages && messages.length === 0 ? (
//                   <div className="h-full flex items-center justify-center text-xs text-slate-400">
//                     Loading messages...
//                   </div>
//                 ) : visibleMessages.length === 0 ? (
//                   <div className="h-full flex items-center justify-center text-xs text-slate-400 text-center px-4">
//                     {threadSearchQuery || starredOnly
//                       ? 'No matching messages found.'
//                       : `No messages yet. Send a message to ${peerName}.`}
//                   </div>
//                 ) : (
//                   visibleMessages.map((msg, idx) => {
//                     const senderId = extractId(msg.senderId);
//                     const isMine = senderId === currentUserId;
//                     const mediaSrc = resolveMediaUrl(msg.mediaUrl);
//                     const senderLabel = isMine ? 'You' : peerName;
//                     const isDeleted = Boolean(msg.deletedAt);
//                     const isEditing = editingMsgId === String(msg._id);
//                     const isMenuOpen = activeMenuMsgId === String(msg._id);
//                     const isCopied = copiedMsgId === String(msg._id);
//                     const isStarred = (
//                       Array.isArray(msg.starredBy) ? msg.starredBy : []
//                     ).some((id) => extractId(id) === String(currentUserId));
//                     const msgReactionMap = messageReactions[String(msg._id)] || {};

//                     const canEdit =
//                       isMine &&
//                       !isDeleted &&
//                       msg.messageType === 'text' &&
//                       Boolean(String(msg.text || '').trim()) &&
//                       isWithinWindow(msg.createdAt, EDIT_WINDOW_MS);

//                     const canForward =
//                       !isDeleted &&
//                       isWithinWindow(msg.createdAt, FORWARD_WINDOW_MS);

//                     const prevMsg = idx > 0 ? visibleMessages[idx - 1] : null;
//                     const curDivider = formatDateDivider(msg.createdAt);
//                     const prevDivider = prevMsg
//                       ? formatDateDivider(prevMsg.createdAt)
//                       : '';
//                     const showDivider = curDivider && curDivider !== prevDivider;

//                     const activeReactionEntries = Object.entries(msgReactionMap).filter(
//                       ([, users]) => Array.isArray(users) && users.length > 0
//                     );

//                     return (
//                       <React.Fragment key={msg._id || idx}>
//                         {showDivider && (
//                           <div className="flex justify-center my-2">
//                             <span className="px-3 py-0.5 rounded-full bg-slate-800 text-[11px] font-semibold text-slate-300">
//                               {curDivider}
//                             </span>
//                           </div>
//                         )}

//                         <div
//                           ref={(node) => {
//                             if (msg._id) {
//                               messageNodeRefs.current[String(msg._id)] = node;
//                             }
//                           }}
//                           className={`flex w-full items-start ${isMine ? 'justify-end' : 'justify-start'
//                             }`}
//                         >
//                           <div className="relative w-fit max-w-[85%] sm:max-w-[65%] shrink-0">
//                             {!isDeleted && !isEditing && isMenuOpen && (
//                               <div
//                                 data-msg-menu-container="true"
//                                 className={`flex flex-col w-48 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden py-1.5 z-30 absolute top-0 ${isMine ? 'right-0 sm:right-full sm:mr-2' : 'left-0 sm:left-full sm:ml-2'
//                                   }`}
//                               >
//                                 <div className="flex items-center justify-around px-1.5 py-1 border-b border-slate-800/80">
//                                   {REACTION_EMOJIS.map((emoji) => (
//                                     <button
//                                       key={emoji}
//                                       type="button"
//                                       onClick={() => handleToggleReaction(msg._id, emoji)}
//                                       className="p-1 rounded-lg hover:bg-slate-800 text-sm leading-none cursor-pointer"
//                                       title={`React ${emoji}`}
//                                     >
//                                       {emoji}
//                                     </button>
//                                   ))}
//                                 </div>

//                                 <button
//                                   type="button"
//                                   onClick={() => {
//                                     setActiveMenuMsgId('');
//                                     setReplyTarget({
//                                       _id: msg._id,
//                                       text:
//                                         msg.text ||
//                                         `Shared ${msg.messageType || 'media'}`,
//                                       senderName: senderLabel
//                                     });
//                                   }}
//                                   className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
//                                 >
//                                   <HiArrowUturnLeft className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
//                                   <span>Reply</span>
//                                 </button>

//                                 {Boolean(String(msg.text || '').trim()) && (
//                                   <button
//                                     type="button"
//                                     onClick={() => handleCopyMessage(msg)}
//                                     className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
//                                   >
//                                     {isCopied ? (
//                                       <HiCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
//                                     ) : (
//                                       <HiClipboardDocument className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
//                                     )}
//                                     <span>{isCopied ? 'Copied!' : 'Copy'}</span>
//                                   </button>
//                                 )}

//                                 {canForward && (
//                                   <button
//                                     type="button"
//                                     onClick={() => {
//                                       setActiveMenuMsgId('');
//                                       setForwardSearch('');
//                                       setForwardModalMsg(msg);
//                                     }}
//                                     className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
//                                   >
//                                     <HiArrowUturnRight className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
//                                     <span>Forward</span>
//                                   </button>
//                                 )}

//                                 {canEdit && (
//                                   <button
//                                     type="button"
//                                     onClick={() => startEditingMessage(msg)}
//                                     className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
//                                   >
//                                     <HiPencilSquare className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
//                                     <span>Edit</span>
//                                   </button>
//                                 )}

//                                 <button
//                                   type="button"
//                                   onClick={() => handleTogglePin(msg)}
//                                   className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
//                                 >
//                                   <HiMapPin
//                                     className={`w-3.5 h-3.5 flex-shrink-0 ${msg.isPinned ? 'text-amber-300' : 'text-slate-400'
//                                       }`}
//                                   />
//                                   <span>{msg.isPinned ? 'Unpin' : 'Pin'}</span>
//                                 </button>

//                                 <button
//                                   type="button"
//                                   onClick={() => handleToggleStar(msg)}
//                                   className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
//                                 >
//                                   <HiBookmark
//                                     className={`w-3.5 h-3.5 flex-shrink-0 ${isStarred ? 'text-amber-300' : 'text-slate-400'
//                                       }`}
//                                   />
//                                   <span>{isStarred ? 'Unstar' : 'Star'}</span>
//                                 </button>

//                                 <div className="my-1 border-t border-slate-800/80" />

//                                 <button
//                                   type="button"
//                                   onClick={() => {
//                                     setActiveMenuMsgId('');
//                                     setDeleteModalMsg(msg);
//                                   }}
//                                   className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-950/50 flex items-center gap-2.5 cursor-pointer"
//                                 >
//                                   <HiTrash className="w-3.5 h-3.5 flex-shrink-0" />
//                                   <span>Delete</span>
//                                 </button>
//                               </div>
//                             )}

//                             <div
//                               data-msg-bubble="true"
//                               onClick={(e) => handleBubbleClick(e, msg._id, isDeleted)}
//                               onPointerDown={(e) =>
//                                 handleBubblePointerDown(e, msg._id, isDeleted)
//                               }
//                               onPointerMove={handleBubblePointerMove}
//                               onPointerUp={handleBubblePointerUpOrCancel}
//                               onPointerCancel={handleBubblePointerUpOrCancel}
//                               onTouchStart={(e) => {
//                                 const t = e.touches?.[0];
//                                 if (t) {
//                                   handleBubblePointerDown(
//                                     {
//                                       ...e,
//                                       clientX: t.clientX,
//                                       clientY: t.clientY
//                                     },
//                                     msg._id,
//                                     isDeleted
//                                   );
//                                 }
//                               }}
//                               onTouchMove={(e) => {
//                                 const t = e.touches?.[0];
//                                 if (t) {
//                                   handleBubblePointerMove({
//                                     clientX: t.clientX,
//                                     clientY: t.clientY
//                                   });
//                                 }
//                               }}
//                               onTouchEnd={handleBubblePointerUpOrCancel}
//                               onTouchCancel={handleBubblePointerUpOrCancel}
//                               className={`select-none sm:select-text rounded-2xl px-3 sm:px-3.5 py-2 text-xs sm:text-sm shadow cursor-pointer ${isDeleted
//                                 ? 'bg-slate-900 border border-slate-800 text-slate-400 italic cursor-default'
//                                 : isMine
//                                   ? 'bg-indigo-600 text-white rounded-br-sm'
//                                   : 'bg-slate-800 text-slate-100 rounded-bl-sm'
//                                 }`}
//                             >
//                               {isDeleted ? (
//                                 <div className="flex items-center gap-1.5 text-xs">
//                                   <HiNoSymbol className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
//                                   <span>This message was deleted</span>
//                                 </div>
//                               ) : (
//                                 <>
//                                   {(msg.isPinned || isStarred) && (
//                                     <div className="mb-1 flex items-center gap-2 text-[10px] opacity-85">
//                                       {msg.isPinned && (
//                                         <span className="inline-flex items-center gap-0.5 text-amber-200">
//                                           <HiMapPin className="w-2.5 h-2.5" />
//                                           Pinned
//                                         </span>
//                                       )}
//                                       {isStarred && (
//                                         <span className="inline-flex items-center gap-0.5 text-amber-200">
//                                           <HiBookmark className="w-2.5 h-2.5" />
//                                           Starred
//                                         </span>
//                                       )}
//                                     </div>
//                                   )}

//                                   {msg.forwardedFrom?.messageId && (
//                                     <div className="mb-1 flex items-center gap-1 text-[10px] italic opacity-80">
//                                       <HiArrowUturnRight className="w-3 h-3 flex-shrink-0" />
//                                       <span>
//                                         Forwarded
//                                         {msg.forwardedFrom.senderName
//                                           ? ` from ${msg.forwardedFrom.senderName}`
//                                           : ''}
//                                       </span>
//                                     </div>
//                                   )}

//                                   {msg.replyTo &&
//                                     (msg.replyTo.text || msg.replyTo.senderName) && (
//                                       <div
//                                         onClick={(e) => {
//                                           e.stopPropagation();
//                                           scrollToMessage(msg.replyTo.messageId);
//                                         }}
//                                         className="mb-1.5 px-2.5 py-1 rounded-lg bg-black/25 border-l-2 border-sky-400 text-[11px] cursor-pointer"
//                                       >
//                                         <p className="font-bold text-sky-300 truncate">
//                                           {msg.replyTo.senderName || 'Reply'}
//                                         </p>
//                                         <p className="text-slate-200/90 truncate">
//                                           {msg.replyTo.text}
//                                         </p>
//                                       </div>
//                                     )}

//                                   {msg.messageType === 'image' && mediaSrc && (
//                                     <img
//                                       src={mediaSrc}
//                                       alt="Shared photo"
//                                       onClick={() =>
//                                         setLightboxMedia({
//                                           type: 'image',
//                                           src: mediaSrc
//                                         })
//                                       }
//                                       className="rounded-xl max-h-64 w-auto object-cover mb-1.5 cursor-pointer"
//                                     />
//                                   )}
//                                   {msg.messageType === 'video' && mediaSrc && (
//                                     <div className="relative mb-1.5">
//                                       <video
//                                         src={mediaSrc}
//                                         controls
//                                         playsInline
//                                         className="rounded-xl max-h-64 w-full"
//                                       />
//                                       <button
//                                         type="button"
//                                         onClick={() =>
//                                           setLightboxMedia({
//                                             type: 'video',
//                                             src: mediaSrc
//                                           })
//                                         }
//                                         className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/35 hover:bg-black/55 text-[10px] font-semibold text-slate-200 cursor-pointer"
//                                         title="Open video viewer with download"
//                                       >
//                                         <HiArrowsPointingOut className="w-3 h-3" />
//                                         <span>Expand / Download</span>
//                                       </button>
//                                     </div>
//                                   )}
//                                   {msg.messageType === 'audio' && mediaSrc && (
//                                     <audio
//                                       src={mediaSrc}
//                                       controls
//                                       className="max-w-full mb-1.5"
//                                     />
//                                   )}

//                                   {isEditing ? (
//                                     <div className="space-y-1.5 min-w-[200px]">
//                                       <textarea
//                                         rows={2}
//                                         value={editDraft}
//                                         onChange={(e) => setEditDraft(e.target.value)}
//                                         onKeyDown={(e) => {
//                                           if (e.key === 'Enter' && !e.shiftKey) {
//                                             e.preventDefault();
//                                             handleSaveEdit(msg._id);
//                                           } else if (e.key === 'Escape') {
//                                             cancelEditingMessage();
//                                           }
//                                         }}
//                                         className="w-full rounded-lg bg-slate-950/90 border border-indigo-300/40 px-2.5 py-1.5 text-xs text-white focus:outline-none"
//                                         autoFocus
//                                       />
//                                       <div className="flex items-center justify-end gap-1.5 text-[11px]">
//                                         <button
//                                           type="button"
//                                           onClick={cancelEditingMessage}
//                                           className="px-2 py-0.5 rounded bg-black/30 hover:bg-black/50 text-slate-200 cursor-pointer"
//                                         >
//                                           Cancel
//                                         </button>
//                                         <button
//                                           type="button"
//                                           disabled={savingEdit || !editDraft.trim()}
//                                           onClick={() => handleSaveEdit(msg._id)}
//                                           className="px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold flex items-center gap-1 cursor-pointer"
//                                         >
//                                           <HiCheck className="w-3 h-3" />
//                                           <span>{savingEdit ? 'Saving...' : 'Save'}</span>
//                                         </button>
//                                       </div>
//                                     </div>
//                                   ) : (
//                                     msg.text && (
//                                       <p className="break-words whitespace-pre-line leading-relaxed">
//                                         {msg.text}
//                                       </p>
//                                     )
//                                   )}

//                                   {activeReactionEntries.length > 0 && (
//                                     <div className="mt-1.5 flex flex-wrap items-center gap-1">
//                                       {activeReactionEntries.map(([emoji, users]) => {
//                                         const iReacted = users.includes(currentUserId);
//                                         return (
//                                           <button
//                                             key={emoji}
//                                             type="button"
//                                             onClick={() =>
//                                               handleToggleReaction(msg._id, emoji)
//                                             }
//                                             className={`px-1.5 py-0.5 rounded-full text-[11px] flex items-center gap-1 border cursor-pointer ${iReacted
//                                               ? 'bg-sky-500/25 border-sky-400/50 text-white font-semibold'
//                                               : 'bg-black/25 border-white/10 text-slate-200'
//                                               }`}
//                                           >
//                                             <span>{emoji}</span>
//                                             <span>{users.length}</span>
//                                           </button>
//                                         );
//                                       })}
//                                     </div>
//                                   )}
//                                 </>
//                               )}

//                               <div
//                                 className={`text-[10px] mt-1 flex items-center justify-end gap-1.5 ${isDeleted
//                                   ? 'text-slate-500'
//                                   : isMine
//                                     ? 'text-indigo-200/80'
//                                     : 'text-slate-400'
//                                   }`}
//                               >
//                                 {msg.expiresAt && !isDeleted && (
//                                   <span className="text-amber-300/90">
//                                     {formatExpiresIn(msg.expiresAt)}
//                                   </span>
//                                 )}
//                                 {msg.isEdited && !isDeleted && <span>(edited)</span>}
//                                 <span>{formatBubbleTime(msg.createdAt)}</span>
//                                 {isMine && !isDeleted && (
//                                   <span
//                                     className={
//                                       msg.readAt ? 'text-sky-200 font-semibold' : ''
//                                     }
//                                   >
//                                     {msg.readAt ? '• Read' : '• Sent'}
//                                   </span>
//                                 )}
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       </React.Fragment>
//                     );
//                   })
//                 )}
//                 <div ref={bottomRef} />
//               </div>

//               {showScrollBottom && (
//                 <button
//                   type="button"
//                   onClick={() =>
//                     bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
//                   }
//                   className="absolute bottom-16 right-4 z-20 w-9 h-9 rounded-full bg-slate-800/95 hover:bg-slate-700 border border-slate-700 text-slate-200 shadow-lg flex items-center justify-center cursor-pointer"
//                   title="Scroll to latest message"
//                   aria-label="Scroll to latest message"
//                 >
//                   <HiChevronDown className="w-5 h-5" />
//                 </button>
//               )}

//               {replyTarget && (
//                 <div className="px-3.5 py-2 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between text-xs flex-shrink-0">
//                   <div className="min-w-0 border-l-2 border-indigo-400 pl-2.5">
//                     <p className="text-[10px] font-bold text-indigo-300">
//                       Replying to {replyTarget.senderName}
//                     </p>
//                     <p className="text-slate-300 truncate">{replyTarget.text}</p>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={() => setReplyTarget(null)}
//                     className="text-slate-400 hover:text-white ml-3 cursor-pointer flex-shrink-0"
//                   >
//                     <HiXMark className="w-4 h-4" />
//                   </button>
//                 </div>
//               )}

//               {mediaFile && (
//                 <div className="px-3.5 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3 text-xs text-slate-300 flex-shrink-0">
//                   <div className="flex items-center gap-2.5 min-w-0">
//                     {mediaFile.type.startsWith('audio/') && mediaPreviewUrl && (
//                       <audio
//                         src={mediaPreviewUrl}
//                         controls
//                         className="h-8 max-w-[180px]"
//                       />
//                     )}
//                     <span className="truncate">Attached: {mediaFile.name}</span>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={() => setMediaFile(null)}
//                     className="text-rose-400 hover:text-rose-300 ml-3 cursor-pointer flex-shrink-0"
//                   >
//                     Remove
//                   </button>
//                 </div>
//               )}

//               <div className="relative flex-shrink-0 bg-slate-900 pb-[env(safe-area-inset-bottom)]">
//                 {emojiPickerOpen && !isRecording && (
//                   <div
//                     data-emoji-picker-box="true"
//                     className="absolute bottom-full mb-1.5 left-2 right-2 sm:left-4 sm:right-auto sm:w-80 z-30 p-2.5 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl space-y-2"
//                   >
//                     <div className="flex items-center justify-between gap-1 border-b border-slate-800 pb-1.5">
//                       <div className="flex items-center gap-1">
//                         <button
//                           type="button"
//                           onClick={() => setEmojiCategory('faces')}
//                           className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${emojiCategory === 'faces'
//                             ? 'bg-indigo-600 text-white'
//                             : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
//                             }`}
//                         >
//                           😀 Faces
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => setEmojiCategory('gestures')}
//                           className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${emojiCategory === 'gestures'
//                             ? 'bg-indigo-600 text-white'
//                             : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
//                             }`}
//                         >
//                           👍 Hands & ❤️
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => setEmojiCategory('symbols')}
//                           className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${emojiCategory === 'symbols'
//                             ? 'bg-indigo-600 text-white'
//                             : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
//                             }`}
//                         >
//                           🔥 More
//                         </button>
//                       </div>
//                       <button
//                         type="button"
//                         onClick={() => setEmojiPickerOpen(false)}
//                         className="p-1 text-slate-400 hover:text-white cursor-pointer"
//                         aria-label="Close emoji picker"
//                       >
//                         <HiXMark className="w-4 h-4" />
//                       </button>
//                     </div>

//                     <div className="h-44 overflow-y-auto overscroll-y-contain touch-pan-y grid grid-cols-8 gap-1 pr-0.5">
//                       {currentEmojiList.map((em) => (
//                         <button
//                           key={`${emojiCategory}-${em}`}
//                           type="button"
//                           onClick={() => handleInsertEmoji(em)}
//                           className="h-8 w-full rounded-lg hover:bg-slate-800 active:bg-slate-700 flex items-center justify-center text-lg cursor-pointer"
//                         >
//                           {em}
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 <form
//                   onSubmit={handleSend}
//                   className="w-full h-13 px-2 py-2 sm:px-4 bg-slate-900 border-t border-slate-800 flex items-center gap-1.5 sm:gap-2 min-w-0"
//                 >
//                   <input
//                     ref={fileInputRef}
//                     type="file"
//                     accept="image/*,video/*,audio/*"
//                     className="hidden"
//                     onChange={(e) => {
//                       const picked = e.target.files?.[0] || null;
//                       if (picked) {
//                         setErrorBanner('');
//                         setMediaFile(picked);
//                       }
//                     }}
//                   />

//                   <button
//                     type="button"
//                     onClick={() => openPicker('image/*,video/*,audio/*')}
//                     disabled={isRecording}
//                     className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 flex items-center justify-center cursor-pointer flex-shrink-0"
//                     title="Attach photo, video, or audio"
//                   >
//                     <HiPhoto className="w-4 h-4 sm:w-5 sm:h-5" />
//                   </button>

//                   {isRecording ? (
//                     <div className="flex-1 min-w-0 h-9 sm:h-10 px-3 rounded-full bg-rose-950/60 border border-rose-500/40 flex items-center justify-between gap-2">
//                       <div className="flex items-center gap-2 text-xs font-bold text-rose-200 truncate">
//                         <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping flex-shrink-0" />
//                         <span className="truncate">
//                           Rec {formatDuration(recordingSeconds)}
//                         </span>
//                       </div>
//                       <button
//                         type="button"
//                         onClick={() => stopVoiceRecording(true, false)}
//                         className="text-[11px] font-semibold text-rose-300 hover:text-white cursor-pointer flex-shrink-0"
//                       >
//                         Cancel
//                       </button>
//                     </div>
//                   ) : (
//                     <>
//                       <button
//                         type="button"
//                         data-emoji-toggle-btn="true"
//                         onClick={() => setEmojiPickerOpen((prev) => !prev)}
//                         className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center cursor-pointer flex-shrink-0 ${emojiPickerOpen
//                           ? 'bg-indigo-600 text-white'
//                           : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
//                           }`}
//                         title="Insert emoji"
//                       >
//                         <HiFaceSmile className="w-4 h-4 sm:w-5 sm:h-5" />
//                       </button>

//                       <button
//                         type="button"
//                         onClick={() => setSettingsMenuOpen((prev) => !prev)}
//                         className={`w-8 h-8 sm:w-auto sm:h-9 sm:px-2.5 rounded-full border text-[11px] font-semibold flex items-center justify-center sm:gap-1 cursor-pointer flex-shrink-0 ${autoDeleteDuration !== 'off'
//                           ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
//                           : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
//                           }`}
//                         title={`Auto-delete timer: ${activeAutoDeleteLabel}`}
//                       >
//                         <HiClock className="w-3.5 h-3.5" />
//                         <span className="hidden sm:inline">
//                           {autoDeleteDuration === 'off' ? 'Timer' : autoDeleteDuration}
//                         </span>
//                       </button>

//                       <input
//                         ref={textInputRef}
//                         type="text"
//                         value={text}
//                         onChange={(e) => setText(e.target.value)}
//                         placeholder="Write a message..."
//                         className="flex-1 min-w-0 bg-slate-950 border border-slate-800 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
//                       />
//                     </>
//                   )}

//                   {isRecording ? (
//                     <button
//                       type="button"
//                       onClick={() => stopVoiceRecording(false, true)}
//                       className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1 text-xs font-bold cursor-pointer flex-shrink-0"
//                       title="Send voice note"
//                     >
//                       <HiStop className="w-4 h-4" />
//                       <span>Send</span>
//                     </button>
//                   ) : text.trim() || mediaFile ? (
//                     <button
//                       type="submit"
//                       disabled={sending}
//                       className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white flex items-center justify-center cursor-pointer flex-shrink-0"
//                       aria-label="Send message"
//                     >
//                       <HiPaperAirplane className="w-4 h-4" />
//                     </button>
//                   ) : (
//                     <button
//                       type="button"
//                       onPointerDown={handleMicPointerDown}
//                       onPointerUp={handleMicPointerUp}
//                       onPointerCancel={handleMicPointerCancel}
//                       className="select-none touch-none w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center cursor-pointer flex-shrink-0"
//                       title="Hold to record voice note or tap"
//                       aria-label="Hold to record voice note"
//                     >
//                       <HiMicrophone className="w-4 h-4 sm:w-5 sm:h-5" />
//                     </button>
//                   )}
//                 </form>
//               </div>
//             </>
//           )}
//         </section>
//       </div>

//       {deleteConvTarget && (
//         <div
//           onClick={() => !deletingConv && setDeleteConvTarget(null)}
//           className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl"
//           >
//             <div>
//               <h3 className="text-sm font-bold text-white">Delete Conversation</h3>
//               <p className="text-xs text-slate-400 mt-1">
//                 Delete your chat history with{' '}
//                 <span className="text-white font-semibold">
//                   {deleteConvTarget.peerName}
//                 </span>
//                 ? If they send a new message later, the chat will reappear.
//               </p>
//             </div>

//             <div className="flex items-center justify-end gap-2">
//               <button
//                 type="button"
//                 disabled={deletingConv}
//                 onClick={() => setDeleteConvTarget(null)}
//                 className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-200 cursor-pointer"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 disabled={deletingConv}
//                 onClick={handleConfirmDeleteConversation}
//                 className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
//               >
//                 {deletingConv ? 'Deleting...' : 'Delete Chat'}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {lightboxMedia && (
//         <div
//           onClick={() => setLightboxMedia(null)}
//           className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="relative max-w-3xl w-full flex flex-col items-center gap-3"
//           >
//             <div className="self-end flex items-center gap-2">
//               <button
//                 type="button"
//                 disabled={downloadingMedia}
//                 onClick={handleDownloadLightboxMedia}
//                 className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
//               >
//                 <HiArrowDownTray className="w-4 h-4" />
//                 <span>{downloadingMedia ? 'Saving...' : 'Download'}</span>
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setLightboxMedia(null)}
//                 className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
//               >
//                 <HiXMark className="w-4 h-4" />
//                 <span>Close</span>
//               </button>
//             </div>

//             {lightboxMedia.type === 'video' ? (
//               <video
//                 src={lightboxMedia.src}
//                 controls
//                 autoPlay
//                 playsInline
//                 className="max-h-[80dvh] w-auto max-w-full rounded-xl"
//               />
//             ) : (
//               <img
//                 src={lightboxMedia.src}
//                 alt="Preview"
//                 className="max-h-[80dvh] w-auto max-w-full rounded-xl object-contain"
//               />
//             )}
//           </div>
//         </div>
//       )}

//       {deleteModalMsg && (
//         <div
//           onClick={() => !deletingMsg && setDeleteModalMsg(null)}
//           className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl"
//           >
//             <div>
//               <h3 className="text-sm font-bold text-white">Delete Message</h3>
//               <p className="text-xs text-slate-400 mt-1">
//                 Choose how you want to remove this message.
//               </p>
//             </div>

//             <div className="space-y-2">
//               {canDeleteForEveryone && (
//                 <button
//                   type="button"
//                   disabled={deletingMsg}
//                   onClick={() => handleConfirmDelete('everyone')}
//                   className="w-full px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-xs font-bold text-white flex items-center justify-between cursor-pointer"
//                 >
//                   <span>Delete for everyone</span>
//                   <span className="text-[10px] font-normal text-rose-100">
//                     Anytime
//                   </span>
//                 </button>
//               )}

//               <button
//                 type="button"
//                 disabled={deletingMsg}
//                 onClick={() => handleConfirmDelete('me')}
//                 className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-100 text-left cursor-pointer"
//               >
//                 Delete for me
//               </button>

//               <button
//                 type="button"
//                 disabled={deletingMsg}
//                 onClick={() => setDeleteModalMsg(null)}
//                 className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {forwardModalMsg && (
//         <div
//           onClick={() => !forwarding && setForwardModalMsg(null)}
//           className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
//           >
//             <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
//               <div>
//                 <h3 className="text-xs font-bold text-white">Forward Message</h3>
//                 <p className="text-[10px] text-slate-400">
//                   Available within 24 hours of sending (
//                   {formatRemainingTime(
//                     forwardModalMsg.createdAt,
//                     FORWARD_WINDOW_MS
//                   )}
//                   )
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => !forwarding && setForwardModalMsg(null)}
//                 className="text-slate-400 hover:text-white cursor-pointer"
//               >
//                 <HiXMark className="w-5 h-5" />
//               </button>
//             </div>

//             <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800 text-[11px] text-slate-300 truncate">
//               <span className="text-slate-500 mr-1.5">Message:</span>
//               {forwardModalMsg.text ||
//                 `Shared ${forwardModalMsg.messageType || 'media'}`}
//             </div>

//             <div className="p-3 border-b border-slate-800">
//               <input
//                 type="text"
//                 value={forwardSearch}
//                 onChange={(e) => setForwardSearch(e.target.value)}
//                 placeholder="Search recipient..."
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
//               />
//             </div>

//             <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
//               {filteredForwardTargets.length === 0 ? (
//                 <div className="p-6 text-center text-xs text-slate-400">
//                   No contacts available to forward to.
//                 </div>
//               ) : (
//                 filteredForwardTargets.map((u) => (
//                   <button
//                     key={u._id}
//                     type="button"
//                     disabled={forwarding}
//                     onClick={() => handleConfirmForward(u)}
//                     className="w-full px-4 py-2.5 hover:bg-slate-800/60 disabled:opacity-50 flex items-center justify-between gap-3 text-left cursor-pointer"
//                   >
//                     <div className="min-w-0">
//                       <div className="flex items-center gap-1.5">
//                         <p className="text-xs font-bold text-white truncate">
//                           {u.name}
//                         </p>
//                         {isLeaderRole(u.role) && (
//                           <HiCheckBadge className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
//                         )}
//                       </div>
//                       <p className="text-[10px] text-slate-400 truncate">
//                         {[u.sector, u.userName ? `@${u.userName}` : '', u.email]
//                           .filter(Boolean)
//                           .join(' • ')}
//                       </p>
//                     </div>
//                     <span className="text-[11px] font-semibold text-indigo-400 flex-shrink-0">
//                       {forwarding ? 'Sending...' : 'Forward'}
//                     </span>
//                   </button>
//                 ))
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {isNewChatOpen && (
//         <div
//           onClick={() => setIsNewChatOpen(false)}
//           className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
//           >
//             <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
//               <div>
//                 <h3 className="text-xs font-bold text-white">Start a Conversation</h3>
//                 <p className="text-[10px] text-slate-400">
//                   {currentUserIsLeader
//                     ? 'Select a user or another sector leader'
//                     : 'Select a department/sector to start chatting'}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setIsNewChatOpen(false)}
//                 className="text-slate-400 hover:text-white cursor-pointer"
//               >
//                 <HiXMark className="w-5 h-5" />
//               </button>
//             </div>

//             <div className="p-3 border-b border-slate-800">
//               <input
//                 type="text"
//                 value={directorySearch}
//                 onChange={(e) => setDirectorySearch(e.target.value)}
//                 placeholder="Search by name, sector, username, or email..."
//                 className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
//               />
//             </div>

//             <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
//               {loadingDirectory && filteredDirectory.length === 0 ? (
//                 <div className="p-6 text-center text-xs text-slate-400">
//                   Loading contacts...
//                 </div>
//               ) : filteredDirectory.length === 0 ? (
//                 <div className="p-6 text-center text-xs text-slate-400">
//                   No contacts available.
//                 </div>
//               ) : (
//                 filteredDirectory.map((u) => {
//                   const uIsLeader = isLeaderRole(u.role);
//                   const details = [
//                     u.isOnline ? 'Online' : 'Offline',
//                     u.sector || (uIsLeader ? 'Sector / Department' : 'User'),
//                     uIsLeader ? 'Sector Leader' : 'User',
//                     u.userName ? `@${u.userName}` : '',
//                     u.email || ''
//                   ].filter(Boolean);

//                   return (
//                     <button
//                       key={u._id}
//                       type="button"
//                       onClick={() => handleStartChatWithUser(u)}
//                       className="w-full px-4 py-2.5 hover:bg-slate-800/60 flex items-center justify-between gap-3 text-left cursor-pointer"
//                     >
//                       <div className="min-w-0">
//                         <div className="flex items-center gap-1.5">
//                           <span
//                             className={`w-2 h-2 rounded-full flex-shrink-0 ${u.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
//                               }`}
//                           />
//                           <p className="text-xs font-bold text-white truncate">
//                             {u.name}
//                           </p>
//                           {uIsLeader && (
//                             <HiCheckBadge className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
//                           )}
//                         </div>
//                         <p className="text-[10px] text-slate-400 truncate pl-3.5">
//                           {details.join(' • ')}
//                         </p>
//                       </div>
//                       <span className="text-[11px] font-semibold text-indigo-400 flex-shrink-0">
//                         Chat
//                       </span>
//                     </button>
//                   );
//                 })
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ChatPage;



import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  HiArrowLeft,
  HiMagnifyingGlass,
  HiPaperAirplane,
  HiPhoto,
  HiMicrophone,
  HiStop,
  HiVideoCamera,
  HiXMark,
  HiCheckBadge,
  HiChatBubbleLeftRight,
  HiPlus,
  HiTrash,
  HiArrowUturnLeft,
  HiPencilSquare,
  HiArrowUturnRight,
  HiCheck,
  HiNoSymbol,
  HiCog6Tooth,
  HiClock,
  HiBookmark,
  HiMapPin,
  HiClipboardDocument,
  HiFaceSmile,
  HiEnvelopeOpen,
  HiArrowDownTray,
  HiChevronDown,
  HiArrowsPointingOut,
  HiFlag
} from 'react-icons/hi2';

const BACKEND_URL = 'http://localhost:5000';

const EDIT_WINDOW_MS = 15 * 60 * 1000;         // 15 minutes
const FORWARD_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const PRESS_HOLD_MS = 350;                     // Press & hold threshold for menus
const MIC_HOLD_MS = 220;                       // Press & hold threshold for voice note

const AUTO_DELETE_OPTIONS = [
  { value: 'off', label: 'Off (Keep forever)' },
  { value: '1h', label: '1 Hour' },
  { value: '24h', label: '24 Hours' },
  { value: '7d', label: '7 Days' }
];

const REPORT_REASONS = [
  { value: 'harassment', label: 'Harassment or Abuse' },
  { value: 'spam', label: 'Spam or Unsolicited Messages' },
  { value: 'misinformation', label: 'Misinformation' },
  { value: 'inappropriate', label: 'Inappropriate Content' },
  { value: 'other', label: 'Other Policy Concern' }
];

const REACTION_EMOJIS = ['👍', '❤️', '😂', '🙏', '🔥', '😮'];

const EMOJI_CATEGORIES = {
  faces: [
    '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂',
    '🙂', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘',
    '😋', '😛', '😜', '🤪', '🤗', '🤭', '🤫', '🤔',
    '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄',
    '😔', '😪', '😴', '😷', '🤒', '🤕', '🥳', '😎',
    '🤓', '😕', '😟', '🙁', '😮', '😯', '😲', '😳',
    '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭',
    '😱', '😖', '😣', '😞', '😓', '😩', '😫', '😡'
  ],
  gestures: [
    '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏',
    '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆',
    '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜',
    '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💪',
    '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍',
    '🤎', '💔', '❤️‍🔥', '💕', '💞', '💓', '💗', '💖'
  ],
  symbols: [
    '🔥', '✨', '💫', '⭐', '🌟', '💥', '💯', '✅',
    '☑️', '❌', '⚠️', '🚫', '💬', '💭', '📢', '📌',
    '📍', '⏰', '⏳', '📅', '📁', '📄', '📊', '📈',
    '☕', '🍵', '🍞', '🍎', '🍌', '🌱', '🌿', '🌍',
    '⚽', '🏆', '🎯', '🎉', '🎊', '🎁', '💡', '🔧'
  ]
};

const isWithinWindow = (createdAt, windowMs) => {
  if (!createdAt) return false;
  const ts = new Date(createdAt).getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts <= windowMs;
};

const formatRemainingTime = (createdAt, windowMs) => {
  if (!createdAt) return '';
  const ts = new Date(createdAt).getTime();
  if (Number.isNaN(ts)) return '';
  const remainingMs = Math.max(0, windowMs - (Date.now() - ts));
  const totalMins = Math.ceil(remainingMs / 60000);
  if (totalMins >= 60) {
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return mins > 0 ? `${hrs}h ${mins}m left` : `${hrs}h left`;
  }
  return `${totalMins}m left`;
};

const formatExpiresIn = (expiresAt) => {
  if (!expiresAt) return '';
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Expiring';
  const totalMins = Math.ceil(diffMs / 60000);
  if (totalMins >= 60) {
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return mins > 0 ? `Auto-del ${hrs}h ${mins}m` : `Auto-del ${hrs}h`;
  }
  return `Auto-del ${totalMins}m`;
};

const resolveMediaUrl = (url = '') => {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('blob:') ||
    url.startsWith('data:')
  ) {
    return url;
  }
  const normalized = String(url).replace(/\\/g, '/');
  return `${BACKEND_URL}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
};

const getDownloadFilename = (src = '', type = 'image') => {
  try {
    const clean = String(src).split('?')[0].split('#')[0];
    const lastSeg = clean.substring(clean.lastIndexOf('/') + 1);
    if (lastSeg && lastSeg.includes('.')) {
      return lastSeg;
    }
  } catch {
    // fallback below
  }
  const ext = type === 'video' ? 'mp4' : 'jpg';
  return `bati-chat-${type}-${Date.now()}.${ext}`;
};

const extractId = (val) => {
  if (!val) return '';
  if (typeof val === 'object') {
    return String(val._id || val.id || val.userId || val._id?.$oid || '');
  }
  return String(val).trim();
};

const isTempId = (id) => String(id || '').startsWith('temp-');

const isLeaderRole = (role = '') => {
  const r = String(role || '').toLowerCase().trim();
  return (
    r === 'admin' ||
    r === 'superadmin' ||
    r === 'sector_admin' ||
    r === 'kentiba' ||
    r === 'poster'
  );
};

const pickFirstString = (...values) => {
  for (const v of values) {
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return '';
};

const isGenericFallbackName = (name = '') => {
  const n = String(name || '').trim().toLowerCase();
  return (
    !n ||
    n === 'account' ||
    n === 'user' ||
    n === 'member' ||
    n.startsWith('account (') ||
    n.startsWith('member (') ||
    n.startsWith('user (')
  );
};

const hasRealName = (name = '') => !isGenericFallbackName(name);

const buildPersonInfo = (raw, fallback = {}) => {
  const obj = typeof raw === 'object' && raw !== null ? raw : {};
  const fb = typeof fallback === 'object' && fallback !== null ? fallback : {};
  const posterObj =
    typeof obj.poster === 'object' && obj.poster !== null
      ? obj.poster
      : typeof fb.poster === 'object' && fb.poster !== null
        ? fb.poster
        : {};

  const id =
    extractId(raw) ||
    extractId(fb) ||
    extractId(obj.userId) ||
    extractId(fb.userId);

  const userName = pickFirstString(
    obj.userName,
    obj.username,
    posterObj.userName,
    posterObj.username,
    fb.userName,
    fb.username
  );

  const email = pickFirstString(obj.email, posterObj.email, fb.email);

  const sector = pickFirstString(
    obj.sector,
    posterObj.sector,
    fb.sector,
    obj.department,
    posterObj.department,
    fb.department
  );

  const role = pickFirstString(
    obj.role,
    posterObj.role,
    fb.role,
    sector ? 'admin' : 'user'
  );

  const status = pickFirstString(obj.status, posterObj.status, fb.status);

  const avatar = pickFirstString(
    obj.profilepic,
    obj.profilePicture,
    obj.avatar,
    obj.photo,
    obj.image,
    posterObj.profilepic,
    posterObj.profilePicture,
    posterObj.avatar,
    fb.profilepic,
    fb.avatar
  );

  const rawNameCandidate = pickFirstString(
    hasRealName(obj.name) ? obj.name : '',
    hasRealName(obj.fullName) ? obj.fullName : '',
    hasRealName(posterObj.name) ? posterObj.name : '',
    hasRealName(posterObj.fullName) ? posterObj.fullName : '',
    hasRealName(fb.name) ? fb.name : '',
    hasRealName(fb.fullName) ? fb.fullName : '',
    userName,
    email ? email.split('@')[0] : '',
    sector
  );

  const displayName =
    rawNameCandidate || (id ? `Member (${id.slice(-4)})` : 'Member');

  const isOnline = Boolean(obj.isOnline ?? fb.isOnline ?? false);
  const lastSeen = obj.lastSeen || obj.updatedAt || fb.lastSeen || null;

  return {
    _id: id,
    name: displayName,
    userName,
    email,
    role,
    sector,
    status,
    avatar,
    isOnline,
    lastSeen
  };
};

const mergeTwoPeople = (primary, secondary) => {
  if (!primary && !secondary) return null;
  const a = primary || {};
  const b = secondary || {};
  const id = a._id || b._id || '';

  const bestName = hasRealName(a.name)
    ? a.name
    : hasRealName(b.name)
      ? b.name
      : a.name || b.name || (id ? `Member (${id.slice(-4)})` : 'Member');

  return {
    _id: id,
    name: bestName,
    userName: a.userName || b.userName || '',
    email: a.email || b.email || '',
    role: isLeaderRole(a.role)
      ? a.role
      : isLeaderRole(b.role)
        ? b.role
        : a.role || b.role || 'user',
    sector: a.sector || b.sector || '',
    status: a.status || b.status || '',
    avatar: a.avatar || b.avatar || '',
    isOnline: a.isOnline !== undefined ? Boolean(a.isOnline) : Boolean(b.isOnline),
    lastSeen: a.lastSeen || b.lastSeen || null
  };
};

const mergePersonWithLookup = (person, lookupMap) => {
  if (!person) return null;
  const known = person._id && lookupMap ? lookupMap.get(String(person._id)) : null;
  if (!known) return person;
  return mergeTwoPeople(person, known);
};

const getOtherParticipant = (conv, currentUserId, lookupMap) => {
  const meStr = String(currentUserId || '').trim();

  if (conv?.peer && typeof conv.peer === 'object') {
    const backendPeer = buildPersonInfo(conv.peer, { sector: conv?.sector || '' });
    if (backendPeer._id && backendPeer._id !== meStr) {
      return mergePersonWithLookup(backendPeer, lookupMap);
    }
  }

  const rawList = [
    ...(Array.isArray(conv?.participants) ? conv.participants : []),
    ...(Array.isArray(conv?.members) ? conv.members : []),
    ...(Array.isArray(conv?.users) ? conv.users : [])
  ];

  let other = rawList.find((p) => {
    const pid = extractId(p);
    return pid && pid !== meStr;
  });

  if (!other) {
    const candidates = [
      conv?.otherUser,
      conv?.recipient,
      conv?.senderId,
      conv?.recipientId,
      conv?.lastMessage?.senderId
    ].filter(Boolean);

    other = candidates.find((c) => {
      const cid = extractId(c);
      return cid && cid !== meStr;
    });
  }

  const built = buildPersonInfo(other, {
    sector: conv?.sector || ''
  });

  return mergePersonWithLookup(built, lookupMap);
};

const getConversationUnreadCount = (conv, currentUserId) => {
  if (!conv) return 0;
  if (typeof conv.unreadCount === 'number') return Math.max(0, conv.unreadCount);
  const uid = String(currentUserId || '').trim();
  if (!uid || !conv.unreadCounts) return 0;
  if (conv.unreadCounts instanceof Map) {
    return Math.max(0, Number(conv.unreadCounts.get(uid) || 0));
  }
  if (typeof conv.unreadCounts === 'object') {
    return Math.max(0, Number(conv.unreadCounts[uid] || 0));
  }
  return 0;
};

const formatListTime = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';

  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  if (sameDay) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
  if (diffDays < 7) {
    return d.toLocaleDateString([], { weekday: 'short' });
  }

  return d.toLocaleDateString([], {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const formatDateDivider = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((today - target) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString([], {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

const formatBubbleTime = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const formatDuration = (totalSeconds = 0) => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const getPreviewMeta = (conv) => {
  const last = conv?.lastMessage;
  if (last && typeof last === 'object') {
    if (last.text && String(last.text).trim()) {
      return { text: String(last.text).trim(), type: last.messageType || 'text' };
    }
    if (last.messageType === 'image') return { text: 'Photo', type: 'image' };
    if (last.messageType === 'video') return { text: 'Video', type: 'video' };
    if (last.messageType === 'audio') return { text: 'Voice message', type: 'audio' };
  }
  if (typeof last === 'string' && last.trim()) {
    return { text: last.trim(), type: 'text' };
  }
  return { text: 'No messages yet', type: 'text' };
};

const avatarPalette = [
  'bg-sky-600',
  'bg-indigo-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-violet-600'
];

const getAvatarColor = (label = '') => {
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) {
    hash = label.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarPalette[Math.abs(hash) % avatarPalette.length];
};

const ChatPage = () => {
  const { currentUser } = useSelector((state) => state.user || {});
  const currentUserId = extractId(currentUser);
  const currentUserIsLeader = isLeaderRole(currentUser?.role);
  const currentUserSector = String(currentUser?.sector || '')
    .trim()
    .toLowerCase();

  const navigate = useNavigate();
  const { conversationId: paramConvId } = useParams();
  const [searchParams] = useSearchParams();

  const queryTargetUserId = searchParams.get('targetUserId') || '';
  const queryTargetName = searchParams.get('targetName') || '';
  const queryTargetRole = searchParams.get('targetRole') || '';
  const queryTargetSector = searchParams.get('targetSector') || '';
  const queryPostId = searchParams.get('postId') || '';

  const [conversations, setConversations] = useState([]);
  const [convFilter, setConvFilter] = useState('all'); // 'all' | 'unread'
  const [pinnedConvIds, setPinnedConvIds] = useState(() => {
    if (!currentUserId || typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(`chatPinnedConvs_${currentUserId}`);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  });
  const [messageReactions, setMessageReactions] = useState(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem('chatMessageReactions_v1');
      return raw && typeof JSON.parse(raw) === 'object' ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Press-and-hold / right-click menus & confirmation modals
  const [activeMenuMsgId, setActiveMenuMsgId] = useState('');
  const [activeConvMenuKey, setActiveConvMenuKey] = useState('');
  const [deleteConvTarget, setDeleteConvTarget] = useState(null);
  const [deletingConv, setDeletingConv] = useState(false);

  // Report modal & status banner
  const [reportTarget, setReportTarget] = useState(null);
  // { targetType: 'message' | 'conversation', targetId, conversationId, previewText }
  const [reportReason, setReportReason] = useState('harassment');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  // Chat-blocked restriction state
  const [chatBlockedInfo, setChatBlockedInfo] = useState(null);
  // { blocked: true, reason?: string, until?: string }

  const [copiedMsgId, setCopiedMsgId] = useState('');
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [emojiCategory, setEmojiCategory] = useState('faces');

  const [loadingConvs, setLoadingConvs] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [activeConvId, setActiveConvId] = useState(paramConvId || '');
  const [activePeerId, setActivePeerId] = useState(queryTargetUserId || '');
  const [selectedPeer, setSelectedPeer] = useState(
    queryTargetUserId
      ? buildPersonInfo(null, {
        _id: queryTargetUserId,
        name: queryTargetName,
        role: queryTargetRole,
        sector: queryTargetSector
      })
      : null
  );
  const [activePostId, setActivePostId] = useState(queryPostId || '');

  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [text, setText] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState('');
  const [replyTarget, setReplyTarget] = useState(null);
  const [threadSearchOpen, setThreadSearchOpen] = useState(false);
  const [threadSearchQuery, setThreadSearchQuery] = useState('');
  const [starredOnly, setStarredOnly] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const [autoDeleteDuration, setAutoDeleteDuration] = useState('off');
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState(null);
  const [downloadingMedia, setDownloadingMedia] = useState(false);

  const [editingMsgId, setEditingMsgId] = useState('');
  const [editDraft, setEditDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteModalMsg, setDeleteModalMsg] = useState(null);
  const [deletingMsg, setDeletingMsg] = useState(false);

  const [forwardModalMsg, setForwardModalMsg] = useState(null);
  const [forwardSearch, setForwardSearch] = useState('');
  const [forwarding, setForwarding] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const [mobilePane, setMobilePane] = useState(
    paramConvId || queryTargetUserId ? 'thread' : 'list'
  );

  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [directoryContacts, setDirectoryContacts] = useState([]);
  const [learnedPeers, setLearnedPeers] = useState(() => {
    if (!currentUserId || typeof window === 'undefined') return {};
    try {
      const raw = window.sessionStorage.getItem(`chatLearnedPeers_${currentUserId}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [directorySearch, setDirectorySearch] = useState('');
  const [userCreatedSectors, setUserCreatedSectors] = useState([]);

  const requestSeqRef = useRef(0);
  const abortControllerRef = useRef(null);
  const fileInputRef = useRef(null);
  const textInputRef = useRef(null);
  const bottomRef = useRef(null);
  const messagesScrollRef = useRef(null);
  const messageNodeRefs = useRef({});
  const conversationsRef = useRef([]);
  const readConvIdsRef = useRef(new Set());

  const holdTimerRef = useRef(null);
  const holdStartPosRef = useRef({ x: 0, y: 0 });
  const holdOpenedRef = useRef(false);

  const convHoldTimerRef = useRef(null);
  const convHoldStartPosRef = useRef({ x: 0, y: 0 });
  const convHoldOpenedRef = useRef(false);

  const micHoldTimerRef = useRef(null);
  const micHoldActiveRef = useRef(false);

  const mediaRecorderRef = useRef(null);
  const audioStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const discardAudioRef = useRef(false);
  const sendVoiceAfterStopRef = useRef(false);

  const showNotice = useCallback((msg) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? '' : prev));
    }, 3500);
  }, []);

  const syncBlockStateFromPayload = useCallback((data = {}) => {
    if (data?.chatBlocked || data?.blockedFromChat) {
      setChatBlockedInfo({
        blocked: true,
        reason: data.chatBlockReason || data.reason || '',
        until: data.chatBlockedUntil || data.blockedUntil || null
      });
      return true;
    }
    const msgLower = String(data?.message || '').toLowerCase();
    if (msgLower.includes('blocked from chat') || msgLower.includes('chat access')) {
      setChatBlockedInfo({
        blocked: true,
        reason: data.message,
        until: data.chatBlockedUntil || null
      });
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  useEffect(() => {
    if (!activeMenuMsgId) return;
    const handleDocClick = (e) => {
      if (e.target.closest('[data-msg-menu-container="true"]')) return;
      if (e.target.closest('[data-msg-bubble="true"]')) return;
      setActiveMenuMsgId('');
    };
    document.addEventListener('pointerdown', handleDocClick);
    return () => document.removeEventListener('pointerdown', handleDocClick);
  }, [activeMenuMsgId]);

  useEffect(() => {
    if (!activeConvMenuKey) return;
    const handleConvOutside = (e) => {
      if (e.target.closest('[data-conv-menu-container="true"]')) return;
      if (e.target.closest('[data-conv-row="true"]')) return;
      setActiveConvMenuKey('');
    };
    document.addEventListener('pointerdown', handleConvOutside);
    return () => document.removeEventListener('pointerdown', handleConvOutside);
  }, [activeConvMenuKey]);

  useEffect(() => {
    if (!emojiPickerOpen) return;
    const handleEmojiOutside = (e) => {
      if (e.target.closest('[data-emoji-picker-box="true"]')) return;
      if (e.target.closest('[data-emoji-toggle-btn="true"]')) return;
      setEmojiPickerOpen(false);
    };
    document.addEventListener('pointerdown', handleEmojiOutside);
    return () => document.removeEventListener('pointerdown', handleEmojiOutside);
  }, [emojiPickerOpen]);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const clearConvHoldTimer = useCallback(() => {
    if (convHoldTimerRef.current) {
      clearTimeout(convHoldTimerRef.current);
      convHoldTimerRef.current = null;
    }
  }, []);

  const clearMicHoldTimer = useCallback(() => {
    if (micHoldTimerRef.current) {
      clearTimeout(micHoldTimerRef.current);
      micHoldTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearHoldTimer();
      clearConvHoldTimer();
      clearMicHoldTimer();
    };
  }, [clearHoldTimer, clearConvHoldTimer, clearMicHoldTimer]);

  const handleBubblePointerDown = (e, msgId, isDeleted) => {
    if (isDeleted || !msgId || isTempId(msgId)) return;
    if (e.target.closest('button, audio, video, img, textarea, a')) return;

    holdOpenedRef.current = false;
    holdStartPosRef.current = { x: e.clientX, y: e.clientY };
    clearHoldTimer();

    holdTimerRef.current = setTimeout(() => {
      holdOpenedRef.current = true;
      setActiveConvMenuKey('');
      setActiveMenuMsgId(String(msgId));
    }, PRESS_HOLD_MS);
  };

  const handleBubblePointerMove = (e) => {
    if (!holdTimerRef.current) return;
    const dx = Math.abs(e.clientX - holdStartPosRef.current.x);
    const dy = Math.abs(e.clientY - holdStartPosRef.current.y);
    if (dx > 8 || dy > 8) {
      clearHoldTimer();
    }
  };

  const handleBubblePointerUpOrCancel = () => {
    clearHoldTimer();
  };

  const handleBubbleClick = (e, msgId, isDeleted) => {
    if (isDeleted || !msgId || isTempId(msgId)) return;
    if (e.target.closest('button, audio, video, img, textarea, a')) return;
    if (holdOpenedRef.current) {
      holdOpenedRef.current = false;
      return;
    }
    setActiveMenuMsgId((prev) => (prev === String(msgId) ? '' : String(msgId)));
  };

  const handleConvPointerDown = (e, rowKey) => {
    if (!rowKey || e.button === 2) return;
    convHoldOpenedRef.current = false;
    convHoldStartPosRef.current = { x: e.clientX, y: e.clientY };
    clearConvHoldTimer();

    convHoldTimerRef.current = setTimeout(() => {
      convHoldOpenedRef.current = true;
      setActiveMenuMsgId('');
      setActiveConvMenuKey(String(rowKey));
    }, PRESS_HOLD_MS);
  };

  const handleConvPointerMove = (e) => {
    if (!convHoldTimerRef.current) return;
    const dx = Math.abs(e.clientX - convHoldStartPosRef.current.x);
    const dy = Math.abs(e.clientY - convHoldStartPosRef.current.y);
    if (dx > 8 || dy > 8) {
      clearConvHoldTimer();
    }
  };

  const handleConvPointerUpOrCancel = () => {
    clearConvHoldTimer();
  };

  const handleConvContextMenu = (e, rowKey) => {
    e.preventDefault();
    clearConvHoldTimer();
    convHoldOpenedRef.current = true;
    setActiveMenuMsgId('');
    setActiveConvMenuKey(String(rowKey));
  };

  const handleDownloadLightboxMedia = async () => {
    if (!lightboxMedia?.src || downloadingMedia) return;
    const { src, type = 'image' } = lightboxMedia;
    const filename = getDownloadFilename(src, type);

    try {
      setDownloadingMedia(true);
      const response = await fetch(src);
      if (!response.ok) throw new Error('Fetch failed');
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
    } catch {
      const link = document.createElement('a');
      link.href = src;
      link.download = filename;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloadingMedia(false);
    }
  };

  const scrollToMessage = (msgId) => {
    if (!msgId) return;
    const el = messageNodeRefs.current[String(msgId)];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleMessagesScroll = () => {
    const el = messagesScrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 160);
  };

  useEffect(() => {
    if (!currentUserId || typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(`chatPinnedConvs_${currentUserId}`);
      const parsed = raw ? JSON.parse(raw) : [];
      setPinnedConvIds(Array.isArray(parsed) ? parsed.map(String) : []);
    } catch {
      // ignore
    }
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId || typeof window === 'undefined') return;
    try {
      localStorage.setItem(
        `chatPinnedConvs_${currentUserId}`,
        JSON.stringify(pinnedConvIds)
      );
    } catch {
      // ignore
    }
  }, [currentUserId, pinnedConvIds]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(
        'chatMessageReactions_v1',
        JSON.stringify(messageReactions)
      );
    } catch {
      // ignore
    }
  }, [messageReactions]);

  const handleCopyMessage = async (msg) => {
    const content = String(msg?.text || '').trim();
    if (!content) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(content);
      } else {
        const area = document.createElement('textarea');
        area.value = content;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopiedMsgId(String(msg._id));
      setTimeout(() => {
        setCopiedMsgId('');
        setActiveMenuMsgId('');
      }, 900);
    } catch {
      setErrorBanner('Unable to copy text to clipboard.');
    }
  };

  const handleOpenReportModal = ({
    targetType,
    targetId,
    conversationId = '',
    previewText = ''
  }) => {
    setActiveMenuMsgId('');
    setActiveConvMenuKey('');
    setErrorBanner('');
    setReportReason('harassment');
    setReportDetails('');
    setReportTarget({
      targetType,
      targetId: String(targetId || ''),
      conversationId: String(conversationId || activeConvId || ''),
      previewText: String(previewText || '').slice(0, 120)
    });
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportTarget?.targetId || !currentUserId || submittingReport) return;

    const reasonLabel =
      REPORT_REASONS.find((r) => r.value === reportReason)?.label || reportReason;
    const combinedReason = reportDetails.trim()
      ? `${reasonLabel}: ${reportDetails.trim()}`
      : reasonLabel;

    try {
      setSubmittingReport(true);
      setErrorBanner('');
      const res = await fetch('/baseApi/ChatRouter/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: currentUserId,
          reportedBy: currentUserId,
          targetType: reportTarget.targetType,
          targetId: reportTarget.targetId,
          conversationId: reportTarget.conversationId || undefined,
          reason: combinedReason
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorBanner(data.message || 'Failed to submit report.');
        return;
      }

      setReportTarget(null);
      setReportDetails('');
      showNotice('Report submitted to Kentiba moderation queue.');
    } catch (err) {
      setErrorBanner(err.message || 'Network error while submitting report.');
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleInsertEmoji = (emoji) => {
    setText((prev) => `${prev}${emoji}`);
  };

  const handleToggleReaction = (msgId, emoji) => {
    if (!msgId || !emoji || !currentUserId) return;
    const mid = String(msgId);
    const uid = String(currentUserId);
    setMessageReactions((prev) => {
      const currentForMsg = { ...(prev[mid] || {}) };
      const usersForEmoji = Array.isArray(currentForMsg[emoji])
        ? [...currentForMsg[emoji]]
        : [];
      const idx = usersForEmoji.indexOf(uid);
      if (idx >= 0) {
        usersForEmoji.splice(idx, 1);
      } else {
        usersForEmoji.push(uid);
      }
      if (usersForEmoji.length === 0) {
        delete currentForMsg[emoji];
      } else {
        currentForMsg[emoji] = usersForEmoji;
      }
      return {
        ...prev,
        [mid]: currentForMsg
      };
    });
    setActiveMenuMsgId('');
  };

  useEffect(() => {
    if (!mediaFile) {
      setMediaPreviewUrl('');
      return;
    }
    const objUrl = URL.createObjectURL(mediaFile);
    setMediaPreviewUrl(objUrl);
    return () => URL.revokeObjectURL(objUrl);
  }, [mediaFile]);

  const syncGlobalUnreadBadge = useCallback(
    (convList, explicitTotal = null) => {
      if (!currentUserId || typeof window === 'undefined') return;
      const total =
        typeof explicitTotal === 'number'
          ? Math.max(0, explicitTotal)
          : (convList || []).reduce(
            (acc, c) => acc + getConversationUnreadCount(c, currentUserId),
            0
          );
      try {
        localStorage.setItem(`chatUnreadCount_${currentUserId}`, String(total));
      } catch {
        // ignore storage error
      }
      window.dispatchEvent(
        new CustomEvent('chat:unread:updated', {
          detail: { userId: currentUserId, totalUnreadCount: total }
        })
      );
    },
    [currentUserId]
  );

  const markConversationReadRemote = useCallback(
    async (convId) => {
      if (!currentUserId || !convId) return;
      const cidStr = String(convId);
      readConvIdsRef.current.add(cidStr);

      let nextTotalFromState = 0;

      setConversations((prev) => {
        const updated = prev.map((c) => {
          const isTarget =
            String(c._id) === cidStr || readConvIdsRef.current.has(String(c._id));
          return isTarget
            ? {
              ...c,
              unreadCount: 0,
              unreadCounts: {
                ...(c.unreadCounts && typeof c.unreadCounts === 'object'
                  ? c.unreadCounts
                  : {}),
                [String(currentUserId)]: 0
              }
            }
            : c;
        });

        nextTotalFromState = updated.reduce(
          (acc, c) => acc + getConversationUnreadCount(c, currentUserId),
          0
        );
        syncGlobalUnreadBadge(updated, nextTotalFromState);
        return updated;
      });

      try {
        const res = await fetch('/baseApi/ChatRouter/mark-read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          keepalive: true,
          body: JSON.stringify({
            userId: currentUserId,
            conversationId: cidStr
          })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && typeof data.totalUnreadCount === 'number') {
          const finalCount = Math.min(nextTotalFromState, data.totalUnreadCount);
          syncGlobalUnreadBadge(null, finalCount);
        }
      } catch {
        // ignore transient error
      }
    },
    [currentUserId, syncGlobalUnreadBadge]
  );

  const loadConversations = useCallback(
    async (silent = false) => {
      if (!currentUserId) return;
      try {
        if (!silent) setLoadingConvs(true);
        const res = await fetch(
          `/baseApi/ChatRouter/conversations?userId=${encodeURIComponent(currentUserId)}`,
          { credentials: 'include' }
        );
        const data = await res.json().catch(() => ({}));
        syncBlockStateFromPayload(data);

        if (res.ok && Array.isArray(data.conversations)) {
          const prevById = new Map(
            (conversationsRef.current || []).map((c) => [String(c._id), c])
          );

          const normalized = data.conversations.map((incomingConv) => {
            const cid = String(incomingConv._id);
            const prevConv = prevById.get(cid);
            const incomingPeer = incomingConv.peer
              ? buildPersonInfo(incomingConv.peer)
              : null;
            const prevPeer = prevConv?.peer
              ? buildPersonInfo(prevConv.peer)
              : null;
            const mergedPeer =
              incomingPeer || prevPeer
                ? mergeTwoPeople(incomingPeer, prevPeer)
                : null;

            if (
              mergedPeer?._id &&
              mergedPeer._id !== currentUserId &&
              hasRealName(mergedPeer.name)
            ) {
              recordLearnedPeer(mergedPeer);
            }

            (incomingConv.participants || []).forEach((p) => {
              const info = buildPersonInfo(p);
              if (info._id && info._id !== currentUserId && hasRealName(info.name)) {
                recordLearnedPeer(info);
              }
            });

            const isReadOrOpen =
              (activeConvId && cid === String(activeConvId)) ||
              readConvIdsRef.current.has(cid);
            const unreadCount = isReadOrOpen
              ? 0
              : getConversationUnreadCount(incomingConv, currentUserId);

            return {
              ...prevConv,
              ...incomingConv,
              unreadCount,
              peer: mergedPeer || incomingConv.peer || prevConv?.peer || null
            };
          });

          setConversations(normalized);
          const computedTotal = normalized.reduce(
            (acc, c) => acc + getConversationUnreadCount(c, currentUserId),
            0
          );
          syncGlobalUnreadBadge(normalized, computedTotal);
        }
      } catch {
        // keep current list on transient error
      } finally {
        if (!silent) setLoadingConvs(false);
      }
    },
    [currentUserId, activeConvId, syncGlobalUnreadBadge, syncBlockStateFromPayload] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handleMarkUnread = async (conv) => {
    setActiveConvMenuKey('');
    if (!currentUserId || !conv?._id) return;
    const cidStr = String(conv._id);
    readConvIdsRef.current.delete(cidStr);
    try {
      await fetch('/baseApi/ChatRouter/mark-unread', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUserId, conversationId: cidStr })
      });
      await loadConversations(true);
    } catch {
      // ignore
    }
  };

  const requestDeleteConversation = (conv, peer) => {
    setActiveConvMenuKey('');
    if (!conv?._id) return;
    setDeleteConvTarget({
      conv,
      peerName: peer?.name || 'this conversation'
    });
  };

  const handleConfirmDeleteConversation = async () => {
    const targetConv = deleteConvTarget?.conv;
    if (!targetConv?._id || !currentUserId || deletingConv) return;
    const cid = String(targetConv._id);

    setDeletingConv(true);
    setErrorBanner('');
    setConversations((prev) => prev.filter((c) => String(c._id) !== cid));

    if (String(activeConvId) === cid) {
      setActiveConvId('');
      setActivePeerId('');
      setSelectedPeer(null);
      setMessages([]);
      setMobilePane('list');
      navigate('/chat', { replace: true });
    }

    try {
      const res = await fetch(
        `/baseApi/ChatRouter/conversations/${cid}?userId=${encodeURIComponent(
          currentUserId
        )}`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ userId: currentUserId })
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await loadConversations(true);
        setErrorBanner(data.message || 'Unable to delete conversation.');
      }
      setDeleteConvTarget(null);
    } catch {
      await loadConversations(true);
      setErrorBanner('Network error while deleting conversation.');
      setDeleteConvTarget(null);
    } finally {
      setDeletingConv(false);
    }
  };

  useEffect(() => {
    if (!currentUserId || typeof window === 'undefined') return;
    try {
      const raw = window.sessionStorage.getItem(`chatLearnedPeers_${currentUserId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          setLearnedPeers((prev) => {
            const merged = { ...prev };
            Object.values(parsed).forEach((item) => {
              if (item?._id) {
                merged[String(item._id)] = mergeTwoPeople(
                  merged[String(item._id)],
                  item
                );
              }
            });
            return merged;
          });
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId || typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(
        `chatLearnedPeers_${currentUserId}`,
        JSON.stringify(learnedPeers)
      );
    } catch {
      // ignore storage errors
    }
  }, [currentUserId, learnedPeers]);

  const recordLearnedPeer = useCallback((person) => {
    if (!person || !person._id) return;
    const pid = String(person._id);
    setLearnedPeers((prev) => {
      const existing = prev[pid] || null;
      const merged = mergeTwoPeople(person, existing);
      if (!merged) return prev;

      if (
        existing &&
        existing.name === merged.name &&
        existing.userName === merged.userName &&
        existing.email === merged.email &&
        existing.role === merged.role &&
        existing.sector === merged.sector &&
        existing.status === merged.status &&
        existing.avatar === merged.avatar &&
        existing.isOnline === merged.isOnline
      ) {
        return prev;
      }

      return {
        ...prev,
        [pid]: merged
      };
    });
  }, []);

  const upsertConversationInState = useCallback(
    (incomingConv) => {
      if (!incomingConv?._id) return;
      const cid = String(incomingConv._id);
      setConversations((prev) => {
        const existing = prev.find((c) => String(c._id) === cid);
        const mergedPeer = mergeTwoPeople(
          incomingConv.peer ? buildPersonInfo(incomingConv.peer) : null,
          existing?.peer ? buildPersonInfo(existing.peer) : null
        );
        if (mergedPeer?._id && mergedPeer._id !== currentUserId && hasRealName(mergedPeer.name)) {
          recordLearnedPeer(mergedPeer);
        }

        const isReadOrOpen =
          (activeConvId && String(activeConvId) === cid) ||
          readConvIdsRef.current.has(cid);

        const mergedConv = {
          ...existing,
          ...incomingConv,
          unreadCount: isReadOrOpen
            ? 0
            : Number(incomingConv.unreadCount ?? existing?.unreadCount ?? 0),
          peer: mergedPeer || incomingConv.peer || existing?.peer || null
        };

        const withoutCurrent = prev.filter((c) => String(c._id) !== cid);
        const nextList = [mergedConv, ...withoutCurrent].sort(
          (a, b) =>
            new Date(b.lastMessage?.createdAt || b.updatedAt || 0) -
            new Date(a.lastMessage?.createdAt || a.updatedAt || 0)
        );
        syncGlobalUnreadBadge(nextList);
        return nextList;
      });
    },
    [currentUserId, activeConvId, recordLearnedPeer, syncGlobalUnreadBadge]
  );

  const contactsById = useMemo(() => {
    const map = new Map();
    directoryContacts.forEach((c) => {
      if (c?._id) {
        map.set(String(c._id), c);
      }
    });
    Object.values(learnedPeers).forEach((lp) => {
      if (lp?._id) {
        const existing = map.get(String(lp._id));
        map.set(String(lp._id), mergeTwoPeople(lp, existing));
      }
    });
    return map;
  }, [directoryContacts, learnedPeers]);

  const handleTogglePinConversation = useCallback(
    (conv) => {
      setActiveConvMenuKey('');
      const key = String(
        conv?._id || getOtherParticipant(conv, currentUserId, contactsById)?._id || ''
      );
      if (!key) return;
      setPinnedConvIds((prev) =>
        prev.includes(key) ? prev.filter((id) => id !== key) : [key, ...prev]
      );
    },
    [currentUserId, contactsById]
  );

  const resolvedSelectedPeer = useMemo(() => {
    return mergePersonWithLookup(selectedPeer, contactsById);
  }, [selectedPeer, contactsById]);

  useEffect(() => {
    if (resolvedSelectedPeer?._id) {
      recordLearnedPeer(resolvedSelectedPeer);
    }
  }, [resolvedSelectedPeer, recordLearnedPeer]);

  const openPicker = useCallback((acceptStr, captureMode = null) => {
    if (!fileInputRef.current) return;
    fileInputRef.current.accept = acceptStr;
    if (captureMode) {
      fileInputRef.current.setAttribute('capture', captureMode);
    } else {
      fileInputRef.current.removeAttribute('capture');
    }
    fileInputRef.current.value = '';
    fileInputRef.current.click();
  }, []);

  const stopRecordingCleanup = useCallback(() => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    setIsRecording(false);
    setRecordingSeconds(0);
  }, []);

  useEffect(() => {
    return () => {
      discardAudioRef.current = true;
      sendVoiceAfterStopRef.current = false;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      stopRecordingCleanup();
    };
  }, [stopRecordingCleanup]);

  const sendDirectMediaFile = useCallback(
    async (fileToSend) => {
      if (!fileToSend || !currentUserId) return;
      if (chatBlockedInfo?.blocked) {
        setErrorBanner('Your chat access is currently restricted.');
        return;
      }
      const peerId = activePeerId || extractId(resolvedSelectedPeer) || '';
      if (!peerId) {
        setMediaFile(fileToSend);
        return;
      }

      const tempId = `temp-${Date.now()}`;
      const inferredType = fileToSend.type.startsWith('video/')
        ? 'video'
        : fileToSend.type.startsWith('audio/')
          ? 'audio'
          : 'image';
      const optimisticUrl = URL.createObjectURL(fileToSend);

      setMessages((prev) => [
        ...prev,
        {
          _id: tempId,
          senderId: currentUserId,
          recipientId: peerId,
          text: '',
          messageType: inferredType,
          mediaUrl: optimisticUrl,
          createdAt: new Date().toISOString()
        }
      ]);

      try {
        setSending(true);
        const formData = new FormData();
        formData.append('senderId', String(currentUserId));
        formData.append('recipientId', String(peerId));
        formData.append('receiverId', String(peerId));
        formData.append('text', '');
        formData.append('autoDeleteDuration', autoDeleteDuration);
        if (activeConvId) formData.append('conversationId', String(activeConvId));
        if (activePostId) formData.append('postId', String(activePostId));
        formData.append('media', fileToSend);

        const res = await fetch('/baseApi/ChatRouter/send', {
          method: 'POST',
          body: formData,
          credentials: 'include'
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
          syncBlockStateFromPayload(data);
          setErrorBanner(data.message || 'Failed to send voice message.');
          return;
        }
        if (data.conversation) {
          upsertConversationInState({ ...data.conversation, unreadCount: 0 });
        }
        if (data.conversation?._id && !activeConvId) {
          const newCid = String(data.conversation._id);
          readConvIdsRef.current.add(newCid);
          setActiveConvId(newCid);
          navigate(`/chat/${newCid}`, { replace: true });
        }
        if (data.message) {
          setMessages((prev) =>
            prev.map((m) => (String(m._id) === tempId ? data.message : m))
          );
        }
        loadConversations(true);
      } catch (err) {
        setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
        setErrorBanner(err.message || 'Error sending voice note.');
      } finally {
        URL.revokeObjectURL(optimisticUrl);
        setSending(false);
      }
    },
    [
      currentUserId,
      chatBlockedInfo,
      activePeerId,
      resolvedSelectedPeer,
      autoDeleteDuration,
      activeConvId,
      activePostId,
      syncBlockStateFromPayload,
      upsertConversationInState,
      navigate,
      loadConversations
    ]
  );

  const startVoiceRecording = async () => {
    if (isRecording || chatBlockedInfo?.blocked) return;
    setErrorBanner('');
    setEmojiPickerOpen(false);
    discardAudioRef.current = false;
    sendVoiceAfterStopRef.current = false;

    const isSecureContext =
      typeof window !== 'undefined' &&
      (window.isSecureContext ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');

    const hasMediaDevices =
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function';

    const hasRecorder =
      typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined';

    if (!isSecureContext || !hasMediaDevices || !hasRecorder) {
      setErrorBanner(
        !isSecureContext
          ? 'Browser blocks live mic on HTTP LAN links. Opening phone voice recorder...'
          : 'Opening device audio recorder...'
      );
      openPicker('audio/*', 'user');
      return;
    }

    try {
      let stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true
          }
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      audioStreamRef.current = stream;
      audioChunksRef.current = [];

      const candidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/ogg',
        'audio/mp4'
      ];
      const supportedMime =
        typeof MediaRecorder.isTypeSupported === 'function'
          ? candidates.find((m) => MediaRecorder.isTypeSupported(m)) || ''
          : '';

      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        stopRecordingCleanup();
        setErrorBanner('Microphone recording failed. Opening audio picker...');
        openPicker('audio/*', 'user');
      };

      recorder.onstop = () => {
        const shouldSendNow = sendVoiceAfterStopRef.current;
        sendVoiceAfterStopRef.current = false;

        if (discardAudioRef.current) {
          audioChunksRef.current = [];
          discardAudioRef.current = false;
          stopRecordingCleanup();
          return;
        }
        if (typeof recorder.requestData === 'function') {
          try {
            recorder.requestData();
          } catch {
            // ignore
          }
        }
        const blobType = recorder.mimeType || supportedMime || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: blobType });
        if (blob.size > 0) {
          const ext = blobType.includes('ogg')
            ? 'ogg'
            : blobType.includes('mp4') || blobType.includes('mpeg')
              ? 'm4a'
              : 'webm';
          const file = new File([blob], `voice-note-${Date.now()}.${ext}`, {
            type: blobType
          });
          if (shouldSendNow) {
            sendDirectMediaFile(file);
          } else {
            setMediaFile(file);
          }
        } else {
          setErrorBanner(
            'Hold the mic button slightly longer while speaking to capture audio.'
          );
        }
        stopRecordingCleanup();
      };

      recorder.start(150);
      setIsRecording(true);
      setRecordingSeconds(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      stopRecordingCleanup();
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorBanner(
          'Microphone permission blocked. Opening phone audio recorder instead...'
        );
      } else {
        setErrorBanner('Opening device audio recorder...');
      }
      openPicker('audio/*', 'user');
    }
  };

  const stopVoiceRecording = (discard = false, sendImmediately = false) => {
    discardAudioRef.current = Boolean(discard);
    sendVoiceAfterStopRef.current = !discard && Boolean(sendImmediately);
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        if (typeof recorder.requestData === 'function') {
          recorder.requestData();
        }
        recorder.stop();
      } catch {
        stopRecordingCleanup();
      }
    } else {
      stopRecordingCleanup();
    }
  };

  const handleMicPointerDown = (e) => {
    if (chatBlockedInfo?.blocked) return;
    if (e.button && e.button !== 0) return;
    micHoldActiveRef.current = false;
    clearMicHoldTimer();
    micHoldTimerRef.current = setTimeout(() => {
      micHoldActiveRef.current = true;
      startVoiceRecording();
    }, MIC_HOLD_MS);
  };

  const handleMicPointerUp = () => {
    if (chatBlockedInfo?.blocked) return;
    clearMicHoldTimer();
    if (micHoldActiveRef.current) {
      micHoldActiveRef.current = false;
      if (isRecording) {
        stopVoiceRecording(false, true);
      }
    } else if (!isRecording) {
      startVoiceRecording();
    }
  };

  const handleMicPointerCancel = () => {
    clearMicHoldTimer();
    if (micHoldActiveRef.current) {
      micHoldActiveRef.current = false;
      if (isRecording) {
        stopVoiceRecording(true, false);
      }
    }
  };

  useEffect(() => {
    if (!currentUserId) return;
    const sendPulse = () => {
      if (document.visibilityState !== 'visible') return;
      fetch('/baseApi/ChatRouter/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        keepalive: true,
        body: JSON.stringify({ userId: currentUserId })
      }).catch(() => { });
    };
    sendPulse();
    const timer = setInterval(sendPulse, 30000);
    return () => clearInterval(timer);
  }, [currentUserId]);

  const syncContactsDirectory = useCallback(async () => {
    if (!currentUserId) return;
    try {
      setLoadingDirectory(true);
      const map = new Map();
      const ownedSectors = new Set();
      if (currentUserSector) ownedSectors.add(currentUserSector);

      const addContact = (raw, extra = {}) => {
        const info = buildPersonInfo(raw, extra);
        if (!info._id || info._id === currentUserId) return;
        const existing = map.get(info._id) || null;
        map.set(info._id, mergeTwoPeople(info, existing));
      };

      const userEndpoints = [
        '/baseApi/UserRouter/getusers',
        '/baseApi/UserRouter/all',
        '/baseApi/UserRouter/users'
      ];
      for (const ep of userEndpoints) {
        try {
          const uRes = await fetch(ep, { credentials: 'include' });
          if (uRes.ok) {
            const uData = await uRes.json().catch(() => ({}));
            const list = Array.isArray(uData.users)
              ? uData.users
              : Array.isArray(uData.data)
                ? uData.data
                : Array.isArray(uData)
                  ? uData
                  : [];
            list.forEach((u) => addContact(u));
            if (list.length > 0) break;
          }
        } catch {
          // ignore optional endpoint
        }
      }

      const pRes = await fetch('/baseApi/PostRouter/getall', {
        credentials: 'include'
      });
      const pData = await pRes.json().catch(() => ({}));
      const postArr = Array.isArray(pData.posts)
        ? pData.posts
        : Array.isArray(pData.data)
          ? pData.data
          : Array.isArray(pData)
            ? pData
            : [];

      postArr.forEach((p) => {
        const posterObj =
          typeof p.poster === 'object' && p.poster !== null ? p.poster : {};
        const authorObj =
          typeof p.userId === 'object' && p.userId !== null ? p.userId : null;
        const aid = extractId(p.userId || authorObj || posterObj);
        const postSector = pickFirstString(
          p.sector,
          posterObj.sector,
          authorObj?.sector
        );

        if (aid && aid === currentUserId && postSector) {
          ownedSectors.add(postSector.toLowerCase());
        }

        if (aid && aid !== currentUserId) {
          addContact(authorObj || aid, {
            name: pickFirstString(
              posterObj.name,
              authorObj?.name,
              posterObj.userName,
              authorObj?.userName,
              postSector
            ),
            userName: pickFirstString(posterObj.userName, authorObj?.userName),
            email: pickFirstString(posterObj.email, authorObj?.email),
            role: pickFirstString(posterObj.role, authorObj?.role, 'admin'),
            sector: postSector,
            avatar: pickFirstString(
              authorObj?.profilepic,
              posterObj.profilepic,
              posterObj.avatar
            ),
            poster: posterObj
          });
        }

        (p.comments || []).forEach((c) => {
          const cObj =
            typeof c.userId === 'object' && c.userId !== null ? c.userId : null;
          const cid = extractId(cObj || c.userId);
          if (cid && cid !== currentUserId) {
            addContact(cObj || cid, {
              name: pickFirstString(cObj?.userName, c.userName, cObj?.name),
              userName: pickFirstString(cObj?.userName, c.userName),
              email: pickFirstString(cObj?.email, c.email),
              role: pickFirstString(cObj?.role, c.userRole, 'user'),
              sector: pickFirstString(cObj?.sector, c.sector),
              avatar: pickFirstString(cObj?.profilepic)
            });
          }
        });
      });

      conversationsRef.current.forEach((conv) => {
        const peer = getOtherParticipant(conv, currentUserId, map);
        addContact(peer);
      });

      setUserCreatedSectors(Array.from(ownedSectors));
      setDirectoryContacts(Array.from(map.values()));
    } catch {
      // keep current directory
    } finally {
      setLoadingDirectory(false);
    }
  }, [currentUserId, currentUserSector]);

  const conversationPeerSignature = useMemo(() => {
    return conversations
      .map((c) => getOtherParticipant(c, currentUserId, new Map())._id)
      .filter(Boolean)
      .sort()
      .join(',');
  }, [conversations, currentUserId]);

  useEffect(() => {
    if (currentUserId) {
      syncContactsDirectory();
    }
  }, [currentUserId, conversationPeerSignature, syncContactsDirectory]);

  const roleFilteredDirectory = useMemo(() => {
    const ownedSet = new Set(userCreatedSectors.map((s) => s.toLowerCase()));

    return directoryContacts.filter((contact) => {
      const contactSector = String(contact.sector || '')
        .trim()
        .toLowerCase();
      const contactIsLeader = isLeaderRole(contact.role);

      if (currentUserIsLeader) {
        return true;
      }

      if (contactSector && ownedSet.has(contactSector)) {
        return false;
      }
      return contactIsLeader || Boolean(contactSector);
    });
  }, [directoryContacts, currentUserIsLeader, userCreatedSectors]);

  const filteredDirectory = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    if (!q) return roleFilteredDirectory;
    return roleFilteredDirectory.filter((u) => {
      return (
        (u.name || '').toLowerCase().includes(q) ||
        (u.sector || '').toLowerCase().includes(q) ||
        (u.role || '').toLowerCase().includes(q) ||
        (u.userName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
      );
    });
  }, [roleFilteredDirectory, directorySearch]);

  const filteredForwardTargets = useMemo(() => {
    const q = forwardSearch.trim().toLowerCase();
    const targets = roleFilteredDirectory.filter(
      (u) => u._id && String(u._id) !== String(currentUserId)
    );
    if (!q) return targets;
    return targets.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.sector || '').toLowerCase().includes(q) ||
        (u.userName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
    );
  }, [roleFilteredDirectory, forwardSearch, currentUserId]);

  const loadThread = useCallback(
    async ({ convId, peerId, postId }, { silent = false } = {}) => {
      if (!currentUserId || (!convId && !peerId)) return;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const seq = ++requestSeqRef.current;

      try {
        if (!silent) {
          setLoadingMessages(true);
          setErrorBanner('');
        }

        const params = new URLSearchParams({ userId: currentUserId });
        if (convId) params.set('conversationId', String(convId));
        if (peerId) params.set('otherUserId', String(peerId));
        if (postId) params.set('postId', String(postId));

        const res = await fetch(`/baseApi/ChatRouter/thread?${params.toString()}`, {
          credentials: 'include',
          signal: controller.signal
        });
        const data = await res.json().catch(() => ({}));

        if (seq !== requestSeqRef.current) return;

        syncBlockStateFromPayload(data);

        if (!res.ok) {
          if (!silent) setErrorBanner(data.message || 'Unable to load messages.');
          return;
        }

        if (data.conversation?._id) {
          const fetchedConvId = String(data.conversation._id);
          readConvIdsRef.current.add(fetchedConvId);
          setActiveConvId((prev) => (prev === fetchedConvId ? prev : fetchedConvId));
          if (data.conversation.defaultAutoDelete) {
            setAutoDeleteDuration(String(data.conversation.defaultAutoDelete));
          }
          upsertConversationInState({ ...data.conversation, unreadCount: 0 });
        }

        if (typeof data.totalUnreadCount === 'number') {
          syncGlobalUnreadBadge(null, data.totalUnreadCount);
        }

        const threadMsgs = Array.isArray(data.messages) ? data.messages : null;
        if (threadMsgs) {
          setMessages((prev) => {
            const pendingOptimistic = prev.filter((m) => isTempId(m._id));
            return [...threadMsgs, ...pendingOptimistic];
          });
        }

        const other = data.conversation
          ? getOtherParticipant(data.conversation, currentUserId, contactsById)
          : null;

        if (other?._id) {
          recordLearnedPeer(other);
        }

        let resolvedPeerId = other?._id || '';
        if (!resolvedPeerId && threadMsgs) {
          const msgPeer = threadMsgs.find((m) => {
            const sId = extractId(m.senderId);
            const rId = extractId(m.recipientId);
            return (sId && sId !== currentUserId) || (rId && rId !== currentUserId);
          });
          if (msgPeer) {
            const sId = extractId(msgPeer.senderId);
            const rId = extractId(msgPeer.recipientId);
            resolvedPeerId = sId && sId !== currentUserId ? sId : rId;
          }
        }

        if (resolvedPeerId) {
          setActivePeerId((prev) =>
            prev === resolvedPeerId ? prev : resolvedPeerId
          );
          setSelectedPeer((prev) => {
            const merged = mergeTwoPeople(
              mergePersonWithLookup(
                buildPersonInfo(other, { _id: resolvedPeerId }),
                contactsById
              ),
              prev
            );
            if (merged) {
              recordLearnedPeer(merged);
            }
            if (
              prev &&
              merged &&
              prev._id === merged._id &&
              prev.name === merged.name &&
              prev.role === merged.role &&
              prev.sector === merged.sector &&
              prev.email === merged.email &&
              prev.userName === merged.userName &&
              prev.avatar === merged.avatar &&
              prev.isOnline === merged.isOnline
            ) {
              return prev;
            }
            return merged;
          });
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (seq === requestSeqRef.current && !silent) {
          setErrorBanner(err.message || 'Network error loading thread.');
        }
      } finally {
        if (seq === requestSeqRef.current && !silent) {
          setLoadingMessages(false);
        }
      }
    },
    [
      currentUserId,
      contactsById,
      recordLearnedPeer,
      upsertConversationInState,
      syncGlobalUnreadBadge,
      syncBlockStateFromPayload
    ]
  );

  useEffect(() => {
    if (!currentUserId) return;
    loadConversations(false);
  }, [currentUserId, loadConversations]);

  useEffect(() => {
    if (!activeConvId || activePeerId || conversations.length === 0) return;
    const matched = conversations.find(
      (c) => String(c._id) === String(activeConvId)
    );
    if (matched) {
      const other = getOtherParticipant(matched, currentUserId, contactsById);
      if (other._id) {
        setActivePeerId(other._id);
        setSelectedPeer((prev) => mergeTwoPeople(other, prev));
      }
    }
  }, [activeConvId, activePeerId, conversations, currentUserId, contactsById]);

  useEffect(() => {
    if (paramConvId && paramConvId !== activeConvId) {
      setActiveConvId(String(paramConvId));
      setMobilePane('thread');
      markConversationReadRemote(String(paramConvId));
    }
  }, [paramConvId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (queryTargetUserId && queryTargetUserId !== activePeerId) {
      setActiveConvId('');
      setActivePeerId(String(queryTargetUserId));
      setSelectedPeer(
        buildPersonInfo(null, {
          _id: String(queryTargetUserId),
          name: queryTargetName,
          role: queryTargetRole,
          sector: queryTargetSector
        })
      );
      setActivePostId(queryPostId || '');
      setMobilePane('thread');
    }
  }, [queryTargetUserId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!currentUserId || (!activeConvId && !activePeerId)) return;
    loadThread(
      { convId: activeConvId, peerId: activePeerId, postId: activePostId },
      { silent: false }
    );
  }, [currentUserId, activeConvId, activePeerId, activePostId, loadThread]);

  useEffect(() => {
    if (!currentUserId) return;
    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      loadConversations(true);
      if (activeConvId || activePeerId) {
        loadThread(
          { convId: activeConvId, peerId: activePeerId, postId: activePostId },
          { silent: true }
        );
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [
    currentUserId,
    activeConvId,
    activePeerId,
    activePostId,
    loadConversations,
    loadThread
  ]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [messages.length, activeConvId]);

  const hydratedConversations = useMemo(() => {
    return conversations.map((conv) => {
      const rawParticipants = Array.isArray(conv?.participants)
        ? conv.participants
        : [];
      const nextParticipants = rawParticipants.map((p) => {
        const built = buildPersonInfo(p);
        return mergePersonWithLookup(built, contactsById);
      });
      const nextPeer = conv?.peer
        ? mergePersonWithLookup(buildPersonInfo(conv.peer), contactsById)
        : null;
      return {
        ...conv,
        participants: nextParticipants,
        peer: nextPeer
      };
    });
  }, [conversations, contactsById]);

  const totalUnreadChats = useMemo(() => {
    return hydratedConversations.reduce((count, conv) => {
      const cidStr = String(conv._id || '');
      const isReadOrOpen =
        (activeConvId && cidStr === String(activeConvId)) ||
        readConvIdsRef.current.has(cidStr);
      const unread = isReadOrOpen
        ? 0
        : getConversationUnreadCount(conv, currentUserId);
      return unread > 0 ? count + 1 : count;
    }, 0);
  }, [hydratedConversations, activeConvId, currentUserId]);

  const filteredConversations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const byPeer = new Map();

    hydratedConversations.forEach((conv) => {
      const peer = getOtherParticipant(conv, currentUserId, contactsById);
      const key = peer?._id ? `peer:${peer._id}` : `conv:${conv._id}`;
      const preview = getPreviewMeta(conv);
      const isReadOrOpen =
        (activeConvId && String(conv._id) === String(activeConvId)) ||
        readConvIdsRef.current.has(String(conv._id));
      const unread = isReadOrOpen
        ? 0
        : getConversationUnreadCount(conv, currentUserId);
      const timeMs = new Date(
        conv.lastMessage?.createdAt || conv.updatedAt || 0
      ).getTime();

      if (!byPeer.has(key)) {
        byPeer.set(key, { conv, peer, preview, unread, timeMs });
        return;
      }

      const current = byPeer.get(key);
      const currentHasMsg =
        current.preview.text && current.preview.text !== 'No messages yet';
      const incomingHasMsg =
        preview.text && preview.text !== 'No messages yet';

      const pickIncoming =
        (!currentHasMsg && incomingHasMsg) ||
        (currentHasMsg === incomingHasMsg && timeMs >= current.timeMs);

      const winner = pickIncoming ? { conv, peer, preview, timeMs } : current;
      const loser = pickIncoming ? current : { conv, peer, preview, timeMs };

      const combinedUnread = Math.max(current.unread, unread);

      const mergedConv = {
        ...loser.conv,
        ...winner.conv,
        unreadCount: combinedUnread,
        lastMessage:
          winner.preview.text && winner.preview.text !== 'No messages yet'
            ? winner.conv.lastMessage
            : loser.conv.lastMessage,
        updatedAt:
          winner.timeMs >= loser.timeMs ? winner.conv.updatedAt : loser.conv.updatedAt
      };

      byPeer.set(key, {
        conv: mergedConv,
        peer: mergeTwoPeople(winner.peer, loser.peer),
        preview: getPreviewMeta(mergedConv),
        unread: combinedUnread,
        timeMs: Math.max(winner.timeMs, loser.timeMs)
      });
    });

    const uniqueList = Array.from(byPeer.values())
      .sort((a, b) => {
        const aKey = String(a.conv?._id || a.peer?._id || '');
        const bKey = String(b.conv?._id || b.peer?._id || '');
        const aPinned = pinnedConvIds.includes(aKey) ? 1 : 0;
        const bPinned = pinnedConvIds.includes(bKey) ? 1 : 0;
        if (aPinned !== bPinned) return bPinned - aPinned;
        return b.timeMs - a.timeMs;
      })
      .map((entry) => entry.conv);

    return uniqueList.filter((conv) => {
      const cidStr = String(conv._id || '');
      const isReadOrOpen =
        (activeConvId && cidStr === String(activeConvId)) ||
        readConvIdsRef.current.has(cidStr);
      const unread = isReadOrOpen
        ? 0
        : getConversationUnreadCount(conv, currentUserId);

      if (convFilter === 'unread' && unread === 0) {
        return false;
      }

      if (!q) return true;
      const peer = getOtherParticipant(conv, currentUserId, contactsById);
      const preview = getPreviewMeta(conv);
      return (
        peer.name.toLowerCase().includes(q) ||
        (peer.sector || '').toLowerCase().includes(q) ||
        (peer.email || '').toLowerCase().includes(q) ||
        preview.text.toLowerCase().includes(q)
      );
    });
  }, [
    hydratedConversations,
    searchTerm,
    convFilter,
    currentUserId,
    contactsById,
    activeConvId,
    pinnedConvIds
  ]);

  const pinnedMessages = useMemo(
    () => messages.filter((m) => Boolean(m.isPinned) && !m.deletedAt),
    [messages]
  );

  const visibleMessages = useMemo(() => {
    const q = threadSearchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (starredOnly) {
        const stars = Array.isArray(m.starredBy) ? m.starredBy : [];
        const isStarred = stars.some((id) => extractId(id) === currentUserId);
        if (!isStarred) return false;
      }
      if (!q) return true;
      return String(m.text || '').toLowerCase().includes(q);
    });
  }, [messages, threadSearchQuery, starredOnly, currentUserId]);

  const handleSelectConversationRow = (conv, rowKey) => {
    if (rowKey && convHoldOpenedRef.current) {
      convHoldOpenedRef.current = false;
      return;
    }

    setActiveConvMenuKey('');
    const peer = getOtherParticipant(conv, currentUserId, contactsById);
    const cid = String(conv._id || '');

    if (peer?._id) {
      recordLearnedPeer(peer);
    }

    setErrorBanner('');
    setReplyTarget(null);
    setEditingMsgId('');
    setEditDraft('');
    setActiveMenuMsgId('');
    setEmojiPickerOpen(false);
    setSettingsMenuOpen(false);
    setStarredOnly(false);
    setShowScrollBottom(false);
    if (conv.defaultAutoDelete) {
      setAutoDeleteDuration(String(conv.defaultAutoDelete));
    }
    if (cid && cid !== activeConvId) {
      setMessages([]);
    }
    if (cid) {
      readConvIdsRef.current.add(cid);
      setActiveConvId(cid);
      markConversationReadRemote(cid);
    }
    if (peer._id) {
      setActivePeerId(peer._id);
      setSelectedPeer((prev) => mergeTwoPeople(peer, prev));
    }
    setActivePostId(extractId(conv.postId));
    setMobilePane('thread');

    if (cid) {
      navigate(`/chat/${cid}`, { replace: true });
    }
  };

  const handleStartChatWithUser = (userObj) => {
    const person = mergePersonWithLookup(buildPersonInfo(userObj), contactsById);
    if (!person._id || person._id === currentUserId) return;

    recordLearnedPeer(person);

    const existing = hydratedConversations.find((c) => {
      const other = getOtherParticipant(c, currentUserId, contactsById);
      return other._id === person._id;
    });

    setIsNewChatOpen(false);

    if (existing) {
      handleSelectConversationRow(existing);
    } else {
      setMessages([]);
      setReplyTarget(null);
      setEditingMsgId('');
      setEditDraft('');
      setActiveMenuMsgId('');
      setActiveConvMenuKey('');
      setEmojiPickerOpen(false);
      setErrorBanner('');
      setSettingsMenuOpen(false);
      setStarredOnly(false);
      setActiveConvId('');
      setActivePeerId(person._id);
      setActivePostId('');
      setSelectedPeer(person);
      setMobilePane('thread');
      navigate('/chat', { replace: true });
    }
  };

  const handleUpdateAutoDeleteDuration = async (nextDuration) => {
    setAutoDeleteDuration(nextDuration);
    setSettingsMenuOpen(false);
    if (!activeConvId || !currentUserId) return;
    try {
      await fetch(
        `/baseApi/ChatRouter/conversations/${activeConvId}/auto-delete?userId=${encodeURIComponent(
          currentUserId
        )}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            userId: currentUserId,
            defaultAutoDelete: nextDuration
          })
        }
      );
      loadConversations(true);
    } catch {
      // keep local selection
    }
  };

  const resolveRecipientIdNow = () => {
    if (activePeerId) return String(activePeerId);
    if (extractId(resolvedSelectedPeer)) return extractId(resolvedSelectedPeer);
    if (activeConvId) {
      const matched = hydratedConversations.find(
        (c) => String(c._id) === String(activeConvId)
      );
      const other = matched
        ? getOtherParticipant(matched, currentUserId, contactsById)
        : null;
      if (other?._id) return String(other._id);
    }
    const fromMsg = messages.find((m) => {
      const sId = extractId(m.senderId);
      const rId = extractId(m.recipientId);
      return (sId && sId !== currentUserId) || (rId && rId !== currentUserId);
    });
    if (fromMsg) {
      const sId = extractId(fromMsg.senderId);
      const rId = extractId(fromMsg.recipientId);
      return sId && sId !== currentUserId ? sId : rId;
    }
    return '';
  };

  const handleSend = async (e) => {
    e.preventDefault();

    if (chatBlockedInfo?.blocked) {
      setErrorBanner('Your chat access is currently blocked by administration.');
      return;
    }

    if (isRecording) {
      stopVoiceRecording(false, true);
      return;
    }

    const peerId = resolveRecipientIdNow();

    if (!currentUserId) {
      setErrorBanner('You must be signed in to send a message.');
      return;
    }
    if (!peerId) {
      setErrorBanner('Select a conversation or contact before sending.');
      return;
    }
    if (sending || (!text.trim() && !mediaFile)) return;

    const trimmedText = text.trim();
    const fileToSend = mediaFile;
    const replyToSend = replyTarget;
    const tempId = `temp-${Date.now()}`;
    const inferredType = fileToSend
      ? fileToSend.type.startsWith('video/')
        ? 'video'
        : fileToSend.type.startsWith('audio/')
          ? 'audio'
          : 'image'
      : 'text';
    const optimisticPreviewUrl = fileToSend ? URL.createObjectURL(fileToSend) : '';

    const optimisticMsg = {
      _id: tempId,
      senderId: currentUserId,
      recipientId: peerId,
      text: trimmedText,
      messageType: inferredType,
      mediaUrl: optimisticPreviewUrl,
      createdAt: new Date().toISOString(),
      replyTo: replyToSend
        ? {
          messageId: replyToSend._id,
          text: replyToSend.text,
          senderName: replyToSend.senderName
        }
        : undefined
    };

    try {
      setSending(true);
      setErrorBanner('');
      setEmojiPickerOpen(false);
      setText('');
      setMediaFile(null);
      setReplyTarget(null);
      setMessages((prev) => [...prev, optimisticMsg]);

      if (resolvedSelectedPeer?._id) {
        recordLearnedPeer(resolvedSelectedPeer);
      }

      if (!activePeerId) {
        setActivePeerId(peerId);
      }

      const formData = new FormData();
      formData.append('senderId', String(currentUserId));
      formData.append('recipientId', String(peerId));
      formData.append('receiverId', String(peerId));
      formData.append('text', trimmedText);
      formData.append('autoDeleteDuration', autoDeleteDuration);
      if (activeConvId) formData.append('conversationId', String(activeConvId));
      if (activePostId) formData.append('postId', String(activePostId));
      if (fileToSend) formData.append('media', fileToSend);

      if (replyToSend) {
        formData.append('replyToMessageId', String(replyToSend._id || ''));
        formData.append('replyToText', String(replyToSend.text || ''));
        formData.append('replyToSender', String(replyToSend.senderName || ''));
      }

      const res = await fetch('/baseApi/ChatRouter/send', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { message: rawText || `Server error (${res.status})` };
      }

      if (!res.ok) {
        setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
        setText(trimmedText);
        if (fileToSend) setMediaFile(fileToSend);
        if (replyToSend) setReplyTarget(replyToSend);
        syncBlockStateFromPayload(data);
        setErrorBanner(data.message || `Failed to send message (${res.status}).`);
        return;
      }

      if (data.conversation) {
        upsertConversationInState({ ...data.conversation, unreadCount: 0 });
        const convPeer = getOtherParticipant(
          data.conversation,
          currentUserId,
          contactsById
        );
        if (convPeer?._id && hasRealName(convPeer.name)) {
          recordLearnedPeer(convPeer);
        }
      }

      const returnedConvId =
        data.conversation?._id || data.conversationId || activeConvId;

      if (returnedConvId) {
        const newCid = String(returnedConvId);
        readConvIdsRef.current.add(newCid);
        setActiveConvId(newCid);
        navigate(`/chat/${newCid}`, { replace: true });
      }

      const createdMsg = data.message || data.newMessage || data.data;
      if (createdMsg) {
        const enrichedMsg =
          replyToSend && !createdMsg.replyTo
            ? {
              ...createdMsg,
              replyTo: {
                messageId: replyToSend._id,
                text: replyToSend.text,
                senderName: replyToSend.senderName
              }
            }
            : createdMsg;
        setMessages((prev) =>
          prev.map((m) => (String(m._id) === tempId ? enrichedMsg : m))
        );
      } else if (returnedConvId) {
        setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
        await loadThread(
          { convId: String(returnedConvId), peerId, postId: activePostId },
          { silent: true }
        );
      }

      if (optimisticPreviewUrl) {
        URL.revokeObjectURL(optimisticPreviewUrl);
      }
      loadConversations(true);
    } catch (err) {
      if (optimisticPreviewUrl) {
        URL.revokeObjectURL(optimisticPreviewUrl);
      }
      setMessages((prev) => prev.filter((m) => String(m._id) !== tempId));
      setErrorBanner(err.message || 'Network error while sending message.');
    } finally {
      setSending(false);
    }
  };

  const startEditingMessage = (msg) => {
    setActiveMenuMsgId('');
    setErrorBanner('');
    setEditingMsgId(String(msg._id));
    setEditDraft(String(msg.text || ''));
  };

  const cancelEditingMessage = () => {
    setEditingMsgId('');
    setEditDraft('');
  };

  const handleSaveEdit = async (msgId) => {
    const trimmed = editDraft.trim();
    if (!trimmed || !msgId || savingEdit) return;
    try {
      setSavingEdit(true);
      setErrorBanner('');
      const res = await fetch(
        `/baseApi/ChatRouter/messages/${msgId}?userId=${encodeURIComponent(
          currentUserId
        )}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            userId: currentUserId,
            text: trimmed
          })
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorBanner(data.message || 'Unable to edit message.');
        return;
      }
      setMessages((prev) =>
        prev.map((m) =>
          String(m._id) === String(msgId) ? { ...m, ...data.message } : m
        )
      );
      setEditingMsgId('');
      setEditDraft('');
      loadConversations(true);
    } catch (err) {
      setErrorBanner(err.message || 'Network error while editing message.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async (scope) => {
    if (!deleteModalMsg?._id || deletingMsg) return;
    const targetId = String(deleteModalMsg._id);
    try {
      setDeletingMsg(true);
      setErrorBanner('');
      const res = await fetch(
        `/baseApi/ChatRouter/messages/${targetId}?userId=${encodeURIComponent(
          currentUserId
        )}&scope=${encodeURIComponent(scope)}`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ userId: currentUserId, scope })
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorBanner(data.message || 'Unable to delete message.');
        return;
      }
      if (scope === 'me') {
        setMessages((prev) => prev.filter((m) => String(m._id) !== targetId));
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            String(m._id) === targetId
              ? {
                ...m,
                text: '',
                mediaUrl: '',
                mediaMimeType: '',
                isPinned: false,
                deletedAt: data.message?.deletedAt || new Date().toISOString()
              }
              : m
          )
        );
      }
      if (editingMsgId === targetId) {
        cancelEditingMessage();
      }
      setDeleteModalMsg(null);
      loadConversations(true);
    } catch (err) {
      setErrorBanner(err.message || 'Network error while deleting message.');
    } finally {
      setDeletingMsg(false);
    }
  };

  const handleTogglePin = async (msg) => {
    if (!msg?._id || !currentUserId || isTempId(msg._id)) return;
    const mid = String(msg._id);
    const nextPinned = !Boolean(msg.isPinned);
    setActiveMenuMsgId('');
    setErrorBanner('');

    setMessages((prev) =>
      prev.map((m) => (String(m._id) === mid ? { ...m, isPinned: nextPinned } : m))
    );

    try {
      const res = await fetch(
        `/baseApi/ChatRouter/messages/${mid}/pin?userId=${encodeURIComponent(
          currentUserId
        )}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ userId: currentUserId })
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessages((prev) =>
          prev.map((m) =>
            String(m._id) === mid ? { ...m, isPinned: !nextPinned } : m
          )
        );
        setErrorBanner(
          data.message || `Unable to pin message (HTTP ${res.status}).`
        );
        return;
      }
      const serverPinned =
        typeof data.message?.isPinned === 'boolean'
          ? data.message.isPinned
          : nextPinned;
      setMessages((prev) =>
        prev.map((m) =>
          String(m._id) === mid
            ? {
              ...m,
              ...(data.message || {}),
              isPinned: serverPinned
            }
            : m
        )
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) => (String(m._id) === mid ? { ...m, isPinned: !nextPinned } : m))
      );
      setErrorBanner(err.message || 'Network error while pinning message.');
    }
  };

  const handleToggleStar = async (msg) => {
    if (!msg?._id || !currentUserId || isTempId(msg._id)) return;
    const mid = String(msg._id);
    const prevStars = Array.isArray(msg.starredBy) ? msg.starredBy : [];
    const alreadyStarred = prevStars.some(
      (id) => extractId(id) === String(currentUserId)
    );
    const nextStars = alreadyStarred
      ? prevStars.filter((id) => extractId(id) !== String(currentUserId))
      : [...prevStars, String(currentUserId)];

    setActiveMenuMsgId('');
    setErrorBanner('');

    setMessages((prev) =>
      prev.map((m) => (String(m._id) === mid ? { ...m, starredBy: nextStars } : m))
    );

    try {
      const res = await fetch(
        `/baseApi/ChatRouter/messages/${mid}/star?userId=${encodeURIComponent(
          currentUserId
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ userId: currentUserId })
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessages((prev) =>
          prev.map((m) => (String(m._id) === mid ? { ...m, starredBy: prevStars } : m))
        );
        setErrorBanner(
          data.message || `Unable to star message (HTTP ${res.status}).`
        );
        return;
      }
      const serverStars = Array.isArray(data.message?.starredBy)
        ? data.message.starredBy
        : nextStars;
      setMessages((prev) =>
        prev.map((m) =>
          String(m._id) === mid
            ? {
              ...m,
              ...(data.message || {}),
              starredBy: serverStars
            }
            : m
        )
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) => (String(m._id) === mid ? { ...m, starredBy: prevStars } : m))
      );
      setErrorBanner(err.message || 'Network error while starring message.');
    }
  };

  const handleConfirmForward = async (targetPerson) => {
    if (!forwardModalMsg?._id || !targetPerson?._id || forwarding) return;
    try {
      setForwarding(true);
      setErrorBanner('');
      const res = await fetch('/baseApi/ChatRouter/messages/forward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: currentUserId,
          messageId: forwardModalMsg._id,
          recipientId: targetPerson._id
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorBanner(data.message || 'Unable to forward message.');
        return;
      }
      if (data.conversation?._id) {
        upsertConversationInState(data.conversation);
        if (String(data.conversation._id) === String(activeConvId) && data.message) {
          setMessages((prev) => [...prev, data.message]);
        }
      }
      setForwardModalMsg(null);
      setForwardSearch('');
      loadConversations(true);
    } catch (err) {
      setErrorBanner(err.message || 'Network error while forwarding message.');
    } finally {
      setForwarding(false);
    }
  };

  if (!currentUserId) {
    return (
      <div className="min-h-[85dvh] bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full text-center space-y-3">
          <HiChatBubbleLeftRight className="w-8 h-8 text-indigo-400 mx-auto" />
          <h2 className="text-sm font-bold text-white">Sign in to use Chat</h2>
          <p className="text-xs text-slate-400">
            Please sign in with your account to message users and municipal sectors.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer"
          >
            Back to Feed
          </button>
        </div>
      </div>
    );
  }

  const peerName = resolvedSelectedPeer?.name || 'Member';
  const peerIsOfficial = isLeaderRole(resolvedSelectedPeer?.role);
  const peerOnline = Boolean(resolvedSelectedPeer?.isOnline);
  const peerSublineParts = [
    peerOnline ? 'Online' : 'Offline',
    resolvedSelectedPeer?.sector,
    peerIsOfficial ? 'Sector Leader' : 'User',
    resolvedSelectedPeer?.userName ? `@${resolvedSelectedPeer.userName}` : '',
    resolvedSelectedPeer?.email || ''
  ].filter(Boolean);

  const canDeleteForEveryone = Boolean(
    deleteModalMsg &&
    extractId(deleteModalMsg.senderId) === currentUserId &&
    !deleteModalMsg.deletedAt
  );

  const activeAutoDeleteLabel =
    AUTO_DELETE_OPTIONS.find((o) => o.value === autoDeleteDuration)?.label ||
    'Off';

  const currentEmojiList = EMOJI_CATEGORIES[emojiCategory] || EMOJI_CATEGORIES.faces;
  const isChatRestricted = Boolean(chatBlockedInfo?.blocked);

  return (
    <div className="h-[calc(108dvh-3.5rem)] sm:h-[calc(108dvh-3.5rem)] md:h-[calc(107dvh-3.5rem)] w-full max-w-full bg-slate-950 text-slate-100 flex flex-col overflow-hidden overscroll-y-contain">
      {statusNotice && (
        <div className="fixed top-14 right-4 z-50 px-3.5 py-2 rounded-xl bg-indigo-950 border border-indigo-500/40 text-xs font-semibold text-indigo-200 shadow-xl">
          {statusNotice}
        </div>
      )}

      <header className="h-12 bg-slate-900 border-b border-slate-800 px-3 sm:px-3.5 flex items-center justify-between gap-2 flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/70 text-xs font-semibold text-slate-200 cursor-pointer flex-shrink-0"
          >
            <HiArrowLeft className="w-4 h-4" />
            <span>Feed</span>
          </button>
          <span className="text-xs font-bold text-white tracking-wide truncate">
            Bati Messages
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setDirectorySearch('');
            setIsNewChatOpen(true);
          }}
          className="flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer flex-shrink-0"
        >
          <HiPlus className="w-3.5 h-3.5" />
          <span>New Chat</span>
        </button>
      </header>

      <div className="flex-1 flex min-h-0 min-w-0">
        <aside
          className={`w-full md:w-80 lg:w-96 bg-slate-900 border-r border-slate-800 flex flex-col min-h-0 flex-shrink-0 ${mobilePane === 'thread' ? 'hidden md:flex' : 'flex'
            }`}
        >
          <div className="p-2.5 border-b border-slate-800 space-y-2">
            <div className="relative">
              <HiMagnifyingGlass className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search chats..."
                className="w-full bg-slate-950 border border-slate-800 rounded-full pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setConvFilter('all')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition ${convFilter === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setConvFilter('unread')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition ${convFilter === 'unread'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
              >
                <span>Unread</span>
                {totalUnreadChats > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-950/70 text-[10px] font-bold">
                    {totalUnreadChats}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-y-contain divide-y divide-slate-800/60 pb-[env(safe-area-inset-bottom)]">
            {loadingConvs ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Loading conversations...
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 space-y-2">
                <p>
                  {convFilter === 'unread'
                    ? 'No unread conversations.'
                    : 'No conversations found.'}
                </p>
                {convFilter === 'unread' ? (
                  <button
                    type="button"
                    onClick={() => setConvFilter('all')}
                    className="text-indigo-400 hover:underline font-semibold cursor-pointer"
                  >
                    Show all conversations
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDirectorySearch('');
                      setIsNewChatOpen(true);
                    }}
                    className="text-indigo-400 hover:underline font-semibold cursor-pointer"
                  >
                    Start a new conversation
                  </button>
                )}
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const basePeer = getOtherParticipant(conv, currentUserId, contactsById);
                const cidStr = String(conv._id || '');
                const pinKey = String(conv._id || basePeer._id || '');
                const rowKey = String(conv._id || basePeer._id || '');
                const isPinnedConv = pinKey && pinnedConvIds.includes(pinKey);
                const isConvMenuOpen = rowKey && activeConvMenuKey === rowKey;
                const isActive =
                  (activeConvId && cidStr === String(activeConvId)) ||
                  (activePeerId && String(basePeer._id) === String(activePeerId));
                const peer =
                  isActive && resolvedSelectedPeer?._id === basePeer._id
                    ? mergeTwoPeople(resolvedSelectedPeer, basePeer)
                    : basePeer;
                const preview = getPreviewMeta(conv);
                const unread =
                  isActive || readConvIdsRef.current.has(cidStr)
                    ? 0
                    : getConversationUnreadCount(conv, currentUserId);
                const timeText = formatListTime(
                  conv.lastMessage?.createdAt || conv.updatedAt
                );
                const avatarUrl = resolveMediaUrl(peer.avatar);
                const rowSubline = [
                  peer.sector,
                  isLeaderRole(peer.role) ? 'Sector Leader' : 'User',
                  peer.userName ? `@${peer.userName}` : '',
                  peer.email || ''
                ]
                  .filter(Boolean)
                  .join(' • ');

                return (
                  <div key={peer._id || conv._id} className="relative">
                    <div
                      data-conv-row="true"
                      onClick={() => handleSelectConversationRow(conv, rowKey)}
                      onContextMenu={(e) => handleConvContextMenu(e, rowKey)}
                      onPointerDown={(e) => handleConvPointerDown(e, rowKey)}
                      onPointerMove={handleConvPointerMove}
                      onPointerUp={handleConvPointerUpOrCancel}
                      onPointerCancel={handleConvPointerUpOrCancel}
                      onTouchStart={(e) => {
                        const t = e.touches?.[0];
                        if (t) {
                          handleConvPointerDown(
                            {
                              ...e,
                              button: 0,
                              clientX: t.clientX,
                              clientY: t.clientY
                            },
                            rowKey
                          );
                        }
                      }}
                      onTouchMove={(e) => {
                        const t = e.touches?.[0];
                        if (t) {
                          handleConvPointerMove({
                            clientX: t.clientX,
                            clientY: t.clientY
                          });
                        }
                      }}
                      onTouchEnd={handleConvPointerUpOrCancel}
                      onTouchCancel={handleConvPointerUpOrCancel}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectConversationRow(conv);
                        }
                      }}
                      className={`select-none w-full h-[68px] px-3.5 flex items-center gap-3 text-left cursor-pointer overflow-hidden transition-colors ${isActive
                        ? 'bg-indigo-600/20 border-l-2 border-l-indigo-500'
                        : 'hover:bg-slate-800/60'
                        }`}
                    >
                      <div className="relative flex-shrink-0">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={peer.name}
                            className="w-11 h-11 rounded-full object-cover border border-slate-700"
                          />
                        ) : (
                          <div
                            className={`w-11 h-11 rounded-full ${getAvatarColor(
                              peer.name
                            )} text-white font-bold text-sm flex items-center justify-center`}
                          >
                            {(peer.name || 'M').slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <span
                          title={peer.isOnline ? 'Online' : 'Offline'}
                          className={`w-3 h-3 rounded-full border-2 border-slate-900 absolute bottom-0 right-0 ${peer.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                            }`}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 h-5">
                          <div className="flex items-center gap-1 min-w-0">
                            {isPinnedConv && (
                              <HiMapPin className="w-3 h-3 text-amber-400 flex-shrink-0" />
                            )}
                            <span className="text-xs font-bold text-white truncate">
                              {peer.name}
                            </span>
                            {isLeaderRole(peer.role) && (
                              <HiCheckBadge className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                            )}
                          </div>
                          <span
                            className={`leading-none text-[10px] flex-shrink-0 ${unread > 0
                              ? 'text-indigo-400 font-bold'
                              : 'text-slate-400'
                              }`}
                          >
                            {timeText}
                          </span>
                        </div>

                        {rowSubline && (
                          <p className="text-[10px] leading-4 text-slate-400 truncate">
                            {rowSubline}
                          </p>
                        )}

                        <div className="flex items-center justify-between gap-2 h-4 mt-0.5">
                          <div className="flex items-center gap-1 min-w-0 text-[11px] leading-4 text-slate-400">
                            {preview.type === 'image' && (
                              <HiPhoto className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                            )}
                            {preview.type === 'video' && (
                              <HiVideoCamera className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                            )}
                            {preview.type === 'audio' && (
                              <HiMicrophone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                            )}
                            <span
                              className={`truncate ${unread > 0
                                ? 'text-white font-semibold'
                                : preview.type !== 'text'
                                  ? 'text-sky-300'
                                  : ''
                                }`}
                            >
                              {preview.text}
                            </span>
                          </div>

                          {unread > 0 && (
                            <span className="min-w-5 h-4 px-1.5 rounded-full bg-indigo-500 text-white text-[10px] font-extrabold flex items-center justify-center flex-shrink-0">
                              {unread > 99 ? '99+' : unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isConvMenuOpen && (
                      <div
                        data-conv-menu-container="true"
                        className="absolute right-3 top-12 z-40 w-48 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl py-1.5 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePinConversation(conv);
                          }}
                          className="w-full px-3.5 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                        >
                          <HiMapPin
                            className={`w-3.5 h-3.5 flex-shrink-0 ${isPinnedConv ? 'text-amber-300' : 'text-slate-400'
                              }`}
                          />
                          <span>
                            {isPinnedConv ? 'Unpin conversation' : 'Pin conversation'}
                          </span>
                        </button>

                        {!isActive && unread === 0 && conv._id && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkUnread(conv);
                            }}
                            className="w-full px-3.5 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                          >
                            <HiEnvelopeOpen className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                            <span>Mark as unread</span>
                          </button>
                        )}

                        {conv._id && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenReportModal({
                                targetType: 'conversation',
                                targetId: conv._id,
                                conversationId: conv._id,
                                previewText: `Chat with ${peer.name}`
                              });
                            }}
                            className="w-full px-3.5 py-2 text-left text-xs text-amber-300 hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                          >
                            <HiFlag className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>Report chat</span>
                          </button>
                        )}

                        {conv._id && (
                          <>
                            <div className="my-1 border-t border-slate-800" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                requestDeleteConversation(conv, peer);
                              }}
                              className="w-full px-3.5 py-2 text-left text-xs text-rose-400 hover:bg-rose-950/50 flex items-center gap-2.5 cursor-pointer"
                            >
                              <HiTrash className="w-3.5 h-3.5 flex-shrink-0" />
                              <span>Delete conversation</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        <section
          className={`flex-1 flex flex-col min-w-0 min-h-0 bg-slate-950 relative overflow-hidden ${mobilePane === 'list' ? 'hidden md:flex' : 'flex'
            }`}
        >
          {!activePeerId && !activeConvId ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
              <div className="px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300">
                Select a chat or click New Chat
              </div>
              <p className="text-xs text-slate-500 max-w-xs">
                {currentUserIsLeader
                  ? 'Message users or coordinate with other sector leaders using text, media, or voice notes.'
                  : 'Message any sector or post author using text, media, or voice notes.'}
              </p>
            </div>
          ) : (
            <>
              <div className="relative min-h-14 py-2 px-2.5 sm:px-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 flex-shrink-0">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMobilePane('list')}
                    className="md:hidden w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-300 cursor-pointer flex-shrink-0"
                    aria-label="Back to conversations"
                  >
                    <HiArrowLeft className="w-4 h-4" />
                  </button>

                  <div className="relative flex-shrink-0">
                    {resolveMediaUrl(resolvedSelectedPeer?.avatar) ? (
                      <img
                        src={resolveMediaUrl(resolvedSelectedPeer.avatar)}
                        alt={peerName}
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-slate-700"
                      />
                    ) : (
                      <div
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${getAvatarColor(
                          peerName
                        )} text-white font-bold text-xs flex items-center justify-center`}
                      >
                        {peerName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <span
                      className={`w-2.5 h-2.5 rounded-full border-2 border-slate-900 absolute bottom-0 right-0 ${peerOnline ? 'bg-emerald-400' : 'bg-slate-500'
                        }`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <h2 className="text-xs sm:text-sm font-bold text-white truncate">
                        {peerName}
                      </h2>
                      {peerIsOfficial && (
                        <HiCheckBadge className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400 flex-shrink-0" />
                      )}
                      {autoDeleteDuration !== 'off' && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-semibold flex items-center gap-0.5 flex-shrink-0">
                          <HiClock className="w-3 h-3" />
                          <span>{autoDeleteDuration}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-slate-400 truncate">
                      {peerSublineParts.join(' • ') ||
                        (peerIsOfficial ? 'Sector Leader' : 'User')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 flex-shrink-0">
                  {activeConvId && (
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenReportModal({
                          targetType: 'conversation',
                          targetId: activeConvId,
                          conversationId: activeConvId,
                          previewText: `Chat with ${peerName}`
                        })
                      }
                      className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-300 hover:text-amber-300 cursor-pointer"
                      title="Report conversation"
                      aria-label="Report conversation"
                    >
                      <HiFlag className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setStarredOnly((prev) => !prev)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${starredOnly
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'hover:bg-slate-800 text-slate-300'
                      }`}
                    title="Filter starred messages"
                  >
                    <HiBookmark className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setThreadSearchOpen((prev) => !prev);
                      setThreadSearchQuery('');
                    }}
                    className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-300 cursor-pointer"
                    title="Search messages in conversation"
                  >
                    <HiMagnifyingGlass className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettingsMenuOpen((prev) => !prev)}
                    className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-300 cursor-pointer"
                    title="Chat & auto-delete settings"
                  >
                    <HiCog6Tooth className="w-4 h-4" />
                  </button>
                </div>

                {settingsMenuOpen && (
                  <div className="absolute right-3 top-14 z-30 w-64 bg-slate-900 border border-slate-700 rounded-2xl p-3 shadow-2xl space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <HiClock className="w-4 h-4 text-amber-400" />
                        <span>Auto-Delete Messages</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSettingsMenuOpen(false)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        <HiXMark className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Automatically delete newly sent messages after:
                    </p>
                    <div className="space-y-1">
                      {AUTO_DELETE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleUpdateAutoDeleteDuration(opt.value)}
                          className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between cursor-pointer ${autoDeleteDuration === opt.value
                            ? 'bg-indigo-600 text-white font-semibold'
                            : 'hover:bg-slate-800 text-slate-200'
                            }`}
                        >
                          <span>{opt.label}</span>
                          {autoDeleteDuration === opt.value && (
                            <HiCheck className="w-3.5 h-3.5" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {isChatRestricted && (
                <div className="px-3.5 py-2 bg-rose-950/80 border-b border-rose-500/30 flex items-center justify-between gap-2 text-xs text-rose-200 flex-shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <HiNoSymbol className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    <span className="truncate">
                      Chat access restricted
                      {chatBlockedInfo?.reason ? `: ${chatBlockedInfo.reason}` : '.'}
                    </span>
                  </div>
                </div>
              )}

              {pinnedMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    scrollToMessage(pinnedMessages[pinnedMessages.length - 1]._id)
                  }
                  className="w-full px-3.5 py-1.5 bg-slate-900/80 hover:bg-slate-900 border-b border-slate-800/80 flex items-center justify-between gap-2 text-xs text-left cursor-pointer flex-shrink-0"
                >
                  <div className="flex items-center gap-1.5 min-w-0 text-amber-300">
                    <HiMapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="font-bold flex-shrink-0">Pinned:</span>
                    <span className="text-slate-200 truncate">
                      {pinnedMessages[pinnedMessages.length - 1].text ||
                        `Shared ${pinnedMessages[pinnedMessages.length - 1].messageType || 'media'}`}
                    </span>
                  </div>
                  <span className="text-[10px] text-indigo-400 font-semibold flex-shrink-0">
                    Jump
                  </span>
                </button>
              )}

              {(threadSearchOpen || starredOnly) && (
                <div className="px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center gap-2 flex-shrink-0">
                  {threadSearchOpen && (
                    <input
                      type="text"
                      value={threadSearchQuery}
                      onChange={(e) => setThreadSearchQuery(e.target.value)}
                      placeholder="Find a message in this chat..."
                      className="flex-1 min-w-0 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  )}
                  {starredOnly && (
                    <span className="text-[11px] text-amber-300 font-semibold">
                      Showing starred messages
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setThreadSearchOpen(false);
                      setThreadSearchQuery('');
                      setStarredOnly(false);
                    }}
                    className="ml-auto text-xs text-slate-400 hover:text-white cursor-pointer flex-shrink-0"
                  >
                    Clear
                  </button>
                </div>
              )}

              <div
                ref={messagesScrollRef}
                onScroll={handleMessagesScroll}
                className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y px-2.5 sm:px-6 py-3 sm:py-4 space-y-2.5"
              >
                {errorBanner && (
                  <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-800/60 text-xs text-rose-300 text-center">
                    {errorBanner}
                  </div>
                )}

                {loadingMessages && messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    Loading messages...
                  </div>
                ) : visibleMessages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400 text-center px-4">
                    {threadSearchQuery || starredOnly
                      ? 'No matching messages found.'
                      : `No messages yet. Send a message to ${peerName}.`}
                  </div>
                ) : (
                  visibleMessages.map((msg, idx) => {
                    const senderId = extractId(msg.senderId);
                    const isMine = senderId === currentUserId;
                    const mediaSrc = resolveMediaUrl(msg.mediaUrl);
                    const senderLabel = isMine ? 'You' : peerName;
                    const isDeleted = Boolean(msg.deletedAt);
                    const isEditing = editingMsgId === String(msg._id);
                    const isMenuOpen = activeMenuMsgId === String(msg._id);
                    const isCopied = copiedMsgId === String(msg._id);
                    const isStarred = (
                      Array.isArray(msg.starredBy) ? msg.starredBy : []
                    ).some((id) => extractId(id) === String(currentUserId));
                    const msgReactionMap = messageReactions[String(msg._id)] || {};

                    const canEdit =
                      isMine &&
                      !isDeleted &&
                      msg.messageType === 'text' &&
                      Boolean(String(msg.text || '').trim()) &&
                      isWithinWindow(msg.createdAt, EDIT_WINDOW_MS);

                    const canForward =
                      !isDeleted &&
                      isWithinWindow(msg.createdAt, FORWARD_WINDOW_MS);

                    const prevMsg = idx > 0 ? visibleMessages[idx - 1] : null;
                    const curDivider = formatDateDivider(msg.createdAt);
                    const prevDivider = prevMsg
                      ? formatDateDivider(prevMsg.createdAt)
                      : '';
                    const showDivider = curDivider && curDivider !== prevDivider;

                    const activeReactionEntries = Object.entries(msgReactionMap).filter(
                      ([, users]) => Array.isArray(users) && users.length > 0
                    );

                    return (
                      <React.Fragment key={msg._id || idx}>
                        {showDivider && (
                          <div className="flex justify-center my-2">
                            <span className="px-3 py-0.5 rounded-full bg-slate-800 text-[11px] font-semibold text-slate-300">
                              {curDivider}
                            </span>
                          </div>
                        )}

                        <div
                          ref={(node) => {
                            if (msg._id) {
                              messageNodeRefs.current[String(msg._id)] = node;
                            }
                          }}
                          className={`flex w-full items-start ${isMine ? 'justify-end' : 'justify-start'
                            }`}
                        >
                          <div className="relative w-fit max-w-[85%] sm:max-w-[65%] shrink-0">
                            {!isDeleted && !isEditing && isMenuOpen && (
                              <div
                                data-msg-menu-container="true"
                                className={`flex flex-col w-48 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden py-1.5 z-30 absolute top-0 ${isMine ? 'right-0 sm:right-full sm:mr-2' : 'left-0 sm:left-full sm:ml-2'
                                  }`}
                              >
                                <div className="flex items-center justify-around px-1.5 py-1 border-b border-slate-800/80">
                                  {REACTION_EMOJIS.map((emoji) => (
                                    <button
                                      key={emoji}
                                      type="button"
                                      onClick={() => handleToggleReaction(msg._id, emoji)}
                                      className="p-1 rounded-lg hover:bg-slate-800 text-sm leading-none cursor-pointer"
                                      title={`React ${emoji}`}
                                    >
                                      {emoji}
                                    </button>
                                  ))}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuMsgId('');
                                    setReplyTarget({
                                      _id: msg._id,
                                      text:
                                        msg.text ||
                                        `Shared ${msg.messageType || 'media'}`,
                                      senderName: senderLabel
                                    });
                                  }}
                                  className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
                                >
                                  <HiArrowUturnLeft className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                                  <span>Reply</span>
                                </button>

                                {Boolean(String(msg.text || '').trim()) && (
                                  <button
                                    type="button"
                                    onClick={() => handleCopyMessage(msg)}
                                    className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
                                  >
                                    {isCopied ? (
                                      <HiCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                                    ) : (
                                      <HiClipboardDocument className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                                    )}
                                    <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                                  </button>
                                )}

                                {canForward && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveMenuMsgId('');
                                      setForwardSearch('');
                                      setForwardModalMsg(msg);
                                    }}
                                    className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
                                  >
                                    <HiArrowUturnRight className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                                    <span>Forward</span>
                                  </button>
                                )}

                                {canEdit && (
                                  <button
                                    type="button"
                                    onClick={() => startEditingMessage(msg)}
                                    className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
                                  >
                                    <HiPencilSquare className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                                    <span>Edit</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleTogglePin(msg)}
                                  className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
                                >
                                  <HiMapPin
                                    className={`w-3.5 h-3.5 flex-shrink-0 ${msg.isPinned ? 'text-amber-300' : 'text-slate-400'
                                      }`}
                                  />
                                  <span>{msg.isPinned ? 'Unpin' : 'Pin'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleToggleStar(msg)}
                                  className="w-full px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
                                >
                                  <HiBookmark
                                    className={`w-3.5 h-3.5 flex-shrink-0 ${isStarred ? 'text-amber-300' : 'text-slate-400'
                                      }`}
                                  />
                                  <span>{isStarred ? 'Unstar' : 'Star'}</span>
                                </button>

                                {!isMine && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenReportModal({
                                        targetType: 'message',
                                        targetId: msg._id,
                                        conversationId: msg.conversationId || activeConvId,
                                        previewText:
                                          msg.text ||
                                          `Shared ${msg.messageType || 'media'}`
                                      })
                                    }
                                    className="w-full px-3 py-1.5 text-left text-xs text-amber-300 hover:bg-slate-800/80 flex items-center gap-2.5 cursor-pointer"
                                  >
                                    <HiFlag className="w-3.5 h-3.5 flex-shrink-0" />
                                    <span>Report message</span>
                                  </button>
                                )}

                                <div className="my-1 border-t border-slate-800/80" />

                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuMsgId('');
                                    setDeleteModalMsg(msg);
                                  }}
                                  className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-950/50 flex items-center gap-2.5 cursor-pointer"
                                >
                                  <HiTrash className="w-3.5 h-3.5 flex-shrink-0" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            )}

                            <div
                              data-msg-bubble="true"
                              onClick={(e) => handleBubbleClick(e, msg._id, isDeleted)}
                              onPointerDown={(e) =>
                                handleBubblePointerDown(e, msg._id, isDeleted)
                              }
                              onPointerMove={handleBubblePointerMove}
                              onPointerUp={handleBubblePointerUpOrCancel}
                              onPointerCancel={handleBubblePointerUpOrCancel}
                              onTouchStart={(e) => {
                                const t = e.touches?.[0];
                                if (t) {
                                  handleBubblePointerDown(
                                    {
                                      ...e,
                                      clientX: t.clientX,
                                      clientY: t.clientY
                                    },
                                    msg._id,
                                    isDeleted
                                  );
                                }
                              }}
                              onTouchMove={(e) => {
                                const t = e.touches?.[0];
                                if (t) {
                                  handleBubblePointerMove({
                                    clientX: t.clientX,
                                    clientY: t.clientY
                                  });
                                }
                              }}
                              onTouchEnd={handleBubblePointerUpOrCancel}
                              onTouchCancel={handleBubblePointerUpOrCancel}
                              className={`select-none sm:select-text rounded-2xl px-3 sm:px-3.5 py-2 text-xs sm:text-sm shadow cursor-pointer ${isDeleted
                                ? 'bg-slate-900 border border-slate-800 text-slate-400 italic cursor-default'
                                : isMine
                                  ? 'bg-indigo-600 text-white rounded-br-sm'
                                  : 'bg-slate-800 text-slate-100 rounded-bl-sm'
                                }`}
                            >
                              {isDeleted ? (
                                <div className="flex items-center gap-1.5 text-xs">
                                  <HiNoSymbol className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                                  <span>This message was deleted</span>
                                </div>
                              ) : (
                                <>
                                  {(msg.isPinned || isStarred) && (
                                    <div className="mb-1 flex items-center gap-2 text-[10px] opacity-85">
                                      {msg.isPinned && (
                                        <span className="inline-flex items-center gap-0.5 text-amber-200">
                                          <HiMapPin className="w-2.5 h-2.5" />
                                          Pinned
                                        </span>
                                      )}
                                      {isStarred && (
                                        <span className="inline-flex items-center gap-0.5 text-amber-200">
                                          <HiBookmark className="w-2.5 h-2.5" />
                                          Starred
                                        </span>
                                      )}
                                    </div>
                                  )}

                                  {msg.forwardedFrom?.messageId && (
                                    <div className="mb-1 flex items-center gap-1 text-[10px] italic opacity-80">
                                      <HiArrowUturnRight className="w-3 h-3 flex-shrink-0" />
                                      <span>
                                        Forwarded
                                        {msg.forwardedFrom.senderName
                                          ? ` from ${msg.forwardedFrom.senderName}`
                                          : ''}
                                      </span>
                                    </div>
                                  )}

                                  {msg.replyTo &&
                                    (msg.replyTo.text || msg.replyTo.senderName) && (
                                      <div
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          scrollToMessage(msg.replyTo.messageId);
                                        }}
                                        className="mb-1.5 px-2.5 py-1 rounded-lg bg-black/25 border-l-2 border-sky-400 text-[11px] cursor-pointer"
                                      >
                                        <p className="font-bold text-sky-300 truncate">
                                          {msg.replyTo.senderName || 'Reply'}
                                        </p>
                                        <p className="text-slate-200/90 truncate">
                                          {msg.replyTo.text}
                                        </p>
                                      </div>
                                    )}

                                  {msg.messageType === 'image' && mediaSrc && (
                                    <img
                                      src={mediaSrc}
                                      alt="Shared photo"
                                      onClick={() =>
                                        setLightboxMedia({
                                          type: 'image',
                                          src: mediaSrc
                                        })
                                      }
                                      className="rounded-xl max-h-64 w-auto object-cover mb-1.5 cursor-pointer"
                                    />
                                  )}
                                  {msg.messageType === 'video' && mediaSrc && (
                                    <div className="relative mb-1.5">
                                      <video
                                        src={mediaSrc}
                                        controls
                                        playsInline
                                        className="rounded-xl max-h-64 w-full"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setLightboxMedia({
                                            type: 'video',
                                            src: mediaSrc
                                          })
                                        }
                                        className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/35 hover:bg-black/55 text-[10px] font-semibold text-slate-200 cursor-pointer"
                                        title="Open video viewer with download"
                                      >
                                        <HiArrowsPointingOut className="w-3 h-3" />
                                        <span>Expand / Download</span>
                                      </button>
                                    </div>
                                  )}
                                  {msg.messageType === 'audio' && mediaSrc && (
                                    <audio
                                      src={mediaSrc}
                                      controls
                                      className="max-w-full mb-1.5"
                                    />
                                  )}

                                  {isEditing ? (
                                    <div className="space-y-1.5 min-w-[200px]">
                                      <textarea
                                        rows={2}
                                        value={editDraft}
                                        onChange={(e) => setEditDraft(e.target.value)}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSaveEdit(msg._id);
                                          } else if (e.key === 'Escape') {
                                            cancelEditingMessage();
                                          }
                                        }}
                                        className="w-full rounded-lg bg-slate-950/90 border border-indigo-300/40 px-2.5 py-1.5 text-xs text-white focus:outline-none"
                                        autoFocus
                                      />
                                      <div className="flex items-center justify-end gap-1.5 text-[11px]">
                                        <button
                                          type="button"
                                          onClick={cancelEditingMessage}
                                          className="px-2 py-0.5 rounded bg-black/30 hover:bg-black/50 text-slate-200 cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                        <button
                                          type="button"
                                          disabled={savingEdit || !editDraft.trim()}
                                          onClick={() => handleSaveEdit(msg._id)}
                                          className="px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold flex items-center gap-1 cursor-pointer"
                                        >
                                          <HiCheck className="w-3 h-3" />
                                          <span>{savingEdit ? 'Saving...' : 'Save'}</span>
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    msg.text && (
                                      <p className="break-words whitespace-pre-line leading-relaxed">
                                        {msg.text}
                                      </p>
                                    )
                                  )}

                                  {activeReactionEntries.length > 0 && (
                                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                                      {activeReactionEntries.map(([emoji, users]) => {
                                        const iReacted = users.includes(currentUserId);
                                        return (
                                          <button
                                            key={emoji}
                                            type="button"
                                            onClick={() =>
                                              handleToggleReaction(msg._id, emoji)
                                            }
                                            className={`px-1.5 py-0.5 rounded-full text-[11px] flex items-center gap-1 border cursor-pointer ${iReacted
                                              ? 'bg-sky-500/25 border-sky-400/50 text-white font-semibold'
                                              : 'bg-black/25 border-white/10 text-slate-200'
                                              }`}
                                          >
                                            <span>{emoji}</span>
                                            <span>{users.length}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  )}
                                </>
                              )}

                              <div
                                className={`text-[10px] mt-1 flex items-center justify-end gap-1.5 ${isDeleted
                                  ? 'text-slate-500'
                                  : isMine
                                    ? 'text-indigo-200/80'
                                    : 'text-slate-400'
                                  }`}
                              >
                                {msg.expiresAt && !isDeleted && (
                                  <span className="text-amber-300/90">
                                    {formatExpiresIn(msg.expiresAt)}
                                  </span>
                                )}
                                {msg.isEdited && !isDeleted && <span>(edited)</span>}
                                <span>{formatBubbleTime(msg.createdAt)}</span>
                                {isMine && !isDeleted && (
                                  <span
                                    className={
                                      msg.readAt ? 'text-sky-200 font-semibold' : ''
                                    }
                                  >
                                    {msg.readAt ? '• Read' : '• Sent'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {showScrollBottom && (
                <button
                  type="button"
                  onClick={() =>
                    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="absolute bottom-16 right-4 z-20 w-9 h-9 rounded-full bg-slate-800/95 hover:bg-slate-700 border border-slate-700 text-slate-200 shadow-lg flex items-center justify-center cursor-pointer"
                  title="Scroll to latest message"
                  aria-label="Scroll to latest message"
                >
                  <HiChevronDown className="w-5 h-5" />
                </button>
              )}

              {replyTarget && (
                <div className="px-3.5 py-2 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between text-xs flex-shrink-0">
                  <div className="min-w-0 border-l-2 border-indigo-400 pl-2.5">
                    <p className="text-[10px] font-bold text-indigo-300">
                      Replying to {replyTarget.senderName}
                    </p>
                    <p className="text-slate-300 truncate">{replyTarget.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyTarget(null)}
                    className="text-slate-400 hover:text-white ml-3 cursor-pointer flex-shrink-0"
                  >
                    <HiXMark className="w-4 h-4" />
                  </button>
                </div>
              )}

              {mediaFile && (
                <div className="px-3.5 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3 text-xs text-slate-300 flex-shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {mediaFile.type.startsWith('audio/') && mediaPreviewUrl && (
                      <audio
                        src={mediaPreviewUrl}
                        controls
                        className="h-8 max-w-[180px]"
                      />
                    )}
                    <span className="truncate">Attached: {mediaFile.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMediaFile(null)}
                    className="text-rose-400 hover:text-rose-300 ml-3 cursor-pointer flex-shrink-0"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="relative flex-shrink-0 bg-slate-900 pb-[env(safe-area-inset-bottom)]">
                {emojiPickerOpen && !isRecording && !isChatRestricted && (
                  <div
                    data-emoji-picker-box="true"
                    className="absolute bottom-full mb-1.5 left-2 right-2 sm:left-4 sm:right-auto sm:w-80 z-30 p-2.5 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl space-y-2"
                  >
                    <div className="flex items-center justify-between gap-1 border-b border-slate-800 pb-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEmojiCategory('faces')}
                          className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${emojiCategory === 'faces'
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                            }`}
                        >
                          😀 Faces
                        </button>
                        <button
                          type="button"
                          onClick={() => setEmojiCategory('gestures')}
                          className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${emojiCategory === 'gestures'
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                            }`}
                        >
                          👍 Hands & ❤️
                        </button>
                        <button
                          type="button"
                          onClick={() => setEmojiCategory('symbols')}
                          className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${emojiCategory === 'symbols'
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                            }`}
                        >
                          🔥 More
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEmojiPickerOpen(false)}
                        className="p-1 text-slate-400 hover:text-white cursor-pointer"
                        aria-label="Close emoji picker"
                      >
                        <HiXMark className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="h-44 overflow-y-auto overscroll-y-contain touch-pan-y grid grid-cols-8 gap-1 pr-0.5">
                      {currentEmojiList.map((em) => (
                        <button
                          key={`${emojiCategory}-${em}`}
                          type="button"
                          onClick={() => handleInsertEmoji(em)}
                          className="h-8 w-full rounded-lg hover:bg-slate-800 active:bg-slate-700 flex items-center justify-center text-lg cursor-pointer"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleSend}
                  className="w-full h-13 px-2 py-2 sm:px-4 bg-slate-900 border-t border-slate-800 flex items-center gap-1.5 sm:gap-2 min-w-0"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*,audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const picked = e.target.files?.[0] || null;
                      if (picked) {
                        setErrorBanner('');
                        setMediaFile(picked);
                      }
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => openPicker('image/*,video/*,audio/*')}
                    disabled={isRecording || isChatRestricted}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 flex items-center justify-center cursor-pointer flex-shrink-0"
                    title="Attach photo, video, or audio"
                  >
                    <HiPhoto className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>

                  {isRecording ? (
                    <div className="flex-1 min-w-0 h-9 sm:h-10 px-3 rounded-full bg-rose-950/60 border border-rose-500/40 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-rose-200 truncate">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping flex-shrink-0" />
                        <span className="truncate">
                          Rec {formatDuration(recordingSeconds)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => stopVoiceRecording(true, false)}
                        className="text-[11px] font-semibold text-rose-300 hover:text-white cursor-pointer flex-shrink-0"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        data-emoji-toggle-btn="true"
                        disabled={isChatRestricted}
                        onClick={() => setEmojiPickerOpen((prev) => !prev)}
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full disabled:opacity-40 flex items-center justify-center cursor-pointer flex-shrink-0 ${emojiPickerOpen
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        title="Insert emoji"
                      >
                        <HiFaceSmile className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>

                      <button
                        type="button"
                        disabled={isChatRestricted}
                        onClick={() => setSettingsMenuOpen((prev) => !prev)}
                        className={`w-8 h-8 sm:w-auto sm:h-9 sm:px-2.5 rounded-full border disabled:opacity-40 text-[11px] font-semibold flex items-center justify-center sm:gap-1 cursor-pointer flex-shrink-0 ${autoDeleteDuration !== 'off'
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                          }`}
                        title={`Auto-delete timer: ${activeAutoDeleteLabel}`}
                      >
                        <HiClock className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">
                          {autoDeleteDuration === 'off' ? 'Timer' : autoDeleteDuration}
                        </span>
                      </button>

                      <input
                        ref={textInputRef}
                        type="text"
                        value={text}
                        disabled={isChatRestricted}
                        onChange={(e) => setText(e.target.value)}
                        placeholder={
                          isChatRestricted
                            ? 'Chat access is currently blocked...'
                            : 'Write a message...'
                        }
                        className="flex-1 min-w-0 bg-slate-950 border border-slate-800 disabled:opacity-50 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </>
                  )}

                  {isRecording ? (
                    <button
                      type="button"
                      onClick={() => stopVoiceRecording(false, true)}
                      className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1 text-xs font-bold cursor-pointer flex-shrink-0"
                      title="Send voice note"
                    >
                      <HiStop className="w-4 h-4" />
                      <span>Send</span>
                    </button>
                  ) : text.trim() || mediaFile ? (
                    <button
                      type="submit"
                      disabled={sending || isChatRestricted}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white flex items-center justify-center cursor-pointer flex-shrink-0"
                      aria-label="Send message"
                    >
                      <HiPaperAirplane className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isChatRestricted}
                      onPointerDown={handleMicPointerDown}
                      onPointerUp={handleMicPointerUp}
                      onPointerCancel={handleMicPointerCancel}
                      className="select-none touch-none w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white flex items-center justify-center cursor-pointer flex-shrink-0"
                      title="Hold to record voice note or tap"
                      aria-label="Hold to record voice note"
                    >
                      <HiMicrophone className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  )}
                </form>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Report Message / Conversation Modal */}
      {reportTarget && (
        <div
          onClick={() => !submittingReport && setReportTarget(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSubmitReport}
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                <HiFlag className="w-4 h-4" />
                <span>
                  Report{' '}
                  {reportTarget.targetType === 'message'
                    ? 'Message'
                    : 'Conversation'}
                </span>
              </div>
              <button
                type="button"
                disabled={submittingReport}
                onClick={() => setReportTarget(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            {reportTarget.previewText && (
              <p className="text-[11px] text-slate-300 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 truncate">
                {reportTarget.previewText}
              </p>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400">
                Reason
              </label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400">
                Additional Details (optional)
              </label>
              <textarea
                rows={3}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Provide helpful context for the Super Admin review..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={submittingReport}
                onClick={() => setReportTarget(null)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReport}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
              >
                {submittingReport ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteConvTarget && (
        <div
          onClick={() => !deletingConv && setDeleteConvTarget(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl"
          >
            <div>
              <h3 className="text-sm font-bold text-white">Delete Conversation</h3>
              <p className="text-xs text-slate-400 mt-1">
                Delete your chat history with{' '}
                <span className="text-white font-semibold">
                  {deleteConvTarget.peerName}
                </span>
                ? If they send a new message later, the chat will reappear.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deletingConv}
                onClick={() => setDeleteConvTarget(null)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingConv}
                onClick={handleConfirmDeleteConversation}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
              >
                {deletingConv ? 'Deleting...' : 'Delete Chat'}
              </button>
            </div>
          </div>
        </div>
      )}

      {lightboxMedia && (
        <div
          onClick={() => setLightboxMedia(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full flex flex-col items-center gap-3"
          >
            <div className="self-end flex items-center gap-2">
              <button
                type="button"
                disabled={downloadingMedia}
                onClick={handleDownloadLightboxMedia}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <HiArrowDownTray className="w-4 h-4" />
                <span>{downloadingMedia ? 'Saving...' : 'Download'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxMedia(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
              >
                <HiXMark className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            {lightboxMedia.type === 'video' ? (
              <video
                src={lightboxMedia.src}
                controls
                autoPlay
                playsInline
                className="max-h-[80dvh] w-auto max-w-full rounded-xl"
              />
            ) : (
              <img
                src={lightboxMedia.src}
                alt="Preview"
                className="max-h-[80dvh] w-auto max-w-full rounded-xl object-contain"
              />
            )}
          </div>
        </div>
      )}

      {deleteModalMsg && (
        <div
          onClick={() => !deletingMsg && setDeleteModalMsg(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl"
          >
            <div>
              <h3 className="text-sm font-bold text-white">Delete Message</h3>
              <p className="text-xs text-slate-400 mt-1">
                Choose how you want to remove this message.
              </p>
            </div>

            <div className="space-y-2">
              {canDeleteForEveryone && (
                <button
                  type="button"
                  disabled={deletingMsg}
                  onClick={() => handleConfirmDelete('everyone')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-xs font-bold text-white flex items-center justify-between cursor-pointer"
                >
                  <span>Delete for everyone</span>
                  <span className="text-[10px] font-normal text-rose-100">
                    Anytime
                  </span>
                </button>
              )}

              <button
                type="button"
                disabled={deletingMsg}
                onClick={() => handleConfirmDelete('me')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-100 text-left cursor-pointer"
              >
                Delete for me
              </button>

              <button
                type="button"
                disabled={deletingMsg}
                onClick={() => setDeleteModalMsg(null)}
                className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {forwardModalMsg && (
        <div
          onClick={() => !forwarding && setForwardModalMsg(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white">Forward Message</h3>
                <p className="text-[10px] text-slate-400">
                  Available within 24 hours of sending (
                  {formatRemainingTime(
                    forwardModalMsg.createdAt,
                    FORWARD_WINDOW_MS
                  )}
                  )
                </p>
              </div>
              <button
                type="button"
                onClick={() => !forwarding && setForwardModalMsg(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800 text-[11px] text-slate-300 truncate">
              <span className="text-slate-500 mr-1.5">Message:</span>
              {forwardModalMsg.text ||
                `Shared ${forwardModalMsg.messageType || 'media'}`}
            </div>

            <div className="p-3 border-b border-slate-800">
              <input
                type="text"
                value={forwardSearch}
                onChange={(e) => setForwardSearch(e.target.value)}
                placeholder="Search recipient..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
              {filteredForwardTargets.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No contacts available to forward to.
                </div>
              ) : (
                filteredForwardTargets.map((u) => (
                  <button
                    key={u._id}
                    type="button"
                    disabled={forwarding}
                    onClick={() => handleConfirmForward(u)}
                    className="w-full px-4 py-2.5 hover:bg-slate-800/60 disabled:opacity-50 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-white truncate">
                          {u.name}
                        </p>
                        {isLeaderRole(u.role) && (
                          <HiCheckBadge className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">
                        {[u.sector, u.userName ? `@${u.userName}` : '', u.email]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-indigo-400 flex-shrink-0">
                      {forwarding ? 'Sending...' : 'Forward'}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {isNewChatOpen && (
        <div
          onClick={() => setIsNewChatOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white">Start a Conversation</h3>
                <p className="text-[10px] text-slate-400">
                  {currentUserIsLeader
                    ? 'Select a user or another sector leader'
                    : 'Select a department/sector to start chatting'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewChatOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-800">
              <input
                type="text"
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
                placeholder="Search by name, sector, username, or email..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
              {loadingDirectory && filteredDirectory.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  Loading contacts...
                </div>
              ) : filteredDirectory.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No contacts available.
                </div>
              ) : (
                filteredDirectory.map((u) => {
                  const uIsLeader = isLeaderRole(u.role);
                  const details = [
                    u.isOnline ? 'Online' : 'Offline',
                    u.sector || (uIsLeader ? 'Sector / Department' : 'User'),
                    uIsLeader ? 'Sector Leader' : 'User',
                    u.userName ? `@${u.userName}` : '',
                    u.email || ''
                  ].filter(Boolean);

                  return (
                    <button
                      key={u._id}
                      type="button"
                      onClick={() => handleStartChatWithUser(u)}
                      className="w-full px-4 py-2.5 hover:bg-slate-800/60 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full flex-shrink-0 ${u.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                              }`}
                          />
                          <p className="text-xs font-bold text-white truncate">
                            {u.name}
                          </p>
                          {uIsLeader && (
                            <HiCheckBadge className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 truncate pl-3.5">
                          {details.join(' • ')}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold text-indigo-400 flex-shrink-0">
                        Chat
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;