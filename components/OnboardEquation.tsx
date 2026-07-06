import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { useVault } from '../contexts/VaultContext';

const BUTTONS = [
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '−'],
  ['0', '.', '⌫', '+'],
  ['AC', 'SET'],
];

const OnboardEquation: React.FC = () => {
  const { setUnlockEquation } = useVault();
  const [equation, setEquation] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const active = confirming ? confirm : equation;
  const setActive = confirming
    ? (v: string) => setConfirm(v)
    : (v: string) => setEquation(v);

  const handlePress = (val: string) => {
    setError('');
    if (val === 'AC') {
      setActive('');
      return;
    }
    if (val === '⌫') {
      setActive(active.slice(0, -1));
      return;
    }
    if (val === 'SET') {
      if (!active || active.length < 3) {
        setError('Enter at least 3 characters');
        Vibration.vibrate(200);
        return;
      }
      if (!confirming) {
        setConfirming(true);
        return;
      }
      // Confirming step
      if (confirm !== equation) {
        setError("Equations don't match — try again");
        Vibration.vibrate(200);
        setConfirm('');
        return;
      }
      setUnlockEquation(equation);
      return;
    }
    setActive(active + val);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>VAULT³</Text>
        <Text style={styles.subtitle}>
          {confirming
            ? 'Confirm your secret equation'
            : 'Set your secret unlock equation'}
        </Text>
        <Text style={styles.hint}>
          {confirming
            ? 'Enter it exactly the same way'
            : 'Example: 1234+5678  or  99×3  — you choose'}
        </Text>
      </View>

      <View style={styles.display}>
        <Text style={styles.equationLabel}>
          {confirming ? 'Confirm' : 'Equation'}
        </Text>
        <Text style={styles.equationText} numberOfLines={1}>
          {active || '—'}
        </Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      <View style={styles.grid}>
        {BUTTONS.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((btn) => {
              const isAction = btn === 'SET' || btn === 'AC';
              const isSet = btn === 'SET';
              return (
                <TouchableOpacity
                  key={btn}
                  onPress={() => handlePress(btn)}
                  activeOpacity={0.7}
                  style={[
                    styles.btn,
                    isAction && styles.btnAction,
                    isSet && styles.btnSet,
                    btn === 'SET' && styles.btnWide,
                  ]}
                >
                  <Text style={[styles.btnText, isSet && styles.btnTextSet]}>
                    {isSet ? (confirming ? 'CONFIRM' : 'SET KEY') : btn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

const BTN = 76;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'flex-end',
    paddingBottom: 28,
  },
  header: {
    paddingHorizontal: 28,
    paddingBottom: 32,
    alignItems: 'center',
  },
  logo: {
    fontSize: 32,
    fontWeight: '700',
    color: '#6C63FF',
    letterSpacing: 4,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  hint: {
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
  },
  display: {
    paddingHorizontal: 28,
    paddingBottom: 20,
    alignItems: 'flex-end',
    minHeight: 80,
    justifyContent: 'flex-end',
  },
  equationLabel: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 4,
    alignSelf: 'flex-start',
  },
  equationText: {
    fontSize: 40,
    color: '#6C63FF',
    fontWeight: '200',
    letterSpacing: 2,
    width: '100%',
    textAlign: 'right',
  },
  error: {
    fontSize: 13,
    color: '#FF453A',
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  grid: {
    paddingHorizontal: 16,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  btn: {
    width: BTN,
    height: BTN,
    borderRadius: BTN / 2,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnAction: {
    backgroundColor: '#A5A5A5',
  },
  btnSet: {
    backgroundColor: '#6C63FF',
  },
  btnWide: {
    flex: 1,
    borderRadius: BTN / 2,
    width: undefined,
  },
  btnText: {
    fontSize: 22,
    color: '#FFF',
    fontWeight: '400',
  },
  btnTextSet: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
});

export default OnboardEquation;
