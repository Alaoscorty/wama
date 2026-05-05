import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
  type QueryConstraint,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Order, OrderStatus, CartItem, CustomRequest } from '@/types';

// Lazy init avec message d'erreur explicite pour debug
const getOrdersCollection = () => {
  if (!db) {
    throw new Error(
      'Firebase db not configured. Vérifiez les variables EXPO_PUBLIC_FIREBASE_* dans .env ou eas.json'
    );
  }
  return collection(db, 'orders');
};

const toOrder = (snap: import('firebase/firestore').DocumentSnapshot): Order | null => {
  if (!snap.exists()) return null;
  const data: any = snap.data();
  return {
    ...data,
    id: snap.id,
    createdAt: data.createdAt?.toDate?.() || new Date(),
    updatedAt: data.updatedAt?.toDate?.() || new Date(),
    estimatedDeliveryTime: data.estimatedDeliveryTime?.toDate?.() || undefined,
    actualDeliveryTime: data.actualDeliveryTime?.toDate?.() || undefined,
  } as Order;
};

const toOrders = (snapshot: import('firebase/firestore').QuerySnapshot): Order[] => {
  return snapshot.docs.map((d) => {
    const data: any = d.data();
    return {
      ...data,
      id: d.id,
      createdAt: data.createdAt?.toDate?.() || new Date(),
      updatedAt: data.updatedAt?.toDate?.() || new Date(),
      estimatedDeliveryTime: data.estimatedDeliveryTime?.toDate?.() || undefined,
      actualDeliveryTime: data.actualDeliveryTime?.toDate?.() || undefined,
    } as Order;
  });
};

const subscribeOrders = (constraints: QueryConstraint[], cb: (orders: Order[]) => void): Unsubscribe => {
  const q = query(getOrdersCollection(), ...constraints);
  return onSnapshot(
    q,
    (snap) => cb(toOrders(snap)),
    (error) => {
      console.warn('ordersService subscribeOrders error:', error);
      cb([]);
    }
  );
};

export const ordersService = {
  createOrder: async (
    customerId: string,
    items: CartItem[],
    deliveryAddress: any,
    paymentMethod: string,
    storeId?: string,
    customRequest?: CustomRequest
  ): Promise<string> => {
    const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const deliveryFee = 1000;
    const serviceFee = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + serviceFee;

    const orderData = {
      customerId,
      storeId: storeId || null,
      driverId: null,
      type: customRequest ? 'custom' : 'classic',
      status: 'pending' as OrderStatus,
      items,
      customRequest: customRequest || null,
      subtotal,
      deliveryFee,
      serviceFee,
      discount: 0,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending',
      deliveryAddress,
      estimatedDeliveryTime: null,
      actualDeliveryTime: null,
      notes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(getOrdersCollection(), orderData);
    return docRef.id;
  },

  getOrderById: async (orderId: string): Promise<Order | null> => {
    if (!db) return null;
    const orderDoc = await getDoc(doc(db, 'orders', orderId));
    return toOrder(orderDoc);
  },

  getCustomerOrders: async (customerId: string): Promise<Order[]> => {
    const q = query(
      getOrdersCollection(),
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return toOrders(snapshot);
  },

  getMerchantOrders: async (storeId: string): Promise<Order[]> => {
    const q = query(
      getOrdersCollection(),
      where('storeId', '==', storeId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return toOrders(snapshot);
  },

  getDriverOrders: async (driverId: string): Promise<Order[]> => {
    const q = query(
      getOrdersCollection(),
      where('driverId', '==', driverId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return toOrders(snapshot);
  },

  getAvailableOrdersForDriver: async (): Promise<Order[]> => {
    const q = query(
      getOrdersCollection(),
      where('status', 'in', ['confirmed', 'ready']),
      where('driverId', '==', null),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return toOrders(snapshot);
  },

  updateOrderStatus: async (orderId: string, status: OrderStatus, driverId?: string): Promise<void> => {
    if (!db) throw new Error('Firebase db not configured');
    const updates: any = { status, updatedAt: serverTimestamp() };
    
    if (driverId) {
      updates.driverId = driverId;
    }
    
    if (status === 'delivered') {
      updates.actualDeliveryTime = serverTimestamp();
    }
    
    await updateDoc(doc(db, 'orders', orderId), updates);
  },

  acceptOrder: async (orderId: string, driverId: string): Promise<void> => {
    if (!db) throw new Error('Firebase db not configured');
    const now = Date.now();
    // Heuristic: mapTime (~20min) + 15min buffer = 35min
    const deadline = new Date(now + 35 * 60 * 1000);
    await updateDoc(doc(db, 'orders', orderId), {
      driverId,
      status: 'accepted',
      acceptedAt: serverTimestamp(),
      deliveryDeadlineAt: deadline,
      updatedAt: serverTimestamp(),
    } as any);
  },

  subscribeToOrder: (orderId: string, callback: (order: Order | null) => void) => {
    if (!db) {
      console.warn('ordersService.subscribeToOrder: db not available');
      callback(null);
      return () => {};
    }
    return onSnapshot(doc(db, 'orders', orderId), (doc) => {
      callback(toOrder(doc as any));
    });
  },

  subscribeCustomerOrders: (customerId: string, cb: (orders: Order[]) => void): Unsubscribe => {
    return subscribeOrders([where('customerId', '==', customerId), orderBy('createdAt', 'desc')], cb);
  },

  subscribeMerchantOrders: (storeId: string, cb: (orders: Order[]) => void): Unsubscribe => {
    return subscribeOrders([where('storeId', '==', storeId), orderBy('createdAt', 'desc')], cb);
  },

  subscribeDriverOrders: (driverId: string, cb: (orders: Order[]) => void): Unsubscribe => {
    return subscribeOrders([where('driverId', '==', driverId), orderBy('createdAt', 'desc')], cb);
  },

  subscribeAvailableOrdersForDriver: (cb: (orders: Order[]) => void): Unsubscribe => {
    return subscribeOrders(
      [
        where('status', 'in', ['confirmed', 'ready']),
        where('driverId', '==', null),
        orderBy('createdAt', 'desc'),
      ],
      cb
    );
  },
};
