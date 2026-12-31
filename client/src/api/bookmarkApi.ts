/**
 * @module api/bookmarkApi
 * @description API helpers for fetching, saving, and removing bookmarks.
 */
import customAxios from './axiosInstance';
import type { BookmarkItemType, BookmarkRecord } from '../types/bookmark';

export async function fetchBookmarksApi(itemType?: BookmarkItemType) {
  const query = itemType ? `?itemType=${itemType}` : '';
  const res = await customAxios.get<{ bookmarks: BookmarkRecord[] }>(`/bookmarks${query}`);
  return res.data.bookmarks;
}

export async function addBookmarkApi(itemType: BookmarkItemType, itemId: string) {
  const res = await customAxios.post<{ message: string; bookmark: BookmarkRecord }>('/bookmarks', {
    itemType,
    itemId,
  });
  return res.data;
}

export async function removeBookmarkApi(itemId: string) {
  const res = await customAxios.delete<{ message: string }>(`/bookmarks/${itemId}`);
  return res.data;
}
