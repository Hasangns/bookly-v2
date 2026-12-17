import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/ThemeContext';
import { PageHeader } from '@/components/ui/PageHeader';

export default function NotFoundScreen() {
  const { isDark } = useTheme();
  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top', 'bottom']}>
      <View className="w-full self-center max-w-3xl flex-1">
        <PageHeader title="Sayfa Bulunamadı" />
        <View className="flex-1 items-center justify-center px-6">
          <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Bu ekran mevcut değil.</Text>
          <Link href="/" className="mt-4 py-3 px-5 bg-indigo-600 rounded-xl">
            <Text className="text-sm font-semibold text-white">Keşfet ekranına dön</Text>
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}
