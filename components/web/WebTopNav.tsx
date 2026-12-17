import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useBooking } from '@/context/BookingContext';
import { useTheme } from '@/context/ThemeContext';
import { DESKTOP_MAX_WIDTH } from '@/hooks/useResponsive';
import { ThemeIcon } from '@/components/motion/ThemeIcon';

type NavItem = { label: string; href: string; icon: keyof typeof Ionicons.glyphMap; match: (p: string) => boolean };

const NAV: NavItem[] = [
  { label: 'Keşfet', href: '/', icon: 'compass-outline', match: (p) => p === '/' || p.startsWith('/business') },
  { label: 'Randevularım', href: '/bookings', icon: 'calendar-outline', match: (p) => p.startsWith('/bookings') },
  { label: 'AI Concierge', href: '/ai-assistant', icon: 'sparkles-outline', match: (p) => p.startsWith('/ai-assistant') },
  { label: 'Sadakat', href: '/loyalty', icon: 'gift-outline', match: (p) => p.startsWith('/loyalty') },
  { label: 'Mesajlar', href: '/chat', icon: 'chatbubbles-outline', match: (p) => p.startsWith('/chat') },
];

/** Masaüstü web için üst gezinme çubuğu (mobildeki alt sekme çubuğunun yerini alır). */
export function WebTopNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, notifications, currentUserRole } = useBooking();
  const { isDark, toggleTheme } = useTheme();
  const unread = notifications.filter((n) => !n.read).length;

  const iconBtn = `h-10 w-10 items-center justify-center rounded-full ${
    isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
  }`;

  return (
    <View
      className={`w-full border-b ${isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}
      style={{ position: 'sticky' as any, top: 0, zIndex: 50, backdropFilter: 'blur(8px)' } as any}
    >
      <View
        className="h-16 flex-row items-center px-8 gap-6"
        style={{ maxWidth: DESKTOP_MAX_WIDTH, width: '100%', alignSelf: 'center' }}
      >
        <Pressable onPress={() => router.push('/')} className="flex-row items-center gap-2.5" accessibilityRole="link" accessibilityLabel="Bookly ana sayfa">
          <View className="h-9 w-9 items-center justify-center rounded-xl bg-indigo-600">
            <Ionicons name="book" size={18} color="#fff" />
          </View>
          <Text className={`text-xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Bookly</Text>
        </Pressable>

        <View className="flex-row items-center gap-1 flex-1 ml-4">
          {NAV.map((item) => {
            const active = item.match(pathname);
            return (
              <Pressable
                key={item.href}
                onPress={() => router.push(item.href as any)}
                accessibilityRole="link"
                accessibilityState={{ selected: active }}
                className={`flex-row items-center gap-2 px-3.5 py-2 rounded-xl ${
                  active
                    ? isDark ? 'bg-indigo-950' : 'bg-indigo-50'
                    : isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                }`}
              >
                <Ionicons
                  name={item.icon}
                  size={17}
                  color={active ? (isDark ? '#A5B4FC' : '#4F46E5') : isDark ? '#94A3B8' : '#64748B'}
                />
                <Text
                  className={`text-sm font-semibold ${
                    active ? (isDark ? 'text-indigo-300' : 'text-indigo-700') : isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="flex-row items-center gap-1.5">
          {user.isLoggedIn && currentUserRole === 'business_owner' && (
            <Pressable onPress={() => router.push('/owner/dashboard')} className="flex-row items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700">
              <Ionicons name="storefront-outline" size={16} color="#fff" />
              <Text className="text-sm font-bold text-white">İşletmem</Text>
            </Pressable>
          )}
          {user.isLoggedIn && currentUserRole === 'admin' && (
            <Pressable onPress={() => router.push('/profile')} className="flex-row items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700">
              <Ionicons name="shield-checkmark-outline" size={16} color="#fff" />
              <Text className="text-sm font-bold text-white">Admin</Text>
            </Pressable>
          )}

          <Pressable onPress={toggleTheme} className={iconBtn} accessibilityRole="button" accessibilityLabel={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}>
            <ThemeIcon isDark={isDark} size={19} />
          </Pressable>

          <Pressable onPress={() => router.push('/notifications')} className={iconBtn} accessibilityRole="button" accessibilityLabel={`Bildirimler${unread ? `, ${unread} okunmamış` : ''}`}>
            <Ionicons name="notifications-outline" size={19} color={isDark ? '#CBD5E1' : '#334155'} />
            {unread > 0 && (
              <View className="absolute right-1 top-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 items-center justify-center">
                <Text className="text-[10px] font-bold text-white">{unread > 9 ? '9+' : unread}</Text>
              </View>
            )}
          </Pressable>

          {user.isLoggedIn ? (
            <Pressable
              onPress={() => router.push('/profile')}
              className={`flex-row items-center gap-2 pl-1 pr-3 py-1 rounded-full border ml-1 ${
                isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
              }`}
              accessibilityRole="link"
              accessibilityLabel="Profilim"
            >
              <View className="h-8 w-8 rounded-full overflow-hidden bg-indigo-100 items-center justify-center">
                <Text className="text-xs font-bold text-indigo-700">
                  {user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
                </Text>
                {user.avatarUrl ? (
                  <Image source={{ uri: user.avatarUrl }} style={{ position: 'absolute', width: '100%', height: '100%' }} contentFit="cover" />
                ) : null}
              </View>
              <Text className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`} numberOfLines={1}>
                {user.name.split(' ')[0]}
              </Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => router.push('/auth/modal')} className="ml-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700">
              <Text className="text-sm font-bold text-white">Giriş yap</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}
