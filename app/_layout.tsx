import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import * as SplashScreen from "expo-splash-screen";

import { ThemeContext } from "@/contexts/ThemeContext";
import { AuthContext, useAuth } from "@/contexts/AuthContext";
import { CartContext } from "@/contexts/CartContext";

import { checkAppVersion } from "@/services/checkVersion";
import { checkOTAUpdate } from "@/services/otaUpdate";
import UpdateScreen from "@/app/screens/UpdateScreen";

import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from "expo-status-bar";

const queryClient = new QueryClient();

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;

  const [loading, setLoading] = useState(true);
  const [forceUpdate, setForceUpdate] = useState(false);
  const [message, setMessage] = useState("");

  // 🔥 VERSION CHECK + OTA
  useEffect(() => {
    (async () => {
      try {
        const res = await checkAppVersion();

        if (res.otaEnabled) {
          await checkOTAUpdate();
        }

        if (res.forceUpdate && res.isOutdated) {
          setForceUpdate(true);
          setMessage(res.updateMessage);
        }
      } catch (error) {
        console.warn("Startup error:", error);
      } finally {
        setLoading(false);
        await SplashScreen.hideAsync();
      }
    })();
  }, []);

  // 🔐 AUTH REDIRECT
  useEffect(() => {
    if (!loading && isAuthenticated === false) {
      routerRef.current.replace("/auth/login");
    }
  }, [isAuthenticated, loading]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (forceUpdate) {
    return <UpdateScreen message={message} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="auth" />
      <Stack.Screen name="customer" />
      <Stack.Screen name="merchant" />
      <Stack.Screen name="driver" />
      <Stack.Screen name="admin" />
    </Stack>
  );
}

export default function RootLayout() {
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

