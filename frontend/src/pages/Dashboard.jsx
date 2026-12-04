import { Suspense, lazy, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { HiBars3 } from 'react-icons/hi2';
import SideBar from '@/components/SideBar';
import BackButton from '@/components/BackButton';
import { withRBAC } from '@/components/withRBAC';

const DashSidebar = lazy(() => import('@/components/DashSidebar'));
const TicketCenter = lazy(() => import('@/components/TicketCenter'));
const MSRIPanel = lazy(() => import('@/components/MSRIPanel'));
const CreatPost = lazy(() => import('@/components/CreatPost'));
const ManagPost = lazy(() => import('@/components/ManagPost'));
const SectorTeamPanel = lazy(() => import('@/components/SectorTeamPanel'));
const CreatSectore = lazy(() => import('@/components/CreatSectore'));
const ManagAllUser = lazy(() => import('@/components/ManagAllUser'));
const SecurityAuditPanel = lazy(() => import('@/components/SecurityAuditPanel'));
const Setting = lazy(() => import('@/components/Setting'));
const Storys = lazy(() => import('@/components/Storys'));
const Profile = lazy(() => import('./Profile'));

const GuardedDash = withRBAC(DashSidebar, ['SUPER_ADMIN', 'SECTOR_ADMIN']);
const GuardedTickets = withRBAC(TicketCenter, ['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF'], 'canManageTickets');
const GuardedMSRI = withRBAC(MSRIPanel, ['SUPER_ADMIN', 'SECTOR_ADMIN']);
const GuardedCreatePost = withRBAC(CreatPost, ['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF'], 'canPublishPosts');
const GuardedManagePost = withRBAC(ManagPost, ['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF'], 'canPublishPosts');
const GuardedSectorTeam = withRBAC(SectorTeamPanel, ['SUPER_ADMIN', 'SECTOR_ADMIN']);
const GuardedManageSectors = withRBAC(CreatSectore, ['SUPER_ADMIN']);
const GuardedManageUsers = withRBAC(ManagAllUser, ['SUPER_ADMIN']);
const GuardedAuditPanel = withRBAC(SecurityAuditPanel, ['SUPER_ADMIN']);
const GuardedStories = withRBAC(Storys, ['SUPER_ADMIN', 'SECTOR_ADMIN']);
const GuardedSettings = withRBAC(Setting, ['SUPER_ADMIN', 'SECTOR_ADMIN', 'SECTOR_STAFF']);

const TabFallback = () => (
  <div className="flex items-center justify-center py-20">
    <div className="w-7 h-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

const Dashboard = () => {
  const location = useLocation();
  const { currentUser } = useSelector((state) => state.user);
  const isStandardUser = !currentUser || currentUser.role === 'user';
  const isStaffOnly = currentUser?.role === 'sector_staff';
  const defaultTab = isStandardUser
    ? 'profile'
    : isStaffOnly
      ? currentUser?.permissions?.canManageTickets
        ? 'tickets'
        : currentUser?.permissions?.canPublishPosts
          ? 'create-post'
          : 'profile'
      : 'dash';

  const paramsValue = new URLSearchParams(location.search).get('tab');
  const tab = isStandardUser ? 'profile' : paramsValue || defaultTab;

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setIsMobileSidebarOpen(false));
    return () => window.cancelAnimationFrame(raf);
  }, [location.search]);

  return (
    <div className="min-h-screen md:h-screen w-full flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 md:overflow-hidden">
      {/* Mobile Top Header Bar to Open Drawer */}
      <div className="md:hidden sticky top-0 z-30 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsMobileSidebarOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer"
        >
          <HiBars3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <span>Menu</span>
        </button>
        <span className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate max-w-[160px]">
          {tab}
        </span>
      </div>

      {/* Sidebar Drawer on Mobile, Fixed Docked Sidebar on Desktop */}
      <SideBar
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Conditional Tab Content - Native document scroll on mobile, fixed pane scroll on desktop */}
      <div
        data-scroll-container="true"
        className={`flex-1 min-w-0 w-full md:h-full md:overflow-y-auto md:overscroll-contain relative ${
          tab === 'Storys' ? 'px-2 py-2.5 sm:p-6' : 'p-2.5 sm:p-6'
        }`}
      >
        <div className="hidden sm:flex mb-4 items-center justify-between">
          <BackButton fallbackTo="/" />
        </div>
        <Suspense fallback={<TabFallback />}>
          {tab === 'dash' && <GuardedDash />}
          {tab === 'tickets' && <GuardedTickets />}
          {tab === 'msri' && <GuardedMSRI />}
          {tab === 'create-post' && <GuardedCreatePost />}
          {tab === 'posts' && <GuardedManagePost />}
          {tab === 'sector-team' && <GuardedSectorTeam />}
          {tab === 'CreatSectore' && <GuardedManageSectors />}
          {tab === 'users' && <GuardedManageUsers />}
          {tab === 'audit-logs' && <GuardedAuditPanel />}
          {tab === 'settings' && <GuardedSettings />}
          {tab === 'profile' && <Profile />}
          {tab === 'Storys' && <GuardedStories />}
        </Suspense>
      </div>
    </div>
  );
};

export default Dashboard;
