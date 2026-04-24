import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export const badgesService = {
  activateBadge: async (userId: string, badgeId: string, metadata?: Record<string, unknown>) => {
    if (!db) return;
    await addDoc(collection(db, 'userBadges'), {
      userId,
      badgeId,
      metadata: metadata || null,
      createdAt: serverTimestamp(),
    });
  },

  adminBadgeAction: async (adminId: string, actionId: string) => {
    if (!db) return;
    await addDoc(collection(db, 'adminActions'), {
      adminId,
      actionId,
      createdAt: serverTimestamp(),
    });
  },
};

