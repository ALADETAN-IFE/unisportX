/**
 * @module api/profileApi
 * @description API helpers for fetching and updating user profiles.
 */
import customAxios from './axiosInstance';
import type { UserProfileResponse } from '../types/notification';

export async function fetchUserProfileApi(userId: string) {
  const res = await customAxios.get<UserProfileResponse>(`/users/${userId}/profile`);
  return res.data;
}

export async function updateMyProfileApi(payload: { bio?: string; faculty?: string }) {
  const res = await customAxios.patch('/users/profile', payload);
  return res.data;
}
