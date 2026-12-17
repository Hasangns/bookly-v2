import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { turkeyCities, categories } from '@/data/mock';
import type { UserRole } from '@/types';
import { AdminPanel } from '@/components/profile/AdminPanel';
import { GuestProfile } from '@/components/profile/GuestProfile';
import { useResponsive } from '@/hooks/useResponsive';
import { ThemeIcon } from '@/components/motion/ThemeIcon';
import { SquashSwitch } from '@/components/motion/SquashSwitch';
import { LegalFooter } from '@/components/ui/LegalFooter';
import { HoldToConfirm } from '@/components/motion/HoldToConfirm';

function formatCardNumberInput(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export default function ProfileScreen() {
  const router = useRouter();
  const {
    user,
    currentUserRole,
    setCurrentUserRole,
    userInterests,
    setUserInterests,
    updateUserProfile,
    updateBusinessVerification,
    logout,
    loginWithPassword,
    deleteAccount,
    loyaltyPoints,
    appointments,
    favorites,
    businesses,
    paymentCards,
    addPaymentCard,
    removePaymentCard,
    setDefaultPaymentCard,
    chatMessages,
  } = useBooking();
  const { showDialog, showToast } = useFeedback();
  const { isDark, toggleTheme } = useTheme();
  const { isDesktop } = useResponsive();


  // Customer Form State
  const [name, setName] = useState(user.name || '');
  const [selectedCity, setSelectedCity] = useState(user.city || 'Ankara');
  const availableDistricts = turkeyCities[selectedCity] || turkeyCities['Ankara'];
  const [district, setDistrict] = useState(user.district || availableDistricts[0]);
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '+90 (555) 345 67 89');
  const [birthDate, setBirthDate] = useState(user.birthDate || '14 Mayıs 1999');
  const [email, setEmail] = useState(user.email || 'hasan.gunes@example.com');
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatarUrl);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [isEditingPhoto, setIsEditingPhoto] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);

  // Sync form state whenever user profile changes (login / logout / register)
  useEffect(() => {
    setName(user.name || '');
    const nextCity = user.city && turkeyCities[user.city] ? user.city : 'Ankara';
    setSelectedCity(nextCity);
    const nextDistricts = turkeyCities[nextCity] || [];
    setDistrict(user.district || nextDistricts[0] || 'Çankaya');
    setPhoneNumber(user.phoneNumber || '+90 (555) 345 67 89');
    setBirthDate(user.birthDate || '14 Mayıs 1999');
    setEmail(user.email || '');
    setSelectedAvatar(user.avatarUrl || '');
    setNewCardHolder(user.name && user.name !== 'Misafir Kullanıcı' ? user.name : 'Hasan Güneş');
  }, [user.id, user.isLoggedIn, user.name, user.email, user.city, user.district, user.avatarUrl, user.phoneNumber, user.birthDate]);

  // Card Addition State
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [newCardHolder, setNewCardHolder] = useState(user.name || 'Hasan Güneş');
  const [newCardNumber, setNewCardNumber] = useState('');
  const [newCardExpiryMonth, setNewCardExpiryMonth] = useState('08');
  const [newCardExpiryYear, setNewCardExpiryYear] = useState('28');
  const [newCardCvv, setNewCardCvv] = useState('');
  const [newCardBank, setNewCardBank] = useState('Garanti BBVA');

  // Security & Notification Switches
  const [smsReminders, setSmsReminders] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [promoEmails, setPromoEmails] = useState(false);

  const cityList = Object.keys(turkeyCities);

  const presetAvatars = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&h=200&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=200&h=200&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&crop=face',
  ];

  // REAL DYNAMIC STATS
  const completedAppointments = appointments.filter((a) => a.status === 'completed');
  const completedCount = completedAppointments.length;
  const totalSpent = completedAppointments.reduce((sum, a) => sum + (a.price || 0), 0);
  const reviewsCount = businesses.reduce(
    (acc, b) =>
      acc +
      (b.reviews
        ? b.reviews.filter(
            (r) => r.source === 'bookly_internal' || (user.name && r.userName.toLowerCase().includes(user.name.toLowerCase()))
          ).length
        : 0),
    0
  );
  const favoritesCount = favorites.length;
  const chatThreadCount = new Set(chatMessages.map((m) => m.businessId)).size;

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
    const newDistricts = turkeyCities[cityName] || [];
    if (newDistricts.length > 0) {
      setDistrict(newDistricts[0]);
    }
  };

  const toggleInterest = (id: string) => {
    if (id === 'all') return;
    if (userInterests.includes(id)) {
      if (userInterests.length <= 1) {
        showToast('Uyarı', 'En az 1 ilgi kategorisi seçili kalmalıdır.', 'warning');
        return;
      }
      setUserInterests(userInterests.filter((i) => i !== id));
    } else {
      setUserInterests([...userInterests, id]);
    }
  };

  const handleSaveProfile = () => {
    const finalAvatar = customAvatarUrl.trim() || selectedAvatar;
    updateUserProfile({
      name: name.trim() || user.name,
      city: selectedCity,
      district,
      phoneNumber,
      birthDate,
      email: email.trim(),
      avatarUrl: finalAvatar,
    });
    showToast('Profil Güncellendi!', 'Bilgileriniz başarıyla kaydedildi.', 'success');
  };

  const handleAddNewCard = () => {
    const cleanNum = newCardNumber.replace(/\s+/g, '');
    const monthNum = parseInt(newCardExpiryMonth, 10);
    if (cleanNum.length < 15) {
      showDialog({
        title: 'Geçersiz Kart Numarası',
        message: 'Lütfen 16 haneli geçerli bir kart numarası giriniz.',
        variant: 'warning',
      });
      return;
    }
    if (!monthNum || monthNum < 1 || monthNum > 12 || newCardExpiryYear.length < 2) {
      showDialog({
        title: 'Geçersiz Son Kullanma Tarihi',
        message: 'Lütfen geçerli bir Ay (01-12) ve Yıl (YY) giriniz.',
        variant: 'warning',
      });
      return;
    }
    if (newCardCvv.trim().length < 3) {
      showDialog({
        title: 'Eksik CVV',
        message: 'Lütfen 3 veya 4 haneli CVV güvenlik kodunu giriniz.',
        variant: 'warning',
      });
      return;
    }
    addPaymentCard({
      cardHolder: newCardHolder.trim() || user.name || 'Kart Sahibi',
      cardNumber: cleanNum.replace(/(\d{4})/g, '$1 ').trim(),
      expiryMonth: String(monthNum).padStart(2, '0'),
      expiryYear: newCardExpiryYear,
      bankName: newCardBank.trim() || 'Banka Kartı',
    });
    setNewCardNumber('');
    setNewCardCvv('');
    setShowAddCardModal(false);
    showToast('Kart eklendi', 'Demo kart bu cihaza kaydedildi. Gerçek ödeme yapılmaz.', 'success');
  };

  const handleDeleteCard = (cardId: string, lastFour: string) => {
    showDialog({
      title: 'Kartı Sil',
      message: `•••• ${lastFour} ile biten kartınızı cüzdanınızdan kaldırmak istediğinize emin misiniz?`,
      variant: 'warning',
      buttons: [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Evet, Sil',
          style: 'destructive',
          onPress: () => {
            removePaymentCard(cardId);
            showToast('Kart Kaldırıldı', `•••• ${lastFour} numaralı kart silindi.`, 'info');
          },
        },
      ],
    });
  };

  if (!user.isLoggedIn) return <GuestProfile />;
  if (user.role === 'admin' || currentUserRole === 'admin') return <AdminPanel />;

  // =========================================================================
  // GÖRÜNÜM 3: BİREYSEL MÜŞTERİ / İŞLETME SAHİBİ PROFİLİ
  // =========================================================================
  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top']}>
      <View className="w-full self-center max-w-5xl flex-1">
        {/* Header */}
        <View
          className={`px-4 py-3 border-b flex-row items-center justify-between ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          {isDesktop ? (
            <View />
          ) : (
          <TouchableOpacity onPress={() => router.push('/(tabs)')} className="flex-row items-center gap-2.5" accessibilityLabel="Bookly Ana Sayfa">
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-xs">
              <Ionicons name="book" size={18} color="#ffffff" />
            </View>
            <View>
              <Text className={`text-base font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Bookly
              </Text>
              <Text className={`text-[10px] font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                Hesabım
              </Text>
            </View>
          </TouchableOpacity>
          )}

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={toggleTheme}
              className={`h-9 px-3 rounded-full border flex-row items-center justify-center ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <ThemeIcon isDark={isDark} size={15} />
              <Text className={`text-[11px] font-bold ml-1.5 ${isDark ? 'text-amber-300' : 'text-slate-700'}`}>
                {isDark ? 'Karanlık Mod' : 'Aydınlık Mod'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                logout();
                showToast('Çıkış Yapıldı', 'Misafir moduna geçildi.', 'info');
              }}
              className={`h-9 px-3 rounded-full border items-center justify-center ${
                isDark ? 'bg-rose-950/60 border-rose-900' : 'bg-rose-50 border-rose-200'
              }`}
            >
              <Text className={`text-[11px] font-bold ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
                Çıkış Yap
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 90 }}>
          {/* Kullanıcı Kartı & Avatar */}
          <View
            className={`${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            } rounded-3xl p-5 items-center border mb-5 shadow-sm`}
          >
            <View className="relative">
              <Image
                source={{
                  uri:
                    selectedAvatar ||
                    user.avatarUrl ||
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
                }}
                className={`w-24 h-24 rounded-full mb-3 border-2 ${
                  isDark ? 'border-indigo-400 bg-slate-800' : 'border-indigo-600 bg-slate-100'
                }`}
              />
              <TouchableOpacity
                onPress={() => setIsEditingPhoto(!isEditingPhoto)}
                className="absolute bottom-2 right-0 w-8 h-8 bg-indigo-600 rounded-full items-center justify-center border-2 border-white shadow-sm"
              >
                <Ionicons name="camera" size={14} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {name || user.name}
            </Text>
            <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-0.5`}>
              {email || 'Misafir Oturumu'}
            </Text>

            <View className="flex-row items-center mt-2.5 gap-2 flex-wrap justify-center">
              <View
                className={`px-3 py-1 rounded-full border flex-row items-center ${
                  isDark ? 'bg-indigo-950/70 border-indigo-800' : 'bg-indigo-50 border-indigo-200'
                }`}
              >
                <Ionicons name="location-outline" size={12} color={isDark ? '#818CF8' : '#4F46E5'} />
                <Text className={`text-[10px] font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-700'} ml-1`}>
                  {district}, {selectedCity}
                </Text>
              </View>
              <View
                className={`px-3 py-1 rounded-full border ${
                  isDark ? 'bg-emerald-950/70 border-emerald-800' : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <Text className={`text-[10px] font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                  {currentUserRole === 'customer' ? '✓ Doğrulanmış Müşteri' : 'İşletme Sahibi'}
                </Text>
              </View>
            </View>

            {isEditingPhoto && (
              <View
                className={`w-full mt-4 p-4 rounded-2xl border ${
                  isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text className={`text-xs font-bold mb-2.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Hazır Profil Fotoğrafı Seçin:
                </Text>
                <View className="flex-row flex-wrap gap-2 mb-3">
                  {presetAvatars.map((av, idx) => (
                    <TouchableOpacity
                      key={idx}
                      onPress={() => {
                        setSelectedAvatar(av);
                        setCustomAvatarUrl('');
                      }}
                      className={`p-0.5 rounded-full border-2 ${
                        selectedAvatar === av ? 'border-indigo-600' : 'border-transparent'
                      }`}
                    >
                      <Image source={{ uri: av }} className="w-11 h-11 rounded-full" />
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput
                  placeholder="https://images.unsplash.com/..."
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  value={customAvatarUrl}
                  onChangeText={setCustomAvatarUrl}
                  className={`p-2.5 rounded-xl border text-xs mb-3 ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
                <TouchableOpacity
                  onPress={() => {
                    const finalAv = customAvatarUrl.trim() || selectedAvatar;
                    if (finalAv) {
                      setSelectedAvatar(finalAv);
                      updateUserProfile({ avatarUrl: finalAv });
                    }
                    setIsEditingPhoto(false);
                    showToast('Fotoğraf Güncellendi', 'Profil fotoğrafınız kaydedildi.', 'success');
                  }}
                  className="py-2.5 bg-indigo-600 rounded-xl items-center"
                >
                  <Text className="text-white text-xs font-bold">Fotoğrafı Uygula</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Hızlı Erişim Modülleri */}
          <View className="flex-row flex-wrap gap-2.5 mb-5">
            <TouchableOpacity
              onPress={() => router.push('/favorites' as any)}
              className={`flex-1 min-w-[140px] p-3.5 rounded-2xl border flex-row items-center gap-2.5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <View className={`w-9 h-9 rounded-xl items-center justify-center ${isDark ? 'bg-rose-950/60' : 'bg-rose-50'}`}>
                <Ionicons name="heart" size={18} color="#E11D48" />
              </View>
              <View className="flex-1">
                <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Favorilerim</Text>
                <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {favoritesCount} mekan
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/chat' as any)}
              className={`flex-1 min-w-[140px] p-3.5 rounded-2xl border flex-row items-center gap-2.5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <View className={`w-9 h-9 rounded-xl items-center justify-center ${isDark ? 'bg-indigo-950' : 'bg-indigo-50'}`}>
                <Ionicons name="chatbubbles" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
              </View>
              <View className="flex-1">
                <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Mesajlarım</Text>
                <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {chatThreadCount} sohbet
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/loyalty' as any)}
              className={`flex-1 min-w-[140px] p-3.5 rounded-2xl border flex-row items-center gap-2.5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <View className={`w-9 h-9 rounded-xl items-center justify-center ${isDark ? 'bg-amber-950/60' : 'bg-amber-50'}`}>
                <Ionicons name="gift" size={18} color="#F59E0B" />
              </View>
              <View className="flex-1">
                <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Şans Çarkı</Text>
                <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {loyaltyPoints} Puan
                </Text>
              </View>
            </TouchableOpacity>

            {currentUserRole === 'business_owner' && (
              <TouchableOpacity
                onPress={() => router.push('/owner/dashboard' as any)}
                className={`flex-1 min-w-[140px] p-3.5 rounded-2xl border flex-row items-center gap-2.5 ${
                  isDark ? 'bg-emerald-950/40 border-emerald-800' : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <View className={`w-9 h-9 rounded-xl items-center justify-center ${isDark ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
                  <Ionicons name="business" size={18} color={isDark ? '#34D399' : '#059669'} />
                </View>
                <View className="flex-1">
                  <Text className={`text-xs font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-900'}`}>
                    İşletme Paneli
                  </Text>
                  <Text className={`text-[10px] ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                    Vitrin & Randevu
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Hesap İstatistikleri */}
          <View className="flex-row flex-wrap gap-2.5 mb-5">
            <View
              className={`flex-1 min-w-[130px] p-3.5 rounded-2xl border ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <Text className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Tamamlanan Randevu
              </Text>
              <Text className={`text-xl font-extrabold ${isDark ? 'text-indigo-400' : 'text-indigo-700'} mt-1`}>
                {completedCount}
              </Text>
              <Text className={`text-[10px] ${isDark ? 'text-emerald-400' : 'text-emerald-600'} font-semibold mt-0.5`}>
                Gerçekleşen Randevular
              </Text>
            </View>
            <View
              className={`flex-1 min-w-[130px] p-3.5 rounded-2xl border ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <Text className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Toplam Harcama
              </Text>
              <Text className={`text-xl font-extrabold ${isDark ? 'text-emerald-400' : 'text-emerald-600'} mt-1`}>
                {totalSpent.toLocaleString('tr-TR')} ₺
              </Text>
              <Text className={`text-[10px] ${isDark ? 'text-emerald-400' : 'text-emerald-600'} font-semibold mt-0.5`}>
                Sistem İçi Harcama
              </Text>
            </View>
            <View
              className={`flex-1 min-w-[130px] p-3.5 rounded-2xl border ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <Text className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Değerlendirmeler
              </Text>
              <Text className={`text-xl font-extrabold ${isDark ? 'text-amber-400' : 'text-amber-600'} mt-1`}>
                {reviewsCount}
              </Text>
              <Text className={`text-[10px] ${isDark ? 'text-amber-500' : 'text-amber-700'} font-semibold mt-0.5`}>
                Yorum ve Puanlama
              </Text>
            </View>
            <View
              className={`flex-1 min-w-[130px] p-3.5 rounded-2xl border ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <Text className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Favori İşletmeler
              </Text>
              <Text className={`text-xl font-extrabold ${isDark ? 'text-rose-400' : 'text-rose-600'} mt-1`}>
                {favoritesCount}
              </Text>
              <Text className={`text-[10px] ${isDark ? 'text-rose-500' : 'text-rose-600'} font-semibold mt-0.5`}>
                Kaydedilen Mekanlar
              </Text>
            </View>
          </View>

          {/* Sadakat Puanı & Fast Pass */}
          <View
            className={`p-5 rounded-3xl border mb-5 shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="w-11 h-11 rounded-2xl bg-amber-500/20 items-center justify-center mr-3">
                  <Ionicons name="sparkles" size={22} color="#F59E0B" />
                </View>
                <View>
                  <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Sadakat & Fast Pass
                  </Text>
                  <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Bookly Club Programı
                  </Text>
                </View>
              </View>
              <View className="items-end">
                <Text className={`text-lg font-extrabold ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                  {loyaltyPoints} Puan
                </Text>
                <Text className={`text-[10px] ${isDark ? 'text-emerald-400' : 'text-emerald-600'} font-semibold`}>
                  ≈ {(loyaltyPoints * 0.1).toFixed(2).replace('.', ',')} ₺ İndirim
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setShowQRModal(!showQRModal)}
              className="mt-4 py-3 bg-indigo-600 rounded-2xl flex-row items-center justify-center shadow-xs"
            >
              <Ionicons name="qr-code-outline" size={18} color="#FFFFFF" />
              <Text className="text-white font-bold text-xs ml-2">
                {showQRModal ? 'QR Kodu Gizle' : 'Fast Pass Check-In QR Kodunu Aç'}
              </Text>
            </TouchableOpacity>

            {showQRModal && (
              <View
                className={`mt-4 p-5 rounded-2xl border items-center ${
                  isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <View className="p-4 bg-white rounded-2xl shadow-md mb-2">
                  <Ionicons name="qr-code" size={130} color="#0F172A" />
                </View>
                <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Üye No: BK-984210
                </Text>
                <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'} text-center mt-1`}>
                  Randevu saatinde işletmeye bu kodu okutarak anında check-in yapabilirsiniz.
                </Text>
              </View>
            )}
          </View>

          {/* Hick yasası: seyrek kullanılan ayarlar tek bir açılır bölümde toplanır */}
          <Pressable
            onPress={() => setSettingsOpen((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded: settingsOpen }}
            className={`mb-4 min-h-[56px] px-4 rounded-2xl border flex-row items-center ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <View className={`h-9 w-9 rounded-xl items-center justify-center ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
              <Ionicons name="settings-outline" size={18} color={isDark ? '#CBD5E1' : '#334155'} />
            </View>
            <View className="flex-1 ml-3">
              <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Hesap ayarları</Text>
              <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Kartlar, kişisel bilgiler, ilgi alanları, bildirimler</Text>
            </View>
            <Ionicons name={settingsOpen ? 'chevron-up' : 'chevron-down'} size={18} color={isDark ? '#94A3B8' : '#64748B'} />
          </Pressable>

          {settingsOpen && (
            <>
          {/* Kayıtlı Kartlar & Cüzdan */}
          <View
            className={`p-5 rounded-3xl border mb-5 shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center flex-1 mr-2">
                <View className="w-10 h-10 rounded-2xl bg-indigo-600/20 items-center justify-center mr-3">
                  <Ionicons name="card" size={20} color={isDark ? '#818CF8' : '#4F46E5'} />
                </View>
                <View className="flex-1">
                  <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Kayıtlı Kartlarım
                  </Text>
                  <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Demo kartlar · Gerçek kart bilgisi saklanmaz
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setShowAddCardModal(!showAddCardModal)}
                className={`px-3 py-1.5 rounded-xl border flex-row items-center ${
                  isDark ? 'bg-indigo-950 border-indigo-800' : 'bg-indigo-50 border-indigo-200'
                }`}
              >
                <Ionicons
                  name={showAddCardModal ? 'close' : 'add'}
                  size={16}
                  color={isDark ? '#818CF8' : '#4F46E5'}
                />
                <Text className={`text-xs font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-700'} ml-1`}>
                  {showAddCardModal ? 'Kapat' : 'Kart Ekle'}
                </Text>
              </TouchableOpacity>
            </View>

            {showAddCardModal && (
              <View
                className={`p-4 rounded-2xl border mb-4 ${
                  isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Text className={`text-xs font-bold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                  + Yeni Kredi / Banka Kartı Ekle
                </Text>
                <TextInput
                  placeholder="Kart Sahibi Adı Soyadı"
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  value={newCardHolder}
                  onChangeText={setNewCardHolder}
                  className={`p-2.5 rounded-xl border text-xs mb-2.5 ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
                <TextInput
                  placeholder="Banka / Kart Adı (Örn: Garanti BBVA Bonus)"
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  value={newCardBank}
                  onChangeText={setNewCardBank}
                  className={`p-2.5 rounded-xl border text-xs mb-2.5 ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
                <TextInput
                  placeholder="16 Haneli Kart Numarası"
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  value={newCardNumber}
                  onChangeText={(txt) => setNewCardNumber(formatCardNumberInput(txt))}
                  keyboardType="numeric"
                  maxLength={19}
                  className={`p-2.5 rounded-xl border text-xs mb-2.5 font-mono ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
                <View className="flex-row gap-2 mb-3">
                  <TextInput
                    placeholder="Ay (MM)"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    value={newCardExpiryMonth}
                    onChangeText={(v) => setNewCardExpiryMonth(v.replace(/\D/g, '').slice(0, 2))}
                    keyboardType="numeric"
                    maxLength={2}
                    className={`flex-1 p-2.5 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                  <TextInput
                    placeholder="Yıl (YY)"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    value={newCardExpiryYear}
                    onChangeText={(v) => setNewCardExpiryYear(v.replace(/\D/g, '').slice(0, 2))}
                    keyboardType="numeric"
                    maxLength={2}
                    className={`flex-1 p-2.5 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                  <TextInput
                    placeholder="CVV"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    value={newCardCvv}
                    onChangeText={(v) => setNewCardCvv(v.replace(/\D/g, '').slice(0, 4))}
                    keyboardType="numeric"
                    maxLength={4}
                    secureTextEntry
                    className={`flex-1 p-2.5 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </View>
                <TouchableOpacity onPress={handleAddNewCard} className="py-3 bg-indigo-600 rounded-xl items-center shadow-sm">
                  <Text className="text-white text-xs font-bold">Kartı Cüzdana Kaydet</Text>
                </TouchableOpacity>
              </View>
            )}

            {paymentCards.length === 0 ? (
              <View className="py-6 items-center">
                <Ionicons name="card-outline" size={36} color={isDark ? '#64748B' : '#94A3B8'} />
                <Text className={`text-xs font-semibold mt-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Henüz kayıtlı bir kartınız bulunmuyor.
                </Text>
              </View>
            ) : (
              paymentCards.map((card) => (
                <View
                  key={card.id}
                  className={`p-4 rounded-2xl border mb-3 flex-row items-center justify-between ${
                    card.isDefault
                      ? isDark
                        ? 'bg-indigo-950/40 border-indigo-500'
                        : 'bg-indigo-50/70 border-indigo-400'
                      : isDark
                      ? 'bg-slate-950/80 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <View className="flex-row items-center flex-1 mr-2">
                    <View
                      className={`w-11 h-11 rounded-xl items-center justify-center mr-3 ${
                        card.isDefault ? 'bg-indigo-600' : isDark ? 'bg-slate-800' : 'bg-slate-200'
                      }`}
                    >
                      <Ionicons
                        name="card"
                        size={22}
                        color={card.isDefault ? '#FFFFFF' : isDark ? '#94A3B8' : '#475569'}
                      />
                    </View>
                    <View className="flex-1">
                      <View className="flex-row items-center gap-2 flex-wrap">
                        <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {card.bankName}
                        </Text>
                        <Text className={`text-[9px] font-bold uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {card.cardType}
                        </Text>
                        {card.isDefault && (
                          <View className="px-2 py-0.5 bg-indigo-600 rounded-md">
                            <Text className="text-[9px] font-extrabold text-white">ANA KART</Text>
                          </View>
                        )}
                      </View>
                      <Text className={`text-xs font-mono mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        •••• •••• •••• {card.lastFourDigits}
                      </Text>
                      <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {card.cardHolder} • SKT: {card.expiryMonth}/{card.expiryYear}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center gap-1.5">
                    {!card.isDefault && (
                      <TouchableOpacity
                        onPress={() => {
                          setDefaultPaymentCard(card.id);
                          showToast('Ana Kart Güncellendi', `${card.bankName} varsayılan kart seçildi.`, 'success');
                        }}
                        className={`px-2.5 py-1.5 rounded-xl border ${
                          isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'
                        }`}
                      >
                        <Text className={`text-[10px] font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
                          Ana Kart Yap
                        </Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={() => handleDeleteCard(card.id, card.lastFourDigits)}
                      accessibilityRole="button"
                      accessibilityLabel={`•••• ${card.lastFourDigits} kartını sil`}
                      className={`h-10 w-10 items-center justify-center rounded-xl border ${
                        isDark ? 'bg-rose-950/40 border-rose-900' : 'bg-rose-50 border-rose-200'
                      }`}
                    >
                      <Ionicons name="trash-outline" size={17} color="#F43F5E" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Kişisel Bilgiler */}
          <View
            className={`p-5 rounded-3xl border mb-5 shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'} mb-4`}>
              Kişisel Bilgiler & İletişim
            </Text>
            <TextInput
              placeholder="Adınız Soyadınız"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={name}
              onChangeText={setName}
              className={`p-3 rounded-xl border text-xs mb-3 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
              {cityList.map((cName) => (
                <TouchableOpacity
                  key={cName}
                  onPress={() => handleCityChange(cName)}
                  className={`mr-2 px-3.5 py-2 rounded-xl border ${
                    selectedCity === cName
                      ? 'bg-indigo-600 border-indigo-600'
                      : isDark
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      selectedCity === cName ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    🇹🇷 {cName}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
              {availableDistricts.map((dist) => (
                <TouchableOpacity
                  key={dist}
                  onPress={() => setDistrict(dist)}
                  className={`mr-2 px-3 py-1.5 rounded-xl border ${
                    district === dist
                      ? 'bg-indigo-600 border-indigo-600'
                      : isDark
                      ? 'bg-slate-800 border-slate-700'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-bold ${
                      district === dist ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    {dist}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View className="flex-row gap-2 mb-3">
              <TextInput
                placeholder="Telefon Numarası"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                className={`flex-1 p-3 rounded-xl border text-xs ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
              <TextInput
                placeholder="Doğum Tarihi"
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={birthDate}
                onChangeText={setBirthDate}
                className={`flex-1 p-3 rounded-xl border text-xs ${
                  isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </View>
            <TextInput
              placeholder="E-Posta Adresi"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              className={`p-3 rounded-xl border text-xs mb-4 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            />
            <TouchableOpacity onPress={handleSaveProfile} className="py-3.5 bg-indigo-600 rounded-2xl items-center shadow-sm">
              <Text className="text-white font-bold text-xs">Profil Bilgilerimi Kaydet</Text>
            </TouchableOpacity>
          </View>

          {/* İlgi Alanları */}
          <View
            className={`p-5 rounded-3xl border mb-5 shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'} mb-1`}>
              İlgi Alanlarım & Önerilen Kategoriler
            </Text>
            <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mb-3`}>
              Seçtiğiniz kategoriler ana sayfanızda öncelikli listelenir.
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {categories
                .filter((c) => c.id !== 'all')
                .map((cat) => {
                  const isSelected = userInterests.includes(cat.id);
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => toggleInterest(cat.id)}
                      className={`px-3 py-2 rounded-xl border flex-row items-center ${
                        isSelected
                          ? 'bg-indigo-600 border-indigo-600'
                          : isDark
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <Ionicons
                        name={cat.icon as any}
                        size={14}
                        color={isSelected ? '#FFFFFF' : isDark ? '#94A3B8' : '#64748B'}
                      />
                      <Text
                        className={`text-xs font-bold ml-1.5 ${
                          isSelected ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'
                        }`}
                      >
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
            </View>
          </View>

          {/* Bildirim tercihleri */}
          <View
            className={`p-5 rounded-3xl border mb-5 shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'} mb-3`}>
              Bildirim tercihleri
            </Text>
            <View className="gap-3">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    SMS Randevu Hatırlatıcıları
                  </Text>
                  <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Randevudan 2 saat önce SMS
                  </Text>
                </View>
                <SquashSwitch value={smsReminders} onValueChange={setSmsReminders} activeColor="#4F46E5" />
              </View>
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    Kampanya & İndirim Bildirimleri
                  </Text>
                  <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Fırsatlar ve kuponlar
                  </Text>
                </View>
                <SquashSwitch value={promoEmails} onValueChange={setPromoEmails} activeColor="#4F46E5" />
              </View>
            </View>
          </View>

              {/* KVKK: hesabı silme */}
              <View
                className={`mb-6 p-4 rounded-2xl border ${isDark ? 'bg-rose-950/30 border-rose-900' : 'bg-rose-50 border-rose-200'}`}
              >
                <Text className={`text-sm font-bold ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>Hesabımı sil</Text>
                <Text className={`text-xs mt-1 mb-3 leading-5 ${isDark ? 'text-rose-200/80' : 'text-rose-700/80'}`}>
                  Hesabın ve kişisel verilerin silinir, gelecekteki randevuların iptal edilir. Bu işlem geri alınamaz.
                </Text>
                <HoldToConfirm
                  label="Hesabımı kalıcı olarak sil"
                  holdingLabel="Siliniyor… bırakırsan vazgeçilir"
                  icon="trash-outline"
                  durationMs={1800}
                  onConfirm={async () => {
                    const r = await deleteAccount();
                    showToast(r.ok ? 'Hesap silindi' : 'Silinemedi', r.message, r.ok ? 'success' : 'error');
                  }}
                />
              </View>
            </>
          )}

          {/* Rol Simülasyonu */}
          <Text className={`text-xs font-bold uppercase tracking-wider mb-2.5 ml-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Rol Simülasyonu
          </Text>
          <View className="flex-row gap-2 mb-4">
            <TouchableOpacity
              onPress={() => setCurrentUserRole('customer' as UserRole)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                currentUserRole === 'customer'
                  ? 'bg-indigo-600 border-indigo-600'
                  : isDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  currentUserRole === 'customer' ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                Müşteri
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setCurrentUserRole('business_owner' as UserRole);
                router.push('/owner/dashboard');
              }}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                currentUserRole === 'business_owner'
                  ? 'bg-indigo-600 border-indigo-600'
                  : isDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  currentUserRole === 'business_owner' ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                İşletme
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setCurrentUserRole('admin' as UserRole)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                (currentUserRole as UserRole) === 'admin'
                  ? 'bg-indigo-600 border-indigo-600'
                  : isDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  (currentUserRole as UserRole) === 'admin' ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                Admin
              </Text>
            </TouchableOpacity>
          </View>
          <LegalFooter />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
