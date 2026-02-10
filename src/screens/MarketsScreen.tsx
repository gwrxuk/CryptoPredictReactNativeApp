import React, { useCallback, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMarketStore } from '../stores/useMarketStore';
import { MarketCard } from '../components/MarketCard';
import { COLORS, SPACING } from '../theme';

export function MarketsScreen({ navigation }: { navigation: any }) {
  const { markets, loadMarkets, isLoading } = useMarketStore();

  useEffect(() => {
    loadMarkets();
  }, [loadMarkets]);

  const onRefresh = useCallback(() => loadMarkets(), [loadMarkets]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Markets</Text>
        <Text style={styles.subtitle}>
          Trade on crypto & macro outcomes
        </Text>
      </View>
      <FlatList
        data={markets}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={onRefresh}
            tintColor={COLORS.textSecondary}
          />
        }
        renderItem={({ item }) => (
          <MarketCard
            market={item}
            onPress={() =>
              navigation.navigate('MarketDetail', { marketId: item.id })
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
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  list: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
  },
});
