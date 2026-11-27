// import React from 'react'
// import { Route, Routes, Navigate } from 'react-router-dom'
// import Layout from './components/Layout'
// import Home from './pages/Home'
// import Service from './pages/service'
// import About from './pages/about'
// import Contact from './pages/contact'
// import Signup from './pages/signup'
// import Login from './pages/Login'
// import Dashboard from './pages/Dashboard'
// import AdminDashboard from './pages/admin/AdminDashboard'
// import SuperDashboard from './pages/superadmin/SuperDashboard'
// import MyFiles from './pages/Myfile'
// import Trash from './pages/Trash'
// import Shared from './pages/Shared'


// // Helper component to check authentication and role
// const ProtectedRoute = ({ children, allowedRoles }) => {
//   const storedUser = localStorage.getItem('user')
//   const user = storedUser && storedUser !== 'undefined' ? JSON.parse(storedUser) : null

//   // If not logged in, redirect to login
//   if (!user) {
//     return <Navigate to="/Login" replace />
//   }

//   // If roles are specified, check if user has permission
//   if (allowedRoles && !allowedRoles.includes(user.role)) {
//     return <Navigate to="/Dashboard" replace /> // Redirect unauthorized users to their standard dashboard
//   }

//   return children
// }

// const App = () => {
//   return (
//     <Routes>
//       {/* 1. Public pages inside Layout (Navbar & Footer) */}
//       <Route element={<Layout />}>
//         <Route path="/" element={<Home />} />
//         <Route path="/Service" element={<Service />} />
//         <Route path="/About" element={<About />} />
//         <Route path="/Contact" element={<Contact />} />
//         <Route path="/MyFiles" element={<MyFiles />} />
//         <Route path="/Trash" element={<Trash />} />
//         <Route path="/Shared" element={<Shared />} />

//       </Route>

//       {/* 2. Standalone Auth pages */}
//       <Route path="/Signup" element={<Signup />} />
//       <Route path="/Login" element={<Login />} />

//       {/* 3. Protected Dashboards with Role Checks */}
//       <Route 
//         path="/Dashboard" 
//         element={
//           <ProtectedRoute allowedRoles={['user', 'admin', 'superadmin']}>
//             <Dashboard />
//           </ProtectedRoute>
//         } 
//       />

//       <Route 
//         path="/AdminDashboard" 
//         element={
//           <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
//             <AdminDashboard />
//           </ProtectedRoute>
//         } 
//       />

//       <Route 
//         path="/SuperDashboard" 
//         element={
//           <ProtectedRoute allowedRoles={['superadmin']}>
//             <SuperDashboard />
//           </ProtectedRoute>
//         } 
//       />
//     </Routes>
//   )
// }

// export default App


import React from 'react'
import Layout from './components/Layout'
import Home from './pages/Home'
import Service from './pages/service'
import About from './pages/about'
import Contact from './pages/contact'
import Signup from './pages/signup'
import Login from './pages/Login'
import { Route, Routes } from 'react-router-dom'
import Profile from './pages/Profile'
import ForgotPassword from './components/ForgotPassword'
import ResetPassword from './components/ResetPassword'
import Dashboard from './pages/Dashboard'
import ChatPage from '@/pages/ChatPage'; // adjust path to match your project

// component never have route or url and never be called in app.jsx the only called or prop in needed page



const App = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path='/' element={<Home />} />
        <Route path='/Service' element={<Service />} />
        <Route path='/About' element={<About />} />
        <Route path='/Contact' element={<Contact />} />

      </Route>
      <Route path='/Signup' element={<Signup />} />
      <Route path='/Login' element={<Login />} />
      <Route path='/Profile' element={<Profile />} />
      <Route path='/ForgotPassword' element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/Dashboard" element={<Dashboard />} />
      <Route path="/chat" element={<ChatPage />} />
      <Route path="/chat/:conversationId" element={<ChatPage />} />
    </Routes>
  )
}

export default App
/*
 when one of the route called  it like Home, serice,
  about, contact first the groung or the base rout run or called
  which is  <Route element={<Layout />}> after Layout display 
 nav, and footer in top and botem permantly ant middle or main the chailed  like 
 Home, serice, about, contact, will be display in plce of outlet 
*/