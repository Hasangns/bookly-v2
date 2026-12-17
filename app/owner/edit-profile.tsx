import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';

export default function BusinessProfileEditScreen() {
  const router = useRouter();
  const { activeBusiness, updateBusinessProfile, updateBusinessLayoutConfig } = useBooking();
  const { showDialog } = useFeedback();
  const { isDark } = useTheme();

  const [name, setName] = useState(activeBusiness.name);
  const [phone, setPhone] = useState(activeBusiness.phone || '');
  const [address, setAddress] = useState(activeBusiness.address || '');
  const [workingHours, setWorkingHours] = useState(activeBusiness.workingHours || '');
  const [aboutText, setAboutText] = useState(activeBusiness.aboutText || '');
  const [imageUrl, setImageUrl] = useState(activeBusiness.imageUrl);
  const [categoryId, setCategoryId] = useState(activeBusiness.categoryId);
  const [priceRange, setPriceRange] = useState(activeBusiness.priceRange);

  const [reviewBarPosition, setReviewBarPosition] = useState<'top' | 'middle' | 'bottom'>(
    activeBusiness.layoutConfig?.reviewBarPosition || 'top'
  );
  const [showAISentimentBadge, setShowAISentimentBadge] = useState<boolean>(
    activeBusiness.layoutConfig?.showAISentimentBadge ?? true
  );
  const [promoBannerText, setPromoBannerText] = useState(
    activeBusiness.layoutConfig?.promoBannerText || ''
  );

  useEffect(() => {
    setName(activeBusiness.name);
    setPhone(activeBusiness.phone || '');
    setAddress(activeBusiness.address || '');
    setWorkingHours(activeBusiness.workingHours || '');
    setAboutText(activeBusiness.aboutText || '');
    setImageUrl(activeBusiness.imageUrl);
    setCategoryId(activeBusiness.categoryId);
    setPriceRange(activeBusiness.priceRange);
    setReviewBarPosition(activeBusiness.layoutConfig?.reviewBarPosition || 'top');
    setShowAISentimentBadge(activeBusiness.layoutConfig?.showAISentimentBadge ?? true);
    setPromoBannerText(activeBusiness.layoutConfig?.promoBannerText || '');
  }, [activeBusiness.id]);

  const handleSave = () => {
    updateBusinessProfile(activeBusiness.id, {
      name,
      phone,
      address,
      workingHours,
      aboutText,
      imageUrl,
      categoryId,
      priceRange,
    });

    updateBusinessLayoutConfig(activeBusiness.id, {
      reviewBarPosition,
      showAISentimentBadge,
      promoBannerText,
    });

    showDialog({
      title: 'Değişiklikler Kaydedildi',
      message: 'İşletme bilgileriniz ve vitrin/yorum barı yerleşim düzeniniz anında güncellendi.',
      variant: 'success',
      buttons: [
        { text: 'Kapat', style: 'cancel' },
        { text: 'Vitrini Gör', onPress: () => router.push(`/business/${activeBusiness.id}` as any) },
      ],
    });
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-4xl flex-1 relative">
        <PageHeader title="Vitrin & Yorum Barı Düzenle" subtitle="İşletme Paneli" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
          <View className="mb-4">
            <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              İşletme Profili & Vitrin Düzeni
            </Text>
            <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Müşterilerinizin göreceği bilgileri ve AI yorum barı yerleşimini özelleştirin.
            </Text>
          </View>

          <View
            className={`rounded-3xl p-5 border shadow-sm mb-5 ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-indigo-100'
            }`}
          >
            <View className="flex-row items-center mb-3">
              <View className={`w-8 h-8 rounded-xl items-center justify-center mr-2 ${isDark ? 'bg-indigo-950' : 'bg-indigo-50'}`}>
                <Ionicons name="options-outline" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
              </View>
              <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Yorum Barı & Vitrin Yerleşimi
              </Text>
            </View>

            <Text className={`text-xs mb-2 font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              AI Yorum Sentezi ve Değerlendirme Barının Sayfadaki Konumu:
            </Text>

            <View className="flex-row gap-2 mb-4">
              {[
                { id: 'top', label: 'Üstte', desc: 'Hizmetlerden önce' },
                { id: 'middle', label: 'Ortada', desc: 'Hizmetlerden sonra' },
                { id: 'bottom', label: 'Altta', desc: 'Sayfa sonunda' },
              ].map((pos) => {
                const isSelected = reviewBarPosition === pos.id;
                return (
                  <TouchableOpacity
                    key={pos.id}
                    onPress={() => setReviewBarPosition(pos.id as any)}
                    className={`flex-1 p-3 rounded-2xl border ${
                      isSelected
                        ? isDark
                          ? 'bg-indigo-950 border-indigo-500'
                          : 'bg-indigo-50 border-indigo-600'
                        : isDark
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        isSelected
                          ? isDark
                            ? 'text-indigo-300'
                            : 'text-indigo-900'
                          : isDark
                          ? 'text-slate-200'
                          : 'text-slate-700'
                      }`}
                    >
                      {pos.label}
                    </Text>
                    <Text className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{pos.desc}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={() => setShowAISentimentBadge(!showAISentimentBadge)}
              className={`p-3 rounded-2xl border flex-row items-center justify-between mb-3 ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <View className="flex-1 pr-2">
                <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                  Bookly AI Memnuniyet Rozeti
                </Text>
                <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Müşteri memnuniyet yüzdesini kartta göster
                </Text>
              </View>
              <Ionicons
                name={showAISentimentBadge ? 'checkbox' : 'square-outline'}
                size={22}
                color={showAISentimentBadge ? (isDark ? '#818CF8' : '#4F46E5') : '#94A3B8'}
              />
            </TouchableOpacity>

            <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Vitrin Üstü Özel Kampanya / Duyuru Barı
            </Text>
            <TextInput
              placeholder="Örn: Hafta içi 12:00-15:00 arası tüm fönlerde %20 indirim!"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={promoBannerText}
              onChangeText={setPromoBannerText}
              className={`p-3 rounded-xl border text-xs ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
          </View>

          <View
            className={`rounded-3xl p-5 border shadow-sm mb-5 ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <Text className={`text-sm font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Temel İşletme Bilgileri
            </Text>

            <View className="mb-3">
              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>İşletme Adı</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                className={`p-3 rounded-xl border text-xs font-semibold ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
            </View>

            <View className="mb-3">
              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Telefon Numarası</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="+90 (312) 000 00 00"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                className={`p-3 rounded-xl border text-xs ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
            </View>

            <View className="mb-3">
              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Açık Adres</Text>
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Örn: Tunalı Hilmi Cad. No: 42/B Çankaya"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                className={`p-3 rounded-xl border text-xs ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
            </View>

            <View className="mb-3">
              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Çalışma Saatleri</Text>
              <TextInput
                value={workingHours}
                onChangeText={setWorkingHours}
                placeholder="Salı - Pazar: 09:00 - 19:30"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                className={`p-3 rounded-xl border text-xs ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
            </View>

            <View className="mb-3">
              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Hakkımızda / Tanıtım Yazısı</Text>
              <TextInput
                value={aboutText}
                onChangeText={setAboutText}
                multiline
                numberOfLines={3}
                placeholder="İşletmenizin sunduğu ayrıcalıkları ve vizyonunu özetleyin..."
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                className={`p-3 rounded-xl border text-xs h-24 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
                textAlignVertical="top"
              />
            </View>

            <View className="mb-3">
              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Kapak Fotoğrafı URL</Text>
              <TextInput
                value={imageUrl}
                onChangeText={setImageUrl}
                className={`p-3 rounded-xl border text-xs ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
              {imageUrl ? <Image source={{ uri: imageUrl }} className="w-full h-32 rounded-xl mt-2 bg-slate-800" /> : null}
            </View>
          </View>
        </ScrollView>

        <View
          className={`absolute bottom-0 left-0 right-0 p-4 border-t shadow-lg ${
            isDark ? 'bg-slate-950/95 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <TouchableOpacity
            onPress={handleSave}
            className="w-full bg-indigo-600 py-3.5 rounded-2xl items-center justify-center shadow-md"
          >
            <Text className="text-white font-bold text-sm">Değişiklikleri Vitrine Uygula</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
