const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export type User = { id: string; name: string; email: string; role: 'user' | 'support' };
export type Incident = {
  _id: string; title: string; description: string; category: string; priority: string; status: string;
  createdAt: string; resolutionNotes?: string; createdBy?: any; assignedTo?: any;
};
export function getToken() { return localStorage.getItem('campus_token'); }
export function setSession(token: string, user: User) { localStorage.setItem('campus_token', token); localStorage.setItem('campus_user', JSON.stringify(user)); }
export function clearSession() { localStorage.removeItem('campus_token'); localStorage.removeItem('campus_user'); }
export function getUser(): User | null { try { return JSON.parse(localStorage.getItem('campus_user') || 'null'); } catch { return null; } }
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  const token = getToken(); if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data as T;
}
