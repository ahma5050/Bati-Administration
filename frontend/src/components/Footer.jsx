import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { HiBuildingLibrary, HiShieldCheck } from 'react-icons/hi2';

const Footer = () => {
  const { t } = useTranslation();
  const { currentUser } = useSelector((state) => state.user);
  return (
    <footer className="w-full bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-sm transition-colors">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand & Description */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-amber-500/20 via-indigo-600/20 to-indigo-900/30 dark:from-amber-500/20 dark:via-indigo-600/30 dark:to-indigo-950 border border-amber-500/40 dark:border-amber-500/30 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-sm">
                <HiBuildingLibrary className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                  BATI<span className="text-amber-600 dark:text-amber-400">CITY</span>
                </span>
                <span className="text-[9px] font-semibold text-indigo-700 dark:text-indigo-300 uppercase tracking-widest leading-none mt-0.5">
                  {t('footer.zone')}
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('footer.description')}
            </p>
          </div>

          {/* Core Civic Navigation Links */}
          <div>
            <h3 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider mb-4">
              {t('footer.civicServices')}
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                  {t('footer.civicFeed')}
                </Link>
              </li>
              <li>
                <Link to="/Service" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                  {t('footer.cityServices')}
                </Link>
              </li>
              {currentUser ? (
                <>
                  <li>
                    <Link to="/tickets" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                      {t('footer.civicTicketsFixes')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/Dashboard" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                      {t('footer.adminConsole')}
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/Login" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                      {t('footer.signInForTickets')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/Signup" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                      {t('footer.createAccount')}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Quick Pages & Government Links */}
          <div>
            <h3 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider mb-4">
              {t('footer.municipality')}
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/Bati" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                  {t('footer.discoverBati')}
                </Link>
              </li>
              <li>
                <Link to="/About" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                  {t('footer.aboutPortal')}
                </Link>
              </li>
              <li>
                <Link to="/Contact" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                  {t('footer.citizenSupport')}
                </Link>
              </li>
              <li>
                <Link to="/Login" className="hover:text-indigo-600 dark:hover:text-amber-400 transition">
                  {t('footer.citizenSignIn')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Security & Official Badge / Info */}
          <div className="space-y-3">
            <h3 className="text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider mb-4">
              {t('footer.officialVerification')}
            </h3>
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl text-xs space-y-1.5">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-semibold">
                <HiShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{t('footer.officialDomain')}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                {t('footer.verificationDesc')}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar & Copyright */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>&copy; {new Date().getFullYear()} Bati City Administration Portal. All rights reserved.</p>
          <div className="flex flex-wrap gap-6">
            <Link to="/About" className="hover:text-slate-900 dark:hover:text-slate-200 transition">
              Governance Charter
            </Link>
            <Link to="/Bati" className="hover:text-slate-900 dark:hover:text-slate-200 transition">
              City Profile
            </Link>
            <Link to="/Service" className="hover:text-slate-900 dark:hover:text-slate-200 transition">
              E-Services
            </Link>
            <Link to="/Contact" className="hover:text-slate-900 dark:hover:text-slate-200 transition">
              Help Desk
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
