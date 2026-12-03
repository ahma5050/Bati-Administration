import { useState } from 'react';
import { Link } from 'react-router-dom';
import BackButton from '@/components/BackButton';
import {
  HiMapPin,
  HiGlobeAlt,
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiCheckBadge,
  HiMusicalNote,
  HiClock,
  HiSparkles
} from 'react-icons/hi2';

const MAP_POINTS = [
  {
    id: 'city',
    label: 'Bati City Center',
    subtitle: 'Oromia Zone, Amhara Region • Municipal Hall',
    lat: 11.1833,
    lon: 40.0167,
    bbox: '39.985,11.160,40.048,11.208',
    note: 'Administrative hub at 1,502 meters (4,928 ft) between the Ethiopian Highlands and the Great Rift Valley.'
  },
  {
    id: 'market',
    label: 'Bati Monday Market',
    subtitle: 'Bati Chora • Historic Cattle & Camel Hub',
    lat: 11.1862,
    lon: 40.0148,
    bbox: '39.998,11.174,40.032,11.198',
    note: 'Open-air regional crossroads drawing up to 20,000 Amhara, Oromo, and Afar traders every Monday.'
  },
  {
    id: 'aneba',
    label: 'Aneba Forest (Woreda)',
    subtitle: '53-Hectare Indigenous Zegba Woodland',
    lat: 11.2015,
    lon: 39.9925,
    bbox: '39.955,11.170,40.035,11.230',
    note: 'Protected woodland preserving ancient Afrocarpus gracilior (Zegba) trees, including the ~700-year-old Aliyaw tree.'
  },
  {
    id: 'corridor',
    label: 'Dessie–Bati–Mille Corridor',
    subtitle: 'Strategic Highland-to-Afar Trade Route',
    lat: 11.1920,
    lon: 40.0380,
    bbox: '39.850,11.080,40.250,11.300',
    note: 'Historic 100 km route linking Dessie and Kombolcha eastward through Bati toward Mille and the Afar Region.'
  }
];

const VISITED_PLACES = [
  {
    title: 'Bati Weekly Monday Market (Bati Chora)',
    tag: 'Cultural & Trade Landmark',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bati_girl.jpg',
    fallbackImage: 'https://commons.wikimedia.org/wiki/Special:FilePath/Camel_4_Sale,_Afar_(52591162784).jpg',
    caption: 'Bati Market — cultural crossroads in Oromia Zone, Amhara Region (Wikimedia Commons)',
    summary:
      'Held every Monday, Bati Market is among Ethiopia’s largest open-air cattle, camel, goat, and grain markets. It is renowned for handmade silver jewelry, woven baskets, leatherwork, and the vibrant gathering of Amhara, Oromo, and Afar communities.'
  },
  {
    title: 'Camel & Livestock Trading Grounds',
    tag: 'Highland–Lowland Commerce',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Camel_4_Sale,_Afar_(52591162784).jpg',
    fallbackImage: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bati_girl.jpg',
    caption: 'Camel trade along the Afar–Bati lowland-to-highland corridor (Wikimedia Commons)',
    summary:
      'Semi-nomadic Afar pastoralists bring camels and salt from the eastern lowlands to meet highland merchants from Dessie and Kombolcha, making Bati a cornerstone of north-central Ethiopian livestock commerce.'
  },
  {
    title: 'Aneba Forest & Sacred Zegba Trees',
    tag: '53-Hectare Ecological Sanctuary',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Podocarpus_gracilior1.jpg',
    fallbackImage: 'https://commons.wikimedia.org/wiki/Special:FilePath/Podocarpus_gracilior_4zz.jpg',
    caption: 'Afrocarpus gracilior (Zegba) — indigenous species protected in Bati’s Aneba Forest (Wikimedia Commons)',
    summary:
      'Located within Bati Woreda, Aneba Forest safeguards one of Ethiopia’s rare remaining native stands of Afrocarpus gracilior (Zegba), including the monumental ~700-year-old Aliyaw tree — ideal for quiet eco-trekking and birdwatching.'
  },
  {
    title: 'Tamao Mountain & Rift Valley Escarpment',
    tag: 'Scenic Highland Panorama',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tamao_mountain_-_panoramio.jpg',
    fallbackImage: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ethiopian_Highlands_01.jpg',
    caption: 'Tamao Mountain & escarpment landscapes around Bati, Ethiopia (Wikimedia Commons)',
    summary:
      'Surrounding Bati along the steep escarpment descending from the Ethiopian Highlands toward the Afar Depression, Tamao Mountain and adjacent ridges frame sweeping sunrise views over the Rift Valley transition.'
  }
];

const MILESTONES = [
  {
    era: 'Pre-1940s',
    title: 'Dessie–Bati Highland Road & Postal Link',
    desc: 'Postal services operated in Bati prior to the mid-20th century, alongside a 100 km mountain-to-lowland road built before the Italian invasion.'
  },
  {
    era: '1956',
    title: 'Telecommunications Arrival',
    desc: 'Telephone service reached Bati by 1956 with two foundational lines connecting the police station and the Crown Prince’s residence.'
  },
  {
    era: '1983–1985',
    title: 'Humanitarian Resilience',
    desc: 'Bati served as a major relief and feeding station during the 1983–1985 famine, catalyzing unprecedented global solidarity.'
  },
  {
    era: 'Present Day',
    title: '20-Bureau Digital Municipality',
    desc: 'Today Bati City Administration unifies 20 municipal sectors, structured civic ticketing, and transparent public records.'
  }
];

const BatiImage = ({ src, fallbackSrc, alt, className }) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`${className} bg-slate-200 dark:bg-slate-800 flex flex-col items-center justify-center p-6 text-center`}>
        <HiMapPin className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mb-2" />
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (fallbackSrc && imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        } else {
          setFailed(true);
        }
      }}
      className={className}
    />
  );
};

const BatiCity = () => {
  const [selectedMapPoint, setSelectedMapPoint] = useState(MAP_POINTS[0]);

  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${selectedMapPoint.bbox}&layer=mapnik&marker=${selectedMapPoint.lat},${selectedMapPoint.lon}`;
  const osmDirectUrl = `https://www.openstreetmap.org/?mlat=${selectedMapPoint.lat}&mlon=${selectedMapPoint.lon}#map=14/${selectedMapPoint.lat}/${selectedMapPoint.lon}`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${selectedMapPoint.lat},${selectedMapPoint.lon}`;

  return (
    <div className="min-h-screen w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Editorial Hero Band */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-10">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <BackButton fallbackTo="/" />
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <HiCheckBadge className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Bati (ባቲ • Baati) — Official Municipal &amp; Geographic Guide</span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
                Oromia Zone • Amhara Region • North-Central Ethiopia
              </p>

              <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                Bati City &amp; Woreda: Crossroads of Highlands, Culture &amp; Commerce.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Sitting at 1,502 meters above sea level east of Dessie, Bati links the central Ethiopian Highlands with the Great Rift Valley and Afar lowlands. Known nationwide for its vibrant Monday livestock market and centuries-old Aneba forest, Bati bridges rich heritage with modern digital governance.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#bati-map"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-sm transition"
                >
                  <HiMapPin className="w-4 h-4" />
                  <span>View Location Map</span>
                </a>
                <a
                  href="#bati-places"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 text-sm font-semibold transition"
                >
                  <span>Explore Places to Visit</span>
                  <HiArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 shadow-lg">
                <BatiImage
                  src="https://commons.wikimedia.org/wiki/Special:FilePath/Tamao_mountain_-_panoramio.jpg"
                  fallbackSrc="https://commons.wikimedia.org/wiki/Special:FilePath/Ethiopian_Highlands_01.jpg"
                  alt="Tamao Mountain landscape near Bati, Ethiopia"
                  className="w-full h-72 sm:h-80 object-cover"
                />
                <figcaption className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800">
                  <span>Highland escarpment around Bati, Ethiopia</span>
                  <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-400 shrink-0">
                    11°11′N 40°1′E
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Horizontal Key Facts Strip (No Cards) */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="py-6 sm:px-6 first:pl-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Elevation
              </p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                1,502 m
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">4,928 ft above sea level</p>
            </div>

            <div className="py-6 px-4 sm:px-6">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Woreda Population
              </p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                107,387
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">2007 National Census</p>
            </div>

            <div className="py-6 sm:px-6">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Woreda Land Area
              </p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                1,132.16 km²
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">15.56% urban population</p>
            </div>

            <div className="py-6 px-4 sm:px-6 last:pr-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Market Tradition
              </p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                Monday
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">Up to 20,000 weekly visitors</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Geographic Location & Map Section */}
      <section id="bati-map" className="py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
                Interactive Geographic Location
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                Where Bati Sits on the Ethiopian Map
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Switch between key municipal landmarks or open live satellite directions via OpenStreetMap and Google Maps.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-indigo-500 transition"
              >
                <HiGlobeAlt className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Open in Google Maps</span>
                <HiArrowTopRightOnSquare className="w-3.5 h-3.5" />
              </a>
              <a
                href={osmDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-indigo-500 transition"
              >
                <span>Open Full OpenStreetMap</span>
                <HiArrowTopRightOnSquare className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Map Pin Tabs */}
          <div className="flex flex-wrap gap-2">
            {MAP_POINTS.map((pt) => {
              const active = selectedMapPoint.id === pt.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setSelectedMapPoint(pt)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${active
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-800 hover:border-indigo-400'
                    }`}
                >
                  <HiMapPin className="w-3.5 h-3.5" />
                  <span>{pt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <div className="overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 shadow-md">
                <iframe
                  title={`Map of ${selectedMapPoint.label}`}
                  src={osmEmbedUrl}
                  className="w-full h-[360px] sm:h-[420px] border-0"
                  loading="lazy"
                />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2.5 flex items-center justify-between flex-wrap gap-2">
                <span>
                  <strong className="text-slate-900 dark:text-white">{selectedMapPoint.label}:</strong>{' '}
                  {selectedMapPoint.note}
                </span>
                <span className="font-mono text-indigo-700 dark:text-indigo-400">
                  {selectedMapPoint.lat.toFixed(4)}° N, {selectedMapPoint.lon.toFixed(4)}° E
                </span>
              </p>
            </div>

            {/* Clean Hairline Geographic Table (No Card) */}
            <div className="lg:col-span-4 space-y-6">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
                  Woreda Administrative Borders
                </h3>
                <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="font-bold text-slate-500 dark:text-slate-400">North &amp; West</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-200 text-right">Debub Wollo Zone</dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="font-bold text-slate-500 dark:text-slate-400">East</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-200 text-right">Afar Region (Mille Route)</dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="font-bold text-slate-500 dark:text-slate-400">South</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-200 text-right">Dawa Harewa Woreda</dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="font-bold text-slate-500 dark:text-slate-400">Southeast</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-200 text-right">Argobba Special Woreda</dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
                  Regional Highway Connectivity
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-3">
                  Accessed from Addis Ababa via Kombolcha and Dessie along the paved northern trunk road, Bati sits on the strategic <strong>Kombolcha–Dessie–Bati–Mille</strong> corridor connecting the highlands to Afar and Red Sea logistics routes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visited Places Photo Showcase */}
      <section id="bati-places" className="py-16 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Places to Visit &amp; Heritage
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Landmarks, Markets &amp; Natural Reserves of Bati
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Explore the iconic open-air market, ancient indigenous woodland, and highland-to-desert escarpments that define Bati.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {VISITED_PLACES.map((place) => (
              <article
                key={place.title}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition"
              >
                <div className="relative h-64 bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <BatiImage
                    src={place.image}
                    fallbackSrc={place.fallbackImage}
                    alt={place.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-950/75 text-white text-[11px] font-bold backdrop-blur-sm">
                    {place.tag}
                  </span>
                </div>
                <div className="p-6 space-y-2.5">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{place.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {place.summary}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 italic">
                    {place.caption}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Demographics, Culture & History (Clean Editorial Split, No Cards) */}
      <section className="py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left: People, Languages & Music */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
                Demographics &amp; Living Culture
              </p>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                Bilingual Harmony &amp; the Bati Musical Scale
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                According to the 2007 national census (107,387 total woreda residents; building on Bati town&apos;s 1994 census of 13,965 and ~20,536 estimate in 2011), Bati reflects balanced Amhara and Oromo heritage alongside peaceful religious coexistence.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-800 dark:text-slate-200">Oromo Community</span>
                  <span className="font-mono text-indigo-700 dark:text-indigo-400"></span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-indigo-600 dark:bg-indigo-500" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-800 dark:text-slate-200"> Amhara Community</span>
                  <span className="font-mono text-amber-700 dark:text-amber-400"></span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-amber-600 dark:bg-amber-500" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-800 dark:text-slate-200">Other Communities &amp; Visiting Traders</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400"></span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-600 dark:bg-emerald-500" />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-start gap-3">
              <HiMusicalNote className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-white block mb-1">
                  Ethiopian Traditional Music — The &ldquo;Bati&rdquo; Qenet
                </strong>
                Bati lends its name to one of Ethiopia&apos;s four iconic pentatonic scales (<em>qenet</em>), celebrated in Wollo and Afar vocal and instrumental melodies across the country.
              </div>
            </div>
          </div>

          {/* Right: Clean Timeline Rail */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
                Historical Milestones
              </p>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                From Historic Trade Town to Digital City
              </h2>
            </div>

            <ol className="relative border-l-2 border-indigo-200 dark:border-indigo-500/30 pl-6 space-y-6">
              {MILESTONES.map((m) => (
                <li key={m.era} className="relative">
                  <span className="w-3 h-3 rounded-full bg-indigo-600 dark:bg-indigo-400 absolute -left-[31px] top-1.5 ring-4 ring-white dark:ring-slate-950" />
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-indigo-700 dark:text-indigo-400">
                    <HiClock className="w-3.5 h-3.5" />
                    <span>{m.era}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">{m.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-1">{m.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Practical Visitor Tips & Portal Footer Band */}
      <section className="py-14 bg-slate-50 dark:bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <HiSparkles className="w-4 h-4" />
              <span>Visitor &amp; Citizen Guidance</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              Planning a Visit or Accessing Municipal Services?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              For the Bati Monday Market, arrive early in the morning before midday warmth. Nearby regional routes also connect Kombolcha, Dessie, and Senbete&apos;s Sunday market. For civic permits, market licensing, or citizen support, use our online service desk.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/Service"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-sm transition"
            >
              <span>Municipal E-Services</span>
              <HiArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/Contact"
              className="px-6 py-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition"
            >
              Contact Bati City Hall
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BatiCity;
