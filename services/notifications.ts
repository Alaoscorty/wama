import { 
  collection, query, where, getDocs, onSnapshot, addDoc, updateDoc, deleteDoc, 
  orderBy, limit, doc 
} from 'firebase/firestore';
import { db } from './firebase';
import type { Notification } from '@/types';

export const notificationsApi = {
  send: async (notification: Omit<Notification, 'id' | 'createdAt'>) => {
    if (!db) return;
    return await addDoc(collection(db!, 'notifications'), {
      ...notification,
      createdAt: new Date()
    });
  },
  sendGlobal: async (title: string, body: string, type: 'order' | 'promo' | 'system' | 'chat') => {
    // Mock all users, real → FCM topics
    if (!db) return;
    const batchSize = 100;
    // Query users limit batchSize
    const q = query(
      collection(db!, 'users'),
      limit(batchSize)
    );
    const snapshot = await getDocs(q);
    snapshot.docs.forEach(async (userDoc) => {
      await notificationsApi.send({
        userId: userDoc.id,
        title,
        body,
        type,
        isRead: false
      });
    });
  },
  getForUser: async (userId: string, limitNum = 20) => {
    if (!db) return [];
    const q = query(
      collection(db!, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitNum)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
  },
  realTime: (userId: string, callback: (notifs: Notification[]) => void) => {
    if (!db) return;
    const q = query(
      collection(db!, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    return onSnapshot(q, snapshot => {
      const notifs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
      callback(notifs);
    });
  },
  markAsRead: async (notifId: string) => {
    if (!db) return;
    await updateDoc(doc(db!, 'notifications', notifId), { isRead: true });
  },
  delete: async (notifId: string) => {
    if (!db) return;
    await deleteDoc(doc(db!, 'notifications', notifId));
  }
};

// Trigger notifications
export const triggerOrderNotification = async (orderId: string, status: string, userId: string, type: 'customer' | 'merchant' | 'driver') => {
  const messages = {
    'confirmed': 'Commande confirmée, en préparation',
    'in_delivery': 'Livreur assigné, en route',
    'delivered': 'Livraison réussie ! Profitez'
  };
  const message = messages[status as keyof typeof messages];
  if (message) {
    await notificationsApi.send({
      userId,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} mise à jour`,
      body: message,
      type: 'order' as const,
      isRead: false
    });
  }
};

