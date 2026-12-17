import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';

import { useReducedMotion } from './useReducedMotion';

type Props = {
  label: string;
  holdingLabel?: string;
  onConfirm: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  durationMs?: number;
  tone?: 'danger' | 'primary';
  className?: string;
};

/**
 * Basılı tutarak onaylama: geri alınamayan işlemler (iptal, silme) için.
 * Basılı tutulurken arka plan soldan sağa dolar; bırakılırsa geri sarar.
 * Klavye/ekran okuyucu kullanıcıları için tek dokunuşla onay da yapılabilir (accessibilityActions).
 */
export function HoldToConfirm({
  label,
  holdingLabel = 'Basılı tut…',
  onConfirm,
  icon = 'close-circle-outline',
  durationMs = 1100,
  tone = 'danger',
  className = '',
}: Props) {
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  const [holding, setHolding] = useState(false);
  const [width, setWidth] = useState(0);
  const color = tone === 'danger' ? '#E11D48' : '#4F46E5';
  const soft = tone === 'danger' ? 'rgba(225,29,72,0.10)' : 'rgba(79,70,229,0.10)';

  const start = () => {
    setHolding(true);
    Animated.timing(progress, {
      toValue: 1,
      duration: reduced ? 600 : durationMs,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        setHolding(false);
        progress.setValue(0);
        onConfirm();
      }
    });
  };

  const cancel = () => {
    setHolding(false);
    Animated.timing(progress, { toValue: 0, duration: 220, useNativeDriver: false }).start();
  };

  return (
    <Pressable
      onPressIn={start}
      onPressOut={cancel}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="button"
      accessibilityLabel={`${label}. Onaylamak için basılı tutun`}
      accessibilityActions={[{ name: 'activate', label }]}
      onAccessibilityAction={() => onConfirm()}
      style={{ borderColor: color, backgroundColor: soft }}
      className={`min-h-[40px] px-3.5 rounded-xl border flex-row items-center justify-center overflow-hidden ${className}`}
    >
      {/* taban katman: renkli yazı */}
      <View className="flex-row items-center gap-1.5">
        <Ionicons name={icon} size={15} color={color} />
        <Text style={{ color }} className="text-xs font-bold">
          {holding ? holdingLabel : label}
        </Text>
      </View>
      {/* dolan katman: soldan sağa açılır, içinde aynı yazı beyaz */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          overflow: 'hidden',
          backgroundColor: color,
          width: progress.interpolate({ inputRange: [0, 1], outputRange: [0, width || 1] }),
        }}
      >
        <View style={{ width: width || 1, height: '100%' }} className="flex-row items-center justify-center gap-1.5">
          <Ionicons name={icon} size={15} color="#FFFFFF" />
          <Text className="text-xs font-bold text-white">{holding ? holdingLabel : label}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}
