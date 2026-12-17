import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { categories, turkeyCities } from '@/data/mock';
import { UserRole } from '@/types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModalScreen() {
  const router = useRouter();
  const { user, signInWithGoogle, logout, addNewBusiness, loginWithPassword, registerAccount, backendOnline } = useBooking();
  const { showDialog, showToast } = useFeedback();
  const { isDark } = useTheme();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [registerRole, setRegisterRole] = useState<'customer' | 'business_owner'>('customer');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+90 (555) 000 00 00');
  const [selectedCity, setSelectedCity] = useState('Ankara');
  const availableDistricts = turkeyCities[selectedCity] || turkeyCities['Ankara'];
  const [selectedDistrict, setSelectedDistrict] = useState(availableDistricts[0] || 'Çankaya');

  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('hair');
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [consent, setConsent] = useState(false);

  const cityList = Object.keys(turkeyCities);

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
    const newDistricts = turkeyCities[cityName] || [];
    if (newDistricts.length > 0) {
      setSelectedDistrict(newDistricts[0]);
    }
  };

  /** Sunucudaki hazır demo hesapları (bookly-backend/server.js içindeki başlangıç verisi). */
  const DEMO_ACCOUNTS: Record<UserRole, { email: string; password: string }> = {
    admin: { email: 'admin@bookly.com', password: 'admin123' },
    business_owner: { email: 'owner@nordatelier.com', password: '123456' },
    customer: { email: 'hasan.gunes@gmail.com', password: '123456' },
  };

  const routeAfterLogin = (role?: UserRole) => {
    if (role === 'admin') router.replace('/(tabs)/profile');
    else if (role === 'business_owner') router.replace('/owner/dashboard');
    else router.replace('/(tabs)');
  };

  const finishLogin = (result: Awaited<ReturnType<typeof loginWithPassword>>) => {
    if (!result.ok) {
      showDialog({ title: 'Giriş yapılamadı', message: result.message, variant: 'error' });
      return;
    }
    showToast(
      result.offline ? 'Çevrimdışı demo modu' : 'Giriş başarılı',
      result.offline ? result.message : 'Bookly hesabınıza bağlandınız.',
      result.offline ? 'info' : 'success'
    );
    routeAfterLogin(result.role);
  };

  const handleQuickLogin = async (targetRole: UserRole) => {
    const acc = DEMO_ACCOUNTS[targetRole];
    setSubmitting(true);
    finishLogin(await loginWithPassword(acc.email, acc.password));
    setSubmitting(false);
  };

  const handleLoginSubmit = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password.trim()) {
      showDialog({
        title: 'Eksik Bilgi',
        message: 'Lütfen e-posta adresinizi ve şifrenizi giriniz.',
        variant: 'warning',
      });
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      showDialog({
        title: 'Geçersiz E-Posta',
        message: 'Lütfen geçerli bir e-posta adresi formatı giriniz (ör. ad@bookly.com).',
        variant: 'warning',
      });
      return;
    }

    setSubmitting(true);
    finishLogin(await loginWithPassword(cleanEmail, password));
    setSubmitting(false);
  };

  const handleRegisterSubmit = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password.trim() || !name.trim()) {
      showDialog({
        title: 'Eksik Bilgi',
        message: 'Lütfen ad soyad, e-posta ve şifrenizi doldurunuz.',
        variant: 'warning',
      });
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      showDialog({
        title: 'Geçersiz E-Posta',
        message: 'Lütfen geçerli bir e-posta adresi giriniz.',
        variant: 'warning',
      });
      return;
    }
    if (!consent) {
      showDialog({
        title: 'Onay gerekli',
        message: 'Devam etmek için Gizlilik ve KVKK Aydınlatma Metni ile Kullanım Koşulları\'nı okuduğunuzu onaylayın.',
        variant: 'warning',
      });
      return;
    }
    if (password.trim().length < 6) {
      showDialog({
        title: 'Zayıf Şifre',
        message: 'Güvenliğiniz için şifreniz en az 6 karakter olmalıdır.',
        variant: 'warning',
      });
      return;
    }

    if (registerRole === 'business_owner') {
      if (!businessName.trim()) {
        showDialog({
          title: 'İşletme Adı Gerekli',
          message: 'Lütfen kayıt etmek istediğiniz işletmenin adını giriniz.',
          variant: 'warning',
        });
        return;
      }

      const createdBiz = addNewBusiness({
        name: businessName.trim(),
        categoryId: businessCategory,
        location: `${selectedDistrict}, ${selectedCity}`,
        address: `${selectedDistrict}, ${selectedCity}`,
        phone: phone.trim(),
        imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=500&fit=crop',
      });

      setSubmitting(true);
      const result = await registerAccount({
        name: name.trim(),
        email: cleanEmail,
        password,
        role: 'business_owner',
        extra: { city: selectedCity, district: selectedDistrict, phoneNumber: phone.trim(), linkedBusinessId: createdBiz.id },
      });
      setSubmitting(false);
      if (!result.ok) {
        showDialog({ title: 'Kayıt yapılamadı', message: result.message, variant: 'error' });
        return;
      }

      showDialog({
        title: 'İşletmeniz Kaydedildi!',
        message: `"${createdBiz.name}" platformda yayına alındı. Artık işletme panelinizden hizmetleri, saatleri ve gelen randevuları yönetebilirsiniz.`,
        variant: 'success',
        buttons: [
          {
            text: 'İşletme Paneline Git',
            onPress: () => router.replace('/owner/dashboard'),
          },
        ],
      });
    } else {
      setSubmitting(true);
      const result = await registerAccount({
        name: name.trim(),
        email: cleanEmail,
        password,
        role: 'customer',
        extra: { city: selectedCity, district: selectedDistrict, phoneNumber: phone.trim() },
      });
      setSubmitting(false);
      if (!result.ok) {
        showDialog({ title: 'Kayıt yapılamadı', message: result.message, variant: 'error' });
        return;
      }
      showDialog({
        title: 'Hesabınız Oluşturuldu!',
        message: `Hoş geldiniz ${name.trim()}! ${selectedDistrict}, ${selectedCity} bölgesindeki fırsatları hemen keşfedebilirsiniz.`,
        variant: 'success',
        buttons: [
          {
            text: 'Keşfetmeye Başla',
            onPress: () => router.replace('/(tabs)'),
          },
        ],
      });
    }
  };

  const handleGoogleSignIn = async () => {
    setLoadingGoogle(true);
    try {
      await signInWithGoogle();
      setLoadingGoogle(false);
      showToast('Google girişi (demo)', 'Gerçek Google girişi için OAuth anahtarı gerekir; demo hesabıyla devam edildi.', 'info');
      router.replace('/(tabs)');
    } catch {
      setLoadingGoogle(false);
      showDialog({
        title: 'Hata',
        message: 'Google ile giriş yapılırken bir sorun oluştu.',
        variant: 'error',
      });
    }
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-xl flex-1">
        <PageHeader title="Giriş & Hesap" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
          {user.isLoggedIn ? (
            <View
              className={`p-6 rounded-3xl border shadow-sm items-center ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <Image
                source={{
                  uri:
                    user.avatarUrl ||
                    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop',
                }}
                className="w-20 h-20 rounded-full mb-3 bg-slate-700"
              />
              <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{user.name}</Text>
              <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-0.5`}>
                {user.email || 'Oturum Açık'}
              </Text>

              <View
                className={`mt-2.5 px-3 py-1 rounded-full border ${
                  isDark ? 'bg-indigo-950/70 border-indigo-700' : 'bg-indigo-50 border-indigo-200'
                }`}
              >
                <Text className={`text-xs font-bold ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                  {user.role === 'admin'
                    ? 'Sistem Admini'
                    : user.role === 'business_owner'
                    ? 'İşletme Sahibi'
                    : 'Bireysel Müşteri'}
                </Text>
              </View>

              <View className="w-full gap-2.5 mt-5">
                <TouchableOpacity
                  onPress={() => router.push(user.role === 'business_owner' ? '/owner/dashboard' : '/(tabs)/profile')}
                  className="w-full py-3.5 bg-indigo-600 rounded-2xl items-center justify-center shadow-sm"
                >
                  <Text className="text-white font-bold text-xs">
                    {user.role === 'admin'
                      ? 'Admin Kontrol Paneline Git'
                      : user.role === 'business_owner'
                      ? 'İşletme Paneline Git'
                      : 'Profilime Git'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    logout();
                    showToast('Çıkış Yapıldı', 'Misafir moduna geçildi.', 'info');
                  }}
                  className={`w-full py-3 rounded-2xl border items-center justify-center ${
                    isDark ? 'bg-rose-950/40 border-rose-900' : 'bg-rose-50 border-rose-200'
                  }`}
                >
                  <Text className={`font-bold text-xs ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
                    Oturumu Kapat (Çıkış Yap)
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <>
              {/* GİRİŞ / KAYIT SEKMELERİ */}
              <View
                className={`p-1.5 rounded-2xl border flex-row mb-5 ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-200/70 border-slate-300'
                }`}
              >
                <TouchableOpacity
                  onPress={() => setAuthMode('login')}
                  className={`flex-1 py-2.5 rounded-xl items-center justify-center ${
                    authMode === 'login' ? 'bg-indigo-600 shadow-sm' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      authMode === 'login' ? 'text-white' : isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    Giriş Yap
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setAuthMode('register')}
                  className={`flex-1 py-2.5 rounded-xl items-center justify-center ${
                    authMode === 'register' ? 'bg-indigo-600 shadow-sm' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      authMode === 'register' ? 'text-white' : isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    Hesap Oluştur
                  </Text>
                </TouchableOpacity>
              </View>

              {/* SEKME 1: GİRİŞ YAP */}
              {authMode === 'login' && (
                <View
                  className={`p-5 rounded-3xl border shadow-sm ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'} mb-1`}>
                    Hesabınıza Giriş Yapın
                  </Text>
                  <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mb-4`}>
                    Randevularınızı yönetin, bildirimleri ve işletmenizi takip edin.
                  </Text>

                  <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    E-Posta Adresi:
                  </Text>
                  <TextInput
                    placeholder="ornek@domain.com"
                    autoComplete="email"
                    accessibilityLabel="E-posta"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className={`p-3 rounded-xl border text-xs mb-3 ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />

                  <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Şifre:
                  </Text>
                  <View
                    className={`flex-row items-center rounded-xl border px-3 mb-4 ${
                      isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <TextInput
                      placeholder="••••••••"
                      onSubmitEditing={handleLoginSubmit}
                      returnKeyType="go"
                      autoComplete="current-password"
                      accessibilityLabel="Şifre"
                      placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      className={`flex-1 py-3 text-xs ${isDark ? 'text-white' : 'text-slate-900'}`}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="pl-2">
                      <Ionicons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={18}
                        color={isDark ? '#94A3B8' : '#64748B'}
                      />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={handleLoginSubmit}
                    className="w-full bg-indigo-600 py-3.5 rounded-2xl items-center justify-center shadow-sm mb-3"
                  >
                    <Text className="text-white font-bold text-xs">Giriş Yap</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleGoogleSignIn}
                    disabled={loadingGoogle}
                    className={`w-full py-3 rounded-2xl border flex-row items-center justify-center mb-5 ${
                      isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Ionicons name="logo-google" size={18} color="#EA4335" />
                    <Text className={`text-xs font-bold ml-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                      {loadingGoogle ? 'Google ile Bağlanılıyor...' : 'Google ile Devam Et'}
                    </Text>
                  </TouchableOpacity>

                  {/* HIZLI TEST GİRİŞ KISAYOLLARI */}
                  <View className={`pt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                    <Text
                      className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 text-center ${
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      Hızlı Hesap Girişi (Tek Tıkla Dene)
                    </Text>
                    <View className="gap-2">
                      <TouchableOpacity
                        onPress={() => handleQuickLogin('admin')}
                        className={`p-3 rounded-xl border flex-row items-center justify-between ${
                          isDark ? 'bg-rose-950/40 border-rose-900/60' : 'bg-rose-50 border-rose-200'
                        }`}
                      >
                        <View className="flex-row items-center flex-1">
                          <Ionicons name="shield-checkmark" size={18} color={isDark ? '#FB7185' : '#E11D48'} />
                          <View className="ml-2.5 flex-1">
                            <Text className={`text-xs font-bold ${isDark ? 'text-rose-400' : 'text-rose-700'}`}>
                              Sistem Admini Girişi
                            </Text>
                            <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              admin@bookly.com (Profil admin merkezi olur)
                            </Text>
                          </View>
                        </View>
                        <Ionicons name="chevron-forward" size={14} color={isDark ? '#FB7185' : '#E11D48'} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleQuickLogin('business_owner')}
                        className={`p-3 rounded-xl border flex-row items-center justify-between ${
                          isDark ? 'bg-emerald-950/40 border-emerald-900/60' : 'bg-emerald-50 border-emerald-200'
                        }`}
                      >
                        <View className="flex-row items-center flex-1">
                          <Ionicons name="business" size={18} color={isDark ? '#34D399' : '#059669'} />
                          <View className="ml-2.5 flex-1">
                            <Text className={`text-xs font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                              İşletme Sahibi Girişi
                            </Text>
                            <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              isletme@bookly.com (Kuaför & Salon Yöneticisi)
                            </Text>
                          </View>
                        </View>
                        <Ionicons name="chevron-forward" size={14} color={isDark ? '#34D399' : '#059669'} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleQuickLogin('customer')}
                        className={`p-3 rounded-xl border flex-row items-center justify-between ${
                          isDark ? 'bg-indigo-950/40 border-indigo-900/60' : 'bg-indigo-50 border-indigo-200'
                        }`}
                      >
                        <View className="flex-row items-center flex-1">
                          <Ionicons name="person" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
                          <View className="ml-2.5 flex-1">
                            <Text className={`text-xs font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
                              Bireysel Müşteri Girişi
                            </Text>
                            <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              hasan.gunes@gmail.com
                            </Text>
                          </View>
                        </View>
                        <Ionicons name="chevron-forward" size={14} color={isDark ? '#818CF8' : '#4F46E5'} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}

              {/* SEKME 2: KAYIT OL */}
              {authMode === 'register' && (
                <View
                  className={`p-5 rounded-3xl border shadow-sm ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'} mb-1`}>
                    Yeni Hesap Oluşturun
                  </Text>
                  <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mb-4`}>
                    Hesap türünüzü seçerek saniyeler içinde Bookly'ye katılın.
                  </Text>

                  <Text className={`text-xs font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Hesap Türü:
                  </Text>
                  <View className="flex-row gap-2 mb-4">
                    <TouchableOpacity
                      onPress={() => setRegisterRole('customer')}
                      className={`flex-1 p-3 rounded-2xl border items-center ${
                        registerRole === 'customer'
                          ? 'bg-indigo-600 border-indigo-600'
                          : isDark
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <Ionicons
                        name="person"
                        size={18}
                        color={registerRole === 'customer' ? '#FFFFFF' : isDark ? '#818CF8' : '#4F46E5'}
                      />
                      <Text
                        className={`text-xs font-bold mt-1 ${
                          registerRole === 'customer' ? 'text-white' : isDark ? 'text-slate-200' : 'text-slate-800'
                        }`}
                      >
                        Müşteri Hesabı
                      </Text>
                      <Text
                        className={`text-[10px] ${
                          registerRole === 'customer' ? 'text-indigo-100' : isDark ? 'text-slate-400' : 'text-slate-500'
                        } text-center mt-0.5`}
                      >
                        Randevu alma & keşif
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => setRegisterRole('business_owner')}
                      className={`flex-1 p-3 rounded-2xl border items-center ${
                        registerRole === 'business_owner'
                          ? 'bg-indigo-600 border-indigo-600'
                          : isDark
                          ? 'bg-slate-800 border-slate-700'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <Ionicons
                        name="business"
                        size={18}
                        color={registerRole === 'business_owner' ? '#FFFFFF' : isDark ? '#818CF8' : '#4F46E5'}
                      />
                      <Text
                        className={`text-xs font-bold mt-1 ${
                          registerRole === 'business_owner'
                            ? 'text-white'
                            : isDark
                            ? 'text-slate-200'
                            : 'text-slate-800'
                        }`}
                      >
                        İşletme Hesabı
                      </Text>
                      <Text
                        className={`text-[10px] ${
                          registerRole === 'business_owner'
                            ? 'text-indigo-100'
                            : isDark
                            ? 'text-slate-400'
                            : 'text-slate-500'
                        } text-center mt-0.5`}
                      >
                        Kendi işletmeni yönet
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {registerRole === 'business_owner' ? 'Yetkili Adı Soyadı:' : 'Adınız Soyadınız:'}
                  </Text>
                  <TextInput
                    placeholder="Örn: Hasan Güneş"
                    autoComplete="name"
                    accessibilityLabel="Ad soyad"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    value={name}
                    onChangeText={setName}
                    className={`p-3 rounded-xl border text-xs mb-3 ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />

                  {registerRole === 'business_owner' && (
                    <View
                      className={`mb-3 p-3.5 rounded-2xl border ${
                        isDark ? 'bg-indigo-950/40 border-indigo-800/60' : 'bg-indigo-50/70 border-indigo-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold mb-2 ${isDark ? 'text-indigo-300' : 'text-indigo-800'}`}>
                        İşletme Bilgileri
                      </Text>

                      <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        İşletme Adı:
                      </Text>
                      <TextInput
                        placeholder="Örn: Nova Kuaför & Güzellik / Kozmos Cafe"
                        placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                        value={businessName}
                        onChangeText={setBusinessName}
                        className={`p-2.5 rounded-xl border text-xs mb-3 ${
                          isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
                        }`}
                      />

                      <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Hizmet Kategorisi:
                      </Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                        {categories
                          .filter((c) => c.id !== 'all')
                          .map((cat) => (
                            <TouchableOpacity
                              key={cat.id}
                              onPress={() => setBusinessCategory(cat.id)}
                              className={`mr-2 px-3 py-1.5 rounded-xl border ${
                                businessCategory === cat.id
                                  ? 'bg-indigo-600 border-indigo-600'
                                  : isDark
                                  ? 'bg-slate-800 border-slate-700'
                                  : 'bg-white border-slate-200'
                              }`}
                            >
                              <Text
                                className={`text-[11px] font-bold ${
                                  businessCategory === cat.id
                                    ? 'text-white'
                                    : isDark
                                    ? 'text-slate-300'
                                    : 'text-slate-700'
                                }`}
                              >
                                {cat.label}
                              </Text>
                            </TouchableOpacity>
                          ))}
                      </ScrollView>

                      <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        İşletme Telefonu:
                      </Text>
                      <TextInput
                        placeholder="+90 (555) 000 00 00"
                        placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        className={`p-2.5 rounded-xl border text-xs ${
                          isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
                        }`}
                      />
                    </View>
                  )}

                  <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Bulunduğunuz Şehir:
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                    {cityList.map((cName) => (
                      <TouchableOpacity
                        key={cName}
                        onPress={() => handleCityChange(cName)}
                        className={`mr-2 px-3 py-1.5 rounded-xl border ${
                          selectedCity === cName
                            ? 'bg-indigo-600 border-indigo-600'
                            : isDark
                            ? 'bg-slate-800 border-slate-700'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-[11px] font-bold ${
                            selectedCity === cName ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          🇹🇷 {cName}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {selectedCity} İlçesi:
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                    {availableDistricts.map((dist) => (
                      <TouchableOpacity
                        key={dist}
                        onPress={() => setSelectedDistrict(dist)}
                        className={`mr-2 px-3 py-1.5 rounded-xl border ${
                          selectedDistrict === dist
                            ? 'bg-indigo-600 border-indigo-600'
                            : isDark
                            ? 'bg-slate-800 border-slate-700'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-[11px] font-bold ${
                            selectedDistrict === dist ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          {dist}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    E-Posta Adresi:
                  </Text>
                  <TextInput
                    placeholder="ornek@domain.com"
                    autoComplete="email"
                    accessibilityLabel="E-posta"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className={`p-3 rounded-xl border text-xs mb-3 ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />

                  <Text className={`text-[11px] font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Şifre:
                  </Text>
                  <View
                    className={`flex-row items-center rounded-xl border px-3 mb-4 ${
                      isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <TextInput
                      placeholder="En az 6 karakter"
                      onSubmitEditing={handleRegisterSubmit}
                      returnKeyType="go"
                      autoComplete="new-password"
                      accessibilityLabel="Şifre (en az 6 karakter)"
                      placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      className={`flex-1 py-3 text-xs ${isDark ? 'text-white' : 'text-slate-900'}`}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="pl-2">
                      <Ionicons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={18}
                        color={isDark ? '#94A3B8' : '#64748B'}
                      />
                    </TouchableOpacity>
                  </View>

                  <Pressable
                    onPress={() => setConsent(!consent)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: consent }}
                    className="flex-row items-start mb-4 gap-2.5"
                  >
                    <View
                      className={`mt-0.5 h-5 w-5 rounded-md border-2 items-center justify-center ${
                        consent ? 'bg-indigo-600 border-indigo-600' : isDark ? 'border-slate-500' : 'border-slate-400'
                      }`}
                    >
                      {consent && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                    </View>
                    <Text className={`flex-1 text-xs leading-5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      <Text onPress={() => router.push('/legal/privacy' as any)} className="font-bold underline text-indigo-500">
                        Gizlilik ve KVKK Aydınlatma Metni
                      </Text>
                      'ni ve{' '}
                      <Text onPress={() => router.push('/legal/terms' as any)} className="font-bold underline text-indigo-500">
                        Kullanım Koşulları
                      </Text>
                      'nı okudum, kabul ediyorum.
                    </Text>
                  </Pressable>

                  <TouchableOpacity
                    onPress={handleRegisterSubmit}
                    disabled={submitting}
                    accessibilityState={{ disabled: !consent || submitting }}
                    className={`w-full py-3.5 rounded-2xl items-center justify-center shadow-sm ${consent ? 'bg-indigo-600' : 'bg-indigo-600/50'}`}
                  >
                    <Text className="text-white font-bold text-xs">
                      {registerRole === 'business_owner'
                        ? 'İşletmemi Kaydet & Panele Başla'
                        : 'Hesabımı oluştur'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
