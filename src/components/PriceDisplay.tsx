import React from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { COLORS } from '../theme';

interface PriceDisplayProps {
  value: number;
  format?: 'percent' | 'currency' | 'decimal';
  variant?: 'yes' | 'no' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const AnimatedText = Animated.createAnimatedComponent(Text);

export function PriceDisplay({
  value,
  format = 'percent',
  variant = 'neutral',
  size = 'md',
  animated = true,
}: PriceDisplayProps) {
  const prevValue = useSharedValue(value);
  const flash = useSharedValue(0);

  React.useEffect(() => {
    if (animated && prevValue.value !== value) {
      flash.value = 1;
      prevValue.value = value;
      flash.value = withSpring(0, { damping: 15 });
    }
  }, [value, animated]);

  const style = useAnimatedStyle(() => ({
    color:
      variant === 'yes'
        ? COLORS.yes
        : variant === 'no'
        ? COLORS.no
        : COLORS.text,
    transform: [{ scale: 1 + flash.value * 0.05 }],
  }));

  const formatted =
    format === 'percent'
      ? `${(value * 100).toFixed(1)}%`
      : format === 'currency'
      ? `$${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
      : value.toFixed(2);

  const fontSize = size === 'sm' ? 14 : size === 'lg' ? 22 : 18;

  return (
    <AnimatedText style={[styles.text, { fontSize }, style]}>
      {formatted}
    </AnimatedText>
  );
}

const styles = StyleSheet.create({
  text: {
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
