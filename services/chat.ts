import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type { ChatMessage } from '@/types';

// Lazy init : db peut être null si Firebase n'est pas configuré
const getMessagesCollection = () => {
  if (!db) throw new Error('Firebase db not configured');
  return collection(db, 'messages');
};

export const chatService = {
  sendMessage: async (
    orderId: string,
    senderId: string,
    senderType: 'customer' | 'driver' | 'merchant' | 'system',
    content: string,
    type: 'text' | 'image' | 'location' = 'text'
  ): Promise<string> => {
    const docRef = await addDoc(getMessagesCollection(), {
      orderId,
      senderId,
      senderType,
      content,
      type,
      createdAt: serverTimestamp(),
      isRead: false,
    });
    return docRef.id;
  },

  getMessagesForOrder: async (orderId: string): Promise<ChatMessage[]> => {
    const q = query(
      getMessagesCollection(),
      where('orderId', '==', orderId),
      orderBy('createdAt', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt?.toDate() || new Date(),
      };
    }) as ChatMessage[];
  },

  subscribeToMessages: (orderId: string, callback: (messages: ChatMessage[]) => void) => {
    const q = query(
      getMessagesCollection(),
      where('orderId', '==', orderId),
      orderBy('createdAt', 'asc')
    );
    
    return onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate() || new Date(),
        };
      }) as ChatMessage[];
      callback(messages);
    });
  },

  markMessagesAsRead: async (orderId: string, userId: string): Promise<void> => {
    const q = query(
      getMessagesCollection(),
      where('orderId', '==', orderId),
      where('senderId', '!=', userId),
      where('isRead', '==', false)
    );
    
    const snapshot = await getDocs(q);
    const updates = snapshot.docs.map((doc) =>
      updateDoc(doc.ref, { isRead: true })
    );
    
    await Promise.all(updates);
  },

  sendOrderMessage: async (
    orderId: string,
    senderId: string,
    senderType: 'customer' | 'driver' | 'merchant' | 'system',
    content: string
  ) => {
    return await chatService.sendMessage(orderId, senderId, senderType, content, 'text');
  },
};
