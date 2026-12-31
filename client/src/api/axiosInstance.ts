/**
 * @module api/axiosInstance
 * @description Preconfigured Axios client with credential cookies and 401 session-expiry redirect.
 */
import axios from 'axios';
import { forceLogout } from '../utils/user';

const instance = axios.create({
  baseURL: import.meta.env.VITE_SERVER_URL,
  withCredentials: true,
});

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      await forceLogout();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login?expired=1';
      }
    }
    return Promise.reject(error);
  }
);

export default instance;
