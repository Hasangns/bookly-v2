import React, { useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { BeforeAfterShowcase } from '@/components/business/BeforeAfterShowcase';
import { CoverImage } from '@/components/ui/CoverImage';
import { stripEmoji } from '@/utils/text';
import { useResponsive } from '@/hooks/useResponsive';
import { AnimatedHeart } from '@/components/motion/AnimatedHeart';

export default function BusinessDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, businesses, currentUserRole, favorites, toggleFavorite, setActiveBusinessId } = useBooking();
  const { showToast } = useFeedback();
  const { isDark } = useTheme();
  const { isDesktop } = useResponsive();

  const business = businesses.find((b) => b.id === id);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    business && business.services && business.services.length > 0 ? business.services[0].id : null
  );
  const [followedStaffIds, setFollowedStaffIds] = useState<string[]>([]);

  if (!business) {
    return (
      <SafeAreaView className={`flex-1 items-center justify-center ${isDark ? 'bg-slate-950' : 'bg-white'}`}>
        <Text className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>İşletme bulunamadı.</Text>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)')}
          className="mt-4 px-4 py-2 bg-indigo-600 rounded-xl"
        >
          <Text className="text-white font-bold text-xs">Ana Sayfaya Dön</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const canManageBusiness =
    user.isLoggedIn && (currentUserRole === 'business_owner' || currentUserRole === 'admin');
  const isClosed = business.isOpenForBooking === false;
  const reviewBarPos = business.layoutConfig?.reviewBarPosition || 'top';
  const showAISentiment = business.layoutConfig?.showAISentimentBadge ?? true;
  const promoBanner = business.layoutConfig?.promoBannerText;

  const handleManageThisBusiness = () => {
    setActiveBusinessId(business.id);
    router.push('/owner/dashboard' as any);
  };

  const handleToggleFollowStaff = (staffId: string, staffName: string) => {
    const alreadyFollowing = followedStaffIds.includes(staffId);
    if (alreadyFollowing) {
      setFollowedStaffIds((prev) => prev.filter((sid) => sid !== staffId));
      showToast('Takipten Çıkıldı', `${staffName} uzman bildirimleri kapatıldı.`, 'info');
    } else {
      setFollowedStaffIds((prev) => [...prev, staffId]);
      showToast('Uzman Takip Edildi', `${staffName} favori uzman listenize eklendi.`, 'success');
    }
  };

  const renderAIReviewBar = () => {
    if (!showAISentiment) return null;
    return (
      <View
        className={`my-4 rounded-3xl p-5 border shadow-sm ${
          isDark ? 'bg-indigo-950 border-indigo-800' : 'bg-indigo-50/90 border-indigo-200'
        }`}
      >
        <View className="flex-row items-center justify-between mb-2.5 flex-wrap gap-1">
          <View className="flex-row items-center">
            <Ionicons name="sparkles" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
            <Text
              className={`text-xs font-bold ml-2 uppercase tracking-wider ${
                isDark ? 'text-indigo-200' : 'text-indigo-800'
              }`}
            >
              Yorum özeti
            </Text>
          </View>
          <Text className={`text-[10px] font-medium ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
            Örnek veri · Yeni yorumlarda AI ile güncellenir
          </Text>
        </View>

        <Text className={`text-sm leading-5 font-medium mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          "{(business.aiSummaryDetail && business.aiSummaryDetail.highlight) || business.aiSummary}"
        </Text>

        {/* Metrik Kartları */}
        <View
          className={`flex-row justify-between p-3 rounded-2xl mb-4 border ${
            isDark ? 'bg-indigo-900/80 border-indigo-700/50' : 'bg-white border-indigo-200'
          }`}
        >
          <View className="items-center flex-1">
            <Text className={`text-[11px] font-medium ${isDark ? 'text-indigo-200' : 'text-slate-500'}`}>
              Genel Memnuniyet
            </Text>
            <Text className={`text-base font-bold mt-0.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
              %{(business.aiSummaryDetail && business.aiSummaryDetail.sentimentScore) || 95}
            </Text>
          </View>
          <View className={`w-px my-1 ${isDark ? 'bg-indigo-700/60' : 'bg-slate-200'}`} />
          <View className="items-center flex-1">
            <Text className={`text-[11px] font-medium ${isDark ? 'text-indigo-200' : 'text-slate-500'}`}>
              Hizmet Kalitesi
            </Text>
            <Text className={`text-base font-bold mt-0.5 ${isDark ? 'text-amber-300' : 'text-amber-600'}`}>
              %{(business.aiSummaryDetail && business.aiSummaryDetail.qualityScore) || 98}
            </Text>
          </View>
          <View className={`w-px my-1 ${isDark ? 'bg-indigo-700/60' : 'bg-slate-200'}`} />
          <View className="items-center flex-1">
            <Text className={`text-[11px] font-medium ${isDark ? 'text-indigo-200' : 'text-slate-500'}`}>
              Fiyat Politikası
            </Text>
            <Text className={`text-xs font-bold mt-1 ${isDark ? 'text-blue-300' : 'text-indigo-700'}`}>
              {(business.aiSummaryDetail && business.aiSummaryDetail.priceTransparency) || 'Çok Şeffaf'}
            </Text>
          </View>
        </View>

        <View className="flex-row flex-wrap gap-2">
          {(
            (business.aiSummaryDetail && business.aiSummaryDetail.topStrengths) || [
              'Dakik randevu',
              'Yüksek müşteri sadakati',
            ]
          ).map((str, idx) => (
            <View
              key={idx}
              className={`px-2.5 py-1 rounded-lg border ${
                isDark ? 'bg-indigo-800/60 border-indigo-600/40' : 'bg-white border-indigo-200'
              }`}
            >
              <Text className={`text-[11px] font-semibold ${isDark ? 'text-indigo-200' : 'text-indigo-800'}`}>
                ✓ {str}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['bottom']}>
      <View className="w-full self-center max-w-5xl flex-1 relative">
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
          {/* Cover Görsel */}
          <View className={`${isDesktop ? "h-80" : "h-64"} w-full bg-slate-800 relative overflow-hidden`}>
            <CoverImage alt={`${business.name} fotoğrafı`} uri={business.imageUrl} categoryId={business.categoryId} className="w-full h-full" iconSize={64} />

            <View className="absolute top-4 left-4 right-4 flex-row justify-between items-center">
              <View className="flex-row items-center gap-2">
                <TouchableOpacity
                  onPress={() => (router.canGoBack() ? router.back() : router.push('/(tabs)'))}
                  className="w-10 h-10 rounded-full bg-slate-900/90 items-center justify-center shadow-md border border-slate-700"
                  accessibilityLabel="Geri Dön"
                >
                  <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push('/(tabs)')}
                  className="h-10 px-3.5 rounded-full bg-slate-900/90 items-center justify-center shadow-md flex-row border border-slate-700"
                  accessibilityLabel="Bookly Ana Sayfa"
                >
                  <Ionicons name="book" size={16} color="#818CF8" />
                  <Text className="text-xs font-bold text-white ml-1.5">Bookly</Text>
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center gap-2">
                {canManageBusiness && (
                  <TouchableOpacity
                    onPress={handleManageThisBusiness}
                    className="bg-indigo-600 px-3.5 py-2 rounded-full flex-row items-center shadow-md"
                  >
                    <Ionicons name="settings-outline" size={14} color="#FFFFFF" />
                    <Text className="text-xs font-bold text-white ml-1.5">İşletmeyi Yönet</Text>
                  </TouchableOpacity>
                )}

                <View className="w-10 h-10 rounded-full bg-slate-900/90 items-center justify-center shadow-md border border-slate-700">
                  <AnimatedHeart
                    filled={favorites.includes(business.id)}
                    size={20}
                    onToggle={() => {
                      const willFav = !favorites.includes(business.id);
                      toggleFavorite(business.id);
                      showToast(willFav ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı', business.name, willFav ? 'success' : 'info');
                    }}
                  />
                </View>
              </View>
            </View>

            {business.verified && (
              <View className="absolute bottom-4 left-4 bg-slate-900/90 px-3 py-1 rounded-full flex-row items-center shadow-md border border-slate-700">
                <Ionicons name="shield-checkmark" size={16} color="#34D399" />
                <Text className="text-xs font-bold text-white ml-1.5">Doğrulanmış İşletme</Text>
              </View>
            )}
          </View>

          {promoBanner ? (
            <View className="bg-amber-500 px-4 py-2.5 flex-row items-center justify-center">
              <Ionicons name="megaphone" size={16} color="#FFFFFF" />
              <Text className="text-white text-xs font-bold ml-2 text-center">{stripEmoji(promoBanner)}</Text>
            </View>
          ) : null}

          {isClosed && (
            <View
              className={`mx-5 mt-4 p-3.5 rounded-2xl border flex-row items-center ${
                isDark ? 'bg-rose-950/50 border-rose-800' : 'bg-rose-50 border-rose-200'
              }`}
            >
              <Ionicons name="pause-circle" size={20} color="#F43F5E" />
              <Text className={`text-xs font-semibold ml-2 flex-1 ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>
                Bu işletme şu anda geçici olarak yeni randevu alımını durdurmuştur.
              </Text>
            </View>
          )}

          <View className="px-5 pt-4">
            <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{business.name}</Text>
            <Text className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {business.address || business.location}
            </Text>

            <View className="flex-row items-center mt-3 gap-3 flex-wrap">
              <View
                className={`flex-row items-center px-3 py-1.5 rounded-xl border ${
                  isDark ? 'bg-amber-950/60 border-amber-800' : 'bg-amber-50 border-amber-200'
                }`}
              >
                <Ionicons name="star" size={15} color="#F59E0B" />
                <Text className={`text-xs font-bold ml-1 ${isDark ? 'text-amber-300' : 'text-amber-900'}`}>
                  {business.rating.toFixed(1)}
                </Text>
                <Text className={`text-[11px] ml-1.5 ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
                  ({business.reviewCount} Değerlendirme)
                </Text>
              </View>
              <Text className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {business.location}
              </Text>
            </View>

            <View className="mt-3.5 flex-row gap-2">
              <View
                className={`flex-1 p-3 rounded-2xl border justify-center ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <View className="flex-row items-center">
                  <Ionicons name="time-outline" size={15} color={isDark ? '#818CF8' : '#4F46E5'} />
                  <Text className={`text-[11px] font-semibold ml-1.5 ${isDark ? 'text-slate-200' : 'text-slate-700'}`} numberOfLines={1}>
                    {business.workingHours || '09:00 - 19:30'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => router.push(`/chat/${business.id}` as any)}
                className={`px-4 py-3 border rounded-2xl flex-row items-center shadow-sm ${
                  isDark ? 'bg-indigo-950/70 border-indigo-800' : 'bg-indigo-50 border-indigo-200'
                }`}
              >
                <Ionicons name="chatbubbles" size={16} color={isDark ? '#A5B4FC' : '#4F46E5'} />
                <Text className={`text-xs font-bold ml-1.5 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                  Soru Sor (Sohbet)
                </Text>
              </TouchableOpacity>
            </View>

            {business.amenities && business.amenities.length > 0 ? (
              <View className="mt-3.5">
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                  {business.amenities.map((amenity, idx) => (
                    <View
                      key={idx}
                      className={`mr-2 px-3 py-1.5 border rounded-xl ${
                        isDark ? 'bg-indigo-950/60 border-indigo-900' : 'bg-indigo-50/70 border-indigo-200'
                      }`}
                    >
                      <Text className={`text-[11px] font-bold ${isDark ? 'text-indigo-300' : 'text-indigo-900'}`}>
                        {stripEmoji(amenity)}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            ) : (
              <View className="mt-3.5">
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                  {['Ücretsiz Otopark', 'Kahve İkramı', 'Fiber Wi-Fi', 'Klima'].map((amenity, idx) => (
                    <View
                      key={idx}
                      className={`mr-2 px-3 py-1.5 border rounded-xl ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
                      }`}
                    >
                      <Text className={`text-[11px] font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        {stripEmoji(amenity)}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {reviewBarPos === 'top' && renderAIReviewBar()}

            {business.aboutText ? (
              <View
                className={`mt-4 p-4 rounded-2xl border ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>Hakkımızda</Text>
                <Text className={`text-xs leading-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {business.aboutText}
                </Text>
              </View>
            ) : null}

            {business.beforeAfterGallery && business.beforeAfterGallery.length > 0 && (
              <BeforeAfterShowcase items={business.beforeAfterGallery} />
            )}

            {business.staffList && business.staffList.length > 0 && (
              <View
                className={`my-3 rounded-3xl p-5 border shadow-sm ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center">
                    <View
                      className={`w-8 h-8 rounded-xl items-center justify-center mr-2.5 ${
                        isDark ? 'bg-indigo-950' : 'bg-indigo-100'
                      }`}
                    >
                      <Ionicons name="people" size={16} color={isDark ? '#818CF8' : '#4F46E5'} />
                    </View>
                    <View>
                      <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        Uzman Ekip & Stilistler
                      </Text>
                      <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        Doğrulanmış sertifikalı profesyoneller
                      </Text>
                    </View>
                  </View>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {business.staffList.map((st) => {
                    const isFollowed = followedStaffIds.includes(st.id);
                    return (
                      <View
                        key={st.id}
                        className={`mr-3 p-3 rounded-2xl border items-center w-36 shadow-xs ${
                          isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Image source={{ uri: st.avatarUrl }} className="w-12 h-12 rounded-full mb-2 bg-slate-700" />
                        <Text className={`text-xs font-bold text-center ${isDark ? 'text-white' : 'text-slate-900'}`} numberOfLines={1}>
                          {st.name}
                        </Text>
                        <Text className={`text-[10px] text-center mt-0.5 leading-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} numberOfLines={2}>
                          {st.title}
                        </Text>

                        <View
                          className={`flex-row items-center mt-2 px-2 py-0.5 rounded-full border ${
                            isDark ? 'bg-amber-950/60 border-amber-800' : 'bg-amber-50 border-amber-200'
                          }`}
                        >
                          <Ionicons name="star" size={10} color="#F59E0B" />
                          <Text className={`text-[10px] font-bold ml-1 ${isDark ? 'text-amber-300' : 'text-amber-900'}`}>
                            {st.rating.toFixed(1)}
                          </Text>
                        </View>

                        <TouchableOpacity
                          onPress={() => handleToggleFollowStaff(st.id, st.name)}
                          className={`mt-2.5 w-full py-1.5 rounded-xl flex-row items-center justify-center ${
                            isFollowed ? 'bg-emerald-600' : 'bg-indigo-600'
                          }`}
                        >
                          <Ionicons
                            name={isFollowed ? 'checkmark' : 'notifications-outline'}
                            size={12}
                            color="#FFFFFF"
                          />
                          <Text className="text-[10px] font-bold text-white ml-1">
                            {isFollowed ? 'Takip Ediliyor' : 'Takip Et'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            <View className="mt-5">
              <Text className={`text-lg font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Sunulan Hizmetler
              </Text>
              {business.services &&
                business.services.map((service) => {
                  const isSelected = selectedServiceId === service.id;
                  return (
                    <TouchableOpacity
                      key={service.id}
                      onPress={() => setSelectedServiceId(service.id)}
                      activeOpacity={0.8}
                      className={`p-4 rounded-2xl mb-3 border ${
                        isSelected
                          ? isDark
                            ? 'bg-indigo-950/80 border-indigo-500'
                            : 'bg-indigo-50 border-indigo-600'
                          : isDark
                          ? 'bg-slate-900 border-slate-800'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <View className="flex-row justify-between items-start">
                        <View className="flex-1 mr-3">
                          <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {service.name}
                          </Text>
                          <Text className={`text-xs mt-1 leading-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {service.description}
                          </Text>
                          <Text className={`text-[11px] font-semibold mt-2 ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
                            {service.durationMinutes} dakika
                          </Text>
                        </View>
                        <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {service.price} ₺
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
            </View>

            {reviewBarPos === 'middle' && renderAIReviewBar()}

            <View className="mt-5">
              <View className="flex-row items-center justify-between mb-3">
                <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Müşteri değerlendirmeleri</Text>
                <View className={`px-2 py-0.5 rounded-md ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  <Text className={`text-[11px] font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Örnek veri</Text>
                </View>
              </View>
              {business.reviews && business.reviews.length > 0 ? (
                business.reviews.map((rev) => (
                  <View
                    key={rev.id}
                    className={`p-3.5 rounded-2xl mb-2.5 border ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <View className="flex-row justify-between items-center mb-1">
                      <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {rev.userName}
                      </Text>
                      <View className="flex-row items-center">
                        <Ionicons name="star" size={12} color="#F59E0B" />
                        <Text className={`text-xs font-bold ml-1 ${isDark ? 'text-amber-400' : 'text-amber-900'}`}>
                          {rev.rating}
                        </Text>
                      </View>
                    </View>
                    <Text className={`text-xs leading-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {rev.comment}
                    </Text>
                    <Text className={`text-[10px] mt-1.5 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                      {rev.date} • {rev.source === 'google_maps' ? 'Google Maps Yorumu' : 'Bookly Doğrulanmış Müşteri'}
                    </Text>
                  </View>
                ))
              ) : (
                <View
                  className={`p-4 rounded-xl border ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <Text className={`text-xs italic text-center ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Google Maps ve Bookly üzerinden doğrulanmış tüm yorumlar AI özetinde sentezlenmiştir.
                  </Text>
                </View>
              )}
            </View>

            {reviewBarPos === 'bottom' && renderAIReviewBar()}
          </View>
        </ScrollView>

        {/* ALT CTA BUTONU */}
        <View
          className={`absolute bottom-0 left-0 right-0 p-4 border-t items-center ${
            isDark ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200'
          }`}
        >
          <View className="w-full max-w-5xl">
            <TouchableOpacity
              disabled={isClosed}
              onPress={() =>
                router.push({
                  pathname: '/booking/[id]',
                  params: { id: business.id, serviceId: selectedServiceId || '' },
                } as any)
              }
              activeOpacity={0.85}
              className={`w-full py-3.5 rounded-2xl items-center justify-center shadow-md ${
                isClosed ? (isDark ? 'bg-slate-800' : 'bg-slate-300') : 'bg-indigo-600'
              }`}
            >
              <Text className="text-white font-bold text-base">
                {isClosed ? 'Geçici Olarak Kapalı' : 'Müsait Saatleri Gör & Randevu Al'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
