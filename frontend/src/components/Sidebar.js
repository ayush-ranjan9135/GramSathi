import React, { useContext, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  LuBell, LuCalendarDays, LuHardHat, LuIndianRupee, LuLayoutDashboard, LuLogOut, LuMegaphone, LuMenu,
  LuPanelLeftClose, LuPanelLeftOpen, LuScrollText, LuUser, LuX,
} from 'react-icons/lu';
import { AuthContext } from '../context/AuthContext';
import { UnreadContext } from '../context/UnreadContext';
import { ROLE_LABELS } from '../utils/format';
import Brand from './Brand';
import { GLIDE, PopBadge, enter, leave } from '../motion';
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
  // Closing: words fade first, then the width follows. Opening: the width leads and the words come in after.
  const words = `whitespace-nowrap transition-opacity duration-press ${mini ? 'lg:opacity-0' : 'delay-150'}`;
  const pace = `duration-300 ease-enter ${mini ? 'delay-75' : ''}`;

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
          {unread > 0 && <PopBadge value={unread} className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-laal-500" />}
        </Link>
      </div>

      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-neel-950/50 lg:hidden"
            onClick={() => setIsMobileOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: enter() }}
            exit={{ opacity: 0, transition: leave() }}
          />
        )}
      </AnimatePresence>

      <motion.aside
        layoutRoot
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col overflow-hidden border-r border-ink-200 bg-white transition-[transform,width,visibility] lg:visible lg:translate-x-0
          ${pace} ${mini ? 'lg:w-[68px]' : ''} ${isMobileOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}
      >
        <div className="relative flex h-[72px] shrink-0 items-center pl-4">
          <Link to="/dashboard" aria-label="GramSathi dashboard" className="rounded-lg"><Brand wordClass={words} /></Link>
          <button
            type="button"
            className={`icon-btn absolute right-3 hidden bg-white lg:inline-flex ${mini ? 'invisible opacity-0' : ''}`}
            onClick={() => setIsCollapsed(true)}
            aria-label="Collapse sidebar"
          >
            <LuPanelLeftClose className="text-xl" />
          </button>
          <button type="button" className="icon-btn absolute right-3 lg:hidden" onClick={() => setIsMobileOpen(false)} aria-label="Close menu">
            <LuX className="text-xl" />
          </button>
        </div>

        <motion.nav layoutScroll className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2" aria-label="Main">
          <div className={`hidden overflow-hidden transition-[height,opacity,visibility] lg:block ${pace} ${mini ? 'h-12 opacity-100' : 'invisible h-0 opacity-0'}`}>
            <button type="button" className="icon-btn ml-0.5" onClick={() => setIsCollapsed(false)} aria-label="Expand sidebar">
              <LuPanelLeftOpen className="text-xl" />
            </button>
          </div>
          {SECTIONS.map(({ title, items }) => {
            const visible = items.filter(({ roles }) => !roles || roles.includes(user?.role));
            if (!visible.length) return null;
            return (
              <div key={title || 'top'} className={title ? 'mt-6' : ''}>
                {title && <p className={`mb-1.5 px-3 text-[13px] font-medium text-ink-500 ${words}`}>{title}</p>}
                <ul className="space-y-0.5">
                  {visible.map(({ path, icon: Icon, label, unread: showsUnread }) => (
                    <li key={path}>
                      <NavLink
                        to={path}
                        title={mini ? label : undefined}
                        className={({ isActive }) => `group relative flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-semibold transition-colors duration-hover ${
                          isActive ? 'text-white' : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 active:bg-ink-200'
                        }`}
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && <motion.span layoutId="sidebar-highlight" className="absolute inset-0 rounded-lg bg-neel-600" transition={GLIDE} />}
                            <Icon className="relative z-10 shrink-0 text-xl" aria-hidden="true" />
                            <span className={`relative z-10 flex-1 ${words}`}>{label}</span>
                            {showsUnread && unread > 0 && (
                              <>
                                <span className={`relative z-10 ${words}`}>
                                  <PopBadge value={unread} className="block min-w-[24px] rounded-full bg-laal-500 px-1.5 py-1 text-center text-xs leading-none text-white" aria-label={`${unread} unread`}>{unread}</PopBadge>
                                </span>
                                <span className={`absolute left-6 top-2 z-10 hidden h-2.5 w-2.5 rounded-full border-2 border-white bg-laal-500 transition-opacity duration-hover lg:block ${mini ? 'delay-150' : 'opacity-0'}`} aria-hidden="true" />
                              </>
                            )}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </motion.nav>

        <div className={`relative shrink-0 border-t border-ink-200 transition-[height] ${pace} ${mini ? 'lg:h-[112px]' : ''} h-[65px]`}>
          <div className="absolute left-3.5 right-16 top-3 flex items-center gap-3">
            <Avatar user={user} />
            <div className={`min-w-0 flex-1 leading-tight ${words}`}>
              <p className="truncate text-sm font-bold">{user?.name}</p>
              <p className="mt-0.5 text-[13px] text-ink-500">{ROLE_LABELS[user?.role] || user?.role}</p>
            </div>
          </div>
          <button type="button" onClick={() => setConfirmingLogout(true)} className="icon-btn absolute bottom-3 right-3.5 hover:!bg-laal-50 hover:!text-laal-600" aria-label="Log out" title="Log out">
            <LuLogOut className="text-xl" />
          </button>
        </div>
      </motion.aside>

      <AnimatePresence>
        {confirmingLogout && (
          <ConfirmDialog title="Log out?" confirmLabel="Log out" onConfirm={confirmLogout} onCancel={() => setConfirmingLogout(false)}>
            You'll need your email or phone number and password to log back in.
          </ConfirmDialog>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
