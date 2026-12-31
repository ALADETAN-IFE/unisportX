/**
 * @module api/notificationApi
 * @description API helpers for fetching and acknowledging user notifications.
 */
import customAxios from './axiosInstance';
import type { NotificationItem } from '../types/notification';

export async function fetchNotificationsApi() {
  const res = await customAxios.get<{ notifications: NotificationItem[]; unreadCount: number }>('/notifications');
  return res.data;
}

export async function markNotificationReadApi(id: string) {
  const res = await customAxios.patch(`/notifications/${id}/read`);
  return res.data;
}

export async function markAllNotificationsReadApi() {
  const res = await customAxios.patch('/notifications/read-all');
  return res.data;
}
