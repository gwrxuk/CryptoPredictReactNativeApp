import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMarketStore } from '../stores/useMarketStore';
import { useTradingStore } from '../stores/useTradingStore';
import { OrderEntry } from '../components/OrderEntry';
import { PriceDisplay } from '../components/PriceDisplay';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS } from '../theme';

export function MarketDetailScreen({ route }: { route: { params: { marketId: string } } }) {
  const { marketId } = route.params;
  const { markets, selectedMarket, selectMarket, subscribeToMarket } = useMarketStore();
  const { placeOrder } = useTradingStore();

  const market = selectedMarket ?? markets.find((m) => m.id === marketId);

  useEffect(() => {
    selectMarket(market ?? null);
    if (marketId) {
      const unsub = subscribeToMarket(marketId);
      return unsub;
    }
  }, [marketId]);

  if (!market) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.error}>Market not found</Text>
      </SafeAreaView>
    );
  }

  const yesWidth = market.yesPrice * 100;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          {market.category && (
            <View style={styles.category}>
              <Text style={styles.categoryText}>{market.category}</Text>
            </View>
          )}
          <Text style={styles.question}>{market.question}</Text>
          <View style={styles.probabilityRow}>
            <View style={styles.probBox}>
              <Text style={styles.probLabel}>Yes</Text>
              <PriceDisplay value={market.yesPrice} variant="yes" size="lg" />
            </View>
            <View style={styles.probBox}>
              <Text style={styles.probLabel}>No</Text>
              <PriceDisplay value={market.noPrice} variant="no" size="lg" />
            </View>
          </View>
          <View style={styles.barContainer}>
            <View style={styles.barTrack}>
              <LinearGradient
                colors={[COLORS.yes, COLORS.yesDim]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.barFill, { width: `${yesWidth}%` }]}
              />
            </View>
          </View>
          <View style={styles.meta}>
            <Text style={styles.metaText}>
              Vol: ${(market.volume / 1000).toFixed(1)}K
            </Text>
            <Text style={styles.metaText}>
              Closes {new Date(market.endDate).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <OrderEntry
          market={market}
          onPlaceOrder={placeOrder}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },
  hero: {
    marginBottom: SPACING.lg,
  },
  category: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surfaceHighlight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  categoryText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  question: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 28,
    marginBottom: SPACING.md,
  },
  probabilityRow: {
    flexDirection: 'row',
    gap: SPACING.lg,
  },
  probBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  probLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  barContainer: {
    marginTop: SPACING.md,
  },
  barTrack: {
    height: 8,
    backgroundColor: COLORS.surfaceHighlight,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  metaText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  error: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
});
