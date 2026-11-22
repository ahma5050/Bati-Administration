import React from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100"> 
      {/* Permanent Header */}
      <Navbar />

      {/* Dynamic Page Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Permanent Footer */}
      <Footer />
    </div>
  )
}

export default Layout
/*
if we use div in the place of <main>
 here SEO (Search Engine Optimization): Search engine 
 crawlers (like Google) look for semantic tags like 
 <header>, <nav>, <main>, and <footer> to understand 
  the structure of your website and what content is most important.*/




  
