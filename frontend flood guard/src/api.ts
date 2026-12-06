import type {
  AnalyticsSummary,
  CustomLanguage,
  DistrictForecast,
  ModelConfig,
  OfficialAdvisory,
  PredictionHistoryItem,
  RiskLevel,
  Role,
  TrendPoint,
  User
} from './types';

const TOKEN_KEY = 'fg_jwt_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined)
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  login: (email: string, password: string, role?: Role) =>
    request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, ...(role ? { role } : {}) })
    }),

  register: (name: string, email: string, password: string, role: Role = 'user') =>
    request<{ ok: boolean; message: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role })
    }),

  me: () => request<{ user: User }>('/api/auth/me'),

  getLive: (force = false) =>
    request<{
      districts: DistrictForecast[];
      updatedAt: number;
      fromCache: boolean;
      stale: boolean;
      monthlyRuns: number;
    }>(`/api/forecast/live${force ? '?force=1' : ''}`),

  getAnalytics: () => request<AnalyticsSummary>('/api/forecast/analytics'),

  getTrend: (district: string, days: 7 | 30 | 90) =>
    request<{ district: string; days: number; points: TrendPoint[] }>(
      `/api/forecast/trend?district=${encodeURIComponent(district)}&days=${days}`
    ),

  runPrediction: (d: DistrictForecast) => {
    const r3 = ((d.rd[7] || 0) + (d.rd[6] || 0) + (d.rd[5] || 0)).toFixed(1);
    return request<{ prediction: PredictionHistoryItem; monthlyRuns: number }>('/api/forecast/predict', {
      method: 'POST',
      body: JSON.stringify({
        district: d.n,
        probability: d.p,
        riskLevel: d.lvl,
        temp: d.temp,
        humidity: d.hum,
        rainToday: d.rain,
        rain3d: Number(r3),
        flowRatio: Number((d.ra[7] ?? 1).toFixed(2))
      })
    });
  },

  getHistory: () => request<{ history: PredictionHistoryItem[] }>('/api/forecast/history'),
  clearHistory: () => request<{ ok: boolean }>('/api/forecast/history', { method: 'DELETE' }),

  getWatchlist: () => request<{ watchlist: string[] }>('/api/forecast/watchlist'),
  addWatchlist: (district: string) =>
    request<{ watchlist: string[] }>('/api/forecast/watchlist', {
      method: 'POST',
      body: JSON.stringify({ district })
    }),
  removeWatchlist: (district: string) =>
    request<{ watchlist: string[] }>(`/api/forecast/watchlist/${encodeURIComponent(district)}`, {
      method: 'DELETE'
    }),

  getAdvisories: () => request<{ advisories: OfficialAdvisory[] }>('/api/forecast/advisories'),
  createAdvisory: (payload: { district: string; severity: RiskLevel; title: string; message: string }) =>
    request<{ advisory: OfficialAdvisory }>('/api/forecast/advisories', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  deleteAdvisory: (id: number) =>
    request<{ ok: boolean }>(`/api/forecast/advisories/${id}`, { method: 'DELETE' }),

  getReadAlerts: () => request<{ readDistricts: string[] }>('/api/forecast/alerts/read'),
  markAlertsRead: (districts: string[]) =>
    request<{ readDistricts: string[] }>('/api/forecast/alerts/read', {
      method: 'POST',
      body: JSON.stringify({ districts })
    }),

  getUsers: () => request<{ users: User[] }>('/api/admin/users'),
  createUser: (payload: { name: string; email: string; password: string; role: Role }) =>
    request<{ user: User }>('/api/admin/users', { method: 'POST', body: JSON.stringify(payload) }),
  deleteUser: (id: number) => request<{ ok: boolean }>(`/api/admin/users/${id}`, { method: 'DELETE' }),

  getConfig: () => request<{ config: ModelConfig }>('/api/admin/config'),
  updateConfig: (cfg: ModelConfig) =>
    request<{ config: ModelConfig }>('/api/admin/config', { method: 'PUT', body: JSON.stringify(cfg) }),
  resetConfig: () => request<{ config: ModelConfig }>('/api/admin/config/reset', { method: 'POST' }),

  getLanguages: () => request<{ languages: Record<string, CustomLanguage> }>('/api/admin/languages'),
  addLanguage: (code: string, name: string, t: Record<string, string>) =>
    request<{ ok: boolean }>('/api/admin/languages', {
      method: 'POST',
      body: JSON.stringify({ code, name, t })
    }),
  deleteLanguage: (code: string) =>
    request<{ ok: boolean }>(`/api/admin/languages/${encodeURIComponent(code)}`, { method: 'DELETE' })
};
