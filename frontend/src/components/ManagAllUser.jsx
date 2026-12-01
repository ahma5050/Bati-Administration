import { useEffect, useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  HiShieldCheck,
  HiUserGroup,
  HiMagnifyingGlass,
  HiTrash,
  HiPencilSquare,
  HiExclamationTriangle,
  HiXMark,
  HiChevronLeft,
  HiChevronRight,
  HiBuildingOffice2,
  HiCheckCircle,
  HiSparkles
} from 'react-icons/hi2';
import VerifiedBadge from './VerifiedBadge';

const ManagAllUser = () => {
  const { currentUser } = useSelector((state) => state.user);
  const isSuperAdmin = currentUser?.role === 'superadmin';

  const [users, setUsers] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [fetching, setFetching] = useState(true);
  const [successToast, setSuccessToast] = useState(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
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

  // Fetch users and 20 sectors
  useEffect(() => {
    const fetchData = async () => {
      if (!isSuperAdmin) {
        setFetching(false);
        return;
      }
      try {
        setFetching(true);
        const [usersRes, sectorsRes] = await Promise.all([
          fetch('/baseApi/UserRouter/getusers', { credentials: 'include' }),
          fetch('/baseApi/SectorRouter/getsectors', { credentials: 'include' })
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
    };

    fetchData();
  }, [isSuperAdmin]);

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

  const handleSaveSectorAssignment = async () => {
    if (!targetAdminUser || !selectedSector) return;

    try {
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
        showNotification(`Assigned manager role for ${selectedSector}`);
      } else {
        alert(data.message || 'Failed to assign sector manager.');
      }
    } catch (err) {
      console.error('Sector assignment failed:', err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    try {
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
    }
  };

  const handleDeleteUser = async () => {
    if (!isSuperAdmin || !userToDelete) return;
    try {
      const res = await fetch(`/baseApi/UserRouter/delete/${userToDelete}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();

      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u._id !== userToDelete));
        setShowDeleteModal(false);
        setUserToDelete(null);
        showNotification('User deleted from system.');
      } else {
        alert(data.message || 'Failed to delete user');
      }
    } catch (err) {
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

  // Pagination calculation
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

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
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 rounded-2xl shadow-2xl backdrop-blur-md text-xs font-semibold animate-slideDown">
          <HiCheckCircle className="w-5 h-5 text-emerald-400" />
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
              Bati Civic Registry & Sector Appointments
            </h1>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Kentiba Executive Command: Appoint Sector Administrators, manage registered citizens, and inspect credentials.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <div className="px-3.5 sm:px-4 py-2 bg-slate-950/70 border border-slate-800 rounded-2xl text-center">
            <span className="text-[10px] text-slate-400 font-mono block">Total Registered</span>
            <span className="text-base sm:text-lg font-black text-indigo-400">{users.length}</span>
          </div>
          <div className="px-3.5 sm:px-4 py-2 bg-slate-950/70 border border-slate-800 rounded-2xl text-center">
            <span className="text-[10px] text-slate-400 font-mono block">Sector Admins</span>
            <span className="text-base sm:text-lg font-black text-emerald-400">
              {users.filter((u) => u.role === 'admin').length} / 20
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
        <div className="relative w-full sm:w-80 min-w-0">
          <HiMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name, email, or sector..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-sm"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto min-w-0">
          <span className="text-xs text-slate-400 font-mono shrink-0">Role Filter:</span>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-auto min-w-0 bg-slate-900 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 sm:py-2 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="all">All Roles ({users.length})</option>
            <option value="superadmin">Kentiba Super Admin</option>
            <option value="admin">Sector Admins</option>
            <option value="user">Registered Citizens</option>
          </select>
        </div>
      </div>

      {/* Table & Mobile Cards Container */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
        {fetching ? (
          <div className="px-6 py-16 text-center text-slate-400">
            <div className="w-7 h-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <span className="text-xs font-mono">Loading civic registry...</span>
          </div>
        ) : currentUsers.length === 0 ? (
          <div className="px-6 py-12 text-center text-slate-500 text-xs">
            No matching accounts found in the registry.
          </div>
        ) : (
          <>
            {/* Mobile Cards View (< md) */}
            <div className="md:hidden divide-y divide-slate-800/60">
              {currentUsers.map((user) => (
                <div key={`mob-${user._id}`} className="p-4 space-y-3 hover:bg-slate-800/20 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {user?.profilepic || user?.profilePicture ? (
                        <img
                          src={
                            (user.profilepic || user.profilePicture).startsWith('/uploads')
                              ? `http://localhost:5000${user.profilepic || user.profilePicture}`
                              : (user.profilepic || user.profilePicture)
                          }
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
              ))}
            </div>

            {/* Desktop Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950/80 border-b border-slate-800/80 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                    <th className="px-6 py-4.5">Personnel / Citizen</th>
                    <th className="px-6 py-4.5">Email Address</th>
                    <th className="px-6 py-4.5">Authority Level</th>
                    <th className="px-6 py-4.5">Assigned Sector Jurisdiction</th>
                    <th className="px-6 py-4.5 text-right">Actions & Permissions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 text-slate-300">
                  {currentUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-800/30 transition-colors group">
                      {/* Avatar & Name */}
                      <td className="px-6 py-4 flex items-center gap-3.5">
                        {user?.profilepic || user?.profilePicture ? (
                          <img
                            src={
                              (user.profilepic || user.profilePicture).startsWith('/uploads')
                                ? `http://localhost:5000${user.profilepic || user.profilePicture}`
                                : (user.profilepic || user.profilePicture)
                            }
                            alt="Avatar"
                            className="w-10 h-10 rounded-2xl object-cover border border-slate-700 shadow-md group-hover:border-indigo-500/50 transition-colors"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-bold text-indigo-300 border border-indigo-500/30 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 shadow-md uppercase">
                            {user?.userName ? user.userName.trim().charAt(0).toUpperCase() : 'U'}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-white block text-sm tracking-tight">
                              {user.userName}
                            </span>
                            <VerifiedBadge user={user} />
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">ID: {user._id.slice(-6)}</span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-6 py-4 text-slate-400 font-mono text-[11px]">
                        {user.email}
                      </td>

                      {/* Authority Level Badge */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide border shadow-sm ${
                            user.role === 'superadmin'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : user.role === 'admin'
                              ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                              : 'bg-slate-800 text-slate-300 border-slate-700/60'
                          }`}
                        >
                          <HiShieldCheck className="w-3.5 h-3.5" />
                          <span className="capitalize">
                            {user.role === 'superadmin'
                              ? 'Kentiba (Super Admin)'
                              : user.role === 'admin'
                              ? 'Sector Admin'
                              : 'Registered Citizen'}
                          </span>
                        </span>
                      </td>

                      {/* Sector Jurisdiction */}
                      <td className="px-6 py-4">
                        {user.role === 'superadmin' ? (
                          <span className="text-amber-400/90 font-mono text-xs flex items-center gap-1.5 font-semibold">
                            <HiBuildingOffice2 className="w-4 h-4 text-amber-400" />
                            Kentiba Executive Office (All 20 Sectors)
                          </span>
                        ) : user.role === 'admin' ? (
                          <div className="flex items-center gap-2">
                            <span className="text-emerald-400 font-medium text-xs flex items-center gap-1.5 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                              <HiBuildingOffice2 className="w-3.5 h-3.5" />
                              {user.sector || 'Unassigned Sector'}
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
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2.5">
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
            </div>
          </>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-4 bg-slate-950/60 border-t border-slate-800/80 text-xs text-slate-400">
            <div>
              Showing <span className="text-white font-semibold">{indexOfFirstUser + 1}</span> to{' '}
              <span className="text-white font-semibold">
                {Math.min(indexOfLastUser, filteredUsers.length)}
              </span> of{' '}
              <span className="text-white font-semibold">{filteredUsers.length}</span> entries
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 transition flex items-center gap-1 cursor-pointer"
              >
                <HiChevronLeft className="w-4 h-4" />
                <span className="hidden xs:inline">Previous</span>
              </button>

              <span className="px-3 py-1.5 bg-indigo-600/10 border border-indigo-500/20 rounded-xl text-indigo-300 font-semibold">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 transition flex items-center gap-1 cursor-pointer"
              >
                <span className="hidden xs:inline">Next</span>
                <HiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sector Appointment Modal */}
      {showSectorModal && targetAdminUser && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-950/80 backdrop-blur-md p-2.5 sm:p-4 animate-fadeIn overflow-y-auto">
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
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                >
                  {sectors.map((sec) => (
                    <option key={sec._id || sec.code} value={sec.name}>
                      {sec.name} ({sec.code})
                    </option>
                  ))}
                </select>
              </div>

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
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/30 cursor-pointer"
              >
                Confirm Appointment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-950/80 backdrop-blur-md p-2.5 sm:p-4 animate-fadeIn overflow-y-auto">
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
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/30 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4 animate-fadeIn overflow-y-auto">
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
