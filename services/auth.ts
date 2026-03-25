import type { User, UserRole } from '@/types';
import { auth, db, isFirebaseConfigured } from './firebase';

let authModule: typeof import('firebase/auth') | null = null;
let firestoreModule: typeof import('firebase/firestore') | null = null;

const loadFirebaseModules = async () => {
  if (!isFirebaseConfigured() || !auth || !db) {
    return null;
  }
  if (!authModule || !firestoreModule) {
    [authModule, firestoreModule] = await Promise.all([
      import('firebase/auth'),
      import('firebase/firestore'),
    ]);
  }
  return { authModule, firestoreModule };
};

export const authService = {
  isConfigured: () => isFirebaseConfigured(),

  onAuthStateChange: (callback: (user: import('firebase/auth').User | null) => void) => {
    if (!auth) {
      console.warn('Firebase auth not configured');
      return () => {};
    }
    void loadFirebaseModules().then((modules) => {
      if (modules?.authModule) {
        modules.authModule.onAuthStateChanged(auth!, callback);
      }
    });
    return () => {};
  },

  registerWithEmail: async (
    email: string,
    password: string,
    name: string,
    phone: string,
    role: UserRole
  ): Promise<User> => {
    const modules = await loadFirebaseModules();
    if (!modules || !auth || !db) {
      throw new Error('Firebase not configured');
    }
    const { createUserWithEmailAndPassword, updateProfile } = modules.authModule;
    const { doc, setDoc, serverTimestamp } = modules.firestoreModule;

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    await updateProfile(firebaseUser, { displayName: name });

    const userData: User = {
      id: firebaseUser.uid,
      email,
      phone,
      name,
      role,
      isVerified: false,
      createdAt: new Date(),
      photoUrl: firebaseUser.photoURL || undefined,
    };

    await setDoc(doc(db, 'users', firebaseUser.uid), {
      ...userData,
      createdAt: serverTimestamp(),
    });

    return userData;
  },

  loginWithEmail: async (email: string, password: string): Promise<import('firebase/auth').User> => {
    const modules = await loadFirebaseModules();
    if (!modules || !auth) {
      throw new Error('Firebase not configured');
    }
    const { signInWithEmailAndPassword } = modules.authModule;
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  },

  loginWithPhone: async (verificationId: string, otp: string): Promise<import('firebase/auth').User> => {
    const modules = await loadFirebaseModules();
    if (!modules || !auth) {
      throw new Error('Firebase not configured');
    }
    const { PhoneAuthProvider, signInWithCredential } = modules.authModule;
    const credential = PhoneAuthProvider.credential(verificationId, otp);
    const userCredential = await signInWithCredential(auth, credential);
    return userCredential.user;
  },

  logout: async (): Promise<void> => {
    const modules = await loadFirebaseModules();
    if (!modules || !auth) {
      throw new Error('Firebase not configured');
    }
    const { signOut } = modules.authModule;
    await signOut(auth);
  },

  getUserData: async (uid: string): Promise<User | null> => {
    const modules = await loadFirebaseModules();
    if (!modules || !db) {
      throw new Error('Firebase not configured');
    }
    const { doc, getDoc } = modules.firestoreModule;
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
        ...data,
        id: uid,
        createdAt: data.createdAt?.toDate() || new Date(),
      } as User;
    }
    return null;
  },

  updateUserProfile: async (uid: string, updates: Partial<User>): Promise<void> => {
    const modules = await loadFirebaseModules();
    if (!modules || !db) {
      throw new Error('Firebase not configured');
    }
    const { doc, setDoc } = modules.firestoreModule;
    await setDoc(doc(db, 'users', uid), updates, { merge: true });
  },
};
