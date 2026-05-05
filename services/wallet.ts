import { collection, query, where, getDocs, addDoc, orderBy, limit } from 'firebase/firestore';

import { db } from './firebase';
import type { WalletTransaction } from '@/types';

export const walletApi = {
  getBalance: async (userId: string) => {
    if (!db) return 0;
    // Query transactions sum (deposit/withdraw/commission) - withdraw
  const q = query(
      collection(db!, 'wallets'),
      where('userId', '==', userId),
      orderBy('date', 'desc'),
      limit(50)
    );

    const snapshot = await getDocs(q);
    let balance = 0;
    snapshot.docs.forEach(doc => {
      const tx = doc.data() as WalletTransaction;
      if (tx.type === 'deposit' || tx.type === 'commission') balance += tx.amount;
      if (tx.type === 'withdraw' || tx.type === 'payment') balance -= tx.amount;
    });
    return Math.max(0, balance);
  },
  addTransaction: async (tx: Omit<WalletTransaction, 'id'>) => {
    if (!db) return;
    return await addDoc(collection(db!, 'wallets'), {
      ...tx,
      date: new Date(),
      status: 'completed'
    });
  },
  withdraw: async (userId: string, amount: number, method: 'momo' | 'stripe' | 'paypal' | 'cash') => {

    const txId = await walletApi.addTransaction({
      userId,
      type: 'withdraw',
      amount,
      method,
      status: 'pending',
      date: new Date()
    });
    // Integrate Stripe/MoMo webhook update status
    return txId;
  },
  deposit: async (userId: string, amount: number, method: 'momo' | 'stripe' | 'paypal' | 'cash') => {

    return await walletApi.addTransaction({
      userId,
      type: 'deposit',
      amount,
      method,
      status: 'completed',
      date: new Date()
    });
  },
  getTransactions: async (userId: string) => {
    if (!db) return [];
    const q = query(
      collection(db, 'wallets'),
      where('userId', '==', userId),
      orderBy('date', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WalletTransaction));
  },

  getAllTransactions: async (limitNum = 100) => {
    if (!db) return [];
    const q = query(collection(db, 'wallets'), orderBy('date', 'desc'), limit(limitNum));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WalletTransaction));
  }
};

