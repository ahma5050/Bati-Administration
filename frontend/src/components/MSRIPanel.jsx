import { useState, useEffect } from 'react';
import {
  HiTrophy,
  HiStar,
  HiCpuChip,
  HiShieldCheck,
  HiTrash,
  HiArrowPath,
} from 'react-icons/hi2';
import {
  useLeaderboardQuery,
  useRatingsQuery,
  useMSRIConfigQuery,
  useUpdateMSRIConfig,
  useModerateRating,
} from '@/hooks/useMSRI';
import { useRBAC } from './withRBAC';
import PaginatedListContainer from './PaginatedListContainer';

export default function MSRIPanel() {
  const { isSuperAdmin } = useRBAC();
  const { data: boardData, isLoading, isFetching, refetch } = useLeaderboardQuery();
  const { data: ratings = [], isFetching: ratingsFetching, refetch: refetchRatings } = useRatingsQuery();
  const { data: configData, refetch: refetchConfig } = useMSRIConfigQuery(isSuperAdmin);
  const updateConfig = useUpdateMSRIConfig();
  const moderateRating = useModerateRating();

  const [aiForm, setAiForm] = useState({
    aiProvider: 'gemini-free-tier',
    positiveThreshold: 0.2,
    negativeThreshold: -0.2,
    ratingWeight: 0.65,
    velocityWeight: 0.35,
  });
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (configData?.config) {
      setAiForm({
        aiProvider: configData.config.aiProvider || 'gemini-free-tier',
        positiveThreshold: configData.config.positiveThreshold ?? 0.2,
        negativeThreshold: configData.config.negativeThreshold ?? -0.2,
        ratingWeight: configData.config.ratingWeight ?? 0.65,
        velocityWeight: configData.config.velocityWeight ?? 0.35,
      });
    }
  }, [configData]);

  const leaderboard = boardData?.leaderboard || [];

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    await updateConfig.mutateAsync(aiForm);
    setStatusMsg('AI sentiment thresholds and MSRI ranking weights calibrated.');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <HiTrophy className="w-4 h-4" />
            <span>Municipal Sector Rating Index (MSRI)</span>
          </div>
          <h1 className="text-xl font-bold text-white">Sector Performance Leaderboard</h1>
          <p className="text-xs text-slate-400 mt-1">
            Public accountability engine ranking sectors by verified citizen star ratings, ticket resolution velocity, and AI sentiment indexing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            refetch();
            refetchRatings();
            if (isSuperAdmin) refetchConfig();
          }}
          disabled={isFetching || ratingsFetching}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer self-start sm:self-auto disabled:opacity-60 disabled:brightness-75 transition"
        >
          <HiArrowPath className={`w-4 h-4 ${isFetching || ratingsFetching ? 'animate-spin' : ''}`} />
          <span>{isFetching || ratingsFetching ? 'Refreshing...' : 'Refresh Index'}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          {statusMsg}
        </div>
      )}

      {/* Paginated Leaderboard Table (Responsive across Mobile/Tablet/Desktop) */}
      <PaginatedListContainer
        items={leaderboard}
        pageSize={10}
        loading={isLoading}
        loadingText="Computing MSRI sector rankings..."
        emptyTitle="No MSRI sector metrics recorded yet."
        containerClassName="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
        renderMobile={(pageRows, { startIndex }) =>
          pageRows.map((row, idx) => (
            <div key={`mob-${row.sectorID || row.sectorName}`} className="p-4 space-y-2.5 hover:bg-slate-800/30 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-mono font-bold text-amber-400">Rank #{startIndex + idx + 1}</span>
                  <div className="font-semibold text-white text-sm leading-snug break-words">{row.sectorName}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{row.departmentCode}</div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 font-mono font-bold text-indigo-300 text-xs shrink-0">
                  {row.msriScore} / 100
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px] bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/70">
                <div>
                  <span className="text-[10px] text-slate-500 block">Stars</span>
                  <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                    <HiStar className="w-3 h-3" />
                    {row.avgStars} ({row.ratingsCount})
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Velocity</span>
                  <span className="text-slate-200 font-semibold">{row.velocityScore}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Sentiment</span>
                  <span className="font-mono text-emerald-300 font-semibold">{row.avgSentiment}</span>
                </div>
              </div>
            </div>
          ))
        }
        renderDesktop={(pageRows, { startIndex }) => (
          <table className="w-full table-fixed text-left text-xs border-collapse">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px]">
              <tr>
                <th className="w-[8%] px-3 py-3">Rank</th>
                <th className="w-[30%] px-3 py-3">Sector</th>
                <th className="w-[14%] px-3 py-3">MSRI Score</th>
                <th className="w-[15%] px-3 py-3">Citizen Stars</th>
                <th className="w-[21%] px-3 py-3">Resolution Velocity</th>
                <th className="w-[12%] px-3 py-3 text-right">AI Sentiment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {pageRows.map((row, idx) => (
                <tr key={row.sectorID || row.sectorName} className="hover:bg-slate-800/30">
                  <td className="px-3 py-3 font-mono font-bold text-amber-400">#{startIndex + idx + 1}</td>
                  <td className="px-3 py-3 min-w-0">
                    <div className="font-semibold text-white break-words leading-snug">{row.sectorName}</div>
                    <div className="text-[10px] text-slate-500 font-mono truncate">{row.departmentCode}</div>
                  </td>
                  <td className="px-3 py-3">
                    <span className="inline-block px-2 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 font-mono font-bold text-indigo-300">
                      {row.msriScore} / 100
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                      <HiStar className="w-3.5 h-3.5 shrink-0" />
                      <span>{row.avgStars} ({row.ratingsCount})</span>
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-300 break-words">
                    {row.velocityScore}% ({row.resolvedTickets}/{row.totalTickets} resolved)
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-emerald-300">{row.avgSentiment}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      />

      {/* Super Admin Supervisory Controls */}
      {isSuperAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Calibration Panel */}
          <form
            onSubmit={handleSaveConfig}
            className="bg-slate-900/70 border border-indigo-500/30 rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase">
              <HiCpuChip className="w-4 h-4" />
              <span>Abstract AI & Threshold Calibration (Super Admin)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Active AI Provider Adapter</label>
                <select
                  value={aiForm.aiProvider}
                  onChange={(e) => setAiForm({ ...aiForm, aiProvider: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                >
                  <option value="gemini-free-tier">Gemini Free Tier (Adapter)</option>
                  <option value="heuristic-free">Local Heuristic (Zero-Cost)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Positive Sentiment Threshold</label>
                <input
                  type="number"
                  step="0.05"
                  min="-1"
                  max="1"
                  value={aiForm.positiveThreshold}
                  onChange={(e) => setAiForm({ ...aiForm, positiveThreshold: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Rating Weight (0-1)</label>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={aiForm.ratingWeight}
                  onChange={(e) => setAiForm({ ...aiForm, ratingWeight: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Velocity Weight (0-1)</label>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={aiForm.velocityWeight}
                  onChange={(e) => setAiForm({ ...aiForm, velocityWeight: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={updateConfig.isPending}
              data-saving={updateConfig.isPending ? 'true' : undefined}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed transition"
            >
              {updateConfig.isPending ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Saving...</span>
                </>
              ) : (
                'Save Calibration'
              )}
            </button>
          </form>

          {/* Rating Moderation Panel */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase">
              <HiShieldCheck className="w-4 h-4" />
              <span>Rating Moderation Queue</span>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
              {ratings.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No ratings submitted yet.</p>
              ) : (
                ratings.map((r) => (
                  <div key={r.ratingID} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white truncate">{r.sectorName}</span>
                        <span className="text-amber-400 font-mono">{r.stars}★</span>
                        <span className="text-[10px] text-slate-400">AI: {r.aiSentimentLabel}</span>
                      </div>
                      {r.comment && <p className="text-[11px] text-slate-400 truncate">{r.comment}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        moderateRating.mutate({
                          ratingId: r.ratingID,
                          isExpunged: !r.isExpunged,
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                        r.isExpunged
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      <HiTrash className="w-3 h-3" />
                      {r.isExpunged ? 'Restore' : 'Expunge'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
