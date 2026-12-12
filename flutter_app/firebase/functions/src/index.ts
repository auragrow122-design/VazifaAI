import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import * as admin from 'firebase-admin';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

admin.initializeApp();
const db = admin.firestore();
const geminiApiKey = defineSecret('GEMINI_API_KEY');

const VIP_EMAIL = 'auragrow122@gmail.com';
const DAILY_IMAGE_LIMIT = 4;

export const solveHomework = onCall(
  { secrets: [geminiApiKey], region: 'us-central1' },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Google Sign-In required.');
    }

    const uid = request.auth.uid;
    const email = (request.auth.token.email ?? '').toLowerCase();
    const isVip = email === VIP_EMAIL;

    const {
      conversationId,
      text = '',
      imageBase64,
      imageMimeType = 'image/jpeg',
      imageUrl,
      language = 'uz',
    } = request.data as {
      conversationId?: string;
      text?: string;
      imageBase64?: string;
      imageMimeType?: string;
      imageUrl?: string;
      language?: 'uz' | 'ru' | 'en';
    };

    if (!text.trim() && !imageBase64) {
      throw new HttpsError('invalid-argument', 'Provide a question or image.');
    }

    const todayKey = new Date().toISOString().slice(0, 10);
    const userRef = db.collection('users').doc(uid);

    // Server-side daily limit & VIP verification inside Firestore transaction
    const usageState = await db.runTransaction(async (tx) => {
      const snap = await tx.get(userRef);
      const data = snap.data() ?? {};
      const lastDate = data.lastUsageDate as string | undefined;
      const currentCount = lastDate === todayKey ? Number(data.dailyImageCount ?? 0) : 0;

      if (imageBase64 && !isVip && currentCount >= DAILY_IMAGE_LIMIT) {
        throw new HttpsError(
          'resource-exhausted',
          'Daily limit of 4 images reached. Upgrade to VIP or return tomorrow.',
        );
      }

      const nextCount = imageBase64 ? currentCount + 1 : currentCount;
      tx.set(
        userRef,
        {
          email,
          isVip,
          lastUsageDate: todayKey,
          dailyImageCount: nextCount,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

      return {
        usedToday: nextCount,
        remainingToday: isVip ? null : Math.max(0, DAILY_IMAGE_LIMIT - nextCount),
        isVip,
      };
    });

    const ai = new GoogleGenAI({ apiKey: geminiApiKey.value() });
    const langInstruction =
      language === 'uz'
        ? "Respond in natural Uzbek (O'zbek tili) with step-by-step explanations."
        : language === 'ru'
          ? 'Respond in clear Russian with step-by-step explanations.'
          : 'Respond in clear English with step-by-step explanations.';

    const parts: Array<Record<string, unknown>> = [];
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }
    parts.push({
      text: text.trim() || 'Solve the homework problem shown in the image step by step.',
    });

    const result = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction: `You are VazifaAI homework tutor. ${langInstruction}`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
      },
    });

    const answer = result.text?.trim() ?? 'Unable to generate response.';

    const convRef = conversationId
      ? db.collection('conversations').doc(conversationId)
      : db.collection('conversations').doc();

    await convRef.set(
      {
        userId: uid,
        title: (text.trim() || 'Homework Photo').slice(0, 80),
        language,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    const msgsRef = convRef.collection('messages');
    await msgsRef.add({
      role: 'user',
      text: text.trim() || 'Photo homework',
      imageUrl: imageUrl ?? null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await msgsRef.add({
      role: 'assistant',
      text: answer,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return {
      conversationId: convRef.id,
      answer,
      usage: usageState,
    };
  },
);
