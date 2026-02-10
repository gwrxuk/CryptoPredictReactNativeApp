import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import type { Market } from '../types';
import { PriceDisplay } from './PriceDisplay';
import { COLORS, SPACING, RADIUS } from '../theme';

interface OrderEntryProps {
  market: Market;
  onPlaceOrder: (params: {
    market: Market;
    side: 'yes' | 'no';
    price: number;
    size: number;
  }) => Promise<void>;
}

export function OrderEntry({ market, onPlaceOrder }: OrderEntryProps) {
  const [side, setSide] = useState<'yes' | 'no'>('yes');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const price = side === 'yes' ? market.yesPrice : market.noPrice;
  const potentialReturn = amount
    ? (parseFloat(amount) / price) * (1 - price)
    : 0;
  const shares = amount ? parseFloat(amount) / price : 0;

  const handlePlace = async () => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return;
    if (market.clobTokenIds && shares < 5) {
      Alert.alert('Minimum Order', 'Polymarket requires at least 5 shares per order.');
      return;
    }
    setLoading(true);
    try {
      await onPlaceOrder({
        market,
        side,
        price,
        size: shares,
      });
      setAmount('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Order failed';
      Alert.alert('Order Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.container}>
      <BlurView intensity={40} tint="dark" style={styles.blur}>
        <Text style={styles.label}>Outcome</Text>
        <View style={styles.toggleRow}>
          <Pressable
            onPress={() => setSide('yes')}
            style={[styles.toggle, side === 'yes' && styles.toggleYes]}
          >
            <Text style={[styles.toggleText, side === 'yes' && styles.toggleTextActive]}>
              Yes
            </Text>
            <PriceDisplay value={market.yesPrice} variant="yes" size="sm" animated={false} />
          </Pressable>
          <Pressable
            onPress={() => setSide('no')}
            style={[styles.toggle, side === 'no' && styles.toggleNo]}
          >
            <Text style={[styles.toggleText, side === 'no' && styles.toggleTextActive]}>
              No
            </Text>
            <PriceDisplay value={market.noPrice} variant="no" size="sm" animated={false} />
          </Pressable>
        </View>

        <Text style={[styles.label, { marginTop: SPACING.md }]}>Amount (USD)</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="decimal-pad"
        />

        <View style={styles.stats}>
          <Text style={styles.statLabel}>Shares</Text>
          <Text style={styles.statValue}>{shares.toFixed(2) || '—'}</Text>
        </View>
        <View style={styles.stats}>
          <Text style={styles.statLabel}>Potential return</Text>
          <Text style={[styles.statValue, { color: COLORS.yes }]}>
            +${potentialReturn.toFixed(2) || '0.00'}
          </Text>
        </View>

        <Pressable
          onPress={handlePlace}
          disabled={loading || !amount || parseFloat(amount) <= 0}
          style={({ pressed }) => [
            styles.submit,
            side === 'yes' ? styles.submitYes : styles.submitNo,
            pressed && styles.submitPressed,
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>
              Buy {side === 'yes' ? 'Yes' : 'No'}
            </Text>
          )}
        </Pressable>
      </BlurView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  blur: {
    padding: SPACING.md,
    overflow: 'hidden',
    borderRadius: RADIUS.lg,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  toggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceHighlight,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  toggleYes: {
    borderColor: COLORS.yes,
    backgroundColor: COLORS.yesDim,
  },
  toggleNo: {
    borderColor: COLORS.no,
    backgroundColor: COLORS.noDim,
  },
  toggleText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  toggleTextActive: {
    color: COLORS.text,
  },
  input: {
    backgroundColor: COLORS.surfaceHighlight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '600',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  statValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  submit: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  submitYes: {
    backgroundColor: COLORS.yes,
  },
  submitNo: {
    backgroundColor: COLORS.no,
  },
  submitPressed: {
    opacity: 0.9,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
