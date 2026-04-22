import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_700Bold } from '@expo-google-fonts/inter';
import { View, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFinanceStore } from '../store/useFinanceStore';
import { initDatabase } from '../db/schema';
import * as SQLite from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import '../global.css';

export default function RootLayout() {
  const [dbIsReady, setDbIsReady] = useState(false);
  const { loadData, isLoading, isOnboarded } = useFinanceStore();
  const router = useRouter();
  const segments = useSegments();

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
  });

  useEffect(() => {
    async function setup() {
      try {
        const db = await SQLite.openDatabaseAsync('finance.db');
        await initDatabase(db);
        await loadData();
        setDbIsReady(true);
      } catch (e) {
        console.error("DB Init error", e);
      }
    }
    setup();
  }, [loadData]);

  useEffect(() => {
    if (!fontsLoaded || !dbIsReady || isLoading) return;

    const inOnboardingGroup = segments[0] === 'onboarding';

    if (!isOnboarded && !inOnboardingGroup) {
      // Not onboarded and not currently in the onboarding group
      router.replace('/onboarding/step1-balance');
    } else if (isOnboarded && inOnboardingGroup) {
      // Onboarded but stuck in onboarding
      router.replace('/(tabs)');
    }
  }, [fontsLoaded, dbIsReady, isLoading, isOnboarded, segments]);

  if (!fontsLoaded || !dbIsReady || isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#4ADE80" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ presentation: 'modal', headerShown: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
