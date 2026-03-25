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
} from 'firebase/firestore';
import { db } from './firebase';
import type { Order, OrderStatus, CartItem, CustomRequest } from '@/types';

const ordersCollection = collection(db, 'orders');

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

    const docRef = await addDoc(ordersCollection, orderData);
    return docRef.id;
  },

  getOrderById: async (orderId: string): Promise<Order | null> => {
    const orderDoc = await getDoc(doc(db, 'orders', orderId));
    if (orderDoc.exists()) {
      const data = orderDoc.data();
      return {
        ...data,
        id: orderDoc.id,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        estimatedDeliveryTime: data.estimatedDeliveryTime?.toDate() || undefined,
        actualDeliveryTime: data.actualDeliveryTime?.toDate() || undefined,
      } as Order;
    }
    return null;
  },

  getCustomerOrders: async (customerId: string): Promise<Order[]> => {
    const q = query(
      ordersCollection,
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      };
    }) as Order[];
  },

  getMerchantOrders: async (storeId: string): Promise<Order[]> => {
    const q = query(
      ordersCollection,
      where('storeId', '==', storeId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      };
    }) as Order[];
  },

  getDriverOrders: async (driverId: string): Promise<Order[]> => {
    const q = query(
      ordersCollection,
      where('driverId', '==', driverId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      };
    }) as Order[];
  },

  getAvailableOrdersForDriver: async (): Promise<Order[]> => {
    const q = query(
      ordersCollection,
      where('status', 'in', ['confirmed', 'ready']),
      where('driverId', '==', null),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      };
    }) as Order[];
  },

  updateOrderStatus: async (orderId: string, status: OrderStatus, driverId?: string): Promise<void> => {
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
    await updateDoc(doc(db, 'orders', orderId), {
      driverId,
      status: 'picked_up',
      updatedAt: serverTimestamp(),
    });
  },

  subscribeToOrder: (orderId: string, callback: (order: Order | null) => void) => {
    return onSnapshot(doc(db, 'orders', orderId), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        callback({
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as Order);
      } else {
        callback(null);
      }
    });
  },
};
