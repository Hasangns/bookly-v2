import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, Platform, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Business } from '@/types';
import { useBooking } from '@/context/BookingContext';
import { useTheme } from '@/context/ThemeContext';
import { turkeyCities } from '@/data/mock';
import { AnimatedHeart } from '@/components/motion/AnimatedHeart';

interface InteractiveMapViewProps {
  businesses: Business[];
}

export function InteractiveMapView({ businesses }: InteractiveMapViewProps) {
  const router = useRouter();
  const { favorites, toggleFavorite } = useBooking();
  const { isDark } = useTheme();

  const [selectedCity, setSelectedCity] = useState<string>('Tümü');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Tümü');
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(businesses[0] || null);

  const cityList = ['Tümü', ...Object.keys(turkeyCities)];
  const availableDistricts =
    selectedCity === 'Tümü' ? ['Tümü'] : ['Tümü', ...(turkeyCities[selectedCity] || [])];

  const filteredBusinesses = businesses.filter((b) => {
    const cityOk =
      selectedCity === 'Tümü' || b.location.toLowerCase().includes(selectedCity.toLowerCase());
    const districtOk =
      selectedDistrict === 'Tümü' ||
      b.location.toLowerCase().includes(selectedDistrict.toLowerCase());
    return cityOk && districtOk;
  });

  const handleCitySelect = (city: string) => {
    setSelectedCity(city);
    setSelectedDistrict('Tümü');
  };

  const handleOpenExternalMap = (business: Business) => {
    const query = encodeURIComponent(`${business.name}, ${business.address || business.location}`);
    const mapsUrl = Platform.select({
      ios: `maps://app?daddr=${query}`,
      android: `google.navigation:q=${query}`,
      default: `https://www.google.com/maps/search/?api=1&query=${query}`,
    });
    if (mapsUrl) Linking.openURL(mapsUrl);
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>
      {/* ŞEHİR SEÇİM BARI */}
      <View
        className={`${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        } py-2.5 border-b`}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={Platform.OS === 'web'}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          style={Platform.OS === 'web' ? ({ cursor: 'grab', userSelect: 'none' } as any) : undefined}
        >
          {cityList.map((city) => {
            const isSelected = selectedCity === city;
            return (
              <TouchableOpacity
                key={city}
                onPress={() => handleCitySelect(city)}
                className={`mr-2 px-3.5 py-1.5 rounded-full border ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-600 shadow-xs'
                    : isDark
                    ? 'bg-slate-800 border-slate-700'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    isSelected ? 'text-white' : isDark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  {city === 'Tümü' ? '🇹🇷 Tüm Türkiye' : city}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* İLÇE SEÇİM BARI */}
      {selectedCity !== 'Tümü' && (
        <View
          className={`${
            isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-indigo-50/50 border-indigo-100'
          } py-2 border-b`}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={Platform.OS === 'web'}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            style={Platform.OS === 'web' ? ({ cursor: 'grab', userSelect: 'none' } as any) : undefined}
          >
            {availableDistricts.map((district) => {
              const isSelected = selectedDistrict === district;
              return (
                <TouchableOpacity
                  key={district}
                  onPress={() => setSelectedDistrict(district)}
                  className={`mr-2 px-3 py-1 rounded-xl border ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600'
                      : isDark
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-bold ${
                      isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {district}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* İNTERAKTİF HARİTA YÜZEYİ */}
      <View className="flex-1 min-h-[340px] relative overflow-hidden items-center justify-center">
        <View className={`absolute inset-0 ${isDark ? 'bg-slate-950' : 'bg-[#E8EEF5]'}`}>
          {/* Yollar */}
          <View
            className={`absolute top-1/4 -left-20 right-0 h-4 rotate-12 ${
              isDark ? 'bg-slate-800/80' : 'bg-white/70'
            }`}
          />
          <View
            className={`absolute top-2/3 -left-20 right-0 h-6 -rotate-6 ${
              isDark ? 'bg-slate-800/80' : 'bg-white/70'
            }`}
          />
          <View
            className={`absolute -top-10 bottom-0 left-1/3 w-5 rotate-45 ${
              isDark ? 'bg-slate-800/80' : 'bg-white/70'
            }`}
          />
          <View
            className={`absolute -top-10 bottom-0 right-1/4 w-7 -rotate-12 ${
              isDark ? 'bg-amber-900/30' : 'bg-amber-100/60'
            }`}
          />

          {/* Yeşil ve su alanları */}
          <View
            className={`absolute top-8 left-6 w-32 h-24 rounded-3xl ${
              isDark ? 'bg-emerald-950/50' : 'bg-emerald-100/70'
            }`}
          />
          <View
            className={`absolute bottom-12 right-8 w-44 h-28 rounded-3xl ${
              isDark ? 'bg-emerald-950/50' : 'bg-emerald-100/70'
            }`}
          />
          <View
            className={`absolute top-1/2 left-2/3 w-28 h-20 rounded-full ${
              isDark ? 'bg-blue-950/50' : 'bg-blue-200/60'
            }`}
          />
        </View>

        {/* GPS Radar */}
        <View
          className="absolute top-1/2 left-1/2 -ml-4 -mt-4 items-center justify-center"
          style={{ pointerEvents: 'none' }}
        >
          <View className="w-12 h-12 rounded-full bg-indigo-500/20 items-center justify-center" />
          <View className="absolute w-4 h-4 rounded-full bg-indigo-600 border-2 border-white shadow-md" />
        </View>

        {/* İŞLETME PİNLERİ */}
        {filteredBusinesses.map((b, idx) => {
          const isSelected = selectedBusiness?.id === b.id;
          const leftPos = 12 + ((idx * 23) % 72);
          const topPos = 18 + ((idx * 29) % 62);

          return (
            <TouchableOpacity
              key={b.id}
              activeOpacity={0.8}
              onPress={() => setSelectedBusiness(b)}
              style={{ left: `${leftPos}%`, top: `${topPos}%` }}
              className="absolute items-center z-10"
            >
              <View
                className={`px-2.5 py-1 rounded-full flex-row items-center border shadow-md ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-500'
                    : isDark
                    ? 'bg-slate-900 border-slate-700'
                    : 'bg-white border-slate-200'
                }`}
              >
                <Ionicons
                  name={
                    b.categoryId === 'restaurant'
                      ? 'restaurant'
                      : b.categoryId === 'cafe'
                      ? 'cafe'
                      : b.categoryId === 'auto_mechanic'
                      ? 'construct'
                      : b.categoryId === 'car_wash'
                      ? 'car-sport'
                      : b.categoryId === 'health'
                      ? 'medkit'
                      : b.categoryId === 'sports'
                      ? 'football'
                      : b.categoryId === 'tutoring'
                      ? 'school'
                      : 'star'
                  }
                  size={11}
                  color={isSelected ? '#FDE047' : isDark ? '#818CF8' : '#4F46E5'}
                />
                <Text
                  className={`text-[11px] font-bold ml-1 ${
                    isSelected ? 'text-white' : isDark ? 'text-slate-100' : 'text-slate-900'
                  }`}
                  numberOfLines={1}
                >
                  {b.name.split(' ')[0]}
                </Text>
              </View>

              <View
                className={`w-2 h-2 rotate-45 -mt-1 ${
                  isSelected ? 'bg-indigo-600' : isDark ? 'bg-slate-900' : 'bg-white'
                }`}
              />
            </TouchableOpacity>
          );
        })}

        {/* HARİTA BİLGİ ROZETİ */}
        <View
          className={`absolute top-3 left-4 px-3.5 py-1.5 rounded-full flex-row items-center border shadow-md ${
            isDark ? 'bg-slate-900/95 border-slate-700' : 'bg-white/95 border-slate-200'
          }`}
        >
          <Ionicons name="navigate-circle" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
          <Text className={`text-xs font-bold ml-1.5 ${isDark ? 'text-white' : 'text-slate-800'}`}>
            {selectedCity === 'Tümü' ? 'Tüm Türkiye' : selectedCity} ({filteredBusinesses.length} Nokta)
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => {
            const query = encodeURIComponent(
              `${selectedCity === 'Tümü' ? 'Türkiye' : selectedCity} Kuaför Restoran Oto Sanayi`
            );
            Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
          }}
          className="absolute top-3 right-4 bg-indigo-600 px-3 py-1.5 rounded-full flex-row items-center shadow-md"
        >
          <Ionicons name="map-outline" size={14} color="#FFFFFF" />
          <Text className="text-[11px] font-bold text-white ml-1">Canlı GPS Aç</Text>
        </TouchableOpacity>
      </View>

      {/* SEÇİLİ İŞLETME ÖNİZLEME KARTI */}
      {selectedBusiness && (
        <View
          className={`${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          } p-4 border-t shadow-lg`}
        >
          <View className="flex-row items-start justify-between">
            <Image
              source={{ uri: selectedBusiness.imageUrl }}
              className="w-20 h-20 rounded-2xl mr-3 bg-slate-800"
            />
            <View className="flex-1">
              <View className="flex-row items-center justify-between">
                <Text
                  className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'} flex-1 pr-1`}
                  numberOfLines={1}
                >
                  {selectedBusiness.name}
                </Text>
                <AnimatedHeart
                  filled={favorites.includes(selectedBusiness.id)}
                  onToggle={() => toggleFavorite(selectedBusiness.id)}
                  size={20}
                  idleColor="#94A3B8"
                />
              </View>

              <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {selectedBusiness.location}
              </Text>

              <View className="flex-row items-center mt-2 gap-2">
                <View
                  className={`flex-row items-center px-2 py-0.5 rounded-md border ${
                    isDark ? 'bg-amber-950/60 border-amber-800' : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <Ionicons name="star" size={11} color="#F59E0B" />
                  <Text className={`text-[11px] font-bold ml-1 ${isDark ? 'text-amber-300' : 'text-amber-900'}`}>
                    {selectedBusiness.rating.toFixed(1)} ({selectedBusiness.reviewCount})
                  </Text>
                </View>
                <View
                  className={`px-2 py-0.5 rounded-md ${
                    isDark ? 'bg-indigo-950/70 border border-indigo-800' : 'bg-indigo-50'
                  }`}
                >
                  <Text className={`text-[10px] font-bold ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                    %{selectedBusiness.aiSummaryDetail?.sentimentScore || 96} AI Skor
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View
            className={`mt-3 pt-2.5 border-t flex-row gap-2 ${
              isDark ? 'border-slate-800' : 'border-slate-100'
            }`}
          >
            <TouchableOpacity
              onPress={() => handleOpenExternalMap(selectedBusiness)}
              className={`px-3.5 py-2.5 rounded-xl flex-row items-center justify-center border ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <Ionicons name="navigate" size={14} color={isDark ? '#E2E8F0' : '#334155'} />
              <Text className={`text-xs font-bold ml-1 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                Yol Tarifi
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push(`/business/${selectedBusiness.id}` as any)}
              className={`flex-1 py-2.5 rounded-xl items-center justify-center border ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <Text className={`text-xs font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                Detayları İncele
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push(`/booking/${selectedBusiness.id}` as any)}
              className="flex-1 py-2.5 bg-indigo-600 rounded-xl items-center justify-center shadow-sm"
            >
              <Text className="text-xs font-bold text-white">Randevu Al</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
