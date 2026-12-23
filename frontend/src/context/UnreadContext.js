import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getNotifications } from '../services/api';
import { AuthContext } from './AuthContext';

export const UnreadContext = createContext({ unread: 0, refreshUnread: () => {} });

/** The API returns `id` after login and `_id` from the profile endpoint. */
export const userIdOf = (user) => user?._id || user?.id;

export const isUnread = (notification, userId) => !(notification.isRead || []).includes(userId);

export const UnreadProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const userId = userIdOf(user);
  const [unread, setUnread] = useState(0);

  const refreshUnread = useCallback(async () => {
    try {
      const { data } = await getNotifications();
      setUnread(data.filter((notification) => isUnread(notification, userId)).length);
    } catch (error) {
      // The badge is optional; the Notifications page reports its own load errors.
      setUnread(0);
    }
  }, [userId]);

  useEffect(() => { refreshUnread(); }, [refreshUnread]);

  const value = useMemo(() => ({ unread, refreshUnread }), [unread, refreshUnread]);
  return <UnreadContext.Provider value={value}>{children}</UnreadContext.Provider>;
};
