import React, { useState, useEffect, useContext } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'react-toastify';
import { LuBell, LuCheck } from 'react-icons/lu';
import { getNotifications, markAsRead } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { UnreadContext, isUnread, userIdOf } from '../context/UnreadContext';
import { Button, EmptyState, ErrorState, Page, PageHeader, Skeleton } from '../components/ui';
import { AnimatedItem, AnimatedList, DUR, GLIDE, LoadSwap, leave } from '../motion';
import { NOTIFICATION_ICONS } from '../components/categories';
import { formatDateTime, readableDates } from '../utils/format';

const TYPES = ['Complaint', 'Event', 'Project', 'Announcement', 'General'];

const NotificationSkeleton = () => (
  <div className="card divide-y divide-ink-100">
    {[1, 2, 3, 4].map((n) => (
      <div key={n} className="flex gap-4 px-5 py-4 sm:px-6">
        <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
        <div className="flex-1"><Skeleton className="mt-1 h-4 w-32" /><Skeleton className="mt-2.5 h-4 w-3/5" /><Skeleton className="mt-2.5 h-3.5 w-28" /></div>
      </div>
    ))}
  </div>
);

const Notifications = () => {
  const { user } = useContext(AuthContext);
  const { unread, refreshUnread } = useContext(UnreadContext);
  const userId = userIdOf(user);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filterType, setFilterType] = useState('All');

  useEffect(() => { loadNotifications(); }, []);

  const loadNotifications = async () => {
    try {
      const { data } = await getNotifications();
      setNotifications(data);
      setFailed(false);
    } catch (error) {
      toast.error('Failed to load notifications');
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const setRead = (id, read) => setNotifications((list) => list.map((notification) => (notification._id !== id ? notification : {
    ...notification,
    isRead: read ? [...(notification.isRead || []), userId] : (notification.isRead || []).filter((reader) => reader !== userId),
  })));

  const handleMarkAsRead = async (id) => {
    setRead(id, true);
    try {
      await markAsRead(id);
      loadNotifications();
      refreshUnread();
    } catch (error) {
      setRead(id, false);
      toast.error('Failed to mark as read. Please try again.');
    }
  };

  const count = (type) => notifications.filter((notification) => notification.type === type).length;
  const filters = ['All', ...TYPES.filter(count)];
  const filtered = notifications.filter(({ type }) => filterType === 'All' || type === filterType);

  return (
    <Page narrow>
      <PageHeader title="Notifications" description={unread ? `${unread} unread` : "You're all caught up."} />

      {filters.length > 2 && (
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {filters.map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={filterType === type}
              onClick={() => setFilterType(type)}
              className={`btn btn-sm btn-secondary relative !rounded-full ${filterType === type ? '!text-white' : ''}`}
            >
              {filterType === type && <motion.span layoutId="notification-filter" className="absolute -inset-px rounded-full bg-ink-900" transition={GLIDE} />}
              <span className="relative z-10">{type} <span className="ml-0.5 opacity-70">{type === 'All' ? notifications.length : count(type)}</span></span>
            </button>
          ))}
        </div>
      )}

      <LoadSwap loading={loading} skeleton={<NotificationSkeleton />}>
        {failed && !notifications.length ? <ErrorState what="notifications" onRetry={loadNotifications} /> : filtered.length ? (
          <AnimatedList as="ul" items={filtered} className="card divide-y divide-ink-100 overflow-hidden">
            {filtered.map((notification, index) => {
              const Icon = NOTIFICATION_ICONS[notification.type] || LuBell;
              const fresh = isUnread(notification, userId);
              return (
                <AnimatedItem as="li" key={notification._id} index={index} from={-18} className={`flex items-start px-5 py-4 transition-colors duration-300 sm:px-6 ${fresh ? 'bg-neel-50/70' : 'bg-white'}`}>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg transition-colors duration-300 ${fresh ? 'bg-neel-600 text-white' : 'bg-ink-100 text-ink-500'}`}>
                    <Icon aria-hidden="true" />
                  </span>
                  <div className="ml-4 min-w-0 flex-1">
                    <h2 className={`font-sans text-[15px] ${fresh ? 'font-bold' : 'font-semibold text-ink-700'}`}>
                      {notification.title}{fresh && <span className="sr-only"> (unread)</span>}
                    </h2>
                    <p className="text-ink-600">{readableDates(notification.message)}</p>
                    <p className="mt-1 text-[13px] text-ink-500">{formatDateTime(notification.createdAt)}</p>
                  </div>
                  <AnimatePresence initial={false}>
                    {fresh && (
                      <motion.span key="read" className="shrink-0 origin-right pl-4" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6, transition: leave(DUR.hover) }}>
                        <Button variant="secondary" size="sm" onClick={() => handleMarkAsRead(notification._id)} aria-label={`Mark as read: ${readableDates(notification.message)}`}>
                          <LuCheck className="text-base" /><span className="hidden sm:inline">Mark as read</span>
                        </Button>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </AnimatedItem>
              );
            })}
          </AnimatedList>
        ) : (
          <EmptyState art="notifications" title="No notifications yet">News about complaints, events and projects will arrive here.</EmptyState>
        )}
      </LoadSwap>
    </Page>
  );
};

export default Notifications;
