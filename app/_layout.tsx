import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';

import { ThemeContext } from '@/contexts/ThemeContext';
import { AuthContext, useAuth } from '@/contexts/AuthContext';
import { CartContext } from '@/contexts/CartContext';
import '@/translations/i18n';


void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && user && !['index', 'auth'].includes((router as any).pathname?.split('/')[1] || '')) {
      // Role already checked in layouts
    } else if (!isAuthenticated) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, user, router]);

  return (
    <Stack 
      screenOptions={{ 
        headerBackTitle: ' ', 
        headerStyle: {
          backgroundColor: 'transparent',
        },
        headerTintColor: '#007AFF',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 17,
        },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="admin" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="customer" options={{ headerShown: false }} />
      <Stack.Screen name="merchant" options={{ headerShown: false }} />
      <Stack.Screen name="driver" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeContext>
        <AuthContext>
          <CartContext>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <StatusBar style="dark" />
              <RootLayoutNav />
            </GestureHandlerRootView>
          </CartContext>
        </AuthContext>
      </ThemeContext>
    </QueryClientProvider>
  );
}

