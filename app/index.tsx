import React, { useEffect } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { VaultProvider, useVault } from '../contexts/VaultContext';
import Calculator from '../components/Calculator';
import Dashboard from '../components/Dashboard';
import OnboardEquation from '../components/OnboardEquation';

const AppContent: React.FC = () => {
  const { isUnlocked, isFirstLaunch, lock } = useVault();

  // Auto-lock when app goes to background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' && isUnlocked) {
        lock();
      }
    });
    return () => sub.remove();
  }, [isUnlocked, lock]);

  if (isFirstLaunch) {
    return <OnboardEquation />;
  }

  if (!isUnlocked) {
    return <Calculator mode="fullscreen" />;
  }

  return <Dashboard />;
};

export default function HomeScreen() {
  return (
    <VaultProvider>
      <View style={styles.root}>
        <AppContent />
      </View>
    </VaultProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
});
