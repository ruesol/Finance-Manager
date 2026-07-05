import { AccountState } from '../domain/Account';

export type CreateAccountInput = Omit<AccountState, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateAccountInput = Partial<Omit<AccountState, 'id' | 'createdAt' | 'updatedAt'>>;

export interface AccountRepository {
  getAll(): Promise<AccountState[]>;
  getById(id: string): Promise<AccountState | null>;
  create(account: CreateAccountInput): Promise<AccountState>;
  update(id: string, updates: UpdateAccountInput): Promise<AccountState | null>;
  delete(id: string): Promise<boolean>;
}
