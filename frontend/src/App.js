import React, { lazy, Suspense, useContext, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, AuthContext } from './context/AuthContext';
import { UnreadProvider } from './context/UnreadContext';
import { BrandMark } from './components/Brand';
import Sidebar from './components/Sidebar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// The signed-in app loads separately so first-time visitors download less.
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Complaints = lazy(() => import('./pages/Complaints'));
const Projects = lazy(() => import('./pages/Projects'));
const Funds = lazy(() => import('./pages/Funds'));
const Events = lazy(() => import('./pages/Events'));
const Schemes = lazy(() => import('./pages/Schemes'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Profile = lazy(() => import('./pages/Profile'));

const Loading = ({ className = 'h-screen' }) => (
  <div className={`flex items-center justify-center ${className}`} role="status" aria-label="Loading">
    <BrandMark size={48} className="animate-pulse" />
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
      <div className={`transition-[padding] duration-300 ${isCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[264px]'}`}>
        <Suspense fallback={<Loading className="h-[70vh]" />}>
          <div key={pathname} className="animate-fade-in">
            <Outlet />
          </div>
        </Suspense>
      </div>
    </UnreadProvider>
  );
};

const App = () => (
  <AuthProvider>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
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
    <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
  </AuthProvider>
);

export default App;
