import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { View } from 'react-native';

import { useTheme } from '@/context/ThemeContext';
import { categories } from '@/data/mock';

type CoverImageProps = {
  uri?: string;
  categoryId?: string;
  className?: string;
  iconSize?: number;
  /** Görselin ekran okuyucu açıklaması (alt metin) */
  alt?: string;
};

// Kategoriye göre yumuşak arka plan renkleri: görsel yüklenemezse (internet yoksa) bile kart boş görünmez.
const TONES: Record<string, string> = {
  hair: '#EDE9FE', barber: '#E0E7FF', nail: '#FCE7F3', spa: '#DCFCE7', fitness: '#FEF3C7',
  pet: '#FFEDD5', workshop: '#FAE8FF', restaurant: '#FEE2E2', cafe: '#F5F5F4', health: '#CFFAFE',
  sports: '#D1FAE5', tutoring: '#DBEAFE', consulting: '#E2E8F0', auto_mechanic: '#E5E7EB', car_wash: '#E0F2FE',
};

/** Görsel + kategori ikonlu yedek zemin. Görsel geldiğinde ikonun üstünü kapatır. */
export function CoverImage({ uri, categoryId, className = '', iconSize = 28, alt }: CoverImageProps) {
  const { isDark } = useTheme();
  const icon = (categories.find((c) => c.id === categoryId)?.icon || 'storefront-outline') as any;
  return (
    <View
      className={`overflow-hidden items-center justify-center ${className}`}
      style={{ backgroundColor: isDark ? '#1E1B4B' : TONES[categoryId || ''] || '#E0E7FF' }}
    >
      <Ionicons name={icon} size={iconSize} color={isDark ? '#A5B4FC' : '#6366F1'} style={{ opacity: 0.55 }} />
      {uri ? (
        <Image
          source={{ uri }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          contentFit="cover"
          transition={250}
          accessibilityIgnoresInvertColors
          accessible={Boolean(alt)}
          accessibilityLabel={alt}
          alt={alt}
        />
      ) : null}
    </View>
  );
}
