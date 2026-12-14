import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { HiShieldExclamation, HiArrowLeft } from 'react-icons/hi2';

export default function AccessDeniedView({
  title,
  message,
  requiredRoles = [],
}) {
  const { t } = useTranslation();
  const resolvedTitle = title || t('accessDenied.title');
  const resolvedMessage = message || t('accessDenied.message');
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white dark:bg-slate-900/90 border border-red-200 dark:border-red-500/30 rounded-2xl p-8 text-center shadow-2xl">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-400">
          <HiShieldExclamation className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{resolvedTitle}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-5 leading-relaxed">{resolvedMessage}</p>
        {requiredRoles.length > 0 && (
          <div className="mb-5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-400">
            {t('accessDenied.requiredClearance')} <span className="text-red-700 dark:text-red-300 font-semibold">{requiredRoles.join(' | ')}</span>
          </div>
        )}
        <Link
          to="/dashboard?tab=profile"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
        >
          <HiArrowLeft className="w-4 h-4" />
          <span>{t('accessDenied.returnSafe')}</span>
        </Link>
      </div>
    </div>
  );
}
