import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppStore } from '@/store/useAppStore';
import { useNetworkSync } from '@/hooks/useNetworkSync';

export default function RootLayout() {
  const hydrate = useAppStore((s) => s.hydrate);

  useNetworkSync();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="consent" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="agriculture/index" />
        <Stack.Screen name="healthcare/index" />
        <Stack.Screen name="education/index" />
        <Stack.Screen name="schemes/index" />
        <Stack.Screen name="request-details/[id]" />
        <Stack.Screen name="request-details/escalate" />
        <Stack.Screen name="request-details/admin-demo" />
      </Stack>
    </SafeAreaProvider>
  );
}
