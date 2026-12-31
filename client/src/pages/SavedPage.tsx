/**
 * @module pages/SavedPage
 * @description Page displaying user-bookmarked posts and videos with type filter.
 */
import { useEffect, useState } from 'react';
import { fetchBookmarksApi, removeBookmarkApi } from '../api/bookmarkApi';
import type { BookmarkItemType, BookmarkRecord } from '../types/bookmark';
import SEO from '../components/SEO';

const SavedPage = () => {
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [filter, setFilter] = useState<'all' | BookmarkItemType>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchBookmarksApi(filter === 'all' ? undefined : filter)
      .then((items) => {
        if (active) setBookmarks(items);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter]);

  const handleRemove = async (itemId: string) => {
    await removeBookmarkApi(itemId);
    setBookmarks((prev) => prev.filter((b) => b.itemId !== itemId));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <SEO title="Saved Items" description="Your bookmarked UniSportX posts and videos" url="/app/saved" />
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Saved Items</h1>
          <div className="flex gap-2">
            {(['all', 'post', 'video'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-md text-sm capitalize ${
                  filter === tab
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-gray-500 dark:text-gray-400">Loading saved items...</p>
        ) : bookmarks.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No saved items yet.</p>
        ) : (
          <ul className="space-y-3">
            {bookmarks.map((item) => (
              <li
                key={item._id}
                className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg shadow"
              >
                <div>
                  <span className="text-xs uppercase font-semibold text-blue-600 dark:text-blue-400">
                    {item.itemType}
                  </span>
                  <p className="text-sm text-gray-700 dark:text-gray-300">ID: {item.itemId}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(item.itemId)}
                  className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default SavedPage;
