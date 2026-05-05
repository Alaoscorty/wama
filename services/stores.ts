import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Store, Product, StoreCategory } from '@/types';

// NOTE: L'app (UI) lit directement `shops` dans certains écrans (ex: merchant profile).
// On centralise donc la source de vérité sur `shops`.
// Lazy init : db peut être null si Firebase n'est pas configuré
const getStoresCollection = () => {
  if (!db) throw new Error('Firebase db not configured');
  return collection(db, 'shops');
};
const getProductsCollection = () => {
  if (!db) throw new Error('Firebase db not configured');
  return collection(db, 'products');
};

export const storesService = {
  getAllStores: async (category?: StoreCategory): Promise<Store[]> => {
    const storesCollection = getStoresCollection();
    let q = query(storesCollection, where('isActive', '==', true), orderBy('rating', 'desc'));
    
    if (category) {
      q = query(storesCollection, where('category', '==', category), where('isActive', '==', true));
    }
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as Store[];
  },

  getStoreById: async (storeId: string): Promise<Store | null> => {
    if (!db) return null;
    const storeDoc = await getDoc(doc(db, 'shops', storeId));
    if (storeDoc.exists()) {
      return { ...storeDoc.data(), id: storeDoc.id } as Store;
    }
    return null;
  },

  getStoreByOwner: async (ownerId: string): Promise<Store | null> => {
    const storesCollection = getStoresCollection();
    const q = query(storesCollection, where('ownerId', '==', ownerId));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return { ...doc.data(), id: doc.id } as Store;
    }
    return null;
  },

  createStore: async (store: Omit<Store, 'id'>): Promise<string> => {
    const docRef = await addDoc(getStoresCollection(), {
      ...store,
      createdAt: serverTimestamp(),
      rating: 0,
      reviewCount: 0,
      isActive: true,
    });
    return docRef.id;
  },

  updateStore: async (storeId: string, updates: Partial<Store>): Promise<void> => {
    if (!db) throw new Error('Firebase db not configured');
    await updateDoc(doc(db, 'shops', storeId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  subscribeStores: (category: StoreCategory | undefined, callback: (stores: Store[]) => void): Unsubscribe => {
    const storesCollection = getStoresCollection();
    let q = query(storesCollection, where('isActive', '==', true), orderBy('rating', 'desc'));
    if (category) {
      q = query(storesCollection, where('category', '==', category), where('isActive', '==', true));
    }
    return onSnapshot(
      q,
      (snap) => callback(snap.docs.map((d) => ({ ...(d.data() as any), id: d.id } as Store))),
      (e) => {
        console.warn('storesService subscribeStores error:', e);
        callback([]);
      }
    );
  },

  getProductsByStore: async (storeId: string): Promise<Product[]> => {
    const productsCollection = getProductsCollection();
    const q = query(productsCollection, where('storeId', '==', storeId), where('isAvailable', '==', true));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as Product[];
  },

  subscribeProductsByStore: (storeId: string, callback: (products: Product[]) => void): Unsubscribe => {
    const productsCollection = getProductsCollection();
    const q = query(productsCollection, where('storeId', '==', storeId));
    return onSnapshot(
      q,
      (snapshot) => {
        const products = snapshot.docs.map((d) => ({ ...(d.data() as any), id: d.id } as Product));
        callback(products);
      },
      (error) => {
        console.warn('storesService subscribeProductsByStore error:', error);
        callback([]);
      }
    );
  },

  getProductById: async (productId: string): Promise<Product | null> => {
    if (!db) return null;
    const productDoc = await getDoc(doc(db, 'products', productId));
    if (productDoc.exists()) {
      return { ...productDoc.data(), id: productDoc.id } as Product;
    }
    return null;
  },

  createProduct: async (product: Omit<Product, 'id'>): Promise<string> => {
    const docRef = await addDoc(getProductsCollection(), {
      ...product,
      createdAt: serverTimestamp(),
      rating: 0,
      reviewCount: 0,
    });
    return docRef.id;
  },

  updateProduct: async (productId: string, updates: Partial<Product>): Promise<void> => {
    if (!db) throw new Error('Firebase db not configured');
    await updateDoc(doc(db, 'products', productId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  deleteProduct: async (productId: string): Promise<void> => {
    if (!db) throw new Error('Firebase db not configured');
    await deleteDoc(doc(db, 'products', productId));
  },
};
