import { useMemo, useState, useRef, useEffect } from 'react';
import { Animated, Platform, ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { CategoryFilters } from '@/components/home/CategoryFilters';
import { HomeHeader } from '@/components/home/HomeHeader';
import { RecommendationFeed } from '@/components/home/RecommendationFeed';
import { SearchBar } from '@/components/home/SearchBar';
import { InteractiveMapView } from '@/components/home/InteractiveMapView';
import { LiveAppointmentHUD } from '@/components/home/LiveAppointmentHUD';
import { PromoCarousel } from '@/components/home/PromoCarousel';
import { useBooking } from '@/context/BookingContext';
import { useTheme } from '@/context/ThemeContext';
import { DESKTOP_MAX_WIDTH, useResponsive } from '@/hooks/useResponsive';
import { type CategoryId } from '@/types';
import { LegalFooter } from '@/components/ui/LegalFooter';

function matchesQuery(name: string, location: string, summary: string, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [name, location, summary].some((value) => value.toLowerCase().includes(q));
}

export function HomeScreen() {
  const { user, businesses, userInterests } = useBooking();
  const { isDark } = useTheme();
  const { isDesktop } = useResponsive();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<CategoryId>('all');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  // Fade in for AI banner
  const aiFadeAnim = useRef(new Animated.Value(0)).current;
  const aiSlideAnim = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    const useNative = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(aiFadeAnim, {
        toValue: 1,
        duration: 450,
        delay: 150,
        useNativeDriver: useNative,
      }),
      Animated.spring(aiSlideAnim, {
        toValue: 0,
        tension: 100,
        friction: 12,
        delay: 150,
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [aiFadeAnim, aiSlideAnim]);

  // Sadece ADMIN tarafından onaylanan işletmeler listelenir
  const approvedBusinesses = useMemo(() => {
    return businesses.filter((b) => b.verificationStatus === 'approved');
  }, [businesses]);

  const filtered = useMemo(() => {
    return approvedBusinesses.filter((business) => {
      const categoryOk = categoryId === 'all' || business.categoryId === categoryId;
      const queryOk = matchesQuery(business.name, business.location, business.aiSummary, query);
      return categoryOk && queryOk;
    });
  }, [approvedBusinesses, categoryId, query]);

  const userDistrict = user.district || 'Çankaya';
  const userCity = user.city || 'Ankara';

  const nearbyBusinesses = useMemo(() => {
    return filtered.filter((b) =>
      b.location.toLowerCase().includes(userDistrict.toLowerCase()) ||
      b.location.toLowerCase().includes(userCity.toLowerCase())
    );
  }, [filtered, userDistrict, userCity]);

  const forYou = useMemo(() => {
    return filtered.filter((business) => userInterests.includes(business.categoryId));
  }, [filtered, userInterests]);

  const moreToExplore = useMemo(() => {
    const forYouIds = new Set(forYou.map((item) => item.id));
    const nearbyIds = new Set(nearbyBusinesses.map((item) => item.id));
    return filtered.filter((business) => !forYouIds.has(business.id) && !nearbyIds.has(business.id));
  }, [filtered, forYou, nearbyBusinesses]);

  const avgRating = approvedBusinesses.length
    ? approvedBusinesses.reduce((sum, b) => sum + b.rating, 0) / approvedBusinesses.length
    : 0;

  const feeds = (
    <>
      {nearbyBusinesses.length > 0 && (
        <RecommendationFeed
          title={`${userDistrict}, ${userCity}`}
          subtitle="Yakınlardaki en yüksek puanlı onaylı işletmeler"
          businesses={nearbyBusinesses}
        />
      )}
      <RecommendationFeed
        title="Senin için"
        subtitle="İlgi alanlarına göre öneriler"
        businesses={forYou}
        emptyMessage="Bu arama için kişiselleştirilmiş sonuç yok. Kategoriyi veya arama metnini değiştirmeyi dene."
      />
      {moreToExplore.length > 0 ? (
        <RecommendationFeed title="Keşfet" subtitle="Doğrulanmış yerel işletmeler" businesses={moreToExplore} />
      ) : null}
    </>
  );

  if (isDesktop) {
    const container = { width: '100%' as const, maxWidth: DESKTOP_MAX_WIDTH, alignSelf: 'center' as const, paddingHorizontal: 32 };
    return (
      <View className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
        {viewMode === 'map' ? (
          <View className="flex-1" style={container}>
            <View className="flex-row items-center gap-3 pt-6 pb-2 px-4">
              <View className="flex-1">
                <SearchBar value={query} onChangeText={setQuery} />
              </View>
              <TouchableOpacity
                onPress={() => setViewMode('list')}
                className="px-4 py-3 rounded-2xl flex-row items-center mb-3 bg-indigo-600 hover:bg-indigo-700"
              >
                <Ionicons name="grid-outline" size={18} color="#FFFFFF" />
                <Text className="text-sm font-bold ml-2 text-white">Listeye dön</Text>
              </TouchableOpacity>
            </View>
            <InteractiveMapView businesses={filtered} />
          </View>
        ) : (
          <ScrollView className="flex-1" contentContainerClassName="pb-16">
            {/* HERO */}
            <View className={`border-b ${isDark ? 'bg-indigo-950/40 border-slate-800' : 'bg-indigo-50/70 border-indigo-100'}`}>
              <View style={container} className="flex-row gap-10 py-12">
                <View className="flex-1 justify-center">
                  <Text className={`text-xs font-bold tracking-widest uppercase ${isDark ? 'text-indigo-300' : 'text-indigo-600'}`}>
                    Yerel hizmetler için randevu platformu
                  </Text>
                  <Text className={`text-5xl font-extrabold tracking-tight leading-[56px] mt-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Kuaförden spaya,{'\n'}randevun birkaç tıkta.
                  </Text>
                  <Text className={`text-base mt-4 leading-6 max-w-xl ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    {approvedBusinesses.length} doğrulanmış işletmenin boş saatlerini gör, yorumları karşılaştır ve beklemeden randevu al.
                  </Text>

                  <View className="flex-row items-center gap-3 mt-7 max-w-2xl">
                    <View className="flex-1">
                      <SearchBar value={query} onChangeText={setQuery} />
                    </View>
                    <TouchableOpacity
                      onPress={() => setViewMode('map')}
                      className={`px-4 py-3 rounded-2xl border flex-row items-center mb-3 ${
                        isDark ? 'bg-slate-900 border-slate-700 hover:bg-slate-800' : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Ionicons name="map-outline" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
                      <Text className={`text-sm font-bold ml-2 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>Haritada gör</Text>
                    </TouchableOpacity>
                  </View>

                  <View className="flex-row gap-3 mt-1">
                    <TouchableOpacity
                      onPress={() => router.push('/ai-assistant' as any)}
                      className="flex-row items-center gap-2 px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700"
                    >
                      <Ionicons name="sparkles" size={17} color="#E0E7FF" />
                      <Text className="text-sm font-bold text-white">AI Concierge'a sor</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => router.push('/loyalty' as any)}
                      className={`flex-row items-center gap-2 px-4 py-3 rounded-2xl border ${
                        isDark ? 'bg-amber-950/50 border-amber-800 hover:bg-amber-950' : 'bg-amber-50 border-amber-300 hover:bg-amber-100'
                      }`}
                    >
                      <Ionicons name="gift" size={17} color={isDark ? '#FCD34D' : '#B45309'} />
                      <Text className={`text-sm font-bold ${isDark ? 'text-amber-300' : 'text-amber-800'}`}>Şans Çarkı</Text>
                    </TouchableOpacity>
                  </View>

                  <View className="flex-row gap-8 mt-8">
                    {[
                      { value: `${approvedBusinesses.length}`, label: 'doğrulanmış işletme' },
                      { value: avgRating.toFixed(1), label: 'ortalama puan' },
                      { value: '15', label: 'hizmet kategorisi' },
                    ].map((stat) => (
                      <View key={stat.label}>
                        <Text className={`text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>{stat.value}</Text>
                        <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{stat.label}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={{ width: 440 }} className="justify-center">
                  <LiveAppointmentHUD />
                  <PromoCarousel inset={16} height={150} />
                </View>
              </View>
            </View>

            <View style={container} className="pt-6">
              <CategoryFilters selectedId={categoryId} onSelect={setCategoryId} />
              <View className="h-2" />
              {feeds}
              <LegalFooter />
            </View>
          </ScrollView>
        )}
      </View>
    );
  }

  return (
    <View className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <View className="w-full self-center max-w-7xl flex-1 px-0">
        <HomeHeader
          onNotificationsPress={() => router.push('/(tabs)/notifications')}
          onProfilePress={() => router.push('/(tabs)/profile')}
        />

        {viewMode === 'map' ? (
          <View className="flex-1">
            <View className="px-4 pb-2 flex-row items-center gap-2">
              <View className="flex-1">
                <SearchBar value={query} onChangeText={setQuery} />
              </View>
              <TouchableOpacity
                onPress={() => setViewMode('list')}
                className="p-3 rounded-2xl border flex-row items-center shadow-sm mb-3 bg-indigo-600 border-indigo-600"
              >
                <Ionicons name="list-outline" size={20} color="#FFFFFF" />
                <Text className="text-xs font-bold ml-1.5 text-white">Liste</Text>
              </TouchableOpacity>
            </View>
            <InteractiveMapView businesses={filtered} />
          </View>
        ) : (
          <ScrollView
            className="flex-1"
            contentContainerClassName="pb-8"
            showsVerticalScrollIndicator={false}
          >
            {/* YAKLAŞAN RANDEVU */}
            <LiveAppointmentHUD />

            {/* ARAMA & HARİTA BUTONU */}
            <View className="px-4 pb-2 flex-row items-center gap-2">
              <View className="flex-1">
                <SearchBar value={query} onChangeText={setQuery} />
              </View>
              <TouchableOpacity
                onPress={() => setViewMode('map')}
                className={`p-3 rounded-2xl border flex-row items-center shadow-sm mb-3 ${
                  isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
                }`}
              >
                <Ionicons name="map-outline" size={20} color={isDark ? '#818CF8' : '#4F46E5'} />
                <Text className={`text-xs font-bold ml-1.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>Harita</Text>
              </TouchableOpacity>
            </View>

            <PromoCarousel />

            {/* AI CONCIERGE & ŞANS ÇARKI */}
            <Animated.View
              style={{ opacity: aiFadeAnim, transform: [{ translateY: aiSlideAnim }] }}
              className="px-4 mb-3 flex-row gap-2"
            >
              <TouchableOpacity
                onPress={() => router.push('/ai-assistant' as any)}
                className={`flex-1 p-3.5 rounded-2xl border flex-row items-center justify-between shadow-sm ${
                  isDark
                    ? 'bg-indigo-950 border-indigo-800'
                    : 'bg-indigo-600 border-indigo-500'
                }`}
              >
                <View className="flex-row items-center flex-1 mr-2">
                  <View className={`w-9 h-9 rounded-xl items-center justify-center mr-2.5 ${
                    isDark ? 'bg-indigo-800' : 'bg-indigo-500'
                  }`}>
                    <Ionicons name="sparkles" size={18} color="#E0E7FF" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-white">AI Concierge'a Sor</Text>
                    <Text className="text-[10px] mt-0.5 text-indigo-200" numberOfLines={1}>
                      Doğal dille akıllı randevu bulucu
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#C7D2FE" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/loyalty' as any)}
                className={`px-3.5 py-3 rounded-2xl border flex-row items-center shadow-xs ${
                  isDark
                    ? 'bg-amber-950/60 border-amber-800'
                    : 'bg-amber-50 border-amber-300'
                }`}
              >
                <Ionicons name="gift" size={18} color={isDark ? '#FCD34D' : '#B45309'} />
                <Text className={`text-xs font-bold ml-1.5 ${isDark ? 'text-amber-300' : 'text-amber-800'}`}>
                  Şans Çarkı
                </Text>
              </TouchableOpacity>
            </Animated.View>

            <CategoryFilters selectedId={categoryId} onSelect={setCategoryId} />

            {feeds}
              <LegalFooter />
          </ScrollView>
        )}
      </View>
    </View>
  );
}
