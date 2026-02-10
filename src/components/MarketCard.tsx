import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { Market } from '../types';
import { PriceDisplay } from './PriceDisplay';
import { COLORS, SPACING, RADIUS } from '../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface MarketCardProps {
  market: Market;
  onPress: () => void;
}

export function MarketCard({ market, onPress }: MarketCardProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const yesWidth = market.yesPrice * 100;

  return (
    <AnimatedPressable
      onPressIn={() => {
        scale.value = withSpring(0.98, { damping: 15 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
      onPress={onPress}
      style={[styles.container, animatedStyle]}
    >
      <View style={styles.header}>
        {market.category && (
          <View style={styles.category}>
            <Text style={styles.categoryText}>{market.category}</Text>
          </View>
        )}
        <Text style={styles.question} numberOfLines={2}>
          {market.question}
        </Text>
      </View>

      <View style={styles.probabilityBar}>
        <View style={styles.barTrack}>
          <LinearGradient
            colors={[COLORS.yes, COLORS.yesDim]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.barFill, { width: `${yesWidth}%` }]}
          />
        </View>
        <View style={styles.probabilityLabels}>
          <PriceDisplay value={market.yesPrice} variant="yes" size="sm" />
          <PriceDisplay value={market.noPrice} variant="no" size="sm" />
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.volume}>
          Vol: ${(market.volume / 1000).toFixed(1)}K
        </Text>
        <Text style={styles.endDate}>
          {new Date(market.endDate).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  header: {
    marginBottom: SPACING.sm,
  },
  category: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surfaceHighlight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.xs,
  },
  categoryText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  question: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  probabilityBar: {
    marginBottom: SPACING.sm,
  },
  barTrack: {
    height: 6,
    backgroundColor: COLORS.surfaceHighlight,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginBottom: SPACING.xs,
  },
  barFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  probabilityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  volume: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  endDate: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
});
