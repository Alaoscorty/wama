"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyFedaPayTransaction = exports.verifyOrderPaymentOnCreate = exports.resetPasswordWithSession = exports.verifySecurityAnswers = exports.hashSecurityAnswersOnUserWrite = void 0;
const crypto = __importStar(require("node:crypto"));
const https_1 = require("firebase-functions/v2/https");
const firestore_1 = require("firebase-functions/v2/firestore");
const firestore_2 = require("firebase-functions/v2/firestore");
const app_1 = require("firebase-admin/app");
const auth_1 = require("firebase-admin/auth");
const firestore_3 = require("firebase-admin/firestore");
(0, app_1.initializeApp)();
const adminAuth = (0, auth_1.getAuth)();
const adminDb = (0, firestore_3.getFirestore)();
function normalizeAnswer(input) {
    if (typeof input !== 'string')
        return '';
    return input.trim().toLowerCase();
}
function sha256Hex(input) {
    return crypto.createHash('sha256').update(input).digest('hex');
}
function hashAnswers(answers, salt) {
    return answers.map((a) => sha256Hex(`${salt}:${normalizeAnswer(a)}`));
}
function nowMillis() {
    return Date.now();
}
exports.hashSecurityAnswersOnUserWrite = (0, firestore_1.onDocumentWritten)({
    document: 'users/{uid}',
    region: 'europe-west1',
}, async (event) => {
    const after = event.data?.after;
    if (!after?.exists)
        return;
    const data = after.data();
    // Already hashed? Or no answers at all? Nothing to do.
    if (Array.isArray(data.securityAnswersHash))
        return;
    if (!Array.isArray(data.securityAnswers))
        return;
    const answersRaw = data.securityAnswers;
    const answers = answersRaw.map((a) => (typeof a === 'string' ? a : ''));
    if (answers.length === 0)
        return;
    const salt = crypto.randomBytes(16).toString('hex');
    const hashed = hashAnswers(answers, salt);
    await after.ref.set({
        securitySalt: salt,
        securityAnswersHash: hashed,
        securityAnswers: firestore_3.FieldValue.delete(),
    }, { merge: true });
});
exports.verifySecurityAnswers = (0, https_1.onCall)({
    region: 'europe-west1',
}, async (request) => {
    const identifier = request.data?.identifier;
    const answers = request.data?.answers;
    if (typeof identifier !== 'string' || !Array.isArray(answers) || answers.length === 0) {
        throw new https_1.HttpsError('invalid-argument', 'identifier/answers invalid');
    }
    const ident = identifier.trim();
    const answersStr = answers.map((a) => (typeof a === 'string' ? a : ''));
    // Try phone first, then email.
    const usersRef = adminDb.collection('users');
    const phoneSnap = await usersRef.where('phone', '==', ident).limit(1).get();
    const userSnap = phoneSnap.empty
        ? await usersRef.where('email', '==', ident).limit(1).get()
        : phoneSnap;
    if (userSnap.empty)
        return { user: null };
    const doc = userSnap.docs[0];
    const userData = doc.data();
    let ok = false;
    if (Array.isArray(userData.securityAnswersHash) && typeof userData.securitySalt === 'string') {
        const computed = hashAnswers(answersStr, userData.securitySalt);
        const stored = userData.securityAnswersHash;
        ok = computed.length === stored.length && computed.every((h, i) => h === stored[i]);
    }
    else if (Array.isArray(userData.securityAnswers)) {
        // Backward-compatible fallback (less secure).
        const stored = userData.securityAnswers.map((a) => (typeof a === 'string' ? normalizeAnswer(a) : ''));
        const computed = answersStr.map(normalizeAnswer);
        ok = computed.length === stored.length && computed.every((a, i) => a === stored[i]);
    }
    if (!ok)
        return { user: null };
    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(nowMillis() + 10 * 60 * 1000);
    await adminDb.collection('passwordResetSessions').doc(sessionId).set({
        uid: doc.id,
        identifier: ident,
        expiresAt,
        createdAt: firestore_3.FieldValue.serverTimestamp(),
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
});
exports.resetPasswordWithSession = (0, https_1.onCall)({
    region: 'europe-west1',
}, async (request) => {
    const uid = request.data?.uid;
    const sessionId = request.data?.sessionId;
    const newPassword = request.data?.newPassword;
    if (typeof uid !== 'string' || typeof sessionId !== 'string' || typeof newPassword !== 'string') {
        throw new https_1.HttpsError('invalid-argument', 'uid/sessionId/newPassword invalid');
    }
    if (newPassword.length < 6) {
        throw new https_1.HttpsError('invalid-argument', 'Password too short');
    }
    const sessionRef = adminDb.collection('passwordResetSessions').doc(sessionId);
    const snap = await sessionRef.get();
    if (!snap.exists) {
        throw new https_1.HttpsError('failed-precondition', 'Invalid session');
    }
    const session = snap.data();
    if (session.uid !== uid) {
        throw new https_1.HttpsError('permission-denied', 'Session uid mismatch');
    }
    const expiresAt = session.expiresAt?.toDate?.() ?? session.expiresAt;
    if (!(expiresAt instanceof Date) || expiresAt.getTime() < nowMillis()) {
        await sessionRef.delete().catch(() => { });
        throw new https_1.HttpsError('failed-precondition', 'Session expired');
    }
    await adminAuth.updateUser(uid, { password: newPassword });
    await sessionRef.delete().catch(() => { });
    return { ok: true };
});
async function verifyFedaPay(transactionId) {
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
    const json = (await res.json());
    const status = (json.transaction?.status || '').toString().toLowerCase();
    // Common statuses: approved, pending, canceled, declined (may vary)
    const approved = status === 'approved' || status === 'completed' || status === 'paid';
    return { ok: approved, status };
}
exports.verifyOrderPaymentOnCreate = (0, firestore_2.onDocumentCreated)({
    document: 'orders/{orderId}',
    region: 'europe-west1',
}, async (event) => {
    const snap = event.data;
    if (!snap?.exists)
        return;
    const data = snap.data();
    const paymentMethod = data.paymentMethod;
    const paymentReference = data.paymentReference;
    const paymentStatus = data.paymentStatus;
    if (!paymentReference || typeof paymentReference !== 'string')
        return;
    if (paymentMethod === 'cash_on_delivery')
        return;
    if (paymentStatus === 'paid')
        return;
    const result = await verifyFedaPay(paymentReference);
    await snap.ref.set({
        paymentStatus: result.ok ? 'paid' : 'failed',
        paymentVerifiedAt: firestore_3.FieldValue.serverTimestamp(),
        paymentGatewayStatus: result.status || null,
        updatedAt: firestore_3.FieldValue.serverTimestamp(),
    }, { merge: true });
});
exports.verifyFedaPayTransaction = (0, https_1.onCall)({
    region: 'europe-west1',
}, async (request) => {
    const transactionId = request.data?.transactionId;
    if (typeof transactionId !== 'string' || !transactionId.trim()) {
        throw new https_1.HttpsError('invalid-argument', 'transactionId required');
    }
    const result = await verifyFedaPay(transactionId.trim());
    return { ok: result.ok, status: result.status || null };
});
