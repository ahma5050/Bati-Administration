import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Box from '@mui/material/Box';
import { BarChart } from '@mui/x-charts/BarChart';
import { LineChart } from '@mui/x-charts/LineChart';
import { PieChart } from '@mui/x-charts/PieChart';
import {
  HiUsers,
  HiDocumentText,
  HiBuildingOffice2,
  HiHeart,
  HiChatBubbleOvalLeftEllipsis,
  HiChatBubbleLeftRight,
  HiArrowRight,
  HiFire,
  HiExclamationTriangle,
  HiChartBar,
  HiCheckCircle,
  HiArrowPath
} from 'react-icons/hi2';

const GRAPH_TABS = [
  { id: 'engagement', label: 'Civic Engagement', chartType: 'Horizontal Bar' },
  { id: 'chat', label: 'Chat & Messaging', chartType: 'Line Graph' },
  { id: 'stories', label: 'Stories & Media', chartType: 'Donut Chart' },
  { id: 'sectors', label: 'Sectors & Reach', chartType: 'Vertical Bar' }
];

const Dash = () => {
  const navigate = useNavigate();
  const { currentUser } = useSelector((state) => state.user || {});
  const currentUserId = currentUser?._id || currentUser?.id;
  const currentUserRole = currentUser?.role || 'user';
  const isSuperAdmin = currentUserRole === 'superadmin';
  const isAdmin = currentUserRole === 'admin';
  const userSector = currentUser?.sector || 'Office of the Mayor (Kentiba Office)';

  const [activeGraphTab, setActiveGraphTab] = useState('engagement');
  const [usingChatStatsFallback, setUsingChatStatsFallback] = useState(false);
  const inFlightRef = useRef(false);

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
    totalConversations: 0,
    totalChatMessages: 0,
    unreadChatMessages: 0,
    mediaChatMessages: 0,
    storiesListStats: [],
    sectorsList: [],
    recentPosts: [],
    loading: true
  });

  const [storyToDelete, setStoryToDelete] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  const fetchAllMetrics = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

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

      const storyStatsPromise = fetch('/baseApi/PostRouter/stories/stats', {
        credentials: 'include'
      })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);

      const chatStatsPromise = fetch(
        `/baseApi/ChatRouter/stats${currentUserId ? `?userId=${encodeURIComponent(currentUserId)}` : ''
        }`,
        { credentials: 'include' }
      )
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);

      const chatConvsPromise = currentUserId
        ? fetch(`/baseApi/ChatRouter/conversations?userId=${encodeURIComponent(currentUserId)}`, {
          credentials: 'include'
        })
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null)
        : Promise.resolve(null);

      const [
        usersData,
        postsData,
        sectorsData,
        storyStatsData,
        chatStatsData,
        chatConvsData
      ] = await Promise.all([
        usersPromise,
        postsPromise,
        sectorsPromise,
        storyStatsPromise,
        chatStatsPromise,
        chatConvsPromise
      ]);

      const usersList = usersData?.users || [];
      const postsList = postsData?.posts || [];
      const rawSectors = sectorsData?.sectors || [];
      const convsList = Array.isArray(chatConvsData?.conversations)
        ? chatConvsData.conversations
        : [];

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

      const derivedUnread = convsList.reduce((sum, c) => {
        if (typeof c.unreadCount === 'number') return sum + Math.max(0, c.unreadCount);
        if (currentUserId && c.unreadCounts && typeof c.unreadCounts === 'object') {
          return sum + Math.max(0, Number(c.unreadCounts[String(currentUserId)] || 0));
        }
        return sum;
      }, 0);

      const derivedMediaChats = convsList.reduce((sum, c) => {
        const mType = c.lastMessage?.messageType;
        return mType && mType !== 'text' ? sum + 1 : sum;
      }, 0);

      const hasLiveStats = Boolean(chatStatsData && chatStatsData.success !== false);
      setUsingChatStatsFallback(!hasLiveStats);

      const totalConversations =
        typeof chatStatsData?.totalConversations === 'number'
          ? chatStatsData.totalConversations
          : convsList.length;

      const totalChatMessages =
        typeof chatStatsData?.totalMessages === 'number'
          ? chatStatsData.totalMessages
          : convsList.reduce(
            (sum, c) =>
              sum +
              (typeof c.messageCount === 'number'
                ? c.messageCount
                : c.lastMessage
                  ? 1
                  : 0),
            0
          );

      const unreadChatMessages =
        typeof chatStatsData?.unreadMessages === 'number'
          ? chatStatsData.unreadMessages
          : derivedUnread;

      const mediaChatMessages =
        typeof chatStatsData?.mediaMessages === 'number'
          ? chatStatsData.mediaMessages
          : derivedMediaChats;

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
        totalConversations,
        totalChatMessages,
        unreadChatMessages,
        mediaChatMessages,
        storiesListStats,
        sectorsList: rawSectors,
        recentPosts: mySectorPosts.slice(0, 5),
        loading: false
      });
    } catch (err) {
      console.error('Failed to load database metrics:', err);
      setUsingChatStatsFallback(true);
      setMetrics((prev) => ({ ...prev, loading: false }));
    } finally {
      inFlightRef.current = false;
    }
  }, [currentUserId, isAdmin, currentUser?.sector]);

  useEffect(() => {
    fetchAllMetrics();
  }, [fetchAllMetrics]);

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
    const avgMsgsPerChat =
      metrics.totalConversations > 0
        ? (metrics.totalChatMessages / metrics.totalConversations).toFixed(1)
        : '0.0';

    return {
      totalInteractions,
      approvalRate,
      avgLikesPerPost,
      avgCommentsPerPost,
      avgCommentLikesPerComment,
      storyEngagementRate,
      avgMsgsPerChat
    };
  }, [metrics, isSuperAdmin]);

  const activeGraphConfig = useMemo(() => {
    switch (activeGraphTab) {
      case 'chat':
        return {
          kind: 'line',
          badge: 'Line Graph',
          title: 'Chat & Direct Messaging Trend',
          subtitle: 'Line progression across active threads, messages, unread backlog & media chats',
          color: '#38bdf8',
          labels: ['Active Chats', 'Total Messages', 'Unread Chats', 'Media Chats'],
          values: [
            metrics.totalConversations,
            metrics.totalChatMessages,
            metrics.unreadChatMessages,
            metrics.mediaChatMessages
          ],
          strip: [
            { label: 'Active Chats', value: metrics.totalConversations, tone: 'text-sky-400' },
            { label: 'Total Messages', value: metrics.totalChatMessages, tone: 'text-indigo-300' },
            { label: 'Unread Chats', value: metrics.unreadChatMessages, tone: 'text-amber-300' },
            { label: 'Msgs / Chat', value: measurements.avgMsgsPerChat, tone: 'text-emerald-400' }
          ]
        };
      case 'stories': {
        const bulletinCount = isSuperAdmin ? metrics.totalPosts : metrics.sectorPosts;
        return {
          kind: 'pie',
          badge: 'Donut Chart',
          title: '24h Flash Stories & Media Share',
          subtitle: 'Proportional breakdown of active stories, views, likes & bulletins',
          color: '#f59e0b',
          pieData: [
            { id: 0, value: metrics.totalActiveStories, label: 'Active Stories', color: '#f59e0b' },
            { id: 1, value: metrics.totalStoryViews, label: 'Story Views', color: '#38bdf8' },
            { id: 2, value: metrics.totalStoryLikes, label: 'Story Likes', color: '#ec4899' },
            { id: 3, value: bulletinCount, label: 'Bulletins', color: '#6366f1' }
          ],
          strip: [
            { label: 'Active Stories', value: metrics.totalActiveStories, tone: 'text-amber-400' },
            { label: 'Story Views', value: metrics.totalStoryViews, tone: 'text-sky-300' },
            { label: 'Story Likes', value: metrics.totalStoryLikes, tone: 'text-pink-300' },
            {
              label: 'Story Like Rate',
              value: `${measurements.storyEngagementRate}%`,
              tone: 'text-emerald-400'
            }
          ]
        };
      }
      case 'sectors': {
        const bulletinCount = isSuperAdmin ? metrics.totalPosts : metrics.sectorPosts;
        return {
          kind: 'vertical-bar',
          badge: 'Vertical Bar',
          title: 'Sectors, Users & Content Distribution',
          subtitle: 'Vertical columns comparing registered citizens, sectors, bulletins & chats',
          color: '#10b981',
          labels: ['Citizens', 'Sectors', 'Bulletins', 'Chats'],
          values: [metrics.totalUsers, metrics.totalSectors, bulletinCount, metrics.totalConversations],
          strip: [
            { label: 'Citizens', value: metrics.totalUsers, tone: 'text-indigo-300' },
            { label: 'Sectors', value: metrics.totalSectors, tone: 'text-emerald-400' },
            { label: 'Bulletins', value: bulletinCount, tone: 'text-sky-300' },
            { label: 'Active Chats', value: metrics.totalConversations, tone: 'text-amber-300' }
          ]
        };
      }
      case 'engagement':
      default:
        return {
          kind: 'horizontal-bar',
          badge: 'Horizontal Bar',
          title: isSuperAdmin
            ? 'Civic Engagement & Comment Dynamics'
            : 'My Sector Engagement Dynamics',
          subtitle: 'Horizontal bars comparing post likes, dislikes, comments, comment likes & shares',
          color: '#6366f1',
          labels: ['Post Likes', 'Dislikes', 'Comments', 'Comment Likes', 'Shares'],
          values: [
            metrics.totalLikes,
            metrics.totalDislikes,
            metrics.totalComments,
            metrics.totalCommentLikes,
            metrics.totalShares
          ],
          strip: [
            {
              label: 'Approval Index',
              value: `${measurements.approvalRate}%`,
              tone: 'text-emerald-400'
            },
            {
              label: 'Comments / Post',
              value: measurements.avgCommentsPerPost,
              tone: 'text-indigo-300'
            },
            {
              label: 'Likes / Comment',
              value: measurements.avgCommentLikesPerComment,
              tone: 'text-pink-300'
            },
            {
              label: 'Story Like Rate',
              value: `${measurements.storyEngagementRate}%`,
              tone: 'text-amber-300'
            }
          ]
        };
    }
  }, [activeGraphTab, metrics, isSuperAdmin, measurements]);

  const targetCapacity = 50;
  const systemYieldPercentage = Math.min(
    100,
    Math.round(((metrics.totalUsers || 1) / targetCapacity) * 100)
  );

  const dynamicCircleStyle = {
    background: `conic-gradient(#10b981 ${systemYieldPercentage}%, #6366f1 ${systemYieldPercentage}% 100%)`
  };

  return (
    <div className="w-full bg-slate-950 p-4 flex flex-col gap-5 text-white select-none pb-16">
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 bg-indigo-950 border border-indigo-500/40 text-indigo-200 rounded-2xl shadow-2xl text-xs font-semibold">
          <span>{toastMessage}</span>
        </div>
      )}

      {storyToDelete && (
        <div
          onClick={() => setStoryToDelete(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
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
      <header className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-2xl">
            {isSuperAdmin ? '🏛️' : '🏢'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md border border-indigo-500/20">
                {isSuperAdmin ? 'Kentiba Executive Terminal' : 'Sector Terminal'}
              </span>
              <span className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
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
            type="button"
            onClick={() => navigate('/chat')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            <HiChatBubbleLeftRight className="w-4 h-4 text-sky-400" />
            <span>Open Chat</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard?tab=create-post')}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/30 cursor-pointer"
          >
            <span>+ Publish Bulletin</span>
          </button>
        </div>
      </header>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        <div
          onClick={() => isSuperAdmin && navigate('/dashboard?tab=users')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-indigo-500/60 transition-all shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>{isSuperAdmin ? 'Citizens' : 'Accounts'}</span>
            <HiUsers className="w-5 h-5 text-indigo-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : metrics.totalUsers}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1">Verified civic accounts</p>
        </div>

        <div
          onClick={() => navigate('/dashboard?tab=posts')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-blue-500/60 transition-all shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>{isSuperAdmin ? 'Bulletins' : 'Sector Posts'}</span>
            <HiDocumentText className="w-5 h-5 text-blue-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : isSuperAdmin ? metrics.totalPosts : metrics.sectorPosts}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1">
            Avg {measurements.avgLikesPerPost} likes/post
          </p>
        </div>

        <div
          onClick={() => navigate('/chat')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-sky-500/60 transition-all shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Chat Threads</span>
            <HiChatBubbleLeftRight className="w-5 h-5 text-sky-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : metrics.totalConversations}
          </h2>
          <p className="text-[11px] text-sky-300/80 mt-1">
            {metrics.totalChatMessages} msgs • {metrics.unreadChatMessages} unread
          </p>
        </div>

        <div
          onClick={() => isSuperAdmin && navigate('/dashboard?tab=Storys')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-amber-500/60 transition-all shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>24h Stories</span>
            <HiFire className="w-5 h-5 text-amber-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : metrics.totalActiveStories}
          </h2>
          <p className="text-[11px] text-amber-400/80 mt-1">
            {metrics.totalStoryViews} Views • {metrics.totalStoryLikes} Likes
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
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
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-emerald-500/60 transition-all shadow-xl"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>{isSuperAdmin ? 'Sectors' : 'Jurisdiction'}</span>
            <HiBuildingOffice2 className="w-5 h-5 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {isSuperAdmin ? `${metrics.totalSectors} Active` : '1 Sector'}
          </h2>
          <p className="text-[11px] text-emerald-400/80 mt-1 truncate">
            {isSuperAdmin ? '20 Bureau Divisions' : userSector}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Interactions</span>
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

      {/* 3. Multi-Chart Switcher Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col gap-3 border-b border-slate-800 pb-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <HiChartBar className="text-indigo-400 w-4 h-4 shrink-0" />
                    <span>{activeGraphConfig.title}</span>
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {activeGraphConfig.badge}
                  </span>
                  {activeGraphTab === 'chat' && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${usingChatStatsFallback
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        }`}
                    >
                      {usingChatStatsFallback ? 'Fallback Data' : 'Live /stats'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {activeGraphConfig.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={fetchAllMetrics}
                title="Refresh metrics"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold transition cursor-pointer shrink-0"
              >
                <HiArrowPath
                  className={`w-3.5 h-3.5 text-indigo-400 ${metrics.loading ? 'animate-spin' : ''
                    }`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>

            {/* Horizontal Switcher Buttons */}
            <div
              role="tablist"
              aria-label="Dashboard Graph Selector"
              className="flex items-center gap-2 overflow-x-auto pb-1"
            >
              {GRAPH_TABS.map((tab) => {
                const isSelected = activeGraphTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveGraphTab(tab.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${isSelected
                        ? 'bg-indigo-600 text-white border-indigo-400/50 shadow-lg shadow-indigo-600/30'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-100'
                      }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Distinct Chart Per Data Type */}
          <Box className="w-full h-72 pt-1 flex items-center justify-center">
            {activeGraphConfig.kind === 'horizontal-bar' && (
              <BarChart
                layout="horizontal"
                series={[
                  {
                    data: activeGraphConfig.values,
                    color: activeGraphConfig.color
                  }
                ]}
                yAxis={[
                  {
                    scaleType: 'band',
                    data: activeGraphConfig.labels,
                    width: 112,
                    tickLabelStyle: { fill: '#cbd5e1', fontSize: 11, fontWeight: 600 }
                  }
                ]}
                xAxis={[
                  {
                    tickLabelStyle: { fill: '#94a3b8', fontSize: 11 }
                  }
                ]}
                margin={{ top: 12, bottom: 28, left: 10, right: 20 }}
              />
            )}

            {activeGraphConfig.kind === 'line' && (
              <LineChart
                series={[
                  {
                    data: activeGraphConfig.values,
                    label: 'Chat Metrics',
                    color: activeGraphConfig.color,
                    area: true,
                    showMark: true
                  }
                ]}
                xAxis={[
                  {
                    scaleType: 'point',
                    data: activeGraphConfig.labels,
                    tickLabelStyle: { fill: '#cbd5e1', fontSize: 11, fontWeight: 600 }
                  }
                ]}
                yAxis={[
                  {
                    tickLabelStyle: { fill: '#94a3b8', fontSize: 11 }
                  }
                ]}
                grid={{ horizontal: true, vertical: true }}
                margin={{ top: 16, bottom: 28, left: 42, right: 20 }}
              />
            )}

            {activeGraphConfig.kind === 'pie' && (
              <PieChart
                series={[
                  {
                    data: activeGraphConfig.pieData,
                    innerRadius: 48,
                    outerRadius: 96,
                    paddingAngle: 4,
                    cornerRadius: 6
                  }
                ]}
                margin={{ top: 12, bottom: 12, left: 12, right: 12 }}
              />
            )}

            {activeGraphConfig.kind === 'vertical-bar' && (
              <BarChart
                layout="vertical"
                series={[
                  {
                    data: activeGraphConfig.values,
                    color: activeGraphConfig.color
                  }
                ]}
                xAxis={[
                  {
                    scaleType: 'band',
                    data: activeGraphConfig.labels,
                    tickLabelStyle: { fill: '#cbd5e1', fontSize: 11, fontWeight: 600 }
                  }
                ]}
                yAxis={[
                  {
                    tickLabelStyle: { fill: '#94a3b8', fontSize: 11 }
                  }
                ]}
                margin={{ top: 14, bottom: 28, left: 42, right: 16 }}
              />
            )}
          </Box>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800">
            {activeGraphConfig.strip.map((item) => (
              <div
                key={item.label}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3"
              >
                <span className="text-[10px] font-mono text-slate-400 uppercase block">
                  {item.label}
                </span>
                <span className={`text-sm font-black font-mono mt-0.5 block ${item.tone}`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <HiChartBar className="w-4 h-4 text-emerald-400" />
              Bati Portal Utilization
            </h3>
            <p className="text-xs text-slate-400 font-mono">Civic infrastructure target</p>
          </div>

          <div className="flex flex-col items-center justify-center py-3">
            <div
              className="relative w-36 h-36 rounded-full flex items-center justify-center p-3"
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

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs">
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
                <HiCheckCircle className="w-3.5 h-3.5 text-sky-400" />
                Chat Threads:
              </span>
              <span className="text-sky-300 font-mono font-bold">
                {metrics.totalConversations}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Quick Administrative Actions Footer */}
      <footer className="bg-slate-900 border border-slate-800 p-3 rounded-2xl shadow-lg">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard?tab=create-post')}
            className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
          >
            <span>+ Create Bulletin</span>
            <HiArrowRight className="w-3.5 h-3.5 text-indigo-400" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/chat')}
            className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
          >
            <span>Open Messages</span>
            <HiArrowRight className="w-3.5 h-3.5 text-sky-400" />
          </button>

          {isSuperAdmin && (
            <>
              <button
                type="button"
                onClick={() => navigate('/dashboard?tab=CreatSectore')}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
              >
                <span>20 Sectors Registry</span>
                <HiArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </button>

              <button
                type="button"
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