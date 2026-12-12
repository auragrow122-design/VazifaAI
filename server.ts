import 'dotenv/config';
import { execFile } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { generateHomeworkSolution } from './server/gemini.ts';
import { detectAbusiveOrMaliciousPrompt } from './server/moderation.ts';
import {
  UPLOADS_DIR,
  appendMessagesToConversation,
  createAbuseAlert,
  createConversation,
  deleteUserConversation,
  dismissAbuseAlert,
  getUsageForUser,
  getUserByToken,
  getUserConversation,
  incrementUserImageUsage,
  isAdminEmail,
  isUserVip,
  listAbuseAlerts,
  listUserConversations,
  listUsersForAdmin,
  loginOrCreateGoogleUser,
  loginOrCreateUser,
  logoutToken,
  saveUploadedImage,
  setUserBlockedStatus,
  setUserVipStatus,
  toPublicUser,
} from './server/store.ts';
import type { AppLanguage, ChatMessage, SubjectMode } from './src/types.ts';

function getFirebaseProjectId(): string | undefined {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return undefined;
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { projectId?: string };
    return raw.projectId;
  } catch {
    return undefined;
  }
}

function getFirebaseAdminAuth() {
  const projectId = getFirebaseProjectId();
  if (!projectId) {
    throw new Error('Firebase project configuration is missing.');
  }
  const app = getApps().length ? getApp() : initializeApp({ projectId });
  return getAdminAuth(app);
}

const PORT = 3000;

interface AuthedRequest extends Request {
  authedUser?: NonNullable<ReturnType<typeof getUserByToken>>;
  authToken?: string;
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  const user = getUserByToken(token);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (user.isBlocked) {
    logoutToken(token);
    res.status(403).json({
      code: 'ACCOUNT_BLOCKED',
      error: 'Your account has been blocked by the administrator.',
    });
    return;
  }
  req.authedUser = user;
  req.authToken = token;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = req.authedUser;
  if (!user || !isAdminEmail(user.email)) {
    res.status(403).json({ error: 'Admin access required.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (
      origin === 'https://localhost' ||
      origin === 'capacitor://localhost' ||
      origin === 'http://localhost'
    ) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Serve saved homework images
  app.use('/api/uploads', express.static(UPLOADS_DIR));

  // Authentication endpoints
  app.post('/api/auth/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : undefined;
    const avatarUrl = typeof req.body?.avatarUrl === 'string' ? req.body.avatarUrl : undefined;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid Google email address.' });
      return;
    }

    if (!password || password.length < 6) {
      res.status(400).json({ code: 'PASSWORD_TOO_SHORT', error: 'Password must be at least 6 characters.' });
      return;
    }

    try {
      const result = loginOrCreateUser({ email, password, name, avatarUrl });
      res.json(result);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'ACCOUNT_BLOCKED') {
        res.status(403).json({
          code: 'ACCOUNT_BLOCKED',
          error: 'Your account has been blocked by the administrator.',
        });
        return;
      }
      if (err instanceof Error && err.message === 'INVALID_PASSWORD') {
        res.status(401).json({ code: 'INVALID_PASSWORD', error: 'Incorrect password.' });
        return;
      }
      res.status(500).json({ error: 'Authentication failed.' });
    }
  });

  app.post('/api/auth/google', async (req, res) => {
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    if (!idToken) {
      res.status(400).json({ error: 'Google ID token is required.' });
      return;
    }

    try {
      const decoded = await getFirebaseAdminAuth().verifyIdToken(idToken);
      const email = decoded.email?.trim().toLowerCase();
      if (!email) {
        res.status(400).json({ error: 'Google account email not available.' });
        return;
      }

      const result = loginOrCreateGoogleUser({
        email,
        name: decoded.name,
        avatarUrl: decoded.picture,
      });
      res.json(result);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'ACCOUNT_BLOCKED') {
        res.status(403).json({
          code: 'ACCOUNT_BLOCKED',
          error: 'Your account has been blocked by the administrator.',
        });
        return;
      }
      console.error('Google token verification failed:', err);
      res.status(401).json({ error: 'Invalid or expired Google sign-in token.' });
    }
  });

  app.get('/api/auth/session', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authedUser!;
    res.json({
      user: toPublicUser(user),
      usage: getUsageForUser(user),
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    logoutToken(token);
    res.json({ ok: true });
  });

  // Server-side VIP verification & usage endpoint
  app.get('/api/usage', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authedUser!;
    res.json({
      user: toPublicUser(user),
      usage: getUsageForUser(user),
    });
  });

  // Security demonstration endpoint: regular users cannot self-promote to VIP
  app.post('/api/user/vip-attempt', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authedUser!;
    if (!isUserVip(user)) {
      res.status(403).json({
        error: 'VIP status is verified strictly by the backend and cannot be modified by regular accounts.',
        isVip: false,
      });
      return;
    }
    res.json({
      isVip: true,
      usage: getUsageForUser(user),
    });
  });

  // Admin endpoints (strictly restricted to ADMIN_EMAIL)
  app.get('/api/admin/users', requireAuth, requireAdmin, (_req, res) => {
    res.json(listUsersForAdmin());
  });

  app.patch('/api/admin/users/:userId/vip', requireAuth, requireAdmin, (req: AuthedRequest, res) => {
    const userId = typeof req.params.userId === 'string' ? req.params.userId.trim() : '';
    const isVip = req.body?.isVip;
    if (!userId || typeof isVip !== 'boolean') {
      res.status(400).json({ error: 'Valid userId and boolean isVip value are required.' });
      return;
    }

    try {
      const updatedUser = setUserVipStatus(userId, isVip);
      res.json({ user: updatedUser });
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'USER_NOT_FOUND') {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      if (err instanceof Error && err.message === 'CANNOT_REVOKE_PRIMARY_ADMIN') {
        res.status(400).json({ error: 'Primary admin VIP status cannot be revoked.' });
        return;
      }
      res.status(500).json({ error: 'Failed to update VIP status.' });
    }
  });

  app.patch('/api/admin/users/:userId/block', requireAuth, requireAdmin, (req: AuthedRequest, res) => {
    const userId = typeof req.params.userId === 'string' ? req.params.userId.trim() : '';
    const blocked = req.body?.blocked;
    if (!userId || typeof blocked !== 'boolean') {
      res.status(400).json({ error: 'Valid userId and boolean blocked value are required.' });
      return;
    }

    try {
      const updatedUser = setUserBlockedStatus(userId, blocked);
      res.json({ user: updatedUser });
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'USER_NOT_FOUND') {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      if (err instanceof Error && err.message === 'CANNOT_BLOCK_PRIMARY_ADMIN') {
        res.status(400).json({ error: 'Primary admin account cannot be blocked.' });
        return;
      }
      res.status(500).json({ error: 'Failed to update block status.' });
    }
  });

  app.get('/api/admin/alerts', requireAuth, requireAdmin, (_req, res) => {
    res.json(listAbuseAlerts());
  });

  app.post('/api/admin/alerts/:alertId/dismiss', requireAuth, requireAdmin, (req: AuthedRequest, res) => {
    const alertId = typeof req.params.alertId === 'string' ? req.params.alertId.trim() : '';
    if (!alertId) {
      res.status(400).json({ error: 'Alert ID is required.' });
      return;
    }
    try {
      const alert = dismissAbuseAlert(alertId);
      res.json({ alert });
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'ALERT_NOT_FOUND') {
        res.status(404).json({ error: 'Alert not found.' });
        return;
      }
      res.status(500).json({ error: 'Failed to dismiss alert.' });
    }
  });

  app.get('/api/admin/export-zip', requireAuth, requireAdmin, (_req, res) => {
    const tmpZip = path.join(os.tmpdir(), `vazifaai-${crypto.randomUUID()}.zip`);
    const rootDir = process.cwd();
    const pyScript = `
import os, sys, zipfile

root_dir = sys.argv[1]
out_zip = sys.argv[2]

skip_dirs = {
    'node_modules', 'dist', 'dev-dist', '.git', '.aistudio',
    'data', '.gradle', 'build', '__pycache__', '.cxx'
}
skip_prefixes = ('.env',)
skip_extensions = ('.log', '.apk', '.aab', '.keystore', '.jks')

with zipfile.ZipFile(out_zip, 'w', zipfile.ZIP_DEFLATED) as zf:
    for current_root, dirs, files in os.walk(root_dir):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        rel_root = os.path.relpath(current_root, root_dir)
        for fname in files:
            if fname.startswith(skip_prefixes) or fname.endswith(skip_extensions):
                continue
            full_path = os.path.join(current_root, fname)
            arcname = fname if rel_root == '.' else os.path.join(rel_root, fname)
            zf.write(full_path, arcname)
`;

    execFile('python3', ['-c', pyScript, rootDir, tmpZip], { maxBuffer: 10 * 1024 * 1024 }, (err) => {
      if (err) {
        console.error('Failed to build project ZIP:', err);
        fs.rmSync(tmpZip, { force: true });
        res.status(500).json({ error: 'Failed to create project ZIP archive.' });
        return;
      }

      res.download(tmpZip, 'VazifaAI-github-apk.zip', (downloadErr) => {
        fs.rmSync(tmpZip, { force: true });
        if (downloadErr && !res.headersSent) {
          res.status(500).json({ error: 'Failed to download ZIP archive.' });
        }
      });
    });
  });

  // Conversations CRUD
  app.get('/api/conversations', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authedUser!;
    res.json({
      conversations: listUserConversations(user.id),
    });
  });

  app.post('/api/conversations', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authedUser!;
    const title = typeof req.body?.title === 'string' && req.body.title.trim()
      ? req.body.title.trim()
      : 'Yangi suhbat';
    const subject: SubjectMode = ['all', 'math', 'language', 'science'].includes(req.body?.subject)
      ? req.body.subject
      : 'all';
    const language: AppLanguage = ['uz', 'ru', 'en'].includes(req.body?.language)
      ? req.body.language
      : 'uz';

    const conversation = createConversation({
      userId: user.id,
      title,
      subject,
      language,
    });
    res.status(201).json({ conversation });
  });

  app.get('/api/conversations/:id', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authedUser!;
    const conversation = getUserConversation(user.id, req.params.id);
    if (!conversation) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json({ conversation });
  });

  app.delete('/api/conversations/:id', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authedUser!;
    const deleted = deleteUserConversation(user.id, req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Main AI homework solving endpoint (supports image + text + follow-ups)
  app.post('/api/ai/solve', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.authedUser!;
    const conversationId =
      typeof req.body?.conversationId === 'string' ? req.body.conversationId : undefined;
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const imageBase64Raw =
      typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64 : undefined;
    const imageMimeType =
      typeof req.body?.imageMimeType === 'string' ? req.body.imageMimeType : 'image/jpeg';
    const language: AppLanguage = ['uz', 'ru', 'en'].includes(req.body?.language)
      ? req.body.language
      : 'uz';
    const subject: SubjectMode = ['all', 'math', 'language', 'science'].includes(req.body?.subject)
      ? req.body.subject
      : 'all';

    if (!text && !imageBase64Raw) {
      res.status(400).json({ error: 'Please provide a question or an image.' });
      return;
    }

    // Clean optional data URL prefix if present
    const cleanBase64 = imageBase64Raw
      ? imageBase64Raw.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '')
      : undefined;

    // Server-side daily image limit enforcement
    const usageBefore = getUsageForUser(user);
    if (cleanBase64 && !usageBefore.isVip && (usageBefore.remainingToday ?? 0) <= 0) {
      res.status(429).json({
        code: 'DAILY_LIMIT_REACHED',
        error: 'Daily image submission limit (4/4) reached. Upgrade to VIP or try again tomorrow.',
        usage: usageBefore,
      });
      return;
    }

    // Server-side abuse / sabotage / profanity check
    const modCheck = detectAbusiveOrMaliciousPrompt(text);
    if (modCheck.flagged && !isAdminEmail(user.email)) {
      const savedImg = cleanBase64 ? saveUploadedImage(cleanBase64, imageMimeType) : undefined;
      createAbuseAlert({
        user,
        messageText: text || '[Image submission]',
        imageUrl: savedImg,
        reason: modCheck.reason!,
      });
      const warningMsg =
        language === 'uz'
          ? 'Yomon so‘zlar, buzg‘unchilik yoki tizimni buzishga urinish aniqlandi. Xabar administratorga yuborildi.'
          : language === 'ru'
            ? 'Обнаружено нарушение правил или попытка злоупотребления. Уведомление отправлено администратору.'
            : 'Inappropriate or abusive message detected. This incident has been reported to the administrator.';
      res.status(400).json({
        code: 'ABUSE_DETECTED',
        error: warningMsg,
      });
      return;
    }

    // Load or create conversation
    let conversation = conversationId ? getUserConversation(user.id, conversationId) : null;
    if (!conversation) {
      const autoTitle =
        text ||
        (language === 'uz'
          ? 'Rasmli uy vazifasi'
          : language === 'ru'
            ? 'Домашнее задание по фото'
            : 'Photo Homework');
      conversation = createConversation({
        userId: user.id,
        title: autoTitle,
        subject,
        language,
      });
    }

    try {
      const rawAnswerText = await generateHomeworkSolution({
        history: conversation.messages,
        currentText: text,
        currentImageBase64: cleanBase64,
        currentImageMimeType: imageMimeType,
        language,
        subject,
        uploadsDir: UPLOADS_DIR,
      });

      const savedImageUrl = cleanBase64
        ? saveUploadedImage(cleanBase64, imageMimeType)
        : undefined;

      if (rawAnswerText.startsWith('[ABUSE_FLAGGED]')) {
        const cleanedRefusal = rawAnswerText.replace(/^\[ABUSE_FLAGGED\]\s*/i, '').trim();
        if (!isAdminEmail(user.email)) {
          createAbuseAlert({
            user,
            messageText: text || '[Image submission]',
            imageUrl: savedImageUrl,
            reason: 'ai_flagged',
          });
        }
        const fallbackRefusal =
          language === 'uz'
            ? 'So‘rov qoidalarga zid deb topildi va administratorga xabar berildi.'
            : language === 'ru'
              ? 'Запрос нарушает правила и был передан администратору.'
              : 'Request flagged as inappropriate and reported to the administrator.';
        res.status(400).json({
          code: 'ABUSE_DETECTED',
          error: cleanedRefusal || fallbackRefusal,
        });
        return;
      }

      const answerText = rawAnswerText;

      const now = new Date().toISOString();
      const userMessage: ChatMessage = {
        id: `msg_${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`,
        role: 'user',
        text:
          text ||
          (language === 'uz'
            ? 'Rasmdagi vazifani yechib bering'
            : language === 'ru'
              ? 'Решите задание на фото'
              : 'Solve the problem in this image'),
        imageUrl: savedImageUrl,
        subject,
        createdAt: now,
      };

      const assistantMessage: ChatMessage = {
        id: `msg_${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`,
        role: 'assistant',
        text: answerText,
        subject,
        createdAt: new Date().toISOString(),
      };

      const updatedTitle =
        conversation.messages.length === 0
          ? text ||
            (language === 'uz'
              ? 'Rasmli vazifa tahlili'
              : language === 'ru'
                ? 'Разбор задания по фото'
                : 'Homework Photo Analysis')
          : undefined;

      const updatedConversation = appendMessagesToConversation(
        conversation.id,
        [userMessage, assistantMessage],
        updatedTitle,
      );

      const updatedUsage = cleanBase64
        ? incrementUserImageUsage(user)
        : getUsageForUser(user);

      res.json({
        conversation: updatedConversation,
        userMessage,
        assistantMessage,
        usage: updatedUsage,
      });
    } catch (err: unknown) {
      console.error('Gemini solve error:', err);
      const message =
        err instanceof Error ? err.message : 'Failed to analyze homework with Gemini AI.';
      res.status(502).json({
        error: message,
        usage: getUsageForUser(user),
      });
    }
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VazifaAI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
