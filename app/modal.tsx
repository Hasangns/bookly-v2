import { Ionicons } from '@expo/vector-icons';
import { Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';

export default function FastMenuModal() {
  const router = useRouter();
  const { isDark } = useTheme();

  const links = [
    { title: 'Bookly AI Concierge', desc: 'Doğal dil asistanı ile akıllı arama', route: '/ai-assistant', icon: 'sparkles' },
    { title: 'Sadakat Cüzdanı & Şans Çarkı', desc: 'Puanlar, kuponlar ve hediye kartları', route: '/loyalty', icon: 'gift' },
    { title: 'Giriş & Hesap', desc: 'Google veya e-posta ile giriş yapın', route: '/auth/modal', icon: 'person-circle' },
    { title: 'Favori İşletmelerim', desc: 'Kaydettiğiniz kuaför, spa ve stüdyolar', route: '/favorites', icon: 'heart' },
    { title: 'İşletme Canlı Sohbet', desc: 'Randevu öncesi doğrudan soru-cevap', route: '/chat', icon: 'chatbubbles' },
    { title: 'Gelir & Doluluk Analitiği', desc: 'İşletme ciro grafikleri & slot analizi', route: '/owner/analytics', icon: 'stats-chart' },
    { title: 'Vitrin & Yorum Barı Düzenle', desc: 'AI yorum barı konumu & kampanya duyurusu', route: '/owner/edit-profile', icon: 'options' },
    { title: 'İşletme Sahibi Paneli', desc: 'Randevu onayları & hizmet vitrini', route: '/owner/dashboard', icon: 'business' },
    { title: 'İşletme Belge Doğrulama', desc: 'Vergi levhası yükleme & durum', route: '/owner/verification', icon: 'shield-checkmark' },
    { title: 'Sistem Yönetici (Admin) Portalı', desc: 'İşletme onay kuyruğu & kalite metrikleri', route: '/admin', icon: 'settings' },
    { title: 'AI İlgi Alanı Tercihleri', desc: 'Kişiselleştirilmiş keşfet akışı', route: '/onboarding/interests', icon: 'sparkles' },
    { title: 'Randevularım & Geçmiş', desc: 'Aktif randevu yönetimi & iptal', route: '/(tabs)/bookings', icon: 'calendar' },
  ];

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-3xl flex-1">
        <PageHeader title="Hızlı Menü & Modüller" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 50 }}>
          <View className={`mb-4 h-12 w-12 items-center justify-center rounded-2xl ${isDark ? 'bg-indigo-950' : 'bg-indigo-100'}`}>
            <Ionicons name="apps-outline" size={24} color={isDark ? '#818CF8' : '#4338ca'} />
          </View>
          <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Bookly Hızlı Menü</Text>
          <Text className={`text-xs mt-1 mb-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Uygulamadaki tüm rollere ve modüllere doğrudan erişin.
          </Text>

          {links.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => router.push(item.route as any)}
              className={`p-4 rounded-2xl mb-3 border flex-row items-center justify-between shadow-sm ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <View className="flex-row items-center flex-1 pr-2">
                <View className={`w-10 h-10 rounded-xl items-center justify-center mr-3 ${isDark ? 'bg-indigo-950' : 'bg-indigo-50'}`}>
                  <Ionicons name={item.icon as any} size={20} color={isDark ? '#818CF8' : '#4F46E5'} />
                </View>
                <View className="flex-1">
                  <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.title}</Text>
                  <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{item.desc}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color={isDark ? '#64748B' : '#94A3B8'} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
