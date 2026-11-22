import { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
    HiBuildingOffice2,
    HiTrash,
    HiPencilSquare,
    HiArrowPath,
    HiCheckCircle,
    HiXMark,
    HiExclamationTriangle,
    HiSparkles,
    HiMagnifyingGlass,
    HiPlus,
    HiPhone,
    HiEnvelope,
    HiUser,
    HiChevronLeft,
    HiChevronRight,
    HiShieldExclamation
} from 'react-icons/hi2';

const CreatSectore = () => {
    // 🌟 Pull authenticated user from Redux store to verify Super Admin privileges
    const { currentUser } = useSelector((state) => state.user);
    const isSuperAdmin = currentUser?.isSuperAdmin || currentUser?.role === 'superadmin';

    const [offices, setOffices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    // Search & Filter State
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination States
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5; // Exactly 5 rows per page to avoid overflow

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
    });
    const [actionLoading, setActionLoading] = useState(false);

    // Fetch Sector Offices from Backend (Restricted to Super Admin)
    const fetchOffices = async () => {
        if (!isSuperAdmin) return;

        try {
            setLoading(true);
            setErrorMessage(null);

            const res = await fetch('/baseApi/SectorRouter/getsectors', {
                credentials: 'include',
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
    };

    useEffect(() => {
        if (isSuperAdmin) {
            fetchOffices();
        } else {
            setLoading(false);
        }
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

    // Reset to page 1 when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    // Pagination Calculations
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentOffices = filteredOffices.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredOffices.length / itemsPerPage);

    // Handle Create / Add Sector Office
    const handleCreateOffice = async (e) => {
        e.preventDefault();
        if (!isSuperAdmin) return;

        try {
            setActionLoading(true);
            const res = await fetch('/baseApi/SectorRouter/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(formData),
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Failed to create sector office.');
            }

            setOffices([data.sector || data, ...offices]);
            setShowAddModal(false);
            setFormData({ name: '', code: '', headName: '', email: '', phone: '', location: '', description: '' });
            setSuccessMessage('Sector office created successfully.');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(null), 4000);
        } finally {
            setActionLoading(false);
        }
    };

    // Open Edit Modal
    const openEditModal = (office) => {
        if (!isSuperAdmin) return;
        setEditingOffice(office);
        setFormData({
            name: office.name || '',
            code: office.code || '',
            headName: office.headName || '',
            email: office.email || '',
            phone: office.phone || '',
            location: office.location || '',
            description: office.description || '',
        });
        setShowEditModal(true);
    };

    // Handle Update Office
    const handleUpdateOffice = async (e) => {
        e.preventDefault();
        if (!editingOffice || !isSuperAdmin) return;

        try {
            setActionLoading(true);
            const res = await fetch(`/baseApi/SectorRouter/update/${editingOffice._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(formData),
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Failed to update sector office.');
            }

            setOffices(offices.map((o) => (o._id === editingOffice._id ? (data.sector || data) : o)));
            setShowEditModal(false);
            setEditingOffice(null);
            setSuccessMessage('Sector office updated successfully.');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(null), 4000);
        } finally {
            setActionLoading(false);
        }
    };

    // Handle Delete Office
    const handleDeleteOffice = async () => {
        if (!officeToDelete || !isSuperAdmin) return;

        try {
            setActionLoading(true);
            const res = await fetch(`/baseApi/SectorRouter/delete/${officeToDelete._id}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Failed to delete sector office.');
            }

            setOffices(offices.filter((o) => o._id !== officeToDelete._id));
            setShowDeleteModal(false);
            setOfficeToDelete(null);
            setSuccessMessage('Sector office deleted permanently.');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setErrorMessage(err.message);
            setTimeout(() => setErrorMessage(null), 4000);
        } finally {
            setActionLoading(false);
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
        <div className="p-4 md:p-8 w-full max-w-7xl mx-auto space-y-4 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">

            {/* --- TOP SECTION --- */}
            <div className="space-y-4">
                {/* Header Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/80 p-5 md:p-6 border border-slate-800/80 shadow-2xl backdrop-blur-2xl">
                    <div className="absolute -right-10 -top-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold tracking-wide uppercase">

                                <span>Super Admin Control Center</span>
                            </div>
                            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                                Manage Sectors & Municipal Offices
                            </h1>
                            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                                Create municipal departments, bureau offices, sector heads, contact information, and administrative units.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 self-start md:self-auto">
                            <button
                                type="button"
                                onClick={fetchOffices}
                                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-2xl text-xs font-bold transition shadow-lg flex items-center gap-2 cursor-pointer"
                            >
                                <HiArrowPath className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                <span>Sync</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setFormData({ name: '', code: '', headName: '', email: '', phone: '', location: '', description: '' });
                                    setShowAddModal(true);
                                }}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold transition shadow-lg shadow-indigo-600/25 flex items-center gap-2 cursor-pointer border border-indigo-400/20 active:scale-95"
                            >
                                <HiPlus className="w-4 h-4" />
                                <span>Add Sector Office</span>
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

                {/* Toolbar / Search Bar */}
                <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl shadow-xl flex items-center justify-between">
                    <div className="relative w-full sm:w-80">
                        <HiMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name, code, or head..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
                        />
                    </div>
                    <div className="text-xs text-slate-400 font-semibold hidden sm:block">
                        Total Matching: <span className="text-indigo-400 font-bold">{filteredOffices.length}</span>
                    </div>
                </div>
            </div>

            {/* --- STRICT NON-SCROLLABLE TABLE CONTAINER --- */}
            <div className="bg-slate-900/90 border border-slate-800/80 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl">
                {loading ? (
                    <div className="flex flex-col items-center justify-center p-12 space-y-3">
                        <div className="relative w-10 h-10">
                            <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20"></div>
                            <div className="absolute inset-0 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
                        </div>
                        <p className="text-xs text-slate-400 font-medium tracking-wide">Loading municipal sector offices...</p>
                    </div>
                ) : filteredOffices.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 space-y-3 text-center">
                        <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-slate-600">
                            <HiBuildingOffice2 className="w-10 h-10" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-200">No Sector Offices Found</h3>
                        <p className="text-xs text-slate-500 max-w-sm">
                            Get started by adding your first municipal department or sector office using the button above.
                        </p>
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead className="bg-slate-950">
                                <tr className="border-b border-slate-800/80 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                                    <th className="py-3.5 px-4">Department & Code</th>
                                    <th className="py-3.5 px-4">Sector Head</th>
                                    <th className="py-3.5 px-4">Contact Details</th>
                                    <th className="py-3.5 px-4">Location</th>
                                    <th className="py-3.5 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                                {currentOffices.map((office) => (
                                    <tr key={office._id} className="hover:bg-slate-950/40 transition-colors group">
                                        <td className="py-3 px-4 space-y-0.5">
                                            <p className="font-bold text-white text-xs group-hover:text-indigo-300 transition">
                                                {office.name}
                                            </p>
                                            <span className="inline-block bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-mono text-[10px] text-indigo-400">
                                                {office.code || 'N/A'}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                                                <HiUser className="w-3.5 h-3.5 text-slate-500" />
                                                <span>{office.headName || 'Unassigned'}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 space-y-0.5 text-slate-400 font-mono text-[11px]">
                                            <div className="flex items-center gap-1.5">
                                                <HiEnvelope className="w-3.5 h-3.5 text-slate-500" />
                                                <span>{office.email || 'No email'}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <HiPhone className="w-3.5 h-3.5 text-slate-500" />
                                                <span>{office.phone || 'No phone'}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-slate-300 font-medium">
                                            {office.location || 'Bati City Hall'}
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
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
                    </div>
                )}

                {/* --- PAGINATION FOOTER --- */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-3 bg-slate-950/80 border-t border-slate-800/80 text-xs text-slate-400">
                        <div>
                            Showing <span className="text-white font-semibold">{indexOfFirstItem + 1}</span> to{' '}
                            <span className="text-white font-semibold">
                                {Math.min(indexOfLastItem, filteredOffices.length)}
                            </span> of{' '}
                            <span className="text-white font-semibold">{filteredOffices.length}</span> entries
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 transition flex items-center gap-1 cursor-pointer"
                            >
                                <HiChevronLeft className="w-4 h-4" />
                                Previous
                            </button>

                            <span className="px-3 py-1.5 bg-indigo-600/10 border border-indigo-500/20 rounded-xl text-indigo-300 font-semibold">
                                Page {currentPage} of {totalPages}
                            </span>

                            <button
                                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 transition flex items-center gap-1 cursor-pointer"
                            >
                                Next
                                <HiChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* --- ADD / EDIT MODAL --- */}
            {(showAddModal || showEditModal) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 w-full max-w-xl shadow-2xl space-y-6 my-8">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-3">
                                <span className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
                                    <HiSparkles className="w-6 h-6" />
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

                        <form onSubmit={showAddModal ? handleCreateOffice : handleUpdateOffice} className="space-y-4 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Office Name *</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        placeholder="e.g. IT & Innovation Bureau"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department Code *</label>
                                    <input
                                        type="text"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                        required
                                        placeholder="e.g. IT-01"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sector Head</label>
                                    <input
                                        type="text"
                                        value={formData.headName}
                                        onChange={(e) => setFormData({ ...formData, headName: e.target.value })}
                                        placeholder="e.g. Ahmed Omer"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Location / Block</label>
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        placeholder="e.g. Main City Hall, Floor 2"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="sector@bati.gov.et"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                                    <input
                                        type="text"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        placeholder="+251 ..."
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description / Services</label>
                                <textarea
                                    rows="3"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Briefly describe the responsibilities of this sector office..."
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 leading-relaxed"
                                ></textarea>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                                    className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition cursor-pointer disabled:opacity-50 active:scale-95"
                                >
                                    {actionLoading ? 'Saving...' : showAddModal ? 'Create Office' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- DELETE CONFIRMATION MODAL --- */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl">
                                    <HiExclamationTriangle className="w-6 h-6" />
                                </span>
                                <div>
                                    <h3 className="text-white font-bold text-base">Confirm Deletion</h3>
                                    <p className="text-xs text-slate-400">This action is permanent and cannot be undone.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition cursor-pointer"
                            >
                                <HiXMark className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-xs text-slate-300 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 leading-relaxed">
                            Are you sure you want to remove <strong className="text-white">"{officeToDelete?.name}"</strong> from the municipal registry?
                        </p>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(false)}
                                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteOffice}
                                disabled={actionLoading}
                                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/20 transition cursor-pointer disabled:opacity-50 active:scale-95"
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