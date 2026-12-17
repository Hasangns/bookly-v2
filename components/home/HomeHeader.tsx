import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';

import { useBooking } from '@/context/BookingContext';
import { useTheme } from '@/context/ThemeContext';

import { useRouter } from 'expo-router';
import { ThemeIcon } from '@/components/motion/ThemeIcon';

type HomeHeaderProps = {
  onNotificationsPress?: () => void;
  onProfilePress?: () => void;
};

export function HomeHeader({ onNotificationsPress, onProfilePress }: HomeHeaderProps) {
  const router = useRouter();
  const { user, notifications, currentUserRole } = useBooking();
  const { isDark, toggleTheme } = useTheme();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <View className="flex-row items-center justify-between px-4 pb-3 pt-2">
      <Pressable
        onPress={() => router.push('/(tabs)')}
        className="flex-row items-center gap-3 cursor-pointer"
        accessibilityLabel="Bookly Ana Sayfa"
      >
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 shadow-sm">
          <Ionicons name="book" size={22} color="#ffffff" />
        </View>
        <View>
          <Text className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Bookly</Text>
          <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Yerel hizmetleri keşfet</Text>
        </View>
      </Pressable>

      <View className="flex-row items-center gap-2">
        {/* İŞLETME SAHİBİ HIZLI GEÇİŞ BUTONU (Yalnızca İşletme Sahibi Giriş Yaptığında) */}
        {user.isLoggedIn && currentUserRole === 'business_owner' && (
          <Pressable
            accessibilityLabel="İşletme Paneli"
            onPress={() => router.push('/owner/dashboard')}
            className={`h-11 px-3 items-center justify-center rounded-2xl flex-row ${
              isDark ? 'bg-indigo-950/80 border border-indigo-800' : 'bg-indigo-50 border border-indigo-200'
            }`}
            style={{
              shadowColor: '#1e3a8a',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 2 },
              elevation: 2,
            }}>
            <Ionicons name="business" size={16} color={isDark ? '#818CF8' : '#4F46E5'} />
            <Text className={`text-xs font-bold ml-1.5 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>İşletmem</Text>
          </Pressable>
        )}

        {/* ADMIN SAHİBİ HIZLI GEÇİŞ BUTONU (Yalnızca Admin Giriş Yaptığında) */}
        {user.isLoggedIn && currentUserRole === 'admin' && (
          <Pressable
            accessibilityLabel="Admin Paneli"
            onPress={() => router.push('/(tabs)/profile')}
            className={`h-11 px-3 items-center justify-center rounded-2xl flex-row ${
              isDark ? 'bg-rose-950/80 border border-rose-800' : 'bg-rose-50 border border-rose-200'
            }`}
            style={{
              shadowColor: '#1e3a8a',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 2 },
              elevation: 2,
            }}>
            <Ionicons name="shield-checkmark" size={16} color="#FB7185" />
            <Text className="text-xs font-bold ml-1.5 text-rose-500">Admin</Text>
          </Pressable>
        )}

        {/* GECE / GÜNDÜZ MODU BUTONU */}
        <Pressable
          accessibilityLabel="Tema Değiştir"
          onPress={toggleTheme}
          className={`h-11 w-11 items-center justify-center rounded-full ${
            isDark ? 'bg-slate-800' : 'bg-white'
          }`}
          style={{
            shadowColor: '#1e3a8a',
            shadowOpacity: 0.08,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
          }}>
          <ThemeIcon isDark={isDark} size={20} />
        </Pressable>

        <Pressable
          accessibilityLabel="Bildirimler"
          onPress={onNotificationsPress}
          className={`relative h-11 w-11 items-center justify-center rounded-full ${
            isDark ? 'bg-slate-800' : 'bg-white'
          }`}
          style={{
            shadowColor: '#1e3a8a',
            shadowOpacity: 0.08,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
          }}>
          <Ionicons name="notifications-outline" size={22} color={isDark ? '#E2E8F0' : '#312e81'} />
          {unreadCount > 0 ? (
            <View className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-indigo-600" />
          ) : null}
        </Pressable>

        {/* SAĞ ÜST PROFİL / GİRİŞ BUTONU (İLK GİRİŞTE BOŞ PP YERİ) */}
        {user.isLoggedIn && user.avatarUrl ? (
          <Pressable
            accessibilityLabel="Profil"
            onPress={onProfilePress}
            className={`h-11 w-11 overflow-hidden rounded-full border-2 ${
              currentUserRole === 'admin'
                ? 'border-rose-500 shadow-md'
                : currentUserRole === 'business_owner'
                ? 'border-emerald-500 shadow-md'
                : 'border-indigo-500 shadow-sm'
            }`}>
            <Image
              source={{ uri: user.avatarUrl }}
              className="h-full w-full"
              contentFit="cover"
            />
          </Pressable>
        ) : (
          <Pressable
            accessibilityLabel="Giriş Yap / Kayıt Ol"
            onPress={() => router.push('/auth/modal' as any)}
            className={`h-11 w-11 items-center justify-center rounded-full border-2 border-dashed ${
              isDark ? 'bg-slate-800 border-slate-600' : 'bg-slate-100 border-slate-300'
            }`}
            style={{
              shadowColor: '#1e3a8a',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 2 },
              elevation: 2,
            }}>
            <Ionicons name="person" size={20} color={isDark ? '#94A3B8' : '#64748B'} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

