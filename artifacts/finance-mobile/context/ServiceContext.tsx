import React, { createContext, useContext, ReactNode } from 'react';
import { AsyncStorageTransactionRepository } from '../adapters/AsyncStorageTransactionRepository';
import { AsyncStorageAccountRepository } from '../adapters/AsyncStorageAccountRepository';
import type { TransactionRepository } from '../ports/TransactionRepository';
import type { AccountRepository } from '../ports/AccountRepository';

interface ServiceContextType {
  transactionRepository: TransactionRepository;
  accountRepository: AccountRepository;
}

const transactionRepository = new AsyncStorageTransactionRepository();
const accountRepository = new AsyncStorageAccountRepository();

const ServiceContext = createContext<ServiceContextType>({
  transactionRepository,
  accountRepository,
});

export const ServiceProvider = ({ children }: { children: ReactNode }) => (
  <ServiceContext.Provider value={{ transactionRepository, accountRepository }}>
    {children}
  </ServiceContext.Provider>
);

export const useServices = () => useContext(ServiceContext);
