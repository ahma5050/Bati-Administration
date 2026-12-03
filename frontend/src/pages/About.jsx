import { useState } from 'react';
import { Link } from 'react-router-dom';
import BackButton from '@/components/BackButton';
import {
  HiBuildingLibrary,
  HiGlobeAlt,
  HiArrowRight,
  HiCheckBadge,
  HiScale,
  HiMapPin
} from 'react-icons/hi2';

const PILLARS = [
  {
    step: '01',
    title: 'Equitable Bilingual & Multicultural Service',
    desc: 'Located in the Oromia Zone of the Amhara Region east of Dessie, Bati City Administration serves Amhara (~49.72%), Oromo (~48.98%), and visiting Afar communities across Amharic and Afaan Oromo with zero bureaucratic friction.',
  },
  {
    step: '02',
    title: 'Commerce, Livestock & Ecological Stewardship',
    desc: 'From licensing Ethiopia’s famed weekly Monday cattle and camel market along the Dessie–Mille highway corridor to protecting the 53-hectare Aneba Zegba forest, civic workflows support sustainable regional growth.',
  },
  {
    step: '03',
    title: 'Verified Transparency & Citizen Accountability',
    desc: 'Every public bulletin is issued by verified sector officers, civic service tickets are tracked through documented resolution, and the Municipal Sector Rating Index (MSRI) publishes real-time bureau performance.',
  },
];

const GOVERNANCE_STANDARDS = [
  {
    label: 'Role-Based Access Control',
    value: 'Kentiba Executive Oversight + 20 Isolated Sector Bureaus',
    detail: 'Ensures strict departmental jurisdiction, audit logging, and citizen data protection.'
  },
  {
    label: 'Cryptographic Verification',
    value: 'ECDSA-P256 Official Identity Signatures',
    detail: 'Verifies authorized municipal leaders and prevents impersonation across public announcements.'
  },
  {
    label: 'Structured Service Resolution',
    value: 'End-to-End Civic Ticket Lifecycle',
    detail: 'Tracks every citizen issue from Open to In Progress to mandatory documented Resolution.'
  },
];

const About = () => {
  const [imgSrc, setImgSrc] = useState(
    'https://commons.wikimedia.org/wiki/Special:FilePath/Ethiopian_Highlands_01.jpg'
  );
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header Band */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <BackButton fallbackTo="/" />
            <Link
              to="/Bati"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 hover:underline"
            >
              <HiGlobeAlt className="w-4 h-4" />
              <span>View Bati City Map &amp; Encyclopedia &rarr;</span>
            </Link>
          </div>

          <div className="max-w-4xl space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
              <HiBuildingLibrary className="w-4 h-4" />
              <span>About Bati City Municipal Portal</span>
            </p>

            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.13]">
              Transparent digital governance for Bati City &amp; Bati Woreda.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              Built as the official digital gateway of Bati (ባቲ • Baati) in Ethiopia’s Oromia Zone, Amhara Region, this portal connects residents, regional livestock and trade merchants, and 20 municipal bureaus in a unified public-service platform.
            </p>
          </div>
        </div>
      </section>

      {/* Flat Key Figures Strip (No Cards) */}
      <section className="border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="py-6 sm:px-6 first:pl-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                City Elevation
              </p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                1,502 m
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">11°11′N 40°1′E</p>
            </div>
            <div className="py-6 px-4 sm:px-6">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                District Population
              </p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                107,387
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">2007 Census • 1,132.16 km²</p>
            </div>
            <div className="py-6 sm:px-6">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Municipal Bureaus
              </p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                20 Sectors
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">Unified under Kentiba Office</p>
            </div>
            <div className="py-6 px-4 sm:px-6 last:pr-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Service Integrity
              </p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                MSRI + ECDSA
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">Audited public accountability</p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Split: Context + Real Regional Photograph */}
      <section className="py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
              Civic &amp; Regional Context
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
              Bridging the Ethiopian Highlands and the Great Rift Valley
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Positioned east of Dessie along the strategic Dessie–Kombolcha–Bati–Mille highway corridor, Bati serves as a vital commercial, cultural, and administrative gateway between north-central Ethiopia’s highlands and the Afar Region.
            </p>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Every Monday, tens of thousands of Amhara, Oromo, and Afar citizens gather in Bati’s historic open-air cattle and camel market. This portal modernizes public administration for that entire ecosystem — delivering online civic ticketing, transparent public notices, and verifiable municipal records.
            </p>
            <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold">
              <Link to="/Bati" className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400 hover:underline">
                <span>Explore Location Map &amp; Attractions</span>
                <HiArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/Service" className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:underline">
                <span>Browse 20-Sector Directory</span>
                <HiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 shadow-md">
              {!imgFailed ? (
                <img
                  src={imgSrc}
                  alt="North-central Ethiopian Highlands escarpment near Bati"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => {
                    if (imgSrc.includes('Ethiopian_Highlands_01.jpg')) {
                      setImgSrc('https://commons.wikimedia.org/wiki/Special:FilePath/Tamao_mountain_-_panoramio.jpg');
                    } else {
                      setImgFailed(true);
                    }
                  }}
                  className="w-full h-72 sm:h-80 object-cover"
                />
              ) : (
                <div className="w-full h-72 sm:h-80 flex flex-col items-center justify-center p-6 text-center">
                  <HiMapPin className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mb-2" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Bati Highlands–Rift Valley Escarpment
                  </span>
                </div>
              )}
              <figcaption className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
                Highland-to-Rift-Valley terrain of north-central Ethiopia connecting Dessie, Bati, and Mille (Wikimedia Commons).
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Numbered Pillars (Border-Top Editorial Columns, No Cards) */}
      <section className="py-16 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
              Institutional Mandate
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Three Core Pillars of Municipal Service
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {PILLARS.map((p) => (
              <div key={p.step} className="border-t-2 border-indigo-600 dark:border-indigo-400 pt-5 space-y-3">
                <span className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-400">
                  PILLAR {p.step}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                  {p.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* International Governance Standards List (No Cards) */}
      <section className="py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex items-center gap-2.5">
            <HiScale className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              International Digital Public Service Standards
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {GOVERNANCE_STANDARDS.map((item) => (
              <div
                key={item.label}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
              >
                <div className="md:col-span-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                  <HiCheckBadge className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                <div className="md:col-span-4 text-sm font-extrabold text-slate-900 dark:text-white">
                  {item.value}
                </div>
                <div className="md:col-span-5 text-sm text-slate-600 dark:text-slate-400">
                  {item.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>



    </div>
  );
};

export default About;
