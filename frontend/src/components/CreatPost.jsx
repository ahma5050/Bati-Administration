import { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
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
  HiPlus,
  HiArrowPath,
  HiSparkles,
  HiAdjustmentsHorizontal,
  HiSpeakerWave,
  HiSpeakerXMark,
  HiCamera,
  HiCheck,
  HiScissors,
  HiArrowsRightLeft,
  HiArrowsUpDown,
} from 'react-icons/hi2';

import { DEFAULT_20_SECTORS } from '@/lib/sectors';
import { resolveMediaUrl } from '@/utils/media';
import FormattedBulletinText from './FormattedBulletinText';

const DEFAULT_TEXT_FORMATTING = {
  align: 'left',
  fontSize: 'base',
  lineSpacing: 'relaxed',
  dropCap: false,
};

const STUDIO_PRESETS = [
  {
    id: 'original',
    label: 'Original',
    filters: { brightness: 100, contrast: 100, saturation: 100, warmth: 0, blur: 0, vignette: 0, grayscale: false, sepia: false, invert: false },
  },
  {
    id: 'civic-crisp',
    label: 'Civic Crisp',
    filters: { brightness: 104, contrast: 112, saturation: 112, warmth: 0, blur: 0, vignette: 10, grayscale: false, sepia: false, invert: false },
  },
  {
    id: 'warm-news',
    label: 'Warm News',
    filters: { brightness: 105, contrast: 106, saturation: 110, warmth: 24, blur: 0, vignette: 15, grayscale: false, sepia: false, invert: false },
  },
  {
    id: 'bw-editorial',
    label: 'B&W Editorial',
    filters: { brightness: 102, contrast: 122, saturation: 100, warmth: 0, blur: 0, vignette: 20, grayscale: true, sepia: false, invert: false },
  },
  {
    id: 'vibrant',
    label: 'Vibrant',
    filters: { brightness: 106, contrast: 110, saturation: 138, warmth: 6, blur: 0, vignette: 8, grayscale: false, sepia: false, invert: false },
  },
  {
    id: 'dramatic',
    label: 'Dramatic',
    filters: { brightness: 95, contrast: 128, saturation: 92, warmth: 8, blur: 0, vignette: 38, grayscale: false, sepia: false, invert: false },
  },
];

const ASPECT_OPTIONS = [
  { id: 'auto', label: 'Auto', className: 'aspect-video', ratio: null },
  { id: '16:9', label: '16:9', className: 'aspect-video', ratio: 16 / 9 },
  { id: '4:3', label: '4:3', className: 'aspect-[4/3]', ratio: 4 / 3 },
  { id: '1:1', label: '1:1', className: 'aspect-square max-h-[380px]', ratio: 1 },
  { id: '9:16', label: '9:16', className: 'aspect-[9/16] max-h-[380px]', ratio: 9 / 16 },
];

const createDefaultEdits = (type = 'image') => ({
  presetId: 'original',
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
  blur: 0,
  vignette: 0,
  grayscale: false,
  sepia: false,
  invert: false,
  aspectId: type === 'video' ? '16:9' : '16:9',
  rotation: 0,
  straighten: 0,
  flipHorizontal: false,
  flipVertical: false,
  zoom: 1,
  panX: 0,
  panY: 0,
  overlayText: '',
  overlayPosition: 'bottom',
  overlayTheme: 'dark',
  watermarkPosition: 'bottom-right',
  watermarkOpacity: 85,
  // Video studio fields
  videoDuration: 0,
  trimStart: 0,
  trimEnd: 0,
  playbackRate: 1,
  isMuted: false,
  isLooping: true,
});

const formatClipSeconds = (sec) => {
  const safe = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const buildCssFilterString = (edits) => {
  const sepiaTotal = Math.min(100, (edits.sepia ? 100 : 0) + (edits.warmth || 0) * 0.65);
  const list = [
    `brightness(${edits.brightness}%)`,
    `contrast(${edits.contrast}%)`,
    `saturate(${edits.saturation}%)`,
    `blur(${edits.blur}px)`,
  ];
  if (edits.grayscale) list.push('grayscale(100%)');
  if (sepiaTotal > 0) list.push(`sepia(${sepiaTotal.toFixed(0)}%)`);
  if (edits.invert) list.push('invert(100%)');
  return list.join(' ');
};

const buildCssTransformString = (edits) => {
  const totalDeg = (edits.rotation || 0) + (edits.straighten || 0);
  const scaleX = (edits.flipHorizontal ? -1 : 1) * (edits.zoom || 1);
  const scaleY = (edits.flipVertical ? -1 : 1) * (edits.zoom || 1);
  return `translate(${edits.panX || 0}%, ${edits.panY || 0}%) rotate(${totalDeg}deg) scale(${scaleX}, ${scaleY})`;
};

const hasMediaEdits = (edits, enableWatermark) => {
  if (!edits) return enableWatermark;
  return (
    enableWatermark ||
    edits.brightness !== 100 ||
    edits.contrast !== 100 ||
    edits.saturation !== 100 ||
    edits.warmth !== 0 ||
    edits.blur !== 0 ||
    edits.vignette !== 0 ||
    edits.grayscale ||
    edits.sepia ||
    edits.invert ||
    edits.aspectId !== 'auto' ||
    edits.rotation !== 0 ||
    edits.straighten !== 0 ||
    edits.flipHorizontal ||
    edits.flipVertical ||
    edits.zoom !== 1 ||
    edits.panX !== 0 ||
    edits.panY !== 0 ||
    Boolean(edits.overlayText && edits.overlayText.trim())
  );
};

const drawMediaFrameToCanvas = (canvas, mediaEl, sourceW, sourceH, edits, watermarkConfig) => {
  const aspectMeta = ASPECT_OPTIONS.find((a) => a.id === edits.aspectId);
  const targetRatio = aspectMeta?.ratio || sourceW / Math.max(1, sourceH);

  const maxEdge = 1600;
  let outW;
  let outH;
  if (targetRatio >= 1) {
    outW = Math.min(maxEdge, Math.max(800, sourceW));
    outH = Math.round(outW / targetRatio);
  } else {
    outH = Math.min(maxEdge, Math.max(800, sourceH));
    outW = Math.round(outH * targetRatio);
  }

  canvas.width = Math.max(2, outW);
  canvas.height = Math.max(2, outH);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.filter = buildCssFilterString(edits);

  const totalDeg = (edits.rotation || 0) + (edits.straighten || 0);
  const quarterTurns = Math.abs(Math.round(edits.rotation / 90)) % 2;
  const effW = quarterTurns === 1 ? sourceH : sourceW;
  const effH = quarterTurns === 1 ? sourceW : sourceH;
  const coverScale = Math.max(canvas.width / Math.max(1, effW), canvas.height / Math.max(1, effH));

  ctx.translate(
    canvas.width / 2 + ((edits.panX || 0) / 100) * canvas.width,
    canvas.height / 2 + ((edits.panY || 0) / 100) * canvas.height
  );
  ctx.rotate((totalDeg * Math.PI) / 180);
  ctx.scale(
    (edits.flipHorizontal ? -1 : 1) * (edits.zoom || 1) * coverScale,
    (edits.flipVertical ? -1 : 1) * (edits.zoom || 1) * coverScale
  );
  ctx.drawImage(mediaEl, -sourceW / 2, -sourceH / 2, sourceW, sourceH);
  ctx.restore();

  // Vignette pass
  if ((edits.vignette || 0) > 0) {
    const grad = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      Math.min(canvas.width, canvas.height) * 0.25,
      canvas.width / 2,
      canvas.height / 2,
      Math.max(canvas.width, canvas.height) * 0.72
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.85, (edits.vignette / 100) * 0.95)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Optional Headline Overlay Banner
  const overlayStr = (edits.overlayText || '').trim();
  if (overlayStr) {
    const padX = Math.round(canvas.width * 0.04);
    const padY = Math.round(canvas.height * 0.035);
    const fontSize = Math.max(20, Math.round(canvas.width * 0.03));
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const metrics = ctx.measureText(overlayStr);
    const boxW = Math.min(canvas.width - padX * 2, metrics.width + fontSize * 1.4);
    const boxH = fontSize * 1.9;
    const boxX = (canvas.width - boxW) / 2;
    const boxY = edits.overlayPosition === 'top' ? padY : canvas.height - boxH - padY;

    ctx.fillStyle =
      edits.overlayTheme === 'indigo'
        ? 'rgba(79, 70, 229, 0.9)'
        : edits.overlayTheme === 'crimson'
          ? 'rgba(225, 29, 72, 0.9)'
          : 'rgba(2, 6, 23, 0.82)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, Math.round(boxH * 0.28));
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(overlayStr, canvas.width / 2, boxY + boxH / 2, boxW - fontSize * 0.8);
  }

  // Optional Municipal Watermark
  if (watermarkConfig.enableWatermark && (watermarkConfig.watermarkText || '').trim()) {
    const label = watermarkConfig.watermarkText.trim();
    const fontSize = Math.max(14, Math.round(canvas.width * 0.019));
    ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const w = ctx.measureText(label).width + fontSize * 1.3;
    const h = fontSize * 1.85;
    const margin = Math.round(canvas.width * 0.025);
    const pos = edits.watermarkPosition || 'bottom-right';
    const x = pos.includes('left') ? margin : canvas.width - w - margin;
    const y = pos.includes('top') ? margin : canvas.height - h - margin;

    ctx.save();
    ctx.globalAlpha = Math.max(0.3, Math.min(1, (edits.watermarkOpacity ?? 85) / 100));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#a5b4fc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2);
    ctx.restore();
  }
};

const loadImageElement = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });

const bakeEditedImageFile = async (item, edits, watermarkConfig) => {
  if (!item?.file || item.type !== 'image' || !hasMediaEdits(edits, watermarkConfig.enableWatermark)) {
    return item.file;
  }
  const img = await loadImageElement(item.preview);
  const canvas = document.createElement('canvas');
  drawMediaFrameToCanvas(
    canvas,
    img,
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
    edits,
    watermarkConfig
  );
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
  if (!blob) return item.file;
  const baseName = (item.file.name || 'photo').replace(/\.[^.]+$/, '');
  return new File([blob], `${baseName}-edited.jpg`, { type: 'image/jpeg' });
};

const CreatPost = () => {
  const { t } = useTranslation();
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
    textFormatting: { ...DEFAULT_TEXT_FORMATTING },
    allowDownload: true,
    watermarkText: currentUser?.sector
      ? `${currentUser.sector.toUpperCase()} - BATI`
      : 'BATI MUNICIPALITY',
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

  const effectiveSector =
    currentUser?.sector && currentUser?.role !== 'superadmin'
      ? currentUser.sector
      : formData.sector;

  // Multi-Media States: [{ id, file, preview, type }]
  const [mediaItems, setMediaItems] = useState([]);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [mediaEditsById, setMediaEditsById] = useState({});
  const [studioTab, setStudioTab] = useState('tune'); // 'tune' | 'transform' | 'overlay' | 'video'
  const [isComparingOriginal, setIsComparingOriginal] = useState(false);
  const [renderingClipProgress, setRenderingClipProgress] = useState(null);
  const [studioNotice, setStudioNotice] = useState(null);

  const activeVideoRef = useRef(null);
  const mediaItemsRef = useRef([]);
  const contentTextareaRef = useRef(null);

  // UI States
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const activeMedia = mediaItems[activeMediaIndex] || null;
  const activeEdits = activeMedia
    ? mediaEditsById[activeMedia.id] || createDefaultEdits(activeMedia.type)
    : createDefaultEdits('image');
  const imageCount = mediaItems.filter((m) => m.type === 'image').length;
  const videoCount = mediaItems.filter((m) => m.type === 'video').length;

  const notifyStudio = useCallback((msg) => {
    setStudioNotice(msg);
    setTimeout(() => setStudioNotice((prev) => (prev === msg ? null : prev)), 3000);
  }, []);

  useEffect(() => {
    mediaItemsRef.current = mediaItems;
  }, [mediaItems]);

  // Cleanup object URLs on unmount only
  useEffect(() => {
    return () => {
      mediaItemsRef.current.forEach((item) => {
        if (item.preview?.startsWith('blob:')) URL.revokeObjectURL(item.preview);
      });
    };
  }, []);

  const updateActiveEdits = useCallback(
    (patchOrUpdater) => {
      if (!activeMedia) return;
      const targetId = activeMedia.id;
      const defaultState = createDefaultEdits(activeMedia.type);
      setMediaEditsById((prev) => {
        const current = prev[targetId] || defaultState;
        const patch =
          typeof patchOrUpdater === 'function' ? patchOrUpdater(current) : patchOrUpdater;
        return {
          ...prev,
          [targetId]: { ...current, ...patch, presetId: patch.presetId ?? 'custom' },
        };
      });
    },
    [activeMedia]
  );

  // Sync live video element playback rate/mute when edits change
  useEffect(() => {
    const vid = activeVideoRef.current;
    if (!vid || activeMedia?.type !== 'video') return;
    vid.playbackRate = activeEdits.playbackRate || 1;
    vid.muted = Boolean(activeEdits.isMuted);
  }, [activeMedia?.id, activeMedia?.type, activeEdits.playbackRate, activeEdits.isMuted]);

  const handleMediaChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newEntries = files.map((file, i) => ({
      id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      type: file.type.startsWith('video') ? 'video' : 'image',
      preview: URL.createObjectURL(file),
    }));

    setMediaEditsById((prev) => {
      const next = { ...prev };
      newEntries.forEach((entry) => {
        next[entry.id] = createDefaultEdits(entry.type);
      });
      return next;
    });

    setMediaItems((prev) => {
      const updated = [...prev, ...newEntries];
      setActiveMediaIndex(prev.length);
      return updated;
    });

    if (newEntries[0]?.type === 'video') {
      setStudioTab('video');
    }

    e.target.value = '';
  };

  const removeMediaAt = (indexToRemove) => {
    setMediaItems((prev) => {
      const target = prev[indexToRemove];
      if (target?.preview?.startsWith('blob:')) {
        URL.revokeObjectURL(target.preview);
      }
      if (target?.id) {
        setMediaEditsById((editsPrev) => {
          const copy = { ...editsPrev };
          delete copy[target.id];
          return copy;
        });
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
    setMediaEditsById({});
    setActiveMediaIndex(0);
  };

  const handleApplyPreset = (preset) => {
    updateActiveEdits({
      ...preset.filters,
      presetId: preset.id,
    });
  };

  const handleResetActiveEdits = () => {
    if (!activeMedia) return;
    setMediaEditsById((prev) => ({
      ...prev,
      [activeMedia.id]: {
        ...createDefaultEdits(activeMedia.type),
        videoDuration: prev[activeMedia.id]?.videoDuration || 0,
        trimEnd: prev[activeMedia.id]?.videoDuration || 0,
      },
    }));
    notifyStudio('Edits reset to original media.');
  };

  const handleBakeImageToGalleryItem = async () => {
    if (!activeMedia || activeMedia.type !== 'image') return;
    try {
      const bakedFile = await bakeEditedImageFile(activeMedia, activeEdits, formData);
      const nextPreview = URL.createObjectURL(bakedFile);
      const oldPreview = activeMedia.preview;
      const targetId = activeMedia.id;

      setMediaItems((prev) =>
        prev.map((m) => (m.id === targetId ? { ...m, file: bakedFile, preview: nextPreview } : m))
      );
      if (oldPreview?.startsWith('blob:')) {
        URL.revokeObjectURL(oldPreview);
      }
      setMediaEditsById((prev) => ({
        ...prev,
        [targetId]: createDefaultEdits('image'),
      }));
      notifyStudio('Edited photo baked and ready for publishing!');
    } catch {
      notifyStudio('Could not bake photo edits on this browser.');
    }
  };

  const handleCaptureVideoFrame = async () => {
    const vid = activeVideoRef.current;
    if (!vid || !activeMedia || activeMedia.type !== 'video') return;
    if (!vid.videoWidth || !vid.videoHeight) {
      notifyStudio('Play or load the video first to capture a frame.');
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      drawMediaFrameToCanvas(
        canvas,
        vid,
        vid.videoWidth,
        vid.videoHeight,
        activeEdits,
        formData
      );
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
      if (!blob) {
        notifyStudio('Could not capture frame from this video.');
        return;
      }

      const coverFile = new File([blob], `video-cover-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const coverEntry = {
        id: `${Date.now()}-cover-${Math.random().toString(36).slice(2, 6)}`,
        file: coverFile,
        type: 'image',
        preview: URL.createObjectURL(coverFile),
      };

      setMediaEditsById((prev) => ({ ...prev, [coverEntry.id]: createDefaultEdits('image') }));
      setMediaItems((prev) => [...prev, coverEntry]);
      notifyStudio('Cover photo captured and added to post media!');
    } catch {
      notifyStudio('Frame capture is unavailable for this video codec.');
    }
  };

  const handleRenderEditedVideoClip = async () => {
    const vid = activeVideoRef.current;
    if (!vid || !activeMedia || activeMedia.type !== 'video') return;
    if (typeof MediaRecorder === 'undefined') {
      notifyStudio('Video clip rendering is not supported by this browser.');
      return;
    }
    const duration = vid.duration || activeEdits.videoDuration || 0;
    const startSec = Math.max(0, activeEdits.trimStart || 0);
    const endSec = activeEdits.trimEnd > startSec ? activeEdits.trimEnd : duration;
    if (!endSec || endSec - startSec < 0.4) {
      notifyStudio('Select at least a 0.5s trim window first.');
      return;
    }

    const mimeCandidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    if (!mimeType) {
      notifyStudio('No supported browser video encoder found for rendering.');
      return;
    }

    const targetId = activeMedia.id;
    const editsSnapshot = { ...activeEdits };
    const watermarkSnapshot = { ...formData };

    try {
      const renderCanvas = document.createElement('canvas');
      const sourceW = vid.videoWidth || 1280;
      const sourceH = vid.videoHeight || 720;
      drawMediaFrameToCanvas(renderCanvas, vid, sourceW, sourceH, editsSnapshot, watermarkSnapshot);

      const canvasStream = renderCanvas.captureStream(24);
      let combinedStream = canvasStream;
      if (!editsSnapshot.isMuted && typeof vid.captureStream === 'function') {
        try {
          const mediaStream = vid.captureStream();
          mediaStream.getAudioTracks().forEach((track) => combinedStream.addTrack(track));
        } catch {
          // Continue video-only if audio track capture is blocked
        }
      }

      const chunks = [];
      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 2_200_000,
      });
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const renderFinished = new Promise((resolve) => {
        recorder.onstop = resolve;
      });

      const wasLooping = vid.loop;
      vid.pause();
      vid.loop = false;
      vid.currentTime = startSec;
      await new Promise((r) => {
        const onSeeked = () => {
          vid.removeEventListener('seeked', onSeeked);
          r();
        };
        vid.addEventListener('seeked', onSeeked);
      });

      setRenderingClipProgress(1);
      recorder.start(200);
      vid.playbackRate = editsSnapshot.playbackRate || 1;
      await vid.play();

      let animId = 0;
      const paintLoop = () => {
        if (vid.paused || vid.ended || vid.currentTime >= endSec) {
          vid.pause();
          if (recorder.state === 'recording') recorder.stop();
          return;
        }
        drawMediaFrameToCanvas(
          renderCanvas,
          vid,
          vid.videoWidth || sourceW,
          vid.videoHeight || sourceH,
          editsSnapshot,
          watermarkSnapshot
        );
        const pct = Math.min(
          99,
          Math.round(((vid.currentTime - startSec) / Math.max(0.2, endSec - startSec)) * 100)
        );
        setRenderingClipProgress(pct);
        animId = requestAnimationFrame(paintLoop);
      };
      animId = requestAnimationFrame(paintLoop);

      await renderFinished;
      cancelAnimationFrame(animId);
      vid.loop = wasLooping;
      canvasStream.getTracks().forEach((t) => t.stop());

      const outputBlob = new Blob(chunks, { type: mimeType });
      if (outputBlob.size > 0) {
        const renderedFile = new File([outputBlob], `edited-clip-${Date.now()}.webm`, {
          type: 'video/webm',
        });
        const newPreview = URL.createObjectURL(renderedFile);
        setMediaItems((prev) =>
          prev.map((m) => {
            if (m.id !== targetId) return m;
            if (m.preview?.startsWith('blob:')) URL.revokeObjectURL(m.preview);
            return { ...m, file: renderedFile, preview: newPreview };
          })
        );
        setMediaEditsById((prev) => ({ ...prev, [targetId]: createDefaultEdits('video') }));
        notifyStudio('Edited video clip rendered cleanly & attached!');
      }
    } catch {
      notifyStudio('Video rendering interrupted or unsupported for this file.');
    } finally {
      setRenderingClipProgress(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const submissionData = new FormData();
      submissionData.append('title', formData.title);
      submissionData.append('sector', effectiveSector);
      submissionData.append('category', formData.category);
      submissionData.append('priority', formData.priority);
      submissionData.append('tags', formData.tags);
      submissionData.append('caption', formData.caption);
      submissionData.append('content', formData.content);
      submissionData.append('textFormatting', JSON.stringify(formData.textFormatting || DEFAULT_TEXT_FORMATTING));
      submissionData.append('allowDownload', String(formData.allowDownload));
      submissionData.append('watermarkText', formData.watermarkText);
      submissionData.append('enableWatermark', String(formData.enableWatermark));

      // Bake any edited images directly before upload so citizens receive the edited output
      const finalFiles = await Promise.all(
        mediaItems.map((item) => {
          if (!item.file) return null;
          if (item.type === 'image') {
            const itemEdits = mediaEditsById[item.id] || createDefaultEdits('image');
            return bakeEditedImageFile(item, itemEdits, formData).catch(() => item.file);
          }
          return item.file;
        })
      );

      finalFiles.forEach((file) => {
        if (file) submissionData.append('media', file);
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
        textFormatting: { ...DEFAULT_TEXT_FORMATTING },
        allowDownload: true,
        watermarkText: currentUser?.sector
          ? `${currentUser.sector.toUpperCase()} - BATI`
          : 'BATI MUNICIPALITY',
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

  const getVisualStyle = (edits, bypass = false) => {
    if (bypass) return undefined;
    return {
      filter: buildCssFilterString(edits),
      transform: buildCssTransformString(edits),
    };
  };

  const activeAspectClass =
    ASPECT_OPTIONS.find((a) => a.id === activeEdits.aspectId)?.className || 'aspect-video';

  return (
    <div className="p-1 sm:p-4 md:p-6 w-full max-w-6xl mx-auto space-y-4 text-slate-200 font-sans relative">
      {/* HEADER BANNER */}
      <div className="bg-slate-950/90 backdrop-blur-xl p-3.5 sm:p-4 md:p-5 rounded-2xl border border-slate-800 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg md:text-xl font-extrabold text-white tracking-tight">
              {t('studio.title')}
            </h1>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {t('studio.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setShowLivePreview(!showLivePreview)}
            className="w-full sm:w-auto justify-center px-3.5 py-2.5 sm:py-2 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-xs font-bold text-slate-200 transition flex items-center gap-1.5 cursor-pointer shadow-inner"
          >
            {showLivePreview ? (
              <HiEyeSlash className="w-4 h-4 text-rose-400" />
            ) : (
              <HiEye className="w-4 h-4 text-indigo-400" />
            )}
            <span>{showLivePreview ? t('studio.hidePreview') : t('studio.citizenPreview')}</span>
          </button>

          {currentUser && (
            <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl">
              {currentUser.profilePicture || currentUser.profilepic ? (
                <img
                  src={resolveMediaUrl(currentUser.profilePicture || currentUser.profilepic)}
                  alt="Poster"
                  className="w-5 h-5 rounded-full object-cover border border-indigo-500"
                />
              ) : (
                <HiUserCircle className="w-5 h-5 text-indigo-400" />
              )}
              <div className="flex flex-col text-left">
                <span className="text-[11px] font-bold text-white leading-tight">
                  {currentUser.userName || currentUser.name}
                </span>
                <span className="text-[9px] text-indigo-400 font-semibold">
                  {currentUser.sector || currentUser.role || 'IT Officer'}
                </span>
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
            <span>
              Post published successfully and broadcasted under <strong>{effectiveSector}</strong>!
            </span>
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
            className={`${showLivePreview ? 'lg:col-span-7' : 'w-full'} bg-slate-900/90 border border-slate-800/80 rounded-2xl p-4 sm:p-5 md:p-6 shadow-xl backdrop-blur-md space-y-4 transition-all`}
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
                    value={effectiveSector}
                    disabled={Boolean(currentUser?.sector && currentUser?.role !== 'superadmin')}
                    onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                    className={`w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer shadow-inner font-medium ${
                      currentUser?.sector && currentUser?.role !== 'superadmin'
                        ? 'opacity-80 cursor-not-allowed bg-slate-900/90 text-indigo-300 font-bold'
                        : ''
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
                  {t('studio.postCategory')}
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer shadow-inner"
                >
                  <option value="announcement">{t('post.announcement')}</option>
                  <option value="infrastructure">{t('studio.infrastructure')}</option>
                  <option value="bureau">{t('studio.bureau')}</option>
                  <option value="community">{t('studio.community')}</option>
                  <option value="technology">{t('studio.technology')}</option>
                </select>
              </div>
            </div>

            {/* Priority & Tags Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {t('studio.priorityFlag')}
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer shadow-inner"
                >
                  <option value="standard">{t('studio.standard')}</option>
                  <option value="urgent">{t('post.urgent')}</option>
                  <option value="featured">{t('studio.featured')}</option>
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

            {/* PRO PHOTO & VIDEO STUDIO */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                    <HiPaintBrush className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 flex-wrap">
                      <span>Pro Photo &amp; Video Studio</span>
                      {mediaItems.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-600/25 border border-indigo-500/40 text-indigo-300 text-[10px] font-mono">
                          {mediaItems.length} {mediaItems.length === 1 ? 'File' : 'Files'} ({imageCount}P / {videoCount}V)
                        </span>
                      )}
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Tune colors, crop &amp; rotate, add watermark/banners, trim video clips, or capture cover frames.
                    </p>
                  </div>
                </div>

                {activeMedia && (
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-lg self-start sm:self-auto flex-wrap">
                    {ASPECT_OPTIONS.map((ratio) => (
                      <button
                        key={ratio.id}
                        type="button"
                        onClick={() => updateActiveEdits({ aspectId: ratio.id })}
                        className={`px-2 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${
                          activeEdits.aspectId === ratio.id
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {ratio.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {studioNotice && (
                <div className="px-3 py-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold flex items-center gap-2">
                  <HiCheck className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{studioNotice}</span>
                </div>
              )}

              {mediaItems.length > 0 && activeMedia ? (
                <div className="space-y-3">
                  {/* Active Media Stage */}
                  <div
                    className={`relative w-full ${activeAspectClass} rounded-xl overflow-hidden border border-slate-800 shadow-xl bg-slate-950 flex items-center justify-center transition-all duration-300 mx-auto`}
                  >
                    {activeMedia.type === 'video' ? (
                      <video
                        key={activeMedia.id}
                        ref={activeVideoRef}
                        src={activeMedia.preview}
                        controls
                        muted={activeEdits.isMuted}
                        loop={activeEdits.isLooping && !(activeEdits.trimEnd > activeEdits.trimStart)}
                        onLoadedMetadata={(e) => {
                          const dur = e.currentTarget.duration || 0;
                          if (dur > 0) {
                            updateActiveEdits((curr) => ({
                              videoDuration: dur,
                              trimEnd: curr.trimEnd > 0 ? Math.min(curr.trimEnd, dur) : dur,
                            }));
                          }
                        }}
                        onTimeUpdate={(e) => {
                          const vid = e.currentTarget;
                          const start = activeEdits.trimStart || 0;
                          const end = activeEdits.trimEnd || 0;
                          if (end > start + 0.2) {
                            if (vid.currentTime < start) {
                              vid.currentTime = start;
                            } else if (vid.currentTime >= end) {
                              if (activeEdits.isLooping) {
                                vid.currentTime = start;
                              } else {
                                vid.pause();
                              }
                            }
                          }
                        }}
                        style={getVisualStyle(activeEdits, isComparingOriginal)}
                        className="w-full h-full object-contain transition-all duration-150"
                      />
                    ) : (
                      <img
                        src={activeMedia.preview}
                        alt={`Selected ${activeMediaIndex + 1}`}
                        style={getVisualStyle(activeEdits, isComparingOriginal)}
                        className="w-full h-full object-cover transition-all duration-150"
                      />
                    )}

                    {/* Vignette Overlay */}
                    {!isComparingOriginal && activeEdits.vignette > 0 && (
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background: `radial-gradient(circle, rgba(0,0,0,0) 35%, rgba(0,0,0,${Math.min(
                            0.85,
                            (activeEdits.vignette / 100) * 0.95
                          )}) 100%)`,
                        }}
                      />
                    )}

                    {/* Headline Banner Stamp */}
                    {!isComparingOriginal && activeEdits.overlayText?.trim() && (
                      <div
                        className={`pointer-events-none absolute inset-x-4 flex justify-center ${
                          activeEdits.overlayPosition === 'top' ? 'top-12' : 'bottom-4'
                        }`}
                      >
                        <span
                          className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-xl backdrop-blur-md text-center max-w-full truncate ${
                            activeEdits.overlayTheme === 'indigo'
                              ? 'bg-indigo-600/90'
                              : activeEdits.overlayTheme === 'crimson'
                                ? 'bg-rose-600/90'
                                : 'bg-slate-950/85 border border-white/15'
                          }`}
                        >
                          {activeEdits.overlayText}
                        </span>
                      </div>
                    )}

                    {/* Official Watermark Stamp */}
                    {!isComparingOriginal && formData.enableWatermark && (
                      <div
                        style={{ opacity: Math.max(0.3, (activeEdits.watermarkOpacity ?? 85) / 100) }}
                        className={`pointer-events-none absolute px-2.5 py-1 rounded-lg bg-slate-950/85 backdrop-blur-md border border-indigo-500/40 text-[9px] font-extrabold text-indigo-300 tracking-widest uppercase shadow-xl ${
                          activeEdits.watermarkPosition === 'top-left'
                            ? 'top-12 left-3'
                            : activeEdits.watermarkPosition === 'top-right'
                              ? 'top-12 right-3'
                              : activeEdits.watermarkPosition === 'bottom-left'
                                ? 'bottom-3 left-3'
                                : 'bottom-3 right-3'
                        }`}
                      >
                        {formData.watermarkText}
                      </div>
                    )}

                    {/* Top Controls: Item Counter, Compare, Reset, Remove */}
                    <div className="absolute top-2.5 inset-x-2.5 z-10 flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="px-2.5 py-1 rounded-lg bg-black/75 border border-white/20 text-[10px] font-mono font-bold text-white">
                        {activeMediaIndex + 1} / {mediaItems.length} • {activeMedia.type.toUpperCase()}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onMouseDown={() => setIsComparingOriginal(true)}
                          onMouseUp={() => setIsComparingOriginal(false)}
                          onMouseLeave={() => setIsComparingOriginal(false)}
                          onTouchStart={() => setIsComparingOriginal(true)}
                          onTouchEnd={() => setIsComparingOriginal(false)}
                          title="Hold to compare original"
                          className="px-2 py-1 bg-black/75 hover:bg-black text-slate-200 border border-white/20 rounded-lg text-[10px] font-semibold transition cursor-pointer"
                        >
                          Compare
                        </button>
                        <button
                          type="button"
                          onClick={handleResetActiveEdits}
                          title="Reset active media edits"
                          className="px-2 py-1 bg-black/75 hover:bg-black text-amber-300 border border-white/20 rounded-lg text-[10px] font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                        >
                          <HiArrowPath className="w-3 h-3" /> Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => removeMediaAt(activeMediaIndex)}
                          className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[10px] font-semibold shadow-md transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <HiXMark className="w-3 h-3" /> Remove
                        </button>
                        {mediaItems.length > 1 && (
                          <button
                            type="button"
                            onClick={clearAllMedia}
                            className="px-2 py-1 bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-[10px] font-semibold transition cursor-pointer"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* STUDIO EDITING WORKBENCH */}
                  <div className="bg-slate-950/85 border border-slate-800/90 rounded-2xl p-3 sm:p-4 space-y-3">
                    {/* Studio Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800/80 scrollbar-none">
                      {[
                        { id: 'tune', label: 'Color & Presets', icon: HiSparkles },
                        { id: 'transform', label: 'Crop & Rotate', icon: HiAdjustmentsHorizontal },
                        { id: 'overlay', label: 'Text & Watermark', icon: HiPaintBrush },
                        ...(activeMedia.type === 'video'
                          ? [{ id: 'video', label: 'Video Trim & Clip', icon: HiScissors }]
                          : []),
                      ].map((tab) => {
                        const Icon = tab.icon;
                        const isActive = studioTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setStudioTab(tab.id)}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
                              isActive
                                ? 'bg-indigo-600 text-white shadow'
                                : 'text-slate-400 hover:text-white hover:bg-slate-900'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* TAB 1: COLOR GRADING & PRESETS */}
                    {studioTab === 'tune' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                          {STUDIO_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handleApplyPreset(preset)}
                              className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold shrink-0 transition cursor-pointer ${
                                activeEdits.presetId === preset.id
                                  ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                          {[
                            { key: 'brightness', label: 'Brightness', min: 50, max: 150, unit: '%' },
                            { key: 'contrast', label: 'Contrast', min: 50, max: 150, unit: '%' },
                            { key: 'saturation', label: 'Saturation', min: 0, max: 200, unit: '%' },
                            { key: 'warmth', label: 'Warmth', min: 0, max: 80, unit: '%' },
                            { key: 'vignette', label: 'Vignette', min: 0, max: 75, unit: '%' },
                            { key: 'blur', label: 'Soft Blur', min: 0, max: 6, step: 0.5, unit: 'px' },
                          ].map((ctrl) => (
                            <div key={ctrl.key} className="space-y-1">
                              <div className="flex justify-between text-slate-400 font-semibold">
                                <span>{ctrl.label}</span>
                                <span className="font-mono text-indigo-300">
                                  {activeEdits[ctrl.key]}
                                  {ctrl.unit}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={ctrl.min}
                                max={ctrl.max}
                                step={ctrl.step || 1}
                                value={activeEdits[ctrl.key]}
                                onChange={(e) =>
                                  updateActiveEdits({ [ctrl.key]: Number(e.target.value) })
                                }
                                className="w-full accent-indigo-500 cursor-pointer"
                              />
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {[
                            { key: 'grayscale', label: 'B&W' },
                            { key: 'sepia', label: 'Sepia' },
                            { key: 'invert', label: 'Invert' },
                          ].map((toggle) => (
                            <button
                              key={toggle.key}
                              type="button"
                              onClick={() =>
                                updateActiveEdits((curr) => ({ [toggle.key]: !curr[toggle.key] }))
                              }
                              className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition cursor-pointer ${
                                activeEdits[toggle.key]
                                  ? 'bg-indigo-600 border-indigo-500 text-white'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              {toggle.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* TAB 2: CROP, ZOOM & TRANSFORM */}
                    {studioTab === 'transform' && (
                      <div className="space-y-3 text-[11px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveEdits((curr) => ({
                                rotation: (curr.rotation - 90 + 360) % 360,
                              }))
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500 text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <HiArrowPath className="w-3.5 h-3.5 -scale-x-100" /> Rotate -90°
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveEdits((curr) => ({
                                rotation: (curr.rotation + 90) % 360,
                              }))
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500 text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <HiArrowPath className="w-3.5 h-3.5" /> Rotate +90°
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveEdits((curr) => ({
                                flipHorizontal: !curr.flipHorizontal,
                              }))
                            }
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                              activeEdits.flipHorizontal
                                ? 'bg-indigo-600 border-indigo-500 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-200'
                            }`}
                          >
                            <HiArrowsRightLeft className="w-3.5 h-3.5" /> Flip H
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveEdits((curr) => ({
                                flipVertical: !curr.flipVertical,
                              }))
                            }
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                              activeEdits.flipVertical
                                ? 'bg-indigo-600 border-indigo-500 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-200'
                            }`}
                          >
                            <HiArrowsUpDown className="w-3.5 h-3.5" /> Flip V
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <div className="flex justify-between text-slate-400 font-semibold">
                              <span>Fine Straighten</span>
                              <span className="font-mono text-indigo-300">{activeEdits.straighten}°</span>
                            </div>
                            <input
                              type="range"
                              min={-15}
                              max={15}
                              step={1}
                              value={activeEdits.straighten}
                              onChange={(e) =>
                                updateActiveEdits({ straighten: Number(e.target.value) })
                              }
                              className="w-full accent-indigo-500 cursor-pointer"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-slate-400 font-semibold">
                              <span>Crop Zoom</span>
                              <span className="font-mono text-indigo-300">
                                {Number(activeEdits.zoom).toFixed(2)}x
                              </span>
                            </div>
                            <input
                              type="range"
                              min={1}
                              max={2.2}
                              step={0.05}
                              value={activeEdits.zoom}
                              onChange={(e) =>
                                updateActiveEdits({ zoom: Number(e.target.value) })
                              }
                              className="w-full accent-indigo-500 cursor-pointer"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-slate-400 font-semibold">
                              <span>Horizontal Pan</span>
                              <span className="font-mono text-indigo-300">{activeEdits.panX}%</span>
                            </div>
                            <input
                              type="range"
                              min={-25}
                              max={25}
                              step={1}
                              value={activeEdits.panX}
                              onChange={(e) =>
                                updateActiveEdits({ panX: Number(e.target.value) })
                              }
                              className="w-full accent-indigo-500 cursor-pointer"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-slate-400 font-semibold">
                              <span>Vertical Pan</span>
                              <span className="font-mono text-indigo-300">{activeEdits.panY}%</span>
                            </div>
                            <input
                              type="range"
                              min={-25}
                              max={25}
                              step={1}
                              value={activeEdits.panY}
                              onChange={(e) =>
                                updateActiveEdits({ panY: Number(e.target.value) })
                              }
                              className="w-full accent-indigo-500 cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TAB 3: HEADLINE STAMP & WATERMARK */}
                    {studioTab === 'overlay' && (
                      <div className="space-y-3 text-[11px]">
                        <div className="space-y-1.5">
                          <label className="block font-semibold text-slate-400">
                            On-Media Headline / Caption Banner
                          </label>
                          <input
                            type="text"
                            maxLength={90}
                            placeholder="Optional text badge burned onto media (e.g. Road Opening Notice)..."
                            value={activeEdits.overlayText}
                            onChange={(e) => updateActiveEdits({ overlayText: e.target.value })}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            {['bottom', 'top'].map((pos) => (
                              <button
                                key={pos}
                                type="button"
                                onClick={() => updateActiveEdits({ overlayPosition: pos })}
                                className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold capitalize cursor-pointer ${
                                  activeEdits.overlayPosition === pos
                                    ? 'bg-indigo-600 border-indigo-500 text-white'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                }`}
                              >
                                {pos}
                              </button>
                            ))}
                            {[
                              { id: 'dark', label: 'Dark Glass' },
                              { id: 'indigo', label: 'Municipal Blue' },
                              { id: 'crimson', label: 'Urgent Red' },
                            ].map((th) => (
                              <button
                                key={th.id}
                                type="button"
                                onClick={() => updateActiveEdits({ overlayTheme: th.id })}
                                className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer ${
                                  activeEdits.overlayTheme === th.id
                                    ? 'bg-indigo-600 border-indigo-500 text-white'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                }`}
                              >
                                {th.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-800/80 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-200">Official Municipal Watermark</span>
                            <button
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  enableWatermark: !prev.enableWatermark,
                                }))
                              }
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition ${
                                formData.enableWatermark
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-900 text-slate-400 border border-slate-800'
                              }`}
                            >
                              {formData.enableWatermark ? 'Enabled' : 'Disabled'}
                            </button>
                          </div>

                          {formData.enableWatermark && (
                            <div className="space-y-2">
                              <input
                                type="text"
                                maxLength={50}
                                value={formData.watermarkText}
                                onChange={(e) =>
                                  setFormData({ ...formData, watermarkText: e.target.value })
                                }
                                placeholder="BATI MUNICIPALITY"
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                              />
                              <div className="flex flex-wrap items-center gap-1.5">
                                {['bottom-right', 'bottom-left', 'top-right', 'top-left'].map((pos) => (
                                  <button
                                    key={pos}
                                    type="button"
                                    onClick={() => updateActiveEdits({ watermarkPosition: pos })}
                                    className={`px-2 py-1 rounded-lg border text-[10px] font-semibold capitalize cursor-pointer ${
                                      activeEdits.watermarkPosition === pos
                                        ? 'bg-indigo-600 border-indigo-500 text-white'
                                        : 'bg-slate-900 border-slate-800 text-slate-400'
                                    }`}
                                  >
                                    {pos.replace('-', ' ')}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* TAB 4: VIDEO TRIM, SPEED, AUDIO & FRAME EXPORT */}
                    {studioTab === 'video' && activeMedia.type === 'video' && (
                      <div className="space-y-3 text-[11px]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-400 font-semibold">Speed:</span>
                            {[0.5, 0.75, 1, 1.25, 1.5, 2].map((spd) => (
                              <button
                                key={spd}
                                type="button"
                                onClick={() => updateActiveEdits({ playbackRate: spd })}
                                className={`px-2 py-0.5 rounded-lg border text-[10px] font-mono font-bold cursor-pointer ${
                                  activeEdits.playbackRate === spd
                                    ? 'bg-indigo-600 border-indigo-500 text-white'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                }`}
                              >
                                {spd}x
                              </button>
                            ))}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveEdits((curr) => ({ isMuted: !curr.isMuted }))
                              }
                              className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                                activeEdits.isMuted
                                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                                  : 'bg-slate-900 border-slate-800 text-slate-300'
                              }`}
                            >
                              {activeEdits.isMuted ? (
                                <HiSpeakerXMark className="w-3.5 h-3.5" />
                              ) : (
                                <HiSpeakerWave className="w-3.5 h-3.5" />
                              )}
                              <span>{activeEdits.isMuted ? 'Muted' : 'Audio On'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveEdits((curr) => ({ isLooping: !curr.isLooping }))
                              }
                              className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer ${
                                activeEdits.isLooping
                                  ? 'bg-indigo-600 border-indigo-500 text-white'
                                  : 'bg-slate-900 border-slate-800 text-slate-400'
                              }`}
                            >
                              Loop {activeEdits.isLooping ? 'On' : 'Off'}
                            </button>
                          </div>
                        </div>

                        {activeEdits.videoDuration > 0 && (
                          <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-bold text-slate-300">Trim Clip Window</span>
                              <span className="font-mono text-indigo-300">
                                {formatClipSeconds(activeEdits.trimStart)} &rarr;{' '}
                                {formatClipSeconds(activeEdits.trimEnd || activeEdits.videoDuration)} /{' '}
                                {formatClipSeconds(activeEdits.videoDuration)}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div className="space-y-0.5">
                                <span className="text-[10px] text-slate-400">
                                  Start ({formatClipSeconds(activeEdits.trimStart)})
                                </span>
                                <input
                                  type="range"
                                  min={0}
                                  max={Math.max(0.5, (activeEdits.trimEnd || activeEdits.videoDuration) - 0.5)}
                                  step={0.1}
                                  value={activeEdits.trimStart}
                                  onChange={(e) => {
                                    const val = Number(e.target.value);
                                    updateActiveEdits({ trimStart: val });
                                    if (activeVideoRef.current) activeVideoRef.current.currentTime = val;
                                  }}
                                  className="w-full accent-indigo-500 cursor-pointer"
                                />
                              </div>

                              <div className="space-y-0.5">
                                <span className="text-[10px] text-slate-400">
                                  End ({formatClipSeconds(activeEdits.trimEnd || activeEdits.videoDuration)})
                                </span>
                                <input
                                  type="range"
                                  min={Math.min(activeEdits.videoDuration, activeEdits.trimStart + 0.5)}
                                  max={activeEdits.videoDuration}
                                  step={0.1}
                                  value={activeEdits.trimEnd || activeEdits.videoDuration}
                                  onChange={(e) => {
                                    const val = Number(e.target.value);
                                    updateActiveEdits({ trimEnd: val });
                                    if (activeVideoRef.current) activeVideoRef.current.currentTime = val;
                                  }}
                                  className="w-full accent-indigo-500 cursor-pointer"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={handleCaptureVideoFrame}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-indigo-500/40 text-indigo-300 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                          >
                            <HiCamera className="w-4 h-4" />
                            <span>Capture Frame as Photo</span>
                          </button>

                          <button
                            type="button"
                            disabled={renderingClipProgress !== null}
                            onClick={handleRenderEditedVideoClip}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition"
                          >
                            <HiScissors className="w-4 h-4" />
                            <span>
                              {renderingClipProgress !== null
                                ? `Rendering Clip ${renderingClipProgress}%...`
                                : 'Bake & Save Edited Video Clip'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Direct Image Bake Button (Images auto-bake on publish too) */}
                    {activeMedia.type === 'image' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        <span className="text-[10px] text-slate-400">
                          All image edits auto-apply on publish, or apply immediately:
                        </span>
                        <button
                          type="button"
                          onClick={handleBakeImageToGalleryItem}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/40 text-indigo-300 hover:text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <HiCheck className="w-3.5 h-3.5" />
                          <span>Apply Edits to Photo</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Multi-Photo Thumbnail Strip + Add More */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {mediaItems.map((item, idx) => {
                      const isSelected = idx === activeMediaIndex;
                      const itemEdits = mediaEditsById[item.id] || createDefaultEdits(item.type);
                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            setActiveMediaIndex(idx);
                            if (item.type === 'video' && studioTab === 'transform') {
                              setStudioTab('video');
                            }
                          }}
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
                              style={{ filter: buildCssFilterString(itemEdits) }}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={item.preview}
                              alt={`Photo ${idx + 1}`}
                              style={getVisualStyle(itemEdits)}
                              className="w-full h-full object-cover"
                            />
                          )}

                          <span className="absolute bottom-1 left-1 px-1.5 py-0.2 rounded bg-black/75 text-[9px] font-mono font-bold text-white">
                            #{idx + 1}
                          </span>

                          <button
                            type="button"
                            title="Remove media"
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
                    <p className="text-xs font-semibold text-slate-300">
                      Click to upload one or multiple photos/videos
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      PNG, JPG, WEBP, MP4 or MOV files (Max. 50MB each)
                    </p>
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

            {/* Allow Download Toggle */}
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-white">Allow Citizen Media Download</p>
                <p className="text-[10px] text-slate-400">
                  {formData.allowDownload
                    ? 'Citizens can download attached photos or videos.'
                    : 'Download button is locked for attached media.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={formData.allowDownload}
                onClick={() =>
                  setFormData((prev) => ({ ...prev, allowDownload: !prev.allowDownload }))
                }
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer flex-shrink-0 ${
                  formData.allowDownload
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-amber-300 border border-amber-500/30'
                }`}
              >
                {formData.allowDownload ? 'Allowed' : 'Locked'}
              </button>
            </div>

            {/* Pro Editorial Article Content Studio */}
            {(() => {
              const txtFmt = formData.textFormatting || DEFAULT_TEXT_FORMATTING;
              const updateTextFmt = (patch) =>
                setFormData((prev) => ({
                  ...prev,
                  textFormatting: { ...(prev.textFormatting || DEFAULT_TEXT_FORMATTING), ...patch },
                }));

              const applyTextMarkup = (type) => {
                const el = contentTextareaRef.current;
                const value = String(formData.content || '');
                const start = el ? el.selectionStart ?? value.length : value.length;
                const end = el ? el.selectionEnd ?? value.length : value.length;
                const selected = value.slice(start, end);

                if (type === 'clear') {
                  const cleaned = (selected || value)
                    .replace(/^#{1,3}\s+/gm, '')
                    .replace(/^>\s+/gm, '')
                    .replace(/^[-•]\s+/gm, '')
                    .replace(/^\d+\.\s+/gm, '')
                    .replace(/\*\*([^*]+)\*\*/g, '$1')
                    .replace(/==([^=]+)==/g, '$1')
                    .replace(/\*([^*]+)\*/g, '$1');
                  const nextContent = selected
                    ? value.slice(0, start) + cleaned + value.slice(end)
                    : cleaned;
                  setFormData((prev) => ({ ...prev, content: nextContent }));
                  return;
                }

                let inserted = '';
                let cursorOffset = 0;

                if (type === 'bold') {
                  const inner = selected || 'Important Text';
                  inserted = `**${inner}**`;
                  cursorOffset = inserted.length;
                } else if (type === 'italic') {
                  const inner = selected || 'Italic Emphasis';
                  inserted = `*${inner}*`;
                  cursorOffset = inserted.length;
                } else if (type === 'highlight') {
                  const inner = selected || 'Key Notice';
                  inserted = `==${inner}==`;
                  cursorOffset = inserted.length;
                } else if (type === 'heading') {
                  const inner = selected || 'Section Heading';
                  const prefix = start > 0 && value[start - 1] !== '\n' ? '\n' : '';
                  inserted = `${prefix}## ${inner}`;
                  cursorOffset = inserted.length;
                } else if (type === 'bullet') {
                  const rawBlock = selected || 'Key bulletin point';
                  const formatted = rawBlock
                    .split('\n')
                    .map((line) => (line.trim() ? `• ${line.replace(/^[•-]\s*/, '')}` : line))
                    .join('\n');
                  const prefix = start > 0 && value[start - 1] !== '\n' ? '\n' : '';
                  inserted = `${prefix}${formatted}`;
                  cursorOffset = inserted.length;
                } else if (type === 'numbered') {
                  const rawBlock = selected || 'Action step';
                  let n = 1;
                  const formatted = rawBlock
                    .split('\n')
                    .map((line) => (line.trim() ? `${n++}. ${line.replace(/^\d+\.\s*/, '')}` : line))
                    .join('\n');
                  const prefix = start > 0 && value[start - 1] !== '\n' ? '\n' : '';
                  inserted = `${prefix}${formatted}`;
                  cursorOffset = inserted.length;
                } else if (type === 'quote') {
                  const inner = selected || 'Official administrative directive or statement';
                  const prefix = start > 0 && value[start - 1] !== '\n' ? '\n' : '';
                  inserted = `${prefix}> ${inner}`;
                  cursorOffset = inserted.length;
                } else if (type === 'divider') {
                  const prefix = start > 0 && value[start - 1] !== '\n' ? '\n' : '';
                  inserted = `${prefix}---\n`;
                  cursorOffset = inserted.length;
                }

                const nextContent = value.slice(0, start) + inserted + value.slice(end);
                setFormData((prev) => ({ ...prev, content: nextContent }));
                requestAnimationFrame(() => {
                  if (contentTextareaRef.current) {
                    contentTextareaRef.current.focus();
                    const caret = start + cursorOffset;
                    contentTextareaRef.current.setSelectionRange(caret, caret);
                  }
                });
              };

              const wordTotal = String(formData.content || '').trim().split(/\s+/).filter(Boolean).length;
              const charTotal = String(formData.content || '').length;
              const estMins = Math.max(1, Math.ceil(wordTotal / 180));
              const editorAlignClass =
                txtFmt.align === 'center'
                  ? 'text-center'
                  : txtFmt.align === 'right'
                    ? 'text-right'
                    : txtFmt.align === 'justify'
                      ? 'text-justify'
                      : 'text-left';
              const editorSizeClass =
                txtFmt.fontSize === 'sm'
                  ? 'text-[11.5px]'
                  : txtFmt.fontSize === 'lg'
                    ? 'text-sm'
                    : 'text-xs';
              const editorLeadingClass =
                txtFmt.lineSpacing === 'snug'
                  ? 'leading-snug'
                  : txtFmt.lineSpacing === 'loose'
                    ? 'leading-loose'
                    : 'leading-relaxed';

              return (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      Article Body Content <span className="text-indigo-400">*</span>
                    </label>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                      <span>{wordTotal} words</span>
                      <span>•</span>
                      <span>{charTotal} chars</span>
                      <span>•</span>
                      <span className="text-indigo-300">{estMins} min read</span>
                    </div>
                  </div>

                  {/* Rich Text Editing & Alignment Toolbar */}
                  <div className="rounded-xl bg-slate-950 border border-slate-800/90 p-2 space-y-2 shadow-inner">
                    <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-800/80">
                      {/* Text Alignment / Justification */}
                      <div className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-800 p-0.5 gap-0.5" title="Text Alignment & Justification">
                        {[
                          { id: 'left', label: 'Left', title: 'Align Left' },
                          { id: 'center', label: 'Center', title: 'Center Align' },
                          { id: 'right', label: 'Right', title: 'Align Right' },
                          { id: 'justify', label: 'Justify', title: 'Justify Paragraph (News Style)' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateTextFmt({ align: opt.id })}
                            title={opt.title}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition cursor-pointer ${
                              txtFmt.align === opt.id
                                ? 'bg-indigo-600 text-white shadow'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                          >
                            <svg viewBox="0 0 16 14" className="w-3 h-3 stroke-current fill-none" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                              {opt.id === 'left' && (
                                <>
                                  <line x1="1" y1="2.5" x2="15" y2="2.5" />
                                  <line x1="1" y1="6.5" x2="10" y2="6.5" />
                                  <line x1="1" y1="10.5" x2="13" y2="10.5" />
                                </>
                              )}
                              {opt.id === 'center' && (
                                <>
                                  <line x1="1" y1="2.5" x2="15" y2="2.5" />
                                  <line x1="3.5" y1="6.5" x2="12.5" y2="6.5" />
                                  <line x1="2" y1="10.5" x2="14" y2="10.5" />
                                </>
                              )}
                              {opt.id === 'right' && (
                                <>
                                  <line x1="1" y1="2.5" x2="15" y2="2.5" />
                                  <line x1="6" y1="6.5" x2="15" y2="6.5" />
                                  <line x1="3" y1="10.5" x2="15" y2="10.5" />
                                </>
                              )}
                              {opt.id === 'justify' && (
                                <>
                                  <line x1="1" y1="2.5" x2="15" y2="2.5" />
                                  <line x1="1" y1="6.5" x2="15" y2="6.5" />
                                  <line x1="1" y1="10.5" x2="15" y2="10.5" />
                                </>
                              )}
                            </svg>
                            <span className="hidden xs:inline">{opt.label}</span>
                          </button>
                        ))}
                      </div>

                      {/* Text Size */}
                      <div className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-800 p-0.5 gap-0.5" title="Body Font Size">
                        {[
                          { id: 'sm', label: 'S' },
                          { id: 'base', label: 'M' },
                          { id: 'lg', label: 'L' },
                        ].map((sz) => (
                          <button
                            key={sz.id}
                            type="button"
                            onClick={() => updateTextFmt({ fontSize: sz.id })}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${
                              txtFmt.fontSize === sz.id
                                ? 'bg-indigo-600 text-white'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                          >
                            {sz.label}
                          </button>
                        ))}
                      </div>

                      {/* Line Spacing */}
                      <div className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-800 p-0.5 gap-0.5" title="Line Spacing">
                        {[
                          { id: 'snug', label: 'Tight' },
                          { id: 'relaxed', label: 'Normal' },
                          { id: 'loose', label: 'Wide' },
                        ].map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => updateTextFmt({ lineSpacing: sp.id })}
                            className={`px-2 py-1 rounded-md text-[10px] font-semibold transition cursor-pointer ${
                              txtFmt.lineSpacing === sp.id
                                ? 'bg-indigo-600 text-white'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                          >
                            {sp.label}
                          </button>
                        ))}
                      </div>

                      {/* Editorial Drop Cap */}
                      <button
                        type="button"
                        onClick={() => updateTextFmt({ dropCap: !txtFmt.dropCap })}
                        title="Toggle Newspaper Drop Cap on first paragraph"
                        className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold transition cursor-pointer ${
                          txtFmt.dropCap
                            ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        Drop Cap
                      </button>
                    </div>

                    {/* Inline & Block Formatting Buttons */}
                    <div className="flex flex-wrap items-center gap-1">
                      {[
                        { id: 'bold', label: 'B', cls: 'font-black', title: 'Bold (**text**)' },
                        { id: 'italic', label: 'I', cls: 'italic font-serif font-bold', title: 'Italic (*text*)' },
                        { id: 'highlight', label: 'Highlight', cls: 'text-amber-300 font-bold', title: 'Highlight Notice (==text==)' },
                        { id: 'heading', label: 'H2', cls: 'font-extrabold text-indigo-300', title: 'Section Subheading (##)' },
                        { id: 'bullet', label: '• List', cls: 'font-semibold', title: 'Bullet List' },
                        { id: 'numbered', label: '1. List', cls: 'font-mono font-semibold', title: 'Numbered List' },
                        { id: 'quote', label: '❝ Quote', cls: 'font-semibold text-sky-300', title: 'Official Quote / Callout (>)' },
                        { id: 'divider', label: '— Line', cls: 'font-semibold', title: 'Section Divider (---)' },
                        { id: 'clear', label: 'Clear', cls: 'text-rose-300 font-semibold', title: 'Strip Text Markup' },
                      ].map((tool) => (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => applyTextMarkup(tool.id)}
                          title={tool.title}
                          className={`px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-200 transition cursor-pointer ${tool.cls}`}
                        >
                          {tool.label}
                        </button>
                      ))}
                    </div>

                    <textarea
                      ref={contentTextareaRef}
                      rows="6"
                      placeholder="Write or paste official details. Highlight any phrase and use Bold, Italic, Highlight, Heading, List, Quote, or Justify alignment above..."
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      required
                      className={`w-full bg-slate-950/90 border border-slate-800/80 rounded-xl p-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-inner resize-y ${editorAlignClass} ${editorSizeClass} ${editorLeadingClass}`}
                    />
                  </div>
                </div>
              );
            })()}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || renderingClipProgress !== null}
              data-saving={loading ? 'true' : undefined}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-indigo-600/20 transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 text-center cursor-pointer disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed active:scale-[0.99]"
            >
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0"></span>
                  <span>
                    Baking &amp; Publishing ({mediaItems.length}{' '}
                    {mediaItems.length === 1 ? 'file' : 'files'})...
                  </span>
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center justify-center gap-2">
                    <HiGlobeAlt className="w-4 h-4 shrink-0" />
                    <span>Publish Official Post</span>
                  </span>
                  <span className="text-[10px] font-semibold bg-white/15 px-2.5 py-0.5 rounded-full max-w-full truncate">
                    {effectiveSector}
                    {mediaItems.length > 0
                      ? ` • ${mediaItems.length} ${mediaItems.length === 1 ? 'Media' : 'Media Files'}`
                      : ''}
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
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
                    Citizen Feed Live Preview
                  </h3>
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
                        {currentUser?.sector
                          ? `${currentUser.sector} Admin`
                          : currentUser?.role || 'IT Admin'}
                      </p>
                    </div>
                  </div>

                  <span className="px-2 py-1 bg-indigo-950/80 border border-indigo-800/60 rounded-md text-[10px] font-bold text-indigo-300">
                    {effectiveSector}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-indigo-400 uppercase tracking-wider">
                    {formData.category}
                  </span>
                  <span>Just now</span>
                </div>

                <div className={`border-l-[3.5px] pl-3 pb-2 border-b border-slate-800/70 ${
                  formData.priority === 'urgent'
                    ? 'border-l-rose-500'
                    : 'border-l-indigo-500'
                }`}>
                  <h2 className="text-[16px] sm:text-[17px] font-black text-white leading-snug tracking-tight">
                    {formData.title || 'Official Municipal Post Headline Preview...'}
                  </h2>
                </div>

                {/* Single Media Preview */}
                {mediaItems.length === 1 && (() => {
                  const firstEdits = mediaEditsById[mediaItems[0].id] || createDefaultEdits(mediaItems[0].type);
                  return (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-slate-900 border border-slate-800">
                      {mediaItems[0].type === 'video' ? (
                        <video
                          src={mediaItems[0].preview}
                          muted
                          style={getVisualStyle(firstEdits)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={mediaItems[0].preview}
                          alt="Live Preview"
                          style={getVisualStyle(firstEdits)}
                          className="w-full h-full object-cover"
                        />
                      )}
                      {firstEdits.overlayText?.trim() && (
                        <div
                          className={`pointer-events-none absolute inset-x-2 flex justify-center ${
                            firstEdits.overlayPosition === 'top' ? 'top-2' : 'bottom-2'
                          }`}
                        >
                          <span className="px-2.5 py-0.5 rounded-lg bg-slate-950/85 text-white text-[10px] font-bold truncate max-w-full">
                            {firstEdits.overlayText}
                          </span>
                        </div>
                      )}
                      {formData.enableWatermark && (
                        <div className="absolute bottom-2 right-2 bg-slate-950/80 px-2 py-0.5 rounded text-[8px] font-bold text-indigo-300 uppercase tracking-widest">
                          {formData.watermarkText}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Multi Media Preview */}
                {mediaItems.length > 1 && (
                  <div className="grid grid-cols-2 gap-1.5 rounded-lg overflow-hidden bg-slate-900 border border-slate-800 p-1">
                    {mediaItems.slice(0, 4).map((item, idx) => {
                      const extraCount = mediaItems.length - 4;
                      const showExtraOverlay = idx === 3 && extraCount > 0;
                      const itemEdits = mediaEditsById[item.id] || createDefaultEdits(item.type);
                      return (
                        <div
                          key={item.id}
                          onClick={() => setActiveMediaIndex(idx)}
                          className={`relative aspect-video rounded-md overflow-hidden bg-slate-950 cursor-pointer ${
                            mediaItems.length === 3 && idx === 0 ? 'col-span-2' : ''
                          }`}
                        >
                          {item.type === 'video' ? (
                            <video
                              src={item.preview}
                              muted
                              style={getVisualStyle(itemEdits)}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={item.preview}
                              alt={`Preview ${idx + 1}`}
                              style={getVisualStyle(itemEdits)}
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
                  <p className="text-xs text-slate-300 font-medium italic">"{formData.caption}"</p>
                )}

                <div className="pt-1 border-t border-slate-900">
                  <FormattedBulletinText
                    content={
                      formData.content ||
                      'Full article description content will appear here once entered in the publishing studio form...'
                    }
                    formatting={formData.textFormatting}
                    className="text-slate-300"
                  />
                </div>

                {formData.tags && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {formData.tags.split(',').map(
                      (tag, idx) =>
                        tag.trim() && (
                          <span
                            key={idx}
                            className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded-md border border-slate-800"
                          >
                            #{tag.trim()}
                          </span>
                        )
                    )}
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
