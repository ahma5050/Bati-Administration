import { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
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

import { DEFAULT_20_SECTORS } from '@/lib/sectors';

const ManagPost = () => {
  // 🌟 Pull authenticated user from Redux store
  const { currentUser } = useSelector((state) => state.user);
  const currentUserId = currentUser?._id;
  const isSuperAdmin = currentUser?.isSuperAdmin || currentUser?.role === 'superadmin';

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

      const res = await fetch('/baseApi/PostRouter/getall');
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to fetch municipal posts.');
      }

      const allPosts = data.posts || data;

      // 🌟 Role-based restriction: Super Admin sees all posts; Regular Admin sees only their own posts
      if (isSuperAdmin) {
        setPosts(allPosts);
      } else {
        setPosts(allPosts.filter((p) => String(p.userId) === String(currentUserId)));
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

  // Confirm Delete Action
  const handleDeletePost = async () => {
    if (!postToDelete) return;

    try {
      const res = await fetch(`/baseApi/PostRouter/delete/${postToDelete._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to delete post.');
      }

      setPosts(posts.filter((p) => p._id !== postToDelete._id));
      setShowDeleteModal(false);
      setPostToDelete(null);
      setSuccessMessage('Municipal post permanently deleted.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setErrorMessage(err.message);
      setShowDeleteModal(false);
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
    setEditMediaPreview(post.mediaUrl ? `/${post.mediaUrl}` : null);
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

  return (
    <div className="p-4 md:p-8 w-full max-w-7xl mx-auto space-y-6 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/80 p-6 md:p-8 border border-slate-800/80 shadow-2xl backdrop-blur-2xl">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold tracking-wide uppercase">

              <span>Municipal Communication Hub</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              {isSuperAdmin ? 'Super Admin: Manage All Portal Posts' : 'Manage My Department Posts'}
            </h1>
            <p className="text-xs md:text-sm text-slate-400 max-w-xl leading-relaxed">
              {isSuperAdmin
                ? 'Viewing and maintaining all departmental posts and emergency broadcasts across Bati Municipality.'
                : 'Maintain your official departmental posts and sector updates.'}
            </p>
          </div>

          <button
            type="button"
            onClick={fetchPosts}
            className="self-start md:self-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold transition shadow-lg shadow-indigo-600/25 flex items-center gap-2 cursor-pointer border border-indigo-400/20 active:scale-95"
          >
            <HiArrowPath className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Content</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs font-semibold shadow-xl backdrop-blur-lg animate-fadeIn">

          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs font-semibold shadow-xl backdrop-blur-lg animate-fadeIn">

          <span>{errorMessage}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-xl flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-72">

          <input
            type="text"
            placeholder="Search title, content, or publisher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-400">

            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-medium max-w-xs truncate"
            >
              <option value="all" className="bg-slate-900">All Sectors</option>
              {availableSectors.map((sec) => (
                <option key={sec._id || sec.code || sec.name} value={sec.name} className="bg-slate-900">
                  {sec.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-400">

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-medium"
            >
              <option value="all" className="bg-slate-900">All Categories</option>
              <option value="announcement" className="bg-slate-900">Announcement</option>
              <option value="infrastructure" className="bg-slate-900"> Infrastructure</option>
              <option value="bureau" className="bg-slate-900"> Bureau</option>
              <option value="community" className="bg-slate-900"> Community</option>
              <option value="technology" className="bg-slate-900"> IT & Digital</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-400">

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-medium"
            >
              <option value="all" className="bg-slate-900">All Priorities</option>
              <option value="standard" className="bg-slate-900">Standard</option>
              <option value="urgent" className="bg-slate-900">Urgent</option>
              <option value="featured" className="bg-slate-900">Featured</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Table Container */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 space-y-3">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20"></div>
              <div className="absolute inset-0 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-xs text-slate-400 font-medium tracking-wide">Syncing records with server...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 space-y-3 text-center">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-slate-600">

            </div>
            <h3 className="text-sm font-bold text-slate-200">No Matching Posts Found</h3>
            <p className="text-xs text-slate-500 max-w-sm">
              Try updating your search terms or clearing your sector/category filters to view published content.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/90 border-b border-slate-800/80 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  <th className="py-4 px-4">Preview</th>
                  <th className="py-4 px-4">Post & Sector Info</th>
                  <th className="py-4 px-4">Publisher Details</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Priority Level</th>
                  <th className="py-4 px-4">Date</th>
                  <th className="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {filteredPosts.map((post) => (
                  <tr
                    key={post._id}
                    className="hover:bg-slate-950/40 transition-colors group"
                  >
                    <td className="py-4 px-4">
                      <div className="relative w-14 h-12 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center group-hover:border-indigo-500/40 transition">
                        {post.mediaUrl ? (
                          post.mediaType === 'video' ? (
                            <div className="flex flex-col items-center justify-center text-violet-400">
                              <HiVideoCamera className="w-5 h-5" />
                              <span className="text-[8px] font-black uppercase mt-0.5">Video</span>
                            </div>
                          ) : (
                            <img
                              src={`/${post.mediaUrl}`}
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

                    <td className="py-4 px-4 space-y-1 max-w-xs">
                      <p className="font-bold text-white text-xs truncate group-hover:text-indigo-300 transition">
                        {post.title}
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 bg-indigo-950/80 border border-indigo-800/60 rounded text-[9px] font-bold text-indigo-300">
                          {post.sector || 'Administration'}
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                          /{post.slug}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        {post.poster?.avatar ? (
                          <img src={post.poster.avatar} alt="Poster" className="w-6 h-6 rounded-full object-cover border border-indigo-500/40 flex-shrink-0" />
                        ) : (
                          <HiUserCircle className="w-6 h-6 text-indigo-400 flex-shrink-0" />
                        )}
                        <div className="flex flex-col">
                          <span className="font-bold text-white text-[11px] truncate max-w-[120px]">
                            {post.poster?.name || 'Municipal Admin'}
                          </span>
                          <span className="text-[9px] text-slate-400 truncate max-w-[120px]">
                            {post.poster?.role || 'Official Publisher'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-semibold text-[11px] rounded-lg capitalize">
                        {post.category}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize border ${post.priority === 'urgent'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-sm shadow-rose-500/10'
                        : post.priority === 'featured'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-sm shadow-amber-500/10'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700/80'
                        }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${post.priority === 'urgent' ? 'bg-rose-400 animate-pulse' : post.priority === 'featured' ? 'bg-amber-400' : 'bg-slate-400'
                          }`}></span>
                        {post.priority}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-slate-400 text-[11px] font-mono whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <HiClock className="w-3.5 h-3.5 text-slate-500" />
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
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
          </div>
        )}
      </div>

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl">
                  <HiExclamationTriangle className="w-6 h-6" />
                </span>
                <div>
                  <h3 className="text-white font-bold text-base">Confirm Deletion</h3>
                  <p className="text-xs text-slate-400">This action is permanent and cannot be undone.</p>
                </div>
              </div>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 leading-relaxed">
              Are you sure you want to remove <strong className="text-white">"{postToDelete?.title}"</strong> from the municipal database? All attached media will be unlinked.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeletePost}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/20 transition cursor-pointer active:scale-95"
              >
                Yes, Delete Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT MODAL --- */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 w-full max-w-2xl shadow-2xl space-y-6 my-8">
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

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition cursor-pointer disabled:opacity-50 active:scale-95"
                >
                  {editLoading ? 'Saving Changes...' : 'Save Changes'}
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