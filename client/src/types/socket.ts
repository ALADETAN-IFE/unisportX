import type { CommentItem } from './comment';

/**
 * Socket event payload emitted when a new comment is added to a post.
 */
export interface CommentAddedPayload {
  postId?: string;
  comment: CommentItem;
}

/**
 * Socket connection state exposed by SocketContext.
 */
export interface SocketConnectionState {
  isConnected: boolean;
  joinPost: (postId: string) => void;
  leavePost: (postId: string) => void;
}
