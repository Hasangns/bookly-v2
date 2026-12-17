import '../global.css';
import '@/components/nativewind';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import type React from 'react';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { WebTopNav } from '@/components/web/WebTopNav';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider } from 'expo-router';
import { DESKTOP_MAX_WIDTH, useResponsive } from '@/hooks/useResponsive';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';
import { BookingProvider } from '@/context/BookingContext';
import { FeedbackProvider } from '@/context/FeedbackContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

function NavigationStack() {
  const { isDark } = useTheme();
  const { isDesktop } = useResponsive();
  const pageBg = isDark ? '#020617' : '#F8FAFC';
  // Masaüstünde alt sayfalar (işletme detayı, randevu, AI…) ortalanmış okunabilir bir sütunda açılır.
  const detailContent = isDesktop
    ? { backgroundColor: pageBg, width: '100%' as const, maxWidth: 1080, alignSelf: 'center' as const }
    : { backgroundColor: pageBg };
  const modalPresentation = Platform.select({
    web: 'modal' as const,
    default: 'modal' as const,
  });

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavThemeProvider
        value={{
          ...(isDark ? DarkTheme : DefaultTheme),
          colors: { ...(isDark ? DarkTheme : DefaultTheme).colors, background: pageBg, card: isDark ? '#0F172A' : '#FFFFFF' },
        }}
      >
      <AppFrame isDark={isDark}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: detailContent,
          headerStyle: { backgroundColor: isDark ? '#0F172A' : '#FFFFFF' },
          headerTintColor: isDark ? '#F8FAFC' : '#0F172A',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ contentStyle: { backgroundColor: pageBg } }} />
        <Stack.Screen name="modal" options={{ presentation: modalPresentation }} />
        <Stack.Screen name="auth/modal" options={{ presentation: modalPresentation }} />
        <Stack.Screen name="favorites" />
        <Stack.Screen name="chat/index" />
        <Stack.Screen name="chat/[businessId]" />
        <Stack.Screen name="business/[id]" />
        <Stack.Screen name="ai-assistant" />
        <Stack.Screen name="loyalty" />
        <Stack.Screen name="reschedule/[appointmentId]" options={{ presentation: modalPresentation }} />
        <Stack.Screen name="booking/[id]" options={{ presentation: modalPresentation }} />
        <Stack.Screen name="receipt/[appointmentId]" options={{ presentation: modalPresentation }} />
        <Stack.Screen name="owner/dashboard" />
        <Stack.Screen name="owner/analytics" />
        <Stack.Screen name="owner/edit-profile" />
        <Stack.Screen name="owner/verification" />
        <Stack.Screen name="admin/index" />
        <Stack.Screen name="onboarding/interests" />
        <Stack.Screen name="review/[appointmentId]" options={{ presentation: modalPresentation }} />
      </Stack>
      </AppFrame>
      </NavThemeProvider>
    </>
  );
}

/**
 * Web düzeni: masaüstünde (≥1024px) sayfanın üstünde kalıcı bir gezinme çubuğu gösterilir ve
 * alt sekme çubuğu gizlenir. Daha dar ekranlarda mobil düzen tam genişlikte kullanılır.
 */
function AppFrame({ isDark, children }: { isDark: boolean; children: React.ReactNode }) {
  const { isDesktop } = useResponsive();
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={{ flex: 1, backgroundColor: isDark ? '#020617' : '#F8FAFC' }}>
      {isDesktop && <WebTopNav />}
      <DemoBanner />
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

export default function RootLayout() {
  // Statik HTML ile tarayıcıdaki ilk çizim aynı olsun diye (React #418 hydration hatası),
  // kayıtlı tema/oturum gibi tarayıcıya özgü veriler okunmadan önce bileşen bağlanmayı bekler.
  const [mounted, setMounted] = useState(Platform.OS !== 'web');
  useEffect(() => setMounted(true), []);

  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded || !mounted) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <BookingProvider>
          <FeedbackProvider>
            <NavigationStack />
          </FeedbackProvider>
        </BookingProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
