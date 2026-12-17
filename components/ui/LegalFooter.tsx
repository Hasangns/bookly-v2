import { router } from 'expo-router';
import { Linking, Pressable, Text, View } from 'react-native';

import { useTheme } from '@/context/ThemeContext';

/** Sayfa altı: hukuki bağlantılar, görsel kaynağı ve demo uyarısı. */
export function LegalFooter() {
  const { isDark } = useTheme();
  const link = `text-xs font-semibold underline ${isDark ? 'text-slate-300' : 'text-slate-600'}`;
  return (
    <View className={`mt-6 mx-4 pt-5 pb-8 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
      <View className="flex-row flex-wrap gap-x-5 gap-y-2">
        <Pressable onPress={() => router.push('/legal/privacy' as any)} accessibilityRole="link">
          <Text className={link}>Gizlilik ve KVKK</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/legal/terms' as any)} accessibilityRole="link">
          <Text className={link}>Kullanım koşulları ve iptal politikası</Text>
        </Pressable>
        <Pressable onPress={() => Linking.openURL('https://unsplash.com/license')} accessibilityRole="link">
          <Text className={link}>Fotoğraflar: Unsplash</Text>
        </Pressable>
      </View>
      <Text className={`text-xs mt-3 leading-5 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
        © 2026 Bookly · SENG 224 dönem projesi. İşletmeler, yorumlar ve ödemeler demo amaçlıdır.
      </Text>
    </View>
  );
}
