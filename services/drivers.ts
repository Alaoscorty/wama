import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Driver, Location } from '@/types';

export const driversService = {
  getDriverProfile: async (userId: string): Promise<Driver | null> => {
    if (!db) return null;
    const driverDoc = await getDoc(doc(db!, 'drivers', userId));
    if (driverDoc.exists()) {
      return { ...driverDoc.data(), id: driverDoc.id } as Driver;
    }
    return null;
  },

  createDriverProfile: async (userId: string, driverData: Partial<Driver>): Promise<void> => {
    if (!db) return;
    await setDoc(doc(db!, 'drivers', userId), {
      ...driverData,
      userId,
      isAvailable: false,
      rating: 0,
      totalDeliveries: 0,
      earnings: 0,
      createdAt: serverTimestamp(),
    });
  },

  updateDriverAvailability: async (userId: string, isAvailable: boolean): Promise<void> => {
    if (!db) return;
    await updateDoc(doc(db!, 'drivers', userId), {
      isAvailable,
      updatedAt: serverTimestamp(),
    });
  },

  updateDriverLocation: async (userId: string, location: Location): Promise<void> => {
    if (!db) return;
    await updateDoc(doc(db!, 'drivers', userId), {
      currentLocation: location,
      lastLocationUpdate: serverTimestamp(),
    });
  },

  updateDriverEarnings: async (userId: string, amount: number): Promise<void> => {
    if (!db) return;
    const driverRef = doc(db!, 'drivers', userId);
    const driverDoc = await getDoc(driverRef);
    
    if (driverDoc.exists()) {
      const currentEarnings = driverDoc.data().earnings || 0;
      const currentDeliveries = driverDoc.data().totalDeliveries || 0;
      
      await updateDoc(driverRef, {
        earnings: currentEarnings + amount,
        totalDeliveries: currentDeliveries + 1,
        updatedAt: serverTimestamp(),
      });
    }
  },

  subscribeToDriver: (userId: string, callback: (driver: Driver | null) => void) => {
    if (!db) return () => {};
    return onSnapshot(doc(db!, 'drivers', userId), (doc) => {
      if (doc.exists()) {
        callback({ ...doc.data(), id: doc.id } as Driver);
      } else {
        callback(null);
      }
    });
  },
};
