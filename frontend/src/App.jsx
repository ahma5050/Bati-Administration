import { Route, Routes, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import BatiCity from './pages/BatiCity';
import Service from './pages/Service';
import About from './pages/About';
import Contact from './pages/Contact';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Profile from './pages/Profile';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import Dashboard from './pages/Dashboard';
import TicketCenter from './components/TicketCenter';

const App = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/Bati" element={<BatiCity />} />
        <Route path="/bati" element={<BatiCity />} />
        <Route path="/Service" element={<Service />} />
        <Route path="/service" element={<Service />} />
        <Route path="/services" element={<Service />} />
        <Route path="/About" element={<About />} />
        <Route path="/about" element={<About />} />
        <Route path="/Contact" element={<Contact />} />
        <Route path="/contact" element={<Contact />} />
      </Route>
      <Route path="/Signup" element={<Signup />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/Login" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/Profile"
        element={
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8">
            <Profile />
          </div>
        }
      />
      <Route
        path="/profile"
        element={
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8">
            <Profile />
          </div>
        }
      />
      <Route path="/ForgotPassword" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/Dashboard" element={<Dashboard />} />
      <Route
        path="/tickets"
        element={
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8">
            <TicketCenter />
          </div>
        }
      />
      <Route path="/chat" element={<Navigate to="/dashboard?tab=tickets" replace />} />
      <Route path="/chat/:conversationId" element={<Navigate to="/dashboard?tab=tickets" replace />} />
    </Routes>
  );
};

export default App;
