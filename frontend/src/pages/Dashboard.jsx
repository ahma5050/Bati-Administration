// import CreatPost from '@/components/CreatPost'
// import DashSidebar from '@/components/DashSidebar'
// import ManagAllUser from '@/components/ManagAllUser'
// import ManagPost from '@/components/ManagPost'
// import Setting from '@/components/Setting'
// import SideBar from '@/components/SideBar'
// import AdminChatManagement from '@/components/AdminChatManagement'
// import React, { useEffect, useState } from 'react'
// import { useLocation } from 'react-router-dom'
// import Profile from './Profile'
// import CreatSectore from '@/components/CreatSectore'
// import Storys from '@/components/Storys'

// const Dashboard = () => {
//     const location = useLocation()
//     const [tab, setTab] = useState("")

//     useEffect(() => {
//         const urlParametr = new URLSearchParams(location.search)
//         const paramsValue = urlParametr.get('tab');

//         if (paramsValue) {
//             setTab(paramsValue)
//         } else {
//             setTab('dash')
//         }
//     }, [location.search])

//     return (
//         <div className="h-screen w-full flex flex-col md:flex-row bg-slate-950 text-slate-100 overflow-hidden">
//             {/* Sidebar Container - Fixed in place, sticky and non-moving */}
//             <div className="w-full md:w-72 flex-shrink-0 h-full sticky top-0 z-30 overflow-y-auto">
//                 <SideBar />
//             </div>

//             {/* Conditional Tab Content - Scrollable Viewport */}
//             <div className="flex-1 h-full overflow-y-auto p-6 relative">
//                 {tab === 'dash' && <DashSidebar />}
//                 {tab === 'create-post' && <CreatPost />}
//                 {tab === 'posts' && <ManagPost />}
//                 {tab === 'CreatSectore' && <CreatSectore />}
//                 {tab === 'users' && <ManagAllUser />}
//                 {tab === 'chat-admin' && <AdminChatManagement />}
//                 {tab === 'settings' && <Setting />}
//                 {tab === 'profile' && <Profile />}
//                 {tab === 'Storys' && <Storys />}
//             </div>
//         </div>
//     )
// }

// export default Dashboard



import CreatPost from '@/components/CreatPost'
import DashSidebar from '@/components/DashSidebar'
import ManagAllUser from '@/components/ManagAllUser'
import ManagPost from '@/components/ManagPost'
import Setting from '@/components/Setting'
import SideBar from '@/components/SideBar'
import TicketCenter from '@/components/TicketCenter'
import SecurityAuditPanel from '@/components/SecurityAuditPanel'
import MSRIPanel from '@/components/MSRIPanel'
import { withRBAC } from '@/components/withRBAC'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import { HiBars3 } from 'react-icons/hi2'
import Profile from './Profile'
import CreatSectore from '@/components/CreatSectore'
import Storys from '@/components/Storys'
import BackButton from '@/components/BackButton'

const GuardedDash = withRBAC(DashSidebar, ['SUPER_ADMIN', 'SECTOR_ADMIN'])
const GuardedTickets = withRBAC(TicketCenter, ['SUPER_ADMIN', 'SECTOR_ADMIN'])
const GuardedMSRI = withRBAC(MSRIPanel, ['SUPER_ADMIN', 'SECTOR_ADMIN'])
const GuardedCreatePost = withRBAC(CreatPost, ['SUPER_ADMIN', 'SECTOR_ADMIN'])
const GuardedManagePost = withRBAC(ManagPost, ['SUPER_ADMIN', 'SECTOR_ADMIN'])
const GuardedManageSectors = withRBAC(CreatSectore, ['SUPER_ADMIN'])
const GuardedManageUsers = withRBAC(ManagAllUser, ['SUPER_ADMIN'])
const GuardedAuditPanel = withRBAC(SecurityAuditPanel, ['SUPER_ADMIN'])
const GuardedStories = withRBAC(Storys, ['SUPER_ADMIN', 'SECTOR_ADMIN'])
const GuardedSettings = withRBAC(Setting, ['SUPER_ADMIN', 'SECTOR_ADMIN'])

const Dashboard = () => {
    const location = useLocation()
    const { currentUser } = useSelector((state) => state.user)
    const isStandardUser = !currentUser || currentUser.role === 'user'
    const [tab, setTab] = useState(isStandardUser ? 'profile' : 'dash')
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

    useEffect(() => {
        const urlParametr = new URLSearchParams(location.search)
        const paramsValue = urlParametr.get('tab')

        if (isStandardUser) {
            setTab('profile')
        } else if (paramsValue) {
            setTab(paramsValue)
        } else {
            setTab('dash')
        }
        setIsMobileSidebarOpen(false)
    }, [location.search, isStandardUser])

    return (
        <div className="min-h-screen md:h-screen w-full flex flex-col md:flex-row bg-slate-950 text-slate-100 md:overflow-hidden">
            {/* Mobile Top Header Bar to Open Drawer */}
            <div className="md:hidden sticky top-0 z-30 bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
                <button
                    type="button"
                    onClick={() => setIsMobileSidebarOpen(true)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-200 hover:text-white cursor-pointer"
                >
                    <HiBars3 className="w-5 h-5 text-indigo-400" />
                    <span>Menu</span>
                </button>
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 truncate max-w-[160px]">
                    {tab}
                </span>
            </div>

            {/* Sidebar Drawer on Mobile, Fixed Docked Sidebar on Desktop */}
            <SideBar
                isOpen={isMobileSidebarOpen}
                onClose={() => setIsMobileSidebarOpen(false)}
            />

            {/* Conditional Tab Content - Scrollable Viewport */}
            <div className="flex-1 min-w-0 md:h-full overflow-y-auto overflow-x-hidden p-3 sm:p-6 relative">
                <div className="hidden sm:flex mb-4 items-center justify-between">
                    <BackButton fallbackTo="/" />
                </div>
                {tab === 'dash' && <GuardedDash />}
                {tab === 'tickets' && <GuardedTickets />}
                {tab === 'msri' && <GuardedMSRI />}
                {tab === 'create-post' && <GuardedCreatePost />}
                {tab === 'posts' && <GuardedManagePost />}
                {tab === 'CreatSectore' && <GuardedManageSectors />}
                {tab === 'users' && <GuardedManageUsers />}
                {tab === 'audit-logs' && <GuardedAuditPanel />}
                {tab === 'settings' && <GuardedSettings />}
                {tab === 'profile' && <Profile />}
                {tab === 'Storys' && <GuardedStories />}
            </div>
        </div>
    )
}

export default Dashboard