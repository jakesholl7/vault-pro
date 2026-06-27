import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useVault } from '../contexts/VaultContext';
import Calculator from './Calculator';
import Portfolio from './tabs/Portfolio';
import Trade from './tabs/Trade';
import Stake from './tabs/Stake';
import GameFi from './tabs/GameFi';

const TABS = [
  { id: 'portfolio', label: 'Wallet', icon: '◈' },
  { id: 'trade', label: 'Trade', icon: '⇄' },
  { id: 'stake', label: 'Stake', icon: '◎' },
  { id: 'gamefi', label: 'GameFi', icon: '◉' },
] as const;

const Dashboard: React.FC = () => {
  const { activeTab, setActiveTab, isCalcSheetOpen, openCalcSheet, closeCalcSheet } = useVault();

  const renderTab = () => {
    switch (activeTab) {
      case 'portfolio': return <Portfolio />;
      case 'trade': return <Trade />;
      case 'stake': return <Stake />;
      case 'gamefi': return <GameFi />;
    }
  };

  return (
    <View style={styles.container}>
      {/* Content */}
      <View style={styles.content}>{renderTab()}</View>

      {/* Bottom nav */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabIcon, active && styles.tabIconActive]}>
                {tab.icon}
              </Text>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
              {active && <View style={styles.activeBar} />}
            </TouchableOpacity>
          );
        })}

        {/* Calculator pull trigger */}
        <TouchableOpacity style={styles.calcTrigger} onPress={openCalcSheet} activeOpacity={0.8}>
          <Text style={styles.calcTriggerIcon}>⊞</Text>
        </TouchableOpacity>
      </View>

      {/* Scrim behind sheet */}
      {isCalcSheetOpen && (
        <TouchableOpacity
          style={styles.scrim}
          activeOpacity={1}
          onPress={closeCalcSheet}
        />
      )}

      {/* Pull-up calc sheet */}
      {isCalcSheetOpen && <Calculator mode="sheet" />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#12121A',
    borderTopWidth: 1,
    borderTopColor: '#2A2A3A',
    paddingBottom: 28,
    paddingTop: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    position: 'relative',
  },
  tabIcon: {
    fontSize: 22,
    color: '#555',
    marginBottom: 3,
  },
  tabIconActive: { color: '#6C63FF' },
  tabLabel: { fontSize: 10, color: '#555', fontWeight: '500' },
  tabLabelActive: { color: '#6C63FF', fontWeight: '700' },
  activeBar: {
    position: 'absolute',
    top: -10,
    width: 24,
    height: 2,
    backgroundColor: '#6C63FF',
    borderRadius: 1,
  },
  calcTrigger: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E1E3F',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6C63FF55',
    marginLeft: 4,
  },
  calcTriggerIcon: { fontSize: 20, color: '#6C63FF' },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
});

export default Dashboard;
