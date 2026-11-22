import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { signOutSuccess } from '@/redux/user/userSlice';
import {
  HiUser,
  HiChartPie,
  HiLogout,
  HiShieldCheck,
  HiChevronRight,
  HiFolder
} from 'react-icons/hi';
import { HiBuildingLibrary } from "react-icons/hi2"; // or HiShieldCheck / HiSparkles / HiAcademicCap

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentUser } = useSelector((state) => state.user);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const userRole = currentUser?.role || currentUser?.roles || 'user';

  const handleSignOut = async () => {
    try {
      // 1. Ask backend to clear the HTTP-only cookie
      await fetch('/baseApi/UserRouter/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Sends HTTP-only cookies to backend
      });
    } catch (error) {
      // Server down, offline, or session already expired
      console.warn('Backend logout failed or session already expired:', error);
    } finally {
      // 2. ALWAYS clear Redux state and local persistent storage
      dispatch(signOutSuccess());

      // 3. ALWAYS redirect to the login page
      navigate('/Login');
    }
  };
  return (
    <nav className="w-full bg-slate-950 border-b border-slate-800/80 text-slate-100 sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex justify-between items-center">

        {/* LOGO */}


        <Link to="/" className="group text-xl font-bold tracking-tight text-white flex items-center gap-3 flex-shrink-0">
          {/* Icon Container with Subtle Glow & Gradient Background */}
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 via-indigo-600/30 to-indigo-950 border border-amber-500/30 shadow-lg shadow-indigo-950/50 group-hover:border-amber-400/50 transition-all duration-300">
            <div className="absolute inset-0 bg-amber-400/10 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
            <HiBuildingLibrary className="w-5 h-5 text-amber-400 relative z-10 transform group-hover:scale-105 transition-transform" />
          </div>

          {/* Typography & Subtitle */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-wide text-white leading-tight">
                BATI<span className="text-amber-400">CITY</span>
              </span>
              <span className="px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-md uppercase">
                Gov
              </span>
            </div>
            <span className="text-[10px] font-semibold text-indigo-300/80 uppercase tracking-widest leading-none mt-0.5">
              Official Municipal Portal
            </span>
          </div>
        </Link>

        {/* DESKTOP PUBLIC NAVIGATION */}
        <div className="hidden md:flex items-center space-x-8 text-xs font-medium tracking-wide">
          <Link to="/" className="text-slate-300 hover:text-indigo-400 transition">Home</Link>
          <Link to="/Service" className="text-slate-300 hover:text-indigo-400 transition">Services</Link>
          <Link to="/About" className="text-slate-300 hover:text-indigo-400 transition">About</Link>
          <Link to="/Contact" className="text-slate-300 hover:text-indigo-400 transition">Contact</Link>
        </div>

        {/* USER PROFILE DROPDOWN */}
        <div className="flex items-center gap-3 sm:gap-4">
          {currentUser ? (
            <div className="relative" ref={dropdownRef}>

              {/* Profile Avatar Trigger Button */}
              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="flex items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500/80 focus:ring-offset-2 focus:ring-offset-slate-950 transition cursor-pointer"
              >
                {currentUser.profilepic ? (
                  <img
                    src={
                      currentUser.profilepic?.startsWith('/uploads')
                        ? `http://localhost:5000${currentUser.profilepic}`
                        : currentUser.profilepic
                    }
                    alt={currentUser.userName || 'Profile'}
                    className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500/50 shadow-md shadow-indigo-600/20 hover:border-indigo-400 transition"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-indigo-300 border-2 border-indigo-500/50 shadow-md shadow-indigo-600/20 bg-slate-900">
                    {currentUser.userName ? currentUser.userName.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
              </button>

              {/* NON-DUPLICATED ACCESSIBLE DROPDOWN MENU */}
              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl py-2 z-50 text-sm overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">

                  {/* SECTION 1: User Identity & Authority Badge */}
                  <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800/80 flex items-center gap-3">
                    {currentUser.profilepic ? (
                      <img
                        src={
                          currentUser.profilepic.startsWith('/uploads')
                            ? `http://localhost:5000${currentUser.profilepic}`
                            : currentUser.profilepic
                        }
                        alt="User Avatar"
                        className="w-11 h-11 rounded-full object-cover border-2 border-indigo-500/40 shadow-md shadow-indigo-600/20 flex-shrink-0 transition-transform duration-200 hover:scale-105"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-extrabold text-indigo-300 border-2 border-indigo-500/40 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 shadow-md shadow-indigo-600/20 flex-shrink-0 uppercase tracking-widest ring-1 ring-white/10 select-none">
                        {currentUser.userName
                          ? currentUser.userName.trim().charAt(0).toUpperCase()
                          : currentUser.name
                            ? currentUser.name.trim().charAt(0).toUpperCase()
                            : 'U'}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="font-semibold text-white truncate text-xs">
                        {currentUser.userName || currentUser.name || 'Bati Citizen'}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate mt-0.5">
                        {currentUser.email || 'user@example.com'}
                      </span>

                      {/* Municipal Authority Badge */}
                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-600/20 border border-indigo-500/30 w-fit">
                        <HiShieldCheck className="w-3 h-3 text-indigo-400" />
                        <span className="text-[9px] font-bold text-indigo-300 capitalize tracking-wider">
                          {userRole === 'superadmin' ? 'Kentiba (Super)' : userRole === 'admin' ? 'Sector Admin' : 'Citizen'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: Standard Account Items */}
                  <ul className="py-1.5 px-1.5 flex flex-col gap-0.5">

                    {/* Access Administrative Panel (Direct shortcut to Dashboard workspace) */}
                    {(userRole === 'superadmin' || userRole === 'admin') && (
                      <li>
                        <Link
                          to="/Dashboard?tab=dash"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl text-indigo-300 bg-indigo-600/10 hover:bg-indigo-600 hover:text-white transition group border border-indigo-500/20"
                        >
                          <div className="flex items-center gap-2.5">
                            <HiChartPie className="w-4 h-4 text-indigo-400 group-hover:text-white" />
                            <span className="text-xs font-semibold">Admin Console</span>
                          </div>
                          <HiChevronRight className="w-3.5 h-3.5 text-indigo-400 group-hover:text-white transition" />
                        </Link>
                      </li>
                    )}

                    {/* Personal Account Profile */}
                    <li>
                      <Link
                        to="/Profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:bg-slate-800/80 hover:text-white transition group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="p-1.5 rounded-lg bg-slate-800/80 text-slate-400 group-hover:bg-indigo-600/20 group-hover:text-indigo-400 transition">
                            <HiUser className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-medium">My Profile</span>
                        </div>
                        <HiChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition" />
                      </Link>
                    </li>
                  </ul>

                  {/* SECTION 3: Sign Out Action */}
                  <div className="border-t border-slate-800/80 pt-1.5 px-1.5 mt-1">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition font-medium text-xs group cursor-pointer"
                    >
                      <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 group-hover:bg-rose-500/20 transition">
                        <HiLogout className="w-4 h-4" />
                      </div>
                      <span>Sign Out</span>
                    </button>
                  </div>

                </div>
              )}
            </div>
          ) : (
            <Link
              to="/Signup"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded-xl font-medium shadow-lg shadow-indigo-600/30 transition active:scale-95"
            >
              Signup
            </Link>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-slate-400 hover:text-white focus:outline-none rounded-lg hover:bg-slate-900 transition"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

      </div>

      {/* MOBILE NAVIGATION MENU */}
      {isMenuOpen && (
        <div className="md:hidden bg-slate-950 border-b border-slate-800/80 px-4 pt-2 pb-4 space-y-2 flex flex-col text-xs font-medium">
          <Link to="/" onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-indigo-400 py-2 transition">Home</Link>
          <Link to="/Service" onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-indigo-400 py-2 transition">Services</Link>
          <Link to="/About" onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-indigo-400 py-2 transition">About</Link>
          <Link to="/Contact" onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-indigo-400 py-2 transition">Contact</Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;






