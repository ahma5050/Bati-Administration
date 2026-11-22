import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Box from '@mui/material/Box';
import { BarChart } from '@mui/x-charts/BarChart';
import {
  HiUsers,
  HiDocumentText,
  HiBuildingOffice2,
  HiHeart,
  HiChatBubbleOvalLeftEllipsis,
  HiArrowRight,
  HiSparkles,
  HiEye,
  HiFire,
  HiTrash,
  HiClock,
  HiCalendar,
  HiExclamationTriangle,
  HiXMark,
  HiChartBar,
  HiCheckCircle
} from 'react-icons/hi2';

const Dash = () => {
  const navigate = useNavigate();
  const { currentUser } = useSelector((state) => state.user || {});
  const currentUserId = currentUser?._id;
  const currentUserRole = currentUser?.role || 'user';
  const isSuperAdmin = currentUserRole === 'superadmin';
  const isAdmin = currentUserRole === 'admin';
  const userSector = currentUser?.sector || 'Office of the Mayor (Kentiba Office)';

  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    totalPosts: 0,
    sectorPosts: 0,
    totalSectors: 20,
    activeSessions: 1,
    totalLikes: 0,
    totalDislikes: 0,
    totalComments: 0,
    totalCommentLikes: 0,
    totalShares: 0,
    totalActiveStories: 0,
    totalStoryViews: 0,
    totalStoryLikes: 0,
    storiesListStats: [],
    sectorsList: [],
    recentPosts: [],
    loading: true
  });

  // Filters & Modal States
  const [storyTimeFilter, setStoryTimeFilter] = useState('24h');
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [storyToDelete, setStoryToDelete] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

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

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'Just now';
    const now = new Date();
    const past = new Date(dateString);
    const diffSec = Math.floor((now - past) / 1000);

    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay}d ago`;
  };

  const getStoryMediaList = (story) => {
    if (!story) return [];
    if (Array.isArray(story.mediaUrls) && story.mediaUrls.length > 0) return story.mediaUrls;
    if (story.mediaUrl) return [story.mediaUrl];
    return [];
  };

  const fetchAllMetrics = async () => {
    try {
      setMetrics((prev) => ({ ...prev, loading: true }));

      const usersPromise = fetch('/baseApi/UserRouter/getusers', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);

      const postsPromise = fetch('/baseApi/PostRouter/getall', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);

      const sectorsPromise = fetch('/baseApi/SectorRouter/getsectors', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);

      const storyStatsPromise = fetch('/baseApi/PostRouter/stories/stats', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);

      const [usersData, postsData, sectorsData, storyStatsData] = await Promise.all([
        usersPromise,
        postsPromise,
        sectorsPromise,
        storyStatsPromise
      ]);

      const usersList = usersData?.users || [];
      const postsList = postsData?.posts || [];
      const rawSectors = sectorsData?.sectors || [];

      const activeStoriesCount = storyStatsData?.totalActiveStories || 0;
      const totalStoryViews = storyStatsData?.totalStoryViews || 0;
      const totalStoryLikes = storyStatsData?.totalStoryLikes || 0;
      const storiesListStats = storyStatsData?.stories || [];

      let calculatedLikes = 0;
      let calculatedDislikes = 0;
      let calculatedComments = 0;
      let calculatedCommentLikes = 0;
      let calculatedShares = 0;

      postsList.forEach((post) => {
        if (Array.isArray(post.likes)) calculatedLikes += post.likes.length;
        if (Array.isArray(post.dislikes)) calculatedDislikes += post.dislikes.length;
        if (Array.isArray(post.comments)) {
          calculatedComments += post.comments.length;
          post.comments.forEach((comment) => {
            if (Array.isArray(comment.likes)) {
              calculatedCommentLikes += comment.likes.length;
            } else if (typeof comment.likesCount === 'number') {
              calculatedCommentLikes += comment.likesCount;
            }
          });
        }
        if (post.sharesCount) calculatedShares += post.sharesCount;
      });

      const mySectorPosts =
        isAdmin && currentUser?.sector
          ? postsList.filter((p) => p.sector === currentUser.sector)
          : postsList;

      setMetrics({
        totalUsers: usersList.length > 0 ? usersList.length : 1,
        totalPosts: postsList.length,
        sectorPosts: mySectorPosts.length,
        totalSectors: rawSectors.length > 0 ? rawSectors.length : 20,
        activeSessions: 1,
        totalLikes: calculatedLikes,
        totalDislikes: calculatedDislikes,
        totalComments: calculatedComments,
        totalCommentLikes: calculatedCommentLikes,
        totalShares: calculatedShares,
        totalActiveStories: activeStoriesCount,
        totalStoryViews,
        totalStoryLikes,
        storiesListStats,
        sectorsList: rawSectors,
        recentPosts: mySectorPosts.slice(0, 5),
        loading: false
      });
    } catch (err) {
      console.error('Failed to load database metrics:', err);
      setMetrics((prev) => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    fetchAllMetrics();
  }, [currentUser, isAdmin]);

  // Confirmed Delete Story Execution
  const confirmDeleteStory = async () => {
    if (!storyToDelete) return;

    try {
      const res = await fetch(`/baseApi/PostRouter/stories/delete/${storyToDelete._id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (res.ok) {
        setMetrics((prev) => ({
          ...prev,
          storiesListStats: prev.storiesListStats.filter((s) => s._id !== storyToDelete._id),
          totalActiveStories: Math.max(0, prev.totalActiveStories - 1)
        }));
        showToast('Story removed successfully.');
      } else {
        showToast('Failed to delete story.');
      }
    } catch (err) {
      console.error('Delete story error:', err);
    } finally {
      setStoryToDelete(null);
    }
  };

  // Filter stories based on time window and specific date
  const filteredStoriesList = useMemo(() => {
    let list = metrics.storiesListStats;

    if (storyTimeFilter !== 'all') {
      const now = new Date();
      const hoursLimit = storyTimeFilter === '6h' ? 6 : storyTimeFilter === '12h' ? 12 : 24;
      list = list.filter((st) => {
        if (!st.createdAt) return true;
        const createdTime = new Date(st.createdAt);
        const diffHours = (now - createdTime) / (1000 * 60 * 60);
        return diffHours <= hoursLimit;
      });
    }

    if (selectedDateFilter) {
      list = list.filter((st) => {
        if (!st.createdAt) return false;
        const storyDateStr = new Date(st.createdAt).toISOString().split('T')[0];
        return storyDateStr === selectedDateFilter;
      });
    }

    return list;
  }, [metrics.storiesListStats, storyTimeFilter, selectedDateFilter]);

  // Multi-Dimensional Derived Measurements
  const measurements = useMemo(() => {
    const postCount = Math.max(1, isSuperAdmin ? metrics.totalPosts : metrics.sectorPosts);
    const totalReactions = metrics.totalLikes + metrics.totalDislikes;
    const totalInteractions =
      metrics.totalLikes +
      metrics.totalDislikes +
      metrics.totalComments +
      metrics.totalCommentLikes +
      metrics.totalShares;

    const approvalRate =
      totalReactions > 0 ? Math.round((metrics.totalLikes / totalReactions) * 100) : 100;
    const avgLikesPerPost = (metrics.totalLikes / postCount).toFixed(1);
    const avgCommentsPerPost = (metrics.totalComments / postCount).toFixed(1);
    const avgCommentLikesPerComment =
      metrics.totalComments > 0
        ? (metrics.totalCommentLikes / metrics.totalComments).toFixed(1)
        : '0.0';
    const storyEngagementRate =
      metrics.totalStoryViews > 0
        ? Math.min(100, Math.round((metrics.totalStoryLikes / metrics.totalStoryViews) * 100))
        : 0;

    return {
      totalInteractions,
      approvalRate,
      avgLikesPerPost,
      avgCommentsPerPost,
      avgCommentLikesPerComment,
      storyEngagementRate
    };
  }, [metrics, isSuperAdmin]);

  const targetCapacity = 50;
  const systemYieldPercentage = Math.min(
    100,
    Math.round(((metrics.totalUsers || 1) / targetCapacity) * 100)
  );

  const dynamicCircleStyle = {
    background: `conic-gradient(#10b981 ${systemYieldPercentage}%, #6366f1 ${systemYieldPercentage}% 100%)`
  };

  return (
    <div className="w-full bg-slate-950 p-4 flex flex-col gap-5 text-white select-none pb-16 animate-fadeIn">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 bg-indigo-950/95 border border-indigo-500/40 text-indigo-200 rounded-2xl shadow-2xl text-xs font-semibold">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Confirmation Modal for Deleting Story */}
      {storyToDelete && (
        <div
          onClick={() => setStoryToDelete(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-center"
          >
            <div className="w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto text-xl">
              <HiExclamationTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Delete Flash Story?</h3>
              <p className="text-xs text-slate-400">
                Are you sure you want to remove{' '}
                <span className="text-white font-semibold">"{storyToDelete.title}"</span>? This
                action cannot be undone.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStoryToDelete(null)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteStory}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. Header Hero Bar */}
      <header className="bg-slate-900/90 border border-slate-800/80 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-2xl shadow-inner">
            {isSuperAdmin ? '🏛️' : '🏢'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md border border-indigo-500/20">
                {isSuperAdmin ? 'Kentiba Executive Terminal' : 'Sector Terminal'}
              </span>
              <span className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                System Operational
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-black text-white mt-0.5">
              {isSuperAdmin
                ? 'Welcome back, Kentiba • Mayor Executive Office'
                : `Welcome, ${currentUser?.userName || 'Manager'} • ${userSector}`}
            </h1>
            <p className="text-xs text-slate-400">
              {isSuperAdmin
                ? 'Municipal Oversight across all 20 Bati City Administration Sectors & Public Services.'
                : 'Dedicated administrative terminal for publishing bulletins and moderating citizen interactions.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/dashboard?tab=create-post')}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/30 cursor-pointer"
          >
            <span>+ Publish Bulletin</span>
          </button>
        </div>
      </header>

      {/* 2. Top Metric Cards (Including Comment Likes & Multi-Dimensional Measurements) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div
          onClick={() => isSuperAdmin && navigate('/dashboard?tab=users')}
          className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800/80 rounded-2xl p-4 cursor-pointer hover:border-indigo-500/60 transition-all duration-300 relative overflow-hidden shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>{isSuperAdmin ? 'Registered Citizens' : 'City Accounts'}</span>
            <HiUsers className="w-5 h-5 text-indigo-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : metrics.totalUsers}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1">Verified civic accounts</p>
        </div>

        <div
          onClick={() => navigate('/dashboard?tab=posts')}
          className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/40 border border-slate-800/80 rounded-2xl p-4 cursor-pointer hover:border-blue-500/60 transition-all duration-300 relative overflow-hidden shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>{isSuperAdmin ? 'Total Bulletins' : 'Sector Bulletins'}</span>
            <HiDocumentText className="w-5 h-5 text-blue-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : isSuperAdmin ? metrics.totalPosts : metrics.sectorPosts}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1">
            Avg {measurements.avgLikesPerPost} likes/post
          </p>
        </div>

        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/40 border border-slate-800/80 rounded-2xl p-4 relative overflow-hidden shadow-xl"
         onClick={() => isSuperAdmin && navigate('/dashboard?tab=Storys')}>
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Active 24h Stories</span>
            <HiFire className="w-5 h-5 text-amber-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : metrics.totalActiveStories}
          </h2>
          <p className="text-[11px] text-amber-400/80 mt-1">
            {metrics.totalStoryViews} Views • {metrics.totalStoryLikes} Likes
          </p>
        </div>

        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-pink-950/40 border border-slate-800/80 rounded-2xl p-4 relative overflow-hidden shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Comment Likes</span>
            <HiChatBubbleOvalLeftEllipsis className="w-5 h-5 text-pink-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : metrics.totalCommentLikes}
          </h2>
          <p className="text-[11px] text-pink-300/80 mt-1">
            {measurements.avgCommentLikesPerComment} / comment • {metrics.totalComments} total
          </p>
        </div>

        <div
          onClick={() => isSuperAdmin && navigate('/dashboard?tab=CreatSectore')}
          className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800/80 rounded-2xl p-4 cursor-pointer hover:border-emerald-500/60 transition-all duration-300 relative overflow-hidden shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>{isSuperAdmin ? 'Municipal Sectors' : 'My Jurisdiction'}</span>
            <HiBuildingOffice2 className="w-5 h-5 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {isSuperAdmin ? `${metrics.totalSectors} Active` : '1 Sector'}
          </h2>
          <p className="text-[11px] text-emerald-400/80 mt-1 truncate">
            {isSuperAdmin ? '20 Bureau Divisions' : userSector}
          </p>
        </div>

        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/40 border border-slate-800/80 rounded-2xl p-4 relative overflow-hidden shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Total Interactions</span>
            <HiHeart className="w-5 h-5 text-rose-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : measurements.totalInteractions}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1">
            {measurements.approvalRate}% post approval
          </p>
        </div>
      </div>

      {/* 3. Visual Analytics, Multi-Dimensional Measurements & Capacity Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HiSparkles className="text-indigo-400 w-4 h-4" />
                {isSuperAdmin
                  ? 'Civic Engagement & Comment Dynamics'
                  : 'My Sector Engagement Dynamics'}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Post reactions, comments, comment likes & shares across bulletins
              </p>
            </div>
            <button
              onClick={() => navigate('/dashboard?tab=posts')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold cursor-pointer"
            >
              View All &rarr;
            </button>
          </div>

          <Box className="w-full h-64 pt-2">
            <BarChart
              series={[
                {
                  data: [
                    metrics.totalLikes,
                    metrics.totalDislikes,
                    metrics.totalComments,
                    metrics.totalCommentLikes,
                    metrics.totalShares
                  ],
                  color: '#6366f1'
                }
              ]}
              xAxis={[
                {
                  scaleType: 'band',
                  data: ['Post Likes', 'Dislikes', 'Comments', 'Comment Likes', 'Shares'],
                  tickLabelStyle: { fill: '#94a3b8', fontSize: 11 }
                }
              ]}
              yAxis={[{ tickLabelStyle: { fill: '#94a3b8', fontSize: 11 } }]}
              margin={{ top: 10, bottom: 25, left: 38, right: 12 }}
            />
          </Box>

          {/* Multi-Dimensional Measurement Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800/80">
            <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">
                Approval Index
              </span>
              <span className="text-sm font-black font-mono text-emerald-400 mt-0.5 block">
                {measurements.approvalRate}%
              </span>
            </div>
            <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">
                Comments / Post
              </span>
              <span className="text-sm font-black font-mono text-indigo-300 mt-0.5 block">
                {measurements.avgCommentsPerPost}
              </span>
            </div>
            <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">
                Likes / Comment
              </span>
              <span className="text-sm font-black font-mono text-pink-300 mt-0.5 block">
                {measurements.avgCommentLikesPerComment}
              </span>
            </div>
            <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">
                Story Like Rate
              </span>
              <span className="text-sm font-black font-mono text-amber-300 mt-0.5 block">
                {measurements.storyEngagementRate}%
              </span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <HiChartBar className="w-4 h-4 text-emerald-400" />
              Bati Portal Utilization
            </h3>
            <p className="text-xs text-slate-400 font-mono">Civic infrastructure target</p>
          </div>

          <div className="flex flex-col items-center justify-center py-3">
            <div
              className="relative w-36 h-36 rounded-full flex items-center justify-center p-3 shadow-inner"
              style={dynamicCircleStyle}
            >
              <div className="w-28 h-28 bg-slate-950 rounded-full flex flex-col items-center justify-center shadow-lg">
                <span className="text-2xl font-black text-white font-mono">
                  {systemYieldPercentage}%
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">Yield</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Target Benchmark:</span>
              <span className="text-white font-mono font-bold">50 Active Citizens</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Current Status:</span>
              <span className="text-emerald-400 font-mono font-bold">
                {metrics.totalUsers} Registered
              </span>
            </div>
            <div className="flex justify-between text-slate-400 pt-1.5 border-t border-slate-900">
              <span className="flex items-center gap-1">
                <HiCheckCircle className="w-3.5 h-3.5 text-pink-400" />
                Comment Likes:
              </span>
              <span className="text-pink-300 font-mono font-bold">
                {metrics.totalCommentLikes}
              </span>
            </div>
          </div>
        </div>
      </div>



      {/* 6. Quick Administrative Actions Footer */}
      <footer className="bg-slate-900 border border-slate-800/80 p-3 rounded-2xl shadow-lg">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => navigate('/dashboard?tab=create-post')}
            className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
          >
            <span>+ Create Bulletin</span>
            <HiArrowRight className="w-3.5 h-3.5 text-indigo-400" />
          </button>

          <button
            onClick={() => navigate('/dashboard?tab=posts')}
            className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
          >
            <span>Manage Bulletins</span>
            <HiArrowRight className="w-3.5 h-3.5 text-blue-400" />
          </button>

          {isSuperAdmin && (
            <>
              <button
                onClick={() => navigate('/dashboard?tab=CreatSectore')}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
              >
                <span>20 Sectors Registry</span>
                <HiArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </button>

              <button
                onClick={() => navigate('/dashboard?tab=users')}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
              >
                <span>Appoint Roles</span>
                <HiArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </>
          )}
        </div>
      </footer>  
    </div>
  );
};

export default Dash;