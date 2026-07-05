import { Transaction, TransactionType } from '../domain/Transaction';
import { Money } from '../domain/Money';

export type CreateTransactionInput = {
  accountId: string;
  amount: Money;
  type: TransactionType;
  description?: string;
  categoryId?: string;
  date?: string;
};

export interface TransactionRepository {
  getAll(): Promise<Transaction[]>;
  getById(id: string): Promise<Transaction | null>;
  create(input: CreateTransactionInput): Promise<Transaction>;
  delete(id: string): Promise<boolean>;
}
