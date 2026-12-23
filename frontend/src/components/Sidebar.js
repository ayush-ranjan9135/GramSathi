import React, { useContext, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LuBell, LuCalendarDays, LuHardHat, LuIndianRupee, LuLayoutDashboard, LuLogOut, LuMegaphone, LuMenu,
  LuPanelLeftClose, LuPanelLeftOpen, LuScrollText, LuUser, LuX,
} from 'react-icons/lu';
import { AuthContext } from '../context/AuthContext';
import { UnreadContext } from '../context/UnreadContext';
import { ROLE_LABELS } from '../utils/format';
import Brand from './Brand';
import { ConfirmDialog } from './ui';

const ADMIN = ['admin', 'superadmin'];

const SECTIONS = [
  { items: [{ path: '/dashboard', icon: LuLayoutDashboard, label: 'Dashboard' }] },
  {
    title: 'Panchayat work',
    items: [
      { path: '/complaints', icon: LuMegaphone, label: 'Complaints' },
      { path: '/projects', icon: LuHardHat, label: 'Projects', roles: ADMIN },
      { path: '/funds', icon: LuIndianRupee, label: 'Funds', roles: ADMIN },
    ],
  },
  {
    title: 'Community',
    items: [
      { path: '/events', icon: LuCalendarDays, label: 'Events' },
      { path: '/schemes', icon: LuScrollText, label: 'Schemes' },
    ],
  },
  {
    title: 'You',
    items: [
      { path: '/notifications', icon: LuBell, label: 'Notifications', unread: true },
      { path: '/profile', icon: LuUser, label: 'Profile' },
    ],
  },
];

export const Avatar = ({ user, className = 'h-10 w-10 text-sm' }) => (
  <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-neel-100 font-bold text-neel-700 ${className}`}>
    {user?.profilePic
      ? <img src={user.profilePic} alt="" className="h-full w-full object-cover" />
      : (user?.name || '?').trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()}
  </span>
);

const Sidebar = ({ isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }) => {
  const { user, logout } = useContext(AuthContext);
  const { unread } = useContext(UnreadContext);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const mini = isCollapsed && !isMobileOpen;

  useEffect(() => { setIsMobileOpen(false); }, [pathname, setIsMobileOpen]);

  useEffect(() => {
    if (!isMobileOpen) return undefined;
    const onKeyDown = (e) => e.key === 'Escape' && setIsMobileOpen(false);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileOpen, setIsMobileOpen]);

  const confirmLogout = () => {
    setConfirmingLogout(false);
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Phone and tablet top bar */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink-200 bg-white/95 px-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <button type="button" className="icon-btn" onClick={() => setIsMobileOpen(true)} aria-label="Open menu" aria-expanded={isMobileOpen}>
            <LuMenu className="text-xl" />
          </button>
          <Link to="/dashboard" aria-label="GramSathi dashboard"><Brand size={30} /></Link>
        </div>
        <Link to="/notifications" className="icon-btn relative" aria-label={`Notifications, ${unread} unread`}>
          <LuBell className="text-xl" />
          {unread > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-laal-500" />}
        </Link>
      </div>

      {isMobileOpen && (
        <div className="fixed inset-0 z-40 animate-fade-in bg-neel-950/50 lg:hidden" onClick={() => setIsMobileOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-ink-200 bg-white transition-[transform,width,visibility] duration-300 lg:visible lg:translate-x-0
          ${mini ? 'lg:w-[76px]' : ''} ${isMobileOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}
      >
        <div className={`flex h-[72px] items-center ${mini ? 'justify-center' : 'justify-between pl-5 pr-3'}`}>
          <Link to="/dashboard" aria-label="GramSathi dashboard"><Brand compact={mini} /></Link>
          {!mini && (
            <>
              <button type="button" className="icon-btn hidden lg:inline-flex" onClick={() => setIsCollapsed(true)} aria-label="Collapse sidebar">
                <LuPanelLeftClose className="text-xl" />
              </button>
              <button type="button" className="icon-btn lg:hidden" onClick={() => setIsMobileOpen(false)} aria-label="Close menu">
                <LuX className="text-xl" />
              </button>
            </>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Main">
          {mini && (
            <button type="button" className="icon-btn mx-auto mb-2 flex" onClick={() => setIsCollapsed(false)} aria-label="Expand sidebar">
              <LuPanelLeftOpen className="text-xl" />
            </button>
          )}
          {SECTIONS.map(({ title, items }) => {
            const visible = items.filter(({ roles }) => !roles || roles.includes(user?.role));
            if (!visible.length) return null;
            return (
              <div key={title || 'top'} className={title ? 'mt-6' : ''}>
                {title && !mini && <p className="mb-1.5 px-3 text-[13px] font-medium text-ink-500">{title}</p>}
                <ul className="space-y-0.5">
                  {visible.map(({ path, icon: Icon, label, unread: showsUnread }) => (
                    <li key={path}>
                      <NavLink
                        to={path}
                        title={mini ? label : undefined}
                        aria-label={mini ? label : undefined}
                        className={({ isActive }) => `relative flex h-11 items-center gap-3 rounded-lg text-[15px] font-semibold transition-colors ${
                          mini ? 'justify-center' : 'px-3'
                        } ${isActive ? 'bg-neel-600 text-white' : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900'}`}
                      >
                        <Icon className="shrink-0 text-xl" aria-hidden="true" />
                        {!mini && <span className="flex-1">{label}</span>}
                        {showsUnread && unread > 0 && (mini
                          ? <span className="absolute right-2.5 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-laal-500" />
                          : <span className="min-w-[24px] rounded-full bg-laal-500 px-1.5 py-1 text-center text-xs leading-none text-white" aria-label={`${unread} unread`}>{unread}</span>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className={`flex items-center gap-3 border-t border-ink-200 p-3 ${mini ? 'flex-col' : ''}`}>
          <Avatar user={user} />
          {!mini && (
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-bold">{user?.name}</p>
              <p className="mt-0.5 text-[13px] text-ink-500">{ROLE_LABELS[user?.role] || user?.role}</p>
            </div>
          )}
          <button type="button" onClick={() => setConfirmingLogout(true)} className="icon-btn hover:!bg-laal-50 hover:!text-laal-600" aria-label="Log out" title="Log out">
            <LuLogOut className="text-xl" />
          </button>
        </div>
      </aside>

      {confirmingLogout && (
        <ConfirmDialog title="Log out?" confirmLabel="Log out" onConfirm={confirmLogout} onCancel={() => setConfirmingLogout(false)}>
          You'll need your email or phone number and password to log back in.
        </ConfirmDialog>
      )}
    </>
  );
};

export default Sidebar;
