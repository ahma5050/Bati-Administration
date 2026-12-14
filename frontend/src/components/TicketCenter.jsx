import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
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
import PaginatedListContainer from './PaginatedListContainer';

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
  const { t } = useTranslation();
  const { currentUser } = useSelector((state) => state.user);
  const role = normalizeFrontendRole(currentUser?.role);
  const isStaff =
    role === 'SECTOR_ADMIN' ||
    role === 'SUPER_ADMIN' ||
    (role === 'SECTOR_STAFF' && currentUser?.permissions?.canManageTickets === true);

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
  const [highlightedTicketId, setHighlightedTicketId] = useState('');
  const submitRating = useSubmitRating();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sectorParam = params.get('sector');
    const postParam = params.get('postId');
    const ticketIdParam = params.get('ticketId');

    let resetTimer = null;
    if (ticketIdParam) {
      resetTimer = setTimeout(() => {
        setStatusFilter('ALL');
        setPriorityFilter('ALL');
        setHighlightedTicketId(ticketIdParam);
      }, 0);
    }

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
    return () => {
      if (resetTimer) clearTimeout(resetTimer);
    };
  }, []);

  const { data: tickets = [], isLoading, isFetching, error, refetch } = useTicketsQuery({
    status: statusFilter,
    priority: priorityFilter,
  });

  const createTicket = useCreateTicket();
  const updateStatus = useUpdateTicketStatus();
  const resolveTicket = useResolveTicket();

  useEffect(() => {
    if (!highlightedTicketId || !Array.isArray(tickets) || tickets.length === 0) return undefined;
    const match = tickets.find(
      (t) => String(t.ticketID || t._id) === String(highlightedTicketId)
    );
    if (!match) return undefined;
    let accordionTimer = null;
    if (match.status === 'Resolved') {
      accordionTimer = setTimeout(() => setShowResolvedAccordion(true), 0);
    }
    const scrollTimer = setTimeout(() => {
      const el = document.getElementById(`ticket-${match.ticketID || match._id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
    const clearTimer = setTimeout(() => setHighlightedTicketId(''), 4500);
    return () => {
      if (accordionTimer) clearTimeout(accordionTimer);
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
  }, [highlightedTicketId, tickets]);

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
                ? t('tickets.consoleTitle')
                : t('tickets.sectorQueue', { sector: currentUser?.sector || 'Sector' })
              : t('tickets.myTicketsTitle')}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {t('tickets.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer disabled:opacity-60 disabled:brightness-75"
          >
            <HiArrowPath className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
            <span>{isFetching ? t('tickets.refreshing') : t('common.refresh')}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 cursor-pointer"
          >
            <HiPlus className="w-4 h-4" />
            <span>{t('tickets.submitNew')}</span>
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
            <h2 className="text-sm font-bold text-white">{t('tickets.submitHeading')}</h2>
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
                {t('tickets.labels.sector')}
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
              data-saving={createTicket.isPending ? 'true' : undefined}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed cursor-pointer"
            >
              {createTicket.isPending ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Saving...</span>
                </>
              ) : (
                t('tickets.submitButton')
              )}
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
          <option value="ALL">{t('tickets.allStatuses')}</option>
          <option value="Open">{t('tickets.status.open')}</option>
          <option value="In Progress">{t('tickets.status.inProgress')}</option>
          <option value="Escalated">{t('tickets.status.escalated')}</option>
          <option value="Resolved">{t('tickets.status.resolved')}</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
        >
          <option value="ALL">{t('tickets.allPriorities')}</option>
          <option value="Low">{t('tickets.priority.low')}</option>
          <option value="Medium">{t('tickets.priority.medium')}</option>
          <option value="High">{t('tickets.priority.high')}</option>
          <option value="Urgent">{t('tickets.priority.urgent')}</option>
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
                <PaginatedListContainer
                  items={activeTickets}
                  pageSize={8}
                  filterKey={`${statusFilter}|${priorityFilter}`}
                  emptyTitle="No active tickets found."
                  emptyDescription="No active (Open / In Progress / Escalated) tickets match the current filter."
                  containerClassName="bg-slate-900/75 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
                  renderMobile={(pageTickets) =>
                    pageTickets.map((ticket) => {
                      const tKey = ticket.ticketID || ticket._id;
                      const isHighlighted = String(tKey) === String(highlightedTicketId);
                      return (
                        <div
                          key={`mob-${tKey}`}
                          id={`ticket-mob-${tKey}`}
                          className={`p-4 flex flex-col gap-3 transition ${
                            isHighlighted ? 'bg-indigo-500/10 ring-1 ring-inset ring-indigo-500/40' : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[10px] text-indigo-300">
                                {ticket.trackingCode || ticket.ticketID?.slice(0, 8)}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold ${
                                  STATUS_BADGE[ticket.status] || STATUS_BADGE.Open
                                }`}
                              >
                                {ticket.status === 'Open'
                                  ? t('tickets.status.open')
                                  : ticket.status === 'In Progress'
                                    ? t('tickets.status.inProgress')
                                    : ticket.status === 'Resolved'
                                      ? t('tickets.status.resolved')
                                      : ticket.status}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${
                                  PRIORITY_BADGE[ticket.priority] || PRIORITY_BADGE.Medium
                                }`}
                              >
                                {ticket.priority}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                              <HiClock className="w-3 h-3" />
                              {new Date(ticket.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-sm font-bold text-white break-words">{ticket.title}</h3>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed break-words">
                              {ticket.description}
                            </p>
                          </div>

                          <div className="text-[11px] text-slate-400 space-y-0.5">
                            <div>
                              Sector: <strong className="text-slate-200">{ticket.sectorName}</strong>
                            </div>
                            <div>
                              Citizen: <strong className="text-slate-200">{ticket.citizenName}</strong> &bull;{' '}
                              {ticket.location}
                            </div>
                          </div>

                          {isStaff && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/70">
                              {ticket.status !== 'In Progress' && (
                                <button
                                  type="button"
                                  onClick={() => handleTransition(ticket, 'In Progress')}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-semibold cursor-pointer"
                                >
                                  {t('tickets.startProgress')}
                                </button>
                              )}
                              {ticket.status !== 'Escalated' && (
                                <button
                                  type="button"
                                  onClick={() => handleTransition(ticket, 'Escalated')}
                                  className="px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-[11px] font-semibold cursor-pointer"
                                >
                                  {t('tickets.escalate')}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleTransition(ticket, 'Resolved')}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                              >
                                {t('tickets.resolveTicket')}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  }
                  renderDesktop={(pageTickets) => (
                    <table className="w-full table-fixed text-left text-xs border-collapse">
                      <thead className="bg-slate-950/90 text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="w-[14%] px-3 py-3">{t('tickets.codeDate')}</th>
                          <th className="w-[30%] px-3 py-3">{t('tickets.ticketIssue')}</th>
                          <th className="w-[19%] px-3 py-3">{t('tickets.sectorCitizen')}</th>
                          <th className="w-[15%] px-3 py-3">{t('tickets.statusPriority')}</th>
                          {isStaff && <th className="w-[22%] px-3 py-3 text-right">{t('tickets.actions')}</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {pageTickets.map((ticket) => {
                          const tKey = ticket.ticketID || ticket._id;
                          const isHighlighted = String(tKey) === String(highlightedTicketId);
                          return (
                            <tr
                              key={tKey}
                              id={`ticket-${tKey}`}
                              className={`transition-colors align-top ${
                                isHighlighted
                                  ? 'bg-indigo-500/10 ring-1 ring-inset ring-indigo-500/40'
                                  : 'hover:bg-slate-950/40'
                              }`}
                            >
                              <td className="px-3 py-3.5 space-y-1">
                                <span className="inline-block px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[10px] text-indigo-300">
                                  {ticket.trackingCode || ticket.ticketID?.slice(0, 8)}
                                </span>
                                <div className="text-[10px] text-slate-400 font-mono break-words">
                                  {new Date(ticket.createdAt).toLocaleDateString()}
                                </div>
                              </td>

                              <td className="px-3 py-3.5 space-y-1 min-w-0">
                                <div className="font-bold text-white break-words leading-snug">
                                  {ticket.title}
                                </div>
                                <p className="text-[11px] text-slate-300 line-clamp-2 break-words leading-relaxed">
                                  {ticket.description}
                                </p>
                              </td>

                              <td className="px-3 py-3.5 space-y-1 text-[11px] min-w-0">
                                <div className="font-semibold text-indigo-300 break-words">
                                  {ticket.sectorName}
                                </div>
                                <div className="text-slate-300 break-words">{ticket.citizenName}</div>
                                <div className="text-[10px] text-slate-500 break-words">
                                  {ticket.location}
                                </div>
                              </td>

                              <td className="px-3 py-3.5">
                                <div className="flex flex-col items-start gap-1">
                                  <span
                                    className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold ${
                                      STATUS_BADGE[ticket.status] || STATUS_BADGE.Open
                                    }`}
                                  >
                                    {ticket.status === 'Open'
                                  ? t('tickets.status.open')
                                  : ticket.status === 'In Progress'
                                    ? t('tickets.status.inProgress')
                                    : ticket.status === 'Resolved'
                                      ? t('tickets.status.resolved')
                                      : ticket.status}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${
                                      PRIORITY_BADGE[ticket.priority] || PRIORITY_BADGE.Medium
                                    }`}
                                  >
                                    {ticket.priority}
                                  </span>
                                </div>
                              </td>

                              {isStaff && (
                                <td className="px-3 py-3.5 text-right">
                                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                                    {ticket.status !== 'In Progress' && (
                                      <button
                                        type="button"
                                        onClick={() => handleTransition(ticket, 'In Progress')}
                                        className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[10px] font-semibold cursor-pointer"
                                      >
                                        {t('tickets.startShort')}
                                      </button>
                                    )}
                                    {ticket.status !== 'Escalated' && (
                                      <button
                                        type="button"
                                        onClick={() => handleTransition(ticket, 'Escalated')}
                                        className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-[10px] font-semibold cursor-pointer"
                                      >
                                        {t('tickets.escalate')}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleTransition(ticket, 'Resolved')}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      {t('tickets.resolveShort')}
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                />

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
                        {resolvedTickets.map((ticket) => {
                          const tKey = ticket.ticketID || ticket._id;
                          const isHighlighted = String(tKey) === String(highlightedTicketId);
                          return (
                          <div
                            key={tKey}
                            id={`ticket-${tKey}`}
                            className={`px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs transition ${
                              isHighlighted
                                ? 'bg-indigo-500/15 ring-1 ring-inset ring-indigo-500/40'
                                : 'hover:bg-slate-800/25'
                            }`}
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
                          );
                        })}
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
        <div className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto overscroll-contain">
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
            className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 sm:p-6 space-y-4 shadow-2xl my-auto max-h-[92dvh] overflow-y-auto"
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
                data-saving={submitRating.isPending ? 'true' : undefined}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed transition"
              >
                {submitRating.isPending ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Saving...</span>
                  </>
                ) : (
                  'Submit MSRI Rating'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mandatory Resolution Summary Modal */}
      {resolveTarget && (
        <div className="fixed inset-0 z-50 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md flex items-start sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto overscroll-contain">
          <form
            onSubmit={handleConfirmResolve}
            className="max-w-lg w-full bg-slate-900 border border-slate-700 rounded-2xl p-4 sm:p-6 space-y-4 shadow-2xl my-auto max-h-[92dvh] overflow-y-auto"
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
                data-saving={resolveTicket.isPending ? 'true' : undefined}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed transition"
              >
                {resolveTicket.isPending ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>Saving...</span>
                  </>
                ) : (
                  'Confirm Resolution'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
