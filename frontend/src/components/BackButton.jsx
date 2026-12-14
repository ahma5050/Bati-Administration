import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { HiArrowLeft } from 'react-icons/hi2';

export default function BackButton({ fallbackTo = '/', label, className = '' }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer shadow-sm ${className}`}
    >
      <HiArrowLeft className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
      <span>{label || t('common.back')}</span>
    </button>
  );
}
