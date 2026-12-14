import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { HiXMark } from 'react-icons/hi2';
import {
    HiChartPie,
    HiDocumentText,
    HiUsers,
    HiUser,
    HiCog,
    HiArrowRightOnRectangle,
    HiPencilSquare,
    HiBuildingOffice2,
    HiHome,
    HiWrenchScrewdriver,
    HiShieldCheck,
    HiTrophy,
    HiSun,
    HiMoon,
    HiFire
} from 'react-icons/hi2';
import { IoCreateOutline } from 'react-icons/io5';
import { signOutSuccess } from '@/redux/user/userSlice';
import VerifiedBadge from './VerifiedBadge';
import { useTheme } from '@/context/ThemeContext';
import { resolveMediaUrl } from '@/utils/media';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '@/i18n';

const NAV_ITEMS = [
    { labelKey: 'sidebar.portalHome', label: 'Portal Home', tab: 'home', icon: HiHome, roles: ['superadmin', 'admin', 'sector_staff', 'user'], isLink: true, href: '/' },
    { labelKey: 'sidebar.dashboard', label: 'Dashboard', tab: 'dash', icon: HiChartPie, roles: ['superadmin', 'admin'] },
    { labelKey: 'sidebar.civicTickets', label: 'Civic Tickets (Fixes)', tab: 'tickets', icon: HiWrenchScrewdriver, roles: ['superadmin', 'admin', 'sector_staff'], requiredPermission: 'canManageTickets' },
    { labelKey: 'sidebar.msri', label: 'MSRI Leaderboard', tab: 'msri', icon: HiTrophy, roles: ['superadmin', 'admin'] },
    { labelKey: 'sidebar.createBulletin', label: 'Create Bulletin', tab: 'create-post', icon: IoCreateOutline, roles: ['superadmin', 'admin', 'sector_staff'], requiredPermission: 'canPublishPosts' },
    { labelKey: 'sidebar.manageBulletins', label: 'Manage Bulletins', tab: 'posts', icon: HiDocumentText, roles: ['superadmin', 'admin', 'sector_staff'], requiredPermission: 'canPublishPosts' },
    { labelKey: 'sidebar.manageTeam', label: 'Manage Sector Team', tab: 'sector-team', icon: HiUsers, roles: ['superadmin', 'admin'] },
    // Restricted strictly to Kentiba Super Admin:
    { labelKey: 'sidebar.sectorsRegistry', label: '20 Sectors Registry', tab: 'CreatSectore', icon: HiBuildingOffice2, roles: ['superadmin'] },
    { labelKey: 'sidebar.citizensRoles', label: 'Citizens & Roles', tab: 'users', icon: HiUsers, roles: ['superadmin'] },
    { labelKey: 'sidebar.auditLogs', label: 'Security Audit Logs', tab: 'audit-logs', icon: HiShieldCheck, roles: ['superadmin'] },
    { labelKey: 'sidebar.myProfile', label: 'My Profile', tab: 'profile', icon: HiUser, roles: ['superadmin', 'admin', 'sector_staff', 'user'] },
    { labelKey: 'sidebar.settings', label: 'Settings', tab: 'settings', icon: HiCog, roles: ['superadmin', 'admin', 'sector_staff'] },
    { labelKey: 'sidebar.stories', label: 'Stories', tab: 'Storys', icon: HiFire, roles: ['superadmin', 'admin'] },
];

export default function SideBar({ isOpen = false, onClose = () => { } }) {
    const { currentUser } = useSelector((state) => state.user);
    const { theme, toggleTheme } = useTheme();
    const { t, i18n } = useTranslation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const userRole = currentUser?.role || 'user';
    const defaultTab = userRole === 'user' || userRole === 'sector_staff' ? 'profile' : 'dash';
    const tab = new URLSearchParams(location.search).get('tab') || defaultTab;
    const activeLang = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0];
    const userSector = currentUser?.sector || (userRole === 'superadmin' ? 'Kentiba Office' : 'Citizen');

    const handleSignOut = async () => {
        onClose();
        try {
            await fetch('/baseApi/UserRouter/logout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            });
        } catch (error) {
            console.warn('Backend logout failed or session already expired:', error);
        } finally {
            dispatch(signOutSuccess());
            navigate('/Login');
        }
    };

    return (
        <>
            {/* Blurred Backdrop Under Sidebar on Small Screens */}
            {isOpen && (
                <div
                    onClick={onClose}
                    onTouchMove={(e) => e.preventDefault()}
                    className="fixed inset-0 z-40 bg-white/75 dark:bg-slate-950/80 backdrop-blur-sm md:hidden touch-none"
                    aria-hidden="true"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[82vw] bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800/80 h-dvh md:h-screen text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden shadow-xl dark:shadow-2xl transition-transform duration-200 ease-out md:static md:w-72 md:max-w-none md:translate-x-0 md:flex-shrink-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Fixed Top Header Card (Does Not Scroll on Small Screens) */}
                <div className="p-4 pb-3 shrink-0 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950">
                    <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider leading-tight">
                                {t('sidebar.brand')}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="flex h-2 w-2 relative" title="System Online">
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    aria-label="Close navigation menu"
                                    className="md:hidden w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
                                >
                                    <HiXMark className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-600/30 border border-indigo-200 dark:border-indigo-500/40 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-black text-xs shrink-0">
                                🏛️
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
                                    {t('sidebar.terminal')}
                                </h2>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">
                                    {t('sidebar.subtitle')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scrollable Body: Navigation Links + Profile & Sign Out */}
                <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-4 pt-3 flex flex-col justify-between gap-5">
                    <div className="flex flex-col gap-2 min-w-0">
                        <div className="px-2 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
                            {userRole === 'superadmin'
                                ? t('sidebar.kentibaExecNav')
                                : userRole === 'admin'
                                    ? t('sidebar.sectorTerminal', { sector: userSector })
                                    : userRole === 'sector_staff'
                                        ? t('sidebar.staffRoleLabel', { sector: userSector })
                                        : t('sidebar.citizenNav')}
                        </div>

                        <nav className="flex flex-col gap-1 min-w-0">
                            {NAV_ITEMS.filter((item) => {
                                if (!item.roles.includes(userRole)) return false;
                                if (userRole === 'sector_staff' && item.requiredPermission) {
                                    return currentUser?.permissions?.[item.requiredPermission] === true;
                                }
                                return true;
                            }).map((item) => {
                                const Icon = item.icon;
                                if (item.isLink) {
                                    return (
                                        <Link
                                            key={item.tab}
                                            to={item.href}
                                            onClick={onClose}
                                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent min-w-0"
                                        >
                                            <Icon className="w-5 h-5 flex-shrink-0 text-slate-500 dark:text-slate-400" />
                                            <span className="truncate">{t(item.labelKey, item.label)}</span>
                                        </Link>
                                    );
                                }

                                const isActive = tab === item.tab;
                                return (
                                    <Link
                                        key={item.tab}
                                        to={`/dashboard?tab=${item.tab}`}
                                        onClick={onClose}
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 min-w-0 ${isActive
                                                ? 'bg-indigo-50 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 shadow-sm font-semibold'
                                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                                            }`}
                                    >
                                        <Icon
                                            className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
                                                }`}
                                        />
                                        <span className="truncate">{t(item.labelKey, item.label)}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Bottom Profile, Role, and Session Actions */}
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-col gap-3 shrink-0 min-w-0">
                        <div className="flex items-center gap-3 px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800/60 min-w-0">
                            {currentUser?.profilepic || currentUser?.profilePicture ? (
                                <img
                                    src={resolveMediaUrl(currentUser.profilepic || currentUser.profilePicture)}
                                    alt="Profile"
                                    className="w-11 h-11 sm:w-10 sm:h-10 rounded-full object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                                />
                            ) : (
                                <div className="w-11 h-11 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs font-extrabold text-indigo-700 dark:text-indigo-300 border-2 border-indigo-300 dark:border-indigo-500/40 bg-indigo-50 dark:bg-slate-900 shadow-sm flex-shrink-0 uppercase tracking-widest select-none">
                                    {currentUser?.userName
                                        ? currentUser.userName.trim().charAt(0).toUpperCase()
                                        : currentUser?.name
                                            ? currentUser.name.trim().charAt(0).toUpperCase()
                                            : 'U'}
                                </div>
                            )}
                            <div className="flex flex-col overflow-hidden min-w-0">
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                        {currentUser?.userName || currentUser?.name || 'Bati Citizen'}
                                    </span>
                                    <VerifiedBadge user={currentUser} />
                                </div>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                    {currentUser?.email || 'citizen@bati.gov.et'}
                                </span>
                            </div>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-900/80 rounded-xl p-3 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between shadow-inner min-w-0">
                            <div className="flex flex-col gap-0.5 overflow-hidden pr-1 min-w-0">
                                <span className="text-[9px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">
                                    {t('sidebar.authoritySector')}
                                </span>
                                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 leading-tight truncate">
                                    {userRole === 'superadmin'
                                        ? t('sidebar.kentibaSuperAdmin')
                                        : userRole === 'admin'
                                            ? t('sidebar.adminSectorLabel', { sector: userSector })
                                            : userRole === 'sector_staff'
                                                ? t('sidebar.staffRoleLabel', { sector: userSector })
                                                : t('sidebar.registeredCitizen')}
                                </span>
                            </div>

                            <Link
                                to="/dashboard?tab=profile"
                                onClick={onClose}
                                title={t('sidebar.editProfile')}
                                className="inline-flex items-center justify-center p-2 rounded-lg bg-indigo-50 dark:bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:text-white transition-all duration-200 shadow-sm active:scale-95 cursor-pointer flex-shrink-0"
                            >
                                <HiPencilSquare className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* Language Switcher inside Sidebar (Mobile & Desktop) */}
                        <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{t('nav.language')}</span>
                            <div role="group" aria-label={t('nav.language')} className="inline-flex items-center rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 p-0.5">
                                {SUPPORTED_LANGUAGES.map((lang) => {
                                    const isSelected = activeLang === lang.code;
                                    return (
                                        <button
                                            key={lang.code}
                                            type="button"
                                            onClick={() => i18n.changeLanguage(lang.code)}
                                            aria-pressed={isSelected}
                                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition cursor-pointer ${
                                                isSelected
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'text-slate-600 dark:text-slate-300'
                                            }`}
                                        >
                                            {lang.shortLabel}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium transition cursor-pointer"
                        >
                            {theme === 'dark' ? (
                                <>
                                    <HiSun className="w-4 h-4 text-amber-400" />
                                    <span>{t('sidebar.lightMode')}</span>
                                </>
                            ) : (
                                <>
                                    <HiMoon className="w-4 h-4 text-indigo-600" />
                                    <span>{t('sidebar.darkMode')}</span>
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleSignOut}
                            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-red-950/30 dark:hover:bg-red-900/40 border border-rose-200 dark:border-red-900/40 text-rose-700 dark:text-red-400 text-xs font-medium transition cursor-pointer shadow-sm active:scale-95"
                        >
                            <HiArrowRightOnRectangle className="w-4 h-4" />
                            <span>{t('sidebar.signOut')}</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
