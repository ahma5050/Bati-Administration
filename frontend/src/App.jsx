import { Component, Suspense, lazy } from 'react';
import { Route, Routes, Navigate, Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from './components/Layout';
import ScrollLockManager from './components/ScrollLockManager';
import OfflineBanner from './components/OfflineBanner';

const lazyWithRetry = (importer) =>
  lazy(async () => {
    try {
      return await importer();
    } catch (error) {
      if (typeof window !== 'undefined') {
        const retryKey = 'bati_chunk_reload_attempted';
        const alreadyRetried = sessionStorage.getItem(retryKey) === '1';
        if (!alreadyRetried) {
          sessionStorage.setItem(retryKey, '1');
          window.location.reload();
          return new Promise(() => {});
        }
        sessionStorage.removeItem(retryKey);
      }
      throw error;
    }
  });

const Home = lazyWithRetry(() => import('./pages/Home'));
const BatiCity = lazyWithRetry(() => import('./pages/BatiCity'));
const Service = lazyWithRetry(() => import('./pages/Service'));
const About = lazyWithRetry(() => import('./pages/About'));
const Contact = lazyWithRetry(() => import('./pages/Contact'));
const Signup = lazyWithRetry(() => import('./pages/Signup'));
const Login = lazyWithRetry(() => import('./pages/Login'));
const Profile = lazyWithRetry(() => import('./pages/Profile'));
const ForgotPassword = lazyWithRetry(() => import('./components/ForgotPassword'));
const ResetPassword = lazyWithRetry(() => import('./components/ResetPassword'));
const Dashboard = lazyWithRetry(() => import('./pages/Dashboard'));
const TicketCenter = lazyWithRetry(() => import('./components/TicketCenter'));

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error, info) {
    console.error('Portal ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4 shadow-2xl">
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">Portal Update or Load Error</h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {this.state.errorMessage || 'A page module failed to load. Refreshing usually resolves this after a new deployment.'}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
              >
                Reload Portal
              </button>
              <a
                href="/"
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useSelector((state) => state.user);
  if (!currentUser) {
    return <Navigate to="/Login" replace />;
  }
  return children;
};

const SharedPostRedirect = () => {
  const { postId } = useParams();
  return <Navigate to={postId ? `/?post=${encodeURIComponent(postId)}` : '/'} replace />;
};

const NotFoundPage = () => (
  <div className="min-h-[65vh] w-full flex items-center justify-center p-6">
    <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4 shadow-xl">
      <p className="text-xs font-mono uppercase tracking-widest text-indigo-500 font-bold">Error 404</p>
      <h1 className="text-2xl font-black text-slate-900 dark:text-white">Page Not Found</h1>
      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        The requested Bati City Administration portal page does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
      >
        Return to Civic Feed
      </Link>
    </div>
  </div>
);

const RouteFallback = () => (
  <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-8">
    <div className="w-7 h-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

const App = () => {
  return (
    <AppErrorBoundary>
      <ScrollLockManager />
      <OfflineBanner />
      <Suspense fallback={<RouteFallback />}>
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
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="/Signup" element={<Signup />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/Login" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/Profile"
            element={
              <ProtectedRoute>
                <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-4 sm:p-8">
                  <Profile />
                </div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-4 sm:p-8">
                  <Profile />
                </div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/ForgotPassword"
            element={
              <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-10 flex items-center justify-center">
                <ForgotPassword />
              </div>
            }
          />
          <Route
            path="/reset-password/:token"
            element={
              <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-10 flex items-center justify-center">
                <ResetPassword />
              </div>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tickets"
            element={
              <ProtectedRoute>
                <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-4 sm:p-8">
                  <TicketCenter />
                </div>
              </ProtectedRoute>
            }
          />
          <Route path="/chat" element={<Navigate to="/dashboard?tab=tickets" replace />} />
          <Route path="/chat/:conversationId" element={<Navigate to="/dashboard?tab=tickets" replace />} />
          <Route path="/post/:postId" element={<SharedPostRedirect />} />
          <Route path="/posts/:postId" element={<SharedPostRedirect />} />
        </Routes>
      </Suspense>
    </AppErrorBoundary>
  );
};

export default App;
