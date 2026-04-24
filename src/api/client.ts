import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

import { API_BASE_URL } from '../config';

const ACCESS_KEY = 'aurum_access';
const REFRESH_KEY = 'aurum_refresh';

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

if (__DEV__) {
  console.log('[api] baseURL →', `${API_BASE_URL}/api`);
}

export async function saveTokens(access: string, refresh: string) {
  await SecureStore.setItemAsync(ACCESS_KEY, access);
  await SecureStore.setItemAsync(REFRESH_KEY, refresh);
}

export async function clearStoredTokens() {
  await SecureStore.deleteItemAsync(ACCESS_KEY).catch(() => undefined);
  await SecureStore.deleteItemAsync(REFRESH_KEY).catch(() => undefined);
}

export async function loadAccessToken() {
  return SecureStore.getItemAsync(ACCESS_KEY);
}

export async function loadRefreshToken() {
  return SecureStore.getItemAsync(REFRESH_KEY);
}

api.interceptors.request.use(async (config) => {
  const access = await SecureStore.getItemAsync(ACCESS_KEY);
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (!original || original._retry || error.response?.status !== 401) {
      return Promise.reject(error);
    }
    const refresh = await SecureStore.getItemAsync(REFRESH_KEY);
    if (!refresh) return Promise.reject(error);
    original._retry = true;
    try {
      const { data } = await axios.post<{ access: string }>(
        `${API_BASE_URL}/api/auth/token/refresh/`,
        { refresh }
      );
      await SecureStore.setItemAsync(ACCESS_KEY, data.access);
      original.headers.Authorization = `Bearer ${data.access}`;
      return api(original);
    } catch {
      await clearStoredTokens();
      return Promise.reject(error);
    }
  }
);
