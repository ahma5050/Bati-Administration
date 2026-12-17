import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTheme } from '@/context/ThemeContext';
import { getSectorOperatingStatus } from '@/lib/sectors';
import { resolveMediaUrl } from '@/utils/media';
import { useTranslation } from 'react-i18next';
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
  HiArrowPath,
  HiPlus,
  HiClock,
  HiMapPin,
  HiPhone,
  HiEnvelope,
  HiUser,
  HiTrophy
} from 'react-icons/hi2';

const Dash = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const GRAPH_TABS = [
    { id: 'engagement', label: t('sidebar.dashboard'), chartType: 'Horizontal Bar' },
    { id: 'tickets', label: t('nav.civicTickets'), chartType: 'Line Graph' },
    { id: 'msri', label: t('sidebar.msri'), chartType: 'Grouped Comparison' },
    { id: 'stories', label: t('sidebar.stories'), chartType: 'Donut Chart' },
    { id: 'sectors', label: t('sidebar.sectorsRegistry'), chartType: 'Vertical Bar' }
  ];
  const { isDark } = useTheme();
  const axisPrimaryFill = isDark ? '#cbd5e1' : '#334155';
  const axisSecondaryFill = isDark ? '#94a3b8' : '#475569';
  const { currentUser } = useSelector((state) => state.user || {});
  const currentUserId = currentUser?._id || currentUser?.id;
  const currentUserRole = currentUser?.role || 'user';
  const isSuperAdmin = currentUserRole === 'superadmin';
  const isAdmin = currentUserRole === 'admin';
  const userSector = currentUser?.sector || 'Office of the Mayor (Kentiba Office)';

  const [activeGraphTab, setActiveGraphTab] = useState('engagement');
  const [msriViewMode, setMsriViewMode] = useState('all'); // 'all' | 'top10' | 'bottom10'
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
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
    sectorStaffCount: 0,
    sectorStaffActiveCount: 0,
    mySectorMeta: null,
    mySectorMsri: null,
    mySectorRank: null,
    totalReposts: 0,
    msriLeaderboard: [],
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

  const fetchAllMetrics = useCallback(async ({ silent = false } = {}) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    try {
      if (!silent) {
        setMetrics((prev) => ({ ...prev, loading: true }));
      }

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
        `/baseApi/ChatRouter/stats${currentUserId ? `?userId=${encodeURIComponent(currentUserId)}` : ''}`,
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

      const ticketsPromise = fetch('/api/tickets', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);

      const msriPromise = fetch('/api/msri/leaderboard', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);

      const sectorStaffPromise = isAdmin
        ? fetch('/api/sector-staff', { credentials: 'include' })
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null)
        : Promise.resolve(null);

      const [
        usersData,
        postsData,
        sectorsData,
        storyStatsData,
        chatStatsData,
        chatConvsData,
        ticketsData,
        msriData,
        sectorStaffData
      ] = await Promise.all([
        usersPromise,
        postsPromise,
        sectorsPromise,
        storyStatsPromise,
        chatStatsPromise,
        chatConvsPromise,
        ticketsPromise,
        msriPromise,
        sectorStaffPromise
      ]);

      const msriLeaderboard = Array.isArray(msriData?.leaderboard) ? msriData.leaderboard : [];
      const normalizedUserSector = String(currentUser?.sector || '').trim().toLowerCase();
      const isSectorScoped = !isSuperAdmin && Boolean(normalizedUserSector);

      const rawTicketsList = ticketsData?.tickets || [];
      const ticketsList = isSectorScoped
        ? rawTicketsList.filter(
          (t) =>
            (currentUser?.sectorID && String(t.targetSectorID) === String(currentUser.sectorID)) ||
            String(t.sectorName || '').trim().toLowerCase() === normalizedUserSector
        )
        : rawTicketsList;

      const openTicketsCount = ticketsList.filter((t) => t.status === 'Open' || t.status === 'Escalated').length;
      const inProgressTicketsCount = ticketsList.filter((t) => t.status === 'In Progress').length;
      const resolvedTicketsCount = ticketsList.filter((t) => t.status === 'Resolved').length;

      const usersList = usersData?.users || [];
      const postsList = postsData?.posts || [];
      const rawSectors = sectorsData?.sectors || [];
      const convsList = Array.isArray(chatConvsData?.conversations)
        ? chatConvsData.conversations
        : [];

      const mySectorPosts = isSectorScoped
        ? postsList.filter(
          (p) => String(p.sector || '').trim().toLowerCase() === normalizedUserSector
        )
        : postsList;
      const scopedPosts = isSectorScoped ? mySectorPosts : postsList;

      const rawStoriesStats = storyStatsData?.stories || [];
      const storiesListStats = isSectorScoped
        ? rawStoriesStats.filter(
          (s) => String(s.sector || '').trim().toLowerCase() === normalizedUserSector
        )
        : rawStoriesStats;

      const activeStoriesCount = isSectorScoped
        ? storiesListStats.length
        : storyStatsData?.totalActiveStories || storiesListStats.length;
      const totalStoryViews = isSectorScoped
        ? storiesListStats.reduce((sum, s) => sum + (s.views?.length || 0), 0)
        : storyStatsData?.totalStoryViews || 0;
      const totalStoryLikes = isSectorScoped
        ? storiesListStats.reduce((sum, s) => sum + (s.likes?.length || 0), 0)
        : storyStatsData?.totalStoryLikes || 0;

      let calculatedLikes = 0;
      let calculatedDislikes = 0;
      let calculatedComments = 0;
      let calculatedCommentLikes = 0;
      let calculatedShares = 0;
      let calculatedReposts = 0;

      scopedPosts.forEach((post) => {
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
        if (post.repostCount) calculatedReposts += post.repostCount;
      });

      const sectorWorkers = Array.isArray(sectorStaffData?.workers) ? sectorStaffData.workers : [];
      const sectorStaffActiveCount = sectorWorkers.filter(
        (w) => w.isActive !== false && w.status !== 'rejected'
      ).length;

      const mySectorMeta = isSectorScoped
        ? rawSectors.find(
          (s) =>
            (currentUser?.sectorID && String(s.sectorID) === String(currentUser.sectorID)) ||
            String(s.name || '').trim().toLowerCase() === normalizedUserSector
        ) || null
        : null;

      const mySectorRankIdx = isSectorScoped
        ? msriLeaderboard.findIndex(
          (r) =>
            (currentUser?.sectorID && String(r.sectorID) === String(currentUser.sectorID)) ||
            String(r.sectorName || '').trim().toLowerCase() === normalizedUserSector
        )
        : -1;
      const mySectorMsri = mySectorRankIdx >= 0 ? msriLeaderboard[mySectorRankIdx] : null;
      const mySectorRank = mySectorRankIdx >= 0 ? mySectorRankIdx + 1 : null;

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
        totalReposts: calculatedReposts,
        totalActiveStories: activeStoriesCount,
        totalStoryViews,
        totalStoryLikes,
        totalConversations,
        totalChatMessages,
        unreadChatMessages,
        mediaChatMessages,
        openTickets: openTicketsCount,
        inProgressTickets: inProgressTicketsCount,
        resolvedTickets: resolvedTicketsCount,
        sectorStaffCount: sectorWorkers.length,
        sectorStaffActiveCount,
        mySectorMeta,
        mySectorMsri,
        mySectorRank,
        msriLeaderboard,
        storiesListStats,
        sectorsList: rawSectors,
        recentPosts: mySectorPosts.slice(0, 5),
        loading: false
      });
    } catch (err) {
      console.error('Failed to load database metrics:', err);
      setMetrics((prev) => ({ ...prev, loading: false }));
    } finally {
      inFlightRef.current = false;
    }
  }, [currentUser, currentUserId, isAdmin, isSuperAdmin]);

  useEffect(() => {
    const timerId = setTimeout(() => {
      fetchAllMetrics({ silent: true });
    }, 0);
    return () => clearTimeout(timerId);
  }, [fetchAllMetrics]);

  const confirmDeleteStory = async () => {
    if (!storyToDelete) return;
    const deletedStory = storyToDelete;
    const previousStoriesStats = metrics.storiesListStats;
    const previousTotalActiveStories = metrics.totalActiveStories;

    setMetrics((prev) => ({
      ...prev,
      storiesListStats: prev.storiesListStats.filter((s) => s._id !== deletedStory._id),
      totalActiveStories: Math.max(0, prev.totalActiveStories - 1)
    }));
    setStoryToDelete(null);

    try {
      const res = await fetch(`/baseApi/PostRouter/stories/delete/${deletedStory._id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (res.ok) {
        showToast('Story removed successfully.');
      } else {
        setMetrics((prev) => ({
          ...prev,
          storiesListStats: previousStoriesStats,
          totalActiveStories: previousTotalActiveStories
        }));
        showToast('Failed to delete story.');
      }
    } catch (err) {
      setMetrics((prev) => ({
        ...prev,
        storiesListStats: previousStoriesStats,
        totalActiveStories: previousTotalActiveStories
      }));
      console.error('Delete story error:', err);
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
      case 'tickets':
        return {
          kind: 'line',
          badge: t('dashboard.lineGraph'),
          title: t('dashboard.ticketsTrendTitle'),
          subtitle: t('dashboard.ticketsTrendSubtitle'),
          color: '#38bdf8',
          labels: [t('tickets.status.open'), t('tickets.status.inProgress'), t('tickets.status.resolved'), t('dashboard.ticketsBtn')],
          values: [
            metrics.openTickets,
            metrics.inProgressTickets,
            metrics.resolvedTickets,
            metrics.openTickets + metrics.inProgressTickets + metrics.resolvedTickets
          ],
          strip: [
            { label: t('tickets.status.open'), value: metrics.openTickets, tone: 'text-sky-400' },
            { label: t('tickets.status.inProgress'), value: metrics.inProgressTickets, tone: 'text-amber-300' },
            { label: t('tickets.status.resolved'), value: metrics.resolvedTickets, tone: 'text-emerald-400' },
            { label: t('dashboard.ticketsBtn'), value: metrics.openTickets + metrics.inProgressTickets + metrics.resolvedTickets, tone: 'text-indigo-300' }
          ]
        };
      case 'msri': {
        const allSectors = metrics.msriLeaderboard || [];
        const displayedSectors =
          msriViewMode === 'top10'
            ? allSectors.slice(0, 10)
            : msriViewMode === 'bottom10'
              ? [...allSectors].reverse().slice(0, 10)
              : allSectors;
        const topSector = allSectors[0];
        const avgStars =
          allSectors.length > 0
            ? (
              allSectors.reduce((acc, s) => acc + (Number(s.avgStars) || 0), 0) /
              allSectors.length
            ).toFixed(1)
            : '0.0';
        const avgVelocity =
          allSectors.length > 0
            ? Math.round(
              allSectors.reduce((acc, s) => acc + (Number(s.velocityScore) || 0), 0) /
              allSectors.length
            )
            : 0;
        return {
          kind: 'grouped-comparison',
          badge: `Grouped Comparison (${displayedSectors.length}/${allSectors.length})`,
          title: 'MSRI Sector Performance Comparison',
          subtitle: `Multi-series comparison across all ${allSectors.length} sectors (scroll horizontally to inspect every sector)`,
          color: '#f59e0b',
          labels:
            displayedSectors.length > 0
              ? displayedSectors.map((s) => s.departmentCode || s.sectorName.slice(0, 12))
              : ['No Data'],
          series: [
            {
              label: 'MSRI Score',
              color: '#f59e0b',
              data: displayedSectors.length > 0 ? displayedSectors.map((s) => Number(s.msriScore) || 0) : [0]
            },
            {
              label: 'Velocity %',
              color: '#10b981',
              data: displayedSectors.length > 0 ? displayedSectors.map((s) => Number(s.velocityScore) || 0) : [0]
            },
            {
              label: 'Star Index %',
              color: '#6366f1',
              data:
                displayedSectors.length > 0
                  ? displayedSectors.map((s) => Math.round(((Number(s.avgStars) || 0) / 5) * 100))
                  : [0]
            }
          ],
          strip: [
            {
              label: 'Top Sector',
              value: topSector ? topSector.departmentCode || topSector.sectorName.slice(0, 12) : 'N/A',
              tone: 'text-amber-300'
            },
            {
              label: 'Top MSRI Score',
              value: topSector ? `${topSector.msriScore}` : '0',
              tone: 'text-emerald-400'
            },
            {
              label: 'Avg Sector Stars',
              value: `${avgStars}★`,
              tone: 'text-sky-300'
            },
            {
              label: 'Avg Velocity',
              value: `${avgVelocity}%`,
              tone: 'text-indigo-300'
            }
          ]
        };
      }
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
          badge: t('dashboard.horizontalBar'),
          title: isSuperAdmin
            ? t('dashboard.engagementTitle')
            : t('dashboard.sectorEngagementTitle'),
          subtitle: t('dashboard.engagementSubtitle'),
          color: '#6366f1',
          labels: [t('dashboard.postLikes'), t('dashboard.dislikes'), t('dashboard.comments'), t('dashboard.commentLikes'), t('dashboard.shares')],
          values: [
            metrics.totalLikes,
            metrics.totalDislikes,
            metrics.totalComments,
            metrics.totalCommentLikes,
            metrics.totalShares
          ],
          strip: [
            {
              label: t('dashboard.approvalIndex'),
              value: `${measurements.approvalRate}%`,
              tone: 'text-emerald-400'
            },
            {
              label: t('dashboard.commentsPerPost'),
              value: measurements.avgCommentsPerPost,
              tone: 'text-indigo-300'
            },
            {
              label: t('dashboard.likesPerComment'),
              value: measurements.avgCommentLikesPerComment,
              tone: 'text-pink-300'
            },
            {
              label: t('dashboard.storyLikeRate'),
              value: `${measurements.storyEngagementRate}%`,
              tone: 'text-amber-300'
            }
          ]
        };
    }
  }, [activeGraphTab, metrics, isSuperAdmin, measurements, msriViewMode]);

  const targetCapacity = 50;
  const systemYieldPercentage = Math.min(
    100,
    Math.round(((metrics.totalUsers || 1) / targetCapacity) * 100)
  );

  const dynamicCircleStyle = {
    background: `conic-gradient(#10b981 ${systemYieldPercentage}%, #6366f1 ${systemYieldPercentage}% 100%)`
  };

  return (
    <div className="bati-dashboard-motion w-full min-w-0 bg-slate-950 px-1.5 py-2.5 sm:p-4 flex flex-col gap-4 sm:gap-5 text-white select-none pb-16">
      <style>{`
        /* Bati dashboard entrance: visual-only, scoped, and played once per mount */
        .bati-dashboard-motion > header,
        .bati-dashboard-motion > header + div,
        .bati-dashboard-motion > header + div + div,
        .bati-dashboard-motion > footer {
          opacity: 0;
          animation: bati-rise-in 850ms cubic-bezier(.2,.75,.25,1) forwards;
          will-change: transform, opacity;
        }

        .bati-dashboard-motion > header {
          animation-delay: 80ms;
        }

        .bati-dashboard-motion > header + div {
          animation-delay: 190ms;
        }

        .bati-dashboard-motion > header + div + div {
          animation-delay: 340ms;
        }

        .bati-dashboard-motion > footer {
          animation-delay: 520ms;
        }

        .bati-dashboard-motion > header::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          border-radius: inherit;
          background: linear-gradient(105deg, transparent 25%, rgba(129,140,248,.10) 48%, rgba(56,189,248,.08) 54%, transparent 72%);
          transform: translateX(-120%);
          animation: bati-sheen 1450ms cubic-bezier(.2,.65,.25,1) 550ms both;
        }

        .bati-dashboard-motion > header svg path {
          stroke-dasharray: 1600;
          stroke-dashoffset: 1600;
          animation: bati-line-draw 1900ms cubic-bezier(.4,0,.2,1) 350ms forwards;
        }

        .bati-dashboard-motion > header + div > div {
          opacity: 0;
          animation: bati-card-pop 680ms cubic-bezier(.18,.85,.25,1.15) forwards;
        }

        .bati-dashboard-motion > header + div > div:nth-child(1) { animation-delay: 300ms; }
        .bati-dashboard-motion > header + div > div:nth-child(2) { animation-delay: 390ms; }
        .bati-dashboard-motion > header + div > div:nth-child(3) { animation-delay: 480ms; }
        .bati-dashboard-motion > header + div > div:nth-child(4) { animation-delay: 570ms; }
        .bati-dashboard-motion > header + div > div:nth-child(5) { animation-delay: 660ms; }
        .bati-dashboard-motion > header + div > div:nth-child(6) { animation-delay: 750ms; }
        .bati-dashboard-motion > header + div > div:nth-child(7) { animation-delay: 840ms; }

        .bati-dashboard-motion > header + div > div:hover {
          transition: transform 240ms ease, border-color 240ms ease, box-shadow 240ms ease;
          transform: translateY(-4px);
          box-shadow: 0 12px 28px rgba(15,23,42,.34), 0 0 0 1px rgba(99,102,241,.10);
        }

        .bati-dashboard-motion > header + div + div > div {
          animation: bati-panel-arrive 850ms cubic-bezier(.2,.75,.25,1) both;
          animation-delay: 480ms;
        }

        .bati-dashboard-motion > header + div + div > div:nth-child(2) {
          animation-delay: 620ms;
        }

        .bati-dashboard-motion > header + div + div > div > div[style*="conic-gradient"] {
          animation: bati-ring-reveal 1250ms cubic-bezier(.2,.7,.25,1) 800ms both;
        }

        .bati-dashboard-motion button {
          transition: transform 220ms ease, filter 220ms ease, box-shadow 220ms ease;
        }

        .bati-dashboard-motion button:hover {
          filter: brightness(1.12);
        }

        .bati-dashboard-motion button:active {
          transform: scale(.97);
        }

        @keyframes bati-rise-in {
          from { opacity: 0; transform: translate3d(0, 22px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }

        @keyframes bati-card-pop {
          0% { opacity: 0; transform: translate3d(0, 24px, 0) scale(.965); }
          70% { opacity: 1; transform: translate3d(0, -3px, 0) scale(1.008); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }

        @keyframes bati-panel-arrive {
          from { opacity: 0; transform: translate3d(0, 18px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }

        @keyframes bati-line-draw {
          to { stroke-dashoffset: 0; }
        }

        @keyframes bati-sheen {
          0% { transform: translateX(-120%); opacity: 0; }
          15% { opacity: 1; }
          100% { transform: translateX(120%); opacity: 0; }
        }

        @keyframes bati-ring-reveal {
          from { opacity: .45; transform: rotate(-90deg) scale(.78); }
          to { opacity: 1; transform: rotate(0) scale(1); }
        }

        @media (prefers-reduced-motion: reduce) {
          .bati-dashboard-motion *,
          .bati-dashboard-motion *::before,
          .bati-dashboard-motion *::after {
            animation-duration: .01ms !important;
            animation-delay: 0ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }

          .bati-dashboard-motion > header,
          .bati-dashboard-motion > header + div,
          .bati-dashboard-motion > header + div + div,
          .bati-dashboard-motion > footer,
          .bati-dashboard-motion > header + div > div {
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 bg-indigo-50/95 dark:bg-indigo-950/95 backdrop-blur-md border border-indigo-200 dark:border-indigo-500/40 text-indigo-900 dark:text-indigo-200 rounded-2xl shadow-2xl text-xs font-semibold">
          <span>{toastMessage}</span>
        </div>
      )}

      {storyToDelete && (
        <div
          onClick={() => setStoryToDelete(null)}
          className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl max-w-sm w-full p-5 sm:p-6 space-y-4 shadow-2xl text-center my-auto max-h-[92dvh] overflow-y-auto"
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


      {/* Compact Header with Full-Height Full-Width Graph */}
      <header className="relative isolate overflow-hidden min-h-[76px] rounded-xl bg-slate-900 border border-slate-800 shadow-lg">

        {/* FULL BACKGROUND GRAPH: starts after identity, fills remaining area */}
        <div className="absolute inset-y-0 left-[200px] right-0 z-0 pointer-events-none overflow-hidden">


          <svg
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <defs>
              {/* Soft gradient line */}
              <linearGradient id="executiveGraphLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
                <stop offset="25%" stopColor="#818cf8" stopOpacity=".22" />
                <stop offset="65%" stopColor="#818cf8" stopOpacity=".38" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity=".48" />
              </linearGradient>

              {/* Very subtle area fill */}
              <linearGradient id="executiveGraphArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity=".10" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>

              {/* Fade graph from left to right */}
              <linearGradient id="graphFade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="20%" stopColor="white" stopOpacity=".5" />
                <stop offset="45%" stopColor="white" stopOpacity="1" />
              </linearGradient>

              <mask id="executiveGraphMask">
                <rect width="1000" height="100" fill="url(#graphFade)" />
              </mask>
            </defs>

            <g mask="url(#executiveGraphMask)">

              {/* Area emerging from the bottom */}
              <path
                d="M0 100
         L65 96 L115 98
         L185 65 L245 79
         L315 42 L380 65
         L450 28 L520 54
         L590 35 L660 62
         L730 24 L800 50
         L865 29 L930 48
         L1000 20
         L1000 100 Z"
                fill="url(#executiveGraphArea)"
              />

              {/* Smooth zigzag line */}
              <path
                d="M0 100
         L65 96 L115 98
         L185 65 L245 79
         L315 42 L380 65
         L450 28 L520 54
         L590 35 L660 62
         L730 24 L800 50
         L865 29 L930 48
         L1000 20"
                fill="none"
                stroke="url(#executiveGraphLine)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

            </g>
          </svg>

        </div>

        {/* LEFT IDENTITY */}
        <div className="relative z-10 flex items-center min-h-[76px] px-3.5 sm:px-4">

          <div className="flex items-center gap-2.5 min-w-0">

            <div className="w-10 h-10 shrink-0 rounded-xl bg-indigo-500/15 border border-indigo-400/20 flex items-center justify-center">
              {isSuperAdmin ? '🏛️' : '🏢'}
            </div>

            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-2">
                <h1 className="text-sm sm:text-base font-extrabold text-white">
                  {isSuperAdmin ? t('dashboard.municipalOverview') : userSector}
                </h1>

                <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {t('dashboard.operational')}
                </span>
              </div>

              <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                {isSuperAdmin
                  ? t('dashboard.welcomeSuper')
                  : t('dashboard.welcomeSector', { name: currentUser?.userName || 'Manager' })}
              </p>
            </div>

          </div>

          {/* BUTTONS FLOAT ABOVE GRAPH */}
          <div className="relative z-20 ml-auto flex items-center gap-2 pl-3 shrink-0">

            <button
              type="button"
              onClick={() => navigate('/dashboard?tab=tickets')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900/80 backdrop-blur-md border border-slate-600/60 text-slate-200 hover:bg-slate-800 transition text-[11px] font-semibold shadow-lg cursor-pointer"
            >
              <HiChatBubbleLeftRight className="w-4 h-4 text-sky-400" />
              {t('dashboard.ticketsBtn')}
            </button>

            <button
              type="button"
              onClick={() => navigate('/dashboard?tab=create-post')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600/95 hover:bg-indigo-500 text-white transition text-[11px] font-bold shadow-lg shadow-indigo-950/40 cursor-pointer"
            >
              <HiPlus className="w-4 h-4" />
              {t('dashboard.publishBtn')}
            </button>

          </div>

        </div>

        {/* Bottom accent */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-indigo-500/50 via-blue-400/40 to-transparent" />

      </header>


      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        <div
          onClick={() =>
            navigate(isSuperAdmin ? '/dashboard?tab=users' : '/dashboard?tab=sector-team')
          }
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-indigo-500/60 transition-all shadow-xl shadow-black/20 dark:shadow-black/20  min-w-0"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span className="truncate">{isSuperAdmin ? t('dashboard.citizens') : t('dashboard.sectorTeam')}</span>
            <HiUsers className="w-5 h-5 text-indigo-400 shrink-0" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : isSuperAdmin ? metrics.totalUsers : metrics.sectorStaffCount}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1 truncate">
            {isSuperAdmin
              ? t('dashboard.verifiedAccounts')
              : t('dashboard.activeWorkers', { count: metrics.sectorStaffActiveCount })}
          </p>
        </div>

        <div
          onClick={() => navigate('/dashboard?tab=posts')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-blue-500/60 transition-all shadow-xl shadow-black/20 dark:shadow-black/20 min-w-0"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span className="truncate">{isSuperAdmin ? t('dashboard.bulletins') : t('dashboard.sectorPosts')}</span>
            <HiDocumentText className="w-5 h-5 text-blue-400 shrink-0" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : isSuperAdmin ? metrics.totalPosts : metrics.sectorPosts}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1 truncate">
            {t('dashboard.avgLikesPost', { avg: measurements.avgLikesPerPost })}
          </p>
        </div>

        <div
          onClick={() => navigate('/dashboard?tab=tickets')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-sky-500/60 transition-all shadow-xl shadow-black/20 dark:shadow-black/20 min-w-0"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span className="truncate">{t('dashboard.ticketsOverview')}</span>
            <HiChatBubbleLeftRight className="w-5 h-5 text-sky-400 shrink-0" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading
              ? '...'
              : metrics.openTickets + metrics.inProgressTickets + metrics.resolvedTickets}
          </h2>
          <p className="text-[11px] font-normal text-sky-300/80 mt-1 truncate">
            {t('dashboard.ticketsBreakdown', { open: metrics.openTickets, active: metrics.inProgressTickets, resolved: metrics.resolvedTickets })}
          </p>
        </div>

        <div
          onClick={() => isSuperAdmin && navigate('/dashboard?tab=Storys')}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-amber-500/60 transition-all shadow-xl shadow-black/20 dark:shadow-black/20 min-w-0"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span className="truncate">{t('dashboard.stories24h')}</span>
            <HiFire className="w-5 h-5 text-amber-400 shrink-0" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : metrics.totalActiveStories}
          </h2>
          <p className="text-[11px] text-amber-400/80 mt-1 truncate">
            {t('dashboard.viewsLikes', { views: metrics.totalStoryViews, likes: metrics.totalStoryLikes })}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl shadow-black/20 dark:shadow-black/20 min-w-0">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span className="truncate">{t('dashboard.commentLikes')}</span>
            <HiChatBubbleOvalLeftEllipsis className="w-5 h-5 text-pink-400 shrink-0" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : metrics.totalCommentLikes}
          </h2>
          <p className="text-[11px] text-pink-300/80 mt-1 truncate">
            {t('dashboard.perCommentTotal', { avg: measurements.avgCommentLikesPerComment, total: metrics.totalComments })}
          </p>
        </div>

        <div
          onClick={() =>
            navigate(isSuperAdmin ? '/dashboard?tab=CreatSectore' : '/dashboard?tab=msri')
          }
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-emerald-500/60 transition-all shadow-xl shadow-black/20 dark:shadow-black/20 min-w-0"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span className="truncate">{isSuperAdmin ? t('dashboard.sectors') : t('dashboard.msriRank')}</span>
            {isSuperAdmin ? (
              <HiBuildingOffice2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <HiTrophy className="w-5 h-5 text-amber-400 shrink-0" />
            )}
          </div>
          <h2 className="text-2xl font-black text-white font-mono truncate">
            {isSuperAdmin
              ? t('dashboard.activeSectorsCount', { count: metrics.totalSectors })
              : metrics.mySectorRank
                ? `#${metrics.mySectorRank} / ${metrics.msriLeaderboard?.length || 20}`
                : 'N/A'}
          </h2>
          <p className="text-[11px] text-emerald-400/80 mt-1 truncate">
            {isSuperAdmin
              ? t('dashboard.bureauDivisions')
              : metrics.mySectorMsri
                ? `${t('msri.msriScore')}: ${metrics.mySectorMsri.msriScore}/100 (${metrics.mySectorMsri.avgStars}★)`
                : userSector}
          </p>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl shadow-black/20 dark:shadow-black/20 min-w-0">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span className="truncate">{t('dashboard.interactions')}</span>
            <HiHeart className="w-5 h-5 text-rose-400 shrink-0" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">
            {metrics.loading ? '...' : measurements.totalInteractions}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1 truncate">
            {t('dashboard.postApproval', { rate: measurements.approvalRate })}
          </p>
        </div>
      </div>

      {/* 3. Multi-Chart Switcher Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl shadow-black/20 dark:shadow-black/20 space-y-4 min-w-0">
          <div className="flex flex-col gap-3 border-b border-slate-800 pb-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <HiChartBar className="text-indigo-400 w-4 h-4 shrink-0" />
                    <span>{activeGraphConfig.title}</span>
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {activeGraphConfig.badge}
                  </span>
                  {activeGraphTab === 'tickets' && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md border bg-emerald-500/10 text-emerald-300 border-emerald-500/30">
                      Live /api/tickets
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {activeGraphConfig.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => fetchAllMetrics({ silent: false })}
                disabled={metrics.loading}
                title="Refresh metrics"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold transition cursor-pointer shrink-0 disabled:opacity-60 disabled:brightness-75"
              >
                <HiArrowPath
                  className={`w-3.5 h-3.5 text-indigo-400 ${metrics.loading ? 'animate-spin' : ''
                    }`}
                />
                <span className="hidden sm:inline">{metrics.loading ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>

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

          <Box className="w-full min-w-0 h-72 pt-1 block overflow-hidden">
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
                    width: 92,
                    tickLabelStyle: { fill: axisPrimaryFill, fontSize: 11, fontWeight: 600 }
                  }
                ]}
                xAxis={[
                  {
                    tickLabelStyle: { fill: axisSecondaryFill, fontSize: 11 }
                  }
                ]}
                margin={{ top: 10, bottom: 26, left: 4, right: 10 }}
              />
            )}

            {activeGraphConfig.kind === 'grouped-comparison' && (
              <div className="w-full h-full flex flex-col min-w-0">
                <div className="flex items-center justify-end gap-1.5 pb-1 shrink-0">
                  {[
                    { id: 'all', label: `All (${metrics.msriLeaderboard?.length || 0})` },
                    { id: 'top10', label: 'Top 10' },
                    { id: 'bottom10', label: 'Bottom 10' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setMsriViewMode(mode.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${msriViewMode === mode.id
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
                <div
                  className="w-full flex-1 min-w-0 overflow-x-auto overflow-y-hidden"
                  style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-x pan-y' }}
                >
                  <div
                    style={{
                      width:
                        (activeGraphConfig.labels?.length || 0) > 5
                          ? `${Math.max(560, (activeGraphConfig.labels?.length || 1) * 72)}px`
                          : '100%',
                      minWidth: '100%',
                      height: '100%',
                    }}
                  >
                    <BarChart
                      width={
                        (activeGraphConfig.labels?.length || 0) > 5
                          ? Math.max(560, (activeGraphConfig.labels?.length || 1) * 72)
                          : undefined
                      }
                      height={240}
                      series={activeGraphConfig.series}
                      xAxis={[
                        {
                          scaleType: 'band',
                          data: activeGraphConfig.labels,
                          tickLabelStyle: { fill: axisPrimaryFill, fontSize: 10, fontWeight: 600 }
                        }
                      ]}
                      yAxis={[
                        {
                          width: 34,
                          tickLabelStyle: { fill: axisSecondaryFill, fontSize: 11 }
                        }
                      ]}
                      margin={{ top: 14, bottom: 26, left: 4, right: 10 }}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeGraphConfig.kind === 'line' && (
              <LineChart
                series={[
                  {
                    data: activeGraphConfig.values,
                    label: 'Ticket Metrics',
                    color: activeGraphConfig.color,
                    area: true,
                    showMark: true
                  }
                ]}
                xAxis={[
                  {
                    scaleType: 'point',
                    data: activeGraphConfig.labels,
                    tickLabelStyle: { fill: axisPrimaryFill, fontSize: 11, fontWeight: 600 }
                  }
                ]}
                yAxis={[
                  {
                    width: 34,
                    tickLabelStyle: { fill: axisSecondaryFill, fontSize: 11 }
                  }
                ]}
                grid={{ horizontal: true, vertical: true }}
                margin={{ top: 14, bottom: 26, left: 4, right: 10 }}
              />
            )}

            {activeGraphConfig.kind === 'pie' && (
              <PieChart
                series={[
                  {
                    data: activeGraphConfig.pieData,
                    innerRadius: 44,
                    outerRadius: 90,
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
                    tickLabelStyle: { fill: axisPrimaryFill, fontSize: 11, fontWeight: 600 }
                  }
                ]}
                yAxis={[
                  {
                    width: 34,
                    tickLabelStyle: { fill: axisSecondaryFill, fontSize: 11 }
                  }
                ]}
                margin={{ top: 14, bottom: 26, left: 4, right: 10 }}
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

        {isSuperAdmin ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl shadow-black/20 dark:shadow-black/20 flex flex-col justify-between space-y-4 min-w-0">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HiChartBar className="w-4 h-4 text-emerald-400" />
                {t('dashboard.utilizationTitle')}
              </h3>
              <p className="text-xs text-slate-400 font-mono">{t('dashboard.utilizationSubtitle')}</p>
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
                  <span className="text-[10px] text-emerald-400 font-mono">{t('dashboard.yield')}</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>{t('dashboard.targetBenchmark')}</span>
                <span className="text-white font-mono font-bold">{t('dashboard.activeCitizensBenchmark')}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>{t('dashboard.currentStatus')}</span>
                <span className="text-emerald-400 font-mono font-bold">
                  {t('dashboard.registeredCount', { count: metrics.totalUsers })}
                </span>
              </div>
              <div className="flex justify-between text-slate-400 pt-1.5 border-t border-slate-900">
                <span className="flex items-center gap-1">
                  <HiCheckCircle className="w-3.5 h-3.5 text-sky-400" />
                  {t('dashboard.civicTicketsLabel')}
                </span>
                <span className="text-sky-300 font-mono font-bold">
                  {metrics.openTickets + metrics.inProgressTickets + metrics.resolvedTickets}
                </span>
              </div>
            </div>
          </div>
        ) : (() => {
          const opStatus = getSectorOperatingStatus(metrics.mySectorMeta);
          const sectorImg =
            metrics.mySectorMeta?.profileImage || metrics.mySectorMeta?.profilePic || '';
          const sectorTicketTotal =
            metrics.openTickets + metrics.inProgressTickets + metrics.resolvedTickets;
          const resolvedPct =
            sectorTicketTotal > 0
              ? Math.round((metrics.resolvedTickets / sectorTicketTotal) * 100)
              : 100;

          return (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl shadow-black/20 dark:shadow-black/20 flex flex-col justify-between space-y-4 min-w-0">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {sectorImg ? (
                    <img
                      src={resolveMediaUrl(sectorImg)}
                      alt={userSector}
                      className="w-10 h-10 sm:w-9 sm:h-9 rounded-full object-cover border border-indigo-500/40 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-black text-xs flex items-center justify-center shrink-0">
                      {userSector.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{userSector}</h3>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {metrics.mySectorMeta?.code && (
                        <span className="text-[10px] font-mono text-indigo-300 font-bold">
                          {metrics.mySectorMeta.code}
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold ${metrics.mySectorMeta?.status === 'inactive'
                          ? 'text-rose-400'
                          : opStatus.isOpen
                            ? 'text-emerald-400'
                            : 'text-slate-400'
                          }`}
                      >
                        •{' '}
                        {metrics.mySectorMeta?.status === 'inactive'
                          ? 'Suspended'
                          : opStatus.isOpen
                            ? 'Active Now'
                            : 'After Hours'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs bg-slate-950/70 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between gap-2 text-slate-400">
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <HiUser className="w-3.5 h-3.5 text-indigo-400" />
                    Head:
                  </span>
                  <span className="text-white font-semibold truncate">
                    {metrics.mySectorMeta?.headName || currentUser?.userName || 'Sector Director'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-400">
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <HiClock className="w-3.5 h-3.5 text-emerald-400" />
                    Hours:
                  </span>
                  <span className="text-slate-200 font-mono text-[11px] truncate">
                    {opStatus.hoursLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-400">
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <HiMapPin className="w-3.5 h-3.5 text-amber-400" />
                    Location:
                  </span>
                  <span className="text-slate-200 truncate">
                    {metrics.mySectorMeta?.location || 'Bati City Hall'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-400">
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <HiPhone className="w-3.5 h-3.5 text-sky-400" />
                    Phone:
                  </span>
                  <span className="text-slate-200 font-mono text-[11px] truncate">
                    {metrics.mySectorMeta?.phone || '+251 33 666 0100'}
                  </span>
                </div>
                {metrics.mySectorMeta?.email && (
                  <div className="flex items-center justify-between gap-2 text-slate-400">
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <HiEnvelope className="w-3.5 h-3.5 text-indigo-400" />
                      Email:
                    </span>
                    <span className="text-indigo-300 font-mono text-[11px] truncate">
                      {metrics.mySectorMeta.email}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Resolution Rate</span>
                  <span className="text-sm font-black text-emerald-400 font-mono">
                    {resolvedPct}%
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Total Reposts</span>
                  <span className="text-sm font-black text-indigo-300 font-mono">
                    {metrics.totalReposts}
                  </span>
                </div>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate('/dashboard?tab=sector-team')}
                  className="w-full py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold transition cursor-pointer"
                >
                  Manage Sector Team ({metrics.sectorStaffCount} workers) &rarr;
                </button>
              )}
            </div>
          );
        })()}
      </div>

      {/* 4. Quick Administrative Actions Footer */}
      <footer className="bg-slate-900 border border-slate-800 p-3 rounded-2xl shadow-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard?tab=create-post')}
            className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
          >
            <span>+ {t('sidebar.createBulletin')}</span>
            <HiArrowRight className="w-3.5 h-3.5 text-indigo-400" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/dashboard?tab=tickets')}
            className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
          >
            <span>{t('dashboard.ticketsConsole')}</span>
            <HiArrowRight className="w-3.5 h-3.5 text-sky-400" />
          </button>

          {!isSuperAdmin && (
            <>
              <button
                type="button"
                onClick={() => navigate('/dashboard?tab=sector-team')}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
              >
                <span>{t('sidebar.manageTeam')}</span>
                <HiArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/dashboard?tab=posts')}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
              >
                <span>{t('sidebar.manageBulletins')}</span>
                <HiArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </>
          )}

          {isSuperAdmin && (
            <>
              <button
                type="button"
                onClick={() => navigate('/dashboard?tab=CreatSectore')}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
              >
                <span>{t('sidebar.sectorsRegistry')}</span>
                <HiArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/dashboard?tab=users')}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 transition flex items-center justify-between cursor-pointer"
              >
                <span>{t('dashboard.appointRoles')}</span>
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


