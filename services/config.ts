import { doc, getDoc, onSnapshot, setDoc, serverTimestamp, type Unsubscribe } from 'firebase/firestore';
import { db } from './firebase';

export type AppConfig = {
  commissionRate: number; // 0.15 = 15%
  driverMaxWarnings: number; // e.g. 3
  deliveryBaseMinutes: number; // e.g. 20
  deliveryBufferMinutes: number; // e.g. 15
  updatedAt?: Date;
};

// Lazy init : db peut être null si Firebase n'est pas configuré
const getRef = () => {
  if (!db) throw new Error('Firebase db not configured');
  return doc(db, 'appConfig', 'main');
};

const withDefaults = (raw: any): AppConfig => ({
  commissionRate: typeof raw?.commissionRate === 'number' ? raw.commissionRate : 0.15,
  driverMaxWarnings: typeof raw?.driverMaxWarnings === 'number' ? raw.driverMaxWarnings : 3,
  deliveryBaseMinutes: typeof raw?.deliveryBaseMinutes === 'number' ? raw.deliveryBaseMinutes : 20,
  deliveryBufferMinutes: typeof raw?.deliveryBufferMinutes === 'number' ? raw.deliveryBufferMinutes : 15,
  updatedAt: raw?.updatedAt?.toDate?.() || raw?.updatedAt,
});

export const configService = {
  get: async (): Promise<AppConfig> => {
    if (!db) return withDefaults(null);
    const snap = await getDoc(getRef());
    if (!snap.exists()) return withDefaults(null);
    return withDefaults(snap.data());
  },

  subscribe: (cb: (cfg: AppConfig) => void): Unsubscribe => {
    if (!db) {
      console.warn('configService.subscribe: db not available');
      cb(withDefaults(null));
      return () => {};
    }
    return onSnapshot(
      getRef(),
      (snap) => cb(withDefaults(snap.exists() ? snap.data() : null)),
      (e) => {
        console.warn('configService.subscribe error:', e);
        cb(withDefaults(null));
      }
    );
  },

  update: async (updates: Partial<AppConfig>) => {
    if (!db) throw new Error('Firebase db not configured');
    await setDoc(
      getRef(),
      {
        ...updates,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  },
};

