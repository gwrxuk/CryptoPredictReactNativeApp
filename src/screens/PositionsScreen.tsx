import React, { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTradingStore } from '../stores/useTradingStore';
import { useWalletStore } from '../stores/useWalletStore';
import { PositionRow } from '../components/PositionRow';
import { COLORS, SPACING } from '../theme';

export function PositionsScreen({ navigation }: { navigation: any }) {
  const { positions, loadPositions } = useTradingStore();
  const { address } = useWalletStore();

  useEffect(() => {
    loadPositions(address ?? undefined);
  }, [loadPositions, address]);

  const totalPnl = positions.reduce((acc, p) => acc + p.pnl, 0);
  const totalPnlPercent =
    positions.length > 0
      ? positions.reduce((acc, p) => acc + p.pnlPercent, 0) / positions.length
      : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Positions</Text>
        <View style={styles.stats}>
          <View>
            <Text style={styles.statLabel}>Total P&L</Text>
            <Text
              style={[
                styles.statValue,
                { color: totalPnl >= 0 ? COLORS.yes : COLORS.no },
              ]}
            >
              {totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(2)}
            </Text>
          </View>
          <View style={styles.statRight}>
            <Text style={styles.statLabel}>Avg return</Text>
            <Text
              style={[
                styles.statValue,
                { color: totalPnlPercent >= 0 ? COLORS.yes : COLORS.no },
              ]}
            >
              {totalPnlPercent >= 0 ? '+' : ''}{totalPnlPercent.toFixed(1)}%
            </Text>
          </View>
        </View>
      </View>
      <FlatList
        data={positions}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No open positions</Text>
            <Text style={styles.emptySubtext}>
              Trade on markets to see your positions here
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <PositionRow
            position={item}
            onPress={() =>
              navigation.navigate('MarketDetail', { marketId: item.marketId })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
  },
  stats: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    gap: SPACING.lg,
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 2,
  },
  statRight: {
    marginLeft: SPACING.xl,
  },
  list: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  empty: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  emptySubtext: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
});
