import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useWalletStore } from '../stores/useWalletStore';
import { useTradingStore } from '../stores/useTradingStore';
import { ConnectWalletModal } from '../components/ConnectWalletModal';
import { COLORS, SPACING, RADIUS } from '../theme';

export function PortfolioScreen() {
  const {
    address,
    balance,
    isConnected,
    isConnecting,
    disconnect,
    loadPersisted,
    refreshBalance,
  } = useWalletStore();
  const [showConnectModal, setShowConnectModal] = useState(false);

  useEffect(() => {
    loadPersisted();
  }, [loadPersisted]);

  useEffect(() => {
    if (isConnected) refreshBalance();
  }, [isConnected, refreshBalance]);
  const { positions } = useTradingStore();

  const totalValue = positions.reduce(
    (acc, p) => acc + p.size * p.currentPrice,
    0
  );
  const totalCost = positions.reduce((acc, p) => acc + p.size * p.avgPrice, 0);
  const pnl = totalValue - totalCost;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Portfolio</Text>

      <View style={styles.card}>
        <BlurView intensity={50} tint="dark" style={styles.blur}>
          {isConnected ? (
            <>
              <Text style={styles.label}>ETH Balance</Text>
              <Text style={styles.balance}>
                {parseFloat(balance).toFixed(4)} ETH
              </Text>
              <Text style={styles.address}>
                {typeof address === 'string' && address
                  ? `${address.slice(0, 6)}...${address.slice(-4)}`
                  : ''}
              </Text>
              <Pressable
                onPress={disconnect}
                style={({ pressed }) => [
                  styles.button,
                  styles.buttonSecondary,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.buttonSecondaryText}>Disconnect</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.label}>Connect wallet to trade</Text>
              <Pressable
                onPress={() => setShowConnectModal(true)}
                disabled={isConnecting}
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.buttonText}>
                  {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                </Text>
              </Pressable>
            </>
          )}
        </BlurView>
      </View>

      {isConnected && (
        <View style={styles.card}>
          <Text style={styles.label}>Portfolio value</Text>
          <Text style={styles.value}>${totalValue.toFixed(2)}</Text>
          <View style={styles.pnlRow}>
            <Text style={styles.pnlLabel}>P&L</Text>
            <Text
              style={[
                styles.pnlValue,
                { color: pnl >= 0 ? COLORS.yes : COLORS.no },
              ]}
            >
              {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
            </Text>
          </View>
        </View>
      )}

      <ConnectWalletModal
        visible={showConnectModal}
        onClose={() => setShowConnectModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  card: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  blur: {
    padding: SPACING.lg,
    overflow: 'hidden',
    borderRadius: RADIUS.lg,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  balance: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.text,
  },
  address: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  pnlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  pnlLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  pnlValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  button: {
    backgroundColor: COLORS.accent,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: COLORS.surfaceHighlight,
  },
  buttonSecondaryText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  pressed: {
    opacity: 0.9,
  },
});
