import type { CommentItem, ReactionItem } from './comment';

/**
 * Allowed sports/social categories for posts.
 */
export type PostCategory = 'sports' | 'general' | 'achievement' | 'training' | 'competition';

/**
 * Cloudinary image metadata attached to a Post.
 */
export interface PostImage {
  public_id: string;
  url: string;
  width: number;
  height: number;
}

/**
 * Social post returned by the feed and post detail endpoints.
 */
export interface Post {
  _id: string;
  author: {
    _id: string;
    username: string;
    email: string;
    profilePicture?: string;
  };
  content: string;
  images: PostImage[];
  likes: ReactionItem[];
  comments: CommentItem[];
  tags: string[];
  category: string;
  createdAt: string;
  likeCount: number;
  commentCount: number;
}
