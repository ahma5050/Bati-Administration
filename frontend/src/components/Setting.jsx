import { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  HiUser,
  HiLockClosed,
  HiCog6Tooth,
  HiBell,
  HiShieldCheck,
  HiCheck,
  HiCamera,
  HiQrCode,
  HiDevicePhoneMobile,
  HiComputerDesktop,
  HiDocumentText,
  HiArrowDownTray,
  HiArrowPath,
  HiCheckCircle,
  HiExclamationCircle
} from 'react-icons/hi2';
import Profile from '@/pages/Profile';

const Setting = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [activeTab, setActiveTab] = useState('profile');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Form states
  const [profileData, setProfileData] = useState({
    userName: currentUser?.userName || '',
    email: currentUser?.email || '',
    department: 'IT & Municipal Technology',
    phone: '+251 91 234 5678',
    bio: 'Municipal Technology Officer managing record archival and RBAC infrastructure.',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    systemUpdates: true,
    securityAlerts: true,
    weeklyReport: false,
  });

  // Dummy Sessions Data
  const [sessions, setSessions] = useState([
    { id: '1', device: 'Windows PC • Chrome', location: 'Bati, Ethiopia', ip: '197.156.78.12', current: true, time: 'Active now' },
    { id: '2', device: 'Samsung Galaxy A17 • Mobile App', location: 'Bati, Ethiopia', ip: '197.156.78.45', current: false, time: '2 hours ago' },
  ]);

  // Dummy Audit Logs Data
  const auditLogs = [
    { id: 'log-101', action: 'ROLE_UPDATE', target: 'Ahmed (Admin)', timestamp: '2026-10-31 09:14:02', status: 'Success' },
    { id: 'log-102', action: 'PASSWORD_RESET', target: 'Self', timestamp: '2026-10-28 14:30:11', status: 'Success' },
    { id: 'log-103', action: 'LOGIN_ATTEMPT', target: '197.156.78.12', timestamp: '2026-10-28 08:00:45', status: 'Success' },
  ];

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const revokeSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const exportAuditLogs = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + ["ID,Action,Target,Timestamp,Status", ...auditLogs.map(l => `${l.id},${l.action},${l.target},${l.timestamp},${l.status}`)].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `audit_log_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 md:p-8 w-full max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 p-6 rounded-3xl border border-slate-800/80 shadow-2xl backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <HiCog6Tooth className="w-5 h-5" />
            </span>
            <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
              System Control & Account Settings
            </h1>
          </div>
          <p className="text-xs text-slate-400 max-w-xl">
            Configure administrative profile credentials, multi-factor authentication, active sessions, and system audit logs.
          </p>
        </div>

        {saveSuccess && (
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-xs font-semibold animate-fadeIn">
            <HiCheck className="w-4 h-4" />
            Changes saved successfully!
          </div>
        )}
      </div>

      {/* Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 bg-slate-900/90 border border-slate-800/80 rounded-3xl p-4 shadow-xl backdrop-blur-md h-fit space-y-1">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${activeTab === 'profile'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
          >
            <HiUser className="w-4 h-4" />
            Profile Record
          </button>

          <button
            onClick={() => setActiveTab('sessions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${activeTab === 'sessions'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
          >
            <HiComputerDesktop className="w-4 h-4" />
            Active Sessions
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${activeTab === 'notifications'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
          >
            <HiBell className="w-4 h-4" />
            Notifications
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${activeTab === 'audit'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
          >
            <HiDocumentText className="w-4 h-4" />
            Audit Logs
          </button>
        </div>

        {/* Content Panel */}
        <div className="lg:col-span-3 bg-slate-900/90 border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-md">
          {/* TAB 1: PROFILE SETTINGS */}
          {activeTab === 'profile' && (
            <Profile />
          )}

          {/* TAB 3: ACTIVE SESSIONS */}
          {activeTab === 'sessions' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-base font-bold text-white">Active Login Sessions</h2>
                <p className="text-xs text-slate-400">Review and revoke active devices currently logged into your account.</p>
              </div>

              <div className="space-y-3">
                {sessions.map((session) => (
                  <div key={session.id} className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="p-2.5 bg-slate-900 border border-slate-800 text-indigo-400 rounded-xl">
                        {session.device.includes('Mobile') ? <HiDevicePhoneMobile className="w-5 h-5" /> : <HiComputerDesktop className="w-5 h-5" />}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-white">{session.device}</h4>
                          {session.current && (
                            <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-full">
                              This Device
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {session.location} • <span className="font-mono">{session.ip}</span> • {session.time}
                        </p>
                      </div>
                    </div>

                    {!session.current && (
                      <button
                        type="button"
                        onClick={() => revokeSession(session.id)}
                        className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold rounded-xl transition cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-base font-bold text-white">Notification Preferences</h2>
                <p className="text-xs text-slate-400">Configure delivery channels for system updates and administrative alerts.</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-slate-950/60 border border-slate-800 rounded-2xl">
                  <div>
                    <h4 className="text-xs font-bold text-white">Security & RBAC Warnings</h4>
                    <p className="text-[11px] text-slate-400">Receive alerts when user permissions, roles, or passwords change.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.securityAlerts}
                    onChange={(e) => setNotifications({ ...notifications, securityAlerts: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950/60 border border-slate-800 rounded-2xl">
                  <div>
                    <h4 className="text-xs font-bold text-white">System Health Alerts</h4>
                    <p className="text-[11px] text-slate-400">Get notified during database maintenance or system status changes.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.systemUpdates}
                    onChange={(e) => setNotifications({ ...notifications, systemUpdates: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950/60 border border-slate-800 rounded-2xl">
                  <div>
                    <h4 className="text-xs font-bold text-white">Email Digest Alerts</h4>
                    <p className="text-[11px] text-slate-400">Receive automated activity log summaries directly in your inbox.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.emailAlerts}
                    onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: AUDIT LOGS */}
          {activeTab === 'audit' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-base font-bold text-white">Security & Administrative Audit Trail</h2>
                  <p className="text-xs text-slate-400">Log entries tracking actions performed on administrative accounts.</p>
                </div>
                <button
                  type="button"
                  onClick={exportAuditLogs}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <HiArrowDownTray className="w-4 h-4" />
                  Export CSV
                </button>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                      <th className="px-4 py-3">Event ID</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Target / Source</th>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300 font-mono text-[11px]">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 text-slate-500">{log.id}</td>
                        <td className="px-4 py-3 font-semibold text-white">{log.action}</td>
                        <td className="px-4 py-3 text-slate-400">{log.target}</td>
                        <td className="px-4 py-3 text-slate-400">{log.timestamp}</td>
                        <td className="px-4 py-3 text-right">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-sans font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <HiCheckCircle className="w-3 h-3" />
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Setting;