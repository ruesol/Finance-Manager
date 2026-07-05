import AsyncStorage from '@react-native-async-storage/async-storage';
import { Account, AccountType } from '../domain/Account';
import { Money } from '../domain/Money';
import {
  AccountRepository,
  CreateAccountInput,
  UpdateAccountInput,
} from '../ports/AccountRepository';

const KEY = '@fm_accounts';

function genId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function deserialize(raw: any): Account {
  return {
    ...raw,
    balance: Money.fromJSON(raw.balance),
  };
}

export class AsyncStorageAccountRepository implements AccountRepository {
  private async load(): Promise<Account[]> {
    const json = await AsyncStorage.getItem(KEY);
    if (!json) return [];
    const raw: any[] = JSON.parse(json);
    return raw.map(deserialize);
  }

  private async save(accounts: Account[]): Promise<void> {
    await AsyncStorage.setItem(KEY, JSON.stringify(accounts));
  }

  async getAll(): Promise<Account[]> {
    return this.load();
  }

  async getById(id: string): Promise<Account | null> {
    const all = await this.load();
    return all.find(a => a.id === id) ?? null;
  }

  async create(input: CreateAccountInput): Promise<Account> {
    const all = await this.load();
    const now = new Date().toISOString();
    const account: Account = {
      id: genId(),
      name: input.name,
      type: input.type,
      balance: input.balance,
      currency: input.currency,
      description: input.description,
      createdAt: now,
      updatedAt: now,
    };
    await this.save([...all, account]);
    return account;
  }

  async update(id: string, input: UpdateAccountInput): Promise<Account | null> {
    const all = await this.load();
    const idx = all.findIndex(a => a.id === id);
    if (idx === -1) return null;
    const now = new Date().toISOString();
    const updated: Account = {
      ...all[idx],
      ...input,
      id,
      updatedAt: now,
    };
    const next = [...all];
    next[idx] = updated;
    await this.save(next);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const all = await this.load();
    const next = all.filter(a => a.id !== id);
    if (next.length === all.length) return false;
    await this.save(next);
    return true;
  }
}
