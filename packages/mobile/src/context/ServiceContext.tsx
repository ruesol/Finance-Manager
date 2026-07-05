import React, { createContext, useContext, ReactNode } from 'react';
import { SQLiteTransactionRepository } from '../adapters/SQLiteTransactionRepository';
import { SQLiteAccountRepository } from '../adapters/SQLiteAccountRepository';
import type { TransactionRepository } from '../ports/TransactionRepository';
import type { AccountRepository } from '../ports/AccountRepository';

interface ServiceContextType {
  transactionRepository: TransactionRepository;
  accountRepository: AccountRepository;
}

const ServiceContext = createContext<ServiceContextType | undefined>(undefined);

const transactionRepository = new SQLiteTransactionRepository();
const accountRepository = new SQLiteAccountRepository();

export const ServiceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ServiceContext.Provider value={{ transactionRepository, accountRepository }}>
      {children}
    </ServiceContext.Provider>
  );
};

export const useServices = () => {
  const context = useContext(ServiceContext);
  if (!context) {
    throw new Error('useServices must be used within ServiceProvider');
  }
  return context;
};
