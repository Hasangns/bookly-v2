import React, { useRef, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Animated, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { useResponsive } from '@/hooks/useResponsive';

function AnimatedNotification({
  item,
  index,
  isDark,
  onPress,
}: {
  item: any;
  index: number;
  isDark: boolean;
  onPress: () => void;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-16)).current;
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 360,
        delay: Math.min(index, 6) * 65,
        useNativeDriver: useNative,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 90,
        friction: 12,
        delay: Math.min(index, 6) * 65,
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, index, useNative]);

  const iconName =
    item.type === 'appointment_confirmed'
      ? 'calendar'
      : item.type === 'appointment_cancelled'
      ? 'close-circle'
      : item.type === 'ai_alert'
      ? 'sparkles'
      : 'shield-checkmark';

  const isUnread = !item.read;

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateX: slideAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        className={`p-4 rounded-2xl mb-3 border flex-row items-start shadow-sm ${
          isUnread
            ? isDark
              ? 'bg-indigo-950/60 border-indigo-800/70'
              : 'bg-indigo-50/70 border-indigo-200'
            : isDark
            ? 'bg-slate-900 border-slate-800'
            : 'bg-white border-slate-200'
        }`}
      >
        <View
          className={`w-10 h-10 rounded-xl items-center justify-center mr-3 flex-shrink-0 ${
            isUnread
              ? isDark
                ? 'bg-indigo-900'
                : 'bg-indigo-100'
              : isDark
              ? 'bg-slate-800'
              : 'bg-slate-100'
          }`}
        >
          <Ionicons
            name={iconName}
            size={19}
            color={
              item.type === 'appointment_cancelled'
                ? '#F43F5E'
                : isUnread
                ? isDark
                  ? '#818CF8'
                  : '#4F46E5'
                : isDark
                ? '#64748B'
                : '#94A3B8'
            }
          />
        </View>

        <View className="flex-1">
          <View className="flex-row items-start justify-between mb-0.5">
            <View className="flex-row items-center gap-2 flex-1 flex-wrap">
              <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {item.title}
              </Text>
              {isUnread && <View className="w-2 h-2 rounded-full bg-indigo-500" />}
            </View>
            <Text className={`text-[10px] ml-2 flex-shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
              {item.timestamp}
            </Text>
          </View>

          <Text className={`text-xs mt-0.5 leading-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            {item.message}
          </Text>

          <View
            className={`mt-2 self-start px-2 py-0.5 rounded-full border ${
              isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <Text className={`text-[9px] font-semibold capitalize ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {item.recipient === 'customer' ? 'Müşteri' : 'İşletme'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useBooking();
  const { showToast } = useFeedback();
  const { isDark } = useTheme();
  const { isDesktop } = useResponsive();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top']}>
      <View className="w-full self-center max-w-5xl flex-1">
        {/* HEADER */}
        <View
          className={`px-4 py-3 border-b flex-row items-center justify-between ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          {isDesktop ? (
            <View />
          ) : (
          <TouchableOpacity
            onPress={() => router.push('/(tabs)')}
            className="flex-row items-center gap-2.5"
            accessibilityLabel="Bookly Ana Sayfa"
          >
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-xs">
              <Ionicons name="book" size={18} color="#ffffff" />
            </View>
            <View>
              <Text className={`text-base font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Bookly</Text>
              <Text className={`text-[10px] font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>Güncellemeler</Text>
            </View>
          </TouchableOpacity>
          )}

          <View
            className={`px-3 py-1.5 rounded-full border flex-row items-center gap-1.5 ${
              isDark ? 'bg-indigo-950/70 border-indigo-800' : 'bg-indigo-50 border-indigo-200'
            }`}
          >
            {unreadCount > 0 && (
              <View className="w-5 h-5 rounded-full bg-indigo-600 items-center justify-center">
                <Text className="text-[10px] font-bold text-white">{unreadCount}</Text>
              </View>
            )}
            <Text className={`text-xs font-bold ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
              Bildirim Merkezi
            </Text>
          </View>
        </View>

        <ScrollView
          className="p-4"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 50 }}
        >
          <View className="mb-4 flex-row items-center justify-between flex-wrap gap-2">
            <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Bildirimlerim
            </Text>
            {unreadCount > 0 && (
              <TouchableOpacity
                onPress={() => {
                  markAllNotificationsRead();
                  showToast('Tümü Okundu', 'Tüm bildirimler okundu olarak işaretlendi.', 'info');
                }}
                className={`px-3 py-1.5 rounded-xl border ${
                  isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
                }`}
              >
                <Text className={`text-xs font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                  ✓ Tümünü Okundu İşaretle ({unreadCount})
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {notifications.length === 0 ? (
            <View
              className={`py-12 items-center justify-center rounded-2xl border border-dashed ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <Ionicons name="notifications-off-outline" size={36} color={isDark ? '#64748B' : '#94A3B8'} />
              <Text className={`text-sm font-semibold mt-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Henüz bildiriminiz yok
              </Text>
              <Text className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                Randevularınız ve işletme bildirimleri burada görünür
              </Text>
            </View>
          ) : (
            notifications.map((item, index) => (
              <AnimatedNotification
                key={item.id}
                item={item}
                index={index}
                isDark={isDark}
                onPress={() => markNotificationRead(item.id)}
              />
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
