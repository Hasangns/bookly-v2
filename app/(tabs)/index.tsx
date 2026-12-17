import { SafeAreaView } from 'react-native-safe-area-context';
import { HomeScreen } from '@/components/home/HomeScreen';
import { useTheme } from '@/context/ThemeContext';

export default function DiscoverRoute() {
  const { isDark } = useTheme();
  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`} edges={['top']}>
      <HomeScreen />
    </SafeAreaView>
  );
}
