import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { categories, turkeyCities } from '@/data/mock';
import { formatTurkishDate } from '@/utils/dates';
import { useResponsive } from '@/hooks/useResponsive';
import { ThemeIcon } from '@/components/motion/ThemeIcon';
import { SquashSwitch } from '@/components/motion/SquashSwitch';

export default function OwnerDashboardScreen() {
  const router = useRouter();
  const {
    businesses,
    activeBusiness,
    setActiveBusinessId,
    appointments,
    addBusinessService,
    removeBusinessService,
    addBusinessStaff,
    removeBusinessStaff,
    addNewBusiness,
    updateBusinessProfile,
    updateBusinessLayoutConfig,
    completeAppointment,
    cancelAppointment,
  } = useBooking();
  const { showDialog, showToast } = useFeedback();
  const { isDark, toggleTheme } = useTheme();
  const { isDesktop } = useResponsive();

  const [activeTab, setActiveTab] = useState<'appointments' | 'profile' | 'services' | 'staff' | 'documents'>('appointments');
  const [showBusinessSelector, setShowBusinessSelector] = useState(false);
  const [showNewBusinessModal, setShowNewBusinessModal] = useState(false);

  // Business Form State
  const [name, setName] = useState(activeBusiness.name);
  const [phone, setPhone] = useState(activeBusiness.phone || '+90 (555) 123 45 67');
  const [address, setAddress] = useState(activeBusiness.address || 'Kavaklıdere Mah. Tunalı Hilmi Cad. No:42');
  const [workingHours, setWorkingHours] = useState(activeBusiness.workingHours || '09:00 - 20:00');
  const [aboutText, setAboutText] = useState(activeBusiness.aboutText || '');
  const [imageUrl, setImageUrl] = useState(activeBusiness.imageUrl);
  const [selectedCategory, setSelectedCategory] = useState(activeBusiness.categoryId);
  const [priceRange, setPriceRange] = useState(activeBusiness.priceRange || '₺₺');

  // Layout Config
  const [reviewBarPosition, setReviewBarPosition] = useState<'top' | 'middle' | 'bottom'>(
    activeBusiness.layoutConfig?.reviewBarPosition || 'top'
  );
  const [showAISentimentBadge, setShowAISentimentBadge] = useState<boolean>(
    activeBusiness.layoutConfig?.showAISentimentBadge ?? true
  );
  const [promoBannerText, setPromoBannerText] = useState(
    activeBusiness.layoutConfig?.promoBannerText || ''
  );

  // Sync form when activeBusiness changes
  useEffect(() => {
    setName(activeBusiness.name);
    setPhone(activeBusiness.phone || '');
    setAddress(activeBusiness.address || '');
    setWorkingHours(activeBusiness.workingHours || '09:00 - 20:00');
    setAboutText(activeBusiness.aboutText || '');
    setImageUrl(activeBusiness.imageUrl);
    setSelectedCategory(activeBusiness.categoryId);
    setPriceRange(activeBusiness.priceRange || '₺₺');
    setReviewBarPosition(activeBusiness.layoutConfig?.reviewBarPosition || 'top');
    setShowAISentimentBadge(activeBusiness.layoutConfig?.showAISentimentBadge ?? true);
    setPromoBannerText(activeBusiness.layoutConfig?.promoBannerText || '');
  }, [activeBusiness.id]);

  // New Service Form
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('45');
  const [newServiceDesc, setNewServiceDesc] = useState('');

  // New Staff Form
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffTitle, setNewStaffTitle] = useState('');

  // New Business Form
  const [newBizName, setNewBizName] = useState('');
  const [newBizCategory, setNewBizCategory] = useState('hair');
  const [newBizCity, setNewBizCity] = useState('Ankara');
  const [newBizDistrict, setNewBizDistrict] = useState('Çankaya');
  const [newBizPhone, setNewBizPhone] = useState('+90 (555) 000 00 00');

  const isOpenForBooking = activeBusiness.isOpenForBooking !== false;
  const businessAppointments = appointments.filter((a) => a.businessId === activeBusiness.id);
  const cityList = Object.keys(turkeyCities);
  const newBizDistricts = turkeyCities[newBizCity] || [];

  const handleSelectBusiness = (bId: string) => {
    setActiveBusinessId(bId);
    setShowBusinessSelector(false);
  };

  const handleToggleOpenForBooking = (val: boolean) => {
    updateBusinessProfile(activeBusiness.id, { isOpenForBooking: val });
    showToast(
      val ? 'Rezervasyon Alımı Açıldı' : 'Rezervasyon Alımı Duraklatıldı',
      val ? 'Müşteriler online randevu oluşturabilir.' : 'Yeni online randevu alımı geçici olarak kapatıldı.',
      val ? 'success' : 'warning'
    );
  };

  const handleSaveBusinessProfile = () => {
    updateBusinessProfile(activeBusiness.id, {
      name: name.trim() || activeBusiness.name,
      phone,
      address,
      workingHours,
      aboutText,
      imageUrl,
      categoryId: selectedCategory,
      priceRange,
    });

    updateBusinessLayoutConfig(activeBusiness.id, {
      reviewBarPosition,
      showAISentimentBadge,
      promoBannerText,
    });

    showToast(
      'İşletme Güncellendi!',
      `"${name}" vitrin bilgileri ve yerleşim tercihleri kaydedildi.`,
      'success'
    );
  };

  const handleAddService = () => {
    const parsedPrice = Number(newServicePrice);
    if (!newServiceName.trim() || !newServicePrice.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      showDialog({
        title: 'Geçersiz Hizmet Bilgisi',
        message: 'Lütfen hizmet adı ve geçerli bir fiyat (₺) giriniz.',
        variant: 'warning',
      });
      return;
    }
    addBusinessService(
      activeBusiness.id,
      newServiceName.trim(),
      parsedPrice,
      Number(newServiceDuration) || 45,
      newServiceDesc.trim() || 'Özel salon hizmeti'
    );
    setNewServiceName('');
    setNewServicePrice('');
    setNewServiceDesc('');
    showToast('Hizmet Eklendi! ✓', 'Yeni hizmetiniz vitrinde yayına alındı.', 'success');
  };

  const handleAddStaff = () => {
    if (!newStaffName.trim() || !newStaffTitle.trim()) {
      showDialog({
        title: 'Eksik Bilgi',
        message: 'Lütfen personelin adını ve uzmanlık unvanını giriniz.',
        variant: 'warning',
      });
      return;
    }
    addBusinessStaff(activeBusiness.id, newStaffName.trim(), newStaffTitle.trim());
    setNewStaffName('');
    setNewStaffTitle('');
    showToast('Personel Eklendi!', 'Yeni çalışan uzman seçim listesine eklendi.', 'success');
  };

  const handleCreateNewBusiness = () => {
    if (!newBizName.trim()) {
      showDialog({
        title: 'Eksik Bilgi',
        message: 'Lütfen işletme adını giriniz.',
        variant: 'warning',
      });
      return;
    }
    const created = addNewBusiness({
      name: newBizName.trim(),
      categoryId: newBizCategory,
      location: `${newBizDistrict}, ${newBizCity}`,
      address: `${newBizDistrict}, ${newBizCity}`,
      phone: newBizPhone.trim(),
      imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=500&fit=crop',
    });
    setShowNewBusinessModal(false);
    setNewBizName('');
    handleSelectBusiness(created.id);
    showToast('İşletme Açıldı!', `"${created.name}" oluşturuldu ve panele bağlandı.`, 'success');
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-5xl flex-1">
        {/* ÜST BAŞLIK & İŞLETME SEÇİCİ */}
        <View
          className={`px-4 py-3.5 border-b flex-row items-center justify-between flex-wrap gap-2 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          {isDesktop ? (
            <View />
          ) : (
          <TouchableOpacity
            onPress={() => router.push('/(tabs)')}
            className="flex-row items-center gap-2"
            accessibilityLabel="Bookly Ana Sayfa"
          >
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-xs">
              <Ionicons name="book" size={18} color="#ffffff" />
            </View>
            <View>
              <Text className={`text-base font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Bookly</Text>
              <Text className={`text-[10px] font-medium ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>İşletme Paneli</Text>
            </View>
          </TouchableOpacity>
          )}

          <View className="flex-row items-center gap-2 flex-wrap">
            <TouchableOpacity
              onPress={toggleTheme}
              className={`h-9 w-9 rounded-full border items-center justify-center ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <ThemeIcon isDark={isDark} size={15} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push(`/business/${activeBusiness.id}` as any)}
              className={`px-3 py-2 rounded-xl border flex-row items-center ${
                isDark ? 'bg-indigo-950/70 border-indigo-800' : 'bg-indigo-50 border-indigo-200'
              }`}
            >
              <Ionicons name="eye-outline" size={15} color={isDark ? '#A5B4FC' : '#4F46E5'} />
              <Text className={`text-xs font-bold ml-1.5 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                Vitrin
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowBusinessSelector(!showBusinessSelector)}
              className={`px-3 py-2 rounded-xl border flex-row items-center ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-300'
              }`}
            >
              <Ionicons name="business" size={14} color={isDark ? '#E2E8F0' : '#334155'} />
              <Text className={`text-xs font-bold ml-1.5 max-w-[120px] ${isDark ? 'text-white' : 'text-slate-800'}`} numberOfLines={1}>
                {activeBusiness.name}
              </Text>
              <Ionicons name="chevron-down" size={12} color={isDark ? '#94A3B8' : '#64748B'} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          </View>
        </View>

        {/* İŞLETME SEÇİCİ */}
        {showBusinessSelector && (
          <View className={`p-4 border-b ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <View className="flex-row justify-between items-center mb-2.5 flex-wrap gap-2">
              <Text className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Yönetmek İstediğiniz İşletmeyi Seçin ({businesses.length}):
              </Text>
              <TouchableOpacity
                onPress={() => setShowNewBusinessModal(true)}
                className="px-2.5 py-1 bg-emerald-600 rounded-lg flex-row items-center"
              >
                <Ionicons name="add" size={14} color="#FFFFFF" />
                <Text className="text-[11px] font-bold text-white ml-1">Yeni İşletme</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="py-1">
              {businesses.map((biz) => {
                const isCurrent = biz.id === activeBusiness.id;
                return (
                  <TouchableOpacity
                    key={biz.id}
                    onPress={() => handleSelectBusiness(biz.id)}
                    className={`mr-2.5 px-3.5 py-2.5 rounded-2xl border flex-row items-center ${
                      isCurrent
                        ? 'bg-indigo-600 border-indigo-600 shadow-xs'
                        : isDark
                        ? 'bg-slate-800 border-slate-700'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Image source={{ uri: biz.imageUrl }} className="w-6 h-6 rounded-full mr-2 bg-slate-700" />
                    <View>
                      <Text className={`text-xs font-bold ${isCurrent ? 'text-white' : isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                        {biz.name}
                      </Text>
                      <Text className={`text-[10px] ${isCurrent ? 'text-indigo-200' : isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {biz.location}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* YENİ İŞLETME OLUŞTURMA */}
        {showNewBusinessModal && (
          <View className={`p-4 border-b ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-300'}`}>
            <View className="flex-row justify-between items-center mb-3">
              <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Yeni İşletme Kaydı Aç</Text>
              <TouchableOpacity onPress={() => setShowNewBusinessModal(false)}>
                <Ionicons name="close-circle" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
            <TextInput
              placeholder="İşletme Adı (Örn: Lüks Kuaför & Spa)"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={newBizName}
              onChangeText={setNewBizName}
              className={`p-3 rounded-xl border text-xs mb-2 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
              }`}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
              {categories.filter((c) => c.id !== 'all').map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setNewBizCategory(cat.id)}
                  className={`mr-2 px-3 py-1.5 rounded-xl border ${
                    newBizCategory === cat.id
                      ? 'bg-indigo-600 border-indigo-600'
                      : isDark
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text className={`text-[11px] font-bold ${newBizCategory === cat.id ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
              {cityList.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => {
                    setNewBizCity(c);
                    setNewBizDistrict((turkeyCities[c] || [])[0] || '');
                  }}
                  className={`mr-2 px-3 py-1.5 rounded-xl border ${
                    newBizCity === c
                      ? 'bg-indigo-600 border-indigo-600'
                      : isDark
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text className={`text-[11px] font-bold ${newBizCity === c ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
              {newBizDistricts.map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setNewBizDistrict(d)}
                  className={`mr-2 px-3 py-1 rounded-xl border ${
                    newBizDistrict === d
                      ? 'bg-emerald-600 border-emerald-600'
                      : isDark
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text className={`text-[10px] font-bold ${newBizDistrict === d ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput
              placeholder="Telefon Numarası"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={newBizPhone}
              onChangeText={setNewBizPhone}
              className={`p-3 rounded-xl border text-xs mb-3 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
              }`}
            />
            <TouchableOpacity
              onPress={handleCreateNewBusiness}
              className="bg-emerald-600 py-3 rounded-xl items-center shadow-md"
            >
              <Text className="text-white font-bold text-xs">✓ İşletmeyi Oluştur ve Yönetmeye Başla</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* YÖNETİM SEKMELERİ */}
        <View className={`border-b ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-3 py-2">
            {[
              { id: 'appointments', label: 'Randevular', count: businessAppointments.length },
              { id: 'profile', label: 'Profil & Vitrin', count: null },
              { id: 'services', label: 'Hizmetler & Fiyat', count: activeBusiness.services?.length || 0 },
              { id: 'staff', label: 'Personel Kadrosu', count: activeBusiness.staffList?.length || 0 },
              { id: 'documents', label: 'Resmi Belgeler', count: null },
            ].map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id as any)}
                  className={`mr-2 px-3.5 py-2 rounded-xl flex-row items-center border ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600'
                      : isDark
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text className={`text-xs font-bold ${isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {tab.label}
                  </Text>
                  {tab.count !== null && (
                    <View
                      className={`ml-1.5 px-1.5 py-0.5 rounded-full ${
                        isSelected ? 'bg-white/20' : isDark ? 'bg-slate-700' : 'bg-slate-200'
                      }`}
                    >
                      <Text className={`text-[10px] font-bold ${isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        {tab.count}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          {/* SEKME 1: RANDEVULAR */}
          {activeTab === 'appointments' && (
            <View>
              <View
                className={`${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                } rounded-3xl p-4 border mb-4 shadow-sm flex-row items-center justify-between`}
              >
                <View className="flex-row items-center flex-1 mr-3">
                  <View className={`w-3 h-3 rounded-full mr-2.5 ${isOpenForBooking ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <View className="flex-1">
                    <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {isOpenForBooking ? 'Rezervasyon Alımı: AÇIK' : 'Rezervasyon Alımı: GEÇİCİ KAPALI'}
                    </Text>
                    <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {isOpenForBooking ? 'Müşteriler anlık online randevu oluşturabilir' : 'Yeni randevu alımı askıya alındı'}
                    </Text>
                  </View>
                </View>
                <SquashSwitch value={isOpenForBooking} onValueChange={handleToggleOpenForBooking} activeColor="#10B981" />
              </View>

              {/* Hızlı Yönetim Modülleri */}
              <View className="flex-row gap-2.5 mb-4">
                <TouchableOpacity
                  onPress={() => router.push('/owner/analytics' as any)}
                  className={`flex-1 p-3.5 rounded-2xl border flex-row items-center gap-2.5 ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <View className={`w-9 h-9 rounded-xl items-center justify-center ${isDark ? 'bg-indigo-950' : 'bg-indigo-50'}`}>
                    <Ionicons name="stats-chart" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
                  </View>
                  <View className="flex-1">
                    <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Gelir Analitiği</Text>
                    <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Haftalık grafik & rapor</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => router.push('/chat' as any)}
                  className={`flex-1 p-3.5 rounded-2xl border flex-row items-center gap-2.5 ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <View className={`w-9 h-9 rounded-xl items-center justify-center ${isDark ? 'bg-emerald-950/60' : 'bg-emerald-50'}`}>
                    <Ionicons name="chatbubbles" size={18} color={isDark ? '#34D399' : '#059669'} />
                  </View>
                  <View className="flex-1">
                    <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Müşteri Mesajları</Text>
                    <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Canlı soru-cevap</Text>
                  </View>
                </TouchableOpacity>
              </View>

              {/* 4'LÜ METRİK KARTLARI */}
              <View className="flex-row flex-wrap -mx-1.5 mb-5">
                <View className="w-1/2 p-1.5">
                  <View className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Gelen Randevu</Text>
                    <Text className={`text-xl font-black mt-0.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {businessAppointments.length}
                    </Text>
                    <Text className={`text-[10px] mt-1 font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                      Tüm talepler
                    </Text>
                  </View>
                </View>

                <View className="w-1/2 p-1.5">
                  <View className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Tahmini Ciro</Text>
                    <Text className={`text-xl font-black mt-0.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                      {businessAppointments.reduce((sum, a) => sum + (a.status !== 'cancelled' ? a.price : 0), 0)} ₺
                    </Text>
                    <Text className={`text-[10px] mt-1 font-semibold ${isDark ? 'text-emerald-500' : 'text-emerald-700'}`}>
                      Onaylı randevular
                    </Text>
                  </View>
                </View>

                <View className="w-1/2 p-1.5">
                  <View className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>AI Memnuniyet</Text>
                    <Text className={`text-xl font-black mt-0.5 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                      %{activeBusiness.aiSummaryDetail?.sentimentScore || 97}
                    </Text>
                    <Text className={`text-[10px] mt-1 font-semibold ${isDark ? 'text-amber-500' : 'text-amber-700'}`}>
                      Müşteri geri bildirimi
                    </Text>
                  </View>
                </View>

                <View className="w-1/2 p-1.5">
                  <View className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>İşletme Puanı</Text>
                    <Text className={`text-xl font-black mt-0.5 ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`}>
                      ★ {activeBusiness.rating.toFixed(1)}
                    </Text>
                    <Text className={`text-[10px] mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      ({activeBusiness.reviewCount} Değerlendirme)
                    </Text>
                  </View>
                </View>
              </View>

              <Text className={`text-sm font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Gelen Canlı Randevular ({businessAppointments.length})
              </Text>

              {businessAppointments.length === 0 ? (
                <View
                  className={`py-12 items-center justify-center rounded-3xl border border-dashed ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                  }`}
                >
                  <Ionicons name="calendar-outline" size={32} color={isDark ? '#64748B' : '#94A3B8'} />
                  <Text className={`text-xs mt-2 font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Henüz bekleyen randevu bulunmuyor.
                  </Text>
                </View>
              ) : (
                businessAppointments.map((apt) => (
                  <View
                    key={apt.id}
                    className={`p-4 rounded-2xl mb-3 border shadow-sm ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <View className="flex-row justify-between items-start">
                      <View className="flex-1 pr-2">
                        <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {apt.serviceName}
                        </Text>
                        <Text className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {formatTurkishDate(apt.date)} • {apt.timeSlot}{' '}
                          {apt.staffMemberName ? `• Uzman: ${apt.staffMemberName}` : ''}
                        </Text>
                        <Text className={`text-xs font-bold mt-1 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                          Tutar: {apt.price} ₺ (
                          {apt.paymentMethod === 'apple_pay'
                            ? 'Apple Pay'
                            : apt.paymentMethod === 'pay_at_door'
                            ? 'Yerinde Ödeme'
                            : 'Kredi Kartı'}
                          )
                        </Text>
                      </View>

                      <View
                        className={`px-2.5 py-1 rounded-full border ${
                          apt.status === 'completed'
                            ? isDark
                              ? 'bg-indigo-950/70 border-indigo-800'
                              : 'bg-indigo-100 border-indigo-300'
                            : apt.status === 'confirmed'
                            ? isDark
                              ? 'bg-emerald-950/70 border-emerald-800'
                              : 'bg-emerald-100 border-emerald-300'
                            : isDark
                            ? 'bg-rose-950/70 border-rose-800'
                            : 'bg-rose-100 border-rose-300'
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-bold ${
                            apt.status === 'completed'
                              ? isDark
                                ? 'text-indigo-400'
                                : 'text-indigo-700'
                              : apt.status === 'confirmed'
                              ? isDark
                                ? 'text-emerald-400'
                                : 'text-emerald-700'
                              : isDark
                              ? 'text-rose-400'
                              : 'text-rose-700'
                          }`}
                        >
                          {apt.status === 'completed' ? 'Tamamlandı' : apt.status === 'confirmed' ? 'Onaylı' : 'İptal'}
                        </Text>
                      </View>
                    </View>

                    {apt.status === 'confirmed' && (
                      <View
                        className={`mt-3 pt-2.5 border-t flex-row justify-end gap-2 ${
                          isDark ? 'border-slate-800' : 'border-slate-100'
                        }`}
                      >
                        <TouchableOpacity
                          onPress={() => {
                            showDialog({
                              title: 'Randevuyu İptal Et',
                              message: `${apt.serviceName} randevusunu iptal etmek istediğinize emin misiniz?`,
                              variant: 'warning',
                              buttons: [
                                { text: 'Vazgeç', style: 'cancel' },
                                {
                                  text: 'Evet, İptal Et',
                                  style: 'destructive',
                                  onPress: () => {
                                    cancelAppointment(apt.id);
                                    showToast('Randevu İptal Edildi', 'Saat dilimi tekrar açıldı.', 'info');
                                  },
                                },
                              ],
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl border ${
                            isDark ? 'border-rose-800/60 bg-rose-950/30' : 'border-rose-200 bg-rose-50'
                          }`}
                        >
                          <Text className={`text-[11px] font-semibold ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
                            İptal Et
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => {
                            completeAppointment(apt.id);
                            showToast('Randevu Tamamlandı ✓', 'Müşteriye değerlendirme bildirimi gönderildi.', 'success');
                          }}
                          className="px-4 py-1.5 rounded-xl bg-emerald-600 flex-row items-center shadow-xs"
                        >
                          <Ionicons name="checkmark-done" size={14} color="#FFFFFF" />
                          <Text className="text-[11px] font-bold text-white ml-1">Tamamlandı</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>
          )}

          {/* SEKME 2: PROFİL & VİTRİN */}
          {activeTab === 'profile' && (
            <View
              className={`${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              } rounded-3xl p-5 border shadow-sm`}
            >
              <Text className={`text-base font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                İşletme Temel Bilgilerini Düzenle
              </Text>

              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>İşletme Adı:</Text>
              <TextInput
                placeholder="İşletme Adı"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={name}
                onChangeText={setName}
                className={`p-3 rounded-xl border text-xs mb-3.5 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />

              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Kategori:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3.5">
                {categories
                  .filter((c) => c.id !== 'all')
                  .map((cat) => {
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        onPress={() => setSelectedCategory(cat.id)}
                        className={`mr-2 px-3 py-1.5 rounded-xl border flex-row items-center ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600'
                            : isDark
                            ? 'bg-slate-800 border-slate-700'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text className={`text-xs font-bold ${isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                          {cat.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>

              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Telefon Numarası:</Text>
              <TextInput
                placeholder="+90 (555) 000 00 00"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={phone}
                onChangeText={setPhone}
                className={`p-3 rounded-xl border text-xs mb-3.5 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />

              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Açık Adres & Konum:</Text>
              <TextInput
                placeholder="Açık Adres"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={address}
                onChangeText={setAddress}
                className={`p-3 rounded-xl border text-xs mb-3.5 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />

              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Çalışma Saatleri:</Text>
              <TextInput
                placeholder="Örn: 09:00 - 20:00 (Pazar Kapalı)"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={workingHours}
                onChangeText={setWorkingHours}
                className={`p-3 rounded-xl border text-xs mb-3.5 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />

              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Kapak Fotoğrafı URL'si:</Text>
              <TextInput
                placeholder="https://images.unsplash.com/..."
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={imageUrl}
                onChangeText={setImageUrl}
                className={`p-3 rounded-xl border text-xs mb-3.5 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />

              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Hakkımızda / Tanıtım Metni:</Text>
              <TextInput
                placeholder="İşletmenizi tanıtan detaylı yazı..."
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={aboutText}
                onChangeText={setAboutText}
                multiline
                numberOfLines={3}
                className={`p-3 rounded-xl border text-xs mb-3.5 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />

              <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Özel Kampanya / Duyuru Banner Metni (Opsiyonel):
              </Text>
              <TextInput
                placeholder="Örn: Hafta içi 12:00-15:00 arası %15 indirim!"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={promoBannerText}
                onChangeText={setPromoBannerText}
                className={`p-3 rounded-xl border text-xs mb-4 ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />

              <View
                className={`p-4 rounded-2xl border mb-4 ${
                  isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text className={`text-xs font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  AI Yorum Barı Yerleşimi:
                </Text>
                <View className="flex-row gap-2 mb-3">
                  {[
                    { id: 'top', label: 'Üstte' },
                    { id: 'middle', label: 'Ortada' },
                    { id: 'bottom', label: 'Altta' },
                  ].map((pos) => {
                    const isSelected = reviewBarPosition === pos.id;
                    return (
                      <TouchableOpacity
                        key={pos.id}
                        onPress={() => setReviewBarPosition(pos.id as any)}
                        className={`flex-1 py-2 rounded-xl border items-center ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600'
                            : isDark
                            ? 'bg-slate-900 border-slate-700'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <Text className={`text-xs font-bold ${isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                          {pos.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View className="flex-row items-center justify-between pt-1">
                  <Text className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    AI Memnuniyet Rozetini Göster
                  </Text>
                  <SquashSwitch value={showAISentimentBadge} onValueChange={setShowAISentimentBadge} activeColor="#4F46E5" />
                </View>
              </View>

              <TouchableOpacity
                onPress={handleSaveBusinessProfile}
                className="w-full bg-indigo-600 py-3.5 rounded-2xl items-center shadow-md"
              >
                <Text className="text-white font-bold text-xs">Değişiklikleri Vitrinde Yayınla</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* SEKME 3: HİZMETLER */}
          {activeTab === 'services' && (
            <View>
              <View
                className={`${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                } rounded-3xl p-5 border mb-5 shadow-sm`}
              >
                <Text className={`text-sm font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  + Yeni Hizmet Ekle
                </Text>

                <TextInput
                  placeholder="Hizmet Adı (Örn: Komple Detaylı Bakım)"
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  value={newServiceName}
                  onChangeText={setNewServiceName}
                  className={`p-3 rounded-xl border text-xs mb-2.5 ${
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                />

                <View className="flex-row gap-2 mb-2.5">
                  <TextInput
                    placeholder="Fiyat (₺)"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    keyboardType="numeric"
                    value={newServicePrice}
                    onChangeText={(v) => setNewServicePrice(v.replace(/[^0-9.]/g, ''))}
                    className={`flex-1 p-3 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  />
                  <TextInput
                    placeholder="Süre (Dk)"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    keyboardType="numeric"
                    value={newServiceDuration}
                    onChangeText={(v) => setNewServiceDuration(v.replace(/\D/g, ''))}
                    className={`w-28 p-3 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  />
                </View>

                <TextInput
                  placeholder="Hizmet Açıklaması (Opsiyonel)"
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  value={newServiceDesc}
                  onChangeText={setNewServiceDesc}
                  className={`p-3 rounded-xl border text-xs mb-3.5 ${
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                />

                <TouchableOpacity onPress={handleAddService} className="w-full bg-indigo-600 py-3 rounded-2xl items-center shadow-xs">
                  <Text className="text-white font-bold text-xs">+ Hizmeti Menüye Ekle</Text>
                </TouchableOpacity>
              </View>

              <Text className={`text-sm font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Vitrindeki Hizmetler ({activeBusiness.services?.length || 0})
              </Text>

              {activeBusiness.services &&
                activeBusiness.services.map((srv) => (
                  <View
                    key={srv.id}
                    className={`p-4 rounded-2xl border mb-3 flex-row justify-between items-center ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <View className="flex-1 pr-3">
                      <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{srv.name}</Text>
                      <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {srv.description}
                      </Text>
                      <Text className={`text-xs font-bold mt-1 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                        {srv.price} ₺ • {srv.durationMinutes} dakika
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        removeBusinessService(activeBusiness.id, srv.id);
                        showToast('Hizmet Kaldırıldı', `${srv.name} menüden çıkarıldı.`, 'info');
                      }}
                      className={`p-2 rounded-xl border ${
                        isDark ? 'bg-rose-950/40 border-rose-900/60' : 'bg-rose-50 border-rose-200'
                      }`}
                    >
                      <Ionicons name="trash-outline" size={16} color={isDark ? '#FB7185' : '#E11D48'} />
                    </TouchableOpacity>
                  </View>
                ))}
            </View>
          )}

          {/* SEKME 4: PERSONEL */}
          {activeTab === 'staff' && (
            <View>
              <View
                className={`${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                } rounded-3xl p-5 border mb-5 shadow-sm`}
              >
                <Text className={`text-sm font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  + Yeni Uzman / Personel Ekle
                </Text>
                <TextInput
                  placeholder="Personel Adı Soyadı (Örn: Canan Yıldız)"
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  value={newStaffName}
                  onChangeText={setNewStaffName}
                  className={`p-3 rounded-xl border text-xs mb-2.5 ${
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                />
                <TextInput
                  placeholder="Unvan / Uzmanlık (Örn: Saç Tasarım & Renklendirme Uzmanı)"
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  value={newStaffTitle}
                  onChangeText={setNewStaffTitle}
                  className={`p-3 rounded-xl border text-xs mb-3.5 ${
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                />
                <TouchableOpacity onPress={handleAddStaff} className="w-full bg-indigo-600 py-3 rounded-2xl items-center shadow-xs">
                  <Text className="text-white font-bold text-xs">+ Uzmanı Kadroya Kaydet</Text>
                </TouchableOpacity>
              </View>

              <Text className={`text-sm font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Kayıtlı Uzman Kadrosu ({activeBusiness.staffList?.length || 0})
              </Text>

              {activeBusiness.staffList &&
                activeBusiness.staffList.map((stf) => (
                  <View
                    key={stf.id}
                    className={`p-4 rounded-2xl border mb-3 flex-row justify-between items-center ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <View className="flex-row items-center flex-1 pr-3">
                      <Image source={{ uri: stf.avatarUrl }} className="w-11 h-11 rounded-full mr-3 bg-slate-800" />
                      <View>
                        <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{stf.name}</Text>
                        <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{stf.title}</Text>
                        <Text className={`text-[10px] font-bold mt-0.5 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                          ★ {stf.rating.toFixed(1)} Müşteri Puanı
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        removeBusinessStaff(activeBusiness.id, stf.id);
                        showToast('Personel Kaldırıldı', `${stf.name} kadrodan çıkarıldı.`, 'info');
                      }}
                      className={`p-2 rounded-xl border ${
                        isDark ? 'bg-rose-950/40 border-rose-900/60' : 'bg-rose-50 border-rose-200'
                      }`}
                    >
                      <Ionicons name="trash-outline" size={16} color={isDark ? '#FB7185' : '#E11D48'} />
                    </TouchableOpacity>
                  </View>
                ))}
            </View>
          )}

          {/* SEKME 5: RESMİ BELGELER */}
          {activeTab === 'documents' && (
            <View
              className={`${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              } rounded-3xl p-5 border shadow-sm`}
            >
              <View className="flex-row items-center mb-3">
                <View className="w-9 h-9 rounded-2xl bg-emerald-500/20 items-center justify-center mr-3">
                  <Ionicons name="shield-checkmark" size={18} color={isDark ? '#34D399' : '#059669'} />
                </View>
                <View>
                  <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    İşletme Doğrulama & Resmi Belgeler
                  </Text>
                  <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Bookly Doğrulanmış İşletme Rozeti Yönetimi
                  </Text>
                </View>
              </View>

              <View
                className={`p-4 rounded-2xl border mb-4 flex-row items-center justify-between ${
                  activeBusiness.verified
                    ? isDark
                      ? 'bg-emerald-950/40 border-emerald-800'
                      : 'bg-emerald-50 border-emerald-200'
                    : isDark
                    ? 'bg-amber-950/40 border-amber-800'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <View className="flex-1 mr-2">
                  <Text
                    className={`text-xs font-bold ${
                      activeBusiness.verified
                        ? isDark
                          ? 'text-emerald-400'
                          : 'text-emerald-700'
                        : isDark
                        ? 'text-amber-400'
                        : 'text-amber-700'
                    }`}
                  >
                    {activeBusiness.verified ? '✓ Onaylı ve Doğrulanmış İşletme' : 'İnceleme Aşamasında'}
                  </Text>
                  <Text className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    Vergi Levhası ve Ticaret Sicil kaydı sisteme işlenmiştir.
                  </Text>
                </View>
                <Ionicons
                  name={activeBusiness.verified ? 'checkmark-circle' : 'time'}
                  size={24}
                  color={activeBusiness.verified ? '#10B981' : '#F59E0B'}
                />
              </View>

              <TouchableOpacity
                onPress={() => router.push('/owner/verification' as any)}
                className={`w-full py-3 rounded-2xl items-center border ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-indigo-600 border-indigo-600'
                }`}
              >
                <Text className="text-white text-xs font-bold">Evrak Yükleme ve Detaylı Durumu Gör</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
