import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { Position } from '../types';
import { PriceDisplay } from './PriceDisplay';
import { COLORS, SPACING, RADIUS } from '../theme';

interface PositionRowProps {
  position: Position;
  onPress?: () => void;
}

export function PositionRow({ position, onPress }: PositionRowProps) {
  const isProfit = position.pnl >= 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <Text style={styles.question} numberOfLines={2}>
        {position.marketQuestion}
      </Text>
      <View style={styles.row}>
        <View>
          <Text style={styles.label}>
            {position.side.toUpperCase()} · {position.size.toFixed(0)} shares
          </Text>
          <Text style={styles.avgPrice}>
            Avg: <PriceDisplay value={position.avgPrice} format="percent" size="sm" animated={false} />
          </Text>
        </View>
        <View style={styles.right}>
          <Text style={[styles.pnl, { color: isProfit ? COLORS.yes : COLORS.no }]}>
            {isProfit ? '+' : ''}{position.pnlPercent.toFixed(1)}%
          </Text>
          <Text style={[styles.pnlUsd, { color: isProfit ? COLORS.yes : COLORS.no }]}>
            {isProfit ? '+' : ''}${position.pnl.toFixed(2)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pressed: {
    opacity: 0.95,
  },
  question: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  avgPrice: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  pnl: {
    fontSize: 16,
    fontWeight: '700',
  },
  pnlUsd: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});
