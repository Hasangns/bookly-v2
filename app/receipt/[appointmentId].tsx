import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';

export default function ReceiptScreen() {
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();
  const router = useRouter();
  const { appointments, receipts, addToCalendar } = useBooking();
  const { showToast, showDialog } = useFeedback();
  const { isDark } = useTheme();

  const appointment = appointments.find((a) => a.id === appointmentId) || appointments[0];

  if (!appointment) {
    return (
      <SafeAreaView className={`flex-1 items-center justify-center ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <Text className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          Makbuz kaydı bulunamadı.
        </Text>
        <TouchableOpacity onPress={() => router.replace('/(tabs)/bookings')} className="mt-4 px-4 py-2 bg-indigo-600 rounded-xl">
          <Text className="text-white text-xs font-bold">Randevularıma Dön</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const receipt = receipts.find((r) => r.appointmentId === appointment.id) || {
    id: `rcp-${appointment.id}`,
    appointmentId: appointment.id,
    businessName: appointment.businessName,
    serviceName: appointment.serviceName,
    subtotal: Number((appointment.price * 0.8333).toFixed(2)),
    vat: Number((appointment.price * 0.1667).toFixed(2)),
    total: appointment.price,
    paymentMethod:
      appointment.paymentMethod === 'apple_pay'
        ? 'Apple Pay / Google Pay'
        : appointment.paymentMethod === 'pay_at_door'
        ? 'Hizmet Yerinde Ödeme'
        : 'Kredi Kartı (MasterCard)',
    transactionDate: `${appointment.date} ${appointment.timeSlot}`,
    authCode: 'AUTH-8849201',
  };

  const handleAddToCalendar = () => {
    addToCalendar(appointment.id);
    showToast(
      'Takvime Eklendi',
      `"${appointment.serviceName}" randevunuz 1 saat öncesi hatırlatıcıyla kaydedildi.`,
      'success'
    );
  };

  const handlePrintPDF = () => {
    if (typeof window !== 'undefined' && window.print) {
      window.print();
    } else {
      showDialog({
        title: 'E-Fatura PDF Hazırlandı',
        message: `${receipt.businessName} adına düzenlenen ${receipt.total} ₺ tutarındaki faturanız hazırlandı.`,
        variant: 'success',
      });
    }
  };

  const handleSplitBill = async () => {
    const halfAmount = (receipt.total / 2).toFixed(2);
    const splitMessage = `Bookly Randevu Hesabını Bölüşelim : ${appointment.businessName} - ${appointment.serviceName} için kişi başı payınız: ${halfAmount} ₺. Ödeme Referansı: ${receipt.authCode}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(splitMessage);
        showToast('Hesap Bölüşme Metni Kopyalandı', `Kişi başı tutar: ${halfAmount} ₺`, 'success');
        return;
      }
      await Share.share({ message: splitMessage, title: 'Bookly - Hesabı Bölüş' });
    } catch {
      showDialog({
        title: 'Hesap Bölüşme Linki',
        message: `Kişi başı tutar: ${halfAmount} ₺.\n\n${splitMessage}`,
        variant: 'info',
      });
    }
  };

  const handleShare = async () => {
    const msg = `Bookly E-Makbuz: ${appointment.businessName} - ${appointment.serviceName} (${receipt.total} ₺). İşlem Kodu: ${receipt.authCode}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(msg);
        showToast('Makbuz Kopyalandı', 'E-Makbuz özeti panoya kopyalandı.', 'success');
        return;
      }
      await Share.share({ message: msg });
    } catch {
      showToast('Bilgi', 'Makbuz paylaşıldı.', 'info');
    }
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-3xl flex-1">
        <PageHeader title="E-Makbuz & Fatura" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
          {/* FATURA / MAKBUZ KARTI */}
          <View
            className={`rounded-3xl p-6 border shadow-md ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <View className={`items-center pb-4 border-b border-dashed ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
              <View className={`w-12 h-12 rounded-2xl items-center justify-center mb-2 ${isDark ? 'bg-emerald-950/60' : 'bg-emerald-100'}`}>
                <Ionicons name="checkmark-circle" size={28} color={isDark ? '#34D399' : '#059669'} />
              </View>
              <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                E-Fatura & Hizmet Makbuzu
              </Text>
              <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Bookly Dijital Ödeme ve Randevu Sistemi
              </Text>
              <Text className={`text-[11px] font-mono mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Makbuz No: {receipt.id}
              </Text>
            </View>

            <View className={`py-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <Text className={`text-[11px] uppercase font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Hizmet Veren İşletme
              </Text>
              <Text className={`text-sm font-bold mt-0.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {receipt.businessName}
              </Text>

              <Text className={`text-[11px] uppercase font-semibold mt-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Alınan Hizmet
              </Text>
              <Text className={`text-sm font-bold mt-0.5 ${isDark ? 'text-indigo-300' : 'text-indigo-800'}`}>
                {receipt.serviceName}
              </Text>

              <Text className={`text-[11px] uppercase font-semibold mt-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Randevu Tarihi & Saati
              </Text>
              <Text className={`text-xs font-semibold mt-0.5 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                {receipt.transactionDate}
              </Text>
            </View>

            <View className={`py-4 border-b gap-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <View className="flex-row justify-between">
                <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Hizmet Bedeli (KDV Hariç)</Text>
                <Text className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{receipt.subtotal} ₺</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>KDV (%20)</Text>
                <Text className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{receipt.vat} ₺</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Ödeme Yöntemi</Text>
                <Text className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{receipt.paymentMethod}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Banka Onay Kodu</Text>
                <Text className={`text-xs font-mono ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{receipt.authCode}</Text>
              </View>
            </View>

            <View className="pt-4 flex-row justify-between items-center">
              <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Toplam Tutar</Text>
              <Text className={`text-2xl font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{receipt.total} ₺</Text>
            </View>

            <View className={`mt-6 pt-4 border-t border-dashed items-center ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
              <View className={`w-3/4 h-8 rounded-lg flex-row items-center justify-around px-3 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                  <View
                    key={i}
                    className={`h-5 ${
                      i % 3 === 0
                        ? isDark
                          ? 'w-1 bg-slate-300'
                          : 'w-1 bg-slate-700'
                        : isDark
                        ? 'w-0.5 bg-slate-500'
                        : 'w-0.5 bg-slate-400'
                    }`}
                  />
                ))}
              </View>
              <Text className={`text-[10px] font-mono mt-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Demo makbuz · Resmî belge değildir
              </Text>
            </View>
          </View>

          <View className="mt-4 gap-2.5">
            <TouchableOpacity
              onPress={handlePrintPDF}
              className="w-full py-3.5 bg-indigo-600 rounded-2xl flex-row items-center justify-center shadow-sm"
            >
              <Ionicons name="print-outline" size={18} color="#FFFFFF" />
              <Text className="text-white font-bold text-xs ml-2">Faturayı Yazdır / PDF İndir</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleAddToCalendar}
              className={`w-full py-3 rounded-2xl border flex-row items-center justify-center shadow-xs ${
                isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
              }`}
            >
              <Ionicons name="calendar-outline" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
              <Text className={`font-bold text-xs ml-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                {appointment.addedToCalendar ? '✓ Takvime Eklendi' : 'Google / Apple Takvime Ekle'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSplitBill}
              className={`w-full py-3 rounded-2xl border flex-row items-center justify-center shadow-xs ${
                isDark ? 'bg-emerald-950/50 border-emerald-800' : 'bg-emerald-50 border-emerald-200'
              }`}
            >
              <Ionicons name="people-outline" size={18} color={isDark ? '#34D399' : '#059669'} />
              <Text className={`font-bold text-xs ml-2 ${isDark ? 'text-emerald-300' : 'text-emerald-800'}`}>
                Hesabı Arkadaşınla Bölüş (%50 Paylaşım)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShare}
              className={`w-full py-3 rounded-2xl border flex-row items-center justify-center ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <Ionicons name="share-social-outline" size={18} color={isDark ? '#CBD5E1' : '#334155'} />
              <Text className={`font-bold text-xs ml-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                Makbuzu Paylaş / Kopyala
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
