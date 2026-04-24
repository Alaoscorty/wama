import type {
  Store,
  Product,
  Order,
  CartItem,
  CustomRequest,
  UserRole,
  OrderStatus,
} from '@/types';

import { 
  storesApi as firestoreStoresApi, 
  productsApi as firestoreProductsApi, 
  ordersApi as firestoreOrdersApi 
} from './firestore';
import { doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { uploadCustomRequestPhotoFromUri } from './upload';

export const storesApi = firestoreStoresApi;
export const productsApi = firestoreProductsApi;
export const ordersApi = firestoreOrdersApi;


export const customRequestsApi = {
  create: async (request: CustomRequest, customerId: string): Promise<Order> => {
    // Try to use user's saved address if available (no hardcoded address)
    let deliveryAddress: any = null;
    try {
      const userSnap = await getDoc(doc(db, 'users', customerId));
      const userData: any = userSnap.exists() ? userSnap.data() : null;
      deliveryAddress = userData?.address || null;
    } catch (e) {
      console.warn('customRequestsApi: failed to read user address', e);
    }

    const orderData = {
      customerId,
      type: 'custom' as const,
      status: 'pending' as const,
      items: [],
      customRequest: request,
      subtotal: request.budget,
      deliveryFee: 1000,
      serviceFee: Math.round(request.budget * 0.05),
      discount: 0,
      total: request.budget + 1000 + Math.round(request.budget * 0.05),
      paymentMethod: 'cash_on_delivery' as const,
      paymentStatus: 'pending' as const,
      deliveryAddress: deliveryAddress || ({
        id: 'addr_default',
        label: 'Livraison',
        street: 'Adresse non définie',
        city: 'Abidjan',
        country: "Côte d'Ivoire",
        latitude: 5.36,
        longitude: -4.008,
      } as any),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    } as any;
    const orderRef = await ordersApi.create(orderData);
    if (!orderRef) throw new Error('Failed to create order');

    // Upload optional images if caller passed local URIs in request.images
    const maybeUris = (request.images || []) as any[];
    const uris = maybeUris.filter((u) => typeof u === 'string' && u.startsWith('file'));
    if (uris.length) {
      try {
        const urls = await Promise.all(uris.map((u, i) => uploadCustomRequestPhotoFromUri(orderRef.id, i, u)));
        await ordersApi.updateStatus(orderRef.id, 'pending'); // touch updatedAt via existing helper
        // store urls under order customRequest.images (merge)
        const { updateDoc } = await import('firebase/firestore');
        await updateDoc(doc(db, 'orders', orderRef.id), {
          'customRequest.images': urls,
          updatedAt: serverTimestamp(),
        } as any);
      } catch (e) {
        console.warn('customRequestsApi: image upload failed', e);
      }
    }

    return { id: orderRef.id, ...orderData, createdAt: new Date(), updatedAt: new Date() } as Order;
  },
};

export { uploadProfilePhoto, uploadProductPhoto } from './upload';

