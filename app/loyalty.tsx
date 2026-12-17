import React, { useRef, useState } from 'react';
import { Animated, Easing, Platform, View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBooking } from '@/context/BookingContext';
import { useFeedback } from '@/context/FeedbackContext';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';

export default function LoyaltyScreen() {
  const { loyaltyPoints, availableCoupons, spinLuckyWheel, sendGiftCard } = useBooking();
  const { showDialog, showToast } = useFeedback();
  const { isDark } = useTheme();
  const [spinning, setSpinning] = useState(false);
  const [latestPrize, setLatestPrize] = useState<string | null>(null);
  const spinAnim = useRef(new Animated.Value(0)).current;

  const [friendName, setFriendName] = useState('');
  const [friendEmail, setFriendEmail] = useState('');
  const [giftAmount, setGiftAmount] = useState('500');
  const [giftMessage, setGiftMessage] = useState('Keyifli bir gün geçirmen dileğiyle!');

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setLatestPrize(null);
    spinAnim.setValue(0);

    Animated.timing(spinAnim, {
      toValue: 1,
      duration: 1100,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => {
      const result = spinLuckyWheel();
      setLatestPrize(result.prize);
      setSpinning(false);
      showToast('Tebrikler!', `Kazandığınız ödül: ${result.prize}`, 'success');
    });
  };

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '1080deg'],
  });

  const handleCopyCoupon = async (code: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // ignore clipboard errors
    }
    showToast('Kupon Kopyalandı', `"${code}" randevu ödeme adımında uygulanabilir.`, 'success');
  };

  const handleCreateGiftCard = () => {
    if (!friendName.trim() || !friendEmail.trim() || !giftAmount) {
      showDialog({
        title: 'Eksik Bilgi',
        message: 'Lütfen hediye edilecek kişinin adını, e-posta adresini ve tutarı giriniz.',
        variant: 'warning',
      });
      return;
    }

    const created = sendGiftCard({
      recipientName: friendName.trim(),
      recipientEmail: friendEmail.trim(),
      amount: parseFloat(giftAmount) || 500,
      message: giftMessage.trim(),
    });

    showDialog({
      title: 'Hediye Kartı Gönderildi!',
      message: `${friendName.trim()} adına ${created.amount} ₺ değerindeki dijital hediye kartınız (${created.code}) oluşturuldu ve iletildi.`,
      variant: 'success',
    });
    setFriendName('');
    setFriendEmail('');
  };

  const progressPct = Math.min(100, (loyaltyPoints / 500) * 100);

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-4xl flex-1">
        <PageHeader title="Sadakat & Şans Çarkı" />

        <ScrollView className="p-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
          {/* SADAKAT PUANI KARTI */}
          <View className="bg-indigo-950 rounded-3xl p-6 mb-5 border border-indigo-800 shadow-md">
            <View className="flex-row justify-between items-start">
              <View>
                <Text className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">
                  Bookly Sadakat Cüzdanı
                </Text>
                <Text className="text-3xl font-extrabold text-white mt-1">{loyaltyPoints} Puan</Text>
                <Text className="text-xs text-emerald-400 font-semibold mt-1">
                  ★ {loyaltyPoints >= 500 ? 'Altın Seviye Üye' : 'Gümüş Seviye Üye'} (≈ {(loyaltyPoints * 0.1).toFixed(2).replace('.', ',')} ₺)
                </Text>
              </View>
              <View className="w-12 h-12 rounded-2xl bg-indigo-900 border border-indigo-700 items-center justify-center">
                <Ionicons name="trophy" size={24} color="#FDE047" />
              </View>
            </View>

            <View className="mt-4 pt-3 border-t border-indigo-900">
              <View className="flex-row justify-between mb-1.5">
                <Text className="text-[11px] text-indigo-300">
                  Altın Seviyeye Kalan: {Math.max(0, 500 - loyaltyPoints)} Puan
                </Text>
                <Text className="text-[11px] font-bold text-white">%{progressPct.toFixed(0)}</Text>
              </View>
              <View className="w-full h-2.5 bg-indigo-900 rounded-full overflow-hidden">
                <View style={{ width: `${progressPct}%` }} className="h-full bg-emerald-400 rounded-full" />
              </View>
            </View>
          </View>

          {/* GÜNLÜK ŞANS ÇARKI */}
          <View
            className={`rounded-3xl p-5 border shadow-sm mb-5 items-center ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <View
              className={`w-12 h-12 rounded-2xl items-center justify-center mb-2 ${
                isDark ? 'bg-amber-950/60' : 'bg-amber-100'
              }`}
            >
              <Ionicons name="gift" size={24} color="#F59E0B" />
            </View>
            <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Günlük Şans Çarkı
            </Text>
            <Text className={`text-xs text-center mt-0.5 px-4 mb-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Çarkı çevirerek ekstra sadakat puanı, indirim kuponu veya sürpriz ikram kazanın!
            </Text>

            <View
              className={`w-44 h-44 rounded-full border-4 items-center justify-center relative mb-4 overflow-hidden ${
                isDark ? 'border-amber-500/80 bg-slate-800' : 'border-amber-400 bg-amber-50'
              }`}
            >
              <Animated.View
                style={{ transform: [{ rotate: spinInterpolate }] }}
                className="w-full h-full items-center justify-center"
              >
                <Ionicons name="sparkles" size={48} color="#F59E0B" />
                <Text className={`text-xs font-bold mt-1 ${isDark ? 'text-amber-300' : 'text-amber-900'}`}>
                  Bookly Wheel
                </Text>
              </Animated.View>
            </View>

            {latestPrize && (
              <View
                className={`p-3 rounded-2xl border mb-3 w-full items-center ${
                  isDark ? 'bg-emerald-950/60 border-emerald-800' : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <Text className={`text-xs font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-800'}`}>
                  Son Kazanılan Ödül:
                </Text>
                <Text className={`text-xs font-semibold mt-0.5 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                  {latestPrize}
                </Text>
              </View>
            )}

            <TouchableOpacity
              onPress={handleSpin}
              disabled={spinning}
              className={`w-full py-3.5 rounded-2xl items-center justify-center ${
                spinning ? 'bg-amber-300' : 'bg-amber-500 shadow-md'
              }`}
            >
              <Text className="text-white font-bold text-sm">
                {spinning ? 'Çark Dönüyor...' : 'Çarkı Çevir (Ücretsiz)'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* KUPONLAR */}
          <Text className={`text-sm font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Kullanılabilir İndirim Kuponları
          </Text>
          {availableCoupons.map((coupon) => (
            <View
              key={coupon.code}
              className={`rounded-2xl p-4 mb-3 border shadow-xs flex-row justify-between items-center ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <View className="flex-1 pr-3">
                <View className="flex-row items-center flex-wrap gap-2">
                  <Text
                    className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg border ${
                      isDark
                        ? 'text-indigo-300 bg-indigo-950/80 border-indigo-800'
                        : 'text-indigo-700 bg-indigo-50 border-indigo-200'
                    }`}
                  >
                    {coupon.code}
                  </Text>
                  <Text className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {coupon.discountPercent ? `%${coupon.discountPercent} İndirim` : `${coupon.discountFlat} ₺ İndirim`}
                  </Text>
                </View>
                <Text className={`text-[11px] mt-1.5 leading-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {coupon.description}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => handleCopyCoupon(coupon.code)}
                className={`px-3 py-1.5 rounded-xl border ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
                }`}
              >
                <Text className={`text-[11px] font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Kopyala</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* HEDİYE KARTI */}
          <View
            className={`mt-4 rounded-3xl p-5 border shadow-sm ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <View className="flex-row items-center mb-3">
              <View
                className={`w-8 h-8 rounded-xl items-center justify-center mr-2.5 ${
                  isDark ? 'bg-rose-950/60' : 'bg-rose-100'
                }`}
              >
                <Ionicons name="card" size={16} color={isDark ? '#FB7185' : '#E11D48'} />
              </View>
              <View className="flex-1">
                <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Arkadaşına Hediye Kartı Gönder
                </Text>
                <Text className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Sevdiklerine kuaför, masaj veya atölye randevusu hediye et
                </Text>
              </View>
            </View>

            <TextInput
              placeholder="Arkadaşının Adı Soyadı"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={friendName}
              onChangeText={setFriendName}
              className={`p-3 rounded-xl border text-xs mb-2 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
            <TextInput
              placeholder="Arkadaşının E-posta Adresi"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              keyboardType="email-address"
              value={friendEmail}
              onChangeText={setFriendEmail}
              className={`p-3 rounded-xl border text-xs mb-2 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
            <TextInput
              placeholder="Hediye Tutarı (₺)"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              keyboardType="numeric"
              value={giftAmount}
              onChangeText={(v) => setGiftAmount(v.replace(/\D/g, ''))}
              className={`p-3 rounded-xl border text-xs mb-2 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
            <TextInput
              placeholder="Kişisel Hediye Notunuz"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={giftMessage}
              onChangeText={setGiftMessage}
              className={`p-3 rounded-xl border text-xs mb-3 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />

            <TouchableOpacity
              onPress={handleCreateGiftCard}
              className="w-full bg-rose-600 py-3.5 rounded-2xl items-center shadow-md"
            >
              <Text className="text-white font-bold text-xs">Hediye Kartını Oluştur & Gönder</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
