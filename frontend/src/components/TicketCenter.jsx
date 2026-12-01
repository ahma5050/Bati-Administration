import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  HiWrenchScrewdriver,
  HiPlus,
  HiCheckCircle,
  HiExclamationTriangle,
  HiClock,
  HiArrowPath,
  HiXMark,
  HiShieldCheck,
  HiChevronDown,
  HiChevronUp,
  HiStar,
} from 'react-icons/hi2';
import { DEFAULT_20_SECTORS } from '@/lib/sectors';
import {
  useTicketsQuery,
  useCreateTicket,
  useUpdateTicketStatus,
  useResolveTicket,
} from '@/hooks/useTickets';
import { useSubmitRating } from '@/hooks/useMSRI';
import { normalizeFrontendRole } from './withRBAC';
import BackButton from './BackButton';

const STATUS_BADGE = {
  Open: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  'In Progress': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Escalated: 'bg-red-500/15 text-red-300 border-red-500/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

const PRIORITY_BADGE = {
  Low: 'bg-slate-800 text-slate-300 border-slate-700',
  Medium: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  High: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  Urgent: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export default function TicketCenter() {
  const { currentUser } = useSelector((state) => state.user);
  const role = normalizeFrontendRole(currentUser?.role);
  const isStaff = role === 'SECTOR_ADMIN' || role === 'SUPER_ADMIN';

  const [sectors, setSectors] = useState(DEFAULT_20_SECTORS);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create Ticket Form State
  const [formState, setFormState] = useState({
    sectorName: DEFAULT_20_SECTORS[0]?.name || '',
    targetSectorID: '',
    title: '',
    description: '',
    location: 'Bati City',
    priority: 'Medium',
  });

  // Resolve Modal State
  const [resolveTarget, setResolveTarget] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [feedbackError, setFeedbackError] = useState('');

  // Dispatch Console Filter Optimization: Resolved tickets accordion & MSRI rating modal
  const [showResolvedAccordion, setShowResolvedAccordion] = useState(false);
  const [rateTarget, setRateTarget] = useState(null);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [ratingSuccess, setRatingSuccess] = useState('');
  const submitRating = useSubmitRating();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sectorParam = params.get('sector');
    const postParam = params.get('postId');

    fetch('/baseApi/SectorRouter/getsectors')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.sectors?.length > 0) {
          setSectors(data.sectors);
          const matched = sectorParam
            ? data.sectors.find((s) => s.name.toLowerCase() === sectorParam.toLowerCase())
            : null;
          const initial = matched || data.sectors[0];
          setFormState((prev) => ({
            ...prev,
            sectorName: initial.name,
            targetSectorID: initial.sectorID || initial._id,
          }));
        }
      })
      .catch(() => {});

    if (sectorParam || postParam) {
      setShowCreateForm(true);
    }
  }, []);

  const { data: tickets = [], isLoading, error, refetch } = useTicketsQuery({
    status: statusFilter,
    priority: priorityFilter,
  });

  const createTicket = useCreateTicket();
  const updateStatus = useUpdateTicketStatus();
  const resolveTicket = useResolveTicket();

  const handleSectorSelect = (sectorName) => {
    const found = sectors.find((s) => s.name === sectorName);
    setFormState((prev) => ({
      ...prev,
      sectorName,
      targetSectorID: found?.sectorID || found?._id || sectorName,
    }));
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setFeedbackError('');
    try {
      await createTicket.mutateAsync({
        targetSectorID: formState.targetSectorID || formState.sectorName,
        sectorName: formState.sectorName,
        title: formState.title,
        description: formState.description,
        location: formState.location,
        priority: formState.priority,
      });
      setFormState((prev) => ({ ...prev, title: '', description: '' }));
      setShowCreateForm(false);
    } catch (err) {
      setFeedbackError(err.message);
    }
  };

  const handleTransition = async (ticket, nextStatus) => {
    setFeedbackError('');
    if (nextStatus === 'Resolved') {
      setResolveTarget(ticket);
      setResolutionNote(ticket.resolutionNote || '');
      return;
    }
    try {
      await updateStatus.mutateAsync({
        id: ticket.ticketID || ticket._id,
        status: nextStatus,
      });
    } catch (err) {
      setFeedbackError(err.message);
    }
  };

  const handleConfirmResolve = async (e) => {
    e.preventDefault();
    if (!resolutionNote.trim()) {
      setFeedbackError('A mandatory resolution summary is required to resolve a ticket.');
      return;
    }
    try {
      await resolveTicket.mutateAsync({
        id: resolveTarget.ticketID || resolveTarget._id,
        resolutionNote: resolutionNote.trim(),
      });
      setResolveTarget(null);
      setResolutionNote('');
    } catch (err) {
      setFeedbackError(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <BackButton fallbackTo="/" />
      </div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
            <HiWrenchScrewdriver className="w-4 h-4" />
            <span>Structured Civic Ticketing Engine ("Fixes")</span>
          </div>
          <h1 className="text-xl font-bold text-white">
            {isStaff
              ? role === 'SUPER_ADMIN'
                ? 'Municipal Grievance & Dispatch Console'
                : `${currentUser?.sector || 'Sector'} Ticket Queue`
              : 'My Civic Service Tickets'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Formal issue-tracking workflow replacing unstructured chat. Sector Admins are isolated to their assigned bureau.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
          >
            <HiArrowPath className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 cursor-pointer"
          >
            <HiPlus className="w-4 h-4" />
            <span>New Civic Ticket</span>
          </button>
        </div>
      </div>

      {feedbackError && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium flex items-center gap-2">
          <HiExclamationTriangle className="w-4 h-4 shrink-0" />
          <span>{feedbackError}</span>
        </div>
      )}

      {/* Create Ticket Form */}
      {showCreateForm && (
        <form
          onSubmit={handleSubmitTicket}
          className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-5 space-y-4 shadow-xl"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Submit Structured Civic Issue</h2>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <HiXMark className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Target Municipal Sector
              </label>
              <select
                value={formState.sectorName}
                onChange={(e) => handleSectorSelect(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                {sectors.map((s) => (
                  <option key={s.sectorID || s._id || s.name} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
              {(() => {
                const selectedSec = sectors.find((s) => s.name === formState.sectorName);
                if (!selectedSec) return null;
                return (
                  <p className="text-[10px] text-indigo-300 mt-1 truncate">
                    Sector Leader: <strong className="text-white">{selectedSec.headName || 'Sector Director'}</strong>
                  </p>
                );
              })()}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Priority Level
              </label>
              <select
                value={formState.priority}
                onChange={(e) => setFormState({ ...formState, priority: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
                Location / Kebele
              </label>
              <input
                type="text"
                value={formState.location}
                onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                placeholder="e.g. Kebele 03, Main Market"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
              Issue Title
            </label>
            <input
              type="text"
              required
              value={formState.title}
              onChange={(e) => setFormState({ ...formState, title: e.target.value })}
              placeholder="Brief summary of the municipal issue"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
              Detailed Description
            </label>
            <textarea
              required
              rows={3}
              value={formState.description}
              onChange={(e) => setFormState({ ...formState, description: e.target.value })}
              placeholder="Provide actionable details for the sector administration..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={createTicket.isPending}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
            >
              {createTicket.isPending ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
        >
          <option value="ALL">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Escalated">Escalated</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
        >
          <option value="ALL">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>
      </div>

      {/* Ticket List (Default view filters out Resolved tickets to prevent visual overflow) */}
      {isLoading ? (
        <div className="p-10 text-center text-slate-400 text-sm">Loading civic tickets...</div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs">
          {error.message}
        </div>
      ) : (
        <>
          {ratingSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              {ratingSuccess}
            </div>
          )}

          {(() => {
            const activeTickets =
              statusFilter === 'Resolved'
                ? []
                : tickets.filter((t) => t.status !== 'Resolved');
            const resolvedTickets = tickets.filter((t) => t.status === 'Resolved');

            return (
              <div className="space-y-6">
                {activeTickets.length === 0 ? (
                  <div className="p-10 text-center bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-400 text-sm">
                    No active (Open / In Progress / Escalated) tickets match the current filter.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {activeTickets.map((ticket) => (
                      <div
                        key={ticket.ticketID || ticket._id}
                        className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-3 hover:border-slate-700 transition"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-indigo-300">
                              {ticket.trackingCode || ticket.ticketID?.slice(0, 8)}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${
                                STATUS_BADGE[ticket.status] || STATUS_BADGE.Open
                              }`}
                            >
                              {ticket.status}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold ${
                                PRIORITY_BADGE[ticket.priority] || PRIORITY_BADGE.Medium
                              }`}
                            >
                              {ticket.priority}
                            </span>
                          </div>

                          <span className="text-[11px] text-slate-400 flex items-center gap-1">
                            <HiClock className="w-3.5 h-3.5" />
                            {new Date(ticket.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-white">{ticket.title}</h3>
                          <p className="text-xs text-slate-300 mt-1 leading-relaxed">{ticket.description}</p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                          <div className="flex flex-wrap items-center gap-3">
                            <span>
                              Sector: <strong className="text-slate-200">{ticket.sectorName}</strong>
                            </span>
                            <span>
                              Location: <strong className="text-slate-200">{ticket.location}</strong>
                            </span>
                            <span>
                              Citizen: <strong className="text-slate-200">{ticket.citizenName}</strong>
                            </span>
                          </div>

                          {isStaff && (
                            <div className="flex flex-wrap items-center gap-2">
                              {ticket.status !== 'In Progress' && (
                                <button
                                  type="button"
                                  onClick={() => handleTransition(ticket, 'In Progress')}
                                  className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-semibold cursor-pointer"
                                >
                                  Start Progress
                                </button>
                              )}
                              {ticket.status !== 'Escalated' && (
                                <button
                                  type="button"
                                  onClick={() => handleTransition(ticket, 'Escalated')}
                                  className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 font-semibold cursor-pointer"
                                >
                                  Escalate
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleTransition(ticket, 'Resolved')}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                              >
                                Resolve Ticket
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Collapsible Accordion for Completed (Resolved) Tickets — Single-Line Condensed Metadata */}
                {resolvedTickets.length > 0 && (
                  <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowResolvedAccordion((v) => !v)}
                      className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-emerald-300 hover:bg-slate-800/40 transition cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <HiCheckCircle className="w-4 h-4 text-emerald-400" />
                        <span>Completed / Resolved Tickets ({resolvedTickets.length})</span>
                      </span>
                      {showResolvedAccordion ? (
                        <HiChevronUp className="w-4 h-4" />
                      ) : (
                        <HiChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {(showResolvedAccordion || statusFilter === 'Resolved') && (
                      <div className="divide-y divide-slate-800/70 border-t border-slate-800">
                        {resolvedTickets.map((ticket) => (
                          <div
                            key={ticket.ticketID || ticket._id}
                            className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-800/25"
                          >
                            <div className="flex flex-wrap items-center gap-3 min-w-0 flex-1">
                              <span className="font-mono text-[11px] text-emerald-300 font-bold shrink-0">
                                {ticket.trackingCode || ticket.ticketID?.slice(0, 8)}
                              </span>
                              <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                                {new Date(ticket.resolvedAt || ticket.updatedAt).toLocaleString()}
                              </span>
                              <span className="text-slate-200 truncate">
                                {ticket.resolutionNote || 'Resolved'}
                              </span>
                            </div>

                            {String(ticket.citizenID) === String(currentUser?._id || currentUser?.id) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setRateTarget(ticket);
                                  setRatingStars(5);
                                  setRatingComment('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-semibold shrink-0 cursor-pointer"
                              >
                                <HiStar className="w-3.5 h-3.5" />
                                <span>Rate Sector</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </>
      )}

      {/* MSRI 1-5 Star Rating Modal */}
      {rateTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFeedbackError('');
              try {
                await submitRating.mutateAsync({
                  ticketID: rateTarget.ticketID || rateTarget._id,
                  stars: ratingStars,
                  comment: ratingComment,
                });
                setRatingSuccess(`Thank you! ${ratingStars}/5 rating recorded for ${rateTarget.sectorName}.`);
                setRateTarget(null);
              } catch (err) {
                setFeedbackError(err.message);
              }
            }}
            className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                Rate {rateTarget.sectorName} ({rateTarget.trackingCode})
              </h3>
              <button
                type="button"
                onClick={() => setRateTarget(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingStars(star)}
                  className="p-1 cursor-pointer transition-transform hover:scale-110"
                >
                  <HiStar
                    className={`w-7 h-7 ${
                      star <= ratingStars ? 'text-amber-400' : 'text-slate-700'
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              placeholder="Optional feedback on service quality & speed (analyzed by AI Sentiment Index)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRateTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitRating.isPending}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
              >
                {submitRating.isPending ? 'Submitting...' : 'Submit MSRI Rating'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mandatory Resolution Summary Modal */}
      {resolveTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmResolve}
            className="max-w-lg w-full bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400">
                <HiShieldCheck className="w-5 h-5" />
                <h3 className="text-sm font-bold text-white">
                  Resolve Ticket {resolveTarget.trackingCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setResolveTarget(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <HiXMark className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Transitioning a ticket to <strong>Resolved</strong> requires an official resolution summary string for the audit trail.
            </p>

            <textarea
              required
              rows={4}
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
              placeholder="Describe the corrective action taken by your sector..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResolveTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resolveTicket.isPending}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                {resolveTicket.isPending ? 'Resolving...' : 'Confirm Resolution'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
