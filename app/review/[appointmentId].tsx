import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';

export default function AddReviewScreen() {
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();
  const router = useRouter();
  const { user, appointments, addReviewAndTriggerAI, aiEnabled } = useBooking();
  const { showDialog } = useFeedback();
  const { isDark } = useTheme();

  const appointment = appointments.find((a) => a.id === appointmentId);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);

  const handleSubmit = () => {
    if (!comment.trim()) {
      showDialog({
        title: 'Eksik Alan',
        message: 'Lütfen deneyiminizle ilgili bir yorum yazınız.',
        variant: 'warning',
      });
      return;
    }

    setAnalyzing(true);
    setTimeout(() => {
      if (appointment) {
        const reviewerName = user.name && user.name !== 'Misafir Kullanıcı' ? user.name : 'Hasan Güneş';
        addReviewAndTriggerAI(appointment.businessId, comment.trim(), rating, reviewerName);
      }
      setAnalyzing(false);
      showDialog({
        title: 'Yorum ve AI Sentezi Başarılı!',
        message: aiEnabled ? 'Yorumunuz kaydedildi. İşletmenin yorum özeti Claude ile yeniden oluşturuluyor.' : 'Yorumunuz kaydedildi ve işletmenin puanına yansıtıldı.',
        variant: 'success',
        buttons: [{ text: 'Tamam', onPress: () => router.back() }],
      });
    }, 700);
  };

  if (!appointment) {
    return (
      <SafeAreaView className={`flex-1 items-center justify-center ${isDark ? 'bg-slate-950' : 'bg-white'}`}>
        <Text className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Randevu bulunamadı.</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4 px-4 py-2 bg-indigo-600 rounded-xl">
          <Text className="text-white text-xs font-bold">Geri Dön</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-3xl flex-1">
        <PageHeader title="Hizmeti Değerlendir" subtitle="Randevularım" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
          <View className="items-center mb-6">
            <View className={`w-12 h-12 rounded-2xl items-center justify-center mb-2 ${isDark ? 'bg-indigo-950' : 'bg-indigo-100'}`}>
              <Ionicons name="sparkles" size={24} color={isDark ? '#818CF8' : '#4F46E5'} />
            </View>
            <Text className={`text-xl font-bold text-center ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Hizmeti Değerlendir
            </Text>
            <Text className={`text-xs text-center mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {appointment.businessName} • {appointment.serviceName}
            </Text>
          </View>

          <Text className={`text-xs font-bold uppercase tracking-wider mb-2 text-center ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Hizmet Puanınız
          </Text>
          <View className="flex-row justify-center gap-3 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => setRating(star)}>
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={34}
                  color={star <= rating ? '#F59E0B' : isDark ? '#475569' : '#CBD5E1'}
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text className={`text-xs font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Görüşleriniz & Yorumunuz
          </Text>
          <TextInput
            placeholder="İşletmenin temizliği, dakikliği veya kalitesi hakkında deneyimlerinizi paylaşın..."
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            multiline
            numberOfLines={4}
            value={comment}
            onChangeText={setComment}
            className={`p-4 rounded-2xl border text-xs mb-4 h-32 ${
              isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
            }`}
            textAlignVertical="top"
          />

          <View
            className={`p-4 rounded-2xl border mb-6 flex-row items-start ${
              isDark ? 'bg-indigo-950/50 border-indigo-800' : 'bg-indigo-50/80 border-indigo-200'
            }`}
          >
            <Ionicons name="information-circle" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
            <Text className={`text-[11px] ml-2 flex-1 leading-4 ${isDark ? 'text-indigo-200' : 'text-indigo-900'}`}>
              Yorumunuz işletmenin puanına eklenir. AI etkinse yorum özeti de yeniden oluşturulur.
              </Text>
          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={analyzing}
            className={`w-full py-3.5 rounded-2xl items-center justify-center shadow-md ${
              analyzing ? 'bg-indigo-400' : 'bg-indigo-600'
            }`}
          >
            <Text className="text-white font-bold text-base">
              {analyzing ? 'AI Analiz Ediyor...' : 'Yorumu Gönder & AI Özetini Güncelle'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
