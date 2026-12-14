import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { signOutSuccess } from '@/redux/user/userSlice';
import { resolveMediaUrl } from '../utils/media';
import {
  HiUser,
  HiChartPie,
  HiLogout,
  HiShieldCheck,
  HiChevronRight
} from 'react-icons/hi';
import { HiBuildingLibrary, HiSun, HiMoon, HiArrowDownTray, HiLanguage } from 'react-icons/hi2';
import { useTheme } from '@/context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '@/i18n';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useSelector((state) => state.user);
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setDeferredInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch {
      // ignore prompt cancellation errors
    }
    setDeferredInstallPrompt(null);
    setIsProfileOpen(false);
    setIsMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const userRole = currentUser?.role || currentUser?.roles || 'user';

  const handleSignOut = async () => {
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

  const navLinks = [
    { label: t('nav.home'), to: '/', match: ['/'] },
    { label: t('nav.discoverBati'), to: '/Bati', match: ['/bati'] },
    { label: t('nav.services'), to: '/Service', match: ['/service', '/services'] },
    ...(currentUser ? [{ label: t('nav.civicTickets'), to: '/tickets', match: ['/tickets'], highlight: true }] : []),
    { label: t('nav.about'), to: '/About', match: ['/about'] },
    { label: t('nav.contact'), to: '/Contact', match: ['/contact'] },
  ];

  const activeLang = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0];

  const currentPath = location.pathname.toLowerCase();

  return (
    <nav className="w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 text-slate-900 dark:text-slate-100 sticky top-0 z-50 shadow-sm dark:shadow-lg transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex justify-between items-center gap-2 sm:gap-4 min-w-0">
        {/* LOGO */}
        <Link to="/" className="group font-bold tracking-tight flex items-center gap-2 sm:gap-3 shrink-0 max-w-[185px] sm:max-w-[235px] min-w-0">
          <div className="relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-amber-500/20 via-indigo-600/20 to-indigo-900/30 dark:from-amber-500/20 dark:via-indigo-600/30 dark:to-indigo-950 border border-amber-500/40 dark:border-amber-500/30 shadow-md group-hover:border-amber-500/70 transition-all duration-300 shrink-0">
            <HiBuildingLibrary className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 dark:text-amber-400 relative z-10 transform group-hover:scale-105 transition-transform" />
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm sm:text-base font-extrabold tracking-wide text-slate-900 dark:text-white leading-tight whitespace-nowrap">
                BATI<span className="text-amber-600 dark:text-amber-400">CITY</span>
              </span>
              <span className="px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/25 rounded-md uppercase shrink-0">
                Gov
              </span>
            </div>
            <span className="hidden sm:block text-[10px] font-semibold text-indigo-700 dark:text-indigo-300/85 uppercase tracking-widest leading-none mt-0.5 truncate">
              {t('nav.portalSubtitle')}
            </span>
          </div>
        </Link>

        {/* DESKTOP PUBLIC NAVIGATION */}
        <div className="hidden xl:flex flex-1 min-w-0 items-center justify-center gap-1.5 2xl:gap-4 text-xs font-semibold tracking-wide overflow-x-auto no-scrollbar px-2">
          {navLinks.map((item) => {
            const isActive = item.match.includes(currentPath);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1.5 px-2.5 rounded-lg transition whitespace-nowrap shrink-0 ${isActive
                  ? 'text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 font-bold'
                  : item.highlight
                    ? 'text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10'
                    : 'text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* USER PROFILE DROPDOWN, LANGUAGE & THEME TOGGLE */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Compact Language Switcher (EN | አማ | OM) */}
          <div
            role="group"
            aria-label={t('nav.language')}
            className="hidden sm:inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700/80 p-0.5 shrink-0"
          >
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isSelected = activeLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => i18n.changeLanguage(lang.code)}
                  title={lang.label}
                  aria-pressed={isSelected}
                  className={`px-1.5 py-1 rounded-lg text-[10px] font-extrabold tracking-wide transition cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300'
                  }`}
                >
                  {lang.shortLabel}
                </button>
              );
            })}
          </div>

          {deferredInstallPrompt && !currentUser && (
            <button
              type="button"
              onClick={handleInstallApp}
              title={t('nav.installApp')}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-sm transition cursor-pointer shrink-0"
            >
              <HiArrowDownTray className="w-3.5 h-3.5" />
              <span>{t('nav.installApp')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Light/Dark Mode"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700/80 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <HiSun className="w-4 h-4 text-amber-400" />
            ) : (
              <HiMoon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          {currentUser && <NotificationBell />}

          {currentUser ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="flex items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500/80 transition cursor-pointer"
              >
                {currentUser.profilepic ? (
                  <img
                    src={resolveMediaUrl(currentUser.profilepic)}
                    alt={currentUser.userName || 'Profile'}
                    className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500/50 shadow-md hover:border-indigo-400 transition"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-indigo-700 dark:text-indigo-300 border-2 border-indigo-500/50 shadow-md bg-indigo-50 dark:bg-slate-900">
                    {currentUser.userName ? currentUser.userName.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-64 max-w-[calc(100vw-24px)] bg-white dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl py-2 z-50 text-sm overflow-hidden">
                  {/* SECTION 1: User Identity & Authority Badge */}
                  <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800/80 flex items-center gap-3">
                    {currentUser.profilepic ? (
                      <img
                        src={resolveMediaUrl(currentUser.profilepic)}
                        alt="User Avatar"
                        className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/40 shadow-md flex-shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-extrabold text-indigo-700 dark:text-indigo-300 border-2 border-indigo-500/40 bg-indigo-50 dark:bg-slate-900 shadow-md flex-shrink-0 uppercase select-none">
                        {currentUser.userName
                          ? currentUser.userName.trim().charAt(0).toUpperCase()
                          : currentUser.name
                            ? currentUser.name.trim().charAt(0).toUpperCase()
                            : 'U'}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="font-semibold text-slate-900 dark:text-white truncate text-xs">
                        {currentUser.userName || currentUser.name || 'Bati Citizen'}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {currentUser.email || 'user@example.com'}
                      </span>

                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-500/30 w-fit">
                        <HiShieldCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-[9px] font-bold text-indigo-700 dark:text-indigo-300 capitalize tracking-wider">
                          {userRole === 'superadmin'
                            ? t('nav.roles.superadmin')
                            : userRole === 'admin'
                              ? t('nav.roles.admin')
                              : userRole === 'sector_staff'
                                ? `${t('nav.roles.sector_staff')} • ${currentUser?.sector || 'Sector'}`
                                : t('nav.roles.citizen')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: Standard Account Items */}
                  <ul className="py-1.5 px-1.5 flex flex-col gap-0.5">
                    {(userRole === 'superadmin' || userRole === 'admin' || userRole === 'sector_staff') && (
                      <li>
                        <Link
                          to={userRole === 'sector_staff' ? '/Dashboard?tab=profile' : '/Dashboard?tab=dash'}
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-600/10 hover:bg-indigo-600 hover:text-white transition group border border-indigo-200 dark:border-indigo-500/20"
                        >
                          <div className="flex items-center gap-2.5">
                            <HiChartPie className="w-4 h-4 text-indigo-600 dark:text-indigo-400 group-hover:text-white" />
                            <span className="text-xs font-semibold">
                              {userRole === 'sector_staff' ? t('nav.staffWorkspace') : t('nav.adminConsole')}
                            </span>
                          </div>
                          <HiChevronRight className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 group-hover:text-white transition" />
                        </Link>
                      </li>
                    )}

                    <li>
                      <Link
                        to="/Profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-600/20 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                            <HiUser className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-medium">{t('nav.myProfile')}</span>
                        </div>
                        <HiChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 group-hover:text-slate-600 dark:group-hover:text-slate-400 transition" />
                      </Link>
                    </li>

                    {deferredInstallPrompt && (
                      <li>
                        <button
                          type="button"
                          onClick={handleInstallApp}
                          className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-600 hover:text-white transition group border border-emerald-200 dark:border-emerald-500/20 cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <HiArrowDownTray className="w-4 h-4" />
                            <span className="text-xs font-semibold">{t('nav.installApp')}</span>
                          </div>
                          <HiChevronRight className="w-3.5 h-3.5 opacity-75 group-hover:opacity-100 transition" />
                        </button>
                      </li>
                    )}
                  </ul>

                  {/* SECTION 3: Sign Out Action */}
                  <div className="border-t border-slate-200 dark:border-slate-800/80 pt-1.5 px-1.5 mt-1">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition font-medium text-xs group cursor-pointer"
                    >
                      <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
                        <HiLogout className="w-4 h-4" />
                      </div>
                      <span>{t('nav.signOut')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/Login"
                className="hidden sm:inline-flex text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-2.5 py-2 rounded-xl transition whitespace-nowrap"
              >
                {t('nav.signIn')}
              </Link>
              <Link
                to="/Signup"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl font-semibold shadow-md shadow-indigo-600/25 transition active:scale-95 whitespace-nowrap"
              >
                {t('nav.signup')}
              </Link>
            </div>
          )}

          {/* Mobile & Tablet Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle Menu"
            className="xl:hidden p-1.5 sm:p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white focus:outline-none rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition cursor-pointer shrink-0"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* MOBILE & IPAD NAVIGATION MENU */}
      {isMenuOpen && (
        <div className="xl:hidden bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800/80 px-4 pt-2 pb-4 space-y-1 flex flex-col text-xs font-semibold max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain">
          {navLinks.map((item) => {
            const isActive = item.match.includes(currentPath);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setIsMenuOpen(false)}
                className={`py-2.5 px-3 rounded-xl transition ${isActive
                  ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
          {!currentUser && (
            <Link
              to="/Login"
              onClick={() => setIsMenuOpen(false)}
              className="sm:hidden py-2.5 px-3 rounded-xl text-indigo-700 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-500/10"
            >
              {t('nav.signIn')}
            </Link>
          )}

          {/* Mobile Language Switcher & Install App */}
          <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-2 px-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
              <HiLanguage className="w-4 h-4 text-indigo-500" />
              {t('nav.language')}
            </span>
            <div role="group" aria-label={t('nav.language')} className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700/80 p-0.5">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const isSelected = activeLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => i18n.changeLanguage(lang.code)}
                    aria-pressed={isSelected}
                    className={`px-2 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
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

          {deferredInstallPrompt && (
            <button
              type="button"
              onClick={handleInstallApp}
              className="mt-1.5 w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <HiArrowDownTray className="w-4 h-4" />
              <span>{t('nav.installApp')}</span>
            </button>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
