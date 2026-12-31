/**
 * @module components/BookmarkButton
 * @description Toggle button to save or unsave a post or video item.
 */
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { addBookmarkApi, removeBookmarkApi } from '../api/bookmarkApi';
import type { BookmarkItemType } from '../types/bookmark';

interface BookmarkButtonProps {
  itemType: BookmarkItemType;
  itemId: string;
  initialBookmarked?: boolean;
}

const BookmarkButton: React.FC<BookmarkButtonProps> = ({
  itemType,
  itemId,
  initialBookmarked = false,
}) => {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [saving, setSaving] = useState(false);

  const handleToggle = async () => {
    if (saving) return;
    setSaving(true);
    try {
      if (bookmarked) {
        await removeBookmarkApi(itemId);
        setBookmarked(false);
        toast.info('Removed from saved items');
      } else {
        await addBookmarkApi(itemType, itemId);
        setBookmarked(true);
        toast.success('Saved to bookmarks');
      }
    } catch {
      toast.error('Could not update bookmark');
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={saving}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? `Remove ${itemType} bookmark` : `Bookmark ${itemType}`}
      className={`px-3 py-1 rounded-full text-sm transition-colors ${
        bookmarked
          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
      }`}
    >
      {bookmarked ? 'Saved' : 'Save'}
    </button>
  );
};

export default BookmarkButton;
