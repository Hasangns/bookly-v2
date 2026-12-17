import React, { useState, useRef } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBooking } from '@/context/BookingContext';
import { useTheme } from '@/context/ThemeContext';

export default function ChatRoomScreen() {
  const { businessId } = useLocalSearchParams<{ businessId: string }>();
  const router = useRouter();
  const { businesses, chatMessages, sendChatMessage } = useBooking();
  const { isDark, toggleTheme } = useTheme();

  const business = businesses.find((b) => b.id === businessId) || businesses[0];
  const [inputText, setInputText] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);

  const messages = chatMessages.filter((m) => m.businessId === business.id);

  const handleSend = (textToSend?: string) => {
    const content = (textToSend || inputText).trim();
    if (!content) return;
    sendChatMessage(business.id, content);
    setInputText('');
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const quickQuestions = [
    'Randevu süresi ne kadar sürer?',
    'İşlem öncesi bir hazırlık yapmam gerekir mi?',
    'Fiyatlara KDV ve bakım dahil mi?',
  ];

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View
        className={`w-full self-center max-w-4xl flex-1 ${
          isDark ? 'bg-slate-950' : 'bg-white'
        }`}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
          {/* CHAT HEADER */}
          <View
            className={`p-3.5 border-b flex-row items-center justify-between shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <View className="flex-row items-center flex-1 pr-2">
              <TouchableOpacity
                onPress={() => (router.canGoBack() ? router.back() : router.push('/(tabs)'))}
                className="mr-2.5 p-1.5"
              >
                <Ionicons name="arrow-back" size={20} color={isDark ? '#E2E8F0' : '#0F172A'} />
              </TouchableOpacity>
              <Image source={{ uri: business.imageUrl }} className="w-10 h-10 rounded-full mr-2.5 bg-slate-700" />
              <View className="flex-1">
                <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`} numberOfLines={1}>
                  {business.name}
                </Text>
                <Text className={`text-[11px] font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  ● Çevrimiçi • Yanıt süresi: ~2 dk
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-2">
              <TouchableOpacity
                onPress={toggleTheme}
                className={`h-9 w-9 rounded-full border items-center justify-center ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Ionicons name={isDark ? 'sunny' : 'moon'} size={15} color={isDark ? '#FDE047' : '#312e81'} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push(`/booking/${business.id}` as any)}
                className="px-3 py-2 bg-indigo-600 rounded-xl"
              >
                <Text className="text-white text-xs font-bold">Randevu Al</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* MESAJ AKIŞI */}
          <ScrollView
            ref={scrollViewRef}
            className="flex-1 p-4"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          >
            <View
              className={`p-3 rounded-2xl border mb-4 items-center ${
                isDark ? 'bg-indigo-950/40 border-indigo-800/70' : 'bg-indigo-50/70 border-indigo-200'
              }`}
            >
              <Text className={`text-[10px] text-center font-medium ${isDark ? 'text-indigo-200' : 'text-indigo-800'}`}>
                Bookly Güvenli Mesajlaşma. Tüm soru ve randevu teyitleri işletme yetkilisine anlık iletilir.
              </Text>
            </View>

            {messages.length === 0 ? (
              <View className="py-12 items-center">
                <Ionicons name="chatbubble-ellipses-outline" size={32} color={isDark ? '#64748B' : '#94A3B8'} />
                <Text className={`text-xs mt-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Sohbeti başlatmak için aşağıdan bir soru seçin veya mesaj yazın.
                </Text>
              </View>
            ) : (
              messages.map((m) => {
                const isMe = m.sender === 'user';
                return (
                  <View key={m.id} className={`mb-3 max-w-[80%] ${isMe ? 'self-end' : 'self-start'}`}>
                    <View
                      className={`p-3.5 rounded-2xl ${
                        isMe
                          ? 'bg-indigo-600 rounded-tr-none shadow-sm'
                          : isDark
                          ? 'bg-slate-900 border border-slate-800 rounded-tl-none shadow-sm'
                          : 'bg-slate-50 border border-slate-200 rounded-tl-none shadow-sm'
                      }`}
                    >
                      <Text className={`text-xs leading-4 ${isMe ? 'text-white font-medium' : isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                        {m.text}
                      </Text>
                    </View>
                    <Text
                      className={`text-[9px] mt-1 ${isDark ? 'text-slate-500' : 'text-slate-500'} ${
                        isMe ? 'text-right' : 'text-left'
                      }`}
                    >
                      {m.timestamp}
                    </Text>
                  </View>
                );
              })
            )}
          </ScrollView>

          {/* HIZLI SORULAR */}
          <View className={`px-3 py-2 border-t ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {quickQuestions.map((q, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => handleSend(q)}
                  className={`mr-2 px-3 py-1.5 rounded-full border ${
                    isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  <Text className={`text-[11px] font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{q}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* MESAJ GİRİŞİ */}
          <View
            className={`p-3 border-t flex-row items-center gap-2 ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <TextInput
              placeholder="İşletmeye soru sorun..."
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => handleSend()}
              returnKeyType="send"
              className={`flex-1 p-3 rounded-2xl border text-xs ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
            <TouchableOpacity
              onPress={() => handleSend()}
              disabled={!inputText.trim()}
              className={`w-11 h-11 rounded-2xl items-center justify-center ${
                inputText.trim() ? 'bg-indigo-600 shadow-md' : isDark ? 'bg-slate-800' : 'bg-slate-200'
              }`}
            >
              <Ionicons name="send" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}
