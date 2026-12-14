import { useEffect, useState, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  HiShieldCheck,
  HiUserGroup,
  HiMagnifyingGlass,
  HiTrash,
  HiPencilSquare,
  HiExclamationTriangle,
  HiXMark,
  HiBuildingOffice2,
  HiCheckCircle,
  HiArrowPath
} from 'react-icons/hi2';
import VerifiedBadge from './VerifiedBadge';
import PaginatedListContainer from './PaginatedListContainer';
import { resolveMediaUrl } from '@/utils/media';

const ManagAllUser = () => {
  const { t } = useTranslation();
  const { currentUser } = useSelector((state) => state.user);
  const isSuperAdmin = currentUser?.role === 'superadmin';

  const [users, setUsers] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [fetching, setFetching] = useState(true);
  const [successToast, setSuccessToast] = useState(null);
  const usersPerPage = 7;

  // Modal states for safe deletion
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Modal states for editing user profile
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState({ id: '', userName: '', email: '' });

  // Modal states for Assigning Sector to an Admin
  const [showSectorModal, setShowSectorModal] = useState(false);
  const [targetAdminUser, setTargetAdminUser] = useState(null);
  const [selectedSector, setSelectedSector] = useState('');
  const [savingAction, setSavingAction] = useState(false);

  const fetchData = useCallback(async ({ showSpinner = true } = {}) => {
    if (!isSuperAdmin) {
      setFetching(false);
      return;
    }
    try {
      if (showSpinner) setFetching(true);
      const [usersRes, sectorsRes] = await Promise.all([
        fetch('/baseApi/UserRouter/getusers', { credentials: 'include', cache: 'no-store' }),
        fetch('/baseApi/SectorRouter/getsectors', { credentials: 'include', cache: 'no-store' })
      ]);

      const usersData = await usersRes.json();
      const sectorsData = await sectorsRes.json();

      if (usersRes.ok && usersData.users) {
        setUsers(usersData.users);
      }
      if (sectorsRes.ok && sectorsData.sectors) {
        setSectors(sectorsData.sectors);
      }
    } catch (err) {
      console.error('Failed to fetch users or sectors:', err);
    } finally {
      setFetching(false);
    }
  }, [isSuperAdmin]);

  // Fetch users and 20 sectors
  useEffect(() => {
    const timerId = setTimeout(() => {
      fetchData({ showSpinner: false });
    }, 0);
    return () => clearTimeout(timerId);
  }, [fetchData]);

  const showNotification = (msg) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  const handleToggleVerification = async (user) => {
    if (!isSuperAdmin) return;
    try {
      const res = await fetch(`/baseApi/UserRouter/verify-account/${user._id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isVerified: !user.isVerified }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUsers((prev) => prev.map((u) => (u._id === user._id ? data.user : u)));
        showNotification(data.message || 'Verification status updated.');
      } else {
        alert(data.message || 'Failed to update verification.');
      }
    } catch (err) {
      console.error('Verification toggle failed:', err);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (!isSuperAdmin) return;

    // If changing to 'admin', open sector selection modal to assign jurisdiction
    if (newRole === 'admin') {
      const target = users.find((u) => u._id === userId);
      setTargetAdminUser(target);
      setSelectedSector(target?.sector || (sectors.length > 0 ? sectors[0].name : ''));
      setSectorModalError('');
      setShowSectorModal(true);
      return;
    }

    try {
      const res = await fetch(`/baseApi/UserRouter/update-role/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role: newRole, sector: newRole === 'superadmin' ? 'Office of the Mayor (Kentiba Office)' : '' }),
      });
      const data = await res.json();

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: newRole, sector: newRole === 'superadmin' ? 'Office of the Mayor (Kentiba Office)' : '' } : u))
        );
        showNotification('User authority updated successfully.');
      } else {
        alert(data.message || 'Failed to update role');
      }
    } catch (err) {
      console.error('Role update failed:', err);
    }
  };

  const [sectorModalError, setSectorModalError] = useState('');

  const handleSaveSectorAssignment = async () => {
    if (!targetAdminUser || !selectedSector) return;
    setSectorModalError('');

    try {
      setSavingAction(true);
      const res = await fetch(`/baseApi/UserRouter/update-role/${targetAdminUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role: 'admin', sector: selectedSector }),
      });
      const data = await res.json();

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u._id === targetAdminUser._id ? { ...u, role: 'admin', sector: selectedSector } : u
          )
        );
        setShowSectorModal(false);
        setTargetAdminUser(null);
        setSectorModalError('');
        showNotification(`Assigned manager role for ${selectedSector}`);
      } else {
        setSectorModalError(data.message || 'Failed to assign sector manager.');
      }
    } catch (err) {
      console.error('Sector assignment failed:', err);
      setSectorModalError('Network error while assigning sector manager.');
    } finally {
      setSavingAction(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    try {
      setSavingAction(true);
      const res = await fetch(`/baseApi/UserRouter/update-profile/${editingUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userName: editingUser.userName, email: editingUser.email }),
      });
      const data = await res.json();

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u._id === editingUser.id ? { ...u, userName: editingUser.userName, email: editingUser.email } : u))
        );
        setShowEditModal(false);
        showNotification('User profile updated successfully.');
      } else {
        alert(data.message || 'Failed to update profile');
      }
    } catch (err) {
      console.error('Profile update failed:', err);
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!isSuperAdmin || !userToDelete) return;
    const deletedUserId = userToDelete;
    const previousUsers = users;

    setUsers((prev) => prev.filter((u) => u._id !== deletedUserId));
    setShowDeleteModal(false);
    setUserToDelete(null);

    try {
      const res = await fetch(`/baseApi/UserRouter/delete/${deletedUserId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        showNotification('User deleted from system.');
      } else {
        setUsers(previousUsers);
        alert(data.message || 'Failed to delete user');
      }
    } catch (err) {
      setUsers(previousUsers);
      console.error('Delete failed:', err);
    }
  };

  // Filter users by search term and role
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.sector?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  if (!isSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <HiExclamationTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Kentiba Authority Access Required</h2>
        <p className="text-xs text-slate-400 max-w-md">
          Only the Kentiba (Super Admin) Executive Office possesses permission to view, manage, and assign sector administrator roles.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fadeIn">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 bg-emerald-50/95 dark:bg-emerald-950/90 border border-emerald-200 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300 rounded-2xl shadow-2xl backdrop-blur-md text-xs font-semibold animate-slideDown">
          <HiCheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
              <HiUserGroup className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>
            <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              {t('users.title')}
            </h1>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t('users.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <div className="px-3.5 sm:px-4 py-2 bg-slate-950/70 border border-slate-800 rounded-2xl text-center">
            <span className="text-[10px] text-slate-400 font-mono block">{t('users.totalRegistered')}</span>
            <span className="text-base sm:text-lg font-black text-indigo-400">{users.length}</span>
          </div>
          <div className="px-3.5 sm:px-4 py-2 bg-slate-950/70 border border-slate-800 rounded-2xl text-center">
            <span className="text-[10px] text-slate-400 font-mono block">{t('users.sectorAdmins')}</span>
            <span className="text-base sm:text-lg font-black text-emerald-400">
              {users.filter((u) => u.role === 'admin').length} / 20
            </span>
          </div>
        </div>
      </div>

      {/* Paginated Civic Registry Container */}
      <PaginatedListContainer
        items={filteredUsers}
        pageSize={usersPerPage}
        filterKey={`${searchTerm}|${roleFilter}`}
        loading={fetching}
        loadingText={t('users.loading')}
        emptyTitle={t('users.emptyTitle')}
        containerClassName="bg-slate-900/90 border border-slate-800/80 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md"
        toolbar={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
            <div className="relative w-full sm:w-80 min-w-0">
              <HiMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder={t('users.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-sm"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto min-w-0">
              <span className="text-xs text-slate-400 font-mono shrink-0">{t('users.roleFilter')}</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="flex-1 sm:flex-none sm:w-auto min-w-0 bg-slate-900 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 sm:py-2 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="all">{t('users.allRoles', { count: users.length })}</option>
                <option value="superadmin">{t('users.superAdmin')}</option>
                <option value="admin">{t('users.sectorAdmins')}</option>
                <option value="user">{t('users.citizens')}</option>
              </select>
              <button
                type="button"
                onClick={() => fetchData({ showSpinner: true })}
                disabled={fetching}
                title="Refresh users and sectors"
                className="px-3 py-2.5 sm:py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition shrink-0 disabled:opacity-60 disabled:brightness-75"
              >
                <HiArrowPath className={`w-4 h-4 ${fetching ? 'animate-spin' : ''}`} />
                <span className="hidden xs:inline sm:inline">{fetching ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>
        }
        renderMobile={(pageUsers) =>
          pageUsers.map((user) => (
                <div key={`mob-${user._id}`} className="p-4 space-y-3 hover:bg-slate-800/20 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {user?.profilepic || user?.profilePicture ? (
                        <img
                          src={resolveMediaUrl(user.profilepic || user.profilePicture)}
                          alt="Avatar"
                          className="w-10 h-10 rounded-2xl object-cover border border-slate-700 shadow-md shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-bold text-indigo-300 border border-indigo-500/30 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 shadow-md uppercase shrink-0">
                          {user?.userName ? user.userName.trim().charAt(0).toUpperCase() : 'U'}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-semibold text-white text-sm tracking-tight truncate">
                            {user.userName}
                          </span>
                          <VerifiedBadge user={user} />
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono truncate">{user.email}</p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                        user.role === 'superadmin'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : user.role === 'admin'
                          ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                          : 'bg-slate-800 text-slate-300 border-slate-700/60'
                      }`}
                    >
                      {user.role === 'superadmin' ? 'Kentiba' : user.role === 'admin' ? 'Admin' : 'Citizen'}
                    </span>
                  </div>

                  {user.role === 'admin' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/60 px-3 py-2 rounded-xl border border-slate-800/70">
                      <span className="text-emerald-400 font-medium text-[11px] flex items-center gap-1.5 min-w-0 truncate">
                        <HiBuildingOffice2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{user.sector || 'Unassigned Sector'}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setTargetAdminUser(user);
                          setSelectedSector(user.sector || (sectors[0]?.name || ''));
                          setShowSectorModal(true);
                        }}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 underline font-mono cursor-pointer shrink-0"
                      >
                        Reassign
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      className="flex-1 min-w-[130px] bg-slate-950 border border-slate-700/80 text-slate-200 text-xs rounded-xl px-2.5 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                    >
                      <option value="user">Citizen (User)</option>
                      <option value="admin">Sector Admin</option>
                      <option value="superadmin">Kentiba Superadmin</option>
                    </select>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleVerification(user)}
                        className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold transition cursor-pointer ${
                          user.isVerified
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : 'bg-slate-800/80 border-slate-700 text-slate-300'
                        }`}
                      >
                        {user.isVerified ? 'Verified' : 'Verify'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUser({ id: user._id, userName: user.userName, email: user.email });
                          setShowEditModal(true);
                        }}
                        className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition cursor-pointer"
                        title="Edit User Profile"
                      >
                        <HiPencilSquare className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserToDelete(user._id);
                          setShowDeleteModal(true);
                        }}
                        className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
                        title="Delete User"
                      >
                        <HiTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
          ))
        }
        renderDesktop={(pageUsers) => (
          <table className="w-full table-fixed text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800/80 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                <th className="w-[19%] px-2.5 lg:px-3.5 py-4">{t('users.personnelCitizen')}</th>
                <th className="w-[18%] px-2.5 lg:px-3.5 py-4">{t('users.emailAddress')}</th>
                <th className="w-[14%] px-2.5 lg:px-3.5 py-4">{t('users.authorityLevel')}</th>
                <th className="w-[22%] px-2.5 lg:px-3.5 py-4">{t('users.assignedSector')}</th>
                <th className="w-[27%] px-2.5 lg:px-3.5 py-4 text-right">{t('users.actionsPermissions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-slate-300">
              {pageUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-800/30 transition-colors group">
                      {/* Avatar & Name */}
                      <td className="px-3.5 py-3.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                        {user?.profilepic || user?.profilePicture ? (
                          <img
                            src={resolveMediaUrl(user.profilepic || user.profilePicture)}
                            alt="Avatar"
                            className="w-8 h-8 rounded-2xl object-cover border border-slate-700 shadow-md group-hover:border-indigo-500/50 transition-colors shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-2xl flex items-center justify-center text-xs font-bold text-indigo-300 border border-indigo-500/30 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 shadow-md uppercase shrink-0">
                            {user?.userName ? user.userName.trim().charAt(0).toUpperCase() : 'U'}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="font-semibold text-white block text-xs tracking-tight truncate">
                              {user.userName}
                            </span>
                            <VerifiedBadge user={user} />
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">ID: {user._id.slice(-6)}</span>
                        </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-3.5 py-3.5 text-slate-400 font-mono text-[11px] break-all">
                        {user.email}
                      </td>

                      {/* Authority Level Badge */}
                      <td className="px-3.5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide border shadow-sm max-w-full ${
                            user.role === 'superadmin'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : user.role === 'admin'
                              ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                              : 'bg-slate-800 text-slate-300 border-slate-700/60'
                          }`}
                        >
                          <HiShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span className="capitalize break-words">
                            {user.role === 'superadmin'
                              ? 'Kentiba (Super Admin)'
                              : user.role === 'admin'
                              ? 'Sector Admin'
                              : 'Registered Citizen'}
                          </span>
                        </span>
                      </td>

                      {/* Sector Jurisdiction */}
                      <td className="px-3.5 py-3.5">
                        {user.role === 'superadmin' ? (
                          <span className="text-amber-400/90 font-mono text-[11px] flex items-start gap-1.5 font-semibold break-words">
                            <HiBuildingOffice2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <span>Kentiba Executive Office (All 20 Sectors)</span>
                          </span>
                        ) : user.role === 'admin' ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-emerald-400 font-medium text-[11px] inline-flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 break-words max-w-full">
                              <HiBuildingOffice2 className="w-3.5 h-3.5 shrink-0" />
                              <span className="break-words">{user.sector || 'Unassigned Sector'}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setTargetAdminUser(user);
                                setSelectedSector(user.sector || (sectors[0]?.name || ''));
                                setShowSectorModal(true);
                              }}
                              className="text-[10px] text-indigo-400 hover:text-indigo-300 underline font-mono cursor-pointer"
                            >
                              Reassign
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-500 text-xs italic">
                            Citizen Account
                          </span>
                        )}
                      </td>

                      {/* Actions: Role Dropdown, Edit & Delete */}
                      <td className="px-3.5 py-3.5 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <select
                            value={user.role}
                            onChange={(e) => handleRoleChange(user._id, e.target.value)}
                            className="bg-slate-950 border border-slate-700/80 hover:border-indigo-500/50 text-slate-200 text-xs rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all cursor-pointer shadow-inner"
                          >
                            <option value="user">Citizen (User)</option>
                            <option value="admin">Sector Admin</option>
                            <option value="superadmin">Kentiba Superadmin</option>
                          </select>

                          {/* Cryptographic Verification Badge Toggle */}
                          <button
                            type="button"
                            onClick={() => handleToggleVerification(user)}
                            className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition cursor-pointer shadow-sm ${
                              user.isVerified
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25'
                                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-emerald-500/40'
                            }`}
                            title={user.isVerified ? 'Revoke Verification Badge' : 'Issue Super Admin Cryptographic Verification'}
                          >
                            {user.isVerified ? 'Verified' : 'Verify'}
                          </button>

                          {/* Edit Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUser({ id: user._id, userName: user.userName, email: user.email });
                              setShowEditModal(true);
                            }}
                            className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition cursor-pointer shadow-sm"
                            title="Edit User Profile"
                          >
                            <HiPencilSquare className="w-4 h-4" />
                          </button>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setUserToDelete(user._id);
                              setShowDeleteModal(true);
                            }}
                            className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:text-rose-400 hover:bg-rose-500/20 transition cursor-pointer shadow-sm"
                            title="Delete User"
                          >
                            <HiTrash className="w-4 h-4 hover:text-rose-400" />
                          </button>
                        </div>
                      </td>
                    </tr>
              ))}
            </tbody>
          </table>
        )}
      />

      {/* Sector Appointment Modal */}
      {showSectorModal && targetAdminUser && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-white/85 dark:bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-4 animate-fadeIn overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl space-y-5 my-auto max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <HiBuildingOffice2 className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">Appoint Sector Administrator</h3>
                  <p className="text-xs text-slate-400 font-mono">Assign 1 of 20 municipal sectors</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowSectorModal(false);
                  setTargetAdminUser(null);
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs">
                <span className="text-slate-500 block">Designated Official:</span>
                <span className="text-white font-bold text-sm">{targetAdminUser.userName}</span>
                <span className="text-slate-400 font-mono block text-[11px]">{targetAdminUser.email}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Sector from the 20 Municipal Bureaus:
                </label>
                <select
                  value={selectedSector}
                  onChange={(e) => {
                    setSectorModalError('');
                    setSelectedSector(e.target.value);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                >
                  {sectors.map((sec) => (
                    <option key={sec._id || sec.code} value={sec.name}>
                      {sec.name} ({sec.code}){sec.headName ? ` — Head: ${sec.headName}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {sectorModalError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium leading-relaxed">
                  {sectorModalError}
                </div>
              )}

              <p className="text-[11px] text-slate-400 leading-relaxed bg-indigo-950/30 p-3 rounded-xl border border-indigo-500/20">
                ℹ️ Once appointed, this administrator will receive authority to publish, update, and manage official bulletins and 24-hr status stories specifically under this sector.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setShowSectorModal(false);
                  setTargetAdminUser(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSectorAssignment}
                disabled={savingAction}
                data-saving={savingAction ? 'true' : undefined}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/30 cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed"
              >
                {savingAction ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Saving...</span>
                  </>
                ) : (
                  'Confirm Appointment'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-white/85 dark:bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-4 animate-fadeIn overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl max-w-md w-full p-4 sm:p-6 shadow-2xl space-y-4 my-auto max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Edit User Credentials</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name / Username</label>
                <input
                  type="text"
                  required
                  value={editingUser.userName}
                  onChange={(e) => setEditingUser({ ...editingUser, userName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAction}
                  data-saving={savingAction ? 'true' : undefined}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/30 cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed"
                >
                  {savingAction ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-white/85 dark:bg-slate-950/85 backdrop-blur-md p-3 sm:p-4 animate-fadeIn overflow-y-auto">
          <div className="bg-slate-900 border border-rose-900/40 rounded-2xl sm:rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl space-y-4 text-center my-auto max-h-[92dvh] overflow-y-auto">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mx-auto">
              <HiExclamationTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white">Revoke & Delete Account?</h3>
              <p className="text-xs text-slate-400 mt-1">
                This action is irreversible and will permanently delete this citizen or administrator from the Bati municipal database.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setUserToDelete(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagAllUser;
