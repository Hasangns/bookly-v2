import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { ThemeIcon } from '@/components/motion/ThemeIcon';
import { LegalFooter } from '@/components/ui/LegalFooter';

/** Giriş yapılmamış kullanıcının profil ekranı: giriş çağrısı ve tek tıkla demo hesapları. */
export function GuestProfile() {
  const router = useRouter();
  const { loginWithPassword } = useBooking();
  const { showToast } = useFeedback();
  const { isDark, toggleTheme } = useTheme();

    return (
      <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top']}>
        <View className="w-full self-center max-w-4xl flex-1">
          {/* Üst Bar */}
          <View
            className={`px-4 py-3 border-b flex-row items-center justify-between ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <TouchableOpacity onPress={() => router.push('/(tabs)')} className="flex-row items-center gap-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-indigo-600">
                <Ionicons name="book" size={18} color="#ffffff" />
              </View>
              <View>
                <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Bookly</Text>
                <Text className={`text-[10px] font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                  Hesabım
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={toggleTheme}
              className={`h-9 px-3 rounded-full border flex-row items-center ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <ThemeIcon isDark={isDark} size={15} />
              <Text className={`text-[11px] font-bold ml-1.5 ${isDark ? 'text-amber-300' : 'text-slate-700'}`}>
                {isDark ? 'Karanlık' : 'Aydınlık'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
            <View
              className={`p-8 rounded-3xl border items-center text-center shadow-sm ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <View
                className={`w-24 h-24 rounded-full border-2 border-dashed items-center justify-center mb-4 ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-300'
                }`}
              >
                <Ionicons name="person-outline" size={44} color={isDark ? '#94A3B8' : '#64748B'} />
              </View>
              <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'} mb-1.5`}>
                Bookly'ye Hoş Geldiniz
              </Text>
              <Text className={`text-xs text-center max-w-md ${isDark ? 'text-slate-400' : 'text-slate-500'} mb-6`}>
                Randevularınızı takip etmek, kartlarınızı yönetmek veya işletmenizi platforma eklemek için giriş yapın.
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/auth/modal' as any)}
                className="w-full max-w-sm py-4 bg-indigo-600 rounded-2xl items-center shadow-md"
              >
                <Text className="text-white font-bold text-sm">Giriş Yap / Hesap Oluştur</Text>
              </TouchableOpacity>
            </View>

            <Text
              className={`text-xs font-bold uppercase tracking-wider mb-3 ml-1 mt-6 ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Tek Tıkla Giriş Yap & Dene
            </Text>
            <View className="gap-3">
              <TouchableOpacity
                onPress={() => {
                  loginWithPassword('admin@bookly.com', 'admin123').then((r) =>
                    showToast(r.ok ? (r.offline ? 'Çevrimdışı demo modu' : 'Admin girişi yapıldı') : 'Giriş yapılamadı', r.message, r.ok ? 'success' : 'error')
                  );
                }}
                className={`p-4 rounded-2xl border flex-row items-center justify-between ${
                  isDark ? 'bg-rose-950/30 border-rose-900/60' : 'bg-rose-50 border-rose-200'
                }`}
              >
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 rounded-xl bg-rose-500/20 items-center justify-center">
                    <Ionicons name="shield-checkmark" size={20} color={isDark ? '#FB7185' : '#E11D48'} />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className={`text-xs font-bold ${isDark ? 'text-rose-400' : 'text-rose-700'}`}>
                      Sistem Admini Olarak Giriş Yap
                    </Text>
                    <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-0.5`}>
                      Profil sayfanız anında platform Admin Merkezi olur.
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={isDark ? '#FB7185' : '#E11D48'} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  loginWithPassword('owner@nordatelier.com', '123456').then((r) =>
                    showToast(r.ok ? (r.offline ? 'Çevrimdışı demo modu' : 'İşletme girişi yapıldı') : 'Giriş yapılamadı', r.message, r.ok ? 'success' : 'error')
                  );
                  router.push('/owner/dashboard');
                }}
                className={`p-4 rounded-2xl border flex-row items-center justify-between ${
                  isDark ? 'bg-emerald-950/30 border-emerald-900/60' : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 rounded-xl bg-emerald-500/20 items-center justify-center">
                    <Ionicons name="business" size={20} color={isDark ? '#34D399' : '#059669'} />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className={`text-xs font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                      İşletme Sahibi Olarak Giriş Yap
                    </Text>
                    <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-0.5`}>
                      İşletme paneli, randevular ve hizmet vitrini.
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={isDark ? '#34D399' : '#059669'} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  loginWithPassword('hasan.gunes@gmail.com', '123456').then((r) =>
                    showToast(r.ok ? (r.offline ? 'Çevrimdışı demo modu' : 'Hoş geldiniz') : 'Giriş yapılamadı', r.message, r.ok ? 'success' : 'error')
                  );
                }}
                className={`p-4 rounded-2xl border flex-row items-center justify-between ${
                  isDark ? 'bg-indigo-950/30 border-indigo-900/60' : 'bg-indigo-50 border-indigo-200'
                }`}
              >
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 rounded-xl bg-indigo-500/20 items-center justify-center">
                    <Ionicons name="person" size={20} color={isDark ? '#818CF8' : '#4F46E5'} />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className={`text-xs font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
                      Bireysel Müşteri Olarak Giriş Yap
                    </Text>
                    <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-0.5`}>
                      Hasan Güneş (Cüzdan, randevular ve favoriler).
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={isDark ? '#818CF8' : '#4F46E5'} />
              </TouchableOpacity>
            </View>
            <LegalFooter />
          </ScrollView>
        </View>
      </SafeAreaView>
    );
}
