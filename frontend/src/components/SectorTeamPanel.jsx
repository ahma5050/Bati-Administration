import PaginatedListContainer from './PaginatedListContainer';
import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  HiUsers,
  HiPlus,
  HiShieldCheck,
  HiBuildingOffice2,
  HiCheckCircle,
  HiXMark,
  HiTrash,
  HiArrowPath,
  HiLockClosed,
  HiNoSymbol,
  HiExclamationTriangle,
} from 'react-icons/hi2';

export default function SectorTeamPanel() {
  const { t } = useTranslation();
  const { currentUser } = useSelector((state) => state.user);
  const isSuperAdmin = currentUser?.role === 'superadmin';

  const [workers, setWorkers] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [selectedSectorId, setSelectedSectorId] = useState('');
  const [sectorInfo, setSectorInfo] = useState({ name: currentUser?.sector || '', code: '' });
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [workerToDelete, setWorkerToDelete] = useState(null);
  const [deletingWorker, setDeletingWorker] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    userName: '',
    email: '',
    password: '',
    canPublishPosts: true,
    canManageTickets: true,
    canRepost: true,
  });

  const openCreateModal = () => {
    setModalError('');
    setForm({
      userName: '',
      email: '',
      password: '',
      canPublishPosts: true,
      canManageTickets: true,
      canRepost: true,
    });
    setShowCreateModal(true);
  };

  const notify = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 3800);
  };

  const fetchWorkers = useCallback(
    async (sectorFilter = selectedSectorId) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (isSuperAdmin && sectorFilter) {
          params.set('sectorId', sectorFilter);
        }
        const res = await fetch(`/api/sector-staff?${params.toString()}`, {
          credentials: 'include',
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load department workers.');
        setWorkers(Array.isArray(data.workers) ? data.workers : []);
        if (data.sector?.name) {
          setSectorInfo(data.sector);
        }
      } catch (err) {
        notify('error', err.message);
      } finally {
        setLoading(false);
      }
    },
    [isSuperAdmin, selectedSectorId]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchWorkers('');
    }, 0);
    if (isSuperAdmin) {
      fetch('/baseApi/SectorRouter/getsectors')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.sectors) setSectors(d.sectors);
        })
        .catch(() => {});
    }
    return () => clearTimeout(timer);
  }, [fetchWorkers, isSuperAdmin]);

  const handleRegisterWorker = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!form.userName.trim() || !form.email.trim() || !form.password) {
      setModalError('Full name, email, and password are required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        userName: form.userName.trim(),
        email: form.email.trim(),
        password: form.password,
        permissions: {
          canPublishPosts: form.canPublishPosts,
          canManageTickets: form.canManageTickets,
          canRepost: form.canRepost,
        },
      };
      if (isSuperAdmin && selectedSectorId) {
        payload.sectorId = selectedSectorId;
      }

      const res = await fetch('/api/sector-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to register worker.');

      setWorkers((prev) => [data.worker, ...prev]);
      setForm({
        userName: '',
        email: '',
        password: '',
        canPublishPosts: true,
        canManageTickets: true,
        canRepost: true,
      });
      setModalError('');
      setShowCreateModal(false);
      notify('success', data.message || 'Internal worker registered.');
    } catch (err) {
      setModalError(err.message || 'Unable to register worker.');
      notify('error', err.message || 'Unable to register worker.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePermission = async (worker, key) => {
    const previousPermissions = worker.permissions || {};
    const nextPermissions = {
      ...previousPermissions,
      [key]: !previousPermissions[key],
    };
    setWorkers((prev) =>
      prev.map((w) => (w._id === worker._id ? { ...w, permissions: nextPermissions } : w))
    );
    try {
      const res = await fetch(`/api/sector-staff/${worker._id}/permissions`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ permissions: nextPermissions }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update permission.');

      setWorkers((prev) => prev.map((w) => (w._id === worker._id ? data.worker : w)));
      notify('success', `Updated permissions for ${worker.userName}.`);
    } catch (err) {
      setWorkers((prev) =>
        prev.map((w) => (w._id === worker._id ? { ...w, permissions: previousPermissions } : w))
      );
      notify('error', err.message);
    }
  };

  const handleToggleActive = async (worker) => {
    const previousActive = worker.isActive;
    const nextActive = worker.isActive === false;
    setWorkers((prev) =>
      prev.map((w) => (w._id === worker._id ? { ...w, isActive: nextActive } : w))
    );
    try {
      const res = await fetch(`/api/sector-staff/${worker._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to change worker status.');

      setWorkers((prev) => prev.map((w) => (w._id === worker._id ? data.worker : w)));
      notify('success', data.message);
    } catch (err) {
      setWorkers((prev) =>
        prev.map((w) => (w._id === worker._id ? { ...w, isActive: previousActive } : w))
      );
      notify('error', err.message);
    }
  };

  const handleConfirmDeleteWorker = async () => {
    if (!workerToDelete || deletingWorker) return;
    const targetWorker = workerToDelete;
    const previousWorkers = workers;

    setDeletingWorker(true);
    setWorkerToDelete(null);
    setWorkers((prev) => prev.filter((w) => w._id !== targetWorker._id));

    try {
      const res = await fetch(`/api/sector-staff/${targetWorker._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Failed to delete worker.');

      notify('success', 'Worker removed from department team.');
    } catch (err) {
      setWorkers(previousWorkers);
      notify('error', err.message);
    } finally {
      setDeletingWorker(false);
    }
  };

  const permissionDefs = [
    { key: 'canPublishPosts', label: 'Publish Posts', short: 'Posts' },
    { key: 'canManageTickets', label: 'Manage Tickets', short: 'Tickets' },
    { key: 'canRepost', label: 'Repost Bulletins', short: 'Repost' },
  ];

  return (
    <div className="p-1 sm:p-4 md:p-6 w-full max-w-7xl mx-auto space-y-5 text-slate-100">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/80 p-4 sm:p-6 border border-slate-800/80 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] font-bold uppercase tracking-wider">
              <HiUsers className="w-3.5 h-3.5 shrink-0" />
              <span>{t('team.badge')}</span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight">
              {t('team.title')}
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Register individual <span className="text-indigo-300 font-semibold">sector_staff</span> accounts bound strictly to{' '}
              <strong className="text-white">{sectorInfo.name || currentUser?.sector || 'your department'}</strong> and delegate granular operational permissions with zero password sharing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {isSuperAdmin && sectors.length > 0 && (
              <select
                value={selectedSectorId}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedSectorId(val);
                  fetchWorkers(val);
                }}
                className="flex-1 sm:flex-none min-w-[160px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="">{t('team.allAssigned')}</option>
                {sectors.map((sec) => (
                  <option key={sec._id} value={sec._id}>
                    {sec.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => fetchWorkers(selectedSectorId)}
              disabled={loading}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60 disabled:brightness-75"
            >
              <HiArrowPath className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? t('team.syncing') : t('common.refresh')}</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="flex-1 sm:flex-none justify-center px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-1.5 cursor-pointer transition"
            >
              <HiPlus className="w-4 h-4" />
              <span>{t('team.registerWorker')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Security Boundary Callout */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-slate-900/70 border border-slate-800 text-[11px] text-slate-300">
        <div className="flex items-center gap-2">
          <HiLockClosed className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            Workers are locked to <strong className="text-white">role: sector_staff</strong> and cannot register users, edit core sector identity, or view other bureaus.
          </span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono text-[10px]">
          {workers.length} Staff Account{workers.length === 1 ? '' : 's'}
        </span>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center gap-2.5 p-3.5 rounded-2xl text-xs font-semibold border ${
            feedback.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}
        >
          <HiCheckCircle className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Paginated Workers List (Mobile Cards < md, Desktop Table >= md) */}
      <PaginatedListContainer
        items={workers}
        pageSize={8}
        filterKey={selectedSectorId}
        loading={loading}
        loadingText={t('team.loading')}
        emptyContent={
          <div className="p-12 text-center space-y-2">
            <HiUsers className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm font-bold text-slate-200">{t('team.emptyTitle')}</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Use &ldquo;Register Worker&rdquo; above to create individual credentials for staff members inside {sectorInfo.name || currentUser?.sector}.
            </p>
          </div>
        }
        renderMobile={(pageWorkers) =>
          pageWorkers.map((worker) => {
            const isActive = worker.isActive !== false && worker.status !== 'rejected';
            return (
              <div key={`mob-${worker._id}`} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white truncate">{worker.userName}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          isActive
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        }`}
                      >
                        {isActive ? t('team.active') : t('team.suspended')}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400 truncate">{worker.email}</p>
                    <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-[10px] font-semibold">
                      <HiBuildingOffice2 className="w-3 h-3" />
                      Staff &bull; {worker.sector}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {permissionDefs.map((perm) => {
                    const enabled = Boolean(worker.permissions?.[perm.key]);
                    return (
                      <button
                        key={perm.key}
                        type="button"
                        onClick={() => handleTogglePermission(worker, perm.key)}
                        className={`px-2 py-2 rounded-xl border text-[10px] font-bold transition cursor-pointer ${
                          enabled
                            ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {enabled ? '✓ ' : ''}
                        {perm.short}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(worker)}
                    className={`flex-1 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                      isActive
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                    }`}
                  >
                    {isActive ? t('team.suspendWorker') : t('team.reactivate')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkerToDelete(worker)}
                    className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                    title="Delete worker"
                  >
                    <HiTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        }
        renderDesktop={(pageWorkers) => (
          <table className="w-full table-fixed text-left text-xs border-collapse">
            <thead className="bg-slate-950/90 text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="w-[21%] px-3 py-3.5">{t('team.workerIdentity')}</th>
                <th className="w-[19%] px-3 py-3.5">{t('team.departmentBadge')}</th>
                <th className="w-[10%] px-3 py-3.5">{t('team.status')}</th>
                <th className="w-[33%] px-3 py-3.5">{t('team.delegatedPermissions')}</th>
                <th className="w-[17%] px-3 py-3.5 text-right">{t('team.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {pageWorkers.map((worker) => {
                const isActive = worker.isActive !== false && worker.status !== 'rejected';
                return (
                  <tr key={worker._id} className="hover:bg-slate-950/40 transition-colors">
                    <td className="px-3 py-3.5 min-w-0">
                      <div className="font-bold text-white break-words">{worker.userName}</div>
                      <div className="text-[11px] font-mono text-slate-400 break-all">{worker.email}</div>
                    </td>
                    <td className="px-3 py-3.5 min-w-0">
                      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-[11px] font-semibold max-w-full break-words">
                        <HiShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span className="break-words min-w-0">Staff &bull; {worker.sector}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-[10px] font-bold border ${
                          isActive
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        }`}
                      >
                        {isActive ? t('team.active') : t('team.suspended')}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {permissionDefs.map((perm) => {
                          const enabled = Boolean(worker.permissions?.[perm.key]);
                          return (
                            <button
                              key={perm.key}
                              type="button"
                              onClick={() => handleTogglePermission(worker, perm.key)}
                              className={`px-2 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                                enabled
                                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              {enabled ? '✓ ' : '✕ '}
                              {perm.label}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(worker)}
                          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold cursor-pointer transition inline-flex items-center gap-1 ${
                            isActive
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                          }`}
                        >
                          <HiNoSymbol className="w-3.5 h-3.5" />
                          <span>{isActive ? 'Suspend' : 'Reactivate'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setWorkerToDelete(worker)}
                          className="p-1.5 rounded-xl bg-slate-950 border border-slate-800 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                          title="Delete worker"
                        >
                          <HiTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      />

      {/* Register Sector Worker Modal */}
      {showCreateModal && (
        <div
          onClick={() => setShowCreateModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 w-full max-w-lg shadow-2xl space-y-5 max-h-[92dvh] overflow-y-auto overscroll-contain"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <div>
                <h3 className="text-base font-bold text-white">Register Internal Sector Worker</h3>
                <p className="text-xs text-slate-400">
                  Automatically locked to{' '}
                  <strong className="text-indigo-300">
                    {isSuperAdmin && selectedSectorId
                      ? sectors.find((s) => s._id === selectedSectorId)?.name || sectorInfo.name
                      : sectorInfo.name || currentUser?.sector}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300 text-xs font-semibold">
                <HiNoSymbol className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleRegisterWorker} autoComplete="off" className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Worker Full Name *
                </label>
                <input
                  type="text"
                  name="staff-full-name"
                  autoComplete="off"
                  required
                  value={form.userName}
                  onChange={(e) => {
                    setModalError('');
                    setForm({ ...form, userName: e.target.value });
                  }}
                  placeholder="e.g. Ahmed Omer"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  name="staff-work-email"
                  autoComplete="off"
                  required
                  value={form.email}
                  onChange={(e) => {
                    setModalError('');
                    setForm({ ...form, email: e.target.value });
                  }}
                  placeholder="worker@bati.gov.et"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                  Initial Password * (min 6 chars)
                </label>
                <input
                  type="password"
                  name="staff-initial-password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => {
                    setModalError('');
                    setForm({ ...form, password: e.target.value });
                  }}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div className="space-y-2 p-3.5 bg-slate-950/70 border border-slate-800 rounded-2xl">
                <span className="block text-[10px] font-bold uppercase text-indigo-400">
                  Operational Delegation Permissions
                </span>
                {[
                  {
                    key: 'canPublishPosts',
                    label: 'Publish Official Posts (canPublishPosts)',
                  },
                  {
                    key: 'canManageTickets',
                    label: 'Manage & Resolve Civic Tickets (canManageTickets)',
                  },
                  {
                    key: 'canRepost',
                    label: 'Repost Bulletins to Sector Feed (canRepost)',
                  },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center justify-between gap-3 py-1 cursor-pointer"
                  >
                    <span className="text-slate-200">{opt.label}</span>
                    <input
                      type="checkbox"
                      checked={form[opt.key]}
                      onChange={(e) => setForm({ ...form, [opt.key]: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-900"
                    />
                  </label>
                ))}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  data-saving={submitting ? 'true' : undefined}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed transition"
                >
                  {submitting ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    'Register Sector Staff'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {workerToDelete && (
        <div
          onClick={() => {
            if (!deletingWorker) setWorkerToDelete(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-white/85 dark:bg-slate-950/85 backdrop-blur-md p-3 sm:p-4 overscroll-contain animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-rose-900/40 rounded-2xl sm:rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl space-y-4 text-center max-h-[92dvh] overflow-y-auto overscroll-contain"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mx-auto">
              <HiExclamationTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-white">Remove Sector Worker?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Are you sure you want to permanently remove{' '}
                <strong className="text-white">{workerToDelete.userName}</strong>
                {workerToDelete.sector ? (
                  <>
                    {' '}from <strong className="text-indigo-300">{workerToDelete.sector}</strong>
                  </>
                ) : null}
                ? This action cannot be undone and immediately revokes their staff access.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={deletingWorker}
                onClick={() => setWorkerToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingWorker}
                onClick={handleConfirmDeleteWorker}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition shadow-lg shadow-rose-600/30 cursor-pointer disabled:opacity-60"
              >
                {deletingWorker ? 'Deleting...' : 'Delete Worker'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
