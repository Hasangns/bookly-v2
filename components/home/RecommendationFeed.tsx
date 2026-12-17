import { useEffect, useRef } from 'react';
import { Animated, Platform, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

import { BusinessCard } from '@/components/home/BusinessCard';
import { useResponsive } from '@/hooks/useResponsive';
import type { Business } from '@/types';

type RecommendationFeedProps = {
  title: string;
  subtitle?: string;
  businesses: Business[];
  emptyMessage?: string;
  onBusinessPress?: (business: Business) => void;
};

// Animated card wrapper with staggered fadeIn
function AnimatedCard({ business, index, onPress }: { business: Business; index: number; onPress?: (b: Business) => void }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    const useNative = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        delay: Math.min(index, 6) * 55,
        useNativeDriver: useNative,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 90,
        friction: 12,
        delay: Math.min(index, 6) * 55,
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [fadeAnim, index, slideAnim]);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <BusinessCard business={business} onPress={onPress} />
    </Animated.View>
  );
}

export function RecommendationFeed({
  title,
  subtitle,
  businesses,
  emptyMessage = 'Bu filtreye uygun işletme bulunamadı.',
  onBusinessPress,
}: RecommendationFeedProps) {
  const { isDark } = useTheme();
  const { columns } = useResponsive();

  return (
    <View className="px-4 pb-4">
      {/* BÖLÜM BAŞLIĞI */}
      <View className="flex-row items-baseline justify-between mb-1 mt-2">
        <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{title}</Text>
        <View className={`px-2.5 py-0.5 rounded-full border ${
          isDark ? 'bg-indigo-950 border-indigo-800' : 'bg-indigo-100 border-indigo-300'
        }`}>
          <Text className={`text-[11px] font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
            {businesses.length} işletme
          </Text>
        </View>
      </View>
      {subtitle ? (
        <Text className={`mb-3 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{subtitle}</Text>
      ) : (
        <View className="mb-3" />
      )}

      {businesses.length === 0 ? (
        <View className={`items-center rounded-2xl border border-dashed px-4 py-8 ${
          isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
        }`}>
          <Text className={`text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {emptyMessage}
          </Text>
        </View>
      ) : (
        <View className="flex-row flex-wrap -mx-2">
          {businesses.map((business, index) => (
            <View key={business.id} className="p-2" style={{ width: `${100 / columns}%` }}>
              <AnimatedCard business={business} index={index} onPress={onBusinessPress} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
