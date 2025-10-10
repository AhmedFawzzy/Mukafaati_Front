import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { balanceApi, handleApiError } from '@/services/api';

interface BalanceContextType {
  balance: number;
  updateBalance: (newBalance: number) => void;
  spendBalance: (amount: number) => boolean;
  refreshBalance: () => Promise<void>;
  loading: boolean;
}

const BalanceContext = createContext<BalanceContextType | undefined>(undefined);

export const useBalance = () => {
  const context = useContext(BalanceContext);
  if (context === undefined) {
    throw new Error('useBalance must be used within a BalanceProvider');
  }
  return context;
};

interface BalanceProviderProps {
  children: ReactNode;
}

export const BalanceProvider = ({ children }: BalanceProviderProps) => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(255); // Initial balance in points
  const [loading, setLoading] = useState(false);

  // Load balance from API when user changes
  useEffect(() => {
    const loadBalance = async () => {
      console.log('BalanceContext: Loading balance for user:', user);
      
      if (!user?.childId) {
        console.log('BalanceContext: No childId found, skipping balance load');
        return;
      }

      try {
        setLoading(true);
        console.log('BalanceContext: Loading balance for childId:', user.childId);
        const balanceData = await balanceApi.getChildBalance(user.childId);
        console.log('BalanceContext: Balance data received:', balanceData);
        setBalance(balanceData.currentBalance);
      } catch (error) {
        console.error('Failed to load balance:', error);
        // Keep the default balance if API fails
      } finally {
        setLoading(false);
      }
    };

    loadBalance();
  }, [user?.childId]);

  const updateBalance = (newBalance: number) => {
    setBalance(newBalance);
  };

  const spendBalance = (amount: number) => {
    if (balance >= amount) {
      setBalance(prev => prev - amount);
      return true;
    }
    return false;
  };

  const refreshBalance = async () => {
    if (!user?.childId) {
      return;
    }

    try {
      setLoading(true);
      const balanceData = await balanceApi.getChildBalance(user.childId);
      setBalance(balanceData.currentBalance);
    } catch (error) {
      console.error('Failed to refresh balance:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value: BalanceContextType = {
    balance,
    updateBalance,
    spendBalance,
    refreshBalance,
    loading,
  };

  return (
    <BalanceContext.Provider value={value}>
      {children}
    </BalanceContext.Provider>
  );
};
