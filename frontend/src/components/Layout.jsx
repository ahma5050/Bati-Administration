import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

const Layout = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [showReconnected, setShowReconnected] = useState(false)

  useEffect(() => {
    let timerId = null
    const handleOffline = () => {
      setShowReconnected(false)
      setIsOnline(false)
    }
    const handleOnline = () => {
      setIsOnline(true)
      setShowReconnected(true)
      if (timerId) clearTimeout(timerId)
      timerId = setTimeout(() => setShowReconnected(false), 3500)
    }

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)
    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
      if (timerId) clearTimeout(timerId)
    }
  }, [])

  return (
    <div className="min-h-screen w-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Permanent Header */}
      <Navbar />

      {/* Live Network Connectivity Banner for Production Reliability */}
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="w-full bg-amber-600 text-white text-xs font-bold text-center px-3 py-1.5 shadow-md z-30"
        >
          You are currently offline. Some live updates and downloads may be unavailable until your connection returns.
        </div>
      )}
      {isOnline && showReconnected && (
        <div
          role="status"
          aria-live="polite"
          className="w-full bg-emerald-600 text-white text-xs font-bold text-center px-3 py-1.5 shadow-md z-30"
        >
          Connection restored — you are back online.
        </div>
      )}

      {/* Dynamic Page Content */}
      <main className="flex-1 min-w-0 w-full">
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




  
