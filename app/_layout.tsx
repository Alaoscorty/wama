import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';

import { ThemeContext , useTheme } from '@/contexts/ThemeContext';
import { AuthContext } from '@/contexts/AuthContext';
import { CartContext } from '@/contexts/CartContext';
import '@/translations/i18n';


void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  const { isDark } = useTheme();
  return (
    <Stack 
      screenOptions={{ 
        headerBackTitle: ' ', 
        headerBackTitleVisible: false,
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
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="customer" options={{ headerShown: false }} />
      <Stack.Screen name="merchant" options={{ headerShown: false }} />
      <Stack.Screen name="driver" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const { isDark } = useTheme();
  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeContext>
        <AuthContext>
          <CartContext>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <StatusBar style={isDark ? "light" : "dark"} />
              <RootLayoutNav />
            </GestureHandlerRootView>
          </CartContext>
        </AuthContext>
      </ThemeContext>
    </QueryClientProvider>
  );
}

