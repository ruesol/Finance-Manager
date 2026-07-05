import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from '../domain/Transaction';
import { Money } from '../domain/Money';
import {
  TransactionRepository,
  CreateTransactionInput,
} from '../ports/TransactionRepository';

const KEY = '@fm_transactions';

function genId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function deserialize(raw: any): Transaction {
  return {
    ...raw,
    amount: Money.fromJSON(raw.amount),
  };
}

export class AsyncStorageTransactionRepository implements TransactionRepository {
  private async load(): Promise<Transaction[]> {
    const json = await AsyncStorage.getItem(KEY);
    if (!json) return [];
    const raw: any[] = JSON.parse(json);
    return raw.map(deserialize);
  }

  private async save(transactions: Transaction[]): Promise<void> {
    await AsyncStorage.setItem(KEY, JSON.stringify(transactions));
  }

  async getAll(): Promise<Transaction[]> {
    const all = await this.load();
    return all.sort((a, b) => b.date.localeCompare(a.date));
  }

  async getById(id: string): Promise<Transaction | null> {
    const all = await this.load();
    return all.find(t => t.id === id) ?? null;
  }

  async create(input: CreateTransactionInput): Promise<Transaction> {
    const all = await this.load();
    const now = new Date().toISOString();
    const tx: Transaction = {
      id: genId(),
      accountId: input.accountId,
      amount: input.amount,
      type: input.type,
      description: input.description,
      categoryId: input.categoryId,
      date: input.date ?? now,
      createdAt: now,
      updatedAt: now,
    };
    await this.save([...all, tx]);
    return tx;
  }

  async delete(id: string): Promise<boolean> {
    const all = await this.load();
    const next = all.filter(t => t.id !== id);
    if (next.length === all.length) return false;
    await this.save(next);
    return true;
  }
}
