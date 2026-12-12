import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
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
} from '../src/types.ts';

export const VIP_EMAIL = 'auragrow122@gmail.com';
export const ADMIN_EMAIL = 'auragrow122@gmail.com';
export const DAILY_IMAGE_LIMIT = 4;

interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash?: string;
  avatarUrl?: string;
  vipGranted?: boolean;
  isBlocked?: boolean;
  createdAt: string;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function formatNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Student';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

interface StoredSession {
  token: string;
  userId: string;
  createdAt: string;
}

interface PersistedState {
  users: Record<string, StoredUser>;
  sessions: Record<string, StoredSession>;
  conversations: Record<string, Conversation>;
  dailyImageCounts: Record<string, number>; // key: `${userId}:${YYYY-MM-DD}`
  alerts: AbuseAlert[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STATE_FILE = path.join(DATA_DIR, 'app-state.json');

function ensureStorageDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function loadState(): PersistedState {
  ensureStorageDirs();
  if (!fs.existsSync(STATE_FILE)) {
    const initial: PersistedState = {
      users: {},
      sessions: {},
      conversations: {},
      dailyImageCounts: {},
      alerts: [],
    };
    fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STATE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      users: parsed.users ?? {},
      sessions: parsed.sessions ?? {},
      conversations: parsed.conversations ?? {},
      dailyImageCounts: parsed.dailyImageCounts ?? {},
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
    };
  } catch {
    return {
      users: {},
      sessions: {},
      conversations: {},
      dailyImageCounts: {},
      alerts: [],
    };
  }
}

const state: PersistedState = loadState();

function persistState() {
  ensureStorageDirs();
  const tmpFile = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmpFile, STATE_FILE);
}

export function isVipEmail(email: string): boolean {
  return email.trim().toLowerCase() === VIP_EMAIL;
}

export function isAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === ADMIN_EMAIL;
}

export function isUserVip(user: StoredUser): boolean {
  return isVipEmail(user.email) || Boolean(user.vipGranted);
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getNextUtcMidnightIso(): string {
  const now = new Date();
  const tomorrow = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0),
  );
  return tomorrow.toISOString();
}

export function toPublicUser(user: StoredUser): UserProfile {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    isVip: isUserVip(user),
    isAdmin: isAdminEmail(user.email),
    isBlocked: Boolean(user.isBlocked),
    createdAt: user.createdAt,
  };
}

export function getUsageForUser(user: StoredUser): UsageInfo {
  const dateKey = getTodayDateKey();
  const countKey = `${user.id}:${dateKey}`;
  const usedToday = state.dailyImageCounts[countKey] ?? 0;
  const vip = isUserVip(user);
  return {
    dateKey,
    usedToday,
    dailyLimit: vip ? null : DAILY_IMAGE_LIMIT,
    remainingToday: vip ? null : Math.max(0, DAILY_IMAGE_LIMIT - usedToday),
    isVip: vip,
    resetsAt: getNextUtcMidnightIso(),
  };
}

export function listUsersForAdmin(): AdminUsersResponse {
  const dateKey = getTodayDateKey();
  const convCounts = new Map<string, number>();
  for (const conv of Object.values(state.conversations)) {
    convCounts.set(conv.userId, (convCounts.get(conv.userId) ?? 0) + 1);
  }

  const users: AdminUserRecord[] = Object.values(state.users)
    .map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      avatarUrl: u.avatarUrl,
      isVip: isUserVip(u),
      isAdmin: isAdminEmail(u.email),
      isBlocked: Boolean(u.isBlocked),
      usedToday: state.dailyImageCounts[`${u.id}:${dateKey}`] ?? 0,
      conversationsCount: convCounts.get(u.id) ?? 0,
      createdAt: u.createdAt,
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const vipUsers = users.filter((u) => u.isVip).length;
  const pendingAlertsCount = state.alerts.filter((a) => a.status === 'pending').length;
  return {
    totalUsers: users.length,
    vipUsers,
    regularUsers: users.length - vipUsers,
    pendingAlertsCount,
    users,
  };
}

export function setUserVipStatus(userId: string, grantVip: boolean): AdminUserRecord {
  const target = state.users[userId];
  if (!target) {
    throw new Error('USER_NOT_FOUND');
  }
  if (isAdminEmail(target.email) && !grantVip) {
    throw new Error('CANNOT_REVOKE_PRIMARY_ADMIN');
  }
  target.vipGranted = grantVip;
  persistState();

  const dateKey = getTodayDateKey();
  const conversationsCount = Object.values(state.conversations).filter(
    (c) => c.userId === target.id,
  ).length;
  return {
    id: target.id,
    email: target.email,
    name: target.name,
    avatarUrl: target.avatarUrl,
    isVip: isUserVip(target),
    isAdmin: isAdminEmail(target.email),
    isBlocked: Boolean(target.isBlocked),
    usedToday: state.dailyImageCounts[`${target.id}:${dateKey}`] ?? 0,
    conversationsCount,
    createdAt: target.createdAt,
  };
}

export function setUserBlockedStatus(userId: string, blocked: boolean): AdminUserRecord {
  const target = state.users[userId];
  if (!target) {
    throw new Error('USER_NOT_FOUND');
  }
  if (isAdminEmail(target.email) && blocked) {
    throw new Error('CANNOT_BLOCK_PRIMARY_ADMIN');
  }
  target.isBlocked = blocked;

  if (blocked) {
    for (const [token, session] of Object.entries(state.sessions)) {
      if (session.userId === userId) {
        delete state.sessions[token];
      }
    }
    for (const alert of state.alerts) {
      if (alert.userId === userId && alert.status === 'pending') {
        alert.status = 'blocked';
      }
    }
  }
  persistState();

  const dateKey = getTodayDateKey();
  const conversationsCount = Object.values(state.conversations).filter(
    (c) => c.userId === target.id,
  ).length;
  return {
    id: target.id,
    email: target.email,
    name: target.name,
    avatarUrl: target.avatarUrl,
    isVip: isUserVip(target),
    isAdmin: isAdminEmail(target.email),
    isBlocked: Boolean(target.isBlocked),
    usedToday: state.dailyImageCounts[`${target.id}:${dateKey}`] ?? 0,
    conversationsCount,
    createdAt: target.createdAt,
  };
}

export function createAbuseAlert(params: {
  user: StoredUser;
  messageText: string;
  imageUrl?: string;
  reason: AbuseAlert['reason'];
}): AbuseAlert {
  const alert: AbuseAlert = {
    id: `alrt_${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`,
    userId: params.user.id,
    userEmail: params.user.email,
    userName: params.user.name,
    userAvatarUrl: params.user.avatarUrl,
    messageText: params.messageText.slice(0, 1000),
    imageUrl: params.imageUrl,
    reason: params.reason,
    status: params.user.isBlocked ? 'blocked' : 'pending',
    userIsBlocked: Boolean(params.user.isBlocked),
    createdAt: new Date().toISOString(),
  };
  state.alerts.unshift(alert);
  if (state.alerts.length > 200) {
    state.alerts = state.alerts.slice(0, 200);
  }
  persistState();
  return alert;
}

export function listAbuseAlerts(): AdminAlertsResponse {
  const alerts = state.alerts.map((a) => ({
    ...a,
    userIsBlocked: Boolean(state.users[a.userId]?.isBlocked),
  }));
  const pendingCount = alerts.filter((a) => a.status === 'pending').length;
  return {
    pendingCount,
    alerts,
  };
}

export function dismissAbuseAlert(alertId: string): AbuseAlert {
  const found = state.alerts.find((a) => a.id === alertId);
  if (!found) {
    throw new Error('ALERT_NOT_FOUND');
  }
  found.status = 'dismissed';
  persistState();
  return {
    ...found,
    userIsBlocked: Boolean(state.users[found.userId]?.isBlocked),
  };
}

export function incrementUserImageUsage(user: StoredUser): UsageInfo {
  const dateKey = getTodayDateKey();
  const countKey = `${user.id}:${dateKey}`;
  state.dailyImageCounts[countKey] = (state.dailyImageCounts[countKey] ?? 0) + 1;
  persistState();
  return getUsageForUser(user);
}

export function loginOrCreateUser(params: {
  email: string;
  password: string;
  name?: string;
  avatarUrl?: string;
}): { token: string; user: UserProfile; usage: UsageInfo } {
  const normalizedEmail = params.email.trim().toLowerCase();
  let existing = Object.values(state.users).find(
    (u) => u.email.toLowerCase() === normalizedEmail,
  );

  if (!existing) {
    const userId = `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    existing = {
      id: userId,
      email: normalizedEmail,
      name: params.name?.trim() || formatNameFromEmail(normalizedEmail),
      passwordHash: hashPassword(params.password),
      avatarUrl: params.avatarUrl,
      createdAt: new Date().toISOString(),
    };
    state.users[userId] = existing;
  } else {
    if (existing.isBlocked) {
      throw new Error('ACCOUNT_BLOCKED');
    }
    if (existing.passwordHash) {
      if (!verifyPassword(params.password, existing.passwordHash)) {
        throw new Error('INVALID_PASSWORD');
      }
    } else {
      existing.passwordHash = hashPassword(params.password);
    }
    if (params.name?.trim()) {
      existing.name = params.name.trim();
    }
    if (params.avatarUrl) {
      existing.avatarUrl = params.avatarUrl;
    }
  }

  const token = crypto.randomBytes(32).toString('hex');
  state.sessions[token] = {
    token,
    userId: existing.id,
    createdAt: new Date().toISOString(),
  };

  persistState();

  return {
    token,
    user: toPublicUser(existing),
    usage: getUsageForUser(existing),
  };
}

export function loginOrCreateGoogleUser(params: {
  email: string;
  name?: string;
  avatarUrl?: string;
}): { token: string; user: UserProfile; usage: UsageInfo } {
  const normalizedEmail = params.email.trim().toLowerCase();
  let existing = Object.values(state.users).find(
    (u) => u.email.toLowerCase() === normalizedEmail,
  );

  if (!existing) {
    const userId = `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    existing = {
      id: userId,
      email: normalizedEmail,
      name: params.name?.trim() || formatNameFromEmail(normalizedEmail),
      avatarUrl: params.avatarUrl,
      createdAt: new Date().toISOString(),
    };
    state.users[userId] = existing;
  } else {
    if (existing.isBlocked) {
      throw new Error('ACCOUNT_BLOCKED');
    }
    if (params.name?.trim()) {
      existing.name = params.name.trim();
    }
    if (params.avatarUrl) {
      existing.avatarUrl = params.avatarUrl;
    }
  }

  const token = crypto.randomBytes(32).toString('hex');
  state.sessions[token] = {
    token,
    userId: existing.id,
    createdAt: new Date().toISOString(),
  };

  persistState();

  return {
    token,
    user: toPublicUser(existing),
    usage: getUsageForUser(existing),
  };
}

export function getUserByToken(token: string | undefined): StoredUser | null {
  if (!token) return null;
  const session = state.sessions[token];
  if (!session) return null;
  return state.users[session.userId] ?? null;
}

export function logoutToken(token: string | undefined) {
  if (!token) return;
  if (state.sessions[token]) {
    delete state.sessions[token];
    persistState();
  }
}

export function listUserConversations(userId: string): Conversation[] {
  return Object.values(state.conversations)
    .filter((c) => c.userId === userId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getUserConversation(userId: string, conversationId: string): Conversation | null {
  const conv = state.conversations[conversationId];
  if (!conv || conv.userId !== userId) return null;
  return conv;
}

export function createConversation(params: {
  userId: string;
  title: string;
  subject: SubjectMode;
  language: AppLanguage;
}): Conversation {
  const now = new Date().toISOString();
  const id = `conv_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  const conv: Conversation = {
    id,
    userId: params.userId,
    title: params.title.slice(0, 80),
    subject: params.subject,
    language: params.language,
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
  state.conversations[id] = conv;
  persistState();
  return conv;
}

export function appendMessagesToConversation(
  conversationId: string,
  messagesToAdd: ChatMessage[],
  updatedTitle?: string,
): Conversation {
  const conv = state.conversations[conversationId];
  if (!conv) {
    throw new Error('Conversation not found.');
  }
  conv.messages.push(...messagesToAdd);
  conv.updatedAt = new Date().toISOString();
  if (updatedTitle && conv.messages.length <= 2) {
    conv.title = updatedTitle.slice(0, 80);
  }
  persistState();
  return conv;
}

export function deleteUserConversation(userId: string, conversationId: string): boolean {
  const conv = state.conversations[conversationId];
  if (!conv || conv.userId !== userId) return false;
  delete state.conversations[conversationId];
  persistState();
  return true;
}

export function saveUploadedImage(base64Data: string, mimeType: string): string {
  ensureStorageDirs();
  const ext = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg';
  const filename = `hw_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}.${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));
  return `/api/uploads/${filename}`;
}
