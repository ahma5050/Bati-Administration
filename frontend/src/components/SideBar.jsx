import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { HiOutlineRectangleStack } from 'react-icons/hi2';
import {
    HiChartPie,
    HiDocumentText,
    HiUsers,
    HiUser,
    HiCog,
    HiArrowRightOnRectangle,
    HiPencilSquare,
    HiBuildingOffice2,
    HiHome,
    HiChatBubbleLeftRight
} from 'react-icons/hi2';
import { IoCreateOutline } from 'react-icons/io5';
import { signOutSuccess } from '@/redux/user/userSlice';

const NAV_ITEMS = [
    { label: 'Portal Home', tab: 'home', icon: HiHome, roles: ['superadmin', 'admin', 'user'], isLink: true, href: '/' },
    { label: 'Dashboard', tab: 'dash', icon: HiChartPie, roles: ['superadmin', 'admin'] },
    { label: 'Create Bulletin', tab: 'create-post', icon: IoCreateOutline, roles: ['superadmin', 'admin'] },
    { label: 'Manage Bulletins', tab: 'posts', icon: HiDocumentText, roles: ['superadmin', 'admin'] },
    // Restricted strictly to Kentiba Super Admin:
    { label: '20 Sectors Registry', tab: 'CreatSectore', icon: HiBuildingOffice2, roles: ['superadmin'] },
    { label: 'Citizens & Roles', tab: 'users', icon: HiUsers, roles: ['superadmin'] },
    { label: 'Chat Management', tab: 'chat-admin', icon: HiChatBubbleLeftRight, roles: ['superadmin'] },
    { label: 'My Profile', tab: 'profile', icon: HiUser, roles: ['superadmin', 'admin', 'user'] },
    { label: 'Settings', tab: 'settings', icon: HiCog, roles: ['superadmin', 'admin', 'user'] },
    { label: 'Stories', tab: 'Storys', icon: HiOutlineRectangleStack, roles: ['superadmin', 'admin'] },
];

export default function SideBar() {
    const { currentUser } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const [tab, setTab] = useState('dash');

    useEffect(() => {
        const activeTab = new URLSearchParams(location.search).get('tab');
        if (activeTab) setTab(activeTab);
    }, [location.search]);

    const userRole = currentUser?.role || 'user';
    const userSector = currentUser?.sector || (userRole === 'superadmin' ? 'Kentiba Office' : 'Citizen');

    const handleSignOut = async () => {
        try {
            await fetch('/baseApi/UserRouter/logout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            });
        } catch (error) {
            console.warn('Backend logout failed or session already expired:', error);
        } finally {
            dispatch(signOutSuccess());
            navigate('/Login');
        }
    };

    return (
        <aside className="w-full md:w-72 bg-slate-950 border-r border-slate-800/80 min-h-screen p-5 text-slate-100 flex flex-col justify-between shadow-2xl">

            {/* Top Header / Portal Brand & System Status */}
            <div className="flex flex-col gap-5">
                <div className="px-3 py-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex flex-col gap-1.5 shadow-inner">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Bati Administration</span>
                        <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-black text-xs">
                            🏛️
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-white tracking-wide">Civic Portal Terminal</h2>
                            <p className="text-[10px] text-slate-400 font-mono">Official Municipal System</p>
                        </div>
                    </div>
                </div>

                <div className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {userRole === 'superadmin' ? 'Kentiba Executive Navigation' : userRole === 'admin' ? `${userSector} Terminal` : 'Citizen Navigation'}
                </div>

                {/* Dynamic Navigation Links */}
                <nav className="flex flex-col gap-1.5">
                    {NAV_ITEMS.filter((item) => item.roles.includes(userRole)).map((item) => {
                        const Icon = item.icon;
                        if (item.isLink) {
                            return (
                                <Link
                                    key={item.tab}
                                    to={item.href}
                                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent"
                                >
                                    <Icon className="w-5 h-5 flex-shrink-0 text-slate-400" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        }

                        const isActive = tab === item.tab;
                        return (
                            <Link
                                key={item.tab}
                                to={`/dashboard?tab=${item.tab}`}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-sm'
                                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
                                    }`}
                            >
                                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                                <span className="truncate">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Bottom Profile, Role, and Session Actions */}
            <div className="pt-4 border-t border-slate-800/80 flex flex-col gap-3">

                {/* User Info Card */}
                <div className="flex items-center gap-3 px-3 py-2.5 bg-slate-900/60 rounded-xl border border-slate-800/60">
                    {currentUser?.profilepic || currentUser?.profilePicture ? (
                        <img
                            src={
                                (currentUser.profilepic || currentUser.profilePicture).startsWith('/uploads')
                                    ? `http://localhost:5000${currentUser.profilepic || currentUser.profilePicture}`
                                    : (currentUser.profilepic || currentUser.profilePicture)
                            }
                            alt="Profile"
                            className="w-9 h-9 rounded-full object-cover border border-slate-700"
                        />
                    ) : (
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold text-indigo-300 border-2 border-indigo-500/40 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 shadow-md shadow-indigo-600/20 flex-shrink-0 uppercase tracking-widest ring-1 ring-white/10 select-none">
                            {currentUser?.userName
                                ? currentUser.userName.trim().charAt(0).toUpperCase()
                                : currentUser?.name
                                    ? currentUser.name.trim().charAt(0).toUpperCase()
                                    : 'U'}
                        </div>
                    )}
                    <div className="flex flex-col overflow-hidden">
                        <span className="text-xs font-semibold text-white truncate">
                            {currentUser?.userName || currentUser?.name || 'Bati Citizen'}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">
                            {currentUser?.email || 'citizen@bati.gov.et'}
                        </span>
                    </div>
                </div>

                {/* Professional Authority Level Box with Indigo Action Button */}
                <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800/80 flex items-center justify-between shadow-inner">
                    <div className="flex flex-col gap-0.5 overflow-hidden pr-1">
                        <span className="text-[9px] uppercase tracking-widest text-slate-500 font-bold">
                            Authority & Sector
                        </span>
                        <span className="text-xs font-bold text-indigo-400 leading-tight truncate">
                            {userRole === 'superadmin'
                                ? 'Kentiba (Super Admin)'
                                : userRole === 'admin'
                                    ? `Admin - ${userSector}`
                                    : 'Registered Citizen'}
                        </span>
                    </div>

                    <Link
                        to="/dashboard?tab=profile"
                        title="Edit Profile"
                        className="inline-flex items-center justify-center p-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/30 text-indigo-400 hover:text-white transition-all duration-200 shadow-sm active:scale-95 cursor-pointer flex-shrink-0"
                    >
                        <HiPencilSquare className="w-4 h-4" />
                    </Link>
                </div>

                {/* Sign Out Action Button */}
                <button
                    onClick={handleSignOut}
                    className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-red-950/30 border border-red-900/40 text-red-400 hover:bg-red-900/40 hover:text-red-300 text-xs font-medium transition cursor-pointer shadow-sm active:scale-95"
                >
                    <HiArrowRightOnRectangle className="w-4 h-4" />
                    <span>Sign Out</span>
                </button>

            </div>

        </aside>
    );
}