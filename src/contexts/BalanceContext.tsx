import { createContext, useContext, useState, ReactNode } from 'react';

interface BalanceContextType {
  balance: number;
  updateBalance: (newBalance: number) => void;
  spendBalance: (amount: number) => boolean;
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
  const [balance, setBalance] = useState(150); // Initial balance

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

  const value: BalanceContextType = {
    balance,
    updateBalance,
    spendBalance,
  };

  return (
    <BalanceContext.Provider value={value}>
      {children}
    </BalanceContext.Provider>
  );
};
