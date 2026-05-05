import {
  addDoc,
  collection,
  doc,
  getDoc,
  query,
  serverTimestamp,
  setDoc,
  where,
  type DocumentReference,
} from 'firebase/firestore';
import { db } from './firebase';

export type Conversation = {
  id: string;
  orderId: string;
  participantIds: string[];
  createdAt: Date;
  updatedAt: Date;
};

export const conversationsService = {
  // One conversation per order (simple + scalable)
  ensureForOrder: async (orderId: string, participantIds: string[]): Promise<string> => {
    if (!db) throw new Error('Firebase not configured');

    const convRef = doc(db!, 'conversations', orderId) as DocumentReference;
    const snap = await getDoc(convRef);
    if (snap.exists()) return snap.id;

    await setDoc(convRef, {
      orderId,
      participantIds: Array.from(new Set(participantIds)).filter(Boolean),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return convRef.id;
  },

  queryByParticipant: (userId: string) => {
    if (!db) throw new Error('Firebase not configured');
    return query(collection(db!, 'conversations'), where('participantIds', 'array-contains', userId));
  },
};

