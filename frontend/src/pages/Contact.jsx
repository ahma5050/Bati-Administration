import { useState } from 'react';
import BackButton from '@/components/BackButton';
import {
  HiBuildingLibrary,
  HiEnvelope,
  HiSignal,
  HiExclamationTriangle,
  HiCheckCircle,
  HiPaperAirplane,
  HiPhone,
  HiMapPin,
  HiClock,
  HiArrowTopRightOnSquare
} from 'react-icons/hi2';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Municipal Permits & Licensing',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!formData.name || !formData.email || !formData.message) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setFormData({
        name: '',
        email: '',
        subject: 'Municipal Permits & Licensing',
        message: '',
      });
    }, 1000);
  };

  return (
    <div className="min-h-screen w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header Band */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
          <BackButton fallbackTo="/" />

          <div className="max-w-3xl space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">
              <HiBuildingLibrary className="w-4 h-4" />
              <span>Bati City Citizen Support Desk</span>
            </p>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Contact Bati City Municipal Administration
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
              Reach out for inquiries regarding building permits, Monday market licensing, municipal taxes, land records, or technical portal assistance.
            </p>
          </div>
        </div>
      </section>

      {/* Main Split Section: Flat Contact Directory + Map on Left, Form Card on Right */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Flat Official Directory + Location Map */}
          <div className="lg:col-span-5 space-y-8">
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              <div className="py-4 flex items-start gap-3.5">
                <HiMapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Bati City Administrative Hall
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Bati, Oromia Zone, Amhara Region, Ethiopia (11°11′N 40°1′E • 1,502 m)
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <HiEnvelope className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Citizen Helpdesk Email
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    support@bati.gov.et (24 business hour response)
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <HiPhone className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Telephone &amp; Citizen Desk
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    +251 (0) 33 000 0000
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <HiClock className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Service Hours
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Monday – Friday: 8:30 AM – 5:30 PM (Digital Portal: 24/7)
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <HiSignal className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Portal Systems Status
                  </h2>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-bold mt-0.5 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>All 20 Municipal Bureaus Operational</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Embedded Map of Bati City */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  City Hall Location Map
                </span>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=11.1833,40.0167"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-indigo-700 dark:text-indigo-400 hover:underline"
                >
                  <span>Directions</span>
                  <HiArrowTopRightOnSquare className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 shadow-sm">
                <iframe
                  title="Bati City Hall Map"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=39.985,11.160,40.048,11.208&layer=mapnik&marker=11.1833,40.0167"
                  className="w-full h-56 border-0"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Right: Purposeful Contact Form Card */}
          <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 shadow-sm">
            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-1">
              Send an Official Inquiry
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-6">
              Your message will be routed to the relevant municipal sector desk.
            </p>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-3 font-semibold">
                <HiExclamationTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-3 font-semibold">
                <HiCheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span>
                  Your message has been submitted to the Bati City Support Team! We will get back to you soon.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. Abebe Kebede"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">
                  Municipal Department / Inquiry Topic
                </label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition cursor-pointer"
                >
                  <option value="Municipal Permits & Licensing">Municipal Permits &amp; Licensing</option>
                  <option value="Trade & Market Licensing">Trade &amp; Monday Market Licensing</option>
                  <option value="Taxes & Utility Billing">Taxes &amp; Utility Billing</option>
                  <option value="Public Records & Documents">Public Records &amp; Document Verification</option>
                  <option value="Land & Property Registry">Land &amp; Property Registry</option>
                  <option value="Technical Support">Portal Account &amp; Login Support</option>
                  <option value="General Civic Inquiry">General Civic Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">
                  Message Details
                </label>
                <textarea
                  name="message"
                  rows="5"
                  placeholder="Provide details about your municipal service request or technical issue..."
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white font-bold py-3.5 rounded-xl shadow-md transition text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <span>Submitting to Municipal Desk...</span>
                ) : (
                  <>
                    <span>Submit Inquiry</span>
                    <HiPaperAirplane className="w-4 h-4 text-white" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
