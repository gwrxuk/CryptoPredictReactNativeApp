import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { COLORS, SPACING, RADIUS } from '../theme';
import { useWalletStore } from '../stores/useWalletStore';

interface ConnectWalletModalProps {
  visible: boolean;
  onClose: () => void;
}

type Step = 'choose' | 'create' | 'import' | 'restore';

export function ConnectWalletModal({ visible, onClose }: ConnectWalletModalProps) {
  const [step, setStep] = useState<Step>('choose');
  const [input, setInput] = useState('');
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [createdMnemonic, setCreatedMnemonic] = useState('');

  const {
    connect,
    createWallet,
    isConnecting,
    error,
    clearError,
  } = useWalletStore();

  const handleCreate = async () => {
    try {
      const mnemonic = await createWallet();
      setCreatedMnemonic(mnemonic);
      setShowMnemonic(true);
    } catch {
      // Error handled by store
    }
  };

  const handleImport = async () => {
    if (!input.trim()) return;
    try {
      await connect('import', input);
      onClose();
      reset();
    } catch {
      // Error in store
    }
  };

  const handleRestore = async () => {
    if (!input.trim()) return;
    try {
      await connect('restore', input);
      onClose();
      reset();
    } catch {
      // Error in store
    }
  };

  const handleAckMnemonic = () => {
    setShowMnemonic(false);
    setCreatedMnemonic('');
    onClose();
    reset();
  };

  const reset = () => {
    setStep('choose');
    setInput('');
    setShowMnemonic(false);
    setCreatedMnemonic('');
    clearError();
  };

  const handleClose = () => {
    if (!isConnecting) {
      reset();
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.overlay} onPress={handleClose}>
        <Pressable style={styles.modal} onPress={(e) => e.stopPropagation()}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {step === 'choose' && 'Connect Wallet'}
              {step === 'create' && 'Create Wallet'}
              {step === 'import' && 'Import Private Key'}
              {step === 'restore' && 'Restore from Mnemonic'}
            </Text>
            <Pressable onPress={handleClose} disabled={isConnecting} hitSlop={12}>
              <Text style={styles.close}>✕</Text>
            </Pressable>
          </View>

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {showMnemonic ? (
            <View style={styles.mnemonicBox}>
              <Text style={styles.warning}>
                Save your recovery phrase. Anyone with this can access your wallet.
              </Text>
              <Text style={styles.mnemonic} selectable>
                {createdMnemonic}
              </Text>
              <Pressable
                onPress={handleAckMnemonic}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}
              >
                <Text style={styles.buttonText}>I've saved it</Text>
              </Pressable>
            </View>
          ) : step === 'choose' ? (
            <View style={styles.options}>
              <Pressable
                onPress={handleCreate}
                disabled={isConnecting}
                style={({ pressed }) => [
                  styles.option,
                  pressed && styles.optionPressed,
                ]}
              >
                {isConnecting ? (
                  <ActivityIndicator color={COLORS.accent} />
                ) : (
                  <Text style={styles.optionText}>Create new wallet</Text>
                )}
              </Pressable>
              <Pressable
                onPress={() => setStep('import')}
                style={({ pressed }) => [
                  styles.option,
                  styles.optionSecondary,
                  pressed && styles.optionPressed,
                ]}
              >
                <Text style={styles.optionTextSecondary}>Import private key</Text>
              </Pressable>
              <Pressable
                onPress={() => setStep('restore')}
                style={({ pressed }) => [
                  styles.option,
                  styles.optionSecondary,
                  pressed && styles.optionPressed,
                ]}
              >
                <Text style={styles.optionTextSecondary}>Restore from phrase</Text>
              </Pressable>
            </View>
          ) : (
            <ScrollView style={styles.form}>
              <Text style={styles.hint}>
                {step === 'import' &&
                  'Enter your private key (with or without 0x prefix)'}
                {step === 'restore' &&
                  'Enter your 12 or 24 word recovery phrase'}
              </Text>
              <TextInput
                style={styles.input}
                value={input}
                onChangeText={(t) => {
                  setInput(t);
                  clearError();
                }}
                placeholder={step === 'import' ? '0x...' : 'word1 word2 word3...'}
                placeholderTextColor={COLORS.textMuted}
                multiline={step === 'restore'}
                numberOfLines={step === 'restore' ? 3 : 1}
                secureTextEntry={step === 'import'}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <View style={styles.row}>
                <Pressable
                  onPress={() => {
                    setStep('choose');
                    setInput('');
                    clearError();
                  }}
                  style={[styles.button, styles.buttonSecondary]}
                >
                  <Text style={styles.buttonSecondaryText}>Back</Text>
                </Pressable>
                <Pressable
                  onPress={step === 'import' ? handleImport : handleRestore}
                  disabled={isConnecting || !input.trim()}
                  style={[styles.button, styles.buttonPrimary]}
                >
                  {isConnecting ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.buttonText}>Import</Text>
                  )}
                </Pressable>
              </View>
            </ScrollView>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: SPACING.xl + 24,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  close: {
    fontSize: 24,
    color: COLORS.textSecondary,
  },
  errorBox: {
    backgroundColor: COLORS.noDim,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.md,
  },
  errorText: {
    color: COLORS.no,
    fontSize: 13,
  },
  options: {
    gap: SPACING.sm,
  },
  option: {
    backgroundColor: COLORS.accent,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  optionSecondary: {
    backgroundColor: COLORS.surfaceHighlight,
  },
  optionPressed: {
    opacity: 0.9,
  },
  optionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  optionTextSecondary: {
    color: COLORS.text,
    fontWeight: '600',
    fontSize: 16,
  },
  form: {
    marginTop: SPACING.sm,
  },
  hint: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginBottom: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.surfaceHighlight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    color: COLORS.text,
    fontSize: 14,
    minHeight: 48,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  button: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: COLORS.accent,
  },
  buttonSecondary: {
    backgroundColor: COLORS.surfaceHighlight,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  buttonSecondaryText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.9,
  },
  mnemonicBox: {
    marginTop: SPACING.sm,
  },
  warning: {
    color: COLORS.warning,
    fontSize: 13,
    marginBottom: SPACING.md,
  },
  mnemonic: {
    backgroundColor: COLORS.surfaceHighlight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    color: COLORS.text,
    fontSize: 14,
    fontFamily: 'monospace',
    marginBottom: SPACING.lg,
  },
});
