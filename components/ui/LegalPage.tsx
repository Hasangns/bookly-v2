import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageHeader } from '@/components/ui/PageHeader';
import { useTheme } from '@/context/ThemeContext';

export type LegalSection = { heading: string; body: string[] };

/** Gizlilik ve koşullar gibi uzun metin sayfaları için okunaklı tek sütun düzeni. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  const { isDark } = useTheme();
  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <PageHeader title={title} subtitle={`Son güncelleme: ${updated}`} />
      <ScrollView contentContainerClassName="px-5 py-6 pb-16" contentContainerStyle={{ maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        <View className={`rounded-2xl border p-4 mb-6 ${isDark ? 'bg-amber-950/40 border-amber-900' : 'bg-amber-50 border-amber-200'}`}>
          <Text className={`text-sm leading-5 ${isDark ? 'text-amber-200' : 'text-amber-900'}`}>
            Bu metin bir okul projesi (SENG 224) için hazırlanmış örnek metindir. Gerçek bir hizmette kullanılmadan önce bir
            hukukçu tarafından gözden geçirilmelidir.
          </Text>
        </View>
        <Text className={`text-base leading-7 mb-6 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{intro}</Text>
        {sections.map((s, i) => (
          <View key={s.heading} className="mb-6">
            <Text accessibilityRole="header" className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {i + 1}. {s.heading}
            </Text>
            {s.body.map((p, j) => (
              <Text key={j} className={`text-[15px] leading-7 mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {p}
              </Text>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
