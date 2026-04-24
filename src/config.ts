import Constants from 'expo-constants';
import { Platform } from 'react-native';

const extra = Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined;
const fromExtra = extra?.apiBaseUrl?.replace(/\/$/, '').trim();
const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '').trim();

/**
 * Metro / Expo reports the dev machine in `hostUri` (e.g. 192.168.x.x:8081).
 * Use that for API + images on physical devices; Android emulator falls back to 10.0.2.2.
 */
function defaultDevApiBase(): string {
  const uri = Constants.expoConfig?.hostUri;
  const host = uri?.split(':')[0]?.trim();
  const isLocal = !host || host === 'localhost' || host === '127.0.0.1';

  if (Platform.OS === 'android') {
    if (!isLocal && host) return `http://${host}:8000`;
    return 'http://10.0.2.2:8000';
  }

  if (!isLocal && host) return `http://${host}:8000`;
  return 'http://127.0.0.1:8000';
}

/**
 * Django base (no /api). Resolution order:
 *  1. EXPO_PUBLIC_API_BASE_URL from .env (recommended)
 *  2. expo.extra.apiBaseUrl in app.json
 *  3. Auto-detected Metro host (dev)
 */
export const API_BASE_URL =
  (fromEnv && fromEnv.length > 0 && fromEnv) ||
  (fromExtra && fromExtra.length > 0 && fromExtra) ||
  defaultDevApiBase();

export function mediaUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}
