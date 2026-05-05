import { collection, onSnapshot, query, where, type Unsubscribe } from 'firebase/firestore';
import { db } from './firebase';
import type { Store } from '@/types';

export const shopsService = {
  subscribeOpenShops: (cb: (shops: Store[]) => void): Unsubscribe => {
    if (!db) return () => {};
    const q = query(collection(db!, 'shops'), where('isOpen', '==', true));
    return onSnapshot(
      q,
      (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as any), id: d.id } as Store))),
      (e) => {
        console.warn('shopsService subscribeOpenShops error:', e);
        cb([]);
      }
    );
  },
};

