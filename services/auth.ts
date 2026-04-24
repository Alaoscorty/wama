import type { User, UserRole } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db, functions, isFirebaseConfigured } from './firebase';

let authModule: typeof import('firebase/auth') | null = null;
let firestoreModule: typeof import('firebase/firestore') | null = null;
let functionsModule: typeof import('firebase/functions') | null = null;

const loadFirebaseModules = async () => {
  if (!isFirebaseConfigured() || !auth || !db) {
    return null;
  }
  if (!authModule || !firestoreModule || !functionsModule) {
    [authModule, firestoreModule, functionsModule] = await Promise.all([
      import('firebase/auth'),
      import('firebase/firestore'),
      import('firebase/functions'),
    ]);
  }
  return { authModule, firestoreModule, functionsModule };
};

const RESET_SESSION_KEY_PREFIX = 'passwordResetSession:';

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
    role: UserRole,
    securityQuestions?: string[],
    securityAnswers?: string[]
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
      securityQuestions,
      securityAnswers,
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

  userExists: async (identifier: string): Promise<boolean> => {
    const modules = await loadFirebaseModules();
    if (!modules || !db) return false;
    const { collection, query, where, getDocs, limit } = modules.firestoreModule;
    const usersRef = collection(db, 'users');
    const phoneSnap = await getDocs(query(usersRef, where('phone', '==', identifier), limit(1)));
    if (!phoneSnap.empty) return true;
    const emailSnap = await getDocs(query(usersRef, where('email', '==', identifier), limit(1)));
    return !emailSnap.empty;
  },

  verifySecurityAnswers: async (identifier: string, answers: string[]): Promise<User | null> => {
    const modules = await loadFirebaseModules();
    if (!modules || !functions) {
      return null;
    }
    const { httpsCallable } = modules.functionsModule;
    const callable = httpsCallable(functions, 'verifySecurityAnswers');
    const res = await callable({ identifier, answers });

    const payload = res.data as any;
    const user = payload?.user as User | null | undefined;
    const sessionId = payload?.sessionId as string | undefined;
    if (user && sessionId) {
      await AsyncStorage.setItem(`${RESET_SESSION_KEY_PREFIX}${user.id}`, sessionId);
      return user;
    }
    return null;
  },

  resetPassword: async (uid: string, newPassword: string): Promise<void> => {
    const modules = await loadFirebaseModules();
    if (!modules || !functions) {
      throw new Error('Firebase not configured');
    }
    const sessionId = await AsyncStorage.getItem(`${RESET_SESSION_KEY_PREFIX}${uid}`);
    if (!sessionId) {
      throw new Error('Session de réinitialisation introuvable ou expirée');
    }
    const { httpsCallable } = modules.functionsModule;
    const callable = httpsCallable(functions, 'resetPasswordWithSession');
    await callable({ uid, sessionId, newPassword });
    await AsyncStorage.removeItem(`${RESET_SESSION_KEY_PREFIX}${uid}`);
  },

  loginWithPhoneAndPassword: async (phone: string, password: string): Promise<import('firebase/auth').User | null> => {
    const modules = await loadFirebaseModules();
    if (!modules || !auth || !db) {
      return null;
    }
    const { collection, query, where, getDocs } = modules.firestoreModule;
    const { signInWithEmailAndPassword } = modules.authModule;

    // Find user by phone
    const q = query(collection(db, 'users'), where('phone', '==', phone));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;

    const userDoc = snapshot.docs[0];
    const userData = userDoc.data() as User;
    
    try {
      const credential = await signInWithEmailAndPassword(auth, userData.email, password);
      return credential.user;
    } catch {
      return null;
    }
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
