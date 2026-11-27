import React, { useEffect, useState, useRef } from 'react';
import { HiXMark, HiPhoto, HiMicrophone, HiPaperAirplane } from 'react-icons/hi2';

const BACKEND_URL = 'http://localhost:5000';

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
  return `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const PostMessageModal = ({
  isOpen,
  onClose,
  currentUserId,
  targetUser,
  post,
  conversationId,
  onMessageSent,
}) => {
  const [messages, setMessages] = useState([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [threadError, setThreadError] = useState('');
  const [sendError, setSendError] = useState('');
  const [activeConvId, setActiveConvId] = useState(conversationId || '');
  const [text, setText] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);

  const recipientId =
    typeof targetUser === 'object' && targetUser !== null
      ? targetUser?._id || targetUser?.id || targetUser?.userId || ''
      : targetUser || '';

  const recipientName =
    (typeof targetUser === 'object' &&
      targetUser !== null &&
      (targetUser?.name ||
        targetUser?.fullName ||
        targetUser?.userName ||
        targetUser?.username ||
        (targetUser?.email ? String(targetUser.email).split('@')[0] : ''))) ||
    'User';

  const postId = post?._id || post?.id || '';

  useEffect(() => {
    setActiveConvId(conversationId || '');
  }, [conversationId]);

  useEffect(() => {
    if (!isOpen || !currentUserId) return;
    if (!recipientId && !conversationId) return;

    let cancelled = false;
    const fetchThread = async () => {
      try {
        setLoadingThread(true);
        setThreadError('');
        setMessages([]);

        const params = new URLSearchParams({
          userId: String(currentUserId),
        });
        if (recipientId) params.set('otherUserId', String(recipientId));
        if (conversationId) params.set('conversationId', String(conversationId));
        if (postId) params.set('postId', String(postId));

        const res = await fetch(`/baseApi/ChatRouter/thread?${params.toString()}`, {
          credentials: 'include',
        });
        const data = await res.json().catch(() => ({}));

        if (cancelled) return;
        if (!res.ok) {
          setThreadError(data.message || 'Failed to load conversation.');
          return;
        }

        if (data.conversation?._id) {
          setActiveConvId(String(data.conversation._id));
        }
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      } catch (err) {
        if (!cancelled) {
          setThreadError(err.message || 'Failed to load conversation.');
        }
      } finally {
        if (!cancelled) setLoadingThread(false);
      }
    };

    fetchThread();
    return () => {
      cancelled = true;
    };
  }, [isOpen, currentUserId, recipientId, conversationId, postId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const openFilePicker = (acceptType) => {
    if (!fileInputRef.current) return;
    fileInputRef.current.accept = acceptType;
    fileInputRef.current.value = '';
    fileInputRef.current.click();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setSendError('');

    if ((!text.trim() && !mediaFile) || !currentUserId || !recipientId || sending) {
      return;
    }

    try {
      setSending(true);
      const formData = new FormData();
      formData.append('senderId', String(currentUserId));
      formData.append('recipientId', String(recipientId));
      formData.append('text', text.trim());

      const convToUse = activeConvId || conversationId;
      if (convToUse) {
        formData.append('conversationId', String(convToUse));
      }
      if (postId) {
        formData.append('postId', String(postId));
      }
      if (mediaFile) {
        formData.append('media', mediaFile);
      }

      const res = await fetch('/baseApi/ChatRouter/send', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setSendError(data.message || 'Failed to send message.');
        return;
      }

      if (data.message) {
        if (data.conversation?._id) {
          setActiveConvId(String(data.conversation._id));
        }
        setMessages((prev) => [...prev, data.message]);
        setText('');
        setMediaFile(null);
        if (typeof onMessageSent === 'function') {
          onMessageSent(data);
        }
      }
    } catch (err) {
      setSendError(err.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full h-[78vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">{recipientName}</h3>
            {post?.title && (
              <p className="text-xs text-slate-400 truncate">Re: {post.title}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="w-8 h-8 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <HiXMark className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loadingThread ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              Loading messages...
            </div>
          ) : threadError ? (
            <div className="h-full flex items-center justify-center text-center text-xs text-rose-300 px-6">
              {threadError}
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-center text-xs text-slate-400 px-6">
              Start a conversation with {recipientName} using text, image, video, or audio.
            </div>
          ) : (
            messages.map((msg, index) => {
              const isMine = String(msg.senderId) === String(currentUserId);
              const mediaSrc = resolveMediaUrl(msg.mediaUrl);

              return (
                <div
                  key={msg._id || index}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm ${
                      isMine
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800 text-slate-100'
                    }`}
                  >
                    {msg.messageType === 'image' && mediaSrc && (
                      <img
                        src={mediaSrc}
                        alt="Attachment"
                        className="rounded-xl max-h-60 w-auto object-cover mb-1.5"
                      />
                    )}
                    {msg.messageType === 'video' && mediaSrc && (
                      <video
                        src={mediaSrc}
                        controls
                        className="rounded-xl max-h-60 w-full mb-1.5"
                      />
                    )}
                    {msg.messageType === 'audio' && mediaSrc && (
                      <audio
                        src={mediaSrc}
                        controls
                        className="max-w-full mb-1.5"
                      />
                    )}
                    {msg.text && <p className="break-words">{msg.text}</p>}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Send Error */}
        {sendError && (
          <div className="px-4 py-1.5 bg-rose-950/60 border-t border-rose-800/60 text-xs text-rose-300">
            {sendError}
          </div>
        )}

        {/* Selected File Preview */}
        {mediaFile && (
          <div className="px-4 py-2 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
            <span className="truncate">{mediaFile.name}</span>
            <button
              type="button"
              onClick={() => setMediaFile(null)}
              className="text-rose-400 hover:text-rose-300 ml-2 cursor-pointer"
            >
              Remove
            </button>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,audio/*"
            className="hidden"
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
          />
          <button
            type="button"
            onClick={() => openFilePicker('image/*,video/*,audio/*')}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
            title="Attach media"
          >
            <HiPhoto className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => openFilePicker('audio/*')}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
            title="Attach audio"
          >
            <HiMicrophone className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-full px-4 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={sending}
            aria-label="Send message"
            className="w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white flex items-center justify-center cursor-pointer"
          >
            <HiPaperAirplane className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostMessageModal;