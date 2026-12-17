import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Text, View, TouchableOpacity, Linking, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useBooking } from '@/context/BookingContext';
import { useTheme } from '@/context/ThemeContext';
import { formatTurkishDate } from '@/utils/dates';
import { CoverImage } from '@/components/ui/CoverImage';

export function LiveAppointmentHUD() {
  const router = useRouter();
  const { appointments, businesses } = useBooking();
  const { isDark } = useTheme();

  // Slide + fade animation on mount
  const slideAnim = useRef(new Animated.Value(-60)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const useNative = Platform.OS !== 'web';
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 65,
        friction: 10,
        useNativeDriver: useNative,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const upcomingApt = appointments.find((a) => a.status === 'confirmed');
  if (!upcomingApt) return null;

  const targetBus = businesses.find((b) => b.id === upcomingApt.businessId);
  const locationName = targetBus ? targetBus.location : 'Ankara';
  const address = targetBus?.address || 'Tunalı Hilmi Cad. Çankaya, Ankara';

  const handleOpenNavigation = () => {
    const query = encodeURIComponent(`${targetBus?.name || 'İşletme'}, ${locationName}`);
    const mapsUrl = Platform.select({
      ios: `maps://app?daddr=${query}`,
      android: `google.navigation:q=${query}`,
      default: `https://www.google.com/maps/search/?api=1&query=${query}`,
    });
    if (mapsUrl) Linking.openURL(mapsUrl);
  };

  const handleCallTaxi = () => {
    const destination = encodeURIComponent(`${targetBus?.name || 'Randevu Noktası'}, ${address}`);
    const taxiUrl = `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${destination}`;
    Linking.openURL(taxiUrl).catch(() => {
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving`);
    });
  };

  return (
    <Animated.View
      style={{ transform: [{ translateY: slideAnim }], opacity: fadeAnim }}
      className={`mx-4 mb-3 rounded-3xl p-4 border shadow-sm ${
        isDark
          ? 'bg-indigo-950 border-indigo-800'
          : 'bg-white border-indigo-200'
      }`}
    >
      {/* BAŞLIK & CANLI GÖSTERGE */}
      <View className="flex-row items-center justify-between mb-2.5">
        <View className="flex-row items-center">
          <View className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2" />
          <Text className={`text-[11px] font-bold uppercase tracking-wider ${
            isDark ? 'text-emerald-400' : 'text-emerald-600'
          }`}>
            Yaklaşan randevu
          </Text>
        </View>
        <View className={`px-2 py-0.5 rounded-full border ${
          isDark ? 'bg-indigo-900 border-indigo-700' : 'bg-indigo-50 border-indigo-200'
        }`}>
          <Text className={`text-[10px] font-bold ${isDark ? 'text-indigo-200' : 'text-indigo-700'}`}>
            {formatTurkishDate(upcomingApt.date)} • {upcomingApt.timeSlot}
          </Text>
        </View>
      </View>

      {/* İŞLETME BİLGİSİ */}
      <View className="flex-row items-center mb-3">
        <CoverImage alt={`${upcomingApt.businessName} fotoğrafı`} uri={upcomingApt.businessImage} className="w-12 h-12 rounded-xl mr-3" iconSize={20} />
        <View className="flex-1">
          <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`} numberOfLines={1}>
            {upcomingApt.businessName}
          </Text>
          <Text className={`text-xs ${isDark ? 'text-indigo-300' : 'text-indigo-600'}`} numberOfLines={1}>
            {upcomingApt.serviceName}
          </Text>
          {upcomingApt.staffMemberName && (
            <Text className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Uzman: {upcomingApt.staffMemberName}
            </Text>
          )}
        </View>
      </View>

      {/* ULAŞIM BİLGİSİ */}
      <View className={`p-2.5 rounded-2xl border flex-row justify-between items-center mb-3 ${
        isDark ? 'bg-indigo-900/70 border-indigo-700/50' : 'bg-indigo-50 border-indigo-200'
      }`}>
        <View className="flex-row items-center">
          <Ionicons name="car-outline" size={16} color={isDark ? '#C7D2FE' : '#4F46E5'} />
          <Text className={`text-xs font-semibold ml-1.5 ${isDark ? 'text-indigo-100' : 'text-slate-700'}`}>
            Arabayla <Text className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>18 dk</Text> (8.5 km)
          </Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="walk-outline" size={16} color={isDark ? '#A5B4FC' : '#6366F1'} />
          <Text className={`text-[11px] ml-1 ${isDark ? 'text-indigo-200' : 'text-indigo-600'}`}>35 dk</Text>
        </View>
      </View>

      {/* AKSİYON BUTONLARI */}
      <View className="flex-row gap-2">
        <TouchableOpacity
          onPress={handleOpenNavigation}
          className="flex-1 py-2.5 bg-indigo-600 rounded-xl flex-row items-center justify-center shadow-sm"
        >
          <Ionicons name="navigate" size={14} color="#FFFFFF" />
          <Text className="text-xs font-bold text-white ml-1.5">Yol Tarifi</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleCallTaxi}
          className="px-3.5 py-2.5 bg-amber-500 rounded-xl flex-row items-center justify-center shadow-xs"
        >
          <Ionicons name="car" size={14} color="#FFFFFF" />
          <Text className="text-xs font-bold text-white ml-1">Taksi</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push(`/receipt/${upcomingApt.id}` as any)}
          className={`px-3 py-2.5 rounded-xl flex-row items-center justify-center border ${
            isDark
              ? 'bg-indigo-900 border-indigo-700'
              : 'bg-slate-100 border-slate-200'
          }`}
        >
          <Ionicons name="receipt-outline" size={14} color={isDark ? '#E0E7FF' : '#475569'} />
          <Text className={`text-xs font-bold ml-1 ${isDark ? 'text-indigo-100' : 'text-slate-700'}`}>Makbuz</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}
