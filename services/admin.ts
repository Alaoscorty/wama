import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  getCountFromServer,
  doc,
  getDoc,
  addDoc,
  serverTimestamp,
  updateDoc,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { storesService } from './stores';
import type { Order, Product } from '@/types';

export const adminService = {
  getDashboardStats: async () => {
    if (!db) return {
      totalUsers: 0,
      todayOrders: 0,
      activeDrivers: 0,
      openShops: 0,
      todayRevenue: 0,
      monthlyRevenue: 0,
    };

    const [totalUsersSnap, todayOrdersSnap, stores] = await Promise.all([
      getCountFromServer(collection(db!, 'users')),
      getCountFromServer(query(
        collection(db!, 'orders'),
        where('createdAt', '>=', new Date().setHours(0,0,0,0))
      )),
      storesService.getAllStores()
    ]);

    const [activeDriversSnap, monthWalletSnap, todayWalletSnap] = await Promise.all([
      getCountFromServer(query(collection(db!, 'drivers'), where('isAvailable', '==', true))),
      getDocs(
        query(
          collection(db!, 'wallets'),
          where('date', '>=', new Date(new Date().getFullYear(), new Date().getMonth(), 1)),
          where('status', '==', 'completed')
        )
      ),
      getDocs(
        query(
          collection(db!, 'wallets'),
          where('date', '>=', new Date().setHours(0,0,0,0)),
          where('status', '==', 'completed')
        )
      ),
    ]);

    const openShops = stores.filter(store => store.isOpen).length;
    const sumTx = (snap: any) =>
      snap.docs.reduce((sum: number, d: any) => sum + (typeof d.data()?.amount === 'number' ? d.data().amount : 0), 0);

    return {
      totalUsers: totalUsersSnap.data().count,
      todayOrders: todayOrdersSnap.data().count,
      activeDrivers: activeDriversSnap.data().count,
      openShops,
      todayRevenue: sumTx(todayWalletSnap),
      monthlyRevenue: sumTx(monthWalletSnap),
    };
  },

  getAllOrders: async () => {
    if (!db) return [];
    const q = query(collection(db!, 'orders'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  subscribeAllOrders: (cb: (orders: Order[]) => void): Unsubscribe => {
    if (!db) return () => {};
    const q = query(collection(db!, 'orders'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs.map((d) => {
          const data: any = d.data();
          return {
            ...data,
            id: d.id,
            createdAt: data.createdAt?.toDate?.() || new Date(),
            updatedAt: data.updatedAt?.toDate?.() || new Date(),
          } as Order;
        });
        cb(rows);
      },
      (e) => {
        console.warn('adminService.subscribeAllOrders error:', e);
        cb([]);
      }
    );
  },

  updateOrderStatus: async (orderId: string, status: string) => {
    if (!db) return;
    const { updateDoc, doc, serverTimestamp } = await import('firebase/firestore');
    await updateDoc(doc(db, 'orders', orderId), { status, updatedAt: serverTimestamp() });
  },

  getAllProducts: async () => {
    if (!db) return [];
    const { query, collection, getDocs } = await import('firebase/firestore');
    const q = query(collection(db, 'products'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  subscribeAllProducts: (cb: (products: Product[]) => void): Unsubscribe => {
    if (!db) return () => {};
    const q = query(collection(db!, 'products'), orderBy('name', 'asc'));
    return onSnapshot(
      q,
      (snap) => cb(snap.docs.map((d) => ({ ...(d.data() as any), id: d.id } as Product))),
      (e) => {
        console.warn('adminService.subscribeAllProducts error:', e);
        cb([]);
      }
    );
  },

  deleteProduct: async (productId: string) => {
    if (!db) return;
    const { deleteDoc, doc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'products', productId));
  },

  banUser: async (userId: string) => {
    if (!db) return;
    await updateDoc(doc(db, 'users', userId), { banned: true, bannedAt: serverTimestamp() });
  },

  refundOrder: async (orderId: string) => {
    if (!db) return;
    const orderRef = doc(db, 'orders', orderId);
    const snap = await getDoc(orderRef);
    if (!snap.exists()) throw new Error('Order not found');
    const data: any = snap.data();
    const customerId = data.customerId as string | undefined;
    const total = typeof data.total === 'number' ? data.total : 0;
    if (!customerId) throw new Error('Missing customerId');

    await addDoc(collection(db, 'wallets'), {
      userId: customerId,
      type: 'refund',
      amount: total,
      method: 'cash',
      status: 'completed',
      reference: `refund:${orderId}`,
      date: serverTimestamp(),
      createdAt: serverTimestamp(),
    } as any);

    await updateDoc(orderRef, {
      paymentStatus: 'failed',
      refundedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    } as any);
  },
};

