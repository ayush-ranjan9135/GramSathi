import React, { lazy, Suspense, useContext, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ToastContainer, cssTransition } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, AuthContext } from './context/AuthContext';
import { UnreadProvider } from './context/UnreadContext';
import { PageTransition } from './motion';
import { AuthLayout } from './components/AuthShell';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// The landing page and its effects load separately so they never slow the app down, and the other way round.
const loadLanding = () => import('./pages/Landing');
if (window.location.pathname === '/') loadLanding();
const Landing = lazy(loadLanding);
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Complaints = lazy(() => import('./pages/Complaints'));
const Projects = lazy(() => import('./pages/Projects'));
const Funds = lazy(() => import('./pages/Funds'));
const Events = lazy(() => import('./pages/Events'));
const Schemes = lazy(() => import('./pages/Schemes'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Profile = lazy(() => import('./pages/Profile'));

const Toast = cssTransition({ enter: 'toast-in', exit: 'toast-out', collapseDuration: 200 });

/** Pending, in progress, resolved: the same three colours a complaint goes through. */
const Loading = ({ className = 'h-screen' }) => (
  <div className={`flex items-center justify-center gap-2 ${className}`} role="status" aria-label="Loading">
    {['bg-sarson-400', 'bg-neel-500', 'bg-dhaan-500'].map((tone, index) => (
      <span key={tone} className={`h-3 w-3 animate-stage rounded-full ${tone}`} style={{ animationDelay: `${index * 160}ms` }} />
    ))}
  </div>
);

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
};

const GuestOnly = () => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <Loading />;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
};

const AppLayout = () => {
  const { user, loading } = useContext(AuthContext);
  const { pathname } = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <UnreadProvider>
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />
      <div className={`transition-[padding] duration-300 ease-enter ${isCollapsed ? 'delay-75 lg:pl-[68px]' : 'lg:pl-[264px]'}`}>
        <Suspense fallback={<Loading className="h-[70vh]" />}>
          <PageTransition key={pathname}><Outlet /></PageTransition>
        </Suspense>
      </div>
    </UnreadProvider>
  );
};

const App = () => (
  <MotionConfig reducedMotion="user">
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ScrollToTop />
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/" element={<Suspense fallback={<div className="min-h-screen bg-neel-50" />}><Landing /></Suspense>} />
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
            </Route>
          </Route>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/complaints" element={<Complaints />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/funds" element={<Funds />} />
            <Route path="/events" element={<Events />} />
            <Route path="/schemes" element={<Schemes />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} transition={Toast} />
    </AuthProvider>
  </MotionConfig>
);

export default App;
