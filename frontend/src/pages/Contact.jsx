import React, { useState } from 'react'
import {
  HiBuildingLibrary,
  HiEnvelope,
  HiShieldCheck,
  HiSignal,
  HiExclamationTriangle,
  HiCheckCircle,
  HiPaperAirplane,
  HiPhone,
  HiMapPin
} from "react-icons/hi2"

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Municipal Permits & Licensing',
    message: '',
  })

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (!formData.name || !formData.email || !formData.message) {
      setError('Please fill in all required fields.')
      return
    }

    setLoading(true)

    // Simulate sending message to municipal support desk
    setTimeout(() => {
      setLoading(false)
      setSuccess(true)
      setFormData({
        name: '',
        email: '',
        subject: 'Municipal Permits & Licensing',
        message: '',
      })
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-20 px-6 relative overflow-hidden selection:bg-indigo-600 selection:text-white">

      {/* Background Ambient Indigo Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-b from-indigo-600/20 via-indigo-900/10 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-0 w-80 h-80 bg-indigo-600/10 blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-0 w-[450px] h-[450px] bg-indigo-500/10 blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-16">

        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-indigo-600/10 border border-indigo-500/30 px-4 py-1.5 rounded-full text-xs font-semibold text-indigo-400 shadow-inner backdrop-blur-md">
            <HiBuildingLibrary className="w-4 h-4 text-indigo-400" />
            <span>Bati City Citizen Support Desk</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-[1.15]">
            We’re here to assist with your <span className="text-indigo-400">civic inquiries.</span>
          </h1>

          <p className="text-slate-400 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            Have questions regarding building permits, tax payments, public records, or municipal services? Reach out directly to the Bati City Municipal Support Office.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start max-w-6xl mx-auto">

          {/* Contact Information Cards (Left Column) */}
          <div className="space-y-4 lg:col-span-1">

            {/* Card 1: Official Email */}
            <div className="relative group bg-slate-900/90 border border-indigo-500/30 hover:border-indigo-400/80 p-6 rounded-3xl shadow-xl shadow-indigo-950/40 backdrop-blur-xl transition-all duration-300">
              <div className="w-12 h-12 bg-indigo-600/20 border border-indigo-500/40 rounded-2xl flex items-center justify-center text-indigo-400 mb-4 shadow-inner group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <HiEnvelope className="w-6 h-6" />
              </div>
              <h3 className="text-white font-bold text-base tracking-tight">Citizen Helpdesk Email</h3>
              <p className="text-xs text-slate-400 mt-1">Our municipal team typically responds within 24 business hours.</p>
              <p className="text-xs font-semibold text-indigo-400 pt-2">support@bati.gov.et</p>
            </div>

            {/* Card 2: City Hall Location & Phone */}
            <div className="relative group bg-slate-900/90 border border-indigo-500/30 hover:border-indigo-400/80 p-6 rounded-3xl shadow-xl shadow-indigo-950/40 backdrop-blur-xl transition-all duration-300">
              <div className="w-12 h-12 bg-indigo-600/20 border border-indigo-500/40 rounded-2xl flex items-center justify-center text-indigo-400 mb-4 shadow-inner group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <HiMapPin className="w-6 h-6" />
              </div>
              <h3 className="text-white font-bold text-base tracking-tight">Bati City Administrative Hall</h3>
              <p className="text-xs text-slate-400 mt-1">Main Civic Center, Bati, Ethiopia</p>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 pt-2">
                <HiPhone className="w-3.5 h-3.5" />
                <span>+251 (0) 11 000 0000</span>
              </div>
            </div>

            {/* Card 3: Portal System Status */}
            <div className="relative group bg-slate-900/90 border border-indigo-500/30 hover:border-indigo-400/80 p-6 rounded-3xl shadow-xl shadow-indigo-950/40 backdrop-blur-xl transition-all duration-300">
              <div className="w-12 h-12 bg-emerald-600/20 border border-emerald-500/40 rounded-2xl flex items-center justify-center text-emerald-400 mb-4 shadow-inner">
                <HiSignal className="w-6 h-6" />
              </div>
              <h3 className="text-white font-bold text-base tracking-tight">Portal Systems Status</h3>
              <p className="text-xs text-slate-400 mt-1">All municipal databases and online services are fully functional.</p>
              <div className="flex items-center gap-2 pt-2 text-xs text-emerald-400 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                100% Operational & Secure
              </div>
            </div>

          </div>

          {/* Contact Form (Right 2 Columns) */}
          <div className="lg:col-span-2 relative bg-slate-900/90 border border-indigo-500/30 rounded-3xl p-8 md:p-10 shadow-2xl shadow-indigo-950/50 backdrop-blur-xl">

            {/* Error Alert */}
            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-950/80 border border-rose-800/60 text-rose-300 text-xs flex items-center gap-3">
                <HiExclamationTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Success Alert */}
            {success && (
              <div className="mb-6 p-4 rounded-2xl bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 text-xs flex items-center gap-3">
                <HiCheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span>Your message has been submitted to the Bati City Support Team! We will get back to you soon.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. Abebe Kebede"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Inquiry Topic Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                  Municipal Department / Inquiry Topic
                </label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition cursor-pointer"
                >
                  <option value="Municipal Permits & Licensing">Municipal Permits & Licensing</option>
                  <option value="Taxes & Utility Billing">Taxes & Utility Billing</option>
                  <option value="Public Records & Documents">Public Records & Document Verification</option>
                  <option value="Land & Property Registry">Land & Property Registry</option>
                  <option value="Technical Support">Portal Account & Login Support</option>
                  <option value="General Civic Inquiry">General Civic Inquiry</option>
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
                  Message Details
                </label>
                <textarea
                  name="message"
                  rows="5"
                  placeholder="Provide details about your municipal service request or technical issue..."
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"
                  required
                ></textarea>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-600/30 transition transform active:scale-[0.99] text-sm flex items-center justify-center gap-2"
              >
                {loading ? (
                  'Submitting to Municipal Desk...'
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

      </div>
    </div>
  )
}

export default Contact