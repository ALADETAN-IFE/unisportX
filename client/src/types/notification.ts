/**
 * Notification activity categories.
 */
export type NotificationType = 'comment' | 'reaction' | 'system';

/**
 * In-app notification item returned by /api/notifications.
 */
export interface NotificationItem {
  _id: string;
  recipient: string;
  actor?: {
    _id: string;
    username: string;
    profilePicture?: string;
  };
  type: NotificationType;
  postId?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

/**
 * Public user profile and summary counts returned by /api/users/:id/profile.
 */
export interface UserProfileResponse {
  user: {
    _id: string;
    username: string;
    profilePicture?: string;
    bio?: string;
    faculty?: string;
    createdAt?: string;
  };
  stats: {
    postCount: number;
    videoCount: number;
  };
}
