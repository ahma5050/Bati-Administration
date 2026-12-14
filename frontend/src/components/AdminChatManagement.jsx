// import React, { useState, useEffect, useCallback } from 'react';
// import { useSelector } from 'react-redux';
// import {
//     HiChatBubbleLeftRight,
//     HiTrash,
//     HiNoSymbol,
//     HiCheckCircle,
//     HiShieldExclamation,
//     HiClipboardDocumentList,
//     HiMagnifyingGlass,
//     HiArrowPath,
//     HiXMark,
//     HiExclamationTriangle,
//     HiLockClosed,
//     HiUserCircle
// } from 'react-icons/hi2';

// const API_BASE = '/baseApi/ChatRouter';

// export default function AdminChatManagement() {
//     const { currentUser } = useSelector((state) => state.user || {});
//     const isSuperAdmin =
//         String(currentUser?.role || '').toLowerCase().trim() === 'superadmin';

//     const [activeSection, setActiveSection] = useState('conversations'); // 'conversations' | 'reports' | 'logs'
//     const [overview, setOverview] = useState({
//         totalConversations: 0,
//         totalMessages: 0,
//         openReports: 0,
//         blockedUsersCount: 0,
//         actionsToday: 0
//     });

//     // Conversations & Thread Inspector state
//     const [conversations, setConversations] = useState([]);
//     const [loadingConvs, setLoadingConvs] = useState(false);
//     const [searchQuery, setSearchQuery] = useState('');
//     const [reportedOnly, setReportedOnly] = useState(false);
//     const [selectedConvId, setSelectedConvId] = useState(null);
//     const [threadData, setThreadData] = useState({
//         conversation: null,
//         messages: [],
//         reports: []
//     });
//     const [loadingThread, setLoadingThread] = useState(false);

//     // Reports & Audit Logs state
//     const [reports, setReports] = useState([]);
//     const [reportStatusFilter, setReportStatusFilter] = useState('open');
//     const [loadingReports, setLoadingReports] = useState(false);
//     const [reportNotes, setReportNotes] = useState({});

//     const [auditLogs, setAuditLogs] = useState([]);
//     const [loadingLogs, setLoadingLogs] = useState(false);

//     // Moderation Modals & Toast
//     const [toast, setToast] = useState(null);
//     const [deleteModal, setDeleteModal] = useState(null); // { type: 'message' | 'conversation', id, label }
//     const [deleteReason, setDeleteReason] = useState('');
//     const [hardDeleteMsg, setHardDeleteMsg] = useState(false);

//     const [blockModal, setBlockModal] = useState(null); // participant object
//     const [blockDuration, setBlockDuration] = useState('24h');
//     const [blockReason, setBlockReason] = useState('');

//     const showToast = (text, type = 'success') => {
//         setToast({ text, type });
//         setTimeout(() => setToast(null), 3500);
//     };

//     const fetchOverview = useCallback(async () => {
//         try {
//             const res = await fetch(`${API_BASE}/admin/overview`, {
//                 credentials: 'include'
//             });
//             if (!res.ok) return;
//             const data = await res.json();
//             if (data?.stats) setOverview(data.stats);
//         } catch (err) {
//             console.error('Failed to load chat overview:', err);
//         }
//     }, []);

//     const fetchConversations = useCallback(async () => {
//         setLoadingConvs(true);
//         try {
//             const params = new URLSearchParams();
//             if (searchQuery.trim()) params.set('search', searchQuery.trim());
//             if (reportedOnly) params.set('reportedOnly', 'true');

//             const res = await fetch(`${API_BASE}/admin/conversations?${params.toString()}`, {
//                 credentials: 'include'
//             });
//             if (!res.ok) {
//                 const err = await res.json().catch(() => ({}));
//                 showToast(err.message || 'Failed to load conversations.', 'error');
//                 return;
//             }
//             const data = await res.json();
//             setConversations(Array.isArray(data.conversations) ? data.conversations : []);
//         } catch (err) {
//             console.error('fetchConversations error:', err);
//             showToast('Network error loading conversations.', 'error');
//         } finally {
//             setLoadingConvs(false);
//         }
//     }, [searchQuery, reportedOnly]);

//     const fetchThreadMessages = useCallback(async (convId) => {
//         if (!convId) return;
//         setLoadingThread(true);
//         try {
//             const res = await fetch(`${API_BASE}/admin/conversations/${convId}/messages`, {
//                 credentials: 'include'
//             });
//             if (!res.ok) {
//                 const err = await res.json().catch(() => ({}));
//                 showToast(err.message || 'Failed to load messages.', 'error');
//                 return;
//             }
//             const data = await res.json();
//             setThreadData({
//                 conversation: data.conversation || null,
//                 messages: Array.isArray(data.messages) ? data.messages : [],
//                 reports: Array.isArray(data.reports) ? data.reports : []
//             });
//         } catch (err) {
//             console.error('fetchThreadMessages error:', err);
//         } finally {
//             setLoadingThread(false);
//         }
//     }, []);

//     const fetchReports = useCallback(async () => {
//         setLoadingReports(true);
//         try {
//             const params = new URLSearchParams();
//             if (reportStatusFilter && reportStatusFilter !== 'all') {
//                 params.set('status', reportStatusFilter);
//             }
//             const res = await fetch(`${API_BASE}/admin/reports?${params.toString()}`, {
//                 credentials: 'include'
//             });
//             if (!res.ok) return;
//             const data = await res.json();
//             setReports(Array.isArray(data.reports) ? data.reports : []);
//         } catch (err) {
//             console.error('fetchReports error:', err);
//         } finally {
//             setLoadingReports(false);
//         }
//     }, [reportStatusFilter]);

//     const fetchAuditLogs = useCallback(async () => {
//         setLoadingLogs(true);
//         try {
//             const res = await fetch(`${API_BASE}/admin/audit-logs?limit=50`, {
//                 credentials: 'include'
//             });
//             if (!res.ok) return;
//             const data = await res.json();
//             setAuditLogs(Array.isArray(data.logs) ? data.logs : []);
//         } catch (err) {
//             console.error('fetchAuditLogs error:', err);
//         } finally {
//             setLoadingLogs(false);
//         }
//     }, []);

//     useEffect(() => {
//         if (!isSuperAdmin) return;
//         fetchOverview();
//         fetchConversations();
//     }, [isSuperAdmin, fetchOverview, fetchConversations]);

//     useEffect(() => {
//         if (!isSuperAdmin) return;
//         if (selectedConvId) {
//             fetchThreadMessages(selectedConvId);
//         }
//     }, [isSuperAdmin, selectedConvId, fetchThreadMessages]);

//     useEffect(() => {
//         if (!isSuperAdmin) return;
//         if (activeSection === 'reports') fetchReports();
//         if (activeSection === 'logs') fetchAuditLogs();
//     }, [isSuperAdmin, activeSection, fetchReports, fetchAuditLogs]);

//     const handleConfirmDelete = async () => {
//         if (!deleteModal) return;
//         try {
//             const isMsg = deleteModal.type === 'message';
//             const query = new URLSearchParams();
//             if (deleteReason.trim()) query.set('reason', deleteReason.trim());
//             if (isMsg && hardDeleteMsg) query.set('hardDelete', 'true');

//             const url = isMsg
//                 ? `${API_BASE}/admin/messages/${deleteModal.id}?${query.toString()}`
//                 : `${API_BASE}/admin/conversations/${deleteModal.id}?${query.toString()}`;

//             const res = await fetch(url, {
//                 method: 'DELETE',
//                 credentials: 'include'
//             });

//             const data = await res.json().catch(() => ({}));
//             if (!res.ok) {
//                 showToast(data.message || 'Delete failed.', 'error');
//                 return;
//             }

//             showToast(
//                 isMsg ? 'Message deleted by Super Admin.' : 'Conversation deleted permanently.'
//             );

//             if (isMsg) {
//                 await fetchThreadMessages(selectedConvId);
//             } else {
//                 if (String(selectedConvId) === String(deleteModal.id)) {
//                     setSelectedConvId(null);
//                     setThreadData({ conversation: null, messages: [], reports: [] });
//                 }
//             }

//             await Promise.all([fetchConversations(), fetchOverview()]);
//             if (activeSection === 'logs') await fetchAuditLogs();
//         } catch (err) {
//             console.error('handleConfirmDelete error:', err);
//             showToast('Error executing delete.', 'error');
//         } finally {
//             setDeleteModal(null);
//             setDeleteReason('');
//             setHardDeleteMsg(false);
//         }
//     };

//     const handleSaveBlockStatus = async (blockedPayload) => {
//         const target = blockModal;
//         if (!target?._id) return;

//         try {
//             const res = await fetch(`${API_BASE}/admin/users/${target._id}/block-chat`, {
//                 method: 'PATCH',
//                 headers: { 'Content-Type': 'application/json' },
//                 credentials: 'include',
//                 body: JSON.stringify(blockedPayload)
//             });

//             const data = await res.json().catch(() => ({}));
//             if (!res.ok) {
//                 showToast(data.message || 'Failed to update chat block status.', 'error');
//                 return;
//             }

//             showToast(
//                 blockedPayload.blocked
//                     ? `Blocked ${target.name} from chat.`
//                     : `Unblocked ${target.name} from chat.`
//             );

//             setBlockModal(null);
//             setBlockReason('');
//             setBlockDuration('24h');

//             await Promise.all([
//                 fetchConversations(),
//                 fetchOverview(),
//                 selectedConvId ? fetchThreadMessages(selectedConvId) : Promise.resolve()
//             ]);
//             if (activeSection === 'logs') await fetchAuditLogs();
//         } catch (err) {
//             console.error('handleSaveBlockStatus error:', err);
//             showToast('Failed to update block status.', 'error');
//         }
//     };

//     const handleUpdateReport = async (reportId, status) => {
//         try {
//             const res = await fetch(`${API_BASE}/admin/reports/${reportId}`, {
//                 method: 'PATCH',
//                 headers: { 'Content-Type': 'application/json' },
//                 credentials: 'include',
//                 body: JSON.stringify({
//                     status,
//                     adminNote: reportNotes[reportId] || ''
//                 })
//             });

//             const data = await res.json().catch(() => ({}));
//             if (!res.ok) {
//                 showToast(data.message || 'Failed to update report.', 'error');
//                 return;
//             }

//             showToast(`Report marked as ${status}.`);
//             await Promise.all([fetchReports(), fetchOverview()]);
//             if (activeSection === 'logs') await fetchAuditLogs();
//         } catch (err) {
//             console.error('handleUpdateReport error:', err);
//         }
//     };

//     if (!isSuperAdmin) {
//         return (
//             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
//                 <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
//                     <HiLockClosed className="w-6 h-6" />
//                 </div>
//                 <h2 className="text-base font-bold text-white">Kentiba Super Admin Access Required</h2>
//                 <p className="text-xs text-slate-400 max-w-md mx-auto">
//                     Chat oversight, moderation, user chat blocking, and audit logs are restricted exclusively to Super Admin accounts.
//                 </p>
//             </div>
//         );
//     }

//     return (
//         <div className="flex flex-col gap-5 text-slate-100 pb-12">
//             {/* Toast */}
//             {toast && (
//                 <div
//                     className={`fixed top-5 right-5 z-50 px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-xl ${toast.type === 'error'
//                             ? 'bg-rose-950 border-rose-500/40 text-rose-200'
//                             : 'bg-indigo-950 border-indigo-500/40 text-indigo-200'
//                         }`}
//                 >
//                     {toast.text}
//                 </div>
//             )}

//             {/* Delete Confirmation Modal */}
//             {deleteModal && (
//                 <div
//                     onClick={() => setDeleteModal(null)}
//                     className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
//                 >
//                     <div
//                         onClick={(e) => e.stopPropagation()}
//                         className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
//                     >
//                         <div className="flex items-center justify-between border-b border-slate-800 pb-3">
//                             <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
//                                 <HiExclamationTriangle className="w-5 h-5" />
//                                 <span>
//                                     {deleteModal.type === 'message'
//                                         ? 'Delete Message as Super Admin'
//                                         : 'Delete Entire Conversation'}
//                                 </span>
//                             </div>
//                             <button
//                                 type="button"
//                                 onClick={() => setDeleteModal(null)}
//                                 className="text-slate-400 hover:text-white cursor-pointer"
//                             >
//                                 <HiXMark className="w-5 h-5" />
//                             </button>
//                         </div>

//                         <p className="text-xs text-slate-300">
//                             Target: <span className="font-mono text-indigo-300">{deleteModal.label}</span>
//                         </p>

//                         {deleteModal.type === 'message' && (
//                             <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
//                                 <input
//                                     type="checkbox"
//                                     checked={hardDeleteMsg}
//                                     onChange={(e) => setHardDeleteMsg(e.target.checked)}
//                                     className="rounded border-slate-700 bg-slate-950 text-indigo-600"
//                                 />
//                                 <span>Permanently remove record from database (hard delete)</span>
//                             </label>
//                         )}

//                         <div className="space-y-1">
//                             <label className="text-[11px] font-semibold text-slate-400">
//                                 Audit Reason (optional)
//                             </label>
//                             <input
//                                 type="text"
//                                 value={deleteReason}
//                                 onChange={(e) => setDeleteReason(e.target.value)}
//                                 placeholder="e.g., Policy violation, spam, or official cleanup"
//                                 className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
//                             />
//                         </div>

//                         <div className="flex justify-end gap-2 pt-2">
//                             <button
//                                 type="button"
//                                 onClick={() => setDeleteModal(null)}
//                                 className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
//                             >
//                                 Cancel
//                             </button>
//                             <button
//                                 type="button"
//                                 onClick={handleConfirmDelete}
//                                 className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
//                             >
//                                 Confirm Delete
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* Block / Unblock Chat Modal */}
//             {blockModal && (
//                 <div
//                     onClick={() => setBlockModal(null)}
//                     className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
//                 >
//                     <div
//                         onClick={(e) => e.stopPropagation()}
//                         className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
//                     >
//                         <div className="flex items-center justify-between border-b border-slate-800 pb-3">
//                             <h3 className="text-sm font-bold text-white flex items-center gap-2">
//                                 <HiNoSymbol className="w-5 h-5 text-amber-400" />
//                                 <span>Chat Access Control — {blockModal.name}</span>
//                             </h3>
//                             <button
//                                 type="button"
//                                 onClick={() => setBlockModal(null)}
//                                 className="text-slate-400 hover:text-white cursor-pointer"
//                             >
//                                 <HiXMark className="w-5 h-5" />
//                             </button>
//                         </div>

//                         <div className="text-xs text-slate-400 space-y-1">
//                             <p>
//                                 Email: <span className="text-slate-200">{blockModal.email || '—'}</span>
//                             </p>
//                             <p>
//                                 Sector: <span className="text-slate-200">{blockModal.sector || '—'}</span>
//                             </p>
//                             <p>
//                                 Current Status:{' '}
//                                 {blockModal.chatBlocked ? (
//                                     <span className="text-rose-400 font-semibold">Blocked</span>
//                                 ) : (
//                                     <span className="text-emerald-400 font-semibold">Active</span>
//                                 )}
//                             </p>
//                         </div>

//                         <div className="space-y-1">
//                             <label className="text-[11px] font-semibold text-slate-400">
//                                 Block Duration (when blocking)
//                             </label>
//                             <select
//                                 value={blockDuration}
//                                 onChange={(e) => setBlockDuration(e.target.value)}
//                                 className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
//                             >
//                                 <option value="1h">1 Hour</option>
//                                 <option value="24h">24 Hours</option>
//                                 <option value="7d">7 Days</option>
//                                 <option value="30d">30 Days</option>
//                                 <option value="permanent">Permanent</option>
//                             </select>
//                         </div>

//                         <div className="space-y-1">
//                             <label className="text-[11px] font-semibold text-slate-400">
//                                 Reason / Audit Note
//                             </label>
//                             <input
//                                 type="text"
//                                 value={blockReason}
//                                 onChange={(e) => setBlockReason(e.target.value)}
//                                 placeholder="Reason for blocking or unblocking chat access"
//                                 className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
//                             />
//                         </div>

//                         <div className="flex flex-wrap justify-end gap-2 pt-2">
//                             {blockModal.chatBlocked && (
//                                 <button
//                                     type="button"
//                                     onClick={() =>
//                                         handleSaveBlockStatus({
//                                             blocked: false,
//                                             reason: blockReason.trim()
//                                         })
//                                     }
//                                     className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
//                                 >
//                                     Unblock User
//                                 </button>
//                             )}
//                             <button
//                                 type="button"
//                                 onClick={() =>
//                                     handleSaveBlockStatus({
//                                         blocked: true,
//                                         duration: blockDuration,
//                                         reason: blockReason.trim()
//                                     })
//                                 }
//                                 className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white cursor-pointer"
//                             >
//                                 {blockModal.chatBlocked ? 'Update Block' : 'Block Chat Access'}
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* Header */}
//             <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                 <div className="flex items-center gap-3">
//                     <div className="w-11 h-11 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
//                         <HiChatBubbleLeftRight className="w-6 h-6" />
//                     </div>
//                     <div>
//                         <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
//                             Kentiba Moderation Console
//                         </span>
//                         <h1 className="text-lg font-black text-white">
//                             Chat Management & Oversight
//                         </h1>
//                         <p className="text-xs text-slate-400">
//                             Inspect municipal conversations, remove messages/threads, manage chat blocks, and review reports.
//                         </p>
//                     </div>
//                 </div>

//                 <button
//                     type="button"
//                     onClick={() => {
//                         fetchOverview();
//                         fetchConversations();
//                         if (activeSection === 'reports') fetchReports();
//                         if (activeSection === 'logs') fetchAuditLogs();
//                     }}
//                     className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 cursor-pointer self-start sm:self-auto"
//                 >
//                     <HiArrowPath className="w-4 h-4 text-indigo-400" />
//                     <span>Refresh</span>
//                 </button>
//             </div>

//             {/* Overview Stats */}
//             <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
//                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
//                     <span className="text-[11px] text-slate-400 block">Conversations</span>
//                     <span className="text-xl font-black font-mono text-white mt-0.5 block">
//                         {overview.totalConversations}
//                     </span>
//                 </div>
//                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
//                     <span className="text-[11px] text-slate-400 block">Active Messages</span>
//                     <span className="text-xl font-black font-mono text-indigo-300 mt-0.5 block">
//                         {overview.totalMessages}
//                     </span>
//                 </div>
//                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
//                     <span className="text-[11px] text-slate-400 block">Open Reports</span>
//                     <span className="text-xl font-black font-mono text-amber-400 mt-0.5 block">
//                         {overview.openReports}
//                     </span>
//                 </div>
//                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
//                     <span className="text-[11px] text-slate-400 block">Blocked Users</span>
//                     <span className="text-xl font-black font-mono text-rose-400 mt-0.5 block">
//                         {overview.blockedUsersCount}
//                     </span>
//                 </div>
//                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 col-span-2 sm:col-span-1">
//                     <span className="text-[11px] text-slate-400 block">Actions Today</span>
//                     <span className="text-xl font-black font-mono text-emerald-400 mt-0.5 block">
//                         {overview.actionsToday}
//                     </span>
//                 </div>
//             </div>

//             {/* Section Tabs */}
//             <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
//                 <button
//                     type="button"
//                     onClick={() => setActiveSection('conversations')}
//                     className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${activeSection === 'conversations'
//                             ? 'bg-indigo-600 text-white'
//                             : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
//                         }`}
//                 >
//                     <HiChatBubbleLeftRight className="w-4 h-4" />
//                     <span>Conversations & Threads</span>
//                 </button>

//                 <button
//                     type="button"
//                     onClick={() => setActiveSection('reports')}
//                     className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${activeSection === 'reports'
//                             ? 'bg-indigo-600 text-white'
//                             : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
//                         }`}
//                 >
//                     <HiShieldExclamation className="w-4 h-4" />
//                     <span>Reported Items ({overview.openReports})</span>
//                 </button>

//                 <button
//                     type="button"
//                     onClick={() => setActiveSection('logs')}
//                     className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${activeSection === 'logs'
//                             ? 'bg-indigo-600 text-white'
//                             : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
//                         }`}
//                 >
//                     <HiClipboardDocumentList className="w-4 h-4" />
//                     <span>Audit Logs</span>
//                 </button>
//             </div>

//             {/* SECTION 1: CONVERSATIONS & INSPECTOR */}
//             {activeSection === 'conversations' && (
//                 <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
//                     {/* Left: Conversation List */}
//                     <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
//                         <div className="flex flex-col gap-2">
//                             <div className="relative">
//                                 <HiMagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
//                                 <input
//                                     type="text"
//                                     value={searchQuery}
//                                     onChange={(e) => setSearchQuery(e.target.value)}
//                                     placeholder="Search user, sector, or message..."
//                                     className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
//                                 />
//                             </div>

//                             <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
//                                 <input
//                                     type="checkbox"
//                                     checked={reportedOnly}
//                                     onChange={(e) => setReportedOnly(e.target.checked)}
//                                     className="rounded border-slate-700 bg-slate-950 text-indigo-600"
//                                 />
//                                 <span>Show only conversations with open reports</span>
//                             </label>
//                         </div>

//                         <div className="flex flex-col gap-2 max-h-[540px] overflow-y-auto pr-1">
//                             {loadingConvs ? (
//                                 <p className="text-xs text-slate-400 py-8 text-center">
//                                     Loading conversations...
//                                 </p>
//                             ) : conversations.length === 0 ? (
//                                 <p className="text-xs text-slate-400 py-8 text-center">
//                                     No conversations match your filter.
//                                 </p>
//                             ) : (
//                                 conversations.map((conv) => {
//                                     const isSelected = String(conv._id) === String(selectedConvId);
//                                     const names = (conv.participants || [])
//                                         .map((p) => p.name)
//                                         .join(' & ');

//                                     return (
//                                         <div
//                                             key={conv._id}
//                                             onClick={() => setSelectedConvId(conv._id)}
//                                             className={`p-3 rounded-xl border transition cursor-pointer ${isSelected
//                                                     ? 'bg-indigo-600/15 border-indigo-500/50'
//                                                     : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700'
//                                                 }`}
//                                         >
//                                             <div className="flex items-start justify-between gap-2">
//                                                 <div className="min-w-0">
//                                                     <p className="text-xs font-bold text-white truncate">
//                                                         {names || `Conversation #${String(conv._id).slice(-6)}`}
//                                                     </p>
//                                                     <p className="text-[11px] text-slate-400 truncate mt-0.5">
//                                                         {conv.lastMessage?.text || 'No messages yet'}
//                                                     </p>
//                                                 </div>

//                                                 <div className="flex items-center gap-1.5 flex-shrink-0">
//                                                     {conv.openReportCount > 0 && (
//                                                         <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
//                                                             {conv.openReportCount} report
//                                                         </span>
//                                                     )}
//                                                     <button
//                                                         type="button"
//                                                         title="Delete conversation"
//                                                         onClick={(e) => {
//                                                             e.stopPropagation();
//                                                             setDeleteModal({
//                                                                 type: 'conversation',
//                                                                 id: conv._id,
//                                                                 label: names || String(conv._id)
//                                                             });
//                                                         }}
//                                                         className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 cursor-pointer"
//                                                     >
//                                                         <HiTrash className="w-3.5 h-3.5" />
//                                                     </button>
//                                                 </div>
//                                             </div>

//                                             <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-2">
//                                                 <span>{conv.messageCount || 0} msgs</span>
//                                                 <span>
//                                                     {conv.lastMessageAt
//                                                         ? new Date(conv.lastMessageAt).toLocaleString()
//                                                         : ''}
//                                                 </span>
//                                             </div>
//                                         </div>
//                                     );
//                                 })
//                             )}
//                         </div>
//                     </div>

//                     {/* Right: Thread Inspector & Participant Block Controls */}
//                     <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-4 min-h-[420px]">
//                         {!selectedConvId ? (
//                             <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 py-12">
//                                 <HiChatBubbleLeftRight className="w-10 h-10 text-slate-600 mb-2" />
//                                 <p className="text-xs font-semibold text-slate-300">
//                                     Select a conversation to inspect messages
//                                 </p>
//                                 <p className="text-[11px] text-slate-500 mt-1">
//                                     You can delete individual messages or block/unblock users from chat.
//                                 </p>
//                             </div>
//                         ) : loadingThread ? (
//                             <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
//                                 Loading thread messages...
//                             </div>
//                         ) : (
//                             <>
//                                 {/* Participants & Chat Block Buttons */}
//                                 <div className="border-b border-slate-800 pb-3 flex flex-col gap-2">
//                                     <div className="flex items-center justify-between">
//                                         <h2 className="text-sm font-bold text-white">Thread Inspector</h2>
//                                         <button
//                                             type="button"
//                                             onClick={() =>
//                                                 setDeleteModal({
//                                                     type: 'conversation',
//                                                     id: selectedConvId,
//                                                     label: (threadData.conversation?.participants || [])
//                                                         .map((p) => p.name)
//                                                         .join(' & ')
//                                                 })
//                                             }
//                                             className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer"
//                                         >
//                                             <HiTrash className="w-3.5 h-3.5" />
//                                             <span>Delete Thread</span>
//                                         </button>
//                                     </div>

//                                     <div className="flex flex-wrap gap-2">
//                                         {(threadData.conversation?.participants || []).map((p) => (
//                                             <div
//                                                 key={p._id}
//                                                 className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs"
//                                             >
//                                                 <HiUserCircle className="w-4 h-4 text-indigo-400" />
//                                                 <span className="font-semibold text-white">{p.name}</span>
//                                                 {p.sector && (
//                                                     <span className="text-[10px] text-slate-400">({p.sector})</span>
//                                                 )}
//                                                 {p.chatBlocked && (
//                                                     <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
//                                                         Blocked
//                                                     </span>
//                                                 )}
//                                                 {p.role !== 'superadmin' && (
//                                                     <button
//                                                         type="button"
//                                                         onClick={() => {
//                                                             setBlockModal(p);
//                                                             setBlockReason(p.chatBlockReason || '');
//                                                         }}
//                                                         className="ml-1 px-2 py-0.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/30 text-amber-300 text-[10px] font-semibold cursor-pointer"
//                                                     >
//                                                         {p.chatBlocked ? 'Manage Block' : 'Block Chat'}
//                                                     </button>
//                                                 )}
//                                             </div>
//                                         ))}
//                                     </div>
//                                 </div>

//                                 {/* Messages Stream */}
//                                 <div className="flex-1 max-h-[420px] overflow-y-auto flex flex-col gap-2.5 pr-1">
//                                     {threadData.messages.length === 0 ? (
//                                         <p className="text-xs text-slate-400 text-center py-8">
//                                             No messages in this conversation.
//                                         </p>
//                                     ) : (
//                                         threadData.messages.map((msg) => {
//                                             const senderObj = (
//                                                 threadData.conversation?.participants || []
//                                             ).find((u) => String(u._id) === String(msg.senderId));

//                                             return (
//                                                 <div
//                                                     key={msg._id}
//                                                     className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-3"
//                                                 >
//                                                     <div className="space-y-1 min-w-0">
//                                                         <div className="flex items-center gap-2 text-[11px]">
//                                                             <span className="font-bold text-indigo-300">
//                                                                 {senderObj?.name || String(msg.senderId).slice(-6)}
//                                                             </span>
//                                                             <span className="text-slate-500 font-mono text-[10px]">
//                                                                 {msg.createdAt
//                                                                     ? new Date(msg.createdAt).toLocaleString()
//                                                                     : ''}
//                                                             </span>
//                                                             {msg.deletedAt && (
//                                                                 <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px] font-semibold">
//                                                                     Deleted
//                                                                 </span>
//                                                             )}
//                                                         </div>

//                                                         <p className="text-xs text-slate-200 break-words">
//                                                             {msg.deletedAt
//                                                                 ? '[Message deleted]'
//                                                                 : msg.text || `[${msg.messageType || 'Attachment'}]`}
//                                                         </p>

//                                                         {msg.mediaUrl && !msg.deletedAt && (
//                                                             <p className="text-[11px] font-mono text-indigo-400 truncate">
//                                                                 Media: {msg.mediaUrl}
//                                                             </p>
//                                                         )}
//                                                     </div>

//                                                     {!msg.deletedAt && (
//                                                         <button
//                                                             type="button"
//                                                             title="Delete message"
//                                                             onClick={() =>
//                                                                 setDeleteModal({
//                                                                     type: 'message',
//                                                                     id: msg._id,
//                                                                     label: msg.text?.slice(0, 40) || String(msg._id)
//                                                                 })
//                                                             }
//                                                             className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 flex-shrink-0 cursor-pointer"
//                                                         >
//                                                             <HiTrash className="w-4 h-4" />
//                                                         </button>
//                                                     )}
//                                                 </div>
//                                             );
//                                         })
//                                     )}
//                                 </div>
//                             </>
//                         )}
//                     </div>
//                 </div>
//             )}

//             {/* SECTION 2: REPORTED ITEMS */}
//             {activeSection === 'reports' && (
//                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
//                     <div className="flex flex-wrap items-center justify-between gap-2">
//                         <h2 className="text-sm font-bold text-white">Chat Reports Queue</h2>
//                         <div className="flex gap-1.5">
//                             {['open', 'resolved', 'dismissed', 'all'].map((st) => (
//                                 <button
//                                     key={st}
//                                     type="button"
//                                     onClick={() => setReportStatusFilter(st)}
//                                     className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer ${reportStatusFilter === st
//                                             ? 'bg-indigo-600 text-white'
//                                             : 'bg-slate-950 text-slate-400 border border-slate-800'
//                                         }`}
//                                 >
//                                     {st}
//                                 </button>
//                             ))}
//                         </div>
//                     </div>

//                     {loadingReports ? (
//                         <p className="text-xs text-slate-400 py-6 text-center">Loading reports...</p>
//                     ) : reports.length === 0 ? (
//                         <p className="text-xs text-slate-400 py-6 text-center">
//                             No reports found for this status.
//                         </p>
//                     ) : (
//                         <div className="space-y-3">
//                             {reports.map((rep) => (
//                                 <div
//                                     key={rep._id}
//                                     className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
//                                 >
//                                     <div className="space-y-1">
//                                         <div className="flex flex-wrap items-center gap-2 text-xs">
//                                             <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] uppercase">
//                                                 {rep.targetType}
//                                             </span>
//                                             <span className="font-semibold text-white">
//                                                 Reported by: {rep.reportedBy?.userName || rep.reportedBy?.email || 'User'}
//                                             </span>
//                                             <span
//                                                 className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${rep.status === 'open'
//                                                         ? 'bg-amber-500/20 text-amber-300'
//                                                         : rep.status === 'resolved'
//                                                             ? 'bg-emerald-500/20 text-emerald-300'
//                                                             : 'bg-slate-800 text-slate-400'
//                                                     }`}
//                                             >
//                                                 {rep.status}
//                                             </span>
//                                         </div>
//                                         <p className="text-xs text-slate-300">Reason: {rep.reason}</p>
//                                         <p className="text-[11px] font-mono text-slate-500">
//                                             Target ID: {rep.targetId}
//                                             {rep.conversationId ? ` • Conv: ${rep.conversationId}` : ''}
//                                         </p>
//                                     </div>

//                                     <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
//                                         <input
//                                             type="text"
//                                             value={reportNotes[rep._id] ?? rep.adminNote ?? ''}
//                                             onChange={(e) =>
//                                                 setReportNotes((prev) => ({
//                                                     ...prev,
//                                                     [rep._id]: e.target.value
//                                                 }))
//                                             }
//                                             placeholder="Admin note..."
//                                             className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
//                                         />
//                                         {rep.conversationId && (
//                                             <button
//                                                 type="button"
//                                                 onClick={() => {
//                                                     setSelectedConvId(rep.conversationId);
//                                                     setActiveSection('conversations');
//                                                 }}
//                                                 className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 cursor-pointer"
//                                             >
//                                                 Inspect Thread
//                                             </button>
//                                         )}
//                                         <button
//                                             type="button"
//                                             onClick={() => handleUpdateReport(rep._id, 'resolved')}
//                                             className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
//                                         >
//                                             <HiCheckCircle className="w-4 h-4" />
//                                             <span>Resolve</span>
//                                         </button>
//                                         <button
//                                             type="button"
//                                             onClick={() => handleUpdateReport(rep._id, 'dismissed')}
//                                             className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
//                                         >
//                                             Dismiss
//                                         </button>
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>
//             )}

//             {/* SECTION 3: AUDIT LOGS */}
//             {activeSection === 'logs' && (
//                 <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
//                     <h2 className="text-sm font-bold text-white">Moderation Audit Log</h2>
//                     {loadingLogs ? (
//                         <p className="text-xs text-slate-400 py-6 text-center">Loading audit logs...</p>
//                     ) : auditLogs.length === 0 ? (
//                         <p className="text-xs text-slate-400 py-6 text-center">
//                             No moderation actions recorded yet.
//                         </p>
//                     ) : (
//                         <div className="divide-y divide-slate-800/80">
//                             {auditLogs.map((log) => (
//                                 <div
//                                     key={log._id}
//                                     className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
//                                 >
//                                     <div className="space-y-0.5">
//                                         <div className="flex flex-wrap items-center gap-2">
//                                             <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] font-bold">
//                                                 {log.action}
//                                             </span>
//                                             <span className="font-semibold text-white">
//                                                 By: {log.adminId?.userName || log.adminId?.email || 'Super Admin'}
//                                             </span>
//                                             {log.targetUserId && (
//                                                 <span className="text-slate-400">
//                                                     • Target User:{' '}
//                                                     <span className="text-slate-200">
//                                                         {log.targetUserId?.userName || log.targetUserId?.email}
//                                                     </span>
//                                                 </span>
//                                             )}
//                                         </div>
//                                         {log.reason && (
//                                             <p className="text-[11px] text-slate-400">Reason: {log.reason}</p>
//                                         )}
//                                         <p className="text-[10px] font-mono text-slate-500">
//                                             {log.targetType}: {log.targetId}
//                                         </p>
//                                     </div>
//                                     <span className="text-[11px] font-mono text-slate-500 flex-shrink-0">
//                                         {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
//                                     </span>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>
//             )}
//         </div>
//     );
// }


import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { resolveMediaUrl } from '@/utils/media';
import {
    HiChatBubbleLeftRight,
    HiTrash,
    HiNoSymbol,
    HiCheckCircle,
    HiShieldExclamation,
    HiClipboardDocumentList,
    HiMagnifyingGlass,
    HiArrowPath,
    HiXMark,
    HiExclamationTriangle,
    HiLockClosed,
    HiUserCircle,
    HiArrowDownTray,
    HiDocumentText,
    HiSpeakerWave,
    HiPhoto,
    HiFilm
} from 'react-icons/hi2';

const API_BASE = '/baseApi/ChatRouter';

const formatBlockExpiry = (untilDate) => {
    if (!untilDate) return 'Permanent';
    const target = new Date(untilDate).getTime();
    const diffMs = target - Date.now();
    if (diffMs <= 0) return 'Expired (auto-clears on send)';
    const mins = Math.ceil(diffMs / 60000);
    if (mins < 60) return `${mins}m remaining`;
    const hrs = Math.ceil(mins / 60);
    if (hrs < 48) return `${hrs}h remaining`;
    const days = Math.ceil(hrs / 24);
    return `${days}d remaining (${new Date(untilDate).toLocaleDateString()})`;
};

const downloadJsonFile = (filename, data) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
};

export default function AdminChatManagement() {
    const { currentUser } = useSelector((state) => state.user || {});
    const isSuperAdmin =
        String(currentUser?.role || '').toLowerCase().trim() === 'superadmin';

    const [activeSection, setActiveSection] = useState('conversations'); // 'conversations' | 'reports' | 'blocked' | 'logs'
    const [overview, setOverview] = useState({
        totalConversations: 0,
        totalMessages: 0,
        openReports: 0,
        blockedUsersCount: 0,
        actionsToday: 0
    });

    // Conversations & Thread Inspector
    const [conversations, setConversations] = useState([]);
    const [loadingConvs, setLoadingConvs] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [reportedOnly, setReportedOnly] = useState(false);
    const [blockedOnlyConvs, setBlockedOnlyConvs] = useState(false);
    const [selectedConvId, setSelectedConvId] = useState(null);
    const [threadData, setThreadData] = useState({
        conversation: null,
        messages: [],
        reports: []
    });
    const [loadingThread, setLoadingThread] = useState(false);
    const [threadSearch, setThreadSearch] = useState('');

    // Reports
    const [reports, setReports] = useState([]);
    const [reportStatusFilter, setReportStatusFilter] = useState('open');
    const [loadingReports, setLoadingReports] = useState(false);
    const [reportNotes, setReportNotes] = useState({});
    const [selectedReportIds, setSelectedReportIds] = useState([]);

    // Audit Logs
    const [auditLogs, setAuditLogs] = useState([]);
    const [loadingLogs, setLoadingLogs] = useState(false);

    // Modals & Toast
    const [toast, setToast] = useState(null);
    const [deleteModal, setDeleteModal] = useState(null);
    const [deleteReason, setDeleteReason] = useState('');
    const [hardDeleteMsg, setHardDeleteMsg] = useState(false);

    const [blockModal, setBlockModal] = useState(null);
    const [blockDuration, setBlockDuration] = useState('24h');
    const [blockReason, setBlockReason] = useState('');

    const showToast = (text, type = 'success') => {
        setToast({ text, type });
        setTimeout(() => setToast(null), 3500);
    };

    const fetchOverview = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE}/admin/overview`, {
                credentials: 'include'
            });
            if (!res.ok) return;
            const data = await res.json();
            if (data?.stats) setOverview(data.stats);
        } catch (err) {
            console.error('Failed to load chat overview:', err);
        }
    }, []);

    const fetchConversations = useCallback(async () => {
        setLoadingConvs(true);
        try {
            const params = new URLSearchParams();
            if (searchQuery.trim()) params.set('search', searchQuery.trim());
            if (reportedOnly) params.set('reportedOnly', 'true');

            const res = await fetch(
                `${API_BASE}/admin/conversations?${params.toString()}`,
                { credentials: 'include' }
            );
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                showToast(err.message || 'Failed to load conversations.', 'error');
                return;
            }
            const data = await res.json();
            setConversations(
                Array.isArray(data.conversations) ? data.conversations : []
            );
        } catch (err) {
            console.error('fetchConversations error:', err);
            showToast('Network error loading conversations.', 'error');
        } finally {
            setLoadingConvs(false);
        }
    }, [searchQuery, reportedOnly]);

    const fetchThreadMessages = useCallback(async (convId) => {
        if (!convId) return;
        setLoadingThread(true);
        try {
            const res = await fetch(
                `${API_BASE}/admin/conversations/${convId}/messages`,
                { credentials: 'include' }
            );
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                showToast(err.message || 'Failed to load messages.', 'error');
                return;
            }
            const data = await res.json();
            setThreadData({
                conversation: data.conversation || null,
                messages: Array.isArray(data.messages) ? data.messages : [],
                reports: Array.isArray(data.reports) ? data.reports : []
            });
        } catch (err) {
            console.error('fetchThreadMessages error:', err);
        } finally {
            setLoadingThread(false);
        }
    }, []);

    const fetchReports = useCallback(async () => {
        setLoadingReports(true);
        try {
            const params = new URLSearchParams();
            if (reportStatusFilter && reportStatusFilter !== 'all') {
                params.set('status', reportStatusFilter);
            }
            const res = await fetch(`${API_BASE}/admin/reports?${params.toString()}`, {
                credentials: 'include'
            });
            if (!res.ok) return;
            const data = await res.json();
            setReports(Array.isArray(data.reports) ? data.reports : []);
            setSelectedReportIds([]);
        } catch (err) {
            console.error('fetchReports error:', err);
        } finally {
            setLoadingReports(false);
        }
    }, [reportStatusFilter]);

    const fetchAuditLogs = useCallback(async () => {
        setLoadingLogs(true);
        try {
            const res = await fetch(`${API_BASE}/admin/audit-logs?limit=100`, {
                credentials: 'include'
            });
            if (!res.ok) return;
            const data = await res.json();
            setAuditLogs(Array.isArray(data.logs) ? data.logs : []);
        } catch (err) {
            console.error('fetchAuditLogs error:', err);
        } finally {
            setLoadingLogs(false);
        }
    }, []);

    useEffect(() => {
        if (!isSuperAdmin) return;
        fetchOverview();
        fetchConversations();
    }, [isSuperAdmin, fetchOverview, fetchConversations]);

    useEffect(() => {
        if (!isSuperAdmin) return;
        if (selectedConvId) {
            setThreadSearch('');
            fetchThreadMessages(selectedConvId);
        }
    }, [isSuperAdmin, selectedConvId, fetchThreadMessages]);

    useEffect(() => {
        if (!isSuperAdmin) return;
        if (activeSection === 'reports') fetchReports();
        if (activeSection === 'logs') fetchAuditLogs();
        if (activeSection === 'blocked') fetchConversations();
    }, [
        isSuperAdmin,
        activeSection,
        fetchReports,
        fetchAuditLogs,
        fetchConversations
    ]);

    const visibleConversations = useMemo(() => {
        if (!blockedOnlyConvs) return conversations;
        return conversations.filter((c) =>
            (c.participants || []).some((p) => Boolean(p.chatBlocked))
        );
    }, [conversations, blockedOnlyConvs]);

    const blockedUsersDirectory = useMemo(() => {
        const map = new Map();
        for (const conv of conversations) {
            for (const p of conv.participants || []) {
                if (p?._id && p.chatBlocked && !map.has(String(p._id))) {
                    map.set(String(p._id), {
                        ...p,
                        conversationId: conv._id
                    });
                }
            }
        }
        return Array.from(map.values());
    }, [conversations]);

    const filteredMessages = useMemo(() => {
        const q = threadSearch.trim().toLowerCase();
        if (!q) return threadData.messages;
        return threadData.messages.filter((m) =>
            String(m.text || '')
                .toLowerCase()
                .includes(q)
        );
    }, [threadData.messages, threadSearch]);

    const handleConfirmDelete = async () => {
        if (!deleteModal) return;
        const targetModal = deleteModal;
        const reasonText = deleteReason.trim();
        const isHardDelete = hardDeleteMsg;
        const isMsg = targetModal.type === 'message';
        const previousConversations = conversations;
        const previousThreadData = threadData;
        const previousSelectedConvId = selectedConvId;

        setDeleteModal(null);
        setDeleteReason('');
        setHardDeleteMsg(false);

        if (isMsg) {
            setThreadData((prev) => ({
                ...prev,
                messages: isHardDelete
                    ? prev.messages.filter((m) => String(m._id) !== String(targetModal.id))
                    : prev.messages.map((m) =>
                        String(m._id) === String(targetModal.id)
                            ? { ...m, isDeleted: true, text: 'Message removed by Super Admin' }
                            : m
                    )
            }));
        } else {
            setConversations((prev) => prev.filter((c) => String(c._id) !== String(targetModal.id)));
            if (String(selectedConvId) === String(targetModal.id)) {
                setSelectedConvId(null);
                setThreadData({ conversation: null, messages: [], reports: [] });
            }
        }

        try {
            const query = new URLSearchParams();
            if (reasonText) query.set('reason', reasonText);
            if (isMsg && isHardDelete) query.set('hardDelete', 'true');

            const url = isMsg
                ? `${API_BASE}/admin/messages/${targetModal.id}?${query.toString()}`
                : `${API_BASE}/admin/conversations/${targetModal.id}?${query.toString()}`;

            const res = await fetch(url, {
                method: 'DELETE',
                credentials: 'include'
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setConversations(previousConversations);
                setThreadData(previousThreadData);
                setSelectedConvId(previousSelectedConvId);
                showToast(data.message || 'Delete failed.', 'error');
                return;
            }

            showToast(
                isMsg
                    ? 'Message removed by Super Admin.'
                    : 'Conversation and messages deleted.'
            );

            if (isMsg) {
                void fetchThreadMessages(previousSelectedConvId);
            }

            void Promise.all([fetchConversations(), fetchOverview()]);
            if (activeSection === 'logs') void fetchAuditLogs();
        } catch (err) {
            setConversations(previousConversations);
            setThreadData(previousThreadData);
            setSelectedConvId(previousSelectedConvId);
            console.error('handleConfirmDelete error:', err);
            showToast('Error executing delete.', 'error');
        }
    };

    const handleSaveBlockStatus = async (blockedPayload) => {
        const target = blockModal;
        if (!target?._id) return;

        try {
            const res = await fetch(
                `${API_BASE}/admin/users/${target._id}/block-chat`,
                {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify(blockedPayload)
                }
            );

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showToast(
                    data.message || 'Failed to update chat block status.',
                    'error'
                );
                return;
            }

            showToast(
                blockedPayload.blocked
                    ? `Blocked ${target.name} from chatting.`
                    : `Restored chat access for ${target.name}.`
            );

            setBlockModal(null);
            setBlockReason('');
            setBlockDuration('24h');

            await Promise.all([
                fetchConversations(),
                fetchOverview(),
                selectedConvId
                    ? fetchThreadMessages(selectedConvId)
                    : Promise.resolve()
            ]);
            if (activeSection === 'logs') await fetchAuditLogs();
        } catch (err) {
            console.error('handleSaveBlockStatus error:', err);
            showToast('Failed to update block status.', 'error');
        }
    };

    const handleUpdateReport = async (reportId, status) => {
        try {
            const res = await fetch(`${API_BASE}/admin/reports/${reportId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    status,
                    adminNote: reportNotes[reportId] || ''
                })
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showToast(data.message || 'Failed to update report.', 'error');
                return;
            }

            showToast(`Report marked as ${status}.`);
            await Promise.all([fetchReports(), fetchOverview()]);
            if (activeSection === 'logs') await fetchAuditLogs();
        } catch (err) {
            console.error('handleUpdateReport error:', err);
        }
    };

    const handleBulkResolveReports = async (status) => {
        if (!selectedReportIds.length) return;
        try {
            await Promise.all(
                selectedReportIds.map((id) =>
                    fetch(`${API_BASE}/admin/reports/${id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({
                            status,
                            adminNote: reportNotes[id] || `Bulk ${status} by Super Admin`
                        })
                    })
                )
            );
            showToast(
                `${selectedReportIds.length} report(s) marked as ${status}.`
            );
            await Promise.all([fetchReports(), fetchOverview()]);
            if (activeSection === 'logs') await fetchAuditLogs();
        } catch (err) {
            console.error('handleBulkResolveReports error:', err);
            showToast('Bulk report update failed.', 'error');
        }
    };

    const toggleSelectReport = (id) => {
        setSelectedReportIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    if (!isSuperAdmin) {
        return (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
                    <HiLockClosed className="w-6 h-6" />
                </div>
                <h2 className="text-base font-bold text-white">
                    Kentiba Super Admin Access Required
                </h2>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Chat oversight, moderation, user chat blocking, and audit logs are
                    restricted exclusively to Super Admin accounts.
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-5 text-slate-100 pb-12">
            {/* Toast */}
            {toast && (
                <div
                    className={`fixed top-5 right-5 z-50 px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-xl backdrop-blur-md ${toast.type === 'error'
                        ? 'bg-rose-50/95 dark:bg-rose-950 border-rose-200 dark:border-rose-500/40 text-rose-800 dark:text-rose-200'
                        : 'bg-indigo-50/95 dark:bg-indigo-950 border-indigo-200 dark:border-indigo-500/40 text-indigo-900 dark:text-indigo-200'
                        }`}
                >
                    {toast.text}
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModal && (
                <div
                    onClick={() => setDeleteModal(null)}
                    className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                                <HiExclamationTriangle className="w-5 h-5" />
                                <span>
                                    {deleteModal.type === 'message'
                                        ? 'Delete Message as Super Admin'
                                        : 'Delete Entire Conversation'}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDeleteModal(null)}
                                className="text-slate-400 hover:text-white cursor-pointer"
                            >
                                <HiXMark className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-xs text-slate-300">
                            Target:{' '}
                            <span className="font-mono text-indigo-300">
                                {deleteModal.label}
                            </span>
                        </p>

                        {deleteModal.type === 'message' && (
                            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={hardDeleteMsg}
                                    onChange={(e) => setHardDeleteMsg(e.target.checked)}
                                    className="rounded border-slate-700 bg-slate-950 text-indigo-600"
                                />
                                <span>
                                    Permanently remove record from database (hard delete)
                                </span>
                            </label>
                        )}

                        <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-400">
                                Audit Reason (optional)
                            </label>
                            <input
                                type="text"
                                value={deleteReason}
                                onChange={(e) => setDeleteReason(e.target.value)}
                                placeholder="e.g., Policy violation, spam, or official cleanup"
                                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteModal(null)}
                                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                            >
                                Confirm Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Block / Unblock Chat Modal */}
            {blockModal && (
                <div
                    onClick={() => setBlockModal(null)}
                    className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                <HiNoSymbol className="w-5 h-5 text-amber-400" />
                                <span>Chat Access Control — {blockModal.name}</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => setBlockModal(null)}
                                className="text-slate-400 hover:text-white cursor-pointer"
                            >
                                <HiXMark className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="text-xs text-slate-400 space-y-1">
                            <p>
                                Email:{' '}
                                <span className="text-slate-200">
                                    {blockModal.email || '—'}
                                </span>
                            </p>
                            <p>
                                Sector:{' '}
                                <span className="text-slate-200">
                                    {blockModal.sector || '—'}
                                </span>
                            </p>
                            <p>
                                Current Status:{' '}
                                {blockModal.chatBlocked ? (
                                    <span className="text-rose-400 font-semibold">
                                        Blocked ({formatBlockExpiry(blockModal.chatBlockedUntil)})
                                    </span>
                                ) : (
                                    <span className="text-emerald-400 font-semibold">
                                        Active
                                    </span>
                                )}
                            </p>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-400">
                                Block Duration (when blocking)
                            </label>
                            <select
                                value={blockDuration}
                                onChange={(e) => setBlockDuration(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                            >
                                <option value="1h">1 Hour</option>
                                <option value="24h">24 Hours</option>
                                <option value="7d">7 Days</option>
                                <option value="30d">30 Days</option>
                                <option value="permanent">Permanent</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-400">
                                Reason / Audit Note
                            </label>
                            <input
                                type="text"
                                value={blockReason}
                                onChange={(e) => setBlockReason(e.target.value)}
                                placeholder="Reason for blocking or unblocking chat access"
                                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div className="flex flex-wrap justify-end gap-2 pt-2">
                            {blockModal.chatBlocked && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleSaveBlockStatus({
                                            blocked: false,
                                            reason: blockReason.trim()
                                        })
                                    }
                                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                                >
                                    Unblock User
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() =>
                                    handleSaveBlockStatus({
                                        blocked: true,
                                        duration: blockDuration,
                                        reason: blockReason.trim()
                                    })
                                }
                                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white cursor-pointer"
                            >
                                {blockModal.chatBlocked ? 'Update Block' : 'Block Chat Access'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                        <HiChatBubbleLeftRight className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
                            Kentiba Moderation Console
                        </span>
                        <h1 className="text-lg font-black text-white">
                            Chat Management & Oversight
                        </h1>
                        <p className="text-xs text-slate-400">
                            Inspect municipal conversations, delete messages/threads, block chat access, resolve reports, and audit actions.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        fetchOverview();
                        fetchConversations();
                        if (activeSection === 'reports') fetchReports();
                        if (activeSection === 'logs') fetchAuditLogs();
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 cursor-pointer self-start sm:self-auto"
                >
                    <HiArrowPath className="w-4 h-4 text-indigo-400" />
                    <span>Refresh</span>
                </button>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                    <span className="text-[11px] text-slate-400 block">
                        Conversations
                    </span>
                    <span className="text-xl font-black font-mono text-white mt-0.5 block">
                        {overview.totalConversations}
                    </span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                    <span className="text-[11px] text-slate-400 block">
                        Active Messages
                    </span>
                    <span className="text-xl font-black font-mono text-indigo-300 mt-0.5 block">
                        {overview.totalMessages}
                    </span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                    <span className="text-[11px] text-slate-400 block">
                        Open Reports
                    </span>
                    <span className="text-xl font-black font-mono text-amber-400 mt-0.5 block">
                        {overview.openReports}
                    </span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                    <span className="text-[11px] text-slate-400 block">
                        Blocked Users
                    </span>
                    <span className="text-xl font-black font-mono text-rose-400 mt-0.5 block">
                        {overview.blockedUsersCount}
                    </span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 col-span-2 sm:col-span-1">
                    <span className="text-[11px] text-slate-400 block">
                        Actions Today
                    </span>
                    <span className="text-xl font-black font-mono text-emerald-400 mt-0.5 block">
                        {overview.actionsToday}
                    </span>
                </div>
            </div>

            {/* Section Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
                <button
                    type="button"
                    onClick={() => setActiveSection('conversations')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${activeSection === 'conversations'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                >
                    <HiChatBubbleLeftRight className="w-4 h-4" />
                    <span>Conversations & Threads</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveSection('reports')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${activeSection === 'reports'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                >
                    <HiShieldExclamation className="w-4 h-4" />
                    <span>Reported Items ({overview.openReports})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveSection('blocked')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${activeSection === 'blocked'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                >
                    <HiNoSymbol className="w-4 h-4" />
                    <span>Blocked Users ({blockedUsersDirectory.length})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveSection('logs')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${activeSection === 'logs'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                >
                    <HiClipboardDocumentList className="w-4 h-4" />
                    <span>Audit Logs</span>
                </button>
            </div>

            {/* SECTION 1: CONVERSATIONS & INSPECTOR */}
            {activeSection === 'conversations' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Left: Conversation List */}
                    <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
                        <div className="flex flex-col gap-2">
                            <div className="relative">
                                <HiMagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search user, sector, or message..."
                                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={reportedOnly}
                                        onChange={(e) => setReportedOnly(e.target.checked)}
                                        className="rounded border-slate-700 bg-slate-950 text-indigo-600"
                                    />
                                    <span>Reported only</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={blockedOnlyConvs}
                                        onChange={(e) => setBlockedOnlyConvs(e.target.checked)}
                                        className="rounded border-slate-700 bg-slate-950 text-indigo-600"
                                    />
                                    <span>Has blocked user</span>
                                </label>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 max-h-[560px] overflow-y-auto pr-1">
                            {loadingConvs ? (
                                <p className="text-xs text-slate-400 py-8 text-center">
                                    Loading conversations...
                                </p>
                            ) : visibleConversations.length === 0 ? (
                                <p className="text-xs text-slate-400 py-8 text-center">
                                    No conversations match your filter.
                                </p>
                            ) : (
                                visibleConversations.map((conv) => {
                                    const isSelected =
                                        String(conv._id) === String(selectedConvId);
                                    const names = (conv.participants || [])
                                        .map((p) => p.name)
                                        .join(' & ');
                                    const hasBlocked = (conv.participants || []).some(
                                        (p) => p.chatBlocked
                                    );

                                    return (
                                        <div
                                            key={conv._id}
                                            onClick={() => setSelectedConvId(conv._id)}
                                            className={`p-3 rounded-xl border transition cursor-pointer ${isSelected
                                                ? 'bg-indigo-600/15 border-indigo-500/50'
                                                : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700'
                                                }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <p className="text-xs font-bold text-white truncate">
                                                            {names ||
                                                                `Conversation #${String(conv._id).slice(-6)}`}
                                                        </p>
                                                        {hasBlocked && (
                                                            <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold flex-shrink-0">
                                                                BLOCKED
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                                        {conv.lastMessage?.text || 'No messages yet'}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                                    {conv.openReportCount > 0 && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                                            {conv.openReportCount} report
                                                        </span>
                                                    )}
                                                    <button
                                                        type="button"
                                                        title="Delete conversation"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setDeleteModal({
                                                                type: 'conversation',
                                                                id: conv._id,
                                                                label: names || String(conv._id)
                                                            });
                                                        }}
                                                        className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 cursor-pointer"
                                                    >
                                                        <HiTrash className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-2">
                                                <span>{conv.messageCount || 0} msgs</span>
                                                <span>
                                                    {conv.lastMessageAt
                                                        ? new Date(conv.lastMessageAt).toLocaleString()
                                                        : ''}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Right: Thread Inspector & Participant Block Controls */}
                    <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-4 min-h-[460px]">
                        {!selectedConvId ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 py-12">
                                <HiChatBubbleLeftRight className="w-10 h-10 text-slate-600 mb-2" />
                                <p className="text-xs font-semibold text-slate-300">
                                    Select a conversation to inspect messages
                                </p>
                                <p className="text-[11px] text-slate-500 mt-1">
                                    Search inside a thread, preview media, remove messages/threads, or manage chat blocks.
                                </p>
                            </div>
                        ) : loadingThread ? (
                            <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                                Loading thread messages...
                            </div>
                        ) : (
                            <>
                                {/* Participants & Actions */}
                                <div className="border-b border-slate-800 pb-3 flex flex-col gap-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="text-sm font-bold text-white">
                                            Thread Inspector
                                        </h2>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    downloadJsonFile(
                                                        `chat-thread-${selectedConvId}.json`,
                                                        threadData
                                                    )
                                                }
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                                            >
                                                <HiArrowDownTray className="w-3.5 h-3.5 text-indigo-400" />
                                                <span>Export JSON</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDeleteModal({
                                                        type: 'conversation',
                                                        id: selectedConvId,
                                                        label: (threadData.conversation?.participants || [])
                                                            .map((p) => p.name)
                                                            .join(' & ')
                                                    })
                                                }
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer"
                                            >
                                                <HiTrash className="w-3.5 h-3.5" />
                                                <span>Delete Thread</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {(threadData.conversation?.participants || []).map((p) => (
                                            <div
                                                key={p._id}
                                                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                                            >
                                                <HiUserCircle className="w-4 h-4 text-indigo-400" />
                                                <span className="font-semibold text-white">
                                                    {p.name}
                                                </span>
                                                {p.sector && (
                                                    <span className="text-[10px] text-slate-400">
                                                        ({p.sector})
                                                    </span>
                                                )}
                                                {p.chatBlocked && (
                                                    <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                                                        Blocked
                                                    </span>
                                                )}
                                                {p.role !== 'superadmin' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setBlockModal(p);
                                                            setBlockReason(p.chatBlockReason || '');
                                                        }}
                                                        className="ml-1 px-2 py-0.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/30 text-amber-300 text-[10px] font-semibold cursor-pointer"
                                                    >
                                                        {p.chatBlocked ? 'Manage Block' : 'Block Chat'}
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    {/* In-thread search */}
                                    <div className="relative">
                                        <HiMagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            value={threadSearch}
                                            onChange={(e) => setThreadSearch(e.target.value)}
                                            placeholder="Filter messages inside this thread..."
                                            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>

                                {/* Messages Stream */}
                                <div className="flex-1 max-h-[420px] overflow-y-auto flex flex-col gap-2.5 pr-1">
                                    {filteredMessages.length === 0 ? (
                                        <p className="text-xs text-slate-400 text-center py-8">
                                            No matching messages in this conversation.
                                        </p>
                                    ) : (
                                        filteredMessages.map((msg) => {
                                            const senderObj = (
                                                threadData.conversation?.participants || []
                                            ).find((u) => String(u._id) === String(msg.senderId));
                                            const mediaUrl = resolveMediaUrl(msg.mediaUrl);

                                            return (
                                                <div
                                                    key={msg._id}
                                                    className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-3"
                                                >
                                                    <div className="space-y-1.5 min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                                            <span className="font-bold text-indigo-300">
                                                                {senderObj?.name ||
                                                                    String(msg.senderId).slice(-6)}
                                                            </span>
                                                            <span className="text-slate-500 font-mono text-[10px]">
                                                                {msg.createdAt
                                                                    ? new Date(msg.createdAt).toLocaleString()
                                                                    : ''}
                                                            </span>
                                                            {msg.isEdited && !msg.deletedAt && (
                                                                <span className="text-[10px] text-slate-500">
                                                                    (edited)
                                                                </span>
                                                            )}
                                                            {msg.deletedAt && (
                                                                <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px] font-semibold">
                                                                    Deleted
                                                                </span>
                                                            )}
                                                        </div>

                                                        {msg.text && !msg.deletedAt && (
                                                            <p className="text-xs text-slate-200 break-words">
                                                                {msg.text}
                                                            </p>
                                                        )}

                                                        {msg.deletedAt && (
                                                            <p className="text-xs italic text-slate-500">
                                                                [Message removed]
                                                            </p>
                                                        )}

                                                        {mediaUrl && !msg.deletedAt && (
                                                            <div className="pt-1">
                                                                {msg.messageType === 'image' && (
                                                                    <div className="space-y-1">
                                                                        <span className="inline-flex items-center gap-1 text-[10px] text-indigo-300">
                                                                            <HiPhoto className="w-3.5 h-3.5" /> Image
                                                                            Attachment
                                                                        </span>
                                                                        <img
                                                                            src={mediaUrl}
                                                                            alt="Chat attachment"
                                                                            className="max-h-44 rounded-lg border border-slate-800 object-contain bg-slate-900"
                                                                        />
                                                                    </div>
                                                                )}

                                                                {msg.messageType === 'video' && (
                                                                    <div className="space-y-1">
                                                                        <span className="inline-flex items-center gap-1 text-[10px] text-indigo-300">
                                                                            <HiFilm className="w-3.5 h-3.5" /> Video
                                                                            Attachment
                                                                        </span>
                                                                        <video
                                                                            src={mediaUrl}
                                                                            controls
                                                                            className="max-h-48 rounded-lg border border-slate-800 bg-slate-900"
                                                                        />
                                                                    </div>
                                                                )}

                                                                {msg.messageType === 'audio' && (
                                                                    <div className="space-y-1">
                                                                        <span className="inline-flex items-center gap-1 text-[10px] text-indigo-300">
                                                                            <HiSpeakerWave className="w-3.5 h-3.5" />{' '}
                                                                            Voice / Audio
                                                                        </span>
                                                                        <audio
                                                                            src={mediaUrl}
                                                                            controls
                                                                            className="w-full max-w-xs"
                                                                        />
                                                                    </div>
                                                                )}

                                                                {![
                                                                    'image',
                                                                    'video',
                                                                    'audio'
                                                                ].includes(msg.messageType) && (
                                                                        <a
                                                                            href={mediaUrl}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="inline-flex items-center gap-1 text-[11px] font-mono text-indigo-400 hover:underline"
                                                                        >
                                                                            <HiDocumentText className="w-3.5 h-3.5" />
                                                                            {msg.mediaUrl}
                                                                        </a>
                                                                    )}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {!msg.deletedAt && (
                                                        <button
                                                            type="button"
                                                            title="Delete message"
                                                            onClick={() =>
                                                                setDeleteModal({
                                                                    type: 'message',
                                                                    id: msg._id,
                                                                    label:
                                                                        msg.text?.slice(0, 40) || String(msg._id)
                                                                })
                                                            }
                                                            className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 flex-shrink-0 cursor-pointer"
                                                        >
                                                            <HiTrash className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* SECTION 2: REPORTED ITEMS */}
            {activeSection === 'reports' && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-white">Chat Reports Queue</h2>

                        <div className="flex flex-wrap items-center gap-2">
                            {selectedReportIds.length > 0 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => handleBulkResolveReports('resolved')}
                                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                                    >
                                        Resolve Selected ({selectedReportIds.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleBulkResolveReports('dismissed')}
                                        className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
                                    >
                                        Dismiss Selected
                                    </button>
                                </>
                            )}

                            <div className="flex gap-1.5">
                                {['open', 'resolved', 'dismissed', 'all'].map((st) => (
                                    <button
                                        key={st}
                                        type="button"
                                        onClick={() => setReportStatusFilter(st)}
                                        className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer ${reportStatusFilter === st
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-slate-950 text-slate-400 border border-slate-800'
                                            }`}
                                    >
                                        {st}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {loadingReports ? (
                        <p className="text-xs text-slate-400 py-6 text-center">
                            Loading reports...
                        </p>
                    ) : reports.length === 0 ? (
                        <p className="text-xs text-slate-400 py-6 text-center">
                            No reports found for this status.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {reports.map((rep) => (
                                <div
                                    key={rep._id}
                                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                >
                                    <div className="flex items-start gap-3">
                                        <input
                                            type="checkbox"
                                            checked={selectedReportIds.includes(rep._id)}
                                            onChange={() => toggleSelectReport(rep._id)}
                                            className="mt-1 rounded border-slate-700 bg-slate-900 text-indigo-600 cursor-pointer"
                                        />
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                                <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] uppercase">
                                                    {rep.targetType}
                                                </span>
                                                <span className="font-semibold text-white">
                                                    Reported by:{' '}
                                                    {rep.reportedBy?.userName ||
                                                        rep.reportedBy?.email ||
                                                        'User'}
                                                </span>
                                                <span
                                                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${rep.status === 'open'
                                                        ? 'bg-amber-500/20 text-amber-300'
                                                        : rep.status === 'resolved'
                                                            ? 'bg-emerald-500/20 text-emerald-300'
                                                            : 'bg-slate-800 text-slate-400'
                                                        }`}
                                                >
                                                    {rep.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-300">
                                                Reason: {rep.reason}
                                            </p>
                                            <p className="text-[11px] font-mono text-slate-500">
                                                Target ID: {rep.targetId}
                                                {rep.conversationId
                                                    ? ` • Conv: ${rep.conversationId}`
                                                    : ''}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                        <input
                                            type="text"
                                            value={reportNotes[rep._id] ?? rep.adminNote ?? ''}
                                            onChange={(e) =>
                                                setReportNotes((prev) => ({
                                                    ...prev,
                                                    [rep._id]: e.target.value
                                                }))
                                            }
                                            placeholder="Admin note..."
                                            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                                        />
                                        {rep.conversationId && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedConvId(rep.conversationId);
                                                    setActiveSection('conversations');
                                                }}
                                                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 cursor-pointer"
                                            >
                                                Inspect Thread
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => handleUpdateReport(rep._id, 'resolved')}
                                            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                                        >
                                            <HiCheckCircle className="w-4 h-4" />
                                            <span>Resolve</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleUpdateReport(rep._id, 'dismissed')}
                                            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
                                        >
                                            Dismiss
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* SECTION 3: BLOCKED USERS DIRECTORY */}
            {activeSection === 'blocked' && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <h2 className="text-sm font-bold text-white">
                        Users Blocked From Chat
                    </h2>

                    {blockedUsersDirectory.length === 0 ? (
                        <p className="text-xs text-slate-400 py-6 text-center">
                            No users are currently blocked from chatting.
                        </p>
                    ) : (
                        <div className="space-y-2.5">
                            {blockedUsersDirectory.map((u) => (
                                <div
                                    key={u._id}
                                    className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                    <div className="space-y-0.5">
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className="font-bold text-white">{u.name}</span>
                                            {u.sector && (
                                                <span className="text-[11px] text-slate-400">
                                                    • {u.sector}
                                                </span>
                                            )}
                                            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                                                {formatBlockExpiry(u.chatBlockedUntil)}
                                            </span>
                                        </div>
                                        {u.chatBlockReason && (
                                            <p className="text-[11px] text-slate-400">
                                                Reason: {u.chatBlockReason}
                                            </p>
                                        )}
                                        <p className="text-[10px] font-mono text-slate-500">
                                            {u.email || u._id}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {u.conversationId && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedConvId(u.conversationId);
                                                    setActiveSection('conversations');
                                                }}
                                                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 cursor-pointer"
                                            >
                                                Open Thread
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSaveBlockStatus({
                                                    blocked: false,
                                                    reason: 'Unblocked from Blocked Users directory'
                                                })
                                            }
                                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                                        >
                                            Unblock
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* SECTION 4: AUDIT LOGS */}
            {activeSection === 'logs' && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-white">
                            Moderation Audit Log
                        </h2>
                        <button
                            type="button"
                            onClick={() =>
                                downloadJsonFile('chat-audit-logs.json', auditLogs)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
                        >
                            <HiArrowDownTray className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Export Logs</span>
                        </button>
                    </div>

                    {loadingLogs ? (
                        <p className="text-xs text-slate-400 py-6 text-center">
                            Loading audit logs...
                        </p>
                    ) : auditLogs.length === 0 ? (
                        <p className="text-xs text-slate-400 py-6 text-center">
                            No moderation actions recorded yet.
                        </p>
                    ) : (
                        <div className="divide-y divide-slate-800/80">
                            {auditLogs.map((log) => (
                                <div
                                    key={log._id}
                                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                                >
                                    <div className="space-y-0.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] font-bold">
                                                {log.action}
                                            </span>
                                            <span className="font-semibold text-white">
                                                By:{' '}
                                                {log.adminId?.userName ||
                                                    log.adminId?.email ||
                                                    'Super Admin'}
                                            </span>
                                            {log.targetUserId && (
                                                <span className="text-slate-400">
                                                    • Target User:{' '}
                                                    <span className="text-slate-200">
                                                        {log.targetUserId?.userName ||
                                                            log.targetUserId?.email}
                                                    </span>
                                                </span>
                                            )}
                                        </div>
                                        {log.reason && (
                                            <p className="text-[11px] text-slate-400">
                                                Reason: {log.reason}
                                            </p>
                                        )}
                                        <p className="text-[10px] font-mono text-slate-500">
                                            {log.targetType}: {log.targetId}
                                        </p>
                                    </div>
                                    <span className="text-[11px] font-mono text-slate-500 flex-shrink-0">
                                        {log.createdAt
                                            ? new Date(log.createdAt).toLocaleString()
                                            : ''}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}