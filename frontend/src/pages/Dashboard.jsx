import CreatPost from '@/components/CreatPost'
import DashSidebar from '@/components/DashSidebar'
import ManagAllUser from '@/components/ManagAllUser'
import ManagPost from '@/components/ManagPost'
import Setting from '@/components/Setting'
import SideBar from '@/components/SideBar'
import AdminChatManagement from '@/components/AdminChatManagement'
import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Profile from './Profile'
import CreatSectore from '@/components/CreatSectore'
import Storys from '@/components/Storys'

const Dashboard = () => {
    const location = useLocation()
    const [tab, setTab] = useState("")

    useEffect(() => {
        const urlParametr = new URLSearchParams(location.search)
        const paramsValue = urlParametr.get('tab');

        if (paramsValue) {
            setTab(paramsValue)
        } else {
            setTab('dash')
        }
    }, [location.search])

    return (
        <div className="h-screen w-full flex flex-col md:flex-row bg-slate-950 text-slate-100 overflow-hidden">
            {/* Sidebar Container - Fixed in place, sticky and non-moving */}
            <div className="w-full md:w-72 flex-shrink-0 h-full sticky top-0 z-30 overflow-y-auto">
                <SideBar />
            </div>

            {/* Conditional Tab Content - Scrollable Viewport */}
            <div className="flex-1 h-full overflow-y-auto p-6 relative">
                {tab === 'dash' && <DashSidebar />}
                {tab === 'create-post' && <CreatPost />}
                {tab === 'posts' && <ManagPost />}
                {tab === 'CreatSectore' && <CreatSectore />}
                {tab === 'users' && <ManagAllUser />}
                {tab === 'chat-admin' && <AdminChatManagement />}
                {tab === 'settings' && <Setting />}
                {tab === 'profile' && <Profile />}
                {tab === 'Storys' && <Storys />}
            </div>
        </div>
    )
}

export default Dashboard