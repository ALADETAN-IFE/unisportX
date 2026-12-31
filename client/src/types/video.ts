import type { Post } from './post';

/**
 * University and academic unit metadata for a sports video.
 */
export interface VideoSchool {
  name: string;
  department?: string;
  faculty?: string;
  campus?: string;
}

/**
 * Featured athlete/participant on a video entry.
 */
export interface VideoParticipant {
  name: string;
  school: string;
  country: string;
}

/**
 * Sports video highlight stored with YouTube link and uploader info.
 */
export interface Video {
  _id: string;
  title: string;
  description: string;
  country: string;
  school: VideoSchool;
  eventType: string;
  participants: VideoParticipant[];
  tags: string[];
  youtubeLink: string;
  uploadTime: string;
  uploadedBy: {
    _id: string;
    username: string;
    email: string;
    profilePicture?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Unified item returned by the paginated social feed.
 */
export type FeedItem = Post | Video;
