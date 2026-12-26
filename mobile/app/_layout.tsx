import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { ProgressProvider, useProgress } from '@/src/lib/progress';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ProgressProvider>
      <RootNav />
    </ProgressProvider>
  );
}

function RootNav() {
  const scheme = useColorScheme() ?? 'light';
  const { ready } = useProgress();
  const c = Colors[scheme];

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: c.background, card: c.background, text: c.text, border: c.line, primary: c.text } };

  return (
    <ThemeProvider value={theme}>
      <Stack screenOptions={{ headerBackTitle: 'Atrás' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="lesson/[topic]" options={{ title: 'Lección' }} />
        <Stack.Screen name="baseline" options={{ title: 'Punto de partida' }} />
        <Stack.Screen name="recall" options={{ title: 'Práctica' }} />
        <Stack.Screen name="dictation" options={{ title: 'Dictado' }} />
        <Stack.Screen name="plan" options={{ title: 'Mi plan' }} />
        <Stack.Screen name="keys" options={{ title: 'Claves' }} />
        <Stack.Screen name="mock" options={{ title: 'Simulacro' }} />
        <Stack.Screen name="drill" options={{ title: 'Práctica' }} />
        <Stack.Screen name="practice/[mode]" options={{ title: 'Práctica' }} />
      </Stack>
    </ThemeProvider>
  );
}
