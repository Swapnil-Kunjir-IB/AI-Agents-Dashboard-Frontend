/** Thin fetch wrapper for the backend. No caching or storage here: TanStack Query caches in memory. */

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export const hasBackend = BASE_URL !== '';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function apiGet<T>(path: string, params?: object): Promise<T> {
  const qs = new URLSearchParams();
  Object.entries((params ?? {}) as Record<string, unknown>).forEach(([k, v]) => { if (v !== undefined && v !== '') qs.set(k, String(v)); });
  const url = BASE_URL + path + (qs.size ? '?' + qs.toString() : '');
  const res = await fetch(url, { headers: { Accept: 'application/json' }, credentials: 'include' });
  if (!res.ok) throw new ApiError(res.status, `${res.status} ${res.statusText} — ${path}`);
  return res.json() as Promise<T>;
}
