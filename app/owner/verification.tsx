import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';

export default function BusinessVerificationScreen() {
  const { activeBusiness, businesses, updateBusinessVerification, uploadBusinessDocument } = useBooking();
  const { showToast } = useFeedback();
  const { isDark } = useTheme();
  const targetBusiness = activeBusiness || businesses[0];

  const [uploading, setUploading] = useState(false);

  const handleUploadSimulate = () => {
    if (!targetBusiness) return;
    setUploading(true);
    setTimeout(() => {
      uploadBusinessDocument(targetBusiness.id, 'Resmi_Vergi_Levhasi_2026.pdf');
      setUploading(false);
      showToast('Belge Yüklendi', 'Resmi evrak sisteme yüklendi ve onay kuyruğuna iletildi.', 'success');
    }, 650);
  };

  const handleAdminApproveToggle = () => {
    if (!targetBusiness) return;
    const nextStatus = targetBusiness.verificationStatus === 'approved' ? 'pending' : 'approved';
    updateBusinessVerification(targetBusiness.id, nextStatus);
    showToast(
      'Durum Güncellendi',
      nextStatus === 'approved' ? 'ONAYLANDI (Keşfette Görünür)' : 'BEKLEMEDE (Keşfette Gizli)',
      nextStatus === 'approved' ? 'success' : 'warning'
    );
  };

  if (!targetBusiness) return null;

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-4xl flex-1">
        <PageHeader title="Belge Doğrulama" subtitle="İşletme Paneli" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
          <View
            className={`rounded-3xl p-5 border mb-5 shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {targetBusiness.name}
            </Text>
            <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              İşletme Doğrulama & Vitrin Portalı
            </Text>

            <View
              className={`mt-4 p-4 rounded-2xl border flex-row items-center justify-between gap-2 ${
                isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <View className="flex-1">
                <Text className={`text-xs font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  Hesap Vitrin Durumu
                </Text>
                <Text className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {targetBusiness.verificationStatus === 'approved'
                    ? 'Yayında - Kullanıcılar arayabilir & randevu alabilir'
                    : 'İncelemede - Arama sonuçlarında gizli'}
                </Text>
              </View>

              <View
                className={`px-3 py-1 rounded-full ${
                  targetBusiness.verificationStatus === 'approved'
                    ? isDark
                      ? 'bg-emerald-950 border border-emerald-700'
                      : 'bg-emerald-100'
                    : isDark
                    ? 'bg-amber-950 border border-amber-700'
                    : 'bg-amber-100'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    targetBusiness.verificationStatus === 'approved'
                      ? isDark
                        ? 'text-emerald-400'
                        : 'text-emerald-800'
                      : isDark
                      ? 'text-amber-400'
                      : 'text-amber-800'
                  }`}
                >
                  {targetBusiness.verificationStatus === 'approved' ? 'ONAYLANDI' : 'BEKLEMEDE'}
                </Text>
              </View>
            </View>
          </View>

          <View
            className={`rounded-3xl p-5 border mb-5 shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <Text className={`text-sm font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Resmi Belgeler (KVKK / GDPR Uyumlu)
            </Text>
            <Text className={`text-xs mb-4 leading-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Platform güvenliği için vergi levhası veya esnaf odası kayıt belgenizi yükleyiniz.
            </Text>

            {targetBusiness.documents &&
              targetBusiness.documents.map((doc) => (
                <View
                  key={doc.id}
                  className={`p-3 rounded-xl border flex-row items-center justify-between mb-2.5 ${
                    isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <View className="flex-row items-center flex-1 mr-2">
                    <Ionicons name="document-text" size={20} color={isDark ? '#818CF8' : '#4F46E5'} />
                    <Text className={`text-xs font-semibold ml-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                      {doc.name}
                    </Text>
                  </View>
                  <Text className={`text-[10px] font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                    Yüklendi
                  </Text>
                </View>
              ))}

            <TouchableOpacity
              onPress={handleUploadSimulate}
              disabled={uploading}
              className={`mt-3 py-3.5 border-2 border-dashed rounded-2xl items-center justify-center ${
                isDark ? 'border-indigo-700 bg-indigo-950/30' : 'border-indigo-300 bg-indigo-50/50'
              }`}
            >
              <Ionicons name="cloud-upload-outline" size={24} color={isDark ? '#818CF8' : '#4F46E5'} />
              <Text className={`text-xs font-bold mt-1 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                {uploading ? 'Yükleniyor...' : '+ Yeni Belge Yükle (PDF / Görsel)'}
              </Text>
            </TouchableOpacity>
          </View>

          <View className="bg-indigo-900 rounded-3xl p-5 shadow-sm">
            <Text className="text-sm font-bold text-white mb-1">Yönetici (Admin) Test Simülasyonu</Text>
            <Text className="text-xs text-indigo-200 mb-4 leading-4">
              Onaylanmayan işletmeler Keşfet ekranından gizlenir. Anında test etmek için durumu değiştirin:
            </Text>

            <TouchableOpacity
              onPress={handleAdminApproveToggle}
              className="bg-white py-3 rounded-xl items-center justify-center shadow-sm"
            >
              <Text className="text-indigo-900 font-bold text-xs">
                {targetBusiness.verificationStatus === 'approved'
                  ? 'İşletmeyi Beklemeye Al (Gizle)'
                  : 'İşletmeyi Onayla ve Yayınla'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
