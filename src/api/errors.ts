import axios from 'axios';

import { API_BASE_URL } from '../config';

export function describeApiError(err: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError(err)) {
    if (err.response) {
      const status = err.response.status;
      const data = err.response.data as unknown;
      let body: string;
      if (typeof data === 'string') body = data;
      else if (data && typeof data === 'object') {
        const detail = (data as { detail?: string }).detail;
        body = detail ?? JSON.stringify(data);
      } else body = '';
      return body ? `[${status}] ${body}` : `Server returned ${status}.`;
    }
    if (err.request) {
      return `Network error — can't reach ${API_BASE_URL}. Is the Django server running on 0.0.0.0:8000 and reachable from this device?`;
    }
    return err.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
