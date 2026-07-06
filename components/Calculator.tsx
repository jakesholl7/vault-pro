import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { useVault } from '../contexts/VaultContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.72;

interface CalculatorProps {
  mode: 'fullscreen' | 'sheet';
}

const BUTTONS = [
  ['AC', '+/-', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
];

const OPERATORS = ['÷', '×', '−', '+', '='];
const FUNCTIONS = ['AC', '+/-', '%'];

function evaluate(expr: string): string {
  try {
    const normalized = expr
      .replace(/÷/g, '/')
      .replace(/×/g, '*')
      .replace(/−/g, '-');
    // eslint-disable-next-line no-new-func
    const result = Function('"use strict"; return (' + normalized + ')')();
    if (!isFinite(result)) return 'Error';
    const rounded = parseFloat(result.toFixed(10));
    return String(rounded);
  } catch {
    return 'Error';
  }
}

const Calculator: React.FC<CalculatorProps> = ({ mode }) => {
  const { tryUnlock, closeCalcSheet, lock, isUnlocked } = useVault();
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);

  // Sheet drag
  const translateY = useRef(new Animated.Value(0)).current;
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => mode === 'sheet' && g.dy > 8,
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 120) {
          Animated.timing(translateY, {
            toValue: SHEET_HEIGHT,
            duration: 250,
            useNativeDriver: true,
          }).start(() => {
            translateY.setValue(0);
            closeCalcSheet();
          });
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const handlePress = (value: string) => {
    if (value === 'AC') {
      setDisplay('0');
      setExpression('');
      setJustEvaluated(false);
      return;
    }

    if (value === '+/-') {
      setDisplay((d) => (d.startsWith('-') ? d.slice(1) : '-' + d));
      return;
    }

    if (value === '%') {
      const num = parseFloat(display);
      setDisplay(String(num / 100));
      return;
    }

    if (value === '=') {
      const full = expression + display;

      // Check unlock equation first
      if (!isUnlocked && tryUnlock(full)) {
        Vibration.vibrate(50);
        return;
      }

      const result = evaluate(full);
      setDisplay(result);
      setExpression('');
      setJustEvaluated(true);
      return;
    }

    if (OPERATORS.includes(value)) {
      setExpression(expression + display + value);
      setDisplay('0');
      setJustEvaluated(false);
      return;
    }

    // Number or decimal
    if (justEvaluated) {
      setExpression('');
      setDisplay(value === '.' ? '0.' : value);
      setJustEvaluated(false);
      return;
    }

    if (value === '.' && display.includes('.')) return;

    const newDisplay = display === '0' && value !== '.' ? value : display + value;
    const capped = newDisplay.length > 12 ? newDisplay.slice(0, 12) : newDisplay;
    setDisplay(capped);
  };

  const displayFontSize = display.length > 9 ? 36 : display.length > 6 ? 48 : 64;

  const inner = (
    <View style={mode === 'sheet' ? styles.sheetInner : styles.fullInner}>
      {mode === 'sheet' && (
        <View {...panResponder.panHandlers} style={styles.dragArea}>
          <View style={styles.dragHandle} />
        </View>
      )}

      {/* Display */}
      <View style={styles.display}>
        {expression ? (
          <Text style={styles.expressionText} numberOfLines={1}>
            {expression}
          </Text>
        ) : null}
        <Text style={[styles.displayText, { fontSize: displayFontSize }]} numberOfLines={1} adjustsFontSizeToFit>
          {display}
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.grid}>
        {BUTTONS.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((btn) => {
              const isOperator = OPERATORS.includes(btn);
              const isFunction = FUNCTIONS.includes(btn);
              const isWide = btn === '0';
              return (
                <TouchableOpacity
                  key={btn}
                  onPress={() => handlePress(btn)}
                  activeOpacity={0.7}
                  style={[
                    styles.btn,
                    isWide && styles.btnWide,
                    isOperator && styles.btnOperator,
                    isFunction && styles.btnFunction,
                  ]}
                >
                  <Text
                    style={[
                      styles.btnText,
                      isFunction && styles.btnTextFunction,
                    ]}
                  >
                    {btn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {/* Lock button — only visible in sheet mode when unlocked */}
      {mode === 'sheet' && (
        <TouchableOpacity style={styles.lockBtn} onPress={lock}>
          <Text style={styles.lockText}>🔒  Lock Vault</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (mode === 'fullscreen') {
    return <View style={styles.fullscreen}>{inner}</View>;
  }

  return (
    <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
      {inner}
    </Animated.View>
  );
};

const BTN_SIZE = 76;

const styles = StyleSheet.create({
  fullscreen: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'flex-end',
  },
  fullInner: {
    paddingBottom: 28,
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    backgroundColor: '#1C1C1E',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 20,
  },
  sheetInner: {
    flex: 1,
  },
  dragArea: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#555',
    borderRadius: 2,
  },
  display: {
    paddingHorizontal: 28,
    paddingBottom: 12,
    alignItems: 'flex-end',
    minHeight: 100,
    justifyContent: 'flex-end',
  },
  expressionText: {
    fontSize: 20,
    color: '#8E8E93',
    marginBottom: 4,
  },
  displayText: {
    color: '#FFFFFF',
    fontWeight: '200',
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
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
    backgroundColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnWide: {
    width: BTN_SIZE * 2 + 12,
    alignItems: 'flex-start',
    paddingLeft: 28,
  },
  btnOperator: {
    backgroundColor: '#FF9F0A',
  },
  btnFunction: {
    backgroundColor: '#A5A5A5',
  },
  btnText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '400',
  },
  btnTextFunction: {
    color: '#000000',
  },
  lockBtn: {
    marginTop: 16,
    marginHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#2C2C2E',
    alignItems: 'center',
  },
  lockText: {
    color: '#FF453A',
    fontSize: 15,
    fontWeight: '600',
  },
});

export default Calculator;
