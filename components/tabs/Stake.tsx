import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const POOLS = [
  { id: 'eth', name: 'Ethereum', symbol: 'ETH', apy: '4.2', tvl: '24.3B', color: '#627EEA', risk: 'Low' },
  { id: 'matic', name: 'Polygon', symbol: 'MATIC', apy: '8.7', tvl: '1.2B', color: '#8247E5', risk: 'Low' },
  { id: 'arb', name: 'Arbitrum', symbol: 'ARB', apy: '12.4', tvl: '890M', color: '#28A0F0', risk: 'Medium' },
  { id: 'lp', name: 'ETH-USDC LP', symbol: 'LP', apy: '24.1', tvl: '340M', color: '#6C63FF', risk: 'Medium' },
  { id: 'yld', name: 'Yield Vault', symbol: 'YLD', apy: '48.6', tvl: '120M', color: '#FF9F0A', risk: 'High' },
];

const RISK_COLOR: Record<string, string> = {
  Low: '#00E676',
  Medium: '#FFB300',
  High: '#FF5252',
};

const Stake: React.FC = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<'All' | 'Low' | 'Medium' | 'High'>('All');

  const filtered = POOLS.filter((p) => filter === 'All' || p.risk === filter);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Stake & Earn</Text>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Staked</Text>
          <Text style={styles.summaryValue}>$0.00</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Earned</Text>
          <Text style={[styles.summaryValue, { color: '#00E676' }]}>$0.00</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Avg APY</Text>
          <Text style={[styles.summaryValue, { color: '#6C63FF' }]}>—</Text>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {(['All', 'Low', 'Medium', 'High'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterPill, filter === f && styles.filterPillActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Pools */}
      <Text style={styles.sectionLabel}>Available Pools</Text>
      {filtered.map((pool) => (
        <TouchableOpacity
          key={pool.id}
          style={[styles.poolCard, selected === pool.id && styles.poolCardSelected]}
          onPress={() => setSelected(selected === pool.id ? null : pool.id)}
          activeOpacity={0.8}
        >
          <View style={styles.poolTop}>
            <View style={[styles.poolIcon, { backgroundColor: pool.color + '22' }]}>
              <Text style={[styles.poolIconText, { color: pool.color }]}>
                {pool.symbol.slice(0, 2)}
              </Text>
            </View>
            <View style={styles.poolInfo}>
              <Text style={styles.poolName}>{pool.name}</Text>
              <View style={styles.poolMeta}>
                <Text style={[styles.riskBadge, { color: RISK_COLOR[pool.risk] }]}>
                  ● {pool.risk}
                </Text>
                <Text style={styles.tvlText}>TVL ${pool.tvl}</Text>
              </View>
            </View>
            <View style={styles.apyBox}>
              <Text style={styles.apyValue}>{pool.apy}%</Text>
              <Text style={styles.apyLabel}>APY</Text>
            </View>
          </View>

          {selected === pool.id && (
            <View style={styles.poolExpanded}>
              <View style={styles.expandedRow}>
                <Text style={styles.expandedLabel}>Your stake</Text>
                <Text style={styles.expandedValue}>0 {pool.symbol}</Text>
              </View>
              <View style={styles.expandedRow}>
                <Text style={styles.expandedLabel}>Rewards</Text>
                <Text style={[styles.expandedValue, { color: '#00E676' }]}>0.000</Text>
              </View>
              <View style={styles.poolActions}>
                <TouchableOpacity style={styles.stakeBtn}>
                  <Text style={styles.stakeBtnText}>Stake</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.stakeBtn, styles.unstakeBtn]}>
                  <Text style={[styles.stakeBtnText, { color: '#FF5252' }]}>Unstake</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.stakeBtn, styles.claimBtn]}>
                  <Text style={[styles.stakeBtnText, { color: '#00E676' }]}>Claim</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#0A0A0F' },
  content: { padding: 20, paddingBottom: 120 },
  title: { fontSize: 24, color: '#FFF', fontWeight: '700', marginBottom: 20 },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  summaryCard: {
    flex: 1,
    backgroundColor: '#12121A',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  summaryLabel: { color: '#8B8BA7', fontSize: 11, marginBottom: 4 },
  summaryValue: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#12121A',
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  filterPillActive: { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
  filterText: { color: '#8B8BA7', fontSize: 13 },
  filterTextActive: { color: '#FFF', fontWeight: '700' },
  sectionLabel: { color: '#8B8BA7', fontSize: 12, fontWeight: '600', marginBottom: 12, letterSpacing: 1 },
  poolCard: {
    backgroundColor: '#12121A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  poolCardSelected: { borderColor: '#6C63FF' },
  poolTop: { flexDirection: 'row', alignItems: 'center' },
  poolIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  poolIconText: { fontWeight: '700', fontSize: 14 },
  poolInfo: { flex: 1 },
  poolName: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  poolMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 3 },
  riskBadge: { fontSize: 12, fontWeight: '600' },
  tvlText: { color: '#8B8BA7', fontSize: 12 },
  apyBox: { alignItems: 'flex-end' },
  apyValue: { color: '#00E676', fontWeight: '700', fontSize: 20 },
  apyLabel: { color: '#8B8BA7', fontSize: 11 },
  poolExpanded: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2A2A3A',
    gap: 10,
  },
  expandedRow: { flexDirection: 'row', justifyContent: 'space-between' },
  expandedLabel: { color: '#8B8BA7', fontSize: 13 },
  expandedValue: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  poolActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  stakeBtn: {
    flex: 1,
    backgroundColor: '#6C63FF',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  unstakeBtn: { backgroundColor: '#2C1010' },
  claimBtn: { backgroundColor: '#0A2C1A' },
  stakeBtnText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
});

export default Stake;
