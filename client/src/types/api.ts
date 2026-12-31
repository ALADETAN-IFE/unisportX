import type { FeedItem } from './video';
import type { Video } from './video';

/**
 * Standard error payload returned by backend API endpoints.
 */
export interface ApiErrorPayload {
  message?: string;
  error?: string;
  needsVerification?: boolean;
  email?: string;
}

/**
 * Paginated response from GET /api/posts.
 */
export interface PaginatedPostsResponse {
  posts: FeedItem[];
  currentPage: number;
  totalPages: number;
  totalPosts: number;
}

/**
 * Paginated response from GET /api/videos/get-videos.
 */
export interface PaginatedVideosResponse {
  videos: Video[];
  currentPage: number;
  totalPages: number;
  totalVideos: number;
}

/**
 * Response returned when initializing a direct resumable YouTube upload.
 */
export interface ResumableUploadInitResponse {
  success: boolean;
  uploadUrl: string;
  playlistId?: string;
}
