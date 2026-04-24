import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '@/services/auth';
import type { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export const [AuthContext, useAuth] = createContextHook(() => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChange(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userData = await authService.getUserData(firebaseUser.uid);
          if (userData) {
            await AsyncStorage.setItem('user', JSON.stringify(userData));
            setState({
              user: userData,
              isLoading: false,
              isAuthenticated: true,
            });
          }
        } catch {
          setState({ user: null, isLoading: false, isAuthenticated: false });
        }
      } else {
        await AsyncStorage.removeItem('user');
        setState({ user: null, isLoading: false, isAuthenticated: false });
      }
    });

    return unsubscribe;
  }, []);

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
      await authService.registerWithEmail(data.email, data.password, data.name, data.phone, data.role, data.securityQuestions, data.securityAnswers);
      return true;
    } catch (error: any) {
      console.error('Register error:', error.message || error);
      throw new Error(error.message || 'Erreur d\'inscription - vérifiez Firebase config');
    }
  }, []); 

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {}
    await AsyncStorage.removeItem('user');
    setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    });
  }, []);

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
