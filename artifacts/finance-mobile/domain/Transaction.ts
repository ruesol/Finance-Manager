import { Money } from './Money';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  accountId: string;
  amount: Money;
  type: TransactionType;
  description?: string;
  categoryId?: string;
  date: string; // ISO string
  createdAt: string;
  updatedAt: string;
}
