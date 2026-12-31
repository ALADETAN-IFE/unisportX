/**
 * Supported entity types that a user can bookmark.
 */
export type BookmarkItemType = 'post' | 'video';

/**
 * Saved bookmark record returned by /api/bookmarks.
 */
export interface BookmarkRecord {
  _id: string;
  user: string;
  itemType: BookmarkItemType;
  itemId: string;
  createdAt: string;
}
