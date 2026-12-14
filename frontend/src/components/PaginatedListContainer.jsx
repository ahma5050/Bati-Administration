import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';

/**
 * Shared responsive container with built-in pagination (7-10 items per page default),
 * filter/search toolbar slot, desktop structured rows (`md:block`), and compact
 * mobile cards (`md:hidden`) matching the User Registry pattern.
 */
export default function PaginatedListContainer({
  items = [],
  pageSize = 8,
  filterKey = '',
  toolbar = null,
  loading = false,
  loadingContent = null,
  loadingText,
  emptyContent = null,
  emptyTitle,
  emptyDescription = '',
  renderDesktop,
  renderMobile,
  renderBody,
  containerClassName = 'bg-slate-900/90 border border-slate-800/80 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl',
  mobileDividerClassName = 'divide-y divide-slate-800/70',
  alwaysShowFooter = true,
  footerLeftExtra = null,
}) {
  const { t } = useTranslation();
  const resolvedLoadingText = loadingText || t('pagination.loadingRecords');
  const resolvedEmptyTitle = emptyTitle || t('pagination.emptyTitle');
  const safeItems = Array.isArray(items) ? items : [];
  const normalizedSize =
    pageSize === 'all' ? Math.max(1, safeItems.length) : Math.max(1, Number(pageSize) || 8);

  const [paging, setPaging] = useState({ key: filterKey, page: 1 });
  const requestedPage = paging.key === filterKey ? paging.page : 1;
  const totalPages = Math.max(1, Math.ceil(safeItems.length / normalizedSize));
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);

  const startIndex = (currentPage - 1) * normalizedSize;
  const endIndex = startIndex + normalizedSize;
  const paginatedItems =
    pageSize === 'all' ? safeItems : safeItems.slice(startIndex, endIndex);

  const goToPage = (nextPage) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    setPaging({ key: filterKey, page: clamped });
  };

  const showFooter =
    !loading && safeItems.length > 0 && (alwaysShowFooter || totalPages > 1);

  return (
    <div className="space-y-3 sm:space-y-4 w-full min-w-0">
      {toolbar}

      <div className={containerClassName}>
        {loading ? (
          loadingContent || (
            <div className="px-6 py-14 text-center text-slate-400">
              <div className="w-7 h-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2.5" />
              <span className="text-xs font-mono">{resolvedLoadingText}</span>
            </div>
          )
        ) : safeItems.length === 0 ? (
          emptyContent || (
            <div className="px-6 py-12 text-center space-y-1.5">
              <p className="text-sm font-bold text-slate-200">{resolvedEmptyTitle}</p>
              {emptyDescription && (
                <p className="text-xs text-slate-500 max-w-md mx-auto">{emptyDescription}</p>
              )}
            </div>
          )
        ) : typeof renderBody === 'function' ? (
          renderBody(paginatedItems, { currentPage, pageSize: normalizedSize, startIndex })
        ) : (
          <>
            {typeof renderMobile === 'function' && (
              <div className={`md:hidden ${mobileDividerClassName}`}>
                {renderMobile(paginatedItems, { currentPage, pageSize: normalizedSize, startIndex })}
              </div>
            )}

            {typeof renderDesktop === 'function' && (
              <div className="hidden md:block w-full overflow-x-hidden">
                {renderDesktop(paginatedItems, { currentPage, pageSize: normalizedSize, startIndex })}
              </div>
            )}
          </>
        )}

        {showFooter && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-white dark:bg-slate-950/75 border-t border-slate-200 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                {t('pagination.showing')} <span className="text-slate-900 dark:text-white font-semibold tabular-nums">{startIndex + 1}</span> {t('pagination.to')}{' '}
                <span className="text-slate-900 dark:text-white font-semibold tabular-nums">
                  {Math.min(endIndex, safeItems.length)}
                </span>{' '}
                {t('pagination.of')} <span className="text-slate-900 dark:text-white font-semibold tabular-nums">{safeItems.length}</span> {t('pagination.entries')}
              </span>
              {footerLeftExtra}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                aria-label={t('pagination.previous')}
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-800 transition inline-flex items-center gap-1 cursor-pointer"
              >
                <HiChevronLeft className="w-4 h-4" />
                <span className="hidden xs:inline">{t('pagination.previous')}</span>
              </button>

              <span className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-600/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl text-indigo-700 dark:text-indigo-300 font-semibold tabular-nums">
                {t('pagination.page')} {currentPage} {t('pagination.of')} {totalPages}
              </span>

              <button
                type="button"
                aria-label={t('pagination.next')}
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-800 transition inline-flex items-center gap-1 cursor-pointer"
              >
                <span className="hidden xs:inline">{t('pagination.next')}</span>
                <HiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
