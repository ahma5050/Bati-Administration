import React from 'react'
import {
  HiBuildingLibrary,
  HiDocumentCheck,
  HiBanknotes,
  HiMagnifyingGlass,
  HiShieldCheck,
  HiUsers,
  HiBellAlert,
  HiArrowRight,
  HiGlobeAlt
} from "react-icons/hi2"

const Service = () => {
  const services = [
    {
      step: "01",
      title: "Online Permits & Licensing",
      desc: "Submit, track, and receive official building permits, business licenses, and municipal authorizations directly through your citizen portal.",
      icon: HiDocumentCheck,
      badge: "Permit Portal",
      category: "Administrative"
    },
    {
      step: "02",
      title: "Tax & Utility Billing Gateway",
      desc: "Pay municipal property taxes, water utility bills, and local government fees securely with instant digital receipt verification.",
      icon: HiBanknotes,
      badge: "E-Payments",
      category: "Financial"
    },
    {
      step: "03",
      title: "Public Records Archives",
      desc: "Search, inspect, and retrieve verified city ordinances, land registrar entries, and historical municipal documents in seconds.",
      icon: HiMagnifyingGlass,
      badge: "Search Engine",
      category: "Records"
    },
    {
      step: "04",
      title: "Encrypted Land & Property Registry",
      desc: "Protected property registration vault utilizing AES 256-bit encryption standards to ensure immutable civic property records.",
      icon: HiShieldCheck,
      badge: "Gov Encryption",
      category: "Security"
    },
    {
      step: "05",
      title: "Citizen Engagement Workspaces",
      desc: "Participate in local city council forums, submit public feedback, and register for municipal community welfare programs.",
      icon: HiUsers,
      badge: "Community Hub",
      category: "Civic Action"
    },
    {
      step: "06",
      title: "Real-Time Emergency Alerts",
      desc: "Receive instant notifications regarding city infrastructure updates, road closures, public safety notices, and emergency advisories.",
      icon: HiBellAlert,
      badge: "Live Alerts",
      category: "Emergency"
    }
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-20 px-6 relative overflow-hidden selection:bg-indigo-600 selection:text-white">

      {/* Background Ambient Indigo Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-b from-indigo-600/20 via-indigo-900/10 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-0 w-80 h-80 bg-indigo-600/10 blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-0 w-[450px] h-[450px] bg-indigo-500/10 blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-24">

        {/* Header / Hero Section */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 bg-indigo-600/10 border border-indigo-500/30 px-4 py-1.5 rounded-full text-xs font-semibold text-indigo-400 shadow-inner backdrop-blur-md">
            <HiBuildingLibrary className="w-4 h-4 text-indigo-400" />
            <span>Bati City Digital Capabilities</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.15]">
            Comprehensive <span className="text-indigo-400">municipal digital</span> services.
          </h1>

          <p className="text-slate-400 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            Engineered for Bati City residents, local businesses, and municipal staff to access essential public services, process permits, and verify records efficiently.
          </p>
        </div>

        {/* Municipal Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {services.map((service, idx) => {
            const Icon = service.icon

            return (
              <div key={idx} className="relative group cursor-pointer">
                {/* Ambient Glow Aura */}
                <div className="absolute -inset-0.5 bg-gradient-to-b from-indigo-500/30 via-indigo-600/10 to-transparent rounded-3xl blur-md opacity-40 group-hover:opacity-100 transition-all duration-500" />

                {/* Card Container */}
                <div className="relative h-full bg-slate-900/90 border border-indigo-500/30 group-hover:border-indigo-400/80 rounded-3xl p-8 backdrop-blur-xl shadow-xl shadow-indigo-950/40 group-hover:shadow-2xl group-hover:shadow-indigo-600/20 group-hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between overflow-hidden">
                  
                  {/* Background Step Number Watermark */}
                  <div className="absolute -right-4 -bottom-4 text-indigo-500/5 text-8xl font-black pointer-events-none select-none group-hover:text-indigo-500/10 transition-colors">
                    {service.step}
                  </div>

                  <div className="space-y-6 relative z-10">
                    {/* Icon Hub & Badges */}
                    <div className="flex items-center justify-between">
                      <div className="relative">
                        <div className="absolute -inset-1 bg-indigo-500/30 rounded-2xl blur-sm group-hover:bg-indigo-400/50 transition-all" />
                        <div className="relative w-14 h-14 bg-indigo-950 border border-indigo-500/40 rounded-2xl flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-inner">
                          <Icon className="w-7 h-7" />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold tracking-widest text-indigo-400/90 uppercase bg-indigo-950/80 border border-indigo-500/30 px-3 py-1 rounded-full">
                          {service.badge}
                        </span>
                        <span className="text-xs font-black text-slate-500 group-hover:text-indigo-400 transition-colors">
                          #{service.step}
                        </span>
                      </div>
                    </div>

                    {/* Title & Description */}
                    <div className="space-y-3">
                      <h2 className="text-xl font-extrabold text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                        {service.title}
                      </h2>
                      <p className="text-slate-400 text-sm leading-relaxed">
                        {service.desc}
                      </p>
                    </div>
                  </div>

                  {/* Footer Category Bar */}
                  <div className="mt-8 pt-4 border-t border-indigo-500/10 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-indigo-400 transition-colors">
                    <span className="tracking-wider uppercase text-[10px]">{service.category} Service</span>
                    <div className="w-2 h-2 rounded-full bg-indigo-500/40 group-hover:bg-indigo-400 group-hover:scale-125 transition-all" />
                  </div>

                </div>
              </div>
            )
          })}
        </div>

        {/* Executive Action Banner */}
        <div className="relative bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-500/30 rounded-3xl p-10 md:p-14 text-center max-w-5xl mx-auto space-y-6 shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 text-indigo-400 text-xs uppercase tracking-widest font-bold">
            <HiGlobeAlt className="w-4 h-4" />
            <span>Digital Gateway Access</span>
          </div>

          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight max-w-2xl mx-auto">
            Ready to access Bati City municipal services online?
          </h2>

          <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Log in to your citizen account or register today to submit permit applications, view utility bills, and request public documents.
          </p>

        
        </div>

      </div>
    </div>
  )
}

export default Service