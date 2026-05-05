import { 
  collection, query, where, getDocs, onSnapshot, addDoc, updateDoc, deleteDoc, orderBy, 
  serverTimestamp, doc, getDoc 
} from 'firebase/firestore';

import { db } from './firebase';
import type { User, Store, Product, Order, Driver } from '@/types';

export const usersApi = {
  getByRole: async (role: string) => {
    if (!db) return [];
    const q = query(collection(db, 'users'), where('role', '==', role));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as User));
  },

  getById: async (id: string) => {
    if (!db) return null;
    const docSnap = await getDoc(doc(db, 'users', id));
    if (docSnap.exists()) return { id, ...docSnap.data() } as User;
    return null;
  },

  getAll: async () => {
    if (!db) return [];
    const snapshot = await getDocs(collection(db, 'users'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
  },
  realTime: (callback: (users: User[]) => void) => {
    if (!db) return;
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, snapshot => callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User))));
  },

  update: async (id: string, updates: Partial<User>) => {
    if (!db) return;
    await updateDoc(doc(db, 'users', id), updates);
  }
};

export const storesApi = {
  getAll: async () => {
    if (!db) return [];
    const snapshot = await getDocs(collection(db, 'shops'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Store));
  },
  getOpen: async () => {
    if (!db) return [];
    const q = query(collection(db, 'shops'), where('isOpen', '==', true));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Store));
  },
  getById: async (id: string) => {
    if (!db) return null;
    const docSnap = await getDoc(doc(db, 'shops', id));
    if (docSnap.exists()) return { id, ...docSnap.data() } as Store;
    return null;
  },
  update: async (id: string, updates: Partial<Store>) => {
    if (!db) return;
    await updateDoc(doc(db, 'shops', id), updates);
  }
};

export const productsApi = {
  getAll: async () => {
    if (!db) return [];
    const snapshot = await getDocs(collection(db, 'products'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  },
  getById: async (id: string) => {
    if (!db) return null;
    const docSnap = await getDoc(doc(db, 'products', id));
    if (docSnap.exists()) return { id: docSnap.id, ...docSnap.data() } as Product;
    return null;
  },
  getAvailable: async () => {
    if (!db) return [];
    const q = query(
      collection(db, 'products'),
      where('isAvailable', '==', true)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  },
  getByStore: async (storeId: string) => {
    if (!db) return [];
    const q = query(
      collection(db, 'products'),
      where('storeId', '==', storeId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  },
  create: async (product: Omit<Product, 'id'>) => {
    if (!db) return;
    return await addDoc(collection(db, 'products'), {
      ...product,
      createdAt: serverTimestamp()
    });
  },
  update: async (id: string, updates: Partial<Product>) => {
    if (!db) return;
    await updateDoc(doc(db, 'products', id), updates);
  },
  delete: async (id: string) => {
    if (!db) return;
    await deleteDoc(doc(db, 'products', id));
  }
};

export const ordersApi = {
  getAll: async () => {
    if (!db) return [];
    const snapshot = await getDocs(collection(db, 'orders'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
  },
  getById: async (id: string) => {
    if (!db) return null;
    const docSnap = await getDoc(doc(db, 'orders', id));
    if (docSnap.exists()) return { id: docSnap.id, ...docSnap.data() } as Order;
    return null;
  },
  getByCustomer: async (customerId: string) => {
    if (!db) return [];
    const q = query(collection(db, 'orders'), where('customerId', '==', customerId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
  },
  getByStore: async (storeId: string) => {
    if (!db) return [];
    const q = query(collection(db, 'orders'), where('storeId', '==', storeId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
  },
  getByDriver: async (driverId: string) => {
    if (!db) return [];
    const q = query(collection(db, 'orders'), where('driverId', '==', driverId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
  },
  getPending: async () => {
    if (!db) return [];
    const q = query(
      collection(db, 'orders'),
      where('status', 'in', ['ready']),
      where('driverId', '==', null)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
  },

  assignDriver: async (orderId: string, driverId: string) => {
    if (!db) return;
    const { updateDoc, doc, serverTimestamp } = await import('firebase/firestore');
    await updateDoc(doc(db, 'orders', orderId), {
      driverId,
      status: 'accepted' as const,
      updatedAt: serverTimestamp()
    });
  },
  realTime: (callback: (orders: Order[]) => void) => {
    if (!db) return;
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, snapshot => {
      const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      callback(orders);
    });
  },
  create: async (order: Omit<Order, 'id'>) => {
    if (!db) return;
    return await addDoc(collection(db, 'orders'), {
      ...order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  },
  updateStatus: async (id: string, status: string) => {
    if (!db) return;
    await updateDoc(doc(db, 'orders', id), {
      status,
      updatedAt: serverTimestamp()
    });
  }
};

export const driversApi = {
  getActive: async () => {
    if (!db) return [];
    const q = query(collection(db, 'drivers'), where('isAvailable', '==', true));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Driver));
  }
};

export const analyticsApi = {
  getStats: async () => {
    if (!db) {
      return {
        todayOrders: 0,
        todayRevenue: 0,
        monthlyRevenue: 0,
        activeDrivers: 0,
        openShops: 0,
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [todayOrdersSnap, monthPaidSnap, activeDriversSnap, openShopsSnap] = await Promise.all([
      getDocs(query(collection(db, 'orders'), where('createdAt', '>=', today))),
      getDocs(
        query(
          collection(db, 'wallets'),
          where('date', '>=', monthStart),
          where('status', '==', 'completed')
        )
      ),
      getDocs(query(collection(db, 'drivers'), where('isAvailable', '==', true))),
      getDocs(query(collection(db, 'shops'), where('isOpen', '==', true))),
    ]);

    let monthlyRevenue = 0;
    let todayRevenue = 0;
    monthPaidSnap.docs.forEach((d) => {
      const tx: any = d.data();
      const amount = typeof tx.amount === 'number' ? tx.amount : 0;
      const dte = tx.date?.toDate?.() || (tx.date instanceof Date ? tx.date : null);
      if (dte && dte >= today) todayRevenue += amount;
      monthlyRevenue += amount;
    });

    return {
      todayOrders: todayOrdersSnap.size,
      todayRevenue,
      monthlyRevenue,
      activeDrivers: activeDriversSnap.size,
      openShops: openShopsSnap.size,
    };
  }
};
