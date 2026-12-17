import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { useBooking } from '@/context/BookingContext';

/** Sunucuya ulaşılamadığında üstte görünen ince uyarı: paylaşılan demo bağlantısında ziyaretçiyi bilgilendirir. */
export function DemoBanner() {
  const { backendOnline } = useBooking();
  if (backendOnline !== false) return null;
  return (
    <View accessibilityRole="alert" className="w-full flex-row items-center justify-center gap-2 px-4 py-2 bg-amber-100">
      <Ionicons name="information-circle" size={16} color="#92400E" />
      <Text className="text-xs font-semibold text-amber-900 text-center flex-shrink">
        Demo modu: sunucu bağlı değil. Giriş ve randevular yalnızca bu tarayıcıda saklanır, AI kural tabanlı çalışır.
      </Text>
    </View>
  );
}
