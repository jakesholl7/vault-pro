import React, { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import * as SecureStore from '../utils/secureStorage';
import { networks, defaultNetwork } from '../config/networks';

type DashboardTab = 'portfolio' | 'trade' | 'stake' | 'gamefi';

interface VaultContextType {
  // Lock state
  isUnlocked: boolean;
  isFirstLaunch: boolean;
  unlockEquation: string | null;

  // Calculator sheet (pull-up when unlocked)
  isCalcSheetOpen: boolean;
  openCalcSheet: () => void;
  closeCalcSheet: () => void;

  // Actions
  setUnlockEquation: (eq: string) => Promise<void>;
  tryUnlock: (expression: string) => boolean;
  lock: () => void;

  // Dashboard
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;

  // Network
  currentNetwork: string;
  setNetwork: (network: string) => void;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export const useVault = () => {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used within VaultProvider');
  return ctx;
};

export const VaultProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isFirstLaunch, setIsFirstLaunch] = useState(true);
  const [unlockEquation, setUnlockEquationState] = useState<string | null>(null);
  const [isCalcSheetOpen, setIsCalcSheetOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>('portfolio');
  const [currentNetwork, setCurrentNetwork] = useState(defaultNetwork);

  useEffect(() => {
    SecureStore.getItemAsync('unlockEquation').then((eq) => {
      if (eq) {
        setUnlockEquationState(eq);
        setIsFirstLaunch(false);
      }
    });
  }, []);

  const setUnlockEquation = useCallback(async (eq: string) => {
    await SecureStore.setItemAsync('unlockEquation', eq);
    setUnlockEquationState(eq);
    setIsFirstLaunch(false);
    setIsUnlocked(true);
  }, []);

  const tryUnlock = useCallback(
    (expression: string): boolean => {
      if (!unlockEquation) return false;
      if (expression.trim() === unlockEquation.trim()) {
        setIsUnlocked(true);
        return true;
      }
      return false;
    },
    [unlockEquation]
  );

  const lock = useCallback(() => {
    setIsUnlocked(false);
    setIsCalcSheetOpen(false);
    setActiveTab('portfolio');
  }, []);

  return (
    <VaultContext.Provider
      value={{
        isUnlocked,
        isFirstLaunch,
        unlockEquation,
        isCalcSheetOpen,
        openCalcSheet: () => setIsCalcSheetOpen(true),
        closeCalcSheet: () => setIsCalcSheetOpen(false),
        setUnlockEquation,
        tryUnlock,
        lock,
        activeTab,
        setActiveTab,
        currentNetwork,
        setNetwork: setCurrentNetwork,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
};
