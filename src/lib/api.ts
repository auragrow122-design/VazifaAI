import type {
  AbuseAlert,
  AdminAlertsResponse,
  AdminUserRecord,
  AdminUsersResponse,
  AppLanguage,
  ChatMessage,
  Conversation,
  SubjectMode,
  UsageInfo,
  UserProfile,
} from '../types.ts';

const TOKEN_STORAGE_KEY = 'vazifa_ai_auth_token';
const DEFAULT_NATIVE_API_BASE = 'https://ais-pre-2fxxtd6cqhmvomqjfij5aq-423634812906.asia-east1.run.app';

export function isNativeCapacitor(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (isNativeCapacitor()) return DEFAULT_NATIVE_API_BASE;
  return '';
}

export function resolveAssetUrl(url?: string): string | undefined {
  if (!url) return undefined;
  if (
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('http://') ||
    url.startsWith('https://')
  ) {
    return url;
  }
  const base = getApiBaseUrl();
  if (!base) return url;
  return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage failures
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const base = getApiBaseUrl();
  const url = path.startsWith('/') && base ? `${base}${path}` : path;

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const code = (data as { code?: string }).code;
    if (code === 'ACCOUNT_BLOCKED') {
      setStoredToken(null);
    }
    const err = new Error((data as { error?: string }).error || `Request failed (${res.status})`) as Error & {
      status?: number;
      code?: string;
      usage?: UsageInfo;
    };
    err.status = res.status;
    err.code = code;
    err.usage = (data as { usage?: UsageInfo }).usage;
    throw err;
  }
  return data as T;
}

export async function loginWithGoogleProfile(params: {
  email: string;
  password: string;
}): Promise<{ token: string; user: UserProfile; usage: UsageInfo }> {
  const result = await apiRequest<{ token: string; user: UserProfile; usage: UsageInfo }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
  );
  setStoredToken(result.token);
  return result;
}

export async function loginWithGoogleIdToken(
  idToken: string,
): Promise<{ token: string; user: UserProfile; usage: UsageInfo }> {
  const result = await apiRequest<{ token: string; user: UserProfile; usage: UsageInfo }>(
    '/api/auth/google',
    {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    },
  );
  setStoredToken(result.token);
  return result;
}

export async function fetchSession(): Promise<{ user: UserProfile; usage: UsageInfo } | null> {
  const token = getStoredToken();
  if (!token) return null;
  try {
    return await apiRequest<{ user: UserProfile; usage: UsageInfo }>('/api/auth/session');
  } catch {
    setStoredToken(null);
    return null;
  }
}

export async function logoutSession(): Promise<void> {
  try {
    await apiRequest('/api/auth/logout', { method: 'POST' });
  } catch {
    // ignore
  } finally {
    setStoredToken(null);
  }
}

export async function fetchUsage(): Promise<{ user: UserProfile; usage: UsageInfo }> {
  return apiRequest<{ user: UserProfile; usage: UsageInfo }>('/api/usage');
}

export async function testVipElevationSecurity(): Promise<{ isVip: boolean; usage?: UsageInfo }> {
  return apiRequest<{ isVip: boolean; usage?: UsageInfo }>('/api/user/vip-attempt', {
    method: 'POST',
    body: JSON.stringify({ isVip: true }),
  });
}

export async function fetchAdminUsers(): Promise<AdminUsersResponse> {
  return apiRequest<AdminUsersResponse>('/api/admin/users');
}

export async function updateAdminUserVip(
  userId: string,
  isVip: boolean,
): Promise<{ user: AdminUserRecord }> {
  return apiRequest<{ user: AdminUserRecord }>(
    `/api/admin/users/${encodeURIComponent(userId)}/vip`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isVip }),
    },
  );
}

export async function updateAdminUserBlock(
  userId: string,
  blocked: boolean,
): Promise<{ user: AdminUserRecord }> {
  return apiRequest<{ user: AdminUserRecord }>(
    `/api/admin/users/${encodeURIComponent(userId)}/block`,
    {
      method: 'PATCH',
      body: JSON.stringify({ blocked }),
    },
  );
}

export async function fetchAdminAlerts(): Promise<AdminAlertsResponse> {
  return apiRequest<AdminAlertsResponse>('/api/admin/alerts');
}

export async function dismissAdminAlert(alertId: string): Promise<{ alert: AbuseAlert }> {
  return apiRequest<{ alert: AbuseAlert }>(
    `/api/admin/alerts/${encodeURIComponent(alertId)}/dismiss`,
    { method: 'POST' },
  );
}

export async function downloadAdminProjectZip(): Promise<Blob> {
  const token = getStoredToken();
  const base = getApiBaseUrl();
  const url = base ? `${base}/api/admin/export-zip` : '/api/admin/export-zip';
  const headers = new Headers();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const res = await fetch(url, { method: 'GET', headers });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || `Download failed (${res.status})`);
  }
  return await res.blob();
}

export async function listConversations(): Promise<Conversation[]> {
  const data = await apiRequest<{ conversations: Conversation[] }>('/api/conversations');
  return data.conversations;
}

export async function createNewConversation(params: {
  title: string;
  subject: SubjectMode;
  language: AppLanguage;
}): Promise<Conversation> {
  const data = await apiRequest<{ conversation: Conversation }>('/api/conversations', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  return data.conversation;
}

export async function deleteConversationById(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/conversations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function solveHomework(params: {
  conversationId?: string;
  text: string;
  imageBase64?: string;
  imageMimeType?: string;
  language: AppLanguage;
  subject: SubjectMode;
}): Promise<{
  conversation: Conversation;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
  usage: UsageInfo;
}> {
  return apiRequest('/api/ai/solve', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}
