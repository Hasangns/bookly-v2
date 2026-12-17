import React, { useRef, useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Animated, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { formatTurkishDate, canCustomerChange } from '@/utils/dates';
import { CoverImage } from '@/components/ui/CoverImage';
import { useResponsive } from '@/hooks/useResponsive';
import { PillGlide } from '@/components/motion/PillGlide';
import { HoldToConfirm } from '@/components/motion/HoldToConfirm';
import { AppointmentCardSkeleton } from '@/components/motion/Skeleton';

function AnimatedCard({ children, index }: { children: React.ReactNode; index: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const useNative = Platform.OS !== 'web';

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        delay: Math.min(index, 6) * 70,
        useNativeDriver: useNative,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 85,
        friction: 11,
        delay: Math.min(index, 6) * 70,
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, index, useNative]);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      {children}
    </Animated.View>
  );
}

const STATUS_CONFIG = {
  confirmed: {
    label: 'Onaylandı',
    icon: 'checkmark-circle' as const,
    darkBg: 'bg-emerald-950/60 border border-emerald-800',
    lightBg: 'bg-emerald-50 border border-emerald-200',
    darkText: 'text-emerald-400',
    lightText: 'text-emerald-700',
  },
  completed: {
    label: 'Tamamlandı',
    icon: 'checkmark-done-circle' as const,
    darkBg: 'bg-indigo-950/60 border border-indigo-800',
    lightBg: 'bg-indigo-50 border border-indigo-200',
    darkText: 'text-indigo-400',
    lightText: 'text-indigo-700',
  },
  cancelled: {
    label: 'İptal Edildi',
    icon: 'close-circle' as const,
    darkBg: 'bg-rose-950/60 border border-rose-800',
    lightBg: 'bg-rose-50 border border-rose-200',
    darkText: 'text-rose-400',
    lightText: 'text-rose-700',
  },
};

export default function BookingsScreen() {
  const router = useRouter();
  const { appointments, cancelAppointment, appointmentsSyncing } = useBooking();
  const { showToast } = useFeedback();
  const { isDark } = useTheme();
  const { isDesktop } = useResponsive();
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'completed' | 'cancelled'>('all');

  const filteredAppointments =
    statusFilter === 'all' ? appointments : appointments.filter((a) => a.status === statusFilter);


  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top']}>
      <View className="w-full self-center max-w-5xl flex-1">
        {/* HEADER */}
        <View
          className={`px-4 py-3 border-b flex-row items-center justify-between ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          {isDesktop ? (
            <View />
          ) : (
          <TouchableOpacity
            onPress={() => router.push('/(tabs)')}
            className="flex-row items-center gap-2.5"
            accessibilityLabel="Bookly Ana Sayfa"
          >
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-xs">
              <Ionicons name="book" size={18} color="#ffffff" />
            </View>
            <View>
              <Text className={`text-base font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Bookly</Text>
              <Text className={`text-[10px] font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>Randevu takibi</Text>
            </View>
          </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => router.push('/')}
            className={`px-3.5 py-2 rounded-xl flex-row items-center shadow-2xs border ${
              isDark ? 'bg-indigo-950/60 border-indigo-800' : 'bg-indigo-50 border-indigo-200'
            }`}
          >
            <Ionicons name="add" size={16} color={isDark ? '#A5B4FC' : '#4F46E5'} />
            <Text className={`text-xs font-bold ml-1 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>Yeni Randevu</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          className="p-4"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 50 }}
        >
          {/* Sayfa Başlığı */}
          <View className="mb-3 flex-row items-center justify-between">
            <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Randevularım
            </Text>
            <View className={`px-2.5 py-1 rounded-full border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
              <Text className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                {filteredAppointments.length} randevu
              </Text>
            </View>
          </View>

          {/* Durum Filtreleri */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            <PillGlide
              variant="tab"
              items={[
                { id: 'all', label: `Tümü (${appointments.length})` },
                { id: 'confirmed', label: `Onaylı (${appointments.filter((a) => a.status === 'confirmed').length})` },
                { id: 'completed', label: `Tamamlandı (${appointments.filter((a) => a.status === 'completed').length})` },
                { id: 'cancelled', label: `İptal (${appointments.filter((a) => a.status === 'cancelled').length})` },
              ]}
              selectedId={statusFilter}
              onSelect={(id) => setStatusFilter(id as any)}
              isDark={isDark}
              accessibilityLabel="Randevu durumu filtresi"
            />
          </ScrollView>

          {appointmentsSyncing ? (
            <View>
              <AppointmentCardSkeleton />
              <AppointmentCardSkeleton />
            </View>
          ) : filteredAppointments.length === 0 ? (
            <View
              className={`py-16 items-center justify-center rounded-3xl border border-dashed ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
              }`}
            >
              <View className="w-16 h-16 rounded-full bg-indigo-500/10 items-center justify-center mb-3">
                <Ionicons name="calendar-outline" size={32} color="#818CF8" />
              </View>
              <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                {statusFilter === 'all' ? 'Henüz randevunuz bulunmuyor' : 'Bu kategoride randevu yok'}
              </Text>
              <Text className={`text-xs text-center mt-1 px-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Keşfet ekranındaki doğrulanmış işletmelerden dilediğiniz hizmet için anında randevu alabilirsiniz.
              </Text>
              <TouchableOpacity onPress={() => router.push('/')} className="mt-4 px-5 py-2.5 bg-indigo-600 rounded-xl">
                <Text className="text-white text-xs font-bold">Hizmetleri Keşfet</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredAppointments.map((apt, index) => {
              const statusCfg = STATUS_CONFIG[apt.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.confirmed;
              return (
                <AnimatedCard key={apt.id} index={index}>
                  <View
                    className={`rounded-2xl mb-4 border shadow-sm overflow-hidden ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <View
                      className={`h-1 w-full ${
                        apt.status === 'confirmed'
                          ? 'bg-emerald-500'
                          : apt.status === 'completed'
                          ? 'bg-indigo-500'
                          : 'bg-rose-400'
                      }`}
                    />

                    <View className="p-4">
                      <View className="flex-row items-center">
                        <CoverImage alt={`${apt.businessName} fotoğrafı`} uri={apt.businessImage} className="w-14 h-14 rounded-xl mr-3" iconSize={22} />
                        <View className="flex-1 mr-2">
                          <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {apt.businessName}
                          </Text>
                          <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {apt.serviceName}
                          </Text>
                          <Text className={`text-xs font-semibold mt-1 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                            {formatTurkishDate(apt.date)} • {apt.timeSlot}
                          </Text>
                        </View>

                        <View className="items-end gap-1.5">
                          <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {apt.price} ₺
                          </Text>
                          <View
                            className={`px-2.5 py-1 rounded-full flex-row items-center gap-1 ${
                              isDark ? statusCfg.darkBg : statusCfg.lightBg
                            }`}
                          >
                            <Ionicons
                              name={statusCfg.icon}
                              size={11}
                              color={
                                apt.status === 'confirmed' ? '#10B981' : apt.status === 'completed' ? '#6366F1' : '#F43F5E'
                              }
                            />
                            <Text className={`text-[10px] font-bold ${isDark ? statusCfg.darkText : statusCfg.lightText}`}>
                              {statusCfg.label}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View
                        className={`mt-3 pt-3 border-t flex-row flex-wrap justify-between items-center gap-2 ${
                          isDark ? 'border-slate-800' : 'border-slate-100'
                        }`}
                      >
                        <View className="flex-row gap-1.5">
                          <TouchableOpacity
                            onPress={() => router.push(`/receipt/${apt.id}` as any)}
                            className={`min-h-[40px] px-3.5 py-2 rounded-xl flex-row items-center border ${
                              isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <Ionicons name="document-text-outline" size={13} color={isDark ? '#94A3B8' : '#475569'} />
                            <Text className={`text-xs font-bold ml-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                              E-Makbuz
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => router.push(`/chat/${apt.businessId}` as any)}
                            className={`min-h-[40px] px-3.5 py-2 rounded-xl flex-row items-center border ${
                              isDark ? 'bg-indigo-950/60 border-indigo-800' : 'bg-indigo-50 border-indigo-200'
                            }`}
                          >
                            <Ionicons name="chatbubbles-outline" size={13} color={isDark ? '#A5B4FC' : '#4F46E5'} />
                            <Text className={`text-xs font-bold ml-1.5 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                              Soru Sor
                            </Text>
                          </TouchableOpacity>
                        </View>

                        <View className="flex-row gap-1.5">
                          {apt.status === 'confirmed' && !canCustomerChange(apt) && (
                            <View className={`min-h-[40px] px-3 rounded-xl justify-center ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                              <Text className={`text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                                Son 2 saat: değişiklik için işletmeyi arayın
                              </Text>
                            </View>
                          )}
                          {apt.status === 'confirmed' && canCustomerChange(apt) && (
                            <>
                              <TouchableOpacity
                                onPress={() => router.push(`/reschedule/${apt.id}` as any)}
                                className={`min-h-[40px] px-3.5 py-2 rounded-xl flex-row items-center border ${
                                  isDark ? 'bg-amber-950/60 border-amber-800' : 'bg-amber-50 border-amber-200'
                                }`}
                              >
                                <Ionicons name="sync-outline" size={13} color={isDark ? '#FCD34D' : '#D97706'} />
                                <Text className={`text-xs font-bold ml-1.5 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                                  Ertele
                                </Text>
                              </TouchableOpacity>

                              <HoldToConfirm
                                label="İptal"
                                holdingLabel="Bırakma…"
                                onConfirm={() => {
                                  cancelAppointment(apt.id);
                                  showToast('Randevu iptal edildi', `${apt.businessName} randevunuz iptal edildi, saat tekrar açıldı.`, 'info');
                                }}
                              />
                            </>
                          )}

                          {apt.status === 'completed' && (
                            <TouchableOpacity
                              onPress={() => router.push(`/review/${apt.id}` as any)}
                              className="min-h-[40px] px-3.5 py-2 bg-indigo-600 rounded-xl flex-row items-center"
                            >
                              <Ionicons name="star" size={12} color="#FFFFFF" />
                              <Text className="text-xs font-bold text-white ml-1.5">Puanla</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    </View>
                  </View>
                </AnimatedCard>
              );
            })
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
