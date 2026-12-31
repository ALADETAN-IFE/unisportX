/**
 * Comment embedded on a Post document.
 */
export interface CommentItem {
  _id: string;
  user: {
    _id: string;
    username: string;
    profilePicture?: string;
  };
  profilePicture?: string;
  content: string;
  createdAt: string;
}

/**
 * Emoji/sport reaction entry attached to a Post.
 */
export interface ReactionItem {
  _id: string;
  user: {
    _id: string;
    username: string;
  };
  type: string;
}
