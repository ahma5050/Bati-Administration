import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { HiShieldCheck, HiArrowPath, HiQueueList } from 'react-icons/hi2';
import PaginatedListContainer from './PaginatedListContainer';

const SEVERITY_STYLE = {
  INFO: 'bg-slate-800 text-slate-300 border-slate-700',
  WARN: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  HIGH: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  CRITICAL: 'bg-red-500/20 text-red-300 border-red-500/40',
};

export default function SecurityAuditPanel() {
  const { t } = useTranslation();
  const [severity, setSeverity] = useState('ALL');

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['security-audit-logs', severity],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (severity !== 'ALL') params.set('severity', severity);
      const res = await fetch(`/api/audit/logs?${params.toString()}`, {
        credentials: 'include',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to load audit logs.');
      return json;
    },
  });

  const logs = data?.logs || [];
  const stats = data?.queueStats || {};

  return (
    <div className="w-full max-w-6xl mx-auto p-1 sm:p-2 space-y-4 sm:space-y-5">
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-emerald-400 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1">
            <HiShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t('audit.badge')}</span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-white">{t('audit.title')}</h1>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            {t('audit.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="flex-1 sm:flex-none min-w-[130px] bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            <option value="ALL">{t('audit.allSeverities')}</option>
            <option value="INFO">INFO</option>
            <option value="WARN">WARN</option>
            <option value="HIGH">HIGH</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-white font-semibold cursor-pointer transition disabled:opacity-60 disabled:brightness-75"
          >
            <HiArrowPath className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
            <span>{isFetching ? t('tickets.refreshing') : t('common.refresh')}</span>
          </button>
        </div>
      </div>

      {/* Queue Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 sm:p-3.5">
          <span className="text-[10px] uppercase text-slate-500 font-bold block truncate">{t('audit.enqueued')}</span>
          <p className="text-base sm:text-lg font-bold text-white mt-0.5">{stats.enqueued ?? 0}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 sm:p-3.5">
          <span className="text-[10px] uppercase text-slate-500 font-bold block truncate">{t('audit.processed')}</span>
          <p className="text-base sm:text-lg font-bold text-emerald-400 mt-0.5">{stats.processed ?? 0}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 sm:p-3.5">
          <span className="text-[10px] uppercase text-slate-500 font-bold block truncate">{t('audit.pendingQueue')}</span>
          <p className="text-base sm:text-lg font-bold text-amber-400 mt-0.5">{stats.pending ?? 0}</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 sm:p-3.5">
          <span className="text-[10px] uppercase text-slate-500 font-bold block truncate">{t('audit.flushLatency')}</span>
          <p className="text-base sm:text-lg font-bold text-indigo-400 mt-0.5">{stats.lastFlushMs ?? 0} ms</p>
        </div>
      </div>

      {/* Paginated Audit Stream */}
      <PaginatedListContainer
        items={logs}
        pageSize={8}
        filterKey={severity}
        loading={isLoading}
        loadingText={t('audit.loading')}
        emptyContent={
          <div className="p-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
            <HiQueueList className="w-6 h-6 text-slate-600" />
            <span>{t('audit.empty')}</span>
          </div>
        }
        containerClassName="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
        renderMobile={(pageLogs) =>
          pageLogs.map((log) => (
            <div key={`mob-${log.eventId || log._id}`} className="p-4 space-y-2.5 hover:bg-slate-800/30 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                    SEVERITY_STYLE[log.severity] || SEVERITY_STYLE.INFO
                  }`}
                >
                  {log.severity}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>

              <p className="font-mono text-[11px] font-bold text-indigo-300 break-all">
                {log.eventType}
              </p>

              <p className="text-xs text-slate-200 leading-relaxed break-words">
                {log.message}
              </p>

              <div className="text-[11px] text-slate-400 pt-1">
                Actor: <span className="text-slate-200 font-medium">{log.actorRole} {log.actorSector ? `(${log.actorSector})` : ''}</span>
              </div>
            </div>
          ))
        }
        renderDesktop={(pageLogs) => (
          <table className="w-full table-fixed text-left text-xs border-collapse">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px]">
              <tr>
                <th className="w-[11%] px-3 py-3">{t('audit.severity')}</th>
                <th className="w-[19%] px-3 py-3">{t('audit.eventType')}</th>
                <th className="w-[19%] px-3 py-3">{t('audit.actor')}</th>
                <th className="w-[36%] px-3 py-3">{t('audit.message')}</th>
                <th className="w-[15%] px-3 py-3 text-right">{t('audit.timestamp')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {pageLogs.map((log) => (
                <tr key={log.eventId || log._id} className="hover:bg-slate-800/30 align-top">
                  <td className="px-3 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                        SEVERITY_STYLE[log.severity] || SEVERITY_STYLE.INFO
                      }`}
                    >
                      {log.severity}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-indigo-300 break-words">
                    {log.eventType}
                  </td>
                  <td className="px-3 py-3 text-slate-300 break-words">
                    {log.actorRole} {log.actorSector ? `(${log.actorSector})` : ''}
                  </td>
                  <td className="px-3 py-3 text-slate-200 break-words leading-relaxed">{log.message}</td>
                  <td className="px-3 py-3 text-slate-400 text-right font-mono text-[11px] break-words">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      />
    </div>
  );
}
