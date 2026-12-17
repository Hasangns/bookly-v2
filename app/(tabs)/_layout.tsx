import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { DESKTOP_MAX_WIDTH, useResponsive } from '@/hooks/useResponsive';

export default function TabLayout() {
  const { isDark } = useTheme();
  const { isDesktop } = useResponsive();
  // Masaüstünde gezinme üst çubuktadır (WebTopNav); ana sayfa dışındaki sekmeler ortalanır.
  const centered = isDesktop ? { width: '100%' as const, maxWidth: DESKTOP_MAX_WIDTH, alignSelf: 'center' as const } : undefined;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: isDark ? '#818CF8' : '#4F46E5',
        tabBarInactiveTintColor: isDark ? '#64748B' : '#94A3B8',
        sceneStyle: { backgroundColor: isDark ? '#020617' : '#F8FAFC' },
        tabBarStyle: isDesktop ? { display: 'none' } : {
          backgroundColor: isDark ? '#0F172A' : '#ffffff',
          borderTopColor: isDark ? '#1E293B' : '#e2e8f0',
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingBottom: Platform.OS === 'ios' ? 28 : 12,
          paddingTop: 8,
        },
        headerShown: false,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Keşfet',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass-outline" size={size || 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          sceneStyle: [{ backgroundColor: isDark ? '#020617' : '#F8FAFC' }, centered] as any,
          title: 'Randevularım',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size || 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          sceneStyle: [{ backgroundColor: isDark ? '#020617' : '#F8FAFC' }, centered] as any,
          title: 'Bildirimler',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="notifications-outline" size={size || 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          sceneStyle: [{ backgroundColor: isDark ? '#020617' : '#F8FAFC' }, centered] as any,
          title: 'Profil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size || 22} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
