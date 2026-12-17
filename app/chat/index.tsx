import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { CoverImage } from '@/components/ui/CoverImage';

export default function ChatListScreen() {
  const router = useRouter();
  const { businesses, chatMessages } = useBooking();
  const { isDark } = useTheme();

  const activeBusinessIds = Array.from(new Set(chatMessages.map((m) => m.businessId)));
  const conversationBusinesses = businesses.filter((b) => activeBusinessIds.includes(b.id));

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-4xl flex-1">
        <PageHeader title="İşletme Mesajları" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
          <View className="mb-4">
            <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>İşletme Mesajları</Text>
            <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Randevu öncesi ve sonrası işletmelerle canlı soru-cevap
            </Text>
          </View>

          {conversationBusinesses.length === 0 ? (
            <View
              className={`py-16 items-center justify-center rounded-3xl border border-dashed ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
              }`}
            >
              <View className={`w-16 h-16 rounded-full items-center justify-center mb-3 ${isDark ? 'bg-indigo-950' : 'bg-indigo-50'}`}>
                <Ionicons name="chatbubbles-outline" size={32} color={isDark ? '#818CF8' : '#4F46E5'} />
              </View>
              <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                Henüz bir mesajlaşma yok
              </Text>
              <Text className={`text-xs text-center mt-1 px-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Herhangi bir işletme detay sayfasına giderek "Soru Sor (Sohbet)" butonuna tıklayabilirsiniz.
              </Text>
            </View>
          ) : (
            conversationBusinesses.map((b) => {
              const lastMsg = [...chatMessages].reverse().find((m) => m.businessId === b.id);
              return (
                <TouchableOpacity
                  key={b.id}
                  onPress={() => router.push(`/chat/${b.id}` as any)}
                  className={`rounded-3xl p-4 mb-3 border flex-row items-center justify-between shadow-sm ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <View className="flex-row items-center flex-1 pr-3">
                    <CoverImage alt={`${b.name} fotoğrafı`} uri={b.imageUrl} categoryId={b.categoryId} className="w-14 h-14 rounded-2xl mr-3" iconSize={22} />
                    <View className="flex-1">
                      <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`} numberOfLines={1}>
                        {b.name}
                      </Text>
                      <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`} numberOfLines={1}>
                        {lastMsg ? lastMsg.text : 'Sohbeti başlatın...'}
                      </Text>
                      <Text className={`text-[10px] mt-1 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                        {lastMsg?.timestamp || 'Bugün'}
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={isDark ? '#64748B' : '#94A3B8'} />
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
