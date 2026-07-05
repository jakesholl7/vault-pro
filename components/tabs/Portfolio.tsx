import { ethers } from 'ethers';
import * as Clipboard from 'expo-clipboard';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useVault } from '../../contexts/VaultContext';
import { networks } from '../../config/networks';
import { getProvider, loadWallet } from '../../utils/wallet';
import ReceiveModal from '../ReceiveModal';
import SendModal from '../SendModal';

const CHAINS = Object.keys(networks);

const Portfolio: React.FC = () => {
  const { currentNetwork, setNetwork } = useVault();
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState('0');
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sendVisible, setSendVisible] = useState(false);
  const [receiveVisible, setReceiveVisible] = useState(false);

  const net = networks[currentNetwork];

  const loadBalance = useCallback(
    async (addr: string) => {
      try {
        const provider = getProvider(currentNetwork);
        const bal = await provider.getBalance(addr);
        setBalance(parseFloat(ethers.formatEther(bal)).toFixed(6));
      } catch {
        setBalance('—');
      }
    },
    [currentNetwork]
  );

  const initWallet = useCallback(async () => {
    try {
      const wallet = await loadWallet();
      setAddress(wallet.address);
      await loadBalance(wallet.address);
    } catch {
      Alert.alert('Error', 'Failed to load wallet');
    }
  }, [loadBalance]);

  useEffect(() => {
    initWallet();
  }, [initWallet]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadBalance(address);
    setRefreshing(false);
  }, [address, loadBalance]);

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '—';

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#6C63FF"
        />
      }
    >
      {/* Balance card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Total Balance</Text>
        <Text style={styles.balanceValue}>
          {balance} <Text style={styles.balanceCurrency}>{net.nativeCurrency}</Text>
        </Text>
        <Text style={styles.network}>{net.name}</Text>
      </View>

      {/* Address */}
      <View style={styles.addressRow}>
        <Text style={styles.addressText}>{shortAddress}</Text>
        <TouchableOpacity
          style={styles.copyBtn}
          onPress={async () => {
            await Clipboard.setStringAsync(address);
            setCopied(true);
          }}
        >
          <Text style={styles.copyText}>{copied ? 'Copied!' : 'Copy'}</Text>
        </TouchableOpacity>
      </View>

      {/* Chain selector */}
      <Text style={styles.sectionLabel}>Network</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chainRow}>
        {CHAINS.map((chain) => (
          <TouchableOpacity
            key={chain}
            style={[
              styles.chainPill,
              currentNetwork === chain && styles.chainPillActive,
            ]}
            onPress={() => setNetwork(chain)}
          >
            <Text
              style={[
                styles.chainPillText,
                currentNetwork === chain && styles.chainPillTextActive,
              ]}
            >
              {networks[chain].name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Action buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => setSendVisible(true)}
          testID="action-send"
        >
          <Text style={styles.actionIcon}>↑</Text>
          <Text style={styles.actionLabel}>Send</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => setReceiveVisible(true)}
          testID="action-receive"
        >
          <Text style={styles.actionIcon}>↓</Text>
          <Text style={styles.actionLabel}>Receive</Text>
        </TouchableOpacity>
        {(['Buy', 'Sell'] as const).map((action) => (
          <TouchableOpacity key={action} style={[styles.actionBtn, styles.actionBtnDisabled]} disabled>
            <Text style={styles.actionIcon}>{action === 'Buy' ? '+' : '−'}</Text>
            <Text style={styles.actionLabel}>{action}</Text>
            <Text style={styles.soonBadge}>soon</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Assets */}
      <Text style={styles.sectionLabel}>Assets</Text>
      <View style={styles.assetCard}>
        <View style={styles.assetIcon}>
          <Text style={styles.assetIconText}>
            {net.nativeCurrency.slice(0, 1)}
          </Text>
        </View>
        <View style={styles.assetInfo}>
          <Text style={styles.assetName}>{net.nativeCurrency}</Text>
          <Text style={styles.assetSubtitle}>{net.name}</Text>
        </View>
        <View style={styles.assetBalance}>
          <Text style={styles.assetBalanceValue}>{balance}</Text>
          <Text style={styles.assetBalanceUSD}>Native</Text>
        </View>
      </View>

      <View style={[styles.assetCard, { opacity: 0.4 }]}>
        <View style={[styles.assetIcon, { backgroundColor: '#1C3D5A' }]}>
          <Text style={styles.assetIconText}>U</Text>
        </View>
        <View style={styles.assetInfo}>
          <Text style={styles.assetName}>USDC</Text>
          <Text style={styles.assetSubtitle}>Coming soon</Text>
        </View>
        <View style={styles.assetBalance}>
          <Text style={styles.assetBalanceValue}>—</Text>
        </View>
      </View>

      <SendModal
        visible={sendVisible}
        onClose={() => setSendVisible(false)}
        onSent={() => loadBalance(address)}
      />
      <ReceiveModal
        visible={receiveVisible}
        address={address}
        onClose={() => setReceiveVisible(false)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#0A0A0F' },
  content: { padding: 20, paddingBottom: 120 },
  balanceCard: {
    backgroundColor: '#12121A',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  balanceLabel: { fontSize: 13, color: '#8B8BA7', marginBottom: 8 },
  balanceValue: { fontSize: 44, color: '#FFF', fontWeight: '700' },
  balanceCurrency: { fontSize: 22, color: '#6C63FF', fontWeight: '400' },
  network: { fontSize: 13, color: '#6C63FF', marginTop: 8 },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#12121A',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  addressText: { color: '#8B8BA7', fontSize: 13, fontFamily: 'monospace' },
  copyBtn: {
    backgroundColor: '#1E1E2E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  copyText: { color: '#6C63FF', fontSize: 12, fontWeight: '600' },
  sectionLabel: { color: '#8B8BA7', fontSize: 12, fontWeight: '600', marginBottom: 10, letterSpacing: 1 },
  chainRow: { marginBottom: 20 },
  chainPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#12121A',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  chainPillActive: { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
  chainPillText: { color: '#8B8BA7', fontSize: 13 },
  chainPillTextActive: { color: '#FFF', fontWeight: '600' },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionBtn: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#12121A',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  actionBtnDisabled: { opacity: 0.4 },
  actionIcon: { fontSize: 22, color: '#6C63FF', fontWeight: '700', marginBottom: 4 },
  actionLabel: { fontSize: 12, color: '#8B8BA7' },
  soonBadge: { fontSize: 9, color: '#6C63FF', marginTop: 2 },
  assetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#12121A',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  assetIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E1E3F',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  assetIconText: { color: '#6C63FF', fontWeight: '700', fontSize: 16 },
  assetInfo: { flex: 1 },
  assetName: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  assetSubtitle: { color: '#8B8BA7', fontSize: 12, marginTop: 2 },
  assetBalance: { alignItems: 'flex-end' },
  assetBalanceValue: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  assetBalanceUSD: { color: '#8B8BA7', fontSize: 12, marginTop: 2 },
});

export default Portfolio;
