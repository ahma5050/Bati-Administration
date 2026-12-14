import { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  HiBell,
  HiOutlineBell,
  HiCheckCircle,
  HiWrenchScrewdriver,
  HiArrowPathRoundedSquare,
  HiChatBubbleLeft,
  HiShieldCheck,
  HiCheck,
  HiXMark
} from 'react-icons/hi2';
import { signOutSuccess, signinSuccess } from '@/redux/user/userSlice';

function formatRelativeTime(iso) {
  if (!iso) return 'just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

function NotificationIcon({ type }) {
  if (type === 'TICKET_STATUS') {
    return <HiWrenchScrewdriver className="w-4 h-4 text-amber-500" />;
  }
  if (type === 'STAFF_PERMISSIONS') {
    return <HiShieldCheck className="w-4 h-4 text-emerald-500" />;
  }
  if (type === 'POST_REPOST') {
    return <HiArrowPathRoundedSquare className="w-4 h-4 text-indigo-500" />;
  }
  if (type === 'POST_COMMENT') {
    return <HiChatBubbleLeft className="w-4 h-4 text-sky-500" />;
  }
  return <HiCheckCircle className="w-4 h-4 text-indigo-500" />;
}

export default function NotificationBell() {
  const { t } = useTranslation();
  const { currentUser } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [popupNotif, setPopupNotif] = useState(null);
  const [isPopupClosing, setIsPopupClosing] = useState(false);

  const containerRef = useRef(null);
  const navSeqRef = useRef(0);
  const popupTimerRef = useRef(null);
  const popupExitTimerRef = useRef(null);
  const knownNotifIdsRef = useRef(new Set());
  const hasSeededNotifsRef = useRef(false);

  const clearPopupTimers = useCallback(() => {
    if (popupTimerRef.current) {
      clearTimeout(popupTimerRef.current);
      popupTimerRef.current = null;
    }
    if (popupExitTimerRef.current) {
      clearTimeout(popupExitTimerRef.current);
      popupExitTimerRef.current = null;
    }
  }, []);

  const dismissPopupNotif = useCallback(() => {
    clearPopupTimers();
    setIsPopupClosing(true);
    popupExitTimerRef.current = setTimeout(() => {
      setPopupNotif(null);
      setIsPopupClosing(false);
      popupExitTimerRef.current = null;
    }, 220);
  }, [clearPopupTimers]);

  const showTelegramPopup = useCallback((notif) => {
    if (!notif) return;
    clearPopupTimers();
    setIsPopupClosing(false);
    setPopupNotif(notif);
    popupTimerRef.current = setTimeout(() => {
      setIsPopupClosing(true);
      popupExitTimerRef.current = setTimeout(() => {
        setPopupNotif(null);
        setIsPopupClosing(false);
        popupExitTimerRef.current = null;
      }, 220);
      popupTimerRef.current = null;
    }, 5500);
  }, [clearPopupTimers]);

  useEffect(() => () => {
    clearPopupTimers();
  }, [clearPopupTimers]);

  const fetchNotifications = useCallback(
    async ({ silent = true } = {}) => {
      if (!currentUser) return;
      if (!silent) setLoading(true);
      try {
        const res = await fetch('/api/notifications?limit=20', {
          credentials: 'include',
        });
        if (res.status === 401 || res.status === 403) {
          // Account or sector session was invalidated on server
          dispatch(signOutSuccess());
          navigate('/Login');
          return;
        }
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data.notifications) ? data.notifications : [];
          setNotifications(list);
          setUnreadCount(Number(data.unreadCount) || 0);

          if (!hasSeededNotifsRef.current) {
            hasSeededNotifsRef.current = true;
            list.forEach((n) => knownNotifIdsRef.current.add(String(n._id)));
            const newestUnread = list.find((n) => !n.isRead);
            const sessionKey = `bati_tg_popup_${currentUser?._id || 'u'}`;
            const lastShownId = sessionStorage.getItem(sessionKey);
            if (newestUnread && String(newestUnread._id) !== String(lastShownId || '')) {
              sessionStorage.setItem(sessionKey, String(newestUnread._id));
              showTelegramPopup(newestUnread);
            }
          } else {
            const incomingUnread = list.find(
              (n) => !n.isRead && !knownNotifIdsRef.current.has(String(n._id))
            );
            list.forEach((n) => knownNotifIdsRef.current.add(String(n._id)));
            if (incomingUnread) {
              const sessionKey = `bati_tg_popup_${currentUser?._id || 'u'}`;
              sessionStorage.setItem(sessionKey, String(incomingUnread._id));
              showTelegramPopup(incomingUnread);
            }
          }
        }
      } catch {
        // ignore transient network errors
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [currentUser, dispatch, navigate, showTelegramPopup]
  );

  // Also refresh session permissions periodically when user clicks bell or gains focus
  const lastSyncRef = useRef(0);
  const lastFetchRef = useRef(0);

  const syncSessionUser = useCallback(async ({ force = false } = {}) => {
    if (!currentUser) return;
    const now = Date.now();
    if (!force && now - lastSyncRef.current < 20000) return;
    lastSyncRef.current = now;
    try {
      const res = await fetch('/baseApi/UserRouter/me', { credentials: 'include' });
      if (res.status === 401 || res.status === 403) {
        dispatch(signOutSuccess());
        navigate('/Login');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        const nextUser = data?.user;
        if (nextUser) {
          const prevPerms = JSON.stringify(currentUser.permissions || {});
          const nextPerms = JSON.stringify(nextUser.permissions || {});
          const changed =
            currentUser._id !== nextUser._id ||
            currentUser.role !== nextUser.role ||
            currentUser.sector !== nextUser.sector ||
            currentUser.sectorID !== nextUser.sectorID ||
            currentUser.userName !== nextUser.userName ||
            currentUser.profilepic !== nextUser.profilepic ||
            currentUser.isActive !== nextUser.isActive ||
            currentUser.status !== nextUser.status ||
            currentUser.isVerified !== nextUser.isVerified ||
            prevPerms !== nextPerms;
          if (changed) {
            dispatch(signinSuccess({ user: nextUser }));
          }
        }
      }
    } catch {
      // ignore offline
    }
  }, [currentUser, dispatch, navigate]);

  useEffect(() => {
    if (!currentUser) return;
    const timerId = setTimeout(() => {
      lastFetchRef.current = Date.now();
      fetchNotifications({ silent: true });
    }, 100);
    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        lastFetchRef.current = Date.now();
        fetchNotifications({ silent: true });
      }
    }, 30000);

    const onFocus = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastFetchRef.current >= 15000) {
        lastFetchRef.current = now;
        fetchNotifications({ silent: true });
      }
      syncSessionUser();
    };
    window.addEventListener('focus', onFocus);

    return () => {
      clearTimeout(timerId);
      clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [currentUser, fetchNotifications, syncSessionUser]);

  useEffect(() => {
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!currentUser) return null;

  const handleMarkRead = async (notif) => {
    if (!notif.isRead) {
      setNotifications((prev) =>
        prev.map((item) => (item._id === notif._id ? { ...item, isRead: true } : item))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      try {
        await fetch(`/api/notifications/${notif._id}/read`, {
          method: 'PATCH',
          credentials: 'include',
        });
      } catch {
        // ignore
      }
    }
    setOpen(false);
    let targetUrl = notif.referenceUrl || '';
    if (!targetUrl && notif.referenceId) {
      targetUrl = notif.type === 'TICKET_STATUS' ? '/tickets' : `/?post=${notif.referenceId}`;
    }

    if (targetUrl) {
      navSeqRef.current += 1;
      const clickStamp = `nt=${navSeqRef.current}`;
      if (notif.type === 'TICKET_STATUS' && notif.referenceId && targetUrl.startsWith('/tickets')) {
        const sep = targetUrl.includes('?') ? '&' : '?';
        targetUrl = `${targetUrl}${sep}ticketId=${encodeURIComponent(notif.referenceId)}&${clickStamp}`;
      } else if (targetUrl.startsWith('/?post=')) {
        const extra = notif.type === 'POST_COMMENT' ? `&openComments=1&${clickStamp}` : `&${clickStamp}`;
        targetUrl = `${targetUrl}${extra}`;
      } else if (notif.type === 'STAFF_PERMISSIONS' && targetUrl === '/') {
        targetUrl = '/dashboard?tab=profile';
      }

      navigate(targetUrl, {
        state: {
          fromNotification: true,
          notifType: notif.type,
          referenceId: notif.referenceId,
        },
      });
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);
    try {
      await fetch('/api/notifications/read-all', {
        method: 'PATCH',
        credentials: 'include',
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) {
            fetchNotifications({ silent: false });
          }
        }}
        aria-label={t('notifications.title')}
        title={t('notifications.title')}
        className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700/80 flex items-center justify-center transition cursor-pointer shrink-0"
      >
        {unreadCount > 0 ? (
          <HiBell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        ) : (
          <HiOutlineBell className="w-4 h-4 text-slate-700 dark:text-slate-300" />
        )}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center shadow">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {popupNotif && (
        <div
          key={popupNotif._id || popupNotif.id || popupNotif.createdAt || 'telegram-popup'}
          role="status"
          aria-live="polite"
          className={`fixed inset-x-3 top-[68px] mx-auto w-auto max-w-sm sm:inset-x-auto sm:right-4 sm:top-16 sm:mx-0 sm:w-[360px] z-[90] overflow-hidden rounded-2xl border border-sky-200 bg-white/95 p-3 pb-3.5 shadow-[0_16px_40px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-sky-500/30 dark:bg-slate-900/95 dark:shadow-[0_18px_42px_rgba(0,0,0,0.65)] ${
            isPopupClosing ? 'animate-telegram-out pointer-events-none' : 'animate-telegram-in'
          }`}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-sky-500/15 dark:bg-sky-400/15">
            <div className="h-full bg-gradient-to-r from-sky-500 via-cyan-400 to-indigo-500 animate-telegram-progress" />
          </div>
          <div className="flex items-start gap-2.5">
            <button
              type="button"
              onClick={() => {
                const target = popupNotif;
                dismissPopupNotif();
                handleMarkRead(target);
              }}
              className="flex min-w-0 flex-1 items-start gap-2.5 text-left cursor-pointer"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500/15 border border-sky-500/30">
                <NotificationIcon type={popupNotif.type} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    {t('notifications.batiAlert')}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                    {formatRelativeTime(popupNotif.createdAt)}
                  </span>
                </div>
                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                  {popupNotif.title}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                  {popupNotif.message}
                </p>
              </div>
            </button>
            <button
              type="button"
              aria-label="Close alert popup"
              onClick={dismissPopupNotif}
              className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            >
              <HiXMark className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-full sm:mt-2.5 w-[calc(100vw-24px)] sm:w-80 md:w-96 max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                {t('notifications.municipalAlerts')}
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {unreadCount > 0 ? t('notifications.unreadUpdates', { count: unreadCount }) : t('notifications.allCaughtUp')}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-600/30 text-[10px] font-bold transition cursor-pointer"
              >
                <HiCheck className="w-3 h-3" />
                <span>{t('notifications.markAllRead')}</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800/80">
            {loading && notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {t('notifications.loading')}
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center space-y-1">
                <HiOutlineBell className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('notifications.noAlerts')}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('notifications.noAlertsDesc')}
                </p>
              </div>
            ) : (
              notifications.map((notif) => (
                <button
                  key={notif._id}
                  type="button"
                  onClick={() => handleMarkRead(notif)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer ${
                    notif.isRead
                      ? 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      : 'bg-indigo-50/70 dark:bg-indigo-950/25 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/40'
                  }`}
                >
                  <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0 mt-0.5">
                    <NotificationIcon type={notif.type} />
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {notif.title}
                      </p>
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug line-clamp-2">
                      {notif.message}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                      {formatRelativeTime(notif.createdAt)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
