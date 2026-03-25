import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const MOCK_USERS: Record<string, User> = {
  'customer1': {
    id: 'customer1',
    email: 'customer@wassa.com',
    phone: '+2250123456789',
    name: 'Jean Dupont',
    role: 'customer',
    isVerified: true,
    createdAt: new Date(),
    address: {
      id: 'addr1',
      label: 'Maison',
      street: 'Rue des Jardins',
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      latitude: 5.359951,
      longitude: -4.008256,
    },
  },
  'merchant1': {
    id: 'merchant1',
    email: 'merchant@wassa.com',
    phone: '+2250123456790',
    name: 'Marie Kouassi',
    role: 'merchant',
    isVerified: true,
    createdAt: new Date(),
  },
  'driver1': {
    id: 'driver1',
    email: 'driver@wassa.com',
    phone: '+2250123456791',
    name: 'Koffi Yao',
    role: 'driver',
    isVerified: true,
    createdAt: new Date(),
  },
};

export const [AuthContext, useAuth] = createContextHook(() => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('user');
        if (savedUser) {
          const user = JSON.parse(savedUser) as User;
          setState({
            user,
            isLoading: false,
            isAuthenticated: true,
          });
        } else {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      } catch {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };
    void loadUser();
  }, []);

  const login = useCallback(async (email: string, _password: string, role?: UserRole): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const userId = role ? `${role}1` : 'customer1';
    const user = MOCK_USERS[userId];
    
    if (user) {
      await AsyncStorage.setItem('user', JSON.stringify(user));
      setState({
        user,
        isLoading: false,
        isAuthenticated: true,
      });
      return true;
    }
    return false;
  }, []);

  const loginWithPhone = useCallback(async (phone: string, otp: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const user = Object.values(MOCK_USERS).find(u => u.phone === phone) ?? MOCK_USERS['customer1'];
    
    if (otp === '123456') {
      await AsyncStorage.setItem('user', JSON.stringify(user));
      setState({
        user,
        isLoading: false,
        isAuthenticated: true,
      });
      return true;
    }
    return false;
  }, []);

  const register = useCallback(async (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
  }): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newUser: User = {
      id: `${data.role}_${Date.now()}`,
      email: data.email,
      phone: data.phone,
      name: data.name,
      role: data.role,
      isVerified: false,
      createdAt: new Date(),
    };
    
    await AsyncStorage.setItem('user', JSON.stringify(newUser));
    setState({
      user: newUser,
      isLoading: false,
      isAuthenticated: true,
    });
    return true;
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem('user');
    setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    });
  }, []);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    if (state.user) {
      const updated = { ...state.user, ...updates };
      await AsyncStorage.setItem('user', JSON.stringify(updated));
      setState(prev => ({ ...prev, user: updated }));
    }
  }, [state.user]);

  return useMemo(() => ({
    ...state,
    login,
    loginWithPhone,
    register,
    logout,
    updateUser,
  }), [state, login, loginWithPhone, register, logout, updateUser]);
});
