import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import BackButton from '@/components/BackButton';
import { DEFAULT_20_SECTORS } from '@/lib/sectors';
import {
  HiBuildingLibrary,
  HiDocumentCheck,
  HiBanknotes,
  HiMagnifyingGlass,
  HiBellAlert,
  HiArrowRight,
  HiShoppingBag,
  HiMap,
  HiSparkles,
  HiWrenchScrewdriver,
  HiTrophy,
  HiUsers
} from 'react-icons/hi2';

const SERVICE_CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'trade', label: 'Trade & Market' },
  { id: 'citizen', label: 'Citizen & Vital' },
  { id: 'urban', label: 'Land & Environment' },
  { id: 'governance', label: 'Civic & Accountability' }
];

const SERVICES = [
  {
    step: '01',
    title: 'Bati Market & Livestock Trade Licensing',
    desc: 'Business registration, veterinary transit permits, and stall allocations supporting Bati’s historic Monday cattle, camel, and regional goods market across Amhara, Oromo, and Afar merchants.',
    icon: HiShoppingBag,
    badge: 'BATI-TRAD',
    category: 'trade',
    sector: 'Trade, Industry & Market Development'
  },
  {
    step: '02',
    title: 'Revenues, Municipal Tax & Utility Billing',
    desc: 'Digital assessment and payment gateway for municipal business taxes, water supply & sewerage tariffs, and local government service receipts.',
    icon: HiBanknotes,
    badge: 'BATI-REVN',
    category: 'trade',
    sector: 'Revenues & Customs Authority'
  },
  {
    step: '03',
    title: 'Land Administration & Urban Cadastre',
    desc: 'Encrypted land title verification, urban planning approvals along the Dessie–Mille corridor, and building permit tracking.',
    icon: HiMap,
    badge: 'BATI-LAND',
    category: 'urban',
    sector: 'Land Administration & Municipal Cadastre'
  },
  {
    step: '04',
    title: 'Civil Registration & Vital Events',
    desc: 'Official birth, marriage, residency, and vital status documentation issued through Bati’s Civil Registration & Vital Events Agency.',
    icon: HiDocumentCheck,
    badge: 'BATI-VITA',
    category: 'citizen',
    sector: 'Civil Registration & Vital Events Agency'
  },
  {
    step: '05',
    title: 'Aneba Forest & Environmental Protection',
    desc: 'Conservation stewardship, forestry permits, and urban greenery initiatives safeguarding Bati Woreda’s 53-hectare Aneba Zegba woodland and watersheds.',
    icon: HiSparkles,
    badge: 'BATI-ENVT',
    category: 'urban',
    sector: 'Environment, Forestry & Greenery Bureau'
  },
  {
    step: '06',
    title: 'Structured Civic Tickets ("Fixes")',
    desc: 'Report infrastructure, water, road, electricity, or sanitation issues directly to the responsible municipal sector and track resolution in real time.',
    icon: HiWrenchScrewdriver,
    badge: '20 Bureaus',
    category: 'governance',
    sector: 'Infrastructure & Urban Planning Bureau'
  },
  {
    step: '07',
    title: 'Public Bulletins & Emergency Alerts',
    desc: 'Verified announcements, 24-hour flash stories, public tenders, and emergency preparedness advisories directly from Bati City bureaus.',
    icon: HiBellAlert,
    badge: 'BATI-SECR',
    category: 'governance',
    sector: 'Peace, Security & Emergency Preparedness'
  },
  {
    step: '08',
    title: 'Public Records & Ordinances Search',
    desc: 'Search and inspect verified municipal proclamations, council decisions, and sector archives across all 20 Bati City departments.',
    icon: HiMagnifyingGlass,
    badge: 'BATI-EXEC',
    category: 'citizen',
    sector: 'Office of the Mayor (Kentiba Office)'
  },
  {
    step: '09',
    title: 'MSRI Accountability & Citizen Ratings',
    desc: 'Rate resolved municipal services from 1 to 5 stars to power the Municipal Sector Rating Index (MSRI) and elevate public service quality.',
    icon: HiTrophy,
    badge: 'MSRI Index',
    category: 'governance',
    sector: 'Public Relations, Communications & Citizen Affairs'
  }
];

const Service = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const visibleServices =
    selectedCategory === 'all'
      ? SERVICES
      : SERVICES.filter((s) => s.category === selectedCategory);

  return (
    <div className="min-h-screen w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Clean Header Band */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <BackButton fallbackTo="/" />
            <Link
              to="/Bati"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              <HiUsers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Serving 107,387+ Bati Woreda Residents</span>
            </Link>
          </div>

          <div className="max-w-4xl space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
              <HiBuildingLibrary className="w-4 h-4" />
              <span>Bati City E-Government Service Directory</span>
            </p>

            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.13]">
              Municipal Public Services &amp; Bureau Directory
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              Direct access to permits, Monday market licensing, civil records, utility billing, and structured civic ticketing across all 20 Bati City departments.
            </p>
          </div>

          {/* Underlined Category Filter Bar */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer border ${selectedCategory === cat.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-800 hover:border-indigo-400'
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Structured Service Directory Rows (Gov.uk-style, NO heavy card grid) */}
      <section className="py-12 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {visibleServices.map((service) => {
              const Icon = service.icon;
              const targetUrl = currentUser
                ? `/tickets?sector=${encodeURIComponent(service.sector)}`
                : '/Login';

              return (
                <div
                  key={service.step}
                  className="py-6 px-2 sm:px-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:bg-slate-50 dark:hover:bg-slate-900/50 transition"
                >
                  <div className="md:col-span-4 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-700 dark:text-indigo-400 shrink-0 mt-0.5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-mono font-bold text-indigo-700 dark:text-indigo-400">
                        {service.badge} • #{service.step}
                      </span>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug mt-0.5">
                        {service.title}
                      </h2>
                    </div>
                  </div>

                  <p className="md:col-span-6 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {service.desc}
                  </p>

                  <div className="md:col-span-2 flex md:justify-end">
                    <Link
                      to={targetUrl}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 hover:underline whitespace-nowrap"
                    >
                      <span>{currentUser ? 'Request Service' : 'Sign In to Apply'}</span>
                      <HiArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Complete 20 Municipal Sectors Index (Clean Multi-Column Directory, No Cards) */}
      <section className="py-14 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
              Complete Institutional Index
            </p>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              All 20 Bati City Municipal Bureaus
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Select any municipal bureau to submit a structured Civic Ticket directly to its department lead.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 divide-y sm:divide-y-0 border-t border-slate-200 dark:border-slate-800 pt-4">
            {DEFAULT_20_SECTORS.map((sec) => (
              <Link
                key={sec.code}
                to={currentUser ? `/tickets?sector=${encodeURIComponent(sec.name)}` : '/Login'}
                className="py-3 flex items-start gap-2.5 group border-b border-slate-200 dark:border-slate-800/80"
              >
                <span className="text-base leading-none mt-0.5 shrink-0">{sec.icon}</span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition leading-snug">
                    {sec.name}
                  </p>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {sec.code}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>


    </div>
  );
};

export default Service;
