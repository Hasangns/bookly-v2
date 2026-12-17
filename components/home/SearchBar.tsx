import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, TextInput, View } from 'react-native';

import { useReducedMotion } from '@/components/motion/useReducedMotion';
import { useTheme } from '@/context/ThemeContext';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
};

/**
 * Arama çubuğu: odaklanınca çerçevesi parlar, hafifçe büyür ve yanında "Vazgeç" kayarak açılır.
 * Yazı varken içeride temizle (×) düğmesi görünür.
 */
export function SearchBar({ value, onChangeText }: SearchBarProps) {
  const { isDark } = useTheme();
  const reduced = useReducedMotion();
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);
  const focus = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) {
      focus.setValue(focused ? 1 : 0);
      return;
    }
    Animated.spring(focus, { toValue: focused ? 1 : 0, useNativeDriver: false, speed: 18, bounciness: 4 }).start();
  }, [focused, reduced, focus]);

  const cancel = () => {
    onChangeText('');
    inputRef.current?.blur();
    setFocused(false);
  };

  return (
    <View className="pb-3 flex-row items-center">
      <Animated.View
        style={{
          flex: 1,
          transform: [{ scale: focus.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] }) }],
          borderColor: focus.interpolate({
            inputRange: [0, 1],
            outputRange: [isDark ? '#1E293B' : '#E0E7FF', '#6366F1'],
          }),
          shadowColor: '#6366F1',
          shadowOpacity: focus.interpolate({ inputRange: [0, 1], outputRange: [0, 0.25] }) as any,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 2 },
        }}
        className={`flex-row items-center rounded-2xl border px-4 py-3 ${isDark ? 'bg-slate-900' : 'bg-white'}`}
      >
        <Ionicons name="search" size={20} color={isDark ? '#818CF8' : '#6366f1'} />
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Kuaför, restoran, oto sanayi, klinik ara..."
          placeholderTextColor={isDark ? '#64748B' : '#94a3b8'}
          className={`ml-3 flex-1 text-sm font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}
          style={{ outlineStyle: 'none' } as any}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="İşletme veya hizmet ara"
        />
        {value.length > 0 && (
          <Pressable
            onPress={() => onChangeText('')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Aramayı temizle"
            className={`h-6 w-6 rounded-full items-center justify-center ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}
          >
            <Ionicons name="close" size={14} color={isDark ? '#E2E8F0' : '#475569'} />
          </Pressable>
        )}
      </Animated.View>

      <Animated.View
        style={{
          overflow: 'hidden',
          width: focus.interpolate({ inputRange: [0, 1], outputRange: [0, 76] }),
          opacity: focus,
        }}
      >
        <Pressable onPress={cancel} accessibilityRole="button" accessibilityLabel="Aramadan vazgeç" className="pl-3 py-3">
          <Text numberOfLines={1} className={`text-sm font-bold ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
            Vazgeç
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

