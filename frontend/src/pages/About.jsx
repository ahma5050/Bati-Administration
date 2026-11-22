import React from 'react'
import {
  HiBuildingLibrary,
  HiShieldCheck,
  HiSparkles,
  HiUserGroup,
  HiGlobeAlt,
  HiArrowRight,
  HiComputerDesktop,
  HiServerStack,
  HiLockClosed,
  HiBolt
} from "react-icons/hi2"

const About = () => {
  // Stats Data
  const stats = [
    { 
      value: "100%", 
      label: "Digital Access", 
      sub: "24/7 Citizen Portal", 
      icon: HiComputerDesktop,
      badge: "Citizen Portal"
    },
    { 
      value: "24/7", 
      label: "Service Uptime", 
      sub: "Secure Cloud Infra", 
      icon: HiServerStack,
      badge: "High Availability"
    },
    { 
      value: "256-bit", 
      label: "Encrypted Data", 
      sub: "Gov Compliance", 
      icon: HiLockClosed,
      badge: "AES Standard"
    },
    { 
      value: "Instant", 
      label: "Public Permits", 
      sub: "Streamlined Processing", 
      icon: HiBolt,
      badge: "Automated"
    },
  ]

  // Pillars Data
  const pillars = [
    {
      step: "01",
      title: "Our Civic Mission",
      desc: "To empower Bati City residents with reliable access to municipal documents, tax payments, public records, and administrative assistance with zero bureaucratic friction.",
      icon: HiShieldCheck,
      badge: "Foundation"
    },
    {
      step: "02",
      title: "Smart City Infrastructure",
      desc: "Leveraging robust full-stack architecture and automated municipal workflows to eliminate paperwork queues and ensure rapid document verification across all departments.",
      icon: HiSparkles,
      badge: "Automation"
    },
    {
      step: "03",
      title: "Citizen-Centric Design",
      desc: "Engineered with accessibility and transparency at its core, allowing all community members to participate in local government decisions and track municipal services in real time.",
      icon: HiUserGroup,
      badge: "Impact"
    }
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-20 px-6 relative overflow-hidden selection:bg-indigo-600 selection:text-white">

      {/* Background Ambient Indigo Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-indigo-600/20 via-indigo-900/10 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-0 w-72 h-72 bg-indigo-600/10 blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-indigo-500/10 blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-24">

        {/* Header / Hero Section */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 bg-indigo-600/10 border border-indigo-500/30 px-4 py-1.5 rounded-full text-xs font-semibold text-indigo-400 shadow-inner backdrop-blur-md">
            <HiBuildingLibrary className="w-4 h-4 text-indigo-400" />
            <span>Official Bati City Municipal Portal</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.15]">
            Modernizing civic services through <span className="text-indigo-400">transparent & digital</span> governance.
          </h1>

          <p className="text-slate-400 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            The Bati City Portal serves as the official administrative gateway connecting citizens, business owners, and municipal departments to seamless public services and verified records.
          </p>
        </div>

        {/* Municipal Stats Grid - Overlapping Interactive Display */}
        <div className="relative max-w-5xl mx-auto py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:-space-x-4 items-center">
            {stats.map((stat, idx) => {
              const Icon = stat.icon
              
              return (
                <div
                  key={idx}
                  className={`
                    relative group p-6 rounded-2xl backdrop-blur-xl transition-all duration-300 ease-out cursor-pointer
                    bg-slate-900/80 border border-indigo-500/30 shadow-lg shadow-indigo-950/50
                    ${idx === 0 ? 'z-10 lg:-rotate-1 lg:translate-y-2' : ''}
                    ${idx === 1 ? 'z-20 lg:rotate-1 lg:-translate-y-2' : ''}
                    ${idx === 2 ? 'z-30 lg:-rotate-1 lg:translate-y-1' : ''}
                    ${idx === 3 ? 'z-40 lg:rotate-2 lg:-translate-y-1' : ''}
                    hover:z-50 hover:scale-110 hover:-translate-y-3 hover:rotate-0 
                    hover:border-indigo-400 hover:shadow-2xl hover:shadow-indigo-600/30
                  `}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-indigo-600/10 to-transparent rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute -inset-0.5 bg-indigo-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="relative z-10 flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold text-indigo-300/80 bg-indigo-950/60 border border-indigo-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {stat.badge}
                    </span>
                  </div>

                  <div className="relative z-10">
                    <p className="text-3xl lg:text-4xl font-black text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                      {stat.value}
                    </p>
                    <p className="text-xs font-bold text-slate-200 mt-2 uppercase tracking-wider">
                      {stat.label}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 group-hover:text-slate-300 transition-colors">
                      {stat.sub}
                    </p>
                  </div>

                  <div className="absolute bottom-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent group-hover:via-indigo-400 transition-colors" />
                </div>
              )
            })}
          </div>
        </div>

        {/* Mission & Pillars Section (Linked with Connectors) */}
        <div className="relative max-w-6xl mx-auto py-6">
          {/* Connected Laser Line behind desktop cards */}
          <div className="hidden md:block absolute top-1/2 left-16 right-16 -translate-y-6 h-[2px] bg-gradient-to-r from-indigo-600/0 via-indigo-500/50 to-indigo-600/0 pointer-events-none z-0">
            <div className="w-full h-full bg-gradient-to-r from-transparent via-indigo-400 to-transparent animate-pulse" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            {pillars.map((card, idx) => {
              const Icon = card.icon

              return (
                <div key={idx} className="relative group cursor-pointer">
                  {/* Ambient Card Glow */}
                  <div className="absolute -inset-0.5 bg-gradient-to-b from-indigo-500/30 via-indigo-600/10 to-transparent rounded-3xl blur-md opacity-40 group-hover:opacity-100 transition-all duration-500" />

                  {/* Main Card */}
                  <div className="relative h-full bg-slate-900/90 border border-indigo-500/30 group-hover:border-indigo-400/80 rounded-3xl p-8 backdrop-blur-xl shadow-xl shadow-indigo-950/40 group-hover:shadow-2xl group-hover:shadow-indigo-600/20 group-hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between overflow-hidden">
                    
                    {/* Background Number Watermark */}
                    <div className="absolute -right-6 -bottom-6 text-indigo-500/5 text-9xl font-black pointer-events-none select-none group-hover:text-indigo-500/10 transition-colors">
                      {card.step}
                    </div>

                    <div className="space-y-6 relative z-10">
                      {/* Icon Hub + Badges */}
                      <div className="flex items-center justify-between">
                        <div className="relative">
                          <div className="absolute -inset-1 bg-indigo-500/30 rounded-2xl blur-sm group-hover:bg-indigo-400/50 transition-all" />
                          <div className="relative w-14 h-14 bg-indigo-950 border border-indigo-500/40 rounded-2xl flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-inner">
                            <Icon className="w-7 h-7" />
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold tracking-widest text-indigo-400/90 uppercase bg-indigo-950/80 border border-indigo-500/30 px-3 py-1 rounded-full">
                            {card.badge}
                          </span>
                          <span className="text-sm font-black text-slate-500 group-hover:text-indigo-400 transition-colors">
                            #{card.step}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="space-y-3">
                        <h2 className="text-xl font-extrabold text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                          {card.title}
                        </h2>
                        <p className="text-slate-400 text-sm leading-relaxed">
                          {card.desc}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Border Accent */}
                    <div className="mt-8 pt-4 border-t border-indigo-500/10 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-indigo-400 transition-colors">
                      <span className="tracking-wide">Bati Municipal Pillar</span>
                      <div className="w-2 h-2 rounded-full bg-indigo-500/40 group-hover:bg-indigo-400 group-hover:scale-125 transition-all" />
                    </div>

                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Executive Banner */}
        <div className="relative bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-500/30 rounded-3xl p-10 md:p-14 text-center max-w-5xl mx-auto space-y-6 shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 text-indigo-400 text-xs uppercase tracking-widest font-bold">
            <HiGlobeAlt className="w-4 h-4" />
            <span>Digital City Services</span>
          </div>

          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight max-w-2xl mx-auto">
            Need municipal assistance or public documents?
          </h2>

          <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Access city services online, submit permit applications, or get in touch with the Bati City Municipal Support Office today.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
            <a
              href="/services"
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-indigo-600/30 transition text-sm"
            >
              Explore City Services
              <HiArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/contact"
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold px-7 py-3.5 rounded-xl transition text-sm backdrop-blur-md"
            >
              Contact City Office
            </a>
          </div>
        </div>

      </div>
    </div>
  )
}

export default About