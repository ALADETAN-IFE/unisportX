/**
 * User role string or literal union.
 */
export type Role = string;

/**
 * Authenticated user profile and account metadata returned by the API.
 */
export interface UserData {
  _id: string;
  username: string;
  email: string;
  profilePicture?: string;
  isVerified: boolean;
  faculty?: string;
  role: string;
  createdAt?: string;
  updatedAt?: string;
  isActive?: boolean;
}

/**
 * Compact user reference embedded inside posts, comments, and videos.
 */
export interface UserSummary {
  _id: string;
  username: string;
  email?: string;
  profilePicture?: string;
}
