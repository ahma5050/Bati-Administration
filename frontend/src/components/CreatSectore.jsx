import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { resolveMediaUrl } from '@/utils/media';
import PaginatedListContainer from './PaginatedListContainer';
import {
    HiBuildingOffice2,
    HiTrash,
    HiPencilSquare,
    HiArrowPath,
    HiCheckCircle,
    HiXMark,
    HiExclamationTriangle,
    HiMagnifyingGlass,
    HiPlus,
    HiPhone,
    HiEnvelope,
    HiUser,
    HiMapPin,
    HiShieldExclamation,
    HiNoSymbol,
} from 'react-icons/hi2';

const CreatSectore = () => {
    const { t } = useTranslation();
    // 🌟 Pull authenticated user from Redux store to verify Super Admin privileges
    const { currentUser } = useSelector((state) => state.user);
    const isSuperAdmin = currentUser?.isSuperAdmin || currentUser?.role === 'superadmin';

    const [offices, setOffices] = useState([]);
    const [loading, setLoading] = useState(() => Boolean(isSuperAdmin));
    const [errorMessage, setErrorMessage] = useState(null);
    const [modalError, setModalError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    // Search & Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [itemsPerPage, setItemsPerPage] = useState(8);

    // Modal States
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // Form & Selection States
    const [officeToDelete, setOfficeToDelete] = useState(null);
    const [editingOffice, setEditingOffice] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        headName: '',
        email: '',
        phone: '',
        location: '',
        description: '',
        operatingStart: '08:00',
        operatingEnd: '17:00',
        operatingDays: 'Mon, Tue, Wed, Thu, Fri',
    });
    const [profileFile, setProfileFile] = useState(null);
    const [profilePreview, setProfilePreview] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    // Fetch Sector Offices from Backend (Restricted to Super Admin)
    const fetchOffices = useCallback(async ({ showSpinner = true } = {}) => {
        if (!isSuperAdmin) return;

        try {
            if (showSpinner) {
                setLoading(true);
            }
            setErrorMessage(null);

            const res = await fetch('/baseApi/SectorRouter/getsectors', {
                credentials: 'include',
                cache: 'no-store',
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Failed to fetch sector offices.');
            }

            setOffices(data.sectors || data);
        } catch (err) {
            setErrorMessage(err.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    }, [isSuperAdmin]);

    useEffect(() => {
        let cancelled = false;
        if (!isSuperAdmin) {
            return undefined;
        }
        (async () => {
            try {
                const res = await fetch('/baseApi/SectorRouter/getsectors', {
                    credentials: 'include',
                });
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.message || 'Failed to fetch sector offices.');
                }
                if (!cancelled) {
                    setOffices(data.sectors || data);
                    setErrorMessage(null);
                }
            } catch (err) {
                if (!cancelled) {
                    setErrorMessage(err.message || 'An unexpected error occurred.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [isSuperAdmin]);

    // Filter Offices based on search
    const filteredOffices = useMemo(() => {
        return offices.filter(
            (office) =>
                office.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                office.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                office.headName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                office.location?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [offices, searchTerm]);

    // Seed / restore missing default 20 municipal sectors
    const handleSeedDefaultSectors = async () => {
        if (!isSuperAdmin) return;
        try {
            setActionLoading(true);
            const res = await fetch('/baseApi/SectorRouter/seed-defaults', {
                method: 'POST',
                credentials: 'include',
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to sync default sectors.');
            if (Array.isArray(data.sectors)) {
                setOffices(data.sectors);
            }
            setSuccessMessage(data.message || 'Official 20 sectors synced.');
            setTimeout(() => setSuccessMessage(null), 3500);
        } catch (err) {
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(null), 4000);
        } finally {
            setActionLoading(false);
        }
    };

    // Handle Create / Add Sector Office
    const handleCreateOffice = async (e) => {
        e.preventDefault();
        if (!isSuperAdmin) return;

        try {
            setActionLoading(true);
            const payload = new FormData();
            payload.append('name', formData.name);
            payload.append('code', formData.code);
            payload.append('headName', formData.headName);
            payload.append('email', formData.email);
            payload.append('phone', formData.phone);
            payload.append('location', formData.location);
            payload.append('description', formData.description);
            payload.append(
                'operatingHours',
                JSON.stringify({
                    start: formData.operatingStart || '08:00',
                    end: formData.operatingEnd || '17:00',
                    days: (formData.operatingDays || 'Mon, Tue, Wed, Thu, Fri')
                        .split(',')
                        .map((d) => d.trim())
                        .filter(Boolean),
                    timezone: 'Africa/Addis_Ababa',
                })
            );
            if (profileFile) payload.append('profileImage', profileFile);

            const res = await fetch('/baseApi/SectorRouter/create', {
                method: 'POST',
                credentials: 'include',
                body: payload,
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Failed to create sector office.');
            }

            setOffices([data.sector || data, ...offices]);
            setModalError(null);
            setShowAddModal(false);
            setFormData({
                name: '',
                code: '',
                headName: '',
                email: '',
                phone: '',
                location: '',
                description: '',
                operatingStart: '08:00',
                operatingEnd: '17:00',
                operatingDays: 'Mon, Tue, Wed, Thu, Fri',
            });
            setProfileFile(null);
            setProfilePreview('');
            setSuccessMessage('Sector office created successfully.');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setModalError(err.message);
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(null), 4000);
        } finally {
            setActionLoading(false);
        }
    };

    // Open Edit Modal
    const openEditModal = (office) => {
        if (!isSuperAdmin) return;
        setModalError(null);
        setEditingOffice(office);
        setFormData({
            name: office.name || '',
            code: office.code || '',
            headName: office.headName || '',
            email: office.email || '',
            phone: office.phone || '',
            location: office.location || '',
            description: office.description || '',
            operatingStart: office.operatingHours?.start || '08:00',
            operatingEnd: office.operatingHours?.end || '17:00',
            operatingDays: Array.isArray(office.operatingHours?.days) && office.operatingHours.days.length > 0
                ? office.operatingHours.days.join(', ')
                : 'Mon, Tue, Wed, Thu, Fri',
        });
        const imgUrl = office.profileImage || office.profilePic || '';
        setProfileFile(null);
        setProfilePreview(imgUrl ? resolveMediaUrl(imgUrl) : '');
        setShowEditModal(true);
    };

    // Handle Update Office
    const handleUpdateOffice = async (e) => {
        e.preventDefault();
        if (!editingOffice || !isSuperAdmin) return;
        setModalError(null);

        const assignedAdminName = editingOffice?.assignedAdmin?.userName || '';
        if (assignedAdminName) {
            const normHead = String(formData.headName || '').trim().replace(/\s+/g, ' ').toLowerCase();
            const normAdmin = String(assignedAdminName).trim().replace(/\s+/g, ' ').toLowerCase();
            if (!normHead || normHead !== normAdmin) {
                setModalError(
                    `Sector Head and Sector Admin must be the same person. Assigned Sector Admin for "${editingOffice.name}" is "${assignedAdminName}".`
                );
                return;
            }
        }

        try {
            setActionLoading(true);
            const payload = new FormData();
            payload.append('name', formData.name);
            payload.append('code', formData.code);
            payload.append('headName', formData.headName);
            payload.append('email', formData.email);
            payload.append('phone', formData.phone);
            payload.append('location', formData.location);
            payload.append('description', formData.description);
            payload.append(
                'operatingHours',
                JSON.stringify({
                    start: formData.operatingStart || '08:00',
                    end: formData.operatingEnd || '17:00',
                    days: (formData.operatingDays || 'Mon, Tue, Wed, Thu, Fri')
                        .split(',')
                        .map((d) => d.trim())
                        .filter(Boolean),
                    timezone: 'Africa/Addis_Ababa',
                })
            );
            if (profileFile) payload.append('profileImage', profileFile);

            const res = await fetch(`/baseApi/SectorRouter/update/${editingOffice._id}`, {
                method: 'PUT',
                credentials: 'include',
                body: payload,
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Failed to update sector office.');
            }

            setOffices(offices.map((o) => (o._id === editingOffice._id ? (data.sector || data) : o)));
            setModalError(null);
            setShowEditModal(false);
            setEditingOffice(null);
            setSuccessMessage('Sector office updated successfully.');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setModalError(err.message);
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(null), 4000);
        } finally {
            setActionLoading(false);
        }
    };

    // Handle Delete Office (Optimistic for instant UI response)
    const handleDeleteOffice = async () => {
        if (!officeToDelete || !isSuperAdmin) return;
        const deletedOffice = officeToDelete;
        const previousOffices = offices;

        setOffices((prev) => prev.filter((o) => o._id !== deletedOffice._id));
        setShowDeleteModal(false);
        setOfficeToDelete(null);

        try {
            const res = await fetch(`/baseApi/SectorRouter/delete/${deletedOffice._id}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data.message || 'Failed to delete sector office.');
            }

            setSuccessMessage('Sector office deleted permanently.');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setOffices(previousOffices);
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(null), 4000);
        }
    };

    // Toggle Sector Active / Suspended Status (Safety Switch + Session Cascade)
    const handleToggleSectorStatus = async (office) => {
        if (!office || !isSuperAdmin) return;
        const nextStatus = office.status === 'inactive' ? 'active' : 'inactive';
        if (
            nextStatus === 'inactive' &&
            !window.confirm(
                `Suspend "${office.name}"? All Sector Admin and Sector Staff active sessions for this department will be immediately invalidated.`
            )
        ) {
            return;
        }
        const prevStatus = office.status;
        setOffices((prev) =>
            prev.map((item) => (item._id === office._id ? { ...item, status: nextStatus } : item))
        );
        try {
            const res = await fetch(`/baseApi/SectorRouter/status/${office._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ status: nextStatus }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to update sector status.');

            setOffices((prev) =>
                prev.map((item) => (item._id === office._id ? data.sector : item))
            );
            setSuccessMessage(data.message);
            setTimeout(() => setSuccessMessage(null), 4000);
        } catch (err) {
            setOffices((prev) =>
                prev.map((item) => (item._id === office._id ? { ...item, status: prevStatus } : item))
            );
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(null), 4000);
        }
    };

    // 🌟 ACCESS DENIED GUARD: If user is not logged in as a Super Admin, block page render
    if (!isSuperAdmin) {
        return (
            <div className="p-6 md:p-16 w-full max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[70vh] text-center space-y-4 font-sans">
                <div className="p-5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-3xl shadow-xl">
                    <HiShieldExclamation className="w-12 h-12" />
                </div>
                <div className="space-y-1">
                    <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">Access Restricted</h2>
                    <p className="text-xs md:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                        This municipal sector administration management panel is strictly restricted to <strong className="text-white">Super Administrators</strong>. Regular departmental administrators do not have clearance to view or modify this registry.
                    </p>
                </div>
                <div className="pt-2">
                    <span className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-slate-400">
                        Error Code: 403_SUPER_ADMIN_REQUIRED
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="p-1 sm:p-4 md:p-8 w-full max-w-7xl mx-auto space-y-4 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">

            {/* --- TOP SECTION --- */}
            <div className="space-y-4">
                {/* Header Banner */}
                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/80 p-4 sm:p-5 md:p-6 border border-slate-800/80 shadow-2xl backdrop-blur-2xl">
                    <div className="absolute -right-10 -top-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5 min-w-0">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] sm:text-xs font-semibold tracking-wide uppercase">
                                <HiBuildingOffice2 className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{t('sectors.badge')}</span>
                            </div>
                            <h1 className="text-lg sm:text-xl md:text-2xl font-black text-white tracking-tight">
                                {t('sectors.title')}
                            </h1>
                            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                                {t('sectors.subtitle')}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto">
                            {offices.length < 20 && (
                                <button
                                    type="button"
                                    disabled={actionLoading}
                                    onClick={handleSeedDefaultSectors}
                                    className="flex-1 sm:flex-none justify-center px-3.5 py-2.5 sm:py-2 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 rounded-2xl text-xs font-bold transition shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    <HiBuildingOffice2 className="w-4 h-4 shrink-0" />
                                    <span>{t('sectors.seedSectors')}</span>
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => fetchOffices({ showSpinner: true })}
                                disabled={loading}
                                className="flex-1 sm:flex-none justify-center px-3.5 py-2.5 sm:py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-2xl text-xs font-bold transition shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:brightness-75"
                            >
                                <HiArrowPath className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                <span>{loading ? t('tickets.refreshing') : t('common.refresh')}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setFormData({
                                        name: '',
                                        code: '',
                                        headName: '',
                                        email: '',
                                        phone: '',
                                        location: '',
                                        description: '',
                                        operatingStart: '08:00',
                                        operatingEnd: '17:00',
                                        operatingDays: 'Mon, Tue, Wed, Thu, Fri',
                                    });
                                    setProfileFile(null);
                                    setProfilePreview('');
                                    setShowAddModal(true);
                                }}
                                className="flex-1 sm:flex-none justify-center px-4 py-2.5 sm:py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold transition shadow-lg shadow-indigo-600/25 flex items-center gap-2 cursor-pointer border border-indigo-400/20 active:scale-95 whitespace-nowrap"
                            >
                                <HiPlus className="w-4 h-4 shrink-0" />
                                <span>{t('sectors.addOffice')}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Notifications */}
                {successMessage && (
                    <div className="flex items-center gap-3 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs font-semibold shadow-xl backdrop-blur-lg animate-fadeIn">
                        <HiCheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-400" />
                        <span>{successMessage}</span>
                    </div>
                )}

                {errorMessage && (
                    <div className="flex items-center gap-3 p-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs font-semibold shadow-xl backdrop-blur-lg animate-fadeIn">
                        <HiXMark className="w-5 h-5 flex-shrink-0 text-rose-400" />
                        <span>{errorMessage}</span>
                    </div>
                )}
            </div>

            {/* --- RESPONSIVE PAGINATED SECTOR DIRECTORY --- */}
            <PaginatedListContainer
                items={filteredOffices}
                pageSize={itemsPerPage === 'all' ? Math.max(filteredOffices.length, 1) : itemsPerPage}
                filterKey={`${searchTerm}|${itemsPerPage}`}
                loading={loading}
                loadingText={t('sectors.loading')}
                containerClassName="bg-slate-900/90 border border-slate-800/80 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl"
                toolbar={
                    <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="relative w-full sm:w-80">
                            <HiMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="search"
                                name="sector-filter-search"
                                autoComplete="off"
                                placeholder={t('sectors.searchPlaceholder')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-8 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
                            />
                            {searchTerm && (
                                <button
                                    type="button"
                                    onClick={() => setSearchTerm('')}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                                >
                                    <HiXMark className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-400 font-semibold">
                            <span>
                                {t('sectors.totalMatching')} <span className="text-indigo-400 font-bold">{filteredOffices.length}</span>
                            </span>
                            <select
                                value={itemsPerPage}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setItemsPerPage(val === 'all' ? 'all' : Number(val));
                                }}
                                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none cursor-pointer"
                            >
                                <option value={8}>8 / page</option>
                                <option value={10}>10 / page</option>
                                <option value={20}>20 / page</option>
                                <option value="all">Show All</option>
                            </select>
                        </div>
                    </div>
                }
                emptyContent={
                    <div className="flex flex-col items-center justify-center p-12 space-y-3 text-center">
                        <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-slate-600">
                            <HiBuildingOffice2 className="w-10 h-10" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-200">No Sector Offices Found</h3>
                        <p className="text-xs text-slate-500 max-w-sm">
                            {searchTerm
                                ? `No sectors matched "${searchTerm}".`
                                : 'Get started by seeding the 20 municipal sectors or adding an office using the buttons above.'}
                        </p>
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm('')}
                                className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold cursor-pointer"
                            >
                                Clear Filter
                            </button>
                        )}
                    </div>
                }
                renderMobile={(pageOffices) =>
                    pageOffices.map((office) => (
                        <div key={`mob-${office._id}`} className="p-4 space-y-3 hover:bg-slate-950/40 transition-colors min-w-0">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0 flex-1">
                                            {(office.profileImage || office.profilePic) ? (
                                                <img
                                                    src={resolveMediaUrl(office.profileImage || office.profilePic)}
                                                    alt={office.name}
                                                    style={{ borderRadius: '50%' }}
                                                    className="w-10 h-10 rounded-full object-cover border border-indigo-500/40 shrink-0"
                                                />
                                            ) : (
                                                <div
                                                    style={{ borderRadius: '50%' }}
                                                    className="w-10 h-10 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0"
                                                >
                                                    {office.name ? office.name.charAt(0).toUpperCase() : 'S'}
                                                </div>
                                            )}
                                            <div className="min-w-0 flex-1 space-y-1">
                                                <p className="font-bold text-white text-xs leading-snug break-words">
                                                    {office.name}
                                                </p>
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="inline-block bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-mono text-[10px] text-indigo-400">
                                                        {office.code || 'N/A'}
                                                    </span>
                                                    <span
                                                        className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                                            office.status === 'inactive'
                                                                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                                                                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                                        }`}
                                                    >
                                                        {office.status === 'inactive' ? 'Suspended' : 'Active'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleSectorStatus(office)}
                                                className={`p-2 bg-slate-950 border border-slate-800 rounded-xl transition cursor-pointer ${
                                                    office.status === 'inactive'
                                                        ? 'text-emerald-400 hover:bg-emerald-500/15'
                                                        : 'text-amber-400 hover:bg-amber-500/15'
                                                }`}
                                                title={office.status === 'inactive' ? 'Reactivate Sector' : 'Suspend Sector & Revoke Sessions'}
                                            >
                                                <HiNoSymbol className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(office)}
                                                className="p-2 bg-slate-950 hover:bg-indigo-600/20 text-slate-300 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/40 rounded-xl transition cursor-pointer"
                                                title="Edit Office"
                                            >
                                                <HiPencilSquare className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setOfficeToDelete(office);
                                                    setShowDeleteModal(true);
                                                }}
                                                className="p-2 bg-slate-950 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 border border-slate-800 hover:border-rose-500/40 rounded-xl transition cursor-pointer"
                                                title="Delete Office"
                                            >
                                                <HiTrash className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-800/70">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <HiUser className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                            <span className="truncate text-slate-300 font-medium">{office.headName || 'Unassigned'}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <HiMapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                            <span className="truncate text-slate-300">{office.location || 'Bati City Hall'}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 min-w-0 font-mono">
                                            <HiEnvelope className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                            <span className="truncate">{office.email || 'No email'}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 min-w-0 font-mono">
                                            <HiPhone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                            <span className="truncate">{office.phone || 'No phone'}</span>
                                        </div>
                                    </div>
                                </div>
                    ))
                }
                renderDesktop={(pageOffices) => (
                    <table className="w-full table-fixed text-left border-collapse text-xs">
                        <thead className="bg-slate-950">
                            <tr className="border-b border-slate-800/80 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                                <th className="w-[29%] py-3.5 px-2.5 lg:px-3">{t('sectors.deptCode')}</th>
                                <th className="w-[15%] py-3.5 px-2.5 lg:px-3">{t('sectors.sectorHead')}</th>
                                <th className="w-[24%] py-3.5 px-2.5 lg:px-3">{t('sectors.contactDetails')}</th>
                                <th className="w-[14%] py-3.5 px-2.5 lg:px-3">{t('sectors.location')}</th>
                                <th className="w-[18%] py-3.5 px-2.5 lg:px-3 text-right">{t('sectors.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {pageOffices.map((office) => (
                                        <tr key={office._id} className="hover:bg-slate-950/40 transition-colors group">
                                            <td className="py-3 px-3">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    {(office.profileImage || office.profilePic) ? (
                                                        <img
                                                            src={resolveMediaUrl(office.profileImage || office.profilePic)}
                                                            alt={office.name}
                                                            style={{ borderRadius: '50%' }}
                                                            className="w-8 h-8 rounded-full object-cover border border-indigo-500/40 shrink-0"
                                                        />
                                                    ) : (
                                                        <div
                                                            style={{ borderRadius: '50%' }}
                                                            className="w-8 h-8 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0"
                                                        >
                                                            {office.name ? office.name.charAt(0).toUpperCase() : 'S'}
                                                        </div>
                                                    )}
                                                    <div className="space-y-0.5 min-w-0 flex-1">
                                                        <p className="font-bold text-white text-xs group-hover:text-indigo-300 transition break-words leading-snug">
                                                            {office.name}
                                                        </p>
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span className="inline-block bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-mono text-[10px] text-indigo-400">
                                                                {office.code || 'N/A'}
                                                            </span>
                                                            <span
                                                                className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                                                    office.status === 'inactive'
                                                                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                                                                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                                                }`}
                                                            >
                                                                {office.status === 'inactive' ? 'Suspended' : 'Active'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-3">
                                                <div className="flex items-start gap-1.5 text-slate-300 font-medium min-w-0">
                                                    <HiUser className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                                                    <span className="break-words min-w-0">{office.headName || 'Unassigned'}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-3 space-y-0.5 text-slate-400 font-mono text-[11px]">
                                                <div className="flex items-start gap-1.5 min-w-0">
                                                    <HiEnvelope className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                                                    <span className="break-all min-w-0">{office.email || 'No email'}</span>
                                                </div>
                                                <div className="flex items-start gap-1.5 min-w-0">
                                                    <HiPhone className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                                                    <span className="break-words min-w-0">{office.phone || 'No phone'}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-3 text-slate-300 font-medium break-words">
                                                {office.location || 'Bati City Hall'}
                                            </td>
                                            <td className="py-3 px-3 text-right">
                                                <div className="flex flex-wrap items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleSectorStatus(office)}
                                                        className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-bold transition cursor-pointer shadow-sm active:scale-95 inline-flex items-center gap-1 ${
                                                            office.status === 'inactive'
                                                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                                                                : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                                                        }`}
                                                        title={office.status === 'inactive' ? 'Reactivate Sector' : 'Suspend Sector & Revoke Sessions'}
                                                    >
                                                        <HiNoSymbol className="w-3.5 h-3.5" />
                                                        <span>{office.status === 'inactive' ? 'Activate' : 'Suspend'}</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(office)}
                                                        className="p-1.5 bg-slate-950 hover:bg-indigo-600/20 text-slate-300 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/40 rounded-xl transition cursor-pointer shadow-sm active:scale-95"
                                                        title="Edit Office"
                                                    >
                                                        <HiPencilSquare className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setOfficeToDelete(office);
                                                            setShowDeleteModal(true);
                                                        }}
                                                        className="p-1.5 bg-slate-950 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 border border-slate-800 hover:border-rose-500/40 rounded-xl transition cursor-pointer shadow-sm active:scale-95"
                                                        title="Delete Office"
                                                    >
                                                        <HiTrash className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                )}
            />

            {/* --- ADD / EDIT MODAL --- */}
            {(showAddModal || showEditModal) && (
                <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 w-full max-w-xl shadow-2xl space-y-5 my-auto max-h-[92dvh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <span className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
                                    <HiBuildingOffice2 className="w-6 h-6" />
                                </span>
                                <div>
                                    <h3 className="text-white font-bold text-base">
                                        {showAddModal ? 'Add New Sector Office' : 'Edit Sector Office'}
                                    </h3>
                                    <p className="text-xs text-slate-400">Configure municipal department information.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                                className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition cursor-pointer"
                            >
                                <HiXMark className="w-5 h-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={showAddModal ? handleCreateOffice : handleUpdateOffice}
                            className="w-full max-w-2xl mx-auto min-w-0 overflow-x-hidden space-y-4 sm:space-y-5 text-sm sm:text-xs"
                        >
                            {modalError && (
                                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium leading-relaxed">
                                    {modalError}
                                </div>
                            )}
                            {/* Sector Profile / Emblem Upload */}
                            <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 p-3.5 sm:p-4 rounded-2xl bg-slate-950/70 border border-slate-800 min-w-0">
                                {profilePreview ? (
                                    <img
                                        src={profilePreview}
                                        alt="Sector Emblem"
                                        className="w-16 h-16 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-indigo-500/50 shrink-0"
                                    />
                                ) : (
                                    <div className="w-16 h-16 sm:w-14 sm:h-14 rounded-full bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold text-lg sm:text-base shrink-0">
                                        {formData.name ? formData.name.charAt(0).toUpperCase() : 'S'}
                                    </div>
                                )}

                                <div className="flex-1 min-w-0 w-full text-center sm:text-left">
                                    <p className="text-xs sm:text-[11px] font-bold text-slate-200 truncate">
                                        Sector Profile Emblem
                                    </p>
                                    <p className="text-[11px] sm:text-[10px] text-slate-400 mb-2.5 leading-snug break-words">
                                        Upload a circular department logo or office photo (PNG/JPG)
                                    </p>
                                    <label className="inline-flex items-center justify-center w-full sm:w-auto gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-[11px] font-semibold cursor-pointer transition active:scale-[0.98]">
                                        <span>Choose Sector Image</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    setProfileFile(file);
                                                    setProfilePreview(URL.createObjectURL(file));
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>

                            {/* Office Name & Department Code */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-3 min-w-0">
                                <div className="space-y-1.5 min-w-0">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Office Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        placeholder="e.g. IT & Innovation Bureau"
                                        className="w-full min-w-0 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm sm:text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                                <div className="space-y-1.5 min-w-0">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Department Code *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                        required
                                        placeholder="e.g. IT-01"
                                        className="w-full min-w-0 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm sm:text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                            </div>

                            {/* Sector Head & Location */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-3 min-w-0">
                                <div className="space-y-1.5 min-w-0">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Sector Head
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.headName}
                                        onChange={(e) => {
                                            setModalError(null);
                                            setFormData({ ...formData, headName: e.target.value });
                                        }}
                                        placeholder="e.g. Ahmed Omer"
                                        className="w-full min-w-0 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm sm:text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                    {showEditModal && editingOffice?.assignedAdmin?.userName && (
                                        <p className="text-[10px] text-amber-300/90 leading-snug">
                                            Must match assigned Sector Admin: <span className="font-bold">{editingOffice.assignedAdmin.userName}</span>
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-1.5 min-w-0">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Location / Block
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        placeholder="e.g. Main City Hall, Floor 2"
                                        className="w-full min-w-0 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm sm:text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                            </div>

                            {/* Email & Phone */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-3 min-w-0">
                                <div className="space-y-1.5 min-w-0">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="sector@bati.gov.et"
                                        className="w-full min-w-0 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm sm:text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                                <div className="space-y-1.5 min-w-0">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        placeholder="+251 ..."
                                        className="w-full min-w-0 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm sm:text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-1.5 min-w-0">
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                    Description / Services
                                </label>
                                <textarea
                                    rows={3}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Briefly describe the responsibilities of this sector office..."
                                    className="w-full min-w-0 bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm sm:text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 leading-relaxed resize-y"
                                />
                            </div>

                            {/* Operating Hours & Working Days */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 min-w-0">
                                <div className="space-y-1.5 min-w-0">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Opens (24h)
                                    </label>
                                    <input
                                        type="time"
                                        value={formData.operatingStart}
                                        onChange={(e) => setFormData({ ...formData, operatingStart: e.target.value })}
                                        className="w-full min-w-0 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 sm:py-2 text-sm sm:text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                                <div className="space-y-1.5 min-w-0">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Closes (24h)
                                    </label>
                                    <input
                                        type="time"
                                        value={formData.operatingEnd}
                                        onChange={(e) => setFormData({ ...formData, operatingEnd: e.target.value })}
                                        className="w-full min-w-0 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 sm:py-2 text-sm sm:text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                                <div className="space-y-1.5 min-w-0">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        Working Days
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.operatingDays}
                                        onChange={(e) => setFormData({ ...formData, operatingDays: e.target.value })}
                                        placeholder="Mon, Tue, Wed, Thu, Fri"
                                        className="w-full min-w-0 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 sm:py-2 text-sm sm:text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-3.5 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowAddModal(false);
                                        setShowEditModal(false);
                                    }}
                                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition cursor-pointer text-center"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    data-saving={actionLoading ? 'true' : undefined}
                                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed active:scale-[0.98] text-center"
                                >
                                    {actionLoading ? (
                                        <>
                                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                                            <span>Saving...</span>
                                        </>
                                    ) : showAddModal ? (
                                        'Create Office'
                                    ) : (
                                        'Save Changes'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- DELETE CONFIRMATION MODAL --- */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-6 w-full max-w-md shadow-2xl space-y-5 my-auto max-h-[92dvh] overflow-y-auto">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                                <span className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl shrink-0">
                                    <HiExclamationTriangle className="w-6 h-6" />
                                </span>
                                <div className="min-w-0">
                                    <h3 className="text-white font-bold text-base">Confirm Deletion</h3>
                                    <p className="text-xs text-slate-400">This action is permanent and cannot be undone.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition cursor-pointer shrink-0"
                            >
                                <HiXMark className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-xs text-slate-300 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 leading-relaxed break-words">
                            Are you sure you want to remove <strong className="text-white">"{officeToDelete?.name}"</strong> from the municipal registry?
                        </p>

                        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(false)}
                                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition cursor-pointer text-center"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteOffice}
                                disabled={actionLoading}
                                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/20 transition cursor-pointer disabled:opacity-50 active:scale-95 text-center"
                            >
                                {actionLoading ? 'Deleting...' : 'Yes, Delete Office'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default CreatSectore;