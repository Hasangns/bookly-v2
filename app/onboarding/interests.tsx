import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { categories, turkeyCities } from '@/data/mock';

export default function InterestsOnboardingScreen() {
  const router = useRouter();
  const { user, userInterests, setUserInterests, updateUserProfile } = useBooking();
  const { showDialog, showToast } = useFeedback();
  const { isDark } = useTheme();

  const [selectedCity, setSelectedCity] = useState(user.city || 'Ankara');
  const availableDistricts = turkeyCities[selectedCity] || turkeyCities['Ankara'];
  const [district, setDistrict] = useState(user.district || availableDistricts[0]);

  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    userInterests.length > 0 ? userInterests : ['hair', 'restaurant', 'auto_mechanic', 'spa']
  );

  const [smsNotification, setSmsNotification] = useState(true);
  const [promoNotification, setPromoNotification] = useState(true);

  const cityList = Object.keys(turkeyCities);

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
    const newDistricts = turkeyCities[cityName] || [];
    if (newDistricts.length > 0) {
      setDistrict(newDistricts[0]);
    }
  };

  const toggleInterest = (id: string) => {
    if (id === 'all') return;
    if (selectedInterests.includes(id)) {
      if (selectedInterests.length <= 1) {
        showToast('Uyarı', 'En az bir ilgi kategorisi seçili olmalıdır.', 'warning');
        return;
      }
      setSelectedInterests(selectedInterests.filter((item) => item !== id));
    } else {
      setSelectedInterests([...selectedInterests, id]);
    }
  };

  const handleSave = () => {
    updateUserProfile({
      city: selectedCity,
      district,
    });
    setUserInterests(selectedInterests);

    showDialog({
      title: 'Tercihler Kaydedildi!',
      message: `${selectedCity} (${district}) bölgesine ve seçtiğiniz ${selectedInterests.length} kategoriye göre keşif akışınız güncellendi.`,
      variant: 'success',
      buttons: [{ text: 'Bookly’yi Keşfet', onPress: () => router.replace('/(tabs)') }],
    });
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-4xl flex-1 relative">
        <PageHeader title="İlgi Alanı Tercihleri" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          <View className="items-center my-4">
            <View className="w-16 h-16 rounded-3xl bg-indigo-600 items-center justify-center mb-3 shadow-md">
              <Ionicons name="sparkles" size={30} color="#FFFFFF" />
            </View>
            <Text className={`text-2xl font-bold text-center ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Hesabınızı Kişiselleştirin
            </Text>
            <Text className={`text-xs text-center mt-1.5 px-4 leading-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Türkiye genelinde restoran, kafe, oto sanayi, yıkama, klinik, spor ve kuaför randevularınızı konumunuza göre önceliklendirin.
            </Text>
          </View>

          <View
            className={`${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            } rounded-3xl p-5 border mb-5 shadow-sm`}
          >
            <View className="flex-row items-center mb-3">
              <View className={`w-8 h-8 rounded-xl items-center justify-center mr-2.5 ${isDark ? 'bg-indigo-950' : 'bg-indigo-100'}`}>
                <Ionicons name="location" size={16} color={isDark ? '#818CF8' : '#4F46E5'} />
              </View>
              <View className="flex-1">
                <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  1. Bulunduğunuz Şehir & İlçe (Tüm Türkiye)
                </Text>
                <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Harita ve yakındaki işletmeler için kullanılır
                </Text>
              </View>
            </View>

            <Text className={`text-xs font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Şehir Seçin:</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={Platform.OS === 'web'}
              className="mb-3"
              style={Platform.OS === 'web' ? ({ cursor: 'grab', userSelect: 'none' } as any) : undefined}
            >
              {cityList.map((cName) => {
                const isSelected = selectedCity === cName;
                return (
                  <TouchableOpacity
                    key={cName}
                    onPress={() => handleCityChange(cName)}
                    className={`mr-2 px-3.5 py-2 rounded-xl border ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 shadow-xs'
                        : isDark
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      🇹🇷 {cName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text className={`text-xs font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {selectedCity} İlçeleri:
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={Platform.OS === 'web'}
              className="mb-2"
              style={Platform.OS === 'web' ? ({ cursor: 'grab', userSelect: 'none' } as any) : undefined}
            >
              {availableDistricts.map((dist) => {
                const isSelected = district === dist;
                return (
                  <TouchableOpacity
                    key={dist}
                    onPress={() => setDistrict(dist)}
                    className={`mr-2 px-3.5 py-2 rounded-xl border ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 shadow-xs'
                        : isDark
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {dist}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View
            className={`${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            } rounded-3xl p-5 border mb-5 shadow-sm`}
          >
            <View className="flex-row items-center mb-3">
              <View className={`w-8 h-8 rounded-xl items-center justify-center mr-2.5 ${isDark ? 'bg-amber-950/70' : 'bg-amber-100'}`}>
                <Ionicons name="grid" size={16} color={isDark ? '#FBBF24' : '#D97706'} />
              </View>
              <View className="flex-1">
                <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  2. İlgi Duyduğunuz Hizmet Kategorileri
                </Text>
                <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Size özel öneri kartları bu seçimlere göre oluşur
                </Text>
              </View>
            </View>

            <View className="gap-2">
              {categories
                .filter((c) => c.id !== 'all')
                .map((cat) => {
                  const isSelected = selectedInterests.includes(cat.id);
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => toggleInterest(cat.id)}
                      activeOpacity={0.8}
                      className={`p-3.5 rounded-2xl border flex-row items-center justify-between ${
                        isSelected
                          ? isDark
                            ? 'bg-indigo-950/70 border-indigo-500'
                            : 'bg-indigo-50/80 border-indigo-600 shadow-xs'
                          : isDark
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <View className="flex-row items-center">
                        <View
                          className={`w-9 h-9 rounded-xl items-center justify-center mr-3 border ${
                            isSelected
                              ? 'bg-indigo-600 border-indigo-600'
                              : isDark
                              ? 'bg-slate-900 border-slate-700'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <Ionicons
                            name={cat.icon as any}
                            size={18}
                            color={isSelected ? '#FFFFFF' : isDark ? '#94A3B8' : '#64748B'}
                          />
                        </View>
                        <Text
                          className={`text-xs font-bold ${
                            isSelected
                              ? isDark
                                ? 'text-indigo-200'
                                : 'text-indigo-900'
                              : isDark
                              ? 'text-slate-200'
                              : 'text-slate-700'
                          }`}
                        >
                          {cat.label}
                        </Text>
                      </View>

                      <Ionicons
                        name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={20}
                        color={isSelected ? (isDark ? '#818CF8' : '#4F46E5') : isDark ? '#475569' : '#CBD5E1'}
                      />
                    </TouchableOpacity>
                  );
                })}
            </View>
          </View>

          <View
            className={`${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            } rounded-3xl p-5 border mb-5 shadow-sm`}
          >
            <View className="flex-row items-center mb-3">
              <View className={`w-8 h-8 rounded-xl items-center justify-center mr-2.5 ${isDark ? 'bg-emerald-950/60' : 'bg-emerald-100'}`}>
                <Ionicons name="notifications" size={16} color={isDark ? '#34D399' : '#059669'} />
              </View>
              <View className="flex-1">
                <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  3. Bildirim & Fırsat Tercihleri
                </Text>
                <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  İndirim kuponları ve randevu saatleri
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setSmsNotification(!smsNotification)}
              className={`flex-row items-center justify-between p-3 rounded-xl border mb-2 ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <View className="flex-row items-center flex-1 mr-2">
                <Ionicons name="chatbox-ellipses-outline" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
                <Text className={`text-xs font-bold ml-2 flex-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Randevu Öncesi SMS & WhatsApp Hatırlatıcı
                </Text>
              </View>
              <Ionicons
                name={smsNotification ? 'checkbox' : 'square-outline'}
                size={20}
                color={smsNotification ? (isDark ? '#818CF8' : '#4F46E5') : '#94A3B8'}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPromoNotification(!promoNotification)}
              className={`flex-row items-center justify-between p-3 rounded-xl border ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <View className="flex-row items-center flex-1 mr-2">
                <Ionicons name="gift-outline" size={18} color={isDark ? '#FBBF24' : '#D97706'} />
                <Text className={`text-xs font-bold ml-2 flex-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Happy Hour & Doğum Günü İndirim Kuponları
                </Text>
              </View>
              <Ionicons
                name={promoNotification ? 'checkbox' : 'square-outline'}
                size={20}
                color={promoNotification ? (isDark ? '#FBBF24' : '#D97706') : '#94A3B8'}
              />
            </TouchableOpacity>
          </View>
        </ScrollView>

        <View
          className={`absolute bottom-0 left-0 right-0 p-4 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          } border-t shadow-lg`}
        >
          <TouchableOpacity
            onPress={handleSave}
            className="w-full bg-indigo-600 py-3.5 rounded-2xl items-center justify-center shadow-md flex-row"
          >
            <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
            <Text className="text-white font-bold text-sm ml-2">Tercihlerimi Kaydet & Bookly'yi Başlat</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
