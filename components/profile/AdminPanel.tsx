import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { categories } from '@/data/mock';
import { ThemeIcon } from '@/components/motion/ThemeIcon';

type AdminTab = 'pending' | 'all_businesses' | 'coupons' | 'system';

/** Sistem yöneticisi paneli: işletme onay kuyruğu, işletme listesi, kuponlar ve sistem durumu. */
export function AdminPanel() {
  const router = useRouter();
  const { user, businesses, appointments, updateBusinessVerification, logout, availableCoupons, resetDemoData, setCurrentUserRole, backendOnline, aiEnabled } =
    useBooking();
  const { showDialog, showToast } = useFeedback();
  const { isDark, toggleTheme } = useTheme();

  const [adminActiveTab, setAdminActiveTab] = useState<AdminTab>('pending');
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [adminCategoryFilter, setAdminCategoryFilter] = useState('all');

  const pendingBusinesses = businesses.filter((b) => !b.verified || b.verificationStatus === 'pending');
  const filteredAdminBusinesses = businesses.filter((b) => {
    const q = adminSearchQuery.toLowerCase();
    const matchesSearch = b.name.toLowerCase().includes(q) || b.location.toLowerCase().includes(q);
    const matchesCategory = adminCategoryFilter === 'all' || b.categoryId === adminCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleAdminApprove = (id: string, bName: string) => {
    updateBusinessVerification(id, 'approved');
    showToast('Onaylandı', `"${bName}" işletmesi doğrulandı ve vitrine alındı.`, 'success');
  };

  const handleAdminReject = (id: string, bName: string) => {
    updateBusinessVerification(id, 'rejected');
    showToast('Askıya Alındı', `"${bName}" işletmesi yayından kaldırıldı.`, 'warning');
  };

    return (
      <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top']}>
        <View className="w-full self-center max-w-5xl flex-1">
          {/* Admin Header */}
          <View
            className={`px-4 py-3 border-b flex-row items-center justify-between ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <TouchableOpacity onPress={() => router.push('/(tabs)')} className="flex-row items-center gap-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-rose-600">
                <Ionicons name="shield-checkmark" size={18} color="#ffffff" />
              </View>
              <View>
                <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Bookly Admin</Text>
                <Text className={`text-[10px] font-semibold ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
                  ← Ana Sayfaya Gözat
                </Text>
              </View>
            </TouchableOpacity>

            <View className="flex-row items-center gap-2">
              <TouchableOpacity
                onPress={toggleTheme}
                className={`h-9 px-3 rounded-full border flex-row items-center ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <ThemeIcon isDark={isDark} size={15} />
                <Text className={`text-[11px] font-bold ml-1.5 ${isDark ? 'text-amber-300' : 'text-slate-700'}`}>
                  {isDark ? 'Karanlık' : 'Aydınlık'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  logout();
                  showToast('Çıkış Yapıldı', 'Admin oturumundan çıkıldı.', 'info');
                }}
                className={`h-9 px-3 rounded-full border items-center justify-center ${
                  isDark ? 'bg-rose-950/60 border-rose-900' : 'bg-rose-50 border-rose-200'
                }`}
              >
                <Text className={`text-[11px] font-bold ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>Çıkış Yap</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 90 }}>
            {/* Admin Kartı */}
            <View
              className={`rounded-3xl p-5 border mb-5 shadow-sm ${
                isDark ? 'bg-slate-900 border-rose-900/60' : 'bg-white border-rose-200'
              }`}
            >
              <View className="flex-row items-center justify-between flex-wrap gap-3">
                <View className="flex-row items-center">
                  <Image
                    source={{
                      uri:
                        user.avatarUrl ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
                    }}
                    className="w-16 h-16 rounded-full border-2 border-rose-500 bg-slate-800"
                  />
                  <View className="ml-3.5">
                    <View className="flex-row items-center gap-2 flex-wrap">
                      <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {user.name || 'Bookly Sistem Admini'}
                      </Text>
                      <View
                        className={`px-2 py-0.5 rounded-md border ${
                          isDark ? 'bg-rose-500/20 border-rose-500/40' : 'bg-rose-100 border-rose-300'
                        }`}
                      >
                        <Text className={`text-[10px] font-bold ${isDark ? 'text-rose-400' : 'text-rose-700'}`}>
                          SUPER ADMIN
                        </Text>
                      </View>
                    </View>
                    <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-0.5`}>
                      {user.email || 'admin@bookly.com'}
                    </Text>
                    <Text className={`text-[10px] ${isDark ? 'text-emerald-400' : 'text-emerald-600'} font-semibold mt-1`}>
                      ● {backendOnline ? 'Sunucu bağlı' : 'Çevrimdışı demo modu'}
                    </Text>
                  </View>
                </View>

                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => setCurrentUserRole('customer')}
                    className={`px-3 py-2 rounded-xl border ${
                      isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    <Text className={`text-[11px] font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Müşteri Modu
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setCurrentUserRole('business_owner');
                      router.push('/owner/dashboard');
                    }}
                    className={`px-3 py-2 rounded-xl border ${
                      isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    <Text className={`text-[11px] font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      İşletme Paneli
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Platform Metrikleri */}
            <View className="flex-row flex-wrap gap-2.5 mb-5">
              <View
                className={`flex-1 min-w-[130px] p-3.5 rounded-2xl border ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <Text className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Toplam İşletme
                </Text>
                <Text className={`text-xl font-extrabold ${isDark ? 'text-indigo-400' : 'text-indigo-700'} mt-1`}>
                  {businesses.length}
                </Text>
                <Text className={`text-[10px] ${isDark ? 'text-emerald-400' : 'text-emerald-600'} font-semibold mt-0.5`}>
                  81 İl Aktif
                </Text>
              </View>
              <View
                className={`flex-1 min-w-[130px] p-3.5 rounded-2xl border ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <Text className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Onay Bekleyen
                </Text>
                <Text className={`text-xl font-extrabold ${isDark ? 'text-amber-400' : 'text-amber-700'} mt-1`}>
                  {pendingBusinesses.length}
                </Text>
                <Text className={`text-[10px] ${isDark ? 'text-amber-500' : 'text-amber-700'} font-semibold mt-0.5`}>
                  Kuyrukta
                </Text>
              </View>
              <View
                className={`flex-1 min-w-[130px] p-3.5 rounded-2xl border ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <Text className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Toplam Randevu
                </Text>
                <Text className={`text-xl font-extrabold ${isDark ? 'text-emerald-400' : 'text-emerald-600'} mt-1`}>
                  {appointments.length}
                </Text>
                <Text className={`text-[10px] ${isDark ? 'text-emerald-400' : 'text-emerald-600'} font-semibold mt-0.5`}>
                  Sistem İçi
                </Text>
              </View>
              <View
                className={`flex-1 min-w-[130px] p-3.5 rounded-2xl border ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <Text className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Claude AI
                </Text>
                <Text className={`text-xl font-extrabold ${aiEnabled ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : isDark ? 'text-amber-400' : 'text-amber-600'} mt-1`}>
                  {aiEnabled ? 'Etkin' : 'Kapalı'}
                </Text>
                <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'} font-semibold mt-0.5`}>
                  {aiEnabled ? 'Concierge & yorum özeti' : 'Kural tabanlı mod'}
                </Text>
              </View>
            </View>

            {/* Admin Sekme Butonları (Mobilde Kaydırılabilir) */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-5"
              contentContainerClassName={`p-1.5 rounded-2xl border flex-row gap-1 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-200/70 border-slate-300'
              }`}
            >
              {[
                { id: 'pending', label: `Onay Kuyruğu (${pendingBusinesses.length})` },
                { id: 'all_businesses', label: `İşletmeler (${businesses.length})` },
                { id: 'coupons', label: 'Kuponlar' },
                { id: 'system', label: 'Güvenlik' },
              ].map((t) => (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => setAdminActiveTab(t.id as any)}
                  className={`px-3.5 py-2.5 rounded-xl items-center justify-center ${
                    adminActiveTab === t.id ? 'bg-rose-600 shadow-sm' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-bold ${
                      adminActiveTab === t.id ? 'text-white' : isDark ? 'text-slate-400' : 'text-slate-700'
                    }`}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* TAB 1: ONAY BEKLEYENLER */}
            {adminActiveTab === 'pending' && (
              <View>
                <Text className={`text-xs font-bold uppercase tracking-wider mb-3 ml-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Doğrulama ve Yayın Onayı Bekleyen İşletmeler
                </Text>
                {pendingBusinesses.length === 0 ? (
                  <View
                    className={`p-8 rounded-3xl border items-center text-center shadow-sm ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <Ionicons name="checkmark-circle" size={44} color="#10B981" />
                    <Text className={`text-base font-bold mt-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Kuyrukta Bekleyen İşletme Yok
                    </Text>
                    <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-1`}>
                      Tüm işletmeler onaylandı ve platformda yayında.
                    </Text>
                  </View>
                ) : (
                  pendingBusinesses.map((b) => (
                    <View
                      key={b.id}
                      className={`p-4 rounded-3xl border mb-3 shadow-sm ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                      }`}
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center flex-1 mr-2">
                          <Image source={{ uri: b.imageUrl }} className="w-12 h-12 rounded-2xl bg-slate-700 mr-3" />
                          <View className="flex-1">
                            <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`} numberOfLines={1}>
                              {b.name}
                            </Text>
                            <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {b.location}
                            </Text>
                          </View>
                        </View>
                        <View
                          className={`px-2.5 py-1 ${
                            isDark ? 'bg-amber-500/20 border-amber-500/30' : 'bg-amber-100 border-amber-300'
                          } border rounded-full`}
                        >
                          <Text className={`text-[10px] font-bold ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
                            Onay Bekliyor
                          </Text>
                        </View>
                      </View>
                      <View
                        className={`mt-3 p-3 rounded-2xl border ${
                          isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text className={`text-[11px] font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                          Kategori:{' '}
                          <Text className={`font-normal ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
                            {categories.find((c) => c.id === b.categoryId)?.label || b.categoryId}
                          </Text>
                        </Text>
                        <Text className={`text-[11px] font-bold mt-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                          Telefon:{' '}
                          <Text className={`font-normal ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            {b.phone || 'Girilmedi'}
                          </Text>
                        </Text>
                      </View>
                      <View className="mt-3 flex-row gap-2">
                        <TouchableOpacity
                          onPress={() => router.push(`/business/${b.id}` as any)}
                          className={`flex-1 py-2.5 rounded-xl border items-center justify-center ${
                            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
                          }`}
                        >
                          <Text className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                            İncele
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleAdminReject(b.id, b.name)}
                          className={`flex-1 py-2.5 rounded-xl border ${
                            isDark ? 'border-rose-800/60 bg-rose-950/40' : 'border-rose-200 bg-rose-50'
                          } items-center justify-center`}
                        >
                          <Text className={`text-xs font-bold ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
                            Reddet
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleAdminApprove(b.id, b.name)}
                          className="flex-1 py-2.5 rounded-xl bg-emerald-600 items-center justify-center shadow-sm"
                        >
                          <Text className="text-xs font-bold text-white">Onayla & Yayınla</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TAB 2: TÜM İŞLETMELER */}
            {adminActiveTab === 'all_businesses' && (
              <View>
                <TextInput
                  placeholder="İşletme adı veya şehir/ilçe ara..."
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  value={adminSearchQuery}
                  onChangeText={setAdminSearchQuery}
                  className={`p-3 rounded-2xl border text-xs mb-2 ${
                    isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                  }`}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                  {categories.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      onPress={() => setAdminCategoryFilter(c.id)}
                      className={`mr-2 px-3 py-1.5 rounded-xl border ${
                        adminCategoryFilter === c.id
                          ? 'bg-rose-600 border-rose-600'
                          : isDark
                          ? 'bg-slate-900 border-slate-800'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-[11px] font-bold ${
                          adminCategoryFilter === c.id ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-700'
                        }`}
                      >
                        {c.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {filteredAdminBusinesses.slice(0, 30).map((biz) => {
                  const isVerified = biz.verified || biz.verificationStatus === 'approved';
                  return (
                    <View
                      key={biz.id}
                      className={`p-3.5 rounded-2xl border mb-2.5 flex-row items-center justify-between shadow-xs ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                      }`}
                    >
                      <TouchableOpacity
                        onPress={() => router.push(`/business/${biz.id}` as any)}
                        className="flex-row items-center flex-1 mr-2"
                      >
                        <Image source={{ uri: biz.imageUrl }} className="w-10 h-10 rounded-xl bg-slate-700 mr-2.5" />
                        <View className="flex-1">
                          <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`} numberOfLines={1}>
                            {biz.name}
                          </Text>
                          <Text className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`} numberOfLines={1}>
                            {biz.location} • {biz.rating.toFixed(1)}
                          </Text>
                        </View>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          if (isVerified) {
                            handleAdminReject(biz.id, biz.name);
                          } else {
                            handleAdminApprove(biz.id, biz.name);
                          }
                        }}
                        className={`px-2.5 py-1.5 rounded-xl border ${
                          isVerified
                            ? isDark
                              ? 'bg-emerald-950/60 border-emerald-800'
                              : 'bg-emerald-50 border-emerald-200'
                            : isDark
                            ? 'bg-amber-950/60 border-amber-800'
                            : 'bg-amber-50 border-amber-200'
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-bold ${
                            isVerified
                              ? isDark
                                ? 'text-emerald-400'
                                : 'text-emerald-700'
                              : isDark
                              ? 'text-amber-400'
                              : 'text-amber-700'
                          }`}
                        >
                          {isVerified ? '✓ Doğrulanmış' : '+ Doğrula'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            )}

            {/* TAB 3: KUPONLAR */}
            {adminActiveTab === 'coupons' && (
              <View>
                <Text className={`text-xs font-bold uppercase tracking-wider mb-3 ml-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Aktif Platform Kuponları & İndirim Kodları
                </Text>
                {availableCoupons &&
                  availableCoupons.map((coupon) => (
                    <View
                      key={coupon.code}
                      className={`p-4 rounded-2xl border mb-3 shadow-sm flex-row items-center justify-between ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                      }`}
                    >
                      <View className="flex-1 mr-3">
                        <View className="flex-row items-center gap-2">
                          <Text className={`text-sm font-extrabold ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
                            {coupon.code}
                          </Text>
                          <View className={`px-2 py-0.5 ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'} rounded-md`}>
                            <Text className={`text-[10px] font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                              {coupon.discountPercent ? `-%${coupon.discountPercent}` : `-${coupon.discountFlat} ₺`}
                            </Text>
                          </View>
                        </View>
                        <Text className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-700'} mt-1`}>
                          {coupon.description}
                        </Text>
                      </View>
                      <View
                        className={`px-3 py-1 ${
                          isDark ? 'bg-indigo-600/20 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200'
                        } border rounded-xl`}
                      >
                        <Text className={`text-[10px] font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
                          Aktif
                        </Text>
                      </View>
                    </View>
                  ))}
              </View>
            )}

            {/* TAB 4: SİSTEM & GÜVENLİK */}
            {adminActiveTab === 'system' && (
              <View className="gap-3">
                <View
                  className={`p-4 rounded-2xl border ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <Text className={`text-xs font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Sistem durumu
                  </Text>
                  <View className="gap-2.5">
                    {[
                      { label: 'Bookly API sunucusu', ok: backendOnline === true, on: 'Bağlı', off: backendOnline === null ? 'Kontrol ediliyor' : 'Çevrimdışı (demo modu)' },
                      { label: 'Claude AI (Concierge & yorum özeti)', ok: aiEnabled, on: 'Etkin', off: 'Kapalı, kural tabanlı mod' },
                      { label: 'Kimlik doğrulama', ok: backendOnline === true, on: 'JWT + bcrypt', off: 'Yerel demo oturumu' },
                      { label: 'Randevu çakışma kontrolü', ok: true, on: backendOnline ? 'Sunucu + istemci' : 'İstemci', off: '' },
                    ].map((row) => (
                      <View key={row.label} className="flex-row justify-between items-center">
                        <Text className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{row.label}</Text>
                        <Text
                          className={`text-xs font-bold ${
                            row.ok ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : isDark ? 'text-amber-400' : 'text-amber-600'
                          }`}
                        >
                          ● {row.ok ? row.on : row.off}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => {
                    showDialog({
                      title: 'Demo Verilerini Sıfırla',
                      message: 'Tüm eklenen randevular, kartlar ve işletme düzenlemeleri başlangıç durumuna döndürülecek. Devam edilsin mi?',
                      variant: 'warning',
                      buttons: [
                        { text: 'Vazgeç', style: 'cancel' },
                        {
                          text: 'Sıfırla',
                          style: 'destructive',
                          onPress: () => {
                            resetDemoData();
                            showToast('Sistem Sıfırlandı', 'Tüm demo verileri yenilendi.', 'info');
                          },
                        },
                      ],
                    });
                  }}
                  className={`p-4 rounded-2xl border items-center ${
                    isDark ? 'bg-rose-950/30 border-rose-900' : 'bg-rose-50 border-rose-200'
                  }`}
                >
                  <Text className={`text-xs font-bold ${isDark ? 'text-rose-400' : 'text-rose-700'}`}>
                    Demo Verilerini Başlangıç Durumuna Sıfırla
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
}
