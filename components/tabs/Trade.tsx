import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const TOKENS = ['ETH', 'USDC', 'USDT', 'WBTC', 'MATIC', 'ARB'];

const Trade: React.FC = () => {
  const [fromToken, setFromToken] = useState('ETH');
  const [toToken, setToToken] = useState('USDC');
  const [amount, setAmount] = useState('');
  const [slippage, setSlippage] = useState('0.5');
  const [selectingFor, setSelectingFor] = useState<'from' | 'to' | null>(null);

  const swap = () => {
    const tmp = fromToken;
    setFromToken(toToken);
    setToToken(tmp);
  };

  const estimatedOut = amount && !isNaN(parseFloat(amount))
    ? (parseFloat(amount) * 1832.44).toFixed(2)
    : '—';

  if (selectingFor) {
    return (
      <View style={styles.container}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Select Token</Text>
          <TouchableOpacity onPress={() => setSelectingFor(null)}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>
        </View>
        {TOKENS.map((tok) => (
          <TouchableOpacity
            key={tok}
            style={styles.tokenRow}
            onPress={() => {
              if (selectingFor === 'from') setFromToken(tok);
              else setToToken(tok);
              setSelectingFor(null);
            }}
          >
            <View style={styles.tokenIcon}>
              <Text style={styles.tokenIconText}>{tok.slice(0, 1)}</Text>
            </View>
            <Text style={styles.tokenName}>{tok}</Text>
            {(selectingFor === 'from' ? fromToken : toToken) === tok && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Swap</Text>

      {/* From */}
      <View style={styles.swapCard}>
        <Text style={styles.swapLabel}>From</Text>
        <View style={styles.swapRow}>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor="#555"
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
          <TouchableOpacity
            style={styles.tokenPill}
            onPress={() => setSelectingFor('from')}
          >
            <Text style={styles.tokenPillText}>{fromToken}</Text>
            <Text style={styles.chevron}> ▾</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.usdValue}>≈ ${estimatedOut} USD</Text>
      </View>

      {/* Swap arrow */}
      <TouchableOpacity style={styles.swapArrow} onPress={swap}>
        <Text style={styles.swapArrowText}>⇅</Text>
      </TouchableOpacity>

      {/* To */}
      <View style={styles.swapCard}>
        <Text style={styles.swapLabel}>To</Text>
        <View style={styles.swapRow}>
          <Text style={styles.estimatedOut}>{estimatedOut}</Text>
          <TouchableOpacity
            style={styles.tokenPill}
            onPress={() => setSelectingFor('to')}
          >
            <Text style={styles.tokenPillText}>{toToken}</Text>
            <Text style={styles.chevron}> ▾</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Slippage */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Slippage tolerance</Text>
          <View style={styles.slippageOptions}>
            {['0.1', '0.5', '1.0'].map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.slipPill, slippage === s && styles.slipPillActive]}
                onPress={() => setSlippage(s)}
              >
                <Text style={[styles.slipText, slippage === s && styles.slipTextActive]}>
                  {s}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Price impact</Text>
          <Text style={styles.infoValue}>{'< 0.1%'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Route</Text>
          <Text style={styles.infoValue}>{fromToken} → {toToken}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.swapBtn, !amount && styles.swapBtnDisabled]}
        disabled={!amount}
      >
        <Text style={styles.swapBtnText}>Swap {fromToken} → {toToken}</Text>
      </TouchableOpacity>

      {/* Recent */}
      <Text style={styles.sectionLabel}>Recent Trades</Text>
      <View style={[styles.swapCard, { opacity: 0.5 }]}>
        <Text style={styles.emptyText}>No recent trades</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#0A0A0F' },
  content: { padding: 20, paddingBottom: 120 },
  container: { flex: 1, backgroundColor: '#0A0A0F', padding: 20 },
  title: { fontSize: 24, color: '#FFF', fontWeight: '700', marginBottom: 20 },
  swapCard: {
    backgroundColor: '#12121A',
    borderRadius: 16,
    padding: 18,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  swapLabel: { color: '#8B8BA7', fontSize: 12, marginBottom: 10 },
  swapRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  amountInput: {
    flex: 1,
    fontSize: 32,
    color: '#FFF',
    fontWeight: '300',
  },
  estimatedOut: { flex: 1, fontSize: 32, color: '#FFF', fontWeight: '300' },
  usdValue: { color: '#8B8BA7', fontSize: 13, marginTop: 6 },
  tokenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E3F',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tokenPillText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  chevron: { color: '#8B8BA7', fontSize: 12 },
  swapArrow: {
    alignSelf: 'center',
    backgroundColor: '#6C63FF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
    zIndex: 1,
  },
  swapArrowText: { color: '#FFF', fontSize: 20, fontWeight: '700' },
  infoCard: {
    backgroundColor: '#12121A',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2A2A3A',
    gap: 12,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { color: '#8B8BA7', fontSize: 13 },
  infoValue: { color: '#FFF', fontSize: 13 },
  slippageOptions: { flexDirection: 'row', gap: 6 },
  slipPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#1E1E3F',
  },
  slipPillActive: { backgroundColor: '#6C63FF' },
  slipText: { color: '#8B8BA7', fontSize: 12 },
  slipTextActive: { color: '#FFF', fontWeight: '700' },
  swapBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginBottom: 24,
  },
  swapBtnDisabled: { opacity: 0.4 },
  swapBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  sectionLabel: { color: '#8B8BA7', fontSize: 12, fontWeight: '600', marginBottom: 10, letterSpacing: 1 },
  emptyText: { color: '#8B8BA7', textAlign: 'center', fontSize: 14 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  cancel: { color: '#6C63FF', fontSize: 15 },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A2E',
  },
  tokenIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1E1E3F',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  tokenIconText: { color: '#6C63FF', fontWeight: '700' },
  tokenName: { flex: 1, color: '#FFF', fontSize: 16, fontWeight: '600' },
  checkmark: { color: '#6C63FF', fontSize: 18, fontWeight: '700' },
});

export default Trade;
