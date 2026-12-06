import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HiSignalSlash, HiXMark } from 'react-icons/hi2';

const OfflineBanner = () => {
  const { t } = useTranslation();
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setDismissed(false);
    };
    const handleOnline = () => {
      setIsOffline(false);
      setDismissed(false);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:bottom-auto sm:top-[70px] z-[95] max-w-[calc(100vw-24px)]"
    >
      <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-950/95 px-3.5 py-1.5 text-xs font-semibold text-amber-100 shadow-2xl backdrop-blur-md">
        <HiSignalSlash className="w-4 h-4 text-amber-400 shrink-0" />
        <span className="truncate">{t('pwa.offlineBanner')}</span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={t('pwa.dismiss')}
          className="ml-1 rounded-full p-0.5 text-amber-300 hover:bg-amber-500/20 hover:text-white transition cursor-pointer shrink-0"
        >
          <HiXMark className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default OfflineBanner;
