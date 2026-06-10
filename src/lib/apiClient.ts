// src/lib/apiClient.ts
// Typed API client using fetch + JWT bearer token

import { useAuthStore } from '@/store/authStore';

const BASE = '/api';

function getHeaders(token?: string | null): HeadersInit {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  const t = token ?? useAuthStore.getState().token;
  if (t) headers['Authorization'] = `Bearer ${t}`;
  return headers;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  isFormData = false,
): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers: HeadersInit = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: isFormData ? (body as FormData) : body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    useAuthStore.getState().logout();
    window.location.href = '/login';
    throw new Error('Session expired. Please log in again.');
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error ?? `HTTP ${res.status}`);
  }

  return data?.data ?? data;
}

// ─────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: any; expiresAt: string }>('POST', '/auth/login', { email, password }),
  register: (payload: { email: string; password: string; name: string; role?: string; institution?: string }) =>
    request<{ token: string; user: any }>('POST', '/auth/register', payload),
};

// ─────────────────────────────────────────────
// NOTES
// ─────────────────────────────────────────────

export const notesApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>('GET', `/notes${qs}`);
  },
  get: (id: string) => request<any>('GET', `/notes/${id}`),
  upload: (formData: FormData) => request<any>('POST', '/notes', formData, true),
  delete: (id: string) => request<void>('DELETE', `/notes/${id}`),
  download: (id: string) => request<{ downloadUrl: string; fileName: string }>('POST', `/notes/${id}/download`),
  rate: (id: string, stars: number) => request<any>('POST', `/notes/${id}/ratings`, { stars }),
  getComments: (id: string) => request<any[]>('GET', `/notes/${id}/comments`),
  postComment: (id: string, text: string, parentId?: string) =>
    request<any>('POST', `/notes/${id}/comments`, { text, parentId }),
  stats: () => request<{ uploads: number; downloads: number; bookmarks: number; avgRating: number }>('GET', '/notes/stats'),
};

// ─────────────────────────────────────────────
// BOOKMARKS
// ─────────────────────────────────────────────

export const bookmarksApi = {
  list: () => request<any[]>('GET', '/bookmarks'),
  add: (noteId: string) => request<any>('POST', '/bookmarks', { noteId }),
  remove: (noteId: string) => request<void>('DELETE', `/bookmarks?noteId=${noteId}`),
};

// ─────────────────────────────────────────────
// REQUESTS
// ─────────────────────────────────────────────

export const requestsApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>('GET', `/requests${qs}`);
  },
  create: (payload: { title: string; description?: string; subjectId?: string }) =>
    request<any>('POST', '/requests', payload),
  vote: (id: string) => request<any>('POST', `/requests/${id}/vote`),
};

// ─────────────────────────────────────────────
// REVIEW (Teacher)
// ─────────────────────────────────────────────

export const reviewApi = {
  queue: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>('GET', `/review/queue${qs}`);
  },
  approve: (id: string) => request<any>('POST', `/review/${id}/approve`),
  reject: (id: string, feedback: string) => request<any>('POST', `/review/${id}/reject`, { feedback }),
  preview: (id: string) => request<{ previewUrl: string }>('GET', `/notes/${id}/preview`),
};

// ─────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────

export const adminApi = {
  users: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>('GET', `/admin/users${qs}`);
  },
  updateUser: (id: string, payload: any) => request<any>('PATCH', `/admin/users/${id}`, payload),
  deleteUser: (id: string) => request<void>('DELETE', `/admin/users/${id}`),
  analytics: () => request<any>('GET', '/analytics'),
};

// ─────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────

export const notificationsApi = {
  list: () => request<any[]>('GET', '/notifications'),
  markRead: (id: string) => request<any>('PATCH', `/notifications/${id}/read`),
  markAllRead: () => request<void>('POST', '/notifications/read-all'),
};

// ─────────────────────────────────────────────
// SUBJECTS
// ─────────────────────────────────────────────

export const subjectsApi = {
  list: () => request<any[]>('GET', '/subjects'),
  create: (payload: { name: string; slug: string; description?: string; color?: string }) =>
    request<any>('POST', '/subjects', payload),
  update: (id: string, payload: { name?: string; description?: string; color?: string; isActive?: boolean }) =>
    request<any>('PATCH', `/subjects/${id}`, payload),
  delete: (id: string) => request<void>('DELETE', `/subjects/${id}`),
};
