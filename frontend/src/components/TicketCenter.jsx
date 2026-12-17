import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  HiWrenchScrewdriver,
  HiPlus,
  HiCheckCircle,
  HiExclamationTriangle,
  HiClock,
  HiArrowPath,
  HiXMark,
  HiShieldCheck,
  HiChevronDown,
  HiChevronUp,
  HiStar,
  HiPhoto,
  HiMicrophone,
  HiStopCircle,
  HiPaperClip,
  HiDocumentText,
  HiArrowDownTray,
  HiPlayCircle,
  HiChevronLeft,
  HiChevronRight,
  HiCamera,
  HiVideoCamera,
  HiBookmark,
  HiShare,
  HiChatBubbleLeftRight,
  HiEnvelope,
  HiPaperAirplane,
  HiLink,
  HiEllipsisHorizontal,
} from 'react-icons/hi2';
import { DEFAULT_20_SECTORS } from '@/lib/sectors';
import {
  useTicketsQuery,
  useCreateTicket,
  useUpdateTicketStatus,
  useResolveTicket,
} from '@/hooks/useTickets';
import { useSubmitRating } from '@/hooks/useMSRI';
import { normalizeFrontendRole } from './withRBAC';
import BackButton from './BackButton';
import PaginatedListContainer from './PaginatedListContainer';

const STATUS_BADGE = {
  Open: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  'In Progress': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Escalated: 'bg-red-500/15 text-red-300 border-red-500/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

const PRIORITY_BADGE = {
  Low: 'bg-slate-800 text-slate-300 border-slate-700',
  Medium: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  High: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  Urgent: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export default function TicketCenter() {
  const { t } = useTranslation();
  const { currentUser } = useSelector((state) => state.user);
  const role = normalizeFrontendRole(currentUser?.role);
  const isStaff =
    role === 'SECTOR_ADMIN' ||
    role === 'SUPER_ADMIN' ||
    (role === 'SECTOR_STAFF' && currentUser?.permissions?.canManageTickets === true);

  const [sectors, setSectors] = useState(DEFAULT_20_SECTORS);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [showCreateForm, setShowCreateForm] = useState(() => {
    try {
      return sessionStorage.getItem('bati_ticket_form_open') === '1';
    } catch {
      return false;
    }
  });

  // Create Ticket Form State
  const [formState, setFormState] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem('bati_ticket_form_draft') || 'null');
      if (saved && typeof saved === 'object') {
        return {
          sectorName: saved.sectorName || DEFAULT_20_SECTORS[0]?.name || '',
          targetSectorID: saved.targetSectorID || '',
          title: saved.title || '',
          description: saved.description || '',
          location: saved.location || 'Bati City',
          priority: saved.priority || 'Medium',
        };
      }
    } catch { /* ignore */ }
    return {
      sectorName: DEFAULT_20_SECTORS[0]?.name || '',
      targetSectorID: '',
      title: '',
      description: '',
      location: 'Bati City',
      priority: 'Medium',
    };
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('bati_ticket_form_open', showCreateForm ? '1' : '0');
    } catch { /* ignore */ }
  }, [showCreateForm]);

  useEffect(() => {
    try {
      sessionStorage.setItem('bati_ticket_form_draft', JSON.stringify(formState));
    } catch { /* ignore */ }
  }, [formState]);

  // Resolve Modal State
  const [resolveTarget, setResolveTarget] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [feedbackError, setFeedbackError] = useState('');

  // Dispatch Console Filter Optimization: Resolved tickets accordion & MSRI rating modal
  const [showResolvedAccordion, setShowResolvedAccordion] = useState(false);
  const [rateTarget, setRateTarget] = useState(null);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [ratingSuccess, setRatingSuccess] = useState('');
  const [highlightedTicketId, setHighlightedTicketId] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [previewAttachment, setPreviewAttachment] = useState(null); // { items, index, title, ticket }
  const [watchLaterUrls, setWatchLaterUrls] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('bati_ticket_watch_later') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [copiedViewerLink, setCopiedViewerLink] = useState(false);
  const [ticketShareSheet, setTicketShareSheet] = useState(null);
  const [inAppCameraMode, setInAppCameraMode] = useState(null);
  const [isRecordingCameraVideo, setIsRecordingCameraVideo] = useState(false);
  const [cameraVideoSeconds, setCameraVideoSeconds] = useState(0);
  const cameraVideoPreviewRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const cameraVideoRecorderRef = useRef(null);
  const cameraVideoChunksRef = useRef([]);
  const cameraVideoTimerRef = useRef(null);
  const fileInputRef = useRef(null);
  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const previewTouchStartXRef = useRef(null);
  const hasHydratedDraftFilesRef = useRef(false);

  const openTicketDraftDB = () =>
    new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open('bati_ticket_draft_db', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('drafts')) {
          db.createObjectStore('drafts');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

  const saveDraftFilesToIDB = async (items) => {
    try {
      const db = await openTicketDraftDB();
      const tx = db.transaction('drafts', 'readwrite');
      const store = tx.objectStore('drafts');
      const serializable = items
        .filter((item) => item?.file)
        .map((item) => ({
          file: item.file,
          mediaType: item.mediaType,
          name: item.name,
        }));
      store.put(serializable, 'attachments');
      tx.oncomplete = () => db.close();
    } catch { /* ignore */ }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const db = await openTicketDraftDB();
        const tx = db.transaction('drafts', 'readonly');
        const store = tx.objectStore('drafts');
        const req = store.get('attachments');
        req.onsuccess = () => {
          db.close();
          if (!active) return;
          const saved = Array.isArray(req.result) ? req.result : [];
          if (saved.length > 0) {
            setAttachments((prev) =>
              prev.length > 0
                ? prev
                : saved.map((item) => ({
                    file: item.file,
                    mediaType: item.mediaType || classifyAttachment(item.file),
                    previewUrl: URL.createObjectURL(item.file),
                    name: item.name || item.file?.name || 'attachment',
                  }))
            );
          }
          hasHydratedDraftFilesRef.current = true;
        };
        req.onerror = () => {
          db.close();
          hasHydratedDraftFilesRef.current = true;
        };
      } catch {
        hasHydratedDraftFilesRef.current = true;
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hasHydratedDraftFilesRef.current) return;
    saveDraftFilesToIDB(attachments);
  }, [attachments]);

  const closeInAppCamera = () => {
    if (cameraVideoTimerRef.current) clearInterval(cameraVideoTimerRef.current);
    if (cameraVideoRecorderRef.current && cameraVideoRecorderRef.current.state !== 'inactive') {
      try { cameraVideoRecorderRef.current.stop(); } catch { /* ignore */ }
    }
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
    }
    setIsRecordingCameraVideo(false);
    setCameraVideoSeconds(0);
    setInAppCameraMode(null);
  };

  const openCameraCapture = async (mode) => {
    if (attachments.length >= 5) {
      setFeedbackError('Maximum 5 attachments allowed per ticket.');
      return;
    }
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        setFeedbackError('');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: mode === 'video',
        });
        cameraStreamRef.current = stream;
        setInAppCameraMode(mode);
        setTimeout(() => {
          if (cameraVideoPreviewRef.current) {
            cameraVideoPreviewRef.current.srcObject = stream;
            cameraVideoPreviewRef.current.play().catch(() => {});
          }
        }, 60);
        return;
      } catch {
        // Fallback to native camera file input
      }
    }
    if (mode === 'photo') photoInputRef.current?.click();
    else videoInputRef.current?.click();
  };

  const captureInAppPhoto = () => {
    const videoEl = cameraVideoPreviewRef.current;
    if (!videoEl || !videoEl.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const photoFile = new File([blob], `ticket-photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
        setAttachments((prev) => [
          ...prev.slice(0, 4),
          {
            file: photoFile,
            mediaType: 'image',
            previewUrl: URL.createObjectURL(blob),
            name: photoFile.name,
          },
        ]);
        closeInAppCamera();
      },
      'image/jpeg',
      0.9
    );
  };

  const toggleInAppVideoRecording = () => {
    if (!cameraStreamRef.current) return;
    if (isRecordingCameraVideo) {
      if (cameraVideoRecorderRef.current && cameraVideoRecorderRef.current.state !== 'inactive') {
        cameraVideoRecorderRef.current.stop();
      }
      return;
    }
    const mimeType = MediaRecorder.isTypeSupported('video/webm')
      ? 'video/webm'
      : MediaRecorder.isTypeSupported('video/mp4')
        ? 'video/mp4'
        : '';
    const recorder = mimeType
      ? new MediaRecorder(cameraStreamRef.current, { mimeType })
      : new MediaRecorder(cameraStreamRef.current);
    cameraVideoChunksRef.current = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) cameraVideoChunksRef.current.push(ev.data);
    };
    recorder.onstop = () => {
      if (cameraVideoTimerRef.current) clearInterval(cameraVideoTimerRef.current);
      const finalType = recorder.mimeType || 'video/webm';
      const ext = finalType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(cameraVideoChunksRef.current, { type: finalType });
      if (blob.size > 0) {
        const videoFile = new File([blob], `ticket-video-${Date.now()}.${ext}`, { type: finalType });
        setAttachments((prev) => [
          ...prev.slice(0, 4),
          {
            file: videoFile,
            mediaType: 'video',
            previewUrl: URL.createObjectURL(blob),
            name: videoFile.name,
          },
        ]);
      }
      closeInAppCamera();
    };
    cameraVideoRecorderRef.current = recorder;
    recorder.start();
    setIsRecordingCameraVideo(true);
    setCameraVideoSeconds(0);
    cameraVideoTimerRef.current = setInterval(() => {
      setCameraVideoSeconds((s) => s + 1);
    }, 1000);
  };

  const toggleWatchLater = (url) => {
    if (!url) return;
    setWatchLaterUrls((prev) => {
      const exists = prev.includes(url);
      const next = exists ? prev.filter((u) => u !== url) : [url, ...prev];
      try {
        localStorage.setItem('bati_ticket_watch_later', JSON.stringify(next));
      } catch { /* ignore */ }
      return next;
    });
  };

  const handleShareAttachment = (att, ticket) => {
    const absUrl = att?.url?.startsWith('http') ? att.url : `${window.location.origin}${att?.url || ''}`;
    setTicketShareSheet({
      url: absUrl,
      title: ticket?.title || 'Bati Civic Ticket Media',
      trackingCode: ticket?.trackingCode || '',
    });
  };

  const classifyAttachment = (file) => {
    const mime = String(file?.type || '').toLowerCase();
    if (mime.startsWith('image/')) return 'image';
    if (mime.startsWith('video/')) return 'video';
    if (mime.startsWith('audio/')) return 'audio';
    const name = String(file?.name || '').toLowerCase();
    if (/\.(jpg|jpeg|png|webp|gif|avif|heic|heif)$/i.test(name)) return 'image';
    if (/\.(mp4|webm|mov|m4v|ogv|3gp|3g2)$/i.test(name)) return 'video';
    if (/\.(mp3|m4a|aac|ogg|wav|amr)$/i.test(name)) return 'audio';
    return 'file';
  };

  const handleSelectFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    setFeedbackError('');
    setAttachments((prev) => {
      const remaining = Math.max(0, 5 - prev.length);
      const nextItems = picked.slice(0, remaining).map((file) => ({
        file,
        mediaType: classifyAttachment(file),
        previewUrl: URL.createObjectURL(file),
        name: file.name,
      }));
      if (picked.length > remaining) {
        setFeedbackError('Maximum 5 attachments allowed per ticket.');
      }
      return [...prev, ...nextItems];
    });
    e.target.value = '';
  };

  const removeAttachment = (idx) => {
    setAttachments((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const startVoiceRecording = async () => {
    if (attachments.length >= 5) {
      setFeedbackError('Maximum 5 attachments reached. Remove one before recording.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setFeedbackError('Voice recording is not supported in this browser. Upload an audio file instead.');
      return;
    }
    try {
      setFeedbackError('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
        setIsRecordingVoice(false);
        setRecordingSeconds(0);
        const finalType = recorder.mimeType || 'audio/webm';
        const ext = finalType.includes('mp4') ? 'm4a' : 'webm';
        const blob = new Blob(audioChunksRef.current, { type: finalType });
        if (blob.size > 0) {
          const voiceFile = new File([blob], `voice-note-${Date.now()}.${ext}`, { type: finalType });
          setAttachments((prev) => [
            ...prev.slice(0, 4),
            {
              file: voiceFile,
              mediaType: 'audio',
              previewUrl: URL.createObjectURL(blob),
              name: voiceFile.name,
            },
          ]);
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingVoice(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setFeedbackError('Microphone access denied or unavailable.');
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch { /* ignore */ }
      }
    };
  }, []);
  const submitRating = useSubmitRating();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sectorParam = params.get('sector');
    const postParam = params.get('postId');
    const ticketIdParam = params.get('ticketId');

    let resetTimer = null;
    if (ticketIdParam) {
      resetTimer = setTimeout(() => {
        setStatusFilter('ALL');
        setPriorityFilter('ALL');
        setHighlightedTicketId(ticketIdParam);
      }, 0);
    }

    fetch('/baseApi/SectorRouter/getsectors')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.sectors?.length > 0) {
          setSectors(data.sectors);
          const matched = sectorParam
            ? data.sectors.find((s) => s.name.toLowerCase() === sectorParam.toLowerCase())
            : null;
          const initial = matched || data.sectors[0];
          setFormState((prev) => ({
            ...prev,
            sectorName: initial.name,
            targetSectorID: initial.sectorID || initial._id,
          }));
        }
      })
      .catch(() => {});

    if (sectorParam || postParam) {
      setShowCreateForm(true);
    }
    return () => {
      if (resetTimer) clearTimeout(resetTimer);
    };
  }, []);

  const { data: tickets = [], isLoading, isFetching, error, refetch } = useTicketsQuery({
    status: statusFilter,
    priority: priorityFilter,
  });

  const createTicket = useCreateTicket();
  const updateStatus = useUpdateTicketStatus();
  const resolveTicket = useResolveTicket();

  useEffect(() => {
    if (!highlightedTicketId || !Array.isArray(tickets) || tickets.length === 0) return undefined;
    const match = tickets.find(
      (t) => String(t.ticketID || t._id) === String(highlightedTicketId)
    );
    if (!match) return undefined;
    let accordionTimer = null;
    if (match.status === 'Resolved') {
      accordionTimer = setTimeout(() => setShowResolvedAccordion(true), 0);
    }
    const scrollTimer = setTimeout(() => {
      const el = document.getElementById(`ticket-${match.ticketID || match._id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
    const clearTimer = setTimeout(() => setHighlightedTicketId(''), 4500);
    return () => {
      if (accordionTimer) clearTimeout(accordionTimer);
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
  }, [highlightedTicketId, tickets]);

  const handleSectorSelect = (sectorName) => {
    const found = sectors.find((s) => s.name === sectorName);
    setFormState((prev) => ({
      ...prev,
      sectorName,
      targetSectorID: found?.sectorID || found?._id || sectorName,
    }));
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setFeedbackError('');
    if (!formState.description.trim() && attachments.length === 0) {
      setFeedbackError('Please write a description or attach an image, video, voice note, or file.');
      return;
    }
    try {
      if (attachments.length > 0) {
        const fd = new FormData();
        fd.append('targetSectorID', formState.targetSectorID || formState.sectorName);
        fd.append('sectorName', formState.sectorName);
        fd.append('title', formState.title);
        fd.append('description', formState.description);
        fd.append('location', formState.location);
        fd.append('priority', formState.priority);
        attachments.forEach((att) => {
          if (att.file) fd.append('attachments', att.file);
        });
        await createTicket.mutateAsync(fd);
      } else {
        await createTicket.mutateAsync({
          targetSectorID: formState.targetSectorID || formState.sectorName,
          sectorName: formState.sectorName,
          title: formState.title,
          description: formState.description,
          location: formState.location,
          priority: formState.priority,
        });
      }
      attachments.forEach((att) => {
        if (att.previewUrl) URL.revokeObjectURL(att.previewUrl);
      });
      setAttachments([]);
      setFormState((prev) => ({ ...prev, title: '', description: '' }));
      setShowCreateForm(false);
    } catch (err) {
      setFeedbackError(err.message);
    }
  };

  const renderTicketAttachments = (ticket) => {
    const items = Array.isArray(ticket?.attachments) ? ticket.attachments : [];
    if (items.length === 0) return null;
    const visibleItems = items.slice(0, 3);
    const extraCount = items.length - visibleItems.length;

    const openViewer = (idx) => {
      setCopiedViewerLink(false);
      setPreviewAttachment({
        items,
        index: idx,
        title: ticket.title || ticket.trackingCode || 'Ticket Evidence',
        ticket,
      });
    };

    return (
      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
        {visibleItems.map((att, idx) => {
          const url = att.url;
          if (att.mediaType === 'image') {
            return (
              <button
                key={`${ticket._id}-att-${idx}`}
                type="button"
                onClick={() => openViewer(idx)}
                className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-700/80 hover:border-indigo-400 transition cursor-pointer shrink-0 group"
                title={att.originalName || 'View image'}
              >
                <img
                  src={url}
                  alt={att.originalName || 'Ticket photo'}
                  className="w-full h-full object-cover group-hover:scale-105 transition"
                />
              </button>
            );
          }
          if (att.mediaType === 'video') {
            return (
              <button
                key={`${ticket._id}-att-${idx}`}
                type="button"
                onClick={() => openViewer(idx)}
                className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-700/80 hover:border-sky-400 bg-slate-950 transition cursor-pointer shrink-0 group"
                title={att.originalName || 'Play video'}
              >
                <video
                  src={url}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover opacity-80 pointer-events-none"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover:bg-black/20 transition">
                  <HiPlayCircle className="w-5 h-5 text-white drop-shadow" />
                </span>
              </button>
            );
          }
          if (att.mediaType === 'audio') {
            return (
              <button
                key={`${ticket._id}-att-${idx}`}
                type="button"
                onClick={() => openViewer(idx)}
                className="h-10 px-2.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 inline-flex items-center gap-1.5 text-[11px] font-semibold transition cursor-pointer shrink-0"
                title={att.originalName || 'Play voice note'}
              >
                <HiMicrophone className="w-3.5 h-3.5 shrink-0" />
                <span>Voice</span>
              </button>
            );
          }
          return (
            <button
              key={`${ticket._id}-att-${idx}`}
              type="button"
              onClick={() => openViewer(idx)}
              className="h-10 px-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-700/80 hover:border-indigo-400/60 text-slate-200 inline-flex items-center gap-1.5 text-[11px] font-medium transition cursor-pointer shrink-0"
              title={att.originalName || 'Open file'}
            >
              <HiDocumentText className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="truncate max-w-[84px]">{att.originalName || 'File'}</span>
            </button>
          );
        })}

        {extraCount > 0 && (
          <button
            type="button"
            onClick={() => openViewer(3)}
            className="w-10 h-10 rounded-lg bg-slate-800/90 hover:bg-indigo-600/30 border border-slate-700 hover:border-indigo-400 text-xs font-bold text-slate-200 flex items-center justify-center transition cursor-pointer shrink-0"
            title={`View ${extraCount} more attachment(s)`}
          >
            +{extraCount}
          </button>
        )}
      </div>
    );
  };

  const handleTransition = async (ticket, nextStatus) => {
    setFeedbackError('');
    if (nextStatus === 'Resolved') {
      setResolveTarget(ticket);
      setResolutionNote(ticket.resolutionNote || '');
      return;
    }
    try {
      await updateStatus.mutateAsync({
        id: ticket.ticketID || ticket._id,
        status: nextStatus,
      });
    } catch (err) {
      setFeedbackError(err.message);
    }
  };

  const handleConfirmResolve = async (e) => {
    e.preventDefault();
    if (!resolutionNote.trim()) {
      setFeedbackError('A mandatory resolution summary is required to resolve a ticket.');
      return;
    }
    try {
      await resolveTicket.mutateAsync({
        id: resolveTarget.ticketID || resolveTarget._id,
        resolutionNote: resolutionNote.trim(),
      });
      setResolveTarget(null);
      setResolutionNote('');
    } catch (err) {
      setFeedbackError(err.message);
    }
  };

  const activeTickets =
    statusFilter === 'Resolved'
      ? []
      : tickets.filter((t) => t.status !== 'Resolved');
  const resolvedTickets = tickets.filter((t) => t.status === 'Resolved');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <BackButton fallbackTo="/" />
      </div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
            <HiWrenchScrewdriver className="w-4 h-4" />
            <span>Structured Civic Ticketing Engine ("Fixes")</span>
          </div>
          <h1 className="text-xl font-bold text-white">
            {isStaff
              ? role === 'SUPER_ADMIN'
                ? t('tickets.consoleTitle')
                : t('tickets.sectorQueue', { sector: currentUser?.sector || 'Sector' })
              : t('tickets.myTicketsTitle')}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {t('tickets.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {resolvedTickets.length > 0 && (
            <button
              type="button"
              onClick={() => setShowResolvedAccordion((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                showResolvedAccordion || statusFilter === 'Resolved'
                  ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/20'
                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
              }`}
            >
              <HiCheckCircle className="w-4 h-4 shrink-0" />
              <span>Completed ({resolvedTickets.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 cursor-pointer"
          >
            <HiPlus className="w-4 h-4" />
            <span>{t('tickets.submitNew')}</span>
          </button>
        </div>
      </div>

      {feedbackError && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium flex items-center gap-2">
          <HiExclamationTriangle className="w-4 h-4 shrink-0" />
          <span>{feedbackError}</span>
        </div>
      )}

      {/* Create Ticket Form */}
      {showCreateForm && (
        <form
          onSubmit={handleSubmitTicket}
          className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-5 space-y-4 shadow-xl"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">{t('tickets.submitHeading')}</h2>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <HiXMark className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                {t('tickets.labels.sector')}
              </label>
              <select
                value={formState.sectorName}
                onChange={(e) => handleSectorSelect(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                {sectors.map((s) => (
                  <option key={s.sectorID || s._id || s.name} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
              {(() => {
                const selectedSec = sectors.find((s) => s.name === formState.sectorName);
                if (!selectedSec) return null;
                return (
                  <p className="text-[10px] text-indigo-300 mt-1 truncate">
                    Sector Leader: <strong className="text-white">{selectedSec.headName || 'Sector Director'}</strong>
                  </p>
                );
              })()}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Priority Level
              </label>
              <select
                value={formState.priority}
                onChange={(e) => setFormState({ ...formState, priority: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Location / Kebele
              </label>
              <input
                type="text"
                value={formState.location}
                onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                placeholder="e.g. Kebele 03, Main Market"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
              Issue Title
            </label>
            <input
              type="text"
              required
              value={formState.title}
              onChange={(e) => setFormState({ ...formState, title: e.target.value })}
              placeholder="Brief summary of the municipal issue"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
              Detailed Description
            </label>
            <textarea
              required={attachments.length === 0}
              rows={3}
              value={formState.description}
              onChange={(e) => setFormState({ ...formState, description: e.target.value })}
              placeholder="Provide actionable details for the sector administration..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
            />
          </div>

          {/* Media, Voice Note & Document Attachments */}
          <div className="space-y-2.5 bg-slate-950/70 border border-slate-800 rounded-xl p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">
                Evidence &amp; Attachments ({attachments.length}/5)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleSelectFiles}
                  className="hidden"
                />
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  capture="environment"
                  onChange={handleSelectFiles}
                  className="hidden"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.xlsx,.xls"
                  onChange={handleSelectFiles}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => openCameraCapture('photo')}
                  disabled={attachments.length >= 5}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-xs font-semibold text-sky-300 transition cursor-pointer disabled:opacity-40"
                >
                  <HiCamera className="w-4 h-4" />
                  <span>Take Photo</span>
                </button>

                <button
                  type="button"
                  onClick={() => openCameraCapture('video')}
                  disabled={attachments.length >= 5}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-xs font-semibold text-indigo-300 transition cursor-pointer disabled:opacity-40"
                >
                  <HiVideoCamera className="w-4 h-4" />
                  <span>Record Video</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={attachments.length >= 5}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer disabled:opacity-40"
                >
                  <HiPhoto className="w-4 h-4 text-sky-400" />
                  <span>Gallery / File</span>
                </button>

                {!isRecordingVoice ? (
                  <button
                    type="button"
                    onClick={startVoiceRecording}
                    disabled={attachments.length >= 5}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-xs font-semibold text-emerald-300 transition cursor-pointer disabled:opacity-40"
                  >
                    <HiMicrophone className="w-4 h-4" />
                    <span>Record Voice</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition cursor-pointer animate-pulse"
                  >
                    <HiStopCircle className="w-4 h-4" />
                    <span>
                      Stop ({Math.floor(recordingSeconds / 60)}:{String(recordingSeconds % 60).padStart(2, '0')})
                    </span>
                  </button>
                )}
              </div>
            </div>

            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {attachments.map((att, idx) => (
                  <div
                    key={`${att.name}-${idx}`}
                    className="relative rounded-xl border border-slate-700 bg-slate-900 p-1.5 flex items-center gap-2 max-w-full"
                  >
                    {att.mediaType === 'image' ? (
                      <img src={att.previewUrl} alt={att.name} className="w-12 h-12 rounded-lg object-cover" />
                    ) : att.mediaType === 'video' ? (
                      <video src={att.previewUrl} className="w-20 h-12 rounded-lg object-cover bg-black" />
                    ) : att.mediaType === 'audio' ? (
                      <audio src={att.previewUrl} controls className="h-8 max-w-[190px]" />
                    ) : (
                      <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-slate-200">
                        <HiPaperClip className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate max-w-[130px]">{att.name}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeAttachment(idx)}
                      aria-label="Remove attachment"
                      className="w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center text-[10px] cursor-pointer shrink-0"
                    >
                      <HiXMark className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={createTicket.isPending}
              data-saving={createTicket.isPending ? 'true' : undefined}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed cursor-pointer"
            >
              {createTicket.isPending ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Saving...</span>
                </>
              ) : (
                t('tickets.submitButton')
              )}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
        >
          <option value="ALL">{t('tickets.allStatuses')}</option>
          <option value="Open">{t('tickets.status.open')}</option>
          <option value="In Progress">{t('tickets.status.inProgress')}</option>
          <option value="Escalated">{t('tickets.status.escalated')}</option>
          <option value="Resolved">{t('tickets.status.resolved')}</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
        >
          <option value="ALL">{t('tickets.allPriorities')}</option>
          <option value="Low">{t('tickets.priority.low')}</option>
          <option value="Medium">{t('tickets.priority.medium')}</option>
          <option value="High">{t('tickets.priority.high')}</option>
          <option value="Urgent">{t('tickets.priority.urgent')}</option>
        </select>
      </div>

      {/* Ticket List (Default view filters out Resolved tickets to prevent visual overflow) */}
      {isLoading ? (
        <div className="p-10 text-center text-slate-400 text-sm">Loading civic tickets...</div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs">
          {error.message}
        </div>
      ) : (
        <>
          {ratingSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              {ratingSuccess}
            </div>
          )}

            <div className="space-y-6">
                <PaginatedListContainer
                  items={activeTickets}
                  pageSize={8}
                  filterKey={`${statusFilter}|${priorityFilter}`}
                  emptyTitle="No active tickets found."
                  emptyDescription="No active (Open / In Progress / Escalated) tickets match the current filter."
                  containerClassName="bg-slate-900/75 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
                  renderMobile={(pageTickets) =>
                    pageTickets.map((ticket) => {
                      const tKey = ticket.ticketID || ticket._id;
                      const isHighlighted = String(tKey) === String(highlightedTicketId);
                      return (
                        <div
                          key={`mob-${tKey}`}
                          id={`ticket-mob-${tKey}`}
                          className={`p-4 flex flex-col gap-3 transition ${
                            isHighlighted ? 'bg-indigo-500/10 ring-1 ring-inset ring-indigo-500/40' : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[10px] text-indigo-300">
                                {ticket.trackingCode || ticket.ticketID?.slice(0, 8)}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold ${
                                  STATUS_BADGE[ticket.status] || STATUS_BADGE.Open
                                }`}
                              >
                                {ticket.status === 'Open'
                                  ? t('tickets.status.open')
                                  : ticket.status === 'In Progress'
                                    ? t('tickets.status.inProgress')
                                    : ticket.status === 'Resolved'
                                      ? t('tickets.status.resolved')
                                      : ticket.status}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${
                                  PRIORITY_BADGE[ticket.priority] || PRIORITY_BADGE.Medium
                                }`}
                              >
                                {ticket.priority}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                              <HiClock className="w-3 h-3" />
                              {new Date(ticket.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-sm font-bold text-white break-words">{ticket.title}</h3>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed break-words">
                              {ticket.description}
                            </p>
                            {renderTicketAttachments(ticket)}
                          </div>

                          <div className="text-[11px] text-slate-400 space-y-0.5">
                            <div>
                              Sector: <strong className="text-slate-200">{ticket.sectorName}</strong>
                            </div>
                            <div>
                              Citizen: <strong className="text-slate-200">{ticket.citizenName}</strong> &bull;{' '}
                              {ticket.location}
                            </div>
                          </div>

                          {isStaff && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/70">
                              {ticket.status !== 'In Progress' && (
                                <button
                                  type="button"
                                  onClick={() => handleTransition(ticket, 'In Progress')}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-semibold cursor-pointer"
                                >
                                  {t('tickets.startProgress')}
                                </button>
                              )}
                              {ticket.status !== 'Escalated' && (
                                <button
                                  type="button"
                                  onClick={() => handleTransition(ticket, 'Escalated')}
                                  className="px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-[11px] font-semibold cursor-pointer"
                                >
                                  {t('tickets.escalate')}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleTransition(ticket, 'Resolved')}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                              >
                                {t('tickets.resolveTicket')}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  }
                  renderDesktop={(pageTickets) => (
                    <table className="w-full table-fixed text-left text-xs border-collapse">
                      <thead className="bg-slate-950/90 text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="w-[14%] px-3 py-3">{t('tickets.codeDate')}</th>
                          <th className="w-[30%] px-3 py-3">{t('tickets.ticketIssue')}</th>
                          <th className="w-[19%] px-3 py-3">{t('tickets.sectorCitizen')}</th>
                          <th className="w-[15%] px-3 py-3">{t('tickets.statusPriority')}</th>
                          {isStaff && <th className="w-[22%] px-3 py-3 text-right">{t('tickets.actions')}</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {pageTickets.map((ticket) => {
                          const tKey = ticket.ticketID || ticket._id;
                          const isHighlighted = String(tKey) === String(highlightedTicketId);
                          return (
                            <tr
                              key={tKey}
                              id={`ticket-${tKey}`}
                              className={`transition-colors align-top ${
                                isHighlighted
                                  ? 'bg-indigo-500/10 ring-1 ring-inset ring-indigo-500/40'
                                  : 'hover:bg-slate-950/40'
                              }`}
                            >
                              <td className="px-3 py-3.5 space-y-1">
                                <span className="inline-block px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[10px] text-indigo-300">
                                  {ticket.trackingCode || ticket.ticketID?.slice(0, 8)}
                                </span>
                                <div className="text-[10px] text-slate-400 font-mono break-words">
                                  {new Date(ticket.createdAt).toLocaleDateString()}
                                </div>
                              </td>

                              <td className="px-3 py-3.5 space-y-1 min-w-0">
                                <div className="font-bold text-white break-words leading-snug">
                                  {ticket.title}
                                </div>
                                <p className="text-[11px] text-slate-300 line-clamp-2 break-words leading-relaxed">
                                  {ticket.description}
                                </p>
                                {renderTicketAttachments(ticket)}
                              </td>

                              <td className="px-3 py-3.5 space-y-1 text-[11px] min-w-0">
                                <div className="font-semibold text-indigo-300 break-words">
                                  {ticket.sectorName}
                                </div>
                                <div className="text-slate-300 break-words">{ticket.citizenName}</div>
                                <div className="text-[10px] text-slate-500 break-words">
                                  {ticket.location}
                                </div>
                              </td>

                              <td className="px-3 py-3.5">
                                <div className="flex flex-col items-start gap-1">
                                  <span
                                    className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold ${
                                      STATUS_BADGE[ticket.status] || STATUS_BADGE.Open
                                    }`}
                                  >
                                    {ticket.status === 'Open'
                                  ? t('tickets.status.open')
                                  : ticket.status === 'In Progress'
                                    ? t('tickets.status.inProgress')
                                    : ticket.status === 'Resolved'
                                      ? t('tickets.status.resolved')
                                      : ticket.status}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${
                                      PRIORITY_BADGE[ticket.priority] || PRIORITY_BADGE.Medium
                                    }`}
                                  >
                                    {ticket.priority}
                                  </span>
                                </div>
                              </td>

                              {isStaff && (
                                <td className="px-3 py-3.5 text-right">
                                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                                    {ticket.status !== 'In Progress' && (
                                      <button
                                        type="button"
                                        onClick={() => handleTransition(ticket, 'In Progress')}
                                        className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[10px] font-semibold cursor-pointer"
                                      >
                                        {t('tickets.startShort')}
                                      </button>
                                    )}
                                    {ticket.status !== 'Escalated' && (
                                      <button
                                        type="button"
                                        onClick={() => handleTransition(ticket, 'Escalated')}
                                        className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-[10px] font-semibold cursor-pointer"
                                      >
                                        {t('tickets.escalate')}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleTransition(ticket, 'Resolved')}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      {t('tickets.resolveShort')}
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                />

                {/* Collapsible Accordion for Completed (Resolved) Tickets — Single-Line Condensed Metadata */}
                {resolvedTickets.length > 0 && (
                  <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowResolvedAccordion((v) => !v)}
                      className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-emerald-300 hover:bg-slate-800/40 transition cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <HiCheckCircle className="w-4 h-4 text-emerald-400" />
                        <span>Completed / Resolved Tickets ({resolvedTickets.length})</span>
                      </span>
                      {showResolvedAccordion ? (
                        <HiChevronUp className="w-4 h-4" />
                      ) : (
                        <HiChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {(showResolvedAccordion || statusFilter === 'Resolved') && (
                      <div className="divide-y divide-slate-800/70 border-t border-slate-800">
                        {resolvedTickets.map((ticket) => {
                          const tKey = ticket.ticketID || ticket._id;
                          const isHighlighted = String(tKey) === String(highlightedTicketId);
                          return (
                          <div
                            key={tKey}
                            id={`ticket-${tKey}`}
                            className={`px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs transition ${
                              isHighlighted
                                ? 'bg-indigo-500/15 ring-1 ring-inset ring-indigo-500/40'
                                : 'hover:bg-slate-800/25'
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-3 min-w-0 flex-1">
                              <span className="font-mono text-[11px] text-emerald-300 font-bold shrink-0">
                                {ticket.trackingCode || ticket.ticketID?.slice(0, 8)}
                              </span>
                              <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                                {new Date(ticket.resolvedAt || ticket.updatedAt).toLocaleString()}
                              </span>
                              <span className="text-slate-200 truncate">
                                {ticket.resolutionNote || 'Resolved'}
                              </span>
                            </div>

                            {String(ticket.citizenID) === String(currentUser?._id || currentUser?.id) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setRateTarget(ticket);
                                  setRatingStars(5);
                                  setRatingComment('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-semibold shrink-0 cursor-pointer"
                              >
                                <HiStar className="w-3.5 h-3.5" />
                                <span>Rate Sector</span>
                              </button>
                            )}
                          </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
        </>
      )}

      {/* MSRI 1-5 Star Rating Modal */}
      {rateTarget && (
        <div className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto overscroll-contain">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFeedbackError('');
              try {
                await submitRating.mutateAsync({
                  ticketID: rateTarget.ticketID || rateTarget._id,
                  stars: ratingStars,
                  comment: ratingComment,
                });
                setRatingSuccess(`Thank you! ${ratingStars}/5 rating recorded for ${rateTarget.sectorName}.`);
                setRateTarget(null);
              } catch (err) {
                setFeedbackError(err.message);
              }
            }}
            className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 sm:p-6 space-y-4 shadow-2xl my-auto max-h-[92dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                Rate {rateTarget.sectorName} ({rateTarget.trackingCode})
              </h3>
              <button
                type="button"
                onClick={() => setRateTarget(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingStars(star)}
                  className="p-1 cursor-pointer transition-transform hover:scale-110"
                >
                  <HiStar
                    className={`w-7 h-7 ${
                      star <= ratingStars ? 'text-amber-400' : 'text-slate-700'
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              placeholder="Optional feedback on service quality & speed (analyzed by AI Sentiment Index)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRateTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitRating.isPending}
                data-saving={submitRating.isPending ? 'true' : undefined}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed transition"
              >
                {submitRating.isPending ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Saving...</span>
                  </>
                ) : (
                  'Submit MSRI Rating'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mandatory Resolution Summary Modal */}
      {resolveTarget && (
        <div className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto overscroll-contain">
          <form
            onSubmit={handleConfirmResolve}
            className="max-w-lg w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 sm:p-6 space-y-4 shadow-2xl my-auto max-h-[92dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400">
                <HiShieldCheck className="w-5 h-5" />
                <h3 className="text-sm font-bold text-white">
                  Resolve Ticket {resolveTarget.trackingCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setResolveTarget(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Transitioning a ticket to <strong>Resolved</strong> requires an official resolution summary string for the audit trail.
            </p>

            <textarea
              required
              rows={4}
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
              placeholder="Describe the corrective action taken by your sector..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResolveTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resolveTicket.isPending}
                data-saving={resolveTicket.isPending ? 'true' : undefined}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed transition"
              >
                {resolveTicket.isPending ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Saving...</span>
                  </>
                ) : (
                  'Confirm Resolution'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {previewAttachment && (() => {
        const items = previewAttachment.items || [];
        const current = items[previewAttachment.index];
        const pvTicket = previewAttachment.ticket;
        const isWatchLater = current?.url ? watchLaterUrls.includes(current.url) : false;
        if (!current) return null;
        return (
          <div
            onClick={() => setPreviewAttachment(null)}
            className="fixed inset-0 z-[80] bg-slate-900/35 dark:bg-slate-950/75 backdrop-blur-xl flex items-center justify-center p-0 sm:p-4 overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full h-[100dvh] sm:h-auto sm:max-w-2xl bg-white/90 dark:bg-slate-900/85 text-slate-900 dark:text-white backdrop-blur-2xl border-0 sm:border border-slate-200/80 dark:border-white/15 rounded-none sm:rounded-3xl shadow-2xl p-2.5 sm:p-5 flex flex-col gap-2.5 sm:gap-3.5 sm:max-h-[92dvh] overflow-y-auto"
            >
              {/* Clean Stacked Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 dark:border-white/10 pb-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                      {previewAttachment.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-white/10 border border-slate-300/80 dark:border-white/15 text-[10px] font-mono text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
                      {previewAttachment.index + 1} / {items.length}
                    </span>
                  </div>
                  {pvTicket && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      {pvTicket.trackingCode && (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 dark:bg-indigo-500/20 border border-indigo-500/30 font-mono text-indigo-700 dark:text-indigo-200 whitespace-nowrap">
                          {pvTicket.trackingCode}
                        </span>
                      )}
                      {pvTicket.status && (
                        <span className={`px-2 py-0.5 rounded-md border font-semibold whitespace-nowrap ${STATUS_BADGE[pvTicket.status] || STATUS_BADGE.Open}`}>
                          {pvTicket.status}
                        </span>
                      )}
                      {pvTicket.sectorName && (
                        <span className="text-slate-600 dark:text-slate-300 truncate max-w-[240px]">
                          {pvTicket.sectorName}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewAttachment(null)}
                  className="w-8 h-8 rounded-full bg-slate-200/80 dark:bg-white/10 hover:bg-rose-600 hover:text-white border border-slate-300/80 dark:border-white/20 text-slate-700 dark:text-white flex items-center justify-center cursor-pointer transition shrink-0"
                  aria-label="Close preview"
                >
                  <HiXMark className="w-4 h-4" />
                </button>
              </div>

              {/* Adaptive Light/Dark Glass Media Stage (Swipe by hand on mobile) */}
              <div
                onTouchStart={(e) => {
                  previewTouchStartXRef.current = e.touches?.[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (previewTouchStartXRef.current === null || items.length <= 1) return;
                  const endX = e.changedTouches?.[0]?.clientX ?? previewTouchStartXRef.current;
                  const dx = endX - previewTouchStartXRef.current;
                  previewTouchStartXRef.current = null;
                  if (Math.abs(dx) < 40) return;
                  setPreviewAttachment((prev) =>
                    prev
                      ? {
                          ...prev,
                          index:
                            dx > 0
                              ? prev.index === 0
                                ? items.length - 1
                                : prev.index - 1
                              : (prev.index + 1) % items.length,
                        }
                      : null
                  );
                }}
                className="relative flex-1 min-h-0 flex items-center justify-center bg-slate-100/85 dark:bg-slate-950/65 backdrop-blur-md rounded-xl sm:rounded-2xl border border-slate-200/80 dark:border-white/10 min-h-[240px] sm:max-h-[62vh] overflow-hidden p-0 sm:p-2 touch-pan-y"
              >
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewAttachment((prev) => ({
                        ...prev,
                        index: prev.index === 0 ? items.length - 1 : prev.index - 1,
                      }))
                    }
                    className="hidden sm:flex absolute left-2 z-10 w-8 h-8 rounded-full bg-white/85 dark:bg-slate-950/80 border border-slate-300 dark:border-white/25 text-slate-800 dark:text-white items-center justify-center hover:bg-white dark:hover:bg-slate-900 cursor-pointer shadow"
                  >
                    <HiChevronLeft className="w-4 h-4" />
                  </button>
                )}

                {current.mediaType === 'image' ? (
                  <img
                    src={current.url}
                    alt={current.originalName || 'Ticket attachment'}
                    className="w-full h-full sm:w-auto sm:h-auto max-h-full sm:max-h-[58vh] max-w-full rounded-lg object-contain"
                  />
                ) : current.mediaType === 'video' ? (
                  <video
                    key={current.url}
                    src={current.url}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full sm:h-auto max-h-full sm:max-h-[58vh] rounded-lg bg-black/90 object-contain"
                  />
                ) : current.mediaType === 'audio' ? (
                  <div className="w-full max-w-md p-5 rounded-xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-white/15 flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                      <HiMicrophone className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-full">
                      {current.originalName || 'Voice Note'}
                    </p>
                    <audio key={current.url} src={current.url} controls autoPlay className="w-full" />
                  </div>
                ) : (
                  <div className="p-6 flex flex-col items-center gap-3 text-center">
                    <HiDocumentText className="w-10 h-10 text-indigo-500 dark:text-indigo-400" />
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">{current.originalName || 'Document'}</p>
                    <a
                      href={current.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={current.originalName || true}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <HiArrowDownTray className="w-4 h-4" />
                      <span>Open / Download File</span>
                    </a>
                  </div>
                )}

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewAttachment((prev) => ({
                        ...prev,
                        index: (prev.index + 1) % items.length,
                      }))
                    }
                    className="hidden sm:flex absolute right-2 z-10 w-8 h-8 rounded-full bg-white/85 dark:bg-slate-950/80 border border-slate-300 dark:border-white/25 text-slate-800 dark:text-white items-center justify-center hover:bg-white dark:hover:bg-slate-900 cursor-pointer shadow"
                  >
                    <HiChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              {items.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 overflow-x-auto pt-1">
                  {items.map((att, idx) => (
                    <button
                      key={`pv-${idx}`}
                      type="button"
                      onClick={() => setPreviewAttachment((prev) => ({ ...prev, index: idx }))}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition ${
                        idx === previewAttachment.index
                          ? 'bg-indigo-600 border-indigo-400 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {att.mediaType === 'image'
                        ? `Photo ${idx + 1}`
                        : att.mediaType === 'video'
                          ? `Video ${idx + 1}`
                          : att.mediaType === 'audio'
                            ? `Voice ${idx + 1}`
                            : `File ${idx + 1}`}
                    </button>
                  ))}
                </div>
              )}
              {/* Clean Bottom Adaptive Glass Action Bar */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => toggleWatchLater(current.url)}
                  className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    isWatchLater
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-700 dark:text-amber-200'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800 dark:bg-white/10 dark:hover:bg-white/20 dark:border-white/15 dark:text-white'
                  }`}
                >
                  <HiBookmark className="w-4 h-4 shrink-0" />
                  <span>{isWatchLater ? 'Saved ✓' : 'Watch Later'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShareAttachment(current, pvTicket)}
                  className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 dark:bg-white/10 dark:hover:bg-white/20 dark:border-white/15 dark:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <HiShare className="w-4 h-4 shrink-0" />
                  <span>Share</span>
                </button>

                <a
                  href={current.url}
                  download={current.originalName || true}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/30 transition"
                >
                  <HiArrowDownTray className="w-4 h-4 shrink-0" />
                  <span>Download</span>
                </a>
              </div>
            </div>
          </div>
        );
      })()}

      {/* In-App Live Camera Modal */}
      {inAppCameraMode && (
        <div
          onClick={closeInAppCamera}
          style={{ backgroundColor: 'rgba(2, 6, 23, 0.85)' }}
          className="force-light-on-dark fixed inset-0 z-[90] backdrop-blur-xl flex items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.88)' }}
            className="w-full sm:max-w-lg rounded-none sm:rounded-3xl border-y sm:border border-white/15 p-4 space-y-3 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                {inAppCameraMode === 'photo' ? 'Camera Photo Capture' : 'Camera Video Recording'}
              </span>
              <button
                type="button"
                onClick={closeInAppCamera}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-600 flex items-center justify-center cursor-pointer"
              >
                <HiXMark className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden bg-black border border-white/10">
              <video
                ref={cameraVideoPreviewRef}
                autoPlay
                playsInline
                muted
                className="w-full max-h-[60vh] object-cover"
              />
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
              {inAppCameraMode === 'photo' ? (
                <button
                  type="button"
                  onClick={captureInAppPhoto}
                  className="px-6 py-2.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-lg cursor-pointer"
                >
                  Capture Photo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={toggleInAppVideoRecording}
                  className={`px-6 py-2.5 rounded-full text-white text-xs font-bold shadow-lg cursor-pointer ${
                    isRecordingCameraVideo ? 'bg-rose-600 hover:bg-rose-500 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-500'
                  }`}
                >
                  {isRecordingCameraVideo
                    ? `Stop & Attach (${Math.floor(cameraVideoSeconds / 60)}:${String(cameraVideoSeconds % 60).padStart(2, '0')})`
                    : 'Start Recording'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Glassic Ticket Share Sheet (Adaptive Light & Dark, Full Multi-Channel Grid) */}
      {ticketShareSheet && (() => {
        const shareTitle = ticketShareSheet.trackingCode
          ? `${ticketShareSheet.trackingCode} • ${ticketShareSheet.title}`
          : ticketShareSheet.title || 'Civic Ticket Evidence';
        const shareUrl = ticketShareSheet.url || window.location.href;
        const encodedText = encodeURIComponent(shareTitle);
        const encodedUrl = encodeURIComponent(shareUrl);
        const encodedFull = encodeURIComponent(`${shareTitle}\n${shareUrl}`);

        const ticketShareChannels = [
          {
            id: 'whatsapp',
            label: 'WhatsApp',
            href: `https://wa.me/?text=${encodedFull}`,
            badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
            icon: <HiChatBubbleLeftRight className="w-5 h-5" />,
          },
          {
            id: 'telegram',
            label: 'Telegram',
            href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
            badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
            icon: <HiPaperAirplane className="w-5 h-5 -rotate-12" />,
          },
          {
            id: 'facebook',
            label: 'Facebook',
            href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
            badgeClass: 'bg-blue-600/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
            icon: (
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3H13.5V9.1c0-.87.24-1.46 1.5-1.46H16.7V4.95c-.3-.04-1.32-.13-2.5-.13-2.48 0-4.18 1.51-4.18 4.29V11H7.3v3h2.72v8h3.48Z" />
              </svg>
            ),
          },
          {
            id: 'instagram',
            label: 'Instagram',
            isCopyAndPrompt: true,
            href: 'https://www.instagram.com/',
            badgeClass: 'bg-gradient-to-tr from-amber-500/20 via-pink-500/20 to-purple-600/20 text-pink-600 dark:text-pink-400 border-pink-500/35',
            icon: (
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.1 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8A3.2 3.2 0 1 0 12 15.2 3.2 3.2 0 0 0 12 8.8Z" />
              </svg>
            ),
          },
          {
            id: 'tiktok',
            label: 'TikTok',
            isCopyAndPrompt: true,
            href: 'https://www.tiktok.com/',
            badgeClass: 'bg-slate-900/15 dark:bg-white/10 text-slate-800 dark:text-white border-slate-500/30',
            icon: (
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.77 1.52V6.88a4.82 4.82 0 0 1-1.01-.19Z" />
              </svg>
            ),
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
            ),
          },
          {
            id: 'linkedin',
            label: 'LinkedIn',
            href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
            badgeClass: 'bg-sky-700/15 text-sky-700 dark:text-sky-400 border-sky-600/30',
            icon: (
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
              </svg>
            ),
          },
          {
            id: 'sms',
            label: 'SMS',
            href: `sms:?&body=${encodedFull}`,
            badgeClass: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30',
            icon: <HiChatBubbleLeftRight className="w-5 h-5" />,
          },
          {
            id: 'email',
            label: 'Email',
            href: `mailto:?subject=${encodedText}&body=${encodedFull}`,
            badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
            icon: <HiEnvelope className="w-5 h-5" />,
          },
        ];

        return (
          <div
            onClick={() => setTicketShareSheet(null)}
            className="fixed inset-0 z-[95] bg-slate-900/35 dark:bg-slate-950/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white backdrop-blur-2xl border-t sm:border border-slate-200 dark:border-white/15 rounded-t-3xl sm:rounded-3xl p-4 sm:p-5 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-center sm:hidden">
                <span className="h-1.5 w-11 rounded-full bg-slate-300 dark:bg-white/25" />
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <HiShare className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">Share Ticket Evidence</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-300 truncate">{shareTitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketShareSheet(null)}
                  className="w-8 h-8 rounded-full bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <HiXMark className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 w-full min-w-0">
                {ticketShareChannels.map((channel) => (
                  <a
                    key={channel.id}
                    href={channel.href}
                    target={channel.id === 'sms' || channel.id === 'email' ? undefined : '_blank'}
                    rel={channel.id === 'sms' || channel.id === 'email' ? undefined : 'noopener noreferrer'}
                    onClick={async (e) => {
                      if (channel.isCopyAndPrompt) {
                        e.preventDefault();
                        try {
                          await navigator.clipboard?.writeText(`${shareTitle}\n${shareUrl}`);
                          setCopiedViewerLink(true);
                          setTimeout(() => setCopiedViewerLink(false), 2000);
                        } catch { /* ignore */ }
                        window.open(channel.href, '_blank', 'noopener,noreferrer');
                        return;
                      }
                      setTimeout(() => setTicketShareSheet(null), 150);
                    }}
                    className="min-w-0 w-full overflow-hidden flex flex-col items-center justify-center gap-1.5 py-2 px-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition cursor-pointer"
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
                  onClick={async () => {
                    try {
                      await navigator.clipboard?.writeText(shareUrl);
                      setCopiedViewerLink(true);
                      setTimeout(() => setCopiedViewerLink(false), 2000);
                    } catch { /* ignore */ }
                  }}
                  className="min-w-0 w-full overflow-hidden flex flex-col items-center justify-center gap-1.5 py-2 px-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 transition cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-full border border-indigo-500/40 bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <HiLink className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 text-center leading-tight truncate max-w-full">
                    {copiedViewerLink ? 'Copied!' : 'Copy Link'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    if (navigator.share) {
                      try {
                        await navigator.share({ title: shareTitle, text: shareTitle, url: shareUrl });
                        setTicketShareSheet(null);
                        return;
                      } catch { /* user cancelled or fallback */ }
                    }
                    try {
                      await navigator.clipboard?.writeText(shareUrl);
                      setCopiedViewerLink(true);
                      setTimeout(() => setCopiedViewerLink(false), 2000);
                    } catch { /* ignore */ }
                  }}
                  className="min-w-0 w-full overflow-hidden flex flex-col items-center justify-center gap-1.5 py-2 px-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-full border border-purple-500/30 bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                    <HiEllipsisHorizontal className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 text-center leading-tight truncate max-w-full">
                    More
                  </span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
