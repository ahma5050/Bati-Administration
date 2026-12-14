import { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  HiDocumentText,
  HiTrash,
  HiPencilSquare,
  HiArrowPath,
  HiCheckCircle,
  HiXMark,
  HiExclamationTriangle,
  HiSparkles,
  HiMagnifyingGlass,
  HiFunnel,
  HiTag,
  HiVideoCamera,
  HiPhoto,
  HiMegaphone,
  HiClock,
  HiBuildingOffice2,
  HiUserCircle
} from 'react-icons/hi2';
import { Pin, PinOff } from 'lucide-react';

import { DEFAULT_20_SECTORS } from '@/lib/sectors';
import { resolveMediaUrl } from '@/utils/media';
import PaginatedListContainer from './PaginatedListContainer';

const ManagPost = () => {
  const { t } = useTranslation();
  // 🌟 Pull authenticated user from Redux store
  const { currentUser } = useSelector((state) => state.user);
  const currentUserId = currentUser?._id;
  const isSuperAdmin = currentUser?.isSuperAdmin || currentUser?.role === 'superadmin';
  const canPinNotice = currentUser?.role === 'superadmin' || currentUser?.role === 'admin';

  const [availableSectors, setAvailableSectors] = useState(DEFAULT_20_SECTORS);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  // Modal States
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    sector: 'Administration',
    category: 'announcement',
    priority: 'standard',
    tags: '',
    caption: '',
    content: '',
  });
  const [editMediaFile, setEditMediaFile] = useState(null);
  const [editMediaPreview, setEditMediaPreview] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const [postsRes, sectorsRes] = await Promise.all([
        fetch('/baseApi/PostRouter/getall', { credentials: 'include', cache: 'no-store' }),
        fetch('/baseApi/SectorRouter/getsectors', { cache: 'no-store' }).catch(() => null),
      ]);
      const data = await postsRes.json();

      if (!postsRes.ok) {
        throw new Error(data.message || 'Failed to fetch municipal posts.');
      }

      const allPosts = data.posts || data;

      // 🌟 Role-based restriction: Super Admin sees all posts; Regular Admin sees only their own posts
      if (isSuperAdmin) {
        setPosts(allPosts);
      } else {
        setPosts(allPosts.filter((p) => String(p.userId) === String(currentUserId)));
      }

      if (sectorsRes?.ok) {
        const sData = await sectorsRes.json().catch(() => null);
        if (sData?.sectors?.length > 0) {
          setAvailableSectors(sData.sectors);
        }
      }

      setLoading(false);
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    fetch('/baseApi/SectorRouter/getsectors')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.sectors?.length > 0) {
          setAvailableSectors(data.sectors);
        }
      })
      .catch(() => {});
  }, [currentUser]);

  // Filtered Posts Logic
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.slug?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.poster?.name?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSector =
        sectorFilter === 'all' || post.sector === sectorFilter;

      const matchesCategory =
        categoryFilter === 'all' || post.category === categoryFilter;

      const matchesPriority =
        priorityFilter === 'all' || post.priority === priorityFilter;

      return matchesSearch && matchesSector && matchesCategory && matchesPriority;
    });
  }, [posts, searchQuery, sectorFilter, categoryFilter, priorityFilter]);

  // Trigger Delete Modal (with ownership security check)
  const openDeleteModal = (post) => {
    if (!isSuperAdmin && String(post.userId) !== String(currentUserId)) {
      alert("Unauthorized: You can only delete your own posts.");
      return;
    }
    setPostToDelete(post);
    setShowDeleteModal(true);
  };

  // Confirm Delete Action (Optimistic for instant UI response)
  const handleDeletePost = async () => {
    if (!postToDelete) return;
    const deletedPost = postToDelete;
    const previousPosts = posts;

    setPosts((prev) => prev.filter((p) => p._id !== deletedPost._id));
    setShowDeleteModal(false);
    setPostToDelete(null);

    try {
      const res = await fetch(`/baseApi/PostRouter/delete/${deletedPost._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || 'Failed to delete post.');
      }

      setSuccessMessage('Municipal post permanently deleted.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setPosts(previousPosts);
      setErrorMessage(err.message);
      setTimeout(() => setErrorMessage(null), 4000);
    }
  };

  // Open Edit Modal & Populate Form (with ownership security check)
  const openEditModal = (post) => {
    if (!isSuperAdmin && String(post.userId) !== String(currentUserId)) {
      alert("Unauthorized: You can only edit your own posts.");
      return;
    }
    setEditingPost(post);
    setEditForm({
      title: post.title || '',
      sector: post.sector || 'Administration',
      category: post.category || 'announcement',
      priority: post.priority || 'standard',
      tags: post.tags ? post.tags.join(', ') : '',
      caption: post.caption || '',
      content: post.content || '',
    });
    setEditMediaFile(null);
    setEditMediaPreview(post.mediaUrl ? resolveMediaUrl(post.mediaUrl) : null);
    setShowEditModal(true);
  };

  const handleMediaFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditMediaFile(file);
      setEditMediaPreview(URL.createObjectURL(file));
    }
  };

  // Submit Edit Form
  const handleUpdatePost = async (e) => {
    e.preventDefault();
    if (!editingPost) return;

    try {
      setEditLoading(true);
      const formData = new FormData();
      formData.append('title', editForm.title);
      formData.append('sector', editForm.sector);
      formData.append('category', editForm.category);
      formData.append('priority', editForm.priority);
      formData.append('tags', editForm.tags);
      formData.append('caption', editForm.caption);
      formData.append('content', editForm.content);

      if (editMediaFile) {
        formData.append('media', editMediaFile);
      }

      const res = await fetch(`/baseApi/PostRouter/update/${editingPost._id}`, {
        method: 'PUT',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update post.');
      }

      setPosts(posts.map((p) => (p._id === editingPost._id ? data.post : p)));
      setShowEditModal(false);
      setEditingPost(null);
      setSuccessMessage('Municipal post successfully updated.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleTogglePin = async (post) => {
    const nextPinned = !post.isPinned;
    setPosts((prev) =>
      prev.map((item) =>
        item._id === post._id ? { ...item, isPinned: nextPinned } : item
      )
    );
    try {
      const res = await fetch(`/api/posts/${post._id}/pin`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isPinned: nextPinned }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to change pin status.');

      setPosts((prev) =>
        prev.map((item) =>
          item._id === post._id ? { ...item, isPinned: data.post.isPinned } : item
        )
      );
      setSuccessMessage(data.message);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setPosts((prev) =>
        prev.map((item) =>
          item._id === post._id ? { ...item, isPinned: post.isPinned } : item
        )
      );
      setErrorMessage(err.message);
      setTimeout(() => setErrorMessage(null), 4000);
    }
  };

  return (
    <div className="p-1 sm:p-4 md:p-8 w-full max-w-7xl mx-auto space-y-5 sm:space-y-6 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/80 p-4 sm:p-6 md:p-8 border border-slate-800/80 shadow-2xl backdrop-blur-2xl">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] sm:text-xs font-semibold tracking-wide uppercase">
              <HiMegaphone className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t('managePosts.badge')}</span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight">
              {isSuperAdmin ? t('managePosts.superTitle') : t('managePosts.deptTitle')}
            </h1>
            <p className="text-xs md:text-sm text-slate-400 max-w-xl leading-relaxed">
              {isSuperAdmin
                ? t('managePosts.superSubtitle')
                : t('managePosts.deptSubtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={fetchPosts}
            disabled={loading}
            className="w-full sm:w-auto justify-center md:self-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold transition shadow-lg shadow-indigo-600/25 flex items-center gap-2 cursor-pointer border border-indigo-400/20 active:scale-95 shrink-0 disabled:opacity-60 disabled:brightness-75"
          >
            <HiArrowPath className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? t('tickets.refreshing') : t('common.refresh')}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="flex items-center gap-3 p-3.5 sm:p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs font-semibold shadow-xl backdrop-blur-lg animate-fadeIn">
          <HiCheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-3 p-3.5 sm:p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs font-semibold shadow-xl backdrop-blur-lg animate-fadeIn">
          <HiExclamationTriangle className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Paginated Manage Bulletins Container */}
      <PaginatedListContainer
        items={filteredPosts}
        pageSize={8}
        filterKey={`${searchQuery}|${sectorFilter}|${categoryFilter}|${priorityFilter}`}
        loading={loading}
        loadingText={t('managePosts.syncing')}
        containerClassName="bg-slate-900/90 border border-slate-800/80 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl"
        toolbar={
          <div className="bg-slate-900/90 border border-slate-800 p-3.5 sm:p-4 rounded-2xl shadow-xl flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative w-full lg:w-72 min-w-0">
              <HiMagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder={t('managePosts.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex items-stretch lg:items-center gap-2.5 w-full lg:w-auto min-w-0">
              <div className="w-full lg:w-52 min-w-0 flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-400">
                <HiBuildingOffice2 className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                <select
                  value={sectorFilter}
                  onChange={(e) => setSectorFilter(e.target.value)}
                  className="w-full min-w-0 bg-slate-950 text-slate-100 rounded-lg focus:outline-none cursor-pointer font-medium truncate"
                >
                  <option value="all" className="bg-slate-900 text-slate-100">{t('managePosts.allSectors')}</option>
                  {availableSectors.map((sec) => (
                    <option key={sec._id || sec.code || sec.name} value={sec.name} className="bg-slate-900 text-slate-100">
                      {sec.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="w-full lg:w-40 min-w-0 flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-400">
                <HiFunnel className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full min-w-0 bg-slate-950 text-slate-100 rounded-lg focus:outline-none cursor-pointer font-medium truncate"
                >
                  <option value="all" className="bg-slate-900 text-slate-100">{t('managePosts.allCategories')}</option>
                  <option value="announcement" className="bg-slate-900 text-slate-100">{t('post.announcement')}</option>
                  <option value="infrastructure" className="bg-slate-900 text-slate-100">{t('studio.infrastructure')}</option>
                  <option value="bureau" className="bg-slate-900 text-slate-100">{t('studio.bureau')}</option>
                  <option value="community" className="bg-slate-900 text-slate-100">{t('studio.community')}</option>
                  <option value="technology" className="bg-slate-900 text-slate-100">{t('studio.technology')}</option>
                </select>
              </div>

              <div className="w-full lg:w-36 min-w-0 flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-400">
                <HiTag className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full min-w-0 bg-slate-950 text-slate-100 rounded-lg focus:outline-none cursor-pointer font-medium truncate"
                >
                  <option value="all" className="bg-slate-900 text-slate-100">{t('managePosts.allPriorities')}</option>
                  <option value="standard" className="bg-slate-900 text-slate-100">{t('studio.standard')}</option>
                  <option value="urgent" className="bg-slate-900 text-slate-100">{t('post.urgent')}</option>
                  <option value="featured" className="bg-slate-900 text-slate-100">{t('studio.featured')}</option>
                </select>
              </div>
            </div>
          </div>
        }
        emptyContent={
          <div className="flex flex-col items-center justify-center p-12 sm:p-16 space-y-3 text-center">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-slate-500">
              <HiDocumentText className="w-8 h-8" />
            </div>
            <h3 className="text-sm font-bold text-slate-200">{t('studio.noMatchingPosts')}</h3>
            <p className="text-xs text-slate-500 max-w-sm">
              Try updating your search terms or clearing your sector/category filters to view published content.
            </p>
          </div>
        }
        renderMobile={(pagePosts) =>
          pagePosts.map((post) => (
                <div key={`mob-${post._id}`} className="p-4 space-y-3 hover:bg-slate-950/40 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="relative w-14 h-14 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
                      {post.mediaUrl ? (
                        post.mediaType === 'video' ? (
                          <div className="flex flex-col items-center justify-center text-violet-400">
                            <HiVideoCamera className="w-5 h-5" />
                            <span className="text-[8px] font-black uppercase mt-0.5">Video</span>
                          </div>
                        ) : (
                          <img
                            src={resolveMediaUrl(post.mediaUrl)}
                            alt={post.title}
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.src = 'https://via.placeholder.com/150'; }}
                          />
                        )
                      ) : (
                        <HiPhoto className="w-5 h-5 text-slate-700" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="font-bold text-white text-xs leading-snug break-words">
                        {post.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 bg-indigo-950/80 border border-indigo-800/60 rounded text-[10px] font-bold text-indigo-300 max-w-full truncate">
                          {post.sector || 'Administration'}
                        </span>
                        <span className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-semibold text-[10px] rounded capitalize">
                          {post.category}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold capitalize border ${post.priority === 'urgent'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          : post.priority === 'featured'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-slate-800/80 text-slate-300 border-slate-700/80'
                          }`}>
                          {post.priority}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
                    <div className="flex items-center gap-2 min-w-0 text-[11px] text-slate-400">
                      {post.poster?.avatar ? (
                        <img src={resolveMediaUrl(post.poster.avatar)} alt="Poster" className="w-5 h-5 rounded-full object-cover border border-indigo-500/40 shrink-0" />
                      ) : (
                        <HiUserCircle className="w-5 h-5 text-indigo-400 shrink-0" />
                      )}
                      <span className="truncate font-semibold text-slate-200 max-w-[130px]">
                        {post.poster?.name || 'Municipal Admin'}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="font-mono text-[10px] text-slate-400 whitespace-nowrap">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {canPinNotice && !post.isRepost && (
                        <button
                          type="button"
                          onClick={() => handleTogglePin(post)}
                          className={`p-2 border rounded-xl transition cursor-pointer ${
                            post.isPinned
                              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                              : 'bg-slate-950 hover:bg-amber-500/15 text-slate-300 hover:text-amber-300 border-slate-800'
                          }`}
                          title={post.isPinned ? 'Unpin Notice' : 'Pin Urgent Notice to Top'}
                        >
                          {post.isPinned ? (
                            <PinOff className="w-4 h-4" />
                          ) : (
                            <Pin className="w-4 h-4 -rotate-12" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(post)}
                        className="p-2 bg-slate-950 hover:bg-indigo-600/20 text-slate-300 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/40 rounded-xl transition cursor-pointer"
                        title="Edit Post Content"
                      >
                        <HiPencilSquare className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDeleteModal(post)}
                        className="p-2 bg-slate-950 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 border border-slate-800 hover:border-rose-500/40 rounded-xl transition cursor-pointer"
                        title="Delete Post"
                      >
                        <HiTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
          ))
        }
        renderDesktop={(pagePosts) => (
          <table className="w-full table-fixed text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/90 border-b border-slate-800/80 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                <th className="w-[8%] py-3.5 px-2.5 lg:px-3">{t('managePosts.preview')}</th>
                <th className="w-[29%] py-3.5 px-2.5 lg:px-3">{t('managePosts.postSectorInfo')}</th>
                <th className="w-[18%] py-3.5 px-2.5 lg:px-3">{t('managePosts.publisher')}</th>
                <th className="w-[11%] py-3.5 px-2.5 lg:px-3">{t('managePosts.category')}</th>
                <th className="w-[11%] py-3.5 px-2.5 lg:px-3">{t('managePosts.priority')}</th>
                <th className="w-[10%] py-3.5 px-2.5 lg:px-3">{t('managePosts.date')}</th>
                <th className="w-[13%] py-3.5 px-2.5 lg:px-3 text-right">{t('managePosts.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {pagePosts.map((post) => (
                  <tr
                    key={post._id}
                    className="hover:bg-slate-950/40 transition-colors group"
                  >
                    <td className="py-3.5 px-3">
                      <div className="relative w-12 h-11 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center group-hover:border-indigo-500/40 transition">
                        {post.mediaUrl ? (
                          post.mediaType === 'video' ? (
                            <div className="flex flex-col items-center justify-center text-violet-400">
                              <HiVideoCamera className="w-4 h-4" />
                              <span className="text-[8px] font-black uppercase mt-0.5">Video</span>
                            </div>
                          ) : (
                            <img
                              src={resolveMediaUrl(post.mediaUrl)}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                              onError={(e) => { e.target.src = 'https://via.placeholder.com/150'; }}
                            />
                          )
                        ) : (
                          <HiPhoto className="w-5 h-5 text-slate-700" />
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 space-y-1 min-w-0">
                      <p className="font-bold text-white text-xs group-hover:text-indigo-300 transition line-clamp-2 break-words leading-snug">
                        {post.title}
                      </p>
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="px-2 py-0.5 bg-indigo-950/80 border border-indigo-800/60 rounded text-[9px] font-bold text-indigo-300 break-words max-w-full">
                          {post.sector || 'Administration'}
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 truncate max-w-full">
                          /{post.slug}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        {post.poster?.avatar ? (
                          <img src={resolveMediaUrl(post.poster.avatar)} alt="Poster" className="w-5 h-5 rounded-full object-cover border border-indigo-500/40 shrink-0" />
                        ) : (
                          <HiUserCircle className="w-5 h-5 text-indigo-400 shrink-0" />
                        )}
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="font-bold text-white text-[11px] truncate">
                            {post.poster?.name || 'Municipal Admin'}
                          </span>
                          <span className="text-[9px] text-slate-400 truncate">
                            {post.poster?.role || 'Official Publisher'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-semibold text-[10px] rounded-lg capitalize break-words">
                        {post.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold capitalize border ${post.priority === 'urgent'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-sm shadow-rose-500/10'
                        : post.priority === 'featured'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-sm shadow-amber-500/10'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700/80'
                        }`}>
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${post.priority === 'urgent' ? 'bg-rose-400 animate-pulse' : post.priority === 'featured' ? 'bg-amber-400' : 'bg-slate-400'
                          }`}></span>
                        {post.priority}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-slate-400 text-[10px] font-mono break-words">
                      <div className="flex items-center gap-1">
                        <HiClock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        {canPinNotice && !post.isRepost && (
                          <button
                            type="button"
                            onClick={() => handleTogglePin(post)}
                            className={`p-2 border rounded-xl transition cursor-pointer shadow-sm active:scale-95 ${
                              post.isPinned
                                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                                : 'bg-slate-950 hover:bg-amber-500/15 text-slate-300 hover:text-amber-300 border-slate-800'
                            }`}
                            title={post.isPinned ? 'Unpin Notice' : 'Pin Notice to Top'}
                          >
                            {post.isPinned ? (
                            <PinOff className="w-4 h-4" />
                          ) : (
                            <Pin className="w-4 h-4 -rotate-12" />
                          )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(post)}
                          className="p-2 bg-slate-950 hover:bg-indigo-600/20 text-slate-300 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/40 rounded-xl transition cursor-pointer shadow-sm active:scale-95"
                          title="Edit Post Content"
                        >
                          <HiPencilSquare className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => openDeleteModal(post)}
                          className="p-2 bg-slate-950 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 border border-slate-800 hover:border-rose-500/40 rounded-xl transition cursor-pointer shadow-sm active:scale-95"
                          title="Delete Post"
                        >
                          <HiTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
              ))}
            </tbody>
          </table>
        )}
      />

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-6 w-full max-w-md shadow-2xl space-y-5 my-auto max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <span className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl shrink-0">
                  <HiExclamationTriangle className="w-6 h-6" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-white font-bold text-base">Confirm Deletion</h3>
                  <p className="text-xs text-slate-400">This action is permanent and cannot be undone.</p>
                </div>
              </div>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition cursor-pointer shrink-0"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 leading-relaxed break-words">
              Are you sure you want to remove <strong className="text-white">"{postToDelete?.title}"</strong> from the municipal database? All attached media will be unlinked.
            </p>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeletePost}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/20 transition cursor-pointer active:scale-95 text-center"
              >
                Yes, Delete Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT MODAL --- */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 w-full max-w-2xl shadow-2xl space-y-5 my-auto max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <span className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
                  <HiSparkles className="w-6 h-6" />
                </span>
                <div>
                  <h3 className="text-white font-bold text-base">Edit Municipal Post</h3>
                  <p className="text-xs text-slate-400">Update content, sector department, and attributes.</p>
                </div>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePost} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Post Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <HiBuildingOffice2 className="w-3.5 h-3.5 text-indigo-400" />
                    Publishing Sector
                  </label>
                  <select
                    value={editForm.sector}
                    onChange={(e) => setEditForm({ ...editForm, sector: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer font-medium"
                  >
                    <option value="Administration"> Administration</option>
                    <option value="IT & Digital Transformation">IT & Digital Transformation</option>
                    <option value="Infrastructure & Urban Planning"> Infrastructure & Urban Planning</option>
                    <option value="Health & Sanitation"> Health & Sanitation</option>
                    <option value="Education & Youth"> Education & Youth</option>
                    <option value="Trade & Industry">Trade & Industry</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
                  >
                    <option value="announcement"> Announcement</option>
                    <option value="infrastructure"> Infrastructure</option>
                    <option value="bureau">Bureau</option>
                    <option value="community"> Community</option>
                    <option value="technology">IT & Digital</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Priority Level</label>
                  <select
                    value={editForm.priority}
                    onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
                  >
                    <option value="standard"> Standard</option>
                    <option value="urgent"> Urgent</option>
                    <option value="featured"> Featured</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tags</label>
                  <input
                    type="text"
                    value={editForm.tags}
                    onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                    placeholder="water, roads, notice"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Attachment Media
                </label>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  {editMediaPreview && (
                    <div className="w-16 h-12 rounded-lg bg-slate-900 border border-slate-800 overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {editingPost?.mediaType === 'video' || (editMediaFile && editMediaFile.type?.startsWith('video')) ? (
                        <div className="flex flex-col items-center justify-center text-violet-400">
                          <HiVideoCamera className="w-6 h-6" />
                          <span className="text-[7px] font-black uppercase">Video</span>
                        </div>
                      ) : (
                        <img src={editMediaPreview} alt="Preview" className="w-full h-full object-cover" />
                      )}
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleMediaFileChange}
                    className="w-full text-slate-400 text-xs cursor-pointer file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Caption</label>
                <input
                  type="text"
                  value={editForm.caption}
                  onChange={(e) => setEditForm({ ...editForm, caption: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Content Body</label>
                <textarea
                  rows="4"
                  value={editForm.content}
                  onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                ></textarea>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  data-saving={editLoading ? 'true' : undefined}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed active:scale-95 text-center"
                >
                  {editLoading ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ManagPost;