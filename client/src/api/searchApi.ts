/**
 * @module api/searchApi
 * @description API helpers for searching posts and sports highlight videos.
 */
import customAxios from './axiosInstance';
import type { PaginatedPostsResponse, PaginatedVideosResponse } from '../interface';

export async function searchPostsApi(q: string, category = 'all', page = 1) {
  const params = new URLSearchParams({ q, page: String(page), limit: '10' });
  if (category !== 'all') params.append('category', category);
  const res = await customAxios.get<PaginatedPostsResponse>(`/posts/search?${params}`);
  return res.data;
}

export async function searchVideosApi(q: string, faculty = 'all', page = 1) {
  const params = new URLSearchParams({ q, page: String(page), limit: '12' });
  if (faculty !== 'all') params.append('faculty', faculty);
  const res = await customAxios.get<PaginatedVideosResponse>(`/videos/search?${params}`);
  return res.data;
}
