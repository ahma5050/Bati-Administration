import React, { useEffect, useState, useCallback } from 'react';
import {
    HiXMark,
    HiChatBubbleLeftRight,
    HiPhoto,
    HiVideoCamera,
    HiMicrophone,
} from 'react-icons/hi2';

const BACKEND_URL = 'http://localhost:5000';

const resolveAvatarUrl = (url = '') => {
    if (!url) return '';
    if (
        url.startsWith('http://') ||
        url.startsWith('https://') ||
        url.startsWith('blob:') ||
        url.startsWith('data:')
    ) {
        return url;
    }
    return `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const getOtherParticipant = (conv, currentUserId) => {
    const participants = Array.isArray(conv?.participants) ? conv.participants : [];
    const meStr = String(currentUserId || '').trim();

    const other =
        participants.find((p) => {
            const pid = typeof p === 'object' && p !== null ? p?._id || p?.id : p;
            return pid && String(pid).trim() !== meStr;
        }) ||
        conv?.otherUser ||
        conv?.recipient ||
        null;

    if (typeof other === 'object' && other !== null) {
        const displayName =
            other.name ||
            other.fullName ||
            other.userName ||
            other.username ||
            (other.email ? String(other.email).split('@')[0] : '') ||
            'Citizen User';

        const avatar =
            other.avatar ||
            other.profilePicture ||
            other.photo ||
            other.image ||
            other.userAvatar ||
            '';

        return {
            _id: String(other._id || other.id || ''),
            name: displayName,
            userName: other.userName || other.username || '',
            role: other.role || '',
            sector: other.sector || '',
            avatar,
        };
    }

    return {
        _id: other ? String(other) : '',
        name: 'Citizen User',
        userName: '',
        role: '',
        sector: '',
        avatar: '',
    };
};

const formatShortTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';

    const now = new Date();
    const isSameDay =
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate();

    if (isSameDay) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    if (diffDays < 7) {
        return date.toLocaleDateString([], { weekday: 'short' });
    }

    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const getLastMessagePreview = (conv) => {
    const last = conv?.lastMessage;
    if (last && typeof last === 'object') {
        if (last.text && String(last.text).trim()) {
            return {
                text: String(last.text).trim(),
                type: last.messageType || 'text',
            };
        }
        if (last.messageType === 'image') return { text: 'Photo', type: 'image' };
        if (last.messageType === 'video') return { text: 'Video', type: 'video' };
        if (last.messageType === 'audio') {
            return { text: 'Voice message', type: 'audio' };
        }
    }
    if (typeof last === 'string' && last.trim()) {
        return { text: last.trim(), type: 'text' };
    }
    return { text: 'Start a conversation', type: 'text' };
};

const getAvatarBg = (str = '') => {
    const palette = [
        'bg-sky-600',
        'bg-indigo-600',
        'bg-emerald-600',
        'bg-amber-600',
        'bg-rose-600',
        'bg-violet-600',
    ];
    let hash = 0;
    for (let i = 0; i < str.length; i += 1) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return palette[Math.abs(hash) % palette.length];
};

const ChatInboxModal = ({
    isOpen,
    onClose,
    currentUserId,
    onConversationsLoaded,
    onSelectConversation,
}) => {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const loadConversations = useCallback(async () => {
        if (!currentUserId) return;
        try {
            setLoading(true);
            setError('');
            const res = await fetch(
                `/baseApi/ChatRouter/conversations?userId=${encodeURIComponent(
                    String(currentUserId)
                )}`,
                { credentials: 'include' }
            );
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || 'Failed to load messages.');
            }
            const list = Array.isArray(data.conversations) ? data.conversations : [];
            setConversations(list);
            if (typeof onConversationsLoaded === 'function') {
                onConversationsLoaded(list);
            }
        } catch (err) {
            setError(err.message || 'Unable to load conversations.');
        } finally {
            setLoading(false);
        }
    }, [currentUserId, onConversationsLoaded]);

    useEffect(() => {
        if (isOpen) {
            loadConversations();
        }
    }, [isOpen, loadConversations]);

    if (!isOpen) return null;

    const totalMessages = conversations.reduce(
        (sum, c) => sum + Number(c.messageCount || 0),
        0
    );

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col max-h-[82vh]"
            >
                {/* Header */}
                <div className="px-4 py-3 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <HiChatBubbleLeftRight className="w-5 h-5 text-indigo-400" />
                        <h3 className="text-sm font-bold text-white">
                            Messages ({totalMessages})
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close messages"
                        className="w-8 h-8 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
                    >
                        <HiXMark className="w-5 h-5" />
                    </button>
                </div>

                {/* Conversation List */}
                <div className="overflow-y-auto divide-y divide-slate-800/70 flex-1">
                    {loading ? (
                        <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
                            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                            <span>Loading conversations...</span>
                        </div>
                    ) : error ? (
                        <div className="p-5 text-center text-xs text-rose-300">{error}</div>
                    ) : conversations.length === 0 ? (
                        <div className="py-12 px-5 text-center text-xs text-slate-400">
                            No conversations yet. Click{' '}
                            <span className="text-indigo-400 font-semibold">Message</span> on a
                            post or comment to start chatting.
                        </div>
                    ) : (
                        conversations.map((conv) => {
                            const other = getOtherParticipant(conv, currentUserId);
                            const preview = getLastMessagePreview(conv);
                            const msgCount = Number(conv.messageCount || 0);
                            const unreadForMe = Number(
                                conv.unreadCounts?.[String(currentUserId)] || 0
                            );
                            const timeLabel = formatShortTime(
                                conv.lastMessage?.createdAt || conv.updatedAt
                            );
                            const avatarSrc = resolveAvatarUrl(other.avatar);
                            const initial = (other.name || 'U').slice(0, 1).toUpperCase();

                            return (
                                <button
                                    key={conv._id}
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        if (typeof onSelectConversation === 'function') {
                                            onSelectConversation({
                                                conversationId: String(conv._id || ''),
                                                post: conv.postId || null,
                                                targetUser: other,
                                            });
                                        }
                                    }}
                                    className="w-full px-4 py-3 hover:bg-slate-800/60 flex items-center gap-3 text-left transition cursor-pointer"
                                >
                                    {/* Profile Avatar or Colored Initial */}
                                    <div className="relative flex-shrink-0">
                                        {avatarSrc ? (
                                            <img
                                                src={avatarSrc}
                                                alt={other.name}
                                                className="w-11 h-11 rounded-full object-cover border border-slate-700"
                                            />
                                        ) : (
                                            <div
                                                className={`w-11 h-11 rounded-full ${getAvatarBg(
                                                    other.name
                                                )} text-white font-bold text-sm flex items-center justify-center shadow`}
                                            >
                                                {initial}
                                            </div>
                                        )}
                                    </div>

                                    {/* Name & Last Message */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-sm font-bold text-white truncate">
                                                {other.name}
                                            </span>
                                            <span className="text-[11px] text-slate-400 flex-shrink-0">
                                                {timeLabel}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 mt-0.5">
                                            <div className="flex items-center gap-1.5 min-w-0 text-xs text-slate-400">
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
                                                    className={`truncate ${preview.type !== 'text' ? 'text-sky-400' : ''
                                                        }`}
                                                >
                                                    {preview.text}
                                                </span>
                                            </div>

                                            {/* Message Count & Unread Badge */}
                                            <div className="flex items-center gap-1.5 flex-shrink-0">
                                                <span
                                                    title="Total messages in conversation"
                                                    className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[11px] font-mono font-semibold"
                                                >
                                                    {msgCount}
                                                </span>
                                                {unreadForMe > 0 && (
                                                    <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                                                        {unreadForMe} new
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatInboxModal;