import React from 'react'
import { HiBuildingLibrary, HiShieldCheck } from "react-icons/hi2"

const Footer = () => {
  return (
    <footer className="w-full bg-slate-950 border-t border-slate-800 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">

          {/* Brand & Description */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-amber-500/20 via-indigo-600/30 to-indigo-950 border border-amber-500/30 rounded-xl flex items-center justify-center text-amber-400 shadow-md">
                <HiBuildingLibrary className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-extrabold text-white tracking-tight leading-tight">
                  BATI<span className="text-amber-400">CITY</span>
                </span>
                <span className="text-[9px] font-semibold text-indigo-300 uppercase tracking-widest leading-none mt-0.5">
                  Municipality
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Official digital gateway for Bati City residents. Access municipal services, public records, civic notices, and community resources securely.
            </p>
          </div>

          {/* Core Civic Navigation Links */}
          <div>
            <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">
              Civic Services
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="/" className="hover:text-amber-400 transition">Portal Dashboard</a>
              </li>
              <li>
                <a href="/services" className="hover:text-amber-400 transition">City Services & Permits</a>
              </li>
              <li>
                <a href="/announcements" className="hover:text-amber-400 transition">Public Announcements</a>
              </li>
              <li>
                <a href="/tax-payments" className="hover:text-amber-400 transition">Taxes & Utility Billing</a>
              </li>
            </ul>
          </div>

          {/* Quick Pages & Government Links */}
          <div>
            <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">
              City Government
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="/mayor" className="hover:text-amber-400 transition">Office of the Mayor</a>
              </li>
              <li>
                <a href="/council" className="hover:text-amber-400 transition">City Council & Ordinances</a>
              </li>
              <li>
                <a href="/about" className="hover:text-amber-400 transition">About Bati City</a>
              </li>
              <li>
                <a href="/contact" className="hover:text-amber-400 transition">Citizen Support & Contact</a>
              </li>
            </ul>
          </div>

          {/* Security & Official Badge / Info */}
          <div className="space-y-3">
            <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">
              Official Verification
            </h3>
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs space-y-1.5">
              <div className="flex items-center gap-2 text-amber-400 font-medium">
                <HiShieldCheck className="w-4 h-4 text-amber-400" />
                Official Govt Domain
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Protected and verified by the Bati City Department of Information Technology.
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Bar & Copyright */}
        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Bati City Municipal Portal. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#privacy" className="hover:text-slate-300 transition">Privacy Policy</a>
            <a href="#terms" className="hover:text-slate-300 transition">Terms of Use</a>
            <a href="#accessibility" className="hover:text-slate-300 transition">Accessibility</a>
            <a href="#sitemap" className="hover:text-slate-300 transition">City Sitemap</a>
          </div>
        </div>

      </div>
    </footer>
  )
}

export default Footer