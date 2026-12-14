import { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  HiUser,
  HiCog6Tooth,
  HiBell,
  HiShieldCheck,
  HiCheck,
  HiDevicePhoneMobile,
  HiComputerDesktop,
  HiDocumentText,
  HiArrowDownTray,
  HiArrowPath,
  HiCheckCircle,
  HiSun,
  HiMoon,
  HiArrowRightOnRectangle,
  HiGlobeAlt,
  HiClock,
} from 'react-icons/hi2';
import Profile from '@/pages/Profile';
import PaginatedListContainer from './PaginatedListContainer';
import { useTheme } from '@/context/ThemeContext';
import { signOutSuccess } from '@/redux/user/userSlice';

const DEFAULT_PREFERENCES = {
  securityAlerts: true,
  systemUpdates: true,
  emailAlerts: true,
  weeklyReport: false,
  compactFeed: false,
  soundEffects: true,
};

function parseBrowserSummary() {
  if (typeof navigator === 'undefined') {
    return { os: 'Unknown OS', browser: 'Web Browser', isMobile: false, tz: 'Africa/Addis_Ababa' };
  }
  const ua = navigator.userAgent || '';
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  let os = 'Desktop System';
  if (/Windows/i.test(ua)) os = 'Windows PC';
  else if (/Android/i.test(ua)) os = 'Android Device';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'Apple iOS';
  else if (/Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Modern Browser';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/Chrome\//i.test(ua)) browser = 'Google Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Mozilla Firefox';
  else if (/Safari\//i.test(ua)) browser = 'Apple Safari';

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Addis_Ababa';
  return { os, browser, isMobile, tz };
}

function writeLocalAuditEntry(localAuditKey, actor, action, target, severity = 'INFO') {
  try {
    const existing = JSON.parse(localStorage.getItem(localAuditKey) || '[]');
    const next = [
      {
        id: `act-${Date.now()}`,
        eventType: action,
        actor,
        message: target,
        severity,
        createdAt: new Date().toISOString(),
        status: 'Recorded',
      },
      ...(Array.isArray(existing) ? existing : []),
    ].slice(0, 25);
    localStorage.setItem(localAuditKey, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}

const Setting = () => {
  const { t } = useTranslation();
  const { currentUser } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const isSuperAdmin = currentUser?.role === 'superadmin';
  const prefKey = `bati_user_preferences_${currentUser?._id || 'guest'}`;
  const sessionKey = `bati_user_sessions_${currentUser?._id || 'guest'}`;
  const localAuditKey = `bati_local_audit_${currentUser?._id || 'guest'}`;

  const [activeTab, setActiveTab] = useState('profile');
  const [statusBanner, setStatusBanner] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem(prefKey);
      return saved ? { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) } : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  });

  const deviceInfo = useMemo(() => parseBrowserSummary(), []);

  const [sessions, setSessions] = useState(() => {
    const currentSession = {
      id: 'current-browser-session',
      device: `${deviceInfo.os} • ${deviceInfo.browser}`,
      location: `${deviceInfo.tz}`,
      detail: `${typeof window !== 'undefined' ? window.innerWidth : 1280}×${typeof window !== 'undefined' ? window.innerHeight : 800} viewport`,
      current: true,
      isMobile: deviceInfo.isMobile,
      time: 'Active right now',
    };
    try {
      const savedSecondary = localStorage.getItem(sessionKey);
      const parsed = savedSecondary ? JSON.parse(savedSecondary) : [];
      return [currentSession, ...(Array.isArray(parsed) ? parsed : [])];
    } catch {
      return [currentSession];
    }
  });

  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditSource, setAuditSource] = useState('local');
  const [severityFilter, setSeverityFilter] = useState('ALL');

  const showNotice = (message) => {
    setStatusBanner(message);
    setTimeout(() => setStatusBanner(''), 3200);
  };

  const appendLocalAudit = (action, target, severity = 'INFO') => {
    const next = writeLocalAuditEntry(
      localAuditKey,
      currentUser?.userName || 'Portal User',
      action,
      target,
      severity
    );
    if (next && auditSource === 'local') {
      setAuditLogs(next);
    }
  };

  const loadAuditLogs = async (nextSeverity = severityFilter) => {
    setAuditLoading(true);
    if (isSuperAdmin) {
      try {
        const params = new URLSearchParams();
        if (nextSeverity !== 'ALL') params.set('severity', nextSeverity);
        const res = await fetch(`/api/audit/logs?${params.toString()}`, {
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          const serverLogs = (data?.logs || []).map((log) => ({
            id: log.eventId || log._id,
            eventType: log.eventType || 'SECURITY_EVENT',
            actor: `${log.actorRole || 'System'}${log.actorSector ? ` (${log.actorSector})` : ''}`,
            message: log.message || 'Audit event recorded',
            severity: log.severity || 'INFO',
            createdAt: log.createdAt,
            status: log.severity || 'INFO',
          }));
          setAuditLogs(serverLogs);
          setAuditSource('server');
          setAuditLoading(false);
          return;
        }
      } catch {
        // Fall through to local activity log if offline/unavailable
      }
    }

    try {
      const saved = JSON.parse(localStorage.getItem(localAuditKey) || '[]');
      const base =
        Array.isArray(saved) && saved.length > 0
          ? saved
          : [
              {
                id: 'act-session-init',
                eventType: 'SESSION_VERIFIED',
                actor: currentUser?.userName || 'Current Account',
                message: `Signed in via ${deviceInfo.browser} on ${deviceInfo.os}`,
                severity: 'INFO',
                createdAt: new Date().toISOString(),
                status: 'Active',
              },
            ];
      const filtered =
        nextSeverity === 'ALL' ? base : base.filter((entry) => entry.severity === nextSeverity);
      setAuditLogs(filtered);
      setAuditSource('local');
    } catch {
      setAuditLogs([]);
    } finally {
      setAuditLoading(false);
    }
  };

  const handleTogglePreference = (key) => {
    setPreferences((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(prefKey, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handleSavePreferences = () => {
    setSavingPrefs(true);
    try {
      localStorage.setItem(prefKey, JSON.stringify(preferences));
      appendLocalAudit('PREFERENCES_UPDATED', 'Updated notification & display preferences', 'INFO');
      showNotice('Preferences saved for your account!');
    } catch {
      showNotice('Unable to persist preferences in this browser.');
    } finally {
      setTimeout(() => setSavingPrefs(false), 350);
    }
  };

  const handleResetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES);
    try {
      localStorage.setItem(prefKey, JSON.stringify(DEFAULT_PREFERENCES));
    } catch {
      // ignore
    }
    appendLocalAudit('PREFERENCES_RESET', 'Restored default notification preferences', 'INFO');
    showNotice('Default preferences restored.');
  };

  const handleThemeSwitch = (nextTheme) => {
    setTheme(nextTheme);
    appendLocalAudit('THEME_CHANGED', `Switched portal appearance to ${nextTheme} mode`, 'INFO');
    showNotice(`Switched interface to ${nextTheme === 'dark' ? 'Dark' : 'Light'} mode.`);
  };

  const revokeSession = (id) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      try {
        localStorage.setItem(sessionKey, JSON.stringify(next.filter((s) => !s.current)));
      } catch {
        // ignore
      }
      return next;
    });
    appendLocalAudit('SESSION_REVOKED', `Revoked session entry ${id}`, 'WARN');
    showNotice('Secondary session revoked.');
  };

  const handleSignOutCurrent = async () => {
    try {
      setLoggingOut(true);
      await fetch('/baseApi/UserRouter/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // still clear client session
    } finally {
      dispatch(signOutSuccess());
      setLoggingOut(false);
      navigate('/Login');
    }
  };

  const exportAuditLogs = () => {
    const header = 'ID,Severity,Event Type,Actor,Details,Timestamp';
    const rows = auditLogs.map((l) =>
      [
        l.id,
        l.severity || 'INFO',
        l.eventType,
        `"${String(l.actor || '').replace(/"/g, '""')}"`,
        `"${String(l.message || '').replace(/"/g, '""')}"`,
        l.createdAt ? new Date(l.createdAt).toISOString() : '',
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bati_audit_log_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice('Audit CSV exported.');
  };

  const navItems = [
    { id: 'profile', label: t('settings.tabProfile'), shortLabel: t('settings.tabProfile'), icon: HiUser },
    { id: 'notifications', label: t('settings.tabPreferences'), shortLabel: t('settings.tabPreferences'), icon: HiBell },
    { id: 'sessions', label: t('settings.tabSessions'), shortLabel: t('settings.tabSessions'), icon: HiComputerDesktop },
    { id: 'audit', label: t('settings.tabAudit'), shortLabel: t('settings.tabAudit'), icon: HiDocumentText },
  ];

  return (
    <div className="p-1 sm:p-4 md:p-6 w-full max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-800/80 shadow-2xl backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 shrink-0">
              <HiCog6Tooth className="w-5 h-5" />
            </span>
            <h1 className="text-lg sm:text-xl md:text-2xl font-extrabold text-white tracking-tight">
              {t('settings.title')}
            </h1>
          </div>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            {t('settings.subtitle')}
          </p>
        </div>

        {statusBanner && (
          <div className="flex items-center gap-2 px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl sm:rounded-2xl text-emerald-400 text-xs font-semibold animate-fadeIn w-full sm:w-auto">
            <HiCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">{statusBanner}</span>
          </div>
        )}
      </div>

      {/* Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 items-start">
        {/* Navigation Tabs (2x2 Grid on Mobile, Wrapped Row on Tablet, Vertical Sidebar on Desktop) */}
        <div className="lg:col-span-1 bg-slate-900/90 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 shadow-xl backdrop-blur-md">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5 sm:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'audit') {
                      loadAuditLogs(severityFilter);
                    }
                  }}
                  className={`w-full flex items-center justify-center lg:justify-start gap-2 sm:gap-2.5 px-3 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate sm:hidden lg:inline">{item.shortLabel}</span>
                  <span className="hidden sm:inline lg:hidden truncate">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Panel */}
        <div className="lg:col-span-3 bg-slate-900/90 border border-slate-800/80 rounded-2xl sm:rounded-3xl p-3 sm:p-5 md:p-7 shadow-2xl backdrop-blur-md min-w-0">
          {/* TAB 1: PROFILE SETTINGS */}
          {activeTab === 'profile' && <Profile embedded />}

          {/* TAB 2: THEME & PREFERENCES */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">{t('settings.appearanceHeading')}</h2>
                  <p className="text-xs text-slate-400">
                    {t('settings.appearanceSubtitle')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetPreferences}
                  className="self-start sm:self-auto px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-[11px] font-semibold transition cursor-pointer"
                >
                  {t('settings.resetDefaults')}
                </button>
              </div>

              {/* Theme Selector */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Portal Theme Mode
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleThemeSwitch('dark')}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition cursor-pointer text-left ${
                      theme === 'dark'
                        ? 'bg-indigo-600/15 border-indigo-500/60 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-indigo-400">
                        <HiMoon className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-white">Dark Command Mode</p>
                        <p className="text-[11px] text-slate-400">High contrast obsidian palette</p>
                      </div>
                    </div>
                    {theme === 'dark' && <HiCheckCircle className="w-5 h-5 text-indigo-400 shrink-0" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleThemeSwitch('light')}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition cursor-pointer text-left ${
                      theme === 'light'
                        ? 'bg-indigo-600/15 border-indigo-500/60 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-amber-400">
                        <HiSun className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-white">Light Daylight Mode</p>
                        <p className="text-[11px] text-slate-400">Crisp high-visibility civic theme</p>
                      </div>
                    </div>
                    {theme === 'light' && <HiCheckCircle className="w-5 h-5 text-indigo-400 shrink-0" />}
                  </button>
                </div>
              </div>

              {/* Persistent Notification Toggles */}
              <div className="space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Alert & Workspace Controls
                </span>
                {[
                  {
                    key: 'securityAlerts',
                    title: 'Security & RBAC Warnings',
                    desc: 'Receive alerts when user permissions, roles, or passwords change.',
                  },
                  {
                    key: 'systemUpdates',
                    title: 'System Health Alerts',
                    desc: 'Get notified during database maintenance or municipal portal status updates.',
                  },
                  {
                    key: 'emailAlerts',
                    title: 'Email Digest Alerts',
                    desc: 'Enable administrative notice and bulletin summaries.',
                  },
                  {
                    key: 'compactFeed',
                    title: 'Compact Dashboard Cards',
                    desc: 'Use denser card spacing for mobile & small-tablet screens.',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between gap-4 p-3.5 sm:p-4 bg-slate-950/60 border border-slate-800 rounded-2xl cursor-pointer hover:border-slate-700 transition"
                  >
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white">{item.title}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(preferences[item.key])}
                      onChange={() => handleTogglePreference(item.key)}
                      className="w-4 h-4 shrink-0 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900 cursor-pointer"
                    />
                  </label>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  disabled={savingPrefs}
                  data-saving={savingPrefs ? 'true' : undefined}
                  className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/20 transition cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed"
                >
                  {savingPrefs ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    'Save Preferences'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: ACTIVE SESSIONS */}
          {activeTab === 'sessions' && (
            <div className="space-y-5">
              <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">Active Login Sessions</h2>
                  <p className="text-xs text-slate-400">
                    Inspect this active browser session or sign out cleanly across devices.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOutCurrent}
                  disabled={loggingOut}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  <HiArrowRightOnRectangle className="w-4 h-4 shrink-0" />
                  <span>{loggingOut ? 'Signing Out...' : 'Sign Out This Device'}</span>
                </button>
              </div>

              <div className="space-y-3">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-3.5 sm:p-4 bg-slate-950/60 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <span className="p-2.5 bg-slate-900 border border-slate-800 text-indigo-400 rounded-xl shrink-0">
                        {session.isMobile ? (
                          <HiDevicePhoneMobile className="w-5 h-5" />
                        ) : (
                          <HiComputerDesktop className="w-5 h-5" />
                        )}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-xs font-bold text-white break-words">{session.device}</h4>
                          {session.current && (
                            <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-full">
                              This Device
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="inline-flex items-center gap-1">
                            <HiGlobeAlt className="w-3.5 h-3.5 text-slate-500" />
                            {session.location}
                          </span>
                          <span>•</span>
                          <span className="font-mono">{session.detail}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <HiClock className="w-3.5 h-3.5" />
                            {session.time}
                          </span>
                        </p>
                      </div>
                    </div>

                    {!session.current && (
                      <button
                        type="button"
                        onClick={() => revokeSession(session.id)}
                        className="w-full sm:w-auto px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold rounded-xl transition cursor-pointer text-center"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: AUDIT LOGS */}
          {activeTab === 'audit' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-white">Security & Administrative Audit Trail</h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
                      {auditSource === 'server' ? 'Live Server' : 'Account Activity'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isSuperAdmin
                      ? 'Live security audit stream from the municipal audit service.'
                      : 'Recent account actions recorded for your session.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <select
                    value={severityFilter}
                    onChange={(e) => {
                      const next = e.target.value;
                      setSeverityFilter(next);
                      loadAuditLogs(next);
                    }}
                    className="flex-1 sm:flex-none bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  >
                    <option value="ALL">All Severities</option>
                    <option value="INFO">INFO</option>
                    <option value="WARN">WARN</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => loadAuditLogs(severityFilter)}
                    disabled={auditLoading}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:brightness-75"
                  >
                    <HiArrowPath className={`w-4 h-4 ${auditLoading ? 'animate-spin' : ''}`} />
                    <span>{auditLoading ? 'Refreshing...' : 'Refresh'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={exportAuditLogs}
                    className="flex-1 sm:flex-none justify-center px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <HiArrowDownTray className="w-4 h-4 shrink-0" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <PaginatedListContainer
                items={auditLogs}
                pageSize={8}
                filterKey={severityFilter}
                loading={auditLoading}
                loadingText="Syncing audit trail..."
                emptyTitle="No audit entries matched this severity filter."
                containerClassName="bg-slate-950/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
                renderMobile={(pageLogs) =>
                  pageLogs.map((log) => (
                    <div key={`mob-${log.id}`} className="p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-indigo-300 break-all">
                          {log.eventType}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <HiShieldCheck className="w-3 h-3" />
                          {log.status || log.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 break-words leading-relaxed">{log.message}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 pt-1">
                        <span>Actor: {log.actor}</span>
                        <span className="font-mono">
                          {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Recent'}
                        </span>
                      </div>
                    </div>
                  ))
                }
                renderDesktop={(pageLogs) => (
                  <table className="w-full table-fixed text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                        <th className="w-[18%] px-3 py-3">Event Type</th>
                        <th className="w-[16%] px-3 py-3">Actor</th>
                        <th className="w-[37%] px-3 py-3">Details</th>
                        <th className="w-[17%] px-3 py-3">Timestamp</th>
                        <th className="w-[12%] px-3 py-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300 text-[11px]">
                      {pageLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-800/30 transition-colors align-top">
                          <td className="px-3 py-3 font-mono font-semibold text-indigo-300 break-words">
                            {log.eventType}
                          </td>
                          <td className="px-3 py-3 text-slate-300 break-words">{log.actor}</td>
                          <td className="px-3 py-3 text-slate-200 break-words leading-relaxed">{log.message}</td>
                          <td className="px-3 py-3 text-slate-400 font-mono break-words">
                            {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Recent'}
                          </td>
                          <td className="px-3 py-3 text-right">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <HiCheckCircle className="w-3 h-3 shrink-0" />
                              {log.status || log.severity}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Setting;
