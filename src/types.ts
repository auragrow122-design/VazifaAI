export type AppLanguage = 'uz' | 'ru' | 'en';
export type AppTheme = 'light' | 'dark';
export type SubjectMode = 'all' | 'math' | 'language' | 'science';
export type AppScreen =
  | 'splash'
  | 'login'
  | 'chat'
  | 'image-select'
  | 'history'
  | 'settings'
  | 'vip'
  | 'admin'
  | 'profile';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  isVip: boolean;
  isAdmin?: boolean;
  isBlocked?: boolean;
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  isVip: boolean;
  isAdmin: boolean;
  isBlocked: boolean;
  usedToday: number;
  conversationsCount: number;
  createdAt: string;
}

export interface AdminUsersResponse {
  totalUsers: number;
  vipUsers: number;
  regularUsers: number;
  pendingAlertsCount: number;
  users: AdminUserRecord[];
}

export interface AbuseAlert {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userAvatarUrl?: string;
  messageText: string;
  imageUrl?: string;
  reason: 'prompt_injection' | 'sabotage' | 'profanity' | 'harmful' | 'ai_flagged';
  status: 'pending' | 'blocked' | 'dismissed';
  userIsBlocked: boolean;
  createdAt: string;
}

export interface AdminAlertsResponse {
  pendingCount: number;
  alerts: AbuseAlert[];
}

export interface UsageInfo {
  dateKey: string;
  usedToday: number;
  dailyLimit: number | null; // null means unlimited (VIP)
  remainingToday: number | null;
  isVip: boolean;
  resetsAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imageUrl?: string;
  subject?: SubjectMode;
  createdAt: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  subject: SubjectMode;
  language: AppLanguage;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}
