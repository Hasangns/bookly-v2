import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatTurkishDate, getRelativeISODate } from '@/utils/dates';
import { ProgressButton, type ProgressState } from '@/components/motion/ProgressButton';

export default function BookingModalScreen() {
  const { id, serviceId } = useLocalSearchParams<{ id: string; serviceId?: string }>();
  const router = useRouter();
  const { businesses, bookAppointment, validateCoupon, paymentCards } = useBooking();
  const { showDialog, showToast } = useFeedback();
  const { isDark } = useTheme();

  const business = businesses.find((b) => b.id === id);
  const availableDates = Object.keys((business && business.availableSlots) || {});

  const [selectedDate, setSelectedDate] = useState<string>(availableDates[0] || getRelativeISODate(0));
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState(() => {
    if (!business?.services?.length) return undefined;
    if (serviceId) {
      return business.services.find((s) => s.id === serviceId) || business.services[0];
    }
    return business.services[0];
  });
  const [selectedStaff, setSelectedStaff] = useState<string>('Fark Etmez / İlk Müsait');
  const [personCount, setPersonCount] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'apple_pay' | 'pay_at_door'>('credit_card');

  const defaultCard = paymentCards.find((c) => c.isDefault) || paymentCards[0];
  const [selectedCardId, setSelectedCardId] = useState<string>(defaultCard ? defaultCard.id : '');

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; desc: string } | null>(null);

  useEffect(() => {
    if (paymentCards.length > 0 && !paymentCards.some((c) => c.id === selectedCardId)) {
      const def = paymentCards.find((c) => c.isDefault) || paymentCards[0];
      setSelectedCardId(def?.id || '');
    }
  }, [paymentCards, selectedCardId]);

  if (!business) {
    return (
      <SafeAreaView className={`flex-1 items-center justify-center ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <Text className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          İşletme bulunamadı.
        </Text>
        <TouchableOpacity onPress={() => router.replace('/(tabs)')} className="mt-4 px-4 py-2 bg-indigo-600 rounded-xl">
          <Text className="text-white text-xs font-bold">Ana Sayfaya Dön</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const currentSlots = (business.availableSlots && business.availableSlots[selectedDate]) || [];
  const basePrice = selectedService ? selectedService.price * personCount : 0;
  const discountVal = appliedCoupon ? appliedCoupon.discount : 0;
  const finalPrice = Math.max(0, basePrice - discountVal);

  const handleApplyCoupon = () => {
    if (!couponCodeInput.trim()) return;
    const result = validateCoupon(couponCodeInput, basePrice);
    if (result.valid) {
      setAppliedCoupon({ code: couponCodeInput.trim().toUpperCase(), discount: result.discount, desc: result.message });
      showToast('Kupon Uygulandı!', `${result.discount} ₺ indirim sepete yansıtıldı.`, 'success');
    } else {
      showDialog({
        title: 'Kupon Hatası',
        message: result.message,
        variant: 'warning',
      });
    }
  };

  const [submitState, setSubmitState] = useState<ProgressState>('idle');

  const handleBookingSubmit = () => {
    if (!selectedSlot || !selectedService) {
      showDialog({
        title: 'Eksik Seçim',
        message: 'Lütfen uygun bir randevu saati ve hizmet seçiniz.',
        variant: 'warning',
      });
      return;
    }

    const chosenCard = paymentCards.find((c) => c.id === selectedCardId) || defaultCard;
    const cardLabel = chosenCard
      ? `${chosenCard.bankName} •••• ${chosenCard.lastFourDigits}`
      : 'Kredi Kartı';

    // Ödeme onayı simülasyonu: düğme önce "İşleniyor"a, sonra ✓'ye dönüşür
    setSubmitState('loading');
    setTimeout(() => finishBooking(cardLabel), 700);
  };

  const finishBooking = (cardLabel: string) => {
    if (!selectedSlot || !selectedService) return;
    const result = bookAppointment({
      business,
      serviceName: selectedService.name,
      price: selectedService.price,
      date: selectedDate,
      timeSlot: selectedSlot,
      paymentMethod,
      paymentCardLabel: cardLabel,
      couponCode: appliedCoupon?.code,
      discountAmount: discountVal,
      staffMemberName: selectedStaff,
      personCount,
    });

    if (result.success) {
      setSubmitState('success');
      setTimeout(() => showDialog({
        title: 'Randevunuz Onaylandı!',
        message: `${business.name} için ${formatTurkishDate(selectedDate)} saat ${selectedSlot} (${personCount} Kişi) randevunuz oluşturuldu. Uzman: ${selectedStaff}`,
        variant: 'success',
        buttons: [
          {
            text: 'E-Makbuzu Gör',
            onPress: () => router.replace(`/receipt/${result.appointmentId}` as any),
          },
          {
            text: 'Randevularım',
            onPress: () => router.replace('/(tabs)/bookings'),
          },
        ],
      }), 650);
    } else {
      setSubmitState('idle');
      showDialog({
        title: 'Rezervasyon Hatası',
        message: result.message,
        variant: 'error',
      });
    }
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-white'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-4xl flex-1 relative">
        <PageHeader title="Randevu & Ödeme" subtitle={`${business.name}`} />

        <ScrollView className="px-5 pt-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
          <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{business.name}</Text>
          <Text className={`text-xs mt-0.5 mb-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Hizmet:{' '}
            <Text className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              {selectedService ? selectedService.name : ''}
            </Text>{' '}
            ({selectedService ? selectedService.price : 0} ₺)
          </Text>

          {/* HİZMET SEÇİMİ */}
          {business.services && business.services.length > 1 && (
            <View className="mb-5">
              <Text className={`text-sm font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                Hizmet Seçimi
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {business.services.map((srv) => {
                  const isSrv = selectedService?.id === srv.id;
                  return (
                    <TouchableOpacity
                      key={srv.id}
                      onPress={() => setSelectedService(srv)}
                      className={`mr-2 px-3.5 py-2.5 rounded-2xl border ${
                        isSrv
                          ? 'bg-indigo-600 border-indigo-600'
                          : isDark
                          ? 'bg-slate-900 border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${isSrv ? 'text-white' : isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                        {srv.name}
                      </Text>
                      <Text className={`text-[10px] mt-0.5 ${isSrv ? 'text-indigo-100' : isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {srv.price} ₺ • {srv.durationMinutes} dk
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* 1. KİŞİ SAYISI */}
          <Text className={`text-sm font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
            1. Randevu Tipi & Kişi Sayısı
          </Text>
          <View className="flex-row gap-2.5 mb-5">
            <TouchableOpacity
              onPress={() => setPersonCount(1)}
              className={`flex-1 py-2.5 rounded-2xl border items-center flex-row justify-center ${
                personCount === 1
                  ? 'bg-indigo-600 border-indigo-600'
                  : isDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <Ionicons name="person" size={14} color={personCount === 1 ? '#FFFFFF' : isDark ? '#818CF8' : '#4F46E5'} />
              <Text className={`text-xs font-bold ml-1.5 ${personCount === 1 ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Tek Kişilik (1)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPersonCount(2)}
              className={`flex-1 py-2.5 rounded-2xl border items-center flex-row justify-center ${
                personCount === 2
                  ? 'bg-indigo-600 border-indigo-600'
                  : isDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <Ionicons name="people" size={16} color={personCount === 2 ? '#FFFFFF' : isDark ? '#818CF8' : '#4F46E5'} />
              <Text className={`text-xs font-bold ml-1.5 ${personCount === 2 ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Çift / Birlikte (2)
              </Text>
            </TouchableOpacity>
          </View>

          {/* 2. UZMAN SEÇİMİ */}
          {business.staffList && business.staffList.length > 0 && (
            <View className="mb-5">
              <Text className={`text-sm font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                2. Tercih Edilen Uzman
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="py-1">
                <TouchableOpacity
                  onPress={() => setSelectedStaff('Fark Etmez / İlk Müsait')}
                  className={`mr-2.5 p-3 rounded-2xl border items-center w-28 ${
                    selectedStaff === 'Fark Etmez / İlk Müsait'
                      ? isDark
                        ? 'bg-indigo-950/80 border-indigo-500'
                        : 'bg-indigo-50 border-indigo-600'
                      : isDark
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <View className="w-10 h-10 rounded-full bg-indigo-500/20 items-center justify-center mb-1">
                    <Ionicons name="sparkles" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
                  </View>
                  <Text className={`text-[11px] font-bold text-center ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    İlk Müsait
                  </Text>
                  <Text className={`text-[9px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Herhangi biri</Text>
                </TouchableOpacity>

                {business.staffList.map((staff) => (
                  <TouchableOpacity
                    key={staff.id}
                    onPress={() => setSelectedStaff(staff.name)}
                    className={`mr-2.5 p-3 rounded-2xl border items-center w-28 ${
                      selectedStaff === staff.name
                        ? isDark
                          ? 'bg-indigo-950/80 border-indigo-500'
                          : 'bg-indigo-50 border-indigo-600'
                        : isDark
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Image source={{ uri: staff.avatarUrl }} className="w-10 h-10 rounded-full mb-1 bg-slate-700" />
                    <Text className={`text-[11px] font-bold text-center ${isDark ? 'text-white' : 'text-slate-800'}`} numberOfLines={1}>
                      {staff.name}
                    </Text>
                    <Text className={`text-[9px] font-semibold ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                      ★ {staff.rating.toFixed(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* 3. TARİH SEÇİMİ */}
          <Text className={`text-sm font-bold mb-2.5 ${isDark ? 'text-white' : 'text-slate-800'}`}>3. Randevu Tarihi</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
            <View className="flex-row gap-2">
              {availableDates.map((dateStr) => {
                const isSelected = selectedDate === dateStr;
                return (
                  <TouchableOpacity
                    key={dateStr}
                    onPress={() => {
                      setSelectedDate(dateStr);
                      setSelectedSlot(null);
                    }}
                    className={`px-4 py-2.5 rounded-2xl border ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 shadow-xs'
                        : isDark
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Text className={`text-xs font-semibold ${isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {formatTurkishDate(dateStr)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* 4. SLOTLAR */}
          <View className="flex-row items-center justify-between mb-2.5">
            <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>4. Müsait Saat Dilimleri</Text>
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
              <Text className={`text-xs font-medium ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>
                Bu tarihte uygun randevu saati kalmadı.
              </Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap gap-2.5 mb-5">
              {currentSlots.map((slot) => {
                const isSelected = selectedSlot === slot;
                const isHappyHour = business.happyHourSlots?.includes(slot);

                return (
                  <TouchableOpacity
                    key={slot}
                    onPress={() => setSelectedSlot(slot)}
                    className={`w-[30%] py-3 rounded-xl border items-center justify-center relative ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 shadow-sm'
                        : isDark
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    {isHappyHour && (
                      <View className="absolute -top-2 bg-amber-500 px-1.5 py-0.5 rounded-md">
                        <Text className="text-[8px] font-extrabold text-white">FIRSAT</Text>
                      </View>
                    )}
                    <Text className={`text-xs font-bold ${isSelected ? 'text-white' : isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                      {slot}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* 5. İNDİRİM KUPONU */}
          <Text className={`text-sm font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>5. İndirim Kuponu</Text>
          <View className="flex-row gap-2 mb-5">
            <TextInput
              placeholder="Kupon Kodu (Örn: HOSGELDIN20)"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={couponCodeInput}
              onChangeText={setCouponCodeInput}
              autoCapitalize="characters"
              className={`flex-1 p-3 rounded-xl border text-xs font-mono ${
                isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
            <TouchableOpacity
              onPress={handleApplyCoupon}
              className="px-4 bg-indigo-600 rounded-xl items-center justify-center shadow-xs"
            >
              <Text className="text-white text-xs font-bold">Uygula</Text>
            </TouchableOpacity>
          </View>

          {appliedCoupon && (
            <View
              className={`p-3 rounded-xl border mb-5 flex-row justify-between items-center ${
                isDark ? 'bg-emerald-950/40 border-emerald-800' : 'bg-emerald-50 border-emerald-200'
              }`}
            >
              <View>
                <Text className={`text-xs font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-800'}`}>
                  ✓ {appliedCoupon.code} Uygulandı
                </Text>
                <Text className={`text-[10px] ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                  Toplam {appliedCoupon.discount} ₺ indirim sağlandı.
                </Text>
              </View>
              <TouchableOpacity onPress={() => setAppliedCoupon(null)}>
                <Ionicons name="close-circle" size={18} color="#10B981" />
              </TouchableOpacity>
            </View>
          )}

          {/* 6. ÖDEME YÖNTEMİ */}
          <Text className={`text-sm font-bold mb-2.5 ${isDark ? 'text-white' : 'text-slate-800'}`}>
            6. Ödeme & Kapora Yöntemi
          </Text>
          <View className="gap-2.5 mb-5">
            <TouchableOpacity
              onPress={() => setPaymentMethod('credit_card')}
              className={`p-3.5 rounded-2xl border flex-row items-center justify-between ${
                paymentMethod === 'credit_card'
                  ? isDark
                    ? 'bg-indigo-950/70 border-indigo-500'
                    : 'bg-indigo-50 border-indigo-600'
                  : isDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <View className="flex-row items-center flex-1 mr-2">
                <Ionicons
                  name="card"
                  size={20}
                  color={paymentMethod === 'credit_card' ? (isDark ? '#818CF8' : '#4F46E5') : '#64748B'}
                />
                <View className="ml-3 flex-1">
                  <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Kredi / Banka Kartı (demo)
                  </Text>
                  <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    3D Secure ile güvenli ödeme
                  </Text>
                </View>
              </View>
              <Ionicons
                name={paymentMethod === 'credit_card' ? 'radio-button-on' : 'radio-button-off'}
                size={18}
                color={paymentMethod === 'credit_card' ? (isDark ? '#818CF8' : '#4F46E5') : '#94A3B8'}
              />
            </TouchableOpacity>

            {paymentMethod === 'credit_card' && paymentCards.length > 0 && (
              <View
                className={`p-3 rounded-2xl border mb-1 ${
                  isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <Text className={`text-[11px] font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Ödeme Yapılacak Kart:
                </Text>
                {paymentCards.map((card) => {
                  const isCardSelected = (selectedCardId || (defaultCard && defaultCard.id)) === card.id;
                  return (
                    <TouchableOpacity
                      key={card.id}
                      onPress={() => setSelectedCardId(card.id)}
                      className={`p-2.5 rounded-xl border mb-2 flex-row items-center justify-between ${
                        isCardSelected
                          ? isDark
                            ? 'bg-indigo-950 border-indigo-500'
                            : 'bg-indigo-50 border-indigo-600'
                          : isDark
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <View className="flex-row items-center flex-wrap">
                        <Ionicons name="card-outline" size={16} color={isCardSelected ? '#818CF8' : '#94A3B8'} />
                        <Text className={`text-xs font-semibold ml-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {card.bankName} •••• {card.lastFourDigits}
                        </Text>
                        {card.isDefault && (
                          <View className="ml-2 bg-indigo-600 px-1.5 py-0.5 rounded-md">
                            <Text className="text-[8px] font-bold text-white uppercase">Ana Kart</Text>
                          </View>
                        )}
                      </View>
                      <Ionicons
                        name={isCardSelected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={16}
                        color={isCardSelected ? '#10B981' : '#94A3B8'}
                      />
                    </TouchableOpacity>
                  );
                })}

                <TouchableOpacity
                  onPress={() => router.push('/(tabs)/profile')}
                  className="pt-1 flex-row items-center justify-center"
                >
                  <Ionicons name="add-circle-outline" size={14} color={isDark ? '#818CF8' : '#4F46E5'} />
                  <Text className={`text-[11px] font-bold ml-1 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                    Profilde Kart Ekle & Yönet
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity
              onPress={() => setPaymentMethod('apple_pay')}
              className={`p-3.5 rounded-2xl border flex-row items-center justify-between ${
                paymentMethod === 'apple_pay'
                  ? isDark
                    ? 'bg-indigo-950/70 border-indigo-500'
                    : 'bg-indigo-50 border-indigo-600'
                  : isDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="logo-apple"
                  size={20}
                  color={paymentMethod === 'apple_pay' ? (isDark ? '#818CF8' : '#4F46E5') : '#64748B'}
                />
                <View className="ml-3">
                  <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Apple Pay / Google Pay
                  </Text>
                  <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Tek tıkla biyometrik ödeme
                  </Text>
                </View>
              </View>
              <Ionicons
                name={paymentMethod === 'apple_pay' ? 'radio-button-on' : 'radio-button-off'}
                size={18}
                color={paymentMethod === 'apple_pay' ? (isDark ? '#818CF8' : '#4F46E5') : '#94A3B8'}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPaymentMethod('pay_at_door')}
              className={`p-3.5 rounded-2xl border flex-row items-center justify-between ${
                paymentMethod === 'pay_at_door'
                  ? isDark
                    ? 'bg-indigo-950/70 border-indigo-500'
                    : 'bg-indigo-50 border-indigo-600'
                  : isDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="storefront"
                  size={20}
                  color={paymentMethod === 'pay_at_door' ? (isDark ? '#818CF8' : '#4F46E5') : '#64748B'}
                />
                <View className="ml-3">
                  <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Hizmet Yerinde Ödeme
                  </Text>
                  <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Randevu sonrasında nakit / pos
                  </Text>
                </View>
              </View>
              <Ionicons
                name={paymentMethod === 'pay_at_door' ? 'radio-button-on' : 'radio-button-off'}
                size={18}
                color={paymentMethod === 'pay_at_door' ? (isDark ? '#818CF8' : '#4F46E5') : '#94A3B8'}
              />
            </TouchableOpacity>
          </View>

          {/* ÖZET KARTI */}
          <View
            className={`p-4 rounded-2xl border ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <Text className={`text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Randevu & Maliyet Özeti
            </Text>
            <Text className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Tarih & Saat:{' '}
              <Text className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {formatTurkishDate(selectedDate)} / {selectedSlot || 'Seçilmedi'}
              </Text>
            </Text>
            <Text className={`text-xs mt-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Seçilen Uzman: <Text className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{selectedStaff}</Text>
            </Text>
            <Text className={`text-xs mt-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Kişi Sayısı: <Text className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{personCount} Kişi</Text>
            </Text>
            {discountVal > 0 && (
              <Text className={`text-xs mt-1 font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                İndirim: -{discountVal} ₺ ({appliedCoupon?.code})
              </Text>
            )}
            <Text className={`text-xs mt-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Toplam Tutar:{' '}
              <Text className={`font-bold text-sm ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
                {finalPrice} ₺
              </Text>
            </Text>
          </View>
        </ScrollView>

        <View
          className={`absolute bottom-0 left-0 right-0 p-4 border-t items-center ${
            isDark ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200'
          }`}
        >
          <View className="w-full max-w-4xl">
            <ProgressButton
              state={submitState}
              onPress={handleBookingSubmit}
              disabled={!selectedSlot}
              label={`Randevuyu ve ${finalPrice} ₺ ödemeyi onayla`}
              successLabel="Randevu onaylandı"
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
