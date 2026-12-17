import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';

export default function AdminPortalScreen() {
  const { businesses, updateBusinessVerification } = useBooking();
  const { showToast } = useFeedback();
  const { isDark } = useTheme();

  const pendingBusinesses = businesses.filter((b) => b.verificationStatus === 'pending');
  const approvedBusinesses = businesses.filter((b) => b.verificationStatus === 'approved');

  const handleApprove = (id: string, name: string) => {
    updateBusinessVerification(id, 'approved');
    showToast('Onaylandı', `${name} başarıyla doğrulandı ve keşfete açıldı.`, 'success');
  };

  const handleReject = (id: string, name: string) => {
    updateBusinessVerification(id, 'rejected');
    showToast('Yayından Kaldırıldı', `${name} vitrinden kaldırıldı.`, 'warning');
  };

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-5xl flex-1">
        <PageHeader title="Sistem Yönetici Portalı" />

        <View className="p-5 bg-slate-900">
          <Text className="text-xl font-bold text-white">Bookly Yönetici (Admin) Portalı</Text>
          <Text className="text-xs text-indigo-300 mt-1">İşletme Doğrulama Kuyruğu & Kalite Metrikleri</Text>

          <View className="mt-4 flex-row gap-2">
            <View className="flex-1 bg-slate-800 p-2.5 rounded-xl border border-slate-700">
              <Text className="text-[10px] text-slate-400">Çakışma Önleme</Text>
              <Text className="text-sm font-bold text-emerald-400">%100</Text>
            </View>
            <View className="flex-1 bg-slate-800 p-2.5 rounded-xl border border-slate-700">
              <Text className="text-[10px] text-slate-400">AI Özet Doğruluğu</Text>
              <Text className="text-sm font-bold text-indigo-300">≥ %90</Text>
            </View>
            <View className="flex-1 bg-slate-800 p-2.5 rounded-xl border border-slate-700">
              <Text className="text-[10px] text-slate-400">Yanıt Süresi</Text>
              <Text className="text-sm font-bold text-amber-400">&le; 2s</Text>
            </View>
          </View>
        </View>

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          <Text className={`text-sm font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Onay Bekleyen İşletmeler ({pendingBusinesses.length})
          </Text>

          {pendingBusinesses.length === 0 ? (
            <View
              className={`p-6 rounded-2xl border items-center mb-5 shadow-sm ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <Ionicons name="checkmark-done-circle" size={36} color="#10B981" />
              <Text className={`text-xs font-semibold mt-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Kuyrukta bekleyen işletme yok.
              </Text>
            </View>
          ) : (
            pendingBusinesses.map((b) => (
              <View
                key={b.id}
                className={`p-4 rounded-2xl mb-4 border shadow-sm ${
                  isDark ? 'bg-slate-900 border-amber-800/70' : 'bg-white border-amber-200'
                }`}
              >
                <View className="flex-row justify-between items-start">
                  <View className="flex-1 mr-2">
                    <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{b.name}</Text>
                    <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{b.location}</Text>
                  </View>
                  <View className={`px-2.5 py-0.5 rounded-full ${isDark ? 'bg-amber-950 border border-amber-700' : 'bg-amber-100'}`}>
                    <Text className={`text-[10px] font-bold ${isDark ? 'text-amber-300' : 'text-amber-800'}`}>İncelemede</Text>
                  </View>
                </View>

                <View className={`mt-3 p-2.5 rounded-xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <Text className={`text-[11px] font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Yüklenen Resmi Belgeler:
                  </Text>
                  {b.documents && b.documents.length > 0 ? (
                    b.documents.map((doc) => (
                      <Text key={doc.id} className={`text-[11px] mt-0.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                        {doc.name}
                      </Text>
                    ))
                  ) : (
                    <Text className={`text-[11px] italic ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                      Sistem otomatik taslak evrakı
                    </Text>
                  )}
                </View>

                <View className="mt-4 flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => handleReject(b.id, b.name)}
                    className={`flex-1 py-2.5 rounded-xl items-center border ${
                      isDark ? 'bg-rose-950/40 border-rose-900' : 'bg-rose-50 border-rose-200'
                    }`}
                  >
                    <Text className={`text-xs font-bold ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>Reddet</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleApprove(b.id, b.name)}
                    className="flex-1 py-2.5 bg-emerald-600 rounded-xl items-center shadow-sm"
                  >
                    <Text className="text-xs font-bold text-white">Onayla ve Yayınla</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          <Text className={`text-sm font-bold mt-2 mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Onaylanmış & Yayında Olan İşletmeler ({approvedBusinesses.length})
          </Text>
          {approvedBusinesses.map((b) => (
            <View
              key={b.id}
              className={`p-3.5 rounded-xl border mb-2 flex-row justify-between items-center shadow-sm ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <View className="flex-1 mr-2">
                <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{b.name}</Text>
                <Text className={`text-[10px] font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  ✓ Keşfette Yayında
                </Text>
              </View>
              <TouchableOpacity onPress={() => handleReject(b.id, b.name)}>
                <Text className={`text-xs font-bold ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>Yayından Kaldır</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
