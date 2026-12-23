import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { LuBell, LuCheck } from 'react-icons/lu';
import { getNotifications, markAsRead } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { UnreadContext, isUnread, userIdOf } from '../context/UnreadContext';
import { EmptyState, Page, PageHeader, SkeletonList } from '../components/ui';
import { NOTIFICATION_ICONS } from '../components/categories';
import { formatDateTime } from '../utils/format';

const TYPES = ['Complaint', 'Event', 'Project', 'Announcement', 'General'];

const Notifications = () => {
  const { user } = useContext(AuthContext);
  const { unread, refreshUnread } = useContext(UnreadContext);
  const userId = userIdOf(user);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');

  useEffect(() => { loadNotifications(); }, []);

  const loadNotifications = async () => {
    try {
      const { data } = await getNotifications();
      setNotifications(data);
    } catch (error) {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markAsRead(id);
      loadNotifications();
      refreshUnread();
    } catch (error) {
      toast.error('Failed to mark as read');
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
              className={`btn btn-sm rounded-full ${filterType === type ? 'bg-ink-900 text-white' : 'btn-secondary'}`}
            >
              {type} <span className="opacity-70">{type === 'All' ? notifications.length : count(type)}</span>
            </button>
          ))}
        </div>
      )}

      {loading ? <SkeletonList /> : filtered.length ? (
        <ul className="card divide-y divide-ink-100 overflow-hidden">
          {filtered.map((notification) => {
            const Icon = NOTIFICATION_ICONS[notification.type] || LuBell;
            const fresh = isUnread(notification, userId);
            return (
              <li key={notification._id} className={`flex items-start gap-4 px-5 py-4 sm:px-6 ${fresh ? 'bg-neel-50/70' : ''}`}>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ${fresh ? 'bg-neel-600 text-white' : 'bg-ink-100 text-ink-500'}`}>
                  <Icon aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className={`font-sans text-[15px] ${fresh ? 'font-bold' : 'font-semibold text-ink-700'}`}>
                    {notification.title}{fresh && <span className="sr-only"> (unread)</span>}
                  </h2>
                  <p className="text-ink-600">{notification.message}</p>
                  <p className="mt-1 text-[13px] text-ink-500">{formatDateTime(notification.createdAt)}</p>
                </div>
                {fresh && (
                  <button type="button" onClick={() => handleMarkAsRead(notification._id)} className="btn btn-sm btn-secondary" aria-label={`Mark as read: ${notification.message}`}>
                    <LuCheck className="text-base" /><span className="hidden sm:inline">Mark as read</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={LuBell} title="No notifications yet">News about complaints, events and projects will arrive here.</EmptyState>
      )}
    </Page>
  );
};

export default Notifications;
