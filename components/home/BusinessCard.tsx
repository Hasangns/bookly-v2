import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, Platform, Text, View, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import type { Business } from '@/types';
import { CoverImage } from '@/components/ui/CoverImage';

type BusinessCardProps = {
  business: Business;
  onPress?: (business: Business) => void;
};

export function BusinessCard({ business, onPress }: BusinessCardProps) {
  const router = useRouter();
  const { isDark } = useTheme();

  // Press animation
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const useNative = Platform.OS !== 'web';

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      tension: 300,
      friction: 20,
      useNativeDriver: useNative,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 200,
      friction: 12,
      useNativeDriver: useNative,
    }).start();
  };

  const handleCardPress = () => {
    if (onPress) {
      onPress(business);
    } else {
      router.push(`/business/${business.id}` as any);
    }
  };

  const handleBookPress = (e?: any) => {
    e?.stopPropagation?.();
    router.push(`/booking/${business.id}` as any);
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={handleCardPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className={`overflow-hidden rounded-3xl border h-full flex-col justify-between ${
          isDark
            ? 'bg-slate-900 border-slate-800/90'
            : 'bg-white border-slate-200'
        }`}
        style={{
          shadowColor: isDark ? '#000000' : '#312e81',
          shadowOpacity: isDark ? 0.35 : 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 3,
        }}
      >
        {/* GÖRSEL BÖLÜMÜ */}
        <View>
          <View className="relative h-44 w-full">
            <CoverImage alt={`${business.name} fotoğrafı`} uri={business.imageUrl} categoryId={business.categoryId} className="h-full w-full" iconSize={44} />

            {/* KARANLIK OVERLAY (sadece dark modda) */}
            {isDark && <View className="absolute bottom-0 left-0 right-0 h-16 opacity-40 bg-black" />}

            {business.verified ? (
              <View className="absolute left-3 top-3 flex-row items-center rounded-full bg-slate-900/90 px-2.5 py-1 shadow-sm border border-emerald-500/40">
                <Ionicons name="shield-checkmark" size={12} color="#10B981" />
                <Text className="ml-1 text-[11px] font-bold text-white">Doğrulanmış</Text>
              </View>
            ) : null}

            <View className="absolute bottom-3 right-3 rounded-xl bg-slate-950/80 px-2.5 py-1 border border-slate-700/60">
              <Text className="text-xs font-bold text-white">{business.priceRange}</Text>
            </View>
          </View>

          <View className="p-4">
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-3">
                <Text
                  className={`text-base font-bold leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}
                  numberOfLines={1}
                >
                  {business.name}
                </Text>
                <View className="mt-1 flex-row items-center">
                  <Ionicons name="location-outline" size={13} color={isDark ? '#94A3B8' : '#64748b'} />
                  <Text className={`ml-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`} numberOfLines={1}>
                    {business.location}
                  </Text>
                </View>
              </View>

              <View className={`flex-row items-center rounded-xl px-2.5 py-1 border ${
                isDark ? 'bg-amber-950/50 border-amber-800/60' : 'bg-amber-50 border-amber-200'
              }`}>
                <Ionicons name="star" size={12} color="#f59e0b" />
                <Text className={`ml-1 text-xs font-bold ${isDark ? 'text-amber-400' : 'text-amber-900'}`}>
                  {business.rating.toFixed(1)}
                </Text>
                <Text className={`ml-0.5 text-[10px] ${isDark ? 'text-amber-600' : 'text-amber-700'}`}>
                  ({business.reviewCount})
                </Text>
              </View>
            </View>

            {/* AI ÖZET BÖLÜMÜ */}
            <View className={`mt-3 rounded-2xl p-3 border ${
              isDark ? 'bg-indigo-950/70 border-indigo-900/60' : 'bg-indigo-50/80 border-indigo-100'
            }`}>
              <View className="mb-1 flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <Ionicons name="sparkles" size={12} color={isDark ? '#A5B4FC' : '#4f46e5'} />
                  <Text className={`ml-1.5 text-[10px] font-bold uppercase tracking-wider ${
                    isDark ? 'text-indigo-300' : 'text-indigo-800'
                  }`}>
                    Bookly AI Özeti
                  </Text>
                </View>
                {business.aiSummaryDetail?.sentimentScore ? (
                  <Text className={`text-[10px] font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                    %{business.aiSummaryDetail.sentimentScore} Memnuniyet
                  </Text>
                ) : null}
              </View>
              <Text
                className={`text-xs leading-4 font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}
                numberOfLines={2}
              >
                "{business.aiSummary}"
              </Text>
            </View>
          </View>
        </View>

        {/* ALT AKSİYON */}
        <View className="p-4 pt-0">
          <View className={`pt-3 border-t flex-row items-center justify-between ${
            isDark ? 'border-slate-800' : 'border-slate-100'
          }`}>
            <View>
              <Text className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Başlangıç Fiyatı</Text>
              <Text className={`text-sm font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                {business.services?.[0]?.price ? `${business.services[0].price} ₺` : business.priceRange}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.82}
              onPress={handleBookPress}
              className="bg-indigo-600 px-4 py-2.5 rounded-xl flex-row items-center shadow-sm"
            >
              <Text className="text-white text-xs font-bold mr-1">Randevu Al</Text>
              <Ionicons name="chevron-forward" size={13} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
