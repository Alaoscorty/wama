import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService, loadFirebaseModules } from '@/services/auth';
import { auth } from '@/services/firebase';
import { initializePushNotifications, registerUserPushToken, unregisterUserPushToken } from '@/services/pushNotifications';
import type { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

let authUnsubscribe: (() => void) | null = null;

export const [AuthContext, useAuth] = createContextHook(() => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const modules = await loadFirebaseModules();
        if (modules && modules.authModule && auth && isMounted) {
          authUnsubscribe = modules.authModule.onAuthStateChanged(auth, async (firebaseUser) => {
            if (!isMounted) return;
            
            if (firebaseUser) {
              try {
                // ✅ Essayer de charger depuis Firestore
                const userData = await authService.getUserData(firebaseUser.uid);
                if (userData && isMounted) {
                  // ✅ Stocker dans AsyncStorage pour persistance
                  await AsyncStorage.setItem('user', JSON.stringify(userData));
                  setState({
                    user: userData,
                    isLoading: false,
                    isAuthenticated: true,
                  });
                } else if (isMounted) {
                  // 🟡 Firestore retourne null (document n'existe pas)
                  // C'est normal après une inscription (async Firestore write)
                  // Essayer de charger depuis AsyncStorage (dernière session valide)
                  const cachedUser = await AsyncStorage.getItem('user');
                  if (cachedUser) {
                    const parsedUser = JSON.parse(cachedUser);
                    // ✅ On garde l'utilisateur connecté même si Firestore échoue temporairement
                    console.log('Using cached user data after Firestore returned null');
                    setState({
                      user: parsedUser,
                      isLoading: false,
                      isAuthenticated: true,
                    });
                  } else {
                    // Nouveau utilisateur pas encore inscrit dans Firestore
                    // On garde Firebase Auth mais on n'a pas de données
                    console.log('New user - Firebase Auth OK but no Firestore data yet');
                    setState({
                      user: null,
                      isLoading: false,
                      isAuthenticated: true,
                    });
                  }
                }
              } catch (error: any) {
                // ✅ FIXE CRITICAL: Si Firestore échoue, on NE déconnecte PAS l'utilisateur
                // C'est probablement un problème de permissions Firestore (rules) ou de réseau
                console.warn('getUserData failed, trying cache:', error.message);
                
                const cachedUser = await AsyncStorage.getItem('user');
                if (cachedUser && isMounted) {
                  // ✅ On garde l'utilisateur connecté avec le cache
                  console.log('Using cached user data after Firestore error');
                  const parsedUser = JSON.parse(cachedUser);
                  setState({
                    user: parsedUser,
                    isLoading: false,
                    isAuthenticated: true,
                  });
                } else if (isMounted) {
                  // 🟡 Pas de cache - c'est un vrai problème
                  // Mais on garde l'utilisateur connecté dans Firebase Auth
                  console.log('No cache - using Firebase Auth only (user needs profile update)');
                  setState({
                    user: null,
                    isLoading: false,
                    isAuthenticated: true, // 🔥 GARDEZ-LE CONNECTÉ!
                  });
                }
              }
            } else {
              if (isMounted) {
                await AsyncStorage.removeItem('user');
                setState({ user: null, isLoading: false, isAuthenticated: false });
              }
            }
          });
        } else if (isMounted) {
          console.warn('AuthContext: Firebase modules not loaded or auth not available');
          setState({ user: null, isLoading: false, isAuthenticated: false });
        }
      } catch (error) {
        console.warn('Auth state change setup error:', error);
        if (isMounted) {
          setState({ user: null, isLoading: false, isAuthenticated: false });
        }
      }
    })();

    return () => {
      isMounted = false;
      if (authUnsubscribe) {
        authUnsubscribe();
        authUnsubscribe = null;
      }
    };
  }, []);

  useEffect(() => {
    void initializePushNotifications();
  }, []);

  useEffect(() => {
    if (!state.user?.id) return;
    void registerUserPushToken(state.user.id).catch((error) => {
      console.warn('Failed to register push token:', error);
    });
  }, [state.user?.id]);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      await authService.loginWithEmail(email, password);
      return true;
    } catch (error) {
      console.error('Erreur login:', error);
      return false;
    }
  }, []);

  const loginWithPhone = useCallback(async (phone: string, password: string): Promise<boolean> => {
    try {
      await authService.loginWithPhoneAndPassword(phone, password);
      return true;
    } catch (error) {
      console.error('Erreur login phone:', error);
      return false;
    }
  }, []);

  const register = useCallback(async (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
    securityQuestions?: string[];
    securityAnswers?: string[];
  }): Promise<boolean> => {
    try {
      const user = await authService.registerWithEmail(
        data.email,
        data.password,
        data.name,
        data.phone,
        data.role,
        data.securityQuestions,
        data.securityAnswers
      );
      // ✅ Même si Firestore fail, Firebase Auth est OK, l'utilisateur peut se connecter
      if (user) {
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Register error:', error.message || error);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (state.user?.id) {
        await unregisterUserPushToken(state.user.id);
      }
      await authService.logout();
    } catch (error) {
      console.warn('Logout cleanup failed:', error);
    }
    await AsyncStorage.removeItem('user');
    setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    });
  }, [state.user?.id]);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    if (state.user?.id) {
      await authService.updateUserProfile(state.user.id, updates);
    }
  }, [state.user?.id]);

  return useMemo(() => ({
    ...state,
    login,
    loginWithPhone,
    register,
    logout,
    updateUser,
  }), [state, login, loginWithPhone, register, logout, updateUser]);
});
