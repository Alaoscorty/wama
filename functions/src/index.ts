import * as crypto from 'node:crypto';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentWritten, onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onUserCreated } from 'firebase-functions/v2/auth';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

initializeApp();

const adminAuth = getAuth();
const adminDb = getFirestore();

function normalizeAnswer(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.trim().toLowerCase();
}

function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

function hashAnswers(answers: string[], salt: string): string[] {
  return answers.map((a) => sha256Hex(`${salt}:${normalizeAnswer(a)}`));
}

function nowMillis(): number {
  return Date.now();
}

function chunkArray<T>(array: T[], chunkSize: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    result.push(array.slice(i, i + chunkSize));
  }
  return result;
}

async function sendExpoPushMessages(messages: Array<Record<string, unknown>>): Promise<string[]> {
  if (messages.length === 0) return [];

  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'unknown error');
    console.warn('Expo push send failed:', response.status, errorText);
    return [];
  }

  const body = await response.json().catch(() => []);
  const invalidTokens: string[] = [];

  if (Array.isArray(body)) {
    body.forEach((ticket: any, index: number) => {
      if (ticket.status === 'error') {
        const token = messages[index]?.to;
        if (typeof token === 'string') {
          invalidTokens.push(token);
        }
        console.warn('Expo push ticket error:', ticket);
      }
    });
  }

  return invalidTokens;
}

export const createUserDocumentOnAuth = onUserCreated(
  {
    region: 'europe-west1',
  },
  async (event) => {
    const user = event.data;
    if (!user?.uid) return;

    const userRef = adminDb.collection('users').doc(user.uid);
    await userRef.set(
      {
        email: user.email ?? '',
        phone: user.phoneNumber ?? '',
        name: user.displayName ?? '',
        role: 'customer',
        isVerified: user.emailVerified ?? false,
        photoUrl: user.photoURL ?? null,
        notificationTokens: [],
        hasSecurityQuestions: false,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }
);

export const sendPushNotificationOnNotificationCreated = onDocumentCreated(
  {
    document: 'notifications/{notificationId}',
    region: 'europe-west1',
  },
  async (event) => {
    const snap = event.data;
    if (!snap?.exists) return;
    const notification = snap.data() as any;
    const userId = notification.userId;
    if (typeof userId !== 'string') return;

    const title = notification.title;
    const body = notification.body;
    if (typeof title !== 'string' || typeof body !== 'string') return;

    const userSnap = await adminDb.collection('users').doc(userId).get();
    if (!userSnap.exists) return;

    const userData = userSnap.data() as any;
    const tokens = Array.isArray(userData?.notificationTokens)
      ? userData.notificationTokens.filter((token: unknown) => typeof token === 'string')
      : [];

    if (tokens.length === 0) return;

    const messages = tokens.map((token: string) => ({
      to: token,
      title,
      body,
      data: notification.data ?? {},
      sound: 'default',
      priority: 'high',
    }));

    const invalidTokens: string[] = [];
    for (const chunk of chunkArray(messages, 100)) {
      invalidTokens.push(...(await sendExpoPushMessages(chunk)));
    }

    if (invalidTokens.length > 0) {
      await adminDb.collection('users').doc(userId).update({
        notificationTokens: FieldValue.arrayRemove(...invalidTokens),
      });
    }
  }
);

export const hashSecurityAnswersOnUserWrite = onDocumentWritten(
  {
    document: 'users/{uid}',
    region: 'europe-west1',
  },
  async (event) => {
    const after = event.data?.after;
    if (!after?.exists) return;
    const data = after.data() as Record<string, unknown>;

    // Already hashed? Or no answers at all? Nothing to do.
    if (Array.isArray(data.securityAnswersHash)) return;
    if (!Array.isArray(data.securityAnswers)) return;

    const answersRaw = data.securityAnswers as unknown[];
    const answers = answersRaw.map((a) => (typeof a === 'string' ? a : ''));
    if (answers.length === 0) return;

    const salt = crypto.randomBytes(16).toString('hex');
    const hashed = hashAnswers(answers, salt);

    await after.ref.set(
      {
        securitySalt: salt,
        securityAnswersHash: hashed,
        securityAnswers: FieldValue.delete(),
      },
      { merge: true }
    );
  }
);

export const verifySecurityAnswers = onCall(
  {
    region: 'europe-west1',
  },
  async (request) => {
    const identifier = request.data?.identifier;
    const answers = request.data?.answers;

    if (typeof identifier !== 'string' || !Array.isArray(answers) || answers.length === 0) {
      throw new HttpsError('invalid-argument', 'identifier/answers invalid');
    }

    const ident = identifier.trim();
    const answersStr = answers.map((a: unknown) => (typeof a === 'string' ? a : ''));

    // Try phone first, then email.
    const usersRef = adminDb.collection('users');
    const phoneSnap = await usersRef.where('phone', '==', ident).limit(1).get();
    const userSnap = phoneSnap.empty
      ? await usersRef.where('email', '==', ident).limit(1).get()
      : phoneSnap;

    if (userSnap.empty) return { user: null };

    const doc = userSnap.docs[0];
    const userData = doc.data() as Record<string, any>;

    let ok = false;
    if (Array.isArray(userData.securityAnswersHash) && typeof userData.securitySalt === 'string') {
      const computed = hashAnswers(answersStr, userData.securitySalt);
      const stored = userData.securityAnswersHash as string[];
      ok = computed.length === stored.length && computed.every((h, i) => h === stored[i]);
    } else if (Array.isArray(userData.securityAnswers)) {
      // Backward-compatible fallback (less secure).
      const stored = (userData.securityAnswers as unknown[]).map((a) => (typeof a === 'string' ? normalizeAnswer(a) : ''));
      const computed = answersStr.map(normalizeAnswer);
      ok = computed.length === stored.length && computed.every((a, i) => a === stored[i]);
    }

    if (!ok) return { user: null };

    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(nowMillis() + 10 * 60 * 1000);

    await adminDb.collection('passwordResetSessions').doc(sessionId).set({
      uid: doc.id,
      identifier: ident,
      expiresAt,
      createdAt: FieldValue.serverTimestamp(),
    });

    // Return a minimal safe user payload compatible with the app.
    const safeUser = {
      id: doc.id,
      email: userData.email ?? '',
      phone: userData.phone ?? '',
      name: userData.name ?? '',
      role: userData.role ?? 'customer',
      isVerified: !!userData.isVerified,
      photoUrl: userData.photoUrl ?? undefined,
      storeId: userData.storeId ?? undefined,
    };

    return { user: safeUser, sessionId };
  }
);

export const resetPasswordWithSession = onCall(
  {
    region: 'europe-west1',
  },
  async (request) => {
    const uid = request.data?.uid;
    const sessionId = request.data?.sessionId;
    const newPassword = request.data?.newPassword;

    if (typeof uid !== 'string' || typeof sessionId !== 'string' || typeof newPassword !== 'string') {
      throw new HttpsError('invalid-argument', 'uid/sessionId/newPassword invalid');
    }
    if (newPassword.length < 6) {
      throw new HttpsError('invalid-argument', 'Password too short');
    }

    const sessionRef = adminDb.collection('passwordResetSessions').doc(sessionId);
    const snap = await sessionRef.get();
    if (!snap.exists) {
      throw new HttpsError('failed-precondition', 'Invalid session');
    }

    const session = snap.data() as any;
    if (session.uid !== uid) {
      throw new HttpsError('permission-denied', 'Session uid mismatch');
    }

    const expiresAt: Date | undefined = session.expiresAt?.toDate?.() ?? session.expiresAt;
    if (!(expiresAt instanceof Date) || expiresAt.getTime() < nowMillis()) {
      await sessionRef.delete().catch(() => {});
      throw new HttpsError('failed-precondition', 'Session expired');
    }

    await adminAuth.updateUser(uid, { password: newPassword });
    await sessionRef.delete().catch(() => {});

    return { ok: true };
  }
);

type FedaPayTransactionResponse = {
  transaction?: {
    id?: number | string;
    status?: string;
    amount?: number;
    currency?: { iso?: string } | string;
    reference?: string;
  };
};

async function verifyFedaPay(transactionId: string): Promise<{ ok: boolean; status?: string }> {
  const secret = process.env.FEDAPAY_SECRET_KEY;
  if (!secret) {
    console.warn('FEDAPAY_SECRET_KEY missing; skipping verification');
    return { ok: false, status: 'missing_secret' };
  }

  const url = `https://api.fedapay.com/v1/transactions/${encodeURIComponent(transactionId)}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${secret}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.warn('FedaPay verify failed:', res.status, text);
    return { ok: false, status: `http_${res.status}` };
  }

  const json = (await res.json()) as FedaPayTransactionResponse;
  const status = (json.transaction?.status || '').toString().toLowerCase();
  // Common statuses: approved, pending, canceled, declined (may vary)
  const approved = status === 'approved' || status === 'completed' || status === 'paid';
  return { ok: approved, status };
}

export const verifyOrderPaymentOnCreate = onDocumentCreated(
  {
    document: 'orders/{orderId}',
    region: 'europe-west1',
  },
  async (event) => {
    const snap = event.data;
    if (!snap?.exists) return;
    const data = snap.data() as any;

    const paymentMethod = data.paymentMethod;
    const paymentReference = data.paymentReference;
    const paymentStatus = data.paymentStatus;

    if (!paymentReference || typeof paymentReference !== 'string') return;
    if (paymentMethod === 'cash_on_delivery') return;
    if (paymentStatus === 'paid') return;

    const result = await verifyFedaPay(paymentReference);

    await snap.ref.set(
      {
        paymentStatus: result.ok ? 'paid' : 'failed',
        paymentVerifiedAt: FieldValue.serverTimestamp(),
        paymentGatewayStatus: result.status || null,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }
);

export const verifyFedaPayTransaction = onCall(
  {
    region: 'europe-west1',
  },
  async (request) => {
    const transactionId = request.data?.transactionId;
    if (typeof transactionId !== 'string' || !transactionId.trim()) {
      throw new HttpsError('invalid-argument', 'transactionId required');
    }
    const result = await verifyFedaPay(transactionId.trim());
    return { ok: result.ok, status: result.status || null };
  }
);

// ---- Driver warnings / delivery deadlines ----
// Every 5 minutes: cancel overdue deliveries and add a warning.
export const cancelOverdueDeliveries = onSchedule(
  {
    schedule: 'every 5 minutes',
    region: 'europe-west1',
  },
  async () => {
    const now = new Date();
    const ordersSnap = await adminDb
      .collection('orders')
      .where('status', 'in', ['accepted', 'picked_up', 'in_delivery'])
      .where('deliveryDeadlineAt', '<=', now)
      .limit(50)
      .get();

    if (ordersSnap.empty) return;

    const batch = adminDb.batch();

    for (const docSnap of ordersSnap.docs) {
      const order: any = docSnap.data();
      const driverId = typeof order.driverId === 'string' ? order.driverId : null;

      // Re-open for other drivers, clear assignment, mark cancelled_for_timeout
      batch.set(
        docSnap.ref,
        {
          status: 'ready',
          driverId: null,
          cancelledFor: 'timeout',
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      if (driverId) {
        const warnRef = adminDb.collection('driverWarnings').doc(driverId);
        batch.set(
          warnRef,
          {
            driverId,
            count: FieldValue.increment(1),
            lastWarningAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
      }
    }

    await batch.commit();
  }
);

