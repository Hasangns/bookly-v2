import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatTurkishDate, getRelativeISODate, canCustomerChange } from '@/utils/dates';
import { CoverImage } from '@/components/ui/CoverImage';

export default function RescheduleScreen() {
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();
  const router = useRouter();
  const { appointments, businesses, rescheduleAppointment, joinWaitlist, currentUserRole } = useBooking();
  const { showDialog, showToast } = useFeedback();
  const { isDark } = useTheme();

  const appointment = appointments.find((a) => a.id === appointmentId) || appointments[0];
  const business = businesses.find((b) => b.id === appointment?.businessId) || businesses[0];

  const availableDates = Object.keys(business?.availableSlots || {});
  const [selectedDate, setSelectedDate] = useState<string>(availableDates[0] || getRelativeISODate(1));
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  if (!appointment || !business) return null;

  const currentSlots = (business.availableSlots && business.availableSlots[selectedDate]) || [];

  const handleConfirmReschedule = () => {
    if (!selectedSlot) {
      showDialog({
        title: 'Eksik Seçim',
        message: 'Lütfen yeni bir randevu saati seçiniz.',
        variant: 'warning',
      });
      return;
    }

    if (currentUserRole === 'customer' && !canCustomerChange(appointment)) {
      showDialog({
        title: 'Erteleme süresi geçti',
        message: 'Randevuya 2 saatten az kaldığı için uygulamadan ertelenemez. Lütfen işletmeyle iletişime geçin.',
        variant: 'warning',
      });
      return;
    }

    const result = rescheduleAppointment(appointment.id, selectedDate, selectedSlot);
    if (result.success) {
      showDialog({
        title: 'Randevunuz Yeniden Planlandı!',
        message: `${business.name} randevunuz ${formatTurkishDate(selectedDate)} saat ${selectedSlot} olarak güncellendi.`,
        variant: 'success',
        buttons: [
          {
            text: 'Randevularıma Git',
            onPress: () => router.replace('/(tabs)/bookings'),
          },
        ],
      });
    } else {
      showDialog({ title: 'Hata', message: result.message, variant: 'error' });
    }
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-3xl flex-1 relative">
        <PageHeader title="Randevu Erteleme" subtitle="Geri" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
          <View
            className={`rounded-3xl p-5 mb-5 border shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <Text className={`text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Mevcut Randevu Bilgisi
            </Text>
            <View className="flex-row items-center">
              <CoverImage alt={`${appointment.businessName} fotoğrafı`} uri={appointment.businessImage} className="w-14 h-14 rounded-2xl mr-3" iconSize={22} />
              <View className="flex-1">
                <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {appointment.businessName}
                </Text>
                <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {appointment.serviceName}
                </Text>
                <Text className={`text-xs font-semibold mt-1 ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
                  Eski Tarih: {formatTurkishDate(appointment.date)} • {appointment.timeSlot}
                </Text>
              </View>
            </View>
          </View>

          <Text className={`text-sm font-bold mb-2.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            1. Yeni Randevu Tarihini Seçin
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
            <View className="flex-row gap-2.5">
              {availableDates.map((dateStr) => {
                const isSelected = selectedDate === dateStr;
                return (
                  <TouchableOpacity
                    key={dateStr}
                    onPress={() => {
                      setSelectedDate(dateStr);
                      setSelectedSlot(null);
                    }}
                    className={`px-4 py-3 rounded-2xl border ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 shadow-sm'
                        : isDark
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {formatTurkishDate(dateStr)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <View className="flex-row items-center justify-between mb-2.5">
            <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              2. Müsait Yeni Saat Dilimi
            </Text>
            <Text className={`text-[11px] font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
              ● Çakışma Önleme Aktif
            </Text>
          </View>

          {currentSlots.length === 0 ? (
            <View
              className={`p-4 rounded-2xl border mb-5 ${
                isDark ? 'bg-rose-950/30 border-rose-900' : 'bg-rose-50 border-rose-100'
              }`}
            >
              <Text className={`text-xs font-medium mb-2 ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>
                Bu tarihte uygun slot kalmadı.
              </Text>
              <TouchableOpacity
                onPress={() => {
                  joinWaitlist(business.id, selectedDate, '14:00');
                  showToast('Bekleme Listesi', 'Yer açıldığında size anlık bildirim iletilecektir.', 'info');
                }}
                className="px-3 py-1.5 bg-rose-600 rounded-xl self-start"
              >
                <Text className="text-[11px] text-white font-bold">Bekleme Listesine Katıl</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="flex-row flex-wrap gap-2.5 mb-6">
              {currentSlots.map((slot) => {
                const isSelected = selectedSlot === slot;
                return (
                  <TouchableOpacity
                    key={slot}
                    onPress={() => setSelectedSlot(slot)}
                    className={`w-[30%] py-3 rounded-xl border items-center justify-center ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 shadow-sm'
                        : isDark
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${isSelected ? 'text-white' : isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                      {slot}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <View
            className={`p-4 rounded-2xl border ${
              isDark ? 'bg-indigo-950/40 border-indigo-800' : 'bg-indigo-50/70 border-indigo-200'
            }`}
          >
            <Text className={`text-xs leading-4 ${isDark ? 'text-indigo-200' : 'text-indigo-900'}`}>
              Randevunuzu yeniden planladığınızda herhangi bir kesinti veya ek ücret uygulanmaz. Ödeme ve faturanız yeni tarihe otomatik aktarılır.
            </Text>
          </View>
        </ScrollView>

        <View
          className={`absolute bottom-0 left-0 right-0 p-4 border-t ${
            isDark ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200'
          }`}
        >
          <TouchableOpacity
            onPress={handleConfirmReschedule}
            disabled={!selectedSlot}
            className={`w-full py-3.5 rounded-2xl items-center justify-center ${
              selectedSlot ? 'bg-indigo-600 shadow-md' : isDark ? 'bg-slate-800' : 'bg-slate-300'
            }`}
          >
            <Text className="text-white font-bold text-base">Yeni Randevu Saatini Onayla</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
