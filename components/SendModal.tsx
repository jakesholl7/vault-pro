import { ethers } from 'ethers';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { networks } from '../config/networks';
import { useVault } from '../contexts/VaultContext';
import { getProvider, loadWallet } from '../utils/wallet';

const GAS_LIMIT = 21000n;

type Step = 'input' | 'review' | 'sending' | 'sent';

interface SendModalProps {
  visible: boolean;
  onClose: () => void;
  onSent?: () => void;
}

const SendModal: React.FC<SendModalProps> = ({ visible, onClose, onSent }) => {
  const { currentNetwork } = useVault();
  const net = networks[currentNetwork];

  const [step, setStep] = useState<Step>('input');
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [balanceWei, setBalanceWei] = useState<bigint | null>(null);
  const [feeWei, setFeeWei] = useState<bigint | null>(null);
  const [checking, setChecking] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [txConfirmed, setTxConfirmed] = useState(false);

  const reset = useCallback(() => {
    setStep('input');
    setTo('');
    setAmount('');
    setError('');
    setFeeWei(null);
    setTxHash('');
    setTxConfirmed(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    reset();
    (async () => {
      try {
        const wallet = await loadWallet();
        const provider = getProvider(currentNetwork);
        setBalanceWei(await provider.getBalance(wallet.address));
      } catch {
        setBalanceWei(null);
      }
    })();
  }, [visible, currentNetwork, reset]);

  const setMax = async () => {
    if (balanceWei === null) return;
    try {
      const provider = getProvider(currentNetwork);
      const feeData = await provider.getFeeData();
      const gasPrice = feeData.maxFeePerGas ?? feeData.gasPrice ?? 0n;
      // Leave 2x the fee as headroom so the tx can't fail on gas.
      const max = balanceWei - gasPrice * GAS_LIMIT * 2n;
      setAmount(max > 0n ? ethers.formatEther(max) : '0');
    } catch {
      setError('Could not fetch network fees');
    }
  };

  const goToReview = async () => {
    setError('');
    if (!ethers.isAddress(to)) {
      setError('Invalid recipient address');
      return;
    }
    let valueWei: bigint;
    try {
      valueWei = ethers.parseEther(amount);
    } catch {
      setError('Invalid amount');
      return;
    }
    if (valueWei <= 0n) {
      setError('Amount must be greater than zero');
      return;
    }
    setChecking(true);
    try {
      const provider = getProvider(currentNetwork);
      const feeData = await provider.getFeeData();
      const gasPrice = feeData.maxFeePerGas ?? feeData.gasPrice ?? 0n;
      const fee = gasPrice * GAS_LIMIT;
      if (balanceWei !== null && valueWei + fee > balanceWei) {
        setError('Insufficient balance to cover amount plus network fee');
        return;
      }
      setFeeWei(fee);
      setStep('review');
    } catch {
      setError('Could not reach the network. Try again.');
    } finally {
      setChecking(false);
    }
  };

  const confirmSend = async () => {
    setStep('sending');
    setError('');
    try {
      const provider = getProvider(currentNetwork);
      const wallet = (await loadWallet()).connect(provider);
      const tx = await wallet.sendTransaction({
        to,
        value: ethers.parseEther(amount),
        gasLimit: GAS_LIMIT,
      });
      setTxHash(tx.hash);
      setStep('sent');
      tx.wait()
        .then(() => {
          setTxConfirmed(true);
          onSent?.();
        })
        .catch(() => {});
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : '';
      setError(
        message.includes('insufficient funds')
          ? 'Insufficient funds for amount plus network fee'
          : 'Transaction failed to send. Try again.'
      );
      setStep('review');
    }
  };

  const shortHash = txHash ? `${txHash.slice(0, 10)}...${txHash.slice(-8)}` : '';

  const renderInput = () => (
    <>
      <Text style={styles.title}>Send {net.nativeCurrency}</Text>
      <Text style={styles.subtitle}>
        {balanceWei !== null
          ? `Balance: ${parseFloat(ethers.formatEther(balanceWei)).toFixed(6)} ${net.nativeCurrency}`
          : `on ${net.name}`}
      </Text>

      <Text style={styles.fieldLabel}>Recipient</Text>
      <TextInput
        style={styles.input}
        value={to}
        onChangeText={setTo}
        placeholder="0x..."
        placeholderTextColor="#555"
        autoCapitalize="none"
        autoCorrect={false}
        testID="send-recipient"
      />

      <Text style={styles.fieldLabel}>Amount</Text>
      <View style={styles.amountRow}>
        <TextInput
          style={[styles.input, styles.amountInput]}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.0"
          placeholderTextColor="#555"
          keyboardType="decimal-pad"
          testID="send-amount"
        />
        <TouchableOpacity style={styles.maxBtn} onPress={setMax}>
          <Text style={styles.maxBtnText}>MAX</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error} testID="send-error">{error}</Text> : null}

      <TouchableOpacity
        style={[styles.primaryBtn, checking && styles.btnDisabled]}
        onPress={goToReview}
        disabled={checking}
        testID="send-review-btn"
      >
        {checking ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.primaryBtnText}>Review</Text>
        )}
      </TouchableOpacity>
    </>
  );

  const renderReview = () => (
    <>
      <Text style={styles.title}>Confirm Send</Text>
      <Text style={styles.subtitle}>{net.name}</Text>

      <View style={styles.reviewCard}>
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>To</Text>
          <Text style={styles.reviewValue}>{`${to.slice(0, 8)}...${to.slice(-6)}`}</Text>
        </View>
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>Amount</Text>
          <Text style={styles.reviewValue}>
            {amount} {net.nativeCurrency}
          </Text>
        </View>
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>Est. network fee</Text>
          <Text style={styles.reviewValue}>
            {feeWei !== null
              ? `${parseFloat(ethers.formatEther(feeWei)).toFixed(8)} ${net.nativeCurrency}`
              : '—'}
          </Text>
        </View>
      </View>

      {error ? <Text style={styles.error} testID="send-error">{error}</Text> : null}

      <TouchableOpacity style={styles.primaryBtn} onPress={confirmSend} testID="send-confirm-btn">
        <Text style={styles.primaryBtnText}>Confirm & Send</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryBtn} onPress={() => setStep('input')}>
        <Text style={styles.secondaryBtnText}>Back</Text>
      </TouchableOpacity>
    </>
  );

  const renderSending = () => (
    <>
      <Text style={styles.title}>Sending…</Text>
      <ActivityIndicator color="#6C63FF" size="large" style={{ marginVertical: 30 }} />
      <Text style={styles.subtitle}>Broadcasting transaction to {net.name}</Text>
    </>
  );

  const renderSent = () => (
    <>
      <Text style={styles.title}>{txConfirmed ? '✓ Confirmed' : 'Transaction Sent'}</Text>
      <Text style={styles.subtitle}>
        {txConfirmed
          ? 'Your transaction is confirmed on-chain'
          : 'Waiting for network confirmation…'}
      </Text>
      <View style={styles.reviewCard}>
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>Tx hash</Text>
          <Text style={styles.reviewValue}>{shortHash}</Text>
        </View>
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>Status</Text>
          <Text style={[styles.reviewValue, { color: txConfirmed ? '#4CD97B' : '#E8B341' }]}>
            {txConfirmed ? 'Confirmed' : 'Pending'}
          </Text>
        </View>
      </View>
      <TouchableOpacity style={styles.primaryBtn} onPress={onClose}>
        <Text style={styles.primaryBtnText}>Done</Text>
      </TouchableOpacity>
    </>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity
          style={styles.backdropTouch}
          activeOpacity={1}
          onPress={step === 'sending' ? undefined : onClose}
        />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          {step === 'input' && renderInput()}
          {step === 'review' && renderReview()}
          {step === 'sending' && renderSending()}
          {step === 'sent' && renderSent()}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  backdropTouch: { flex: 1 },
  sheet: {
    backgroundColor: '#12121A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2A2A3A',
    marginBottom: 16,
  },
  title: { color: '#FFF', fontSize: 20, fontWeight: '700', marginBottom: 6 },
  subtitle: { color: '#8B8BA7', fontSize: 13, marginBottom: 20, textAlign: 'center' },
  fieldLabel: {
    color: '#8B8BA7',
    fontSize: 12,
    fontWeight: '600',
    alignSelf: 'flex-start',
    marginBottom: 6,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#0A0A0F',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A3A',
    color: '#FFF',
    padding: 14,
    fontSize: 14,
    width: '100%',
    marginBottom: 16,
  },
  amountRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  amountInput: { flex: 1, marginBottom: 0 },
  maxBtn: {
    marginLeft: 10,
    backgroundColor: '#1E1E3F',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#6C63FF55',
  },
  maxBtnText: { color: '#6C63FF', fontWeight: '700', fontSize: 12 },
  error: { color: '#FF6B6B', fontSize: 13, marginTop: 14, textAlign: 'center' },
  primaryBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  btnDisabled: { opacity: 0.6 },
  primaryBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  secondaryBtn: { paddingVertical: 12 },
  secondaryBtnText: { color: '#8B8BA7', fontSize: 14 },
  reviewCard: {
    backgroundColor: '#0A0A0F',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2A2A3A',
    width: '100%',
    padding: 16,
    marginTop: 6,
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  reviewLabel: { color: '#8B8BA7', fontSize: 13 },
  reviewValue: { color: '#FFF', fontSize: 13, fontFamily: 'monospace' },
});

export default SendModal;
