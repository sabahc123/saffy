import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from 'expo-router/react-navigation';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { capExistingDueDates } from '@/utils/memory-scheduling';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // One-off: apply Decision 088's 6-month cap to already-scheduled due dates.
  useEffect(() => {
    capExistingDueDates();
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="create-topic" options={{ headerShown: false }} />
        <Stack.Screen name="topic-direction" options={{ headerShown: false }} />
        <Stack.Screen name="add-content" options={{ headerShown: false }} />
        <Stack.Screen name="topic-summary" options={{ headerShown: false }} />
        <Stack.Screen name="alternative-answers" options={{ headerShown: false }} />
        {/* No swipe-back during a lesson: leaving goes through the Quit Lesson confirmation. */}
        <Stack.Screen
          name="lesson"
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen name="results" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
