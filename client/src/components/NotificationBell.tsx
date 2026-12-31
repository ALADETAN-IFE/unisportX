/**
 * @module components/NotificationBell
 * @description Header notification bell displaying unread count and notification dropdown.
 */
import React, { useEffect, useState } from 'react';
import {
  fetchNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from '../api/notificationApi';
import type { NotificationItem } from '../types/notification';

const NotificationBell: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotificationsApi()
      .then((data) => {
        setItems(data.notifications);
        setUnreadCount(data.unreadCount);
      })
      .catch(() => {});
  }, []);

  const handleMarkRead = async (id: string) => {
    await markNotificationReadApi(id);
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleMarkAll = async () => {
    await markAllNotificationsReadApi();
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative p-2 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white"
      >
        <span>Alerts</span>
        {unreadCount > 0 && (
          <span className="ml-1 px-1.5 py-0.5 text-xs bg-red-600 text-white rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Notifications list"
          className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 rounded-lg shadow-lg border dark:border-gray-700 p-3 z-50"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</span>
            {unreadCount > 0 && (
              <button type="button" onClick={handleMarkAll} className="text-xs text-blue-600 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="text-xs text-gray-500">No notifications yet.</p>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto">
              {items.map((n) => (
                <li
                  key={n._id}
                  onClick={() => !n.isRead && handleMarkRead(n._id)}
                  className={`p-2 rounded text-xs cursor-pointer ${
                    n.isRead ? 'text-gray-500' : 'bg-blue-50 dark:bg-blue-900/30 text-gray-900 dark:text-white font-medium'
                  }`}
                >
                  {n.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
