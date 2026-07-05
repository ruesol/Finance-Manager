import { Account, AccountType } from '../domain/Account';
import { Money } from '../domain/Money';

export type CreateAccountInput = {
  name: string;
  type: AccountType;
  balance: Money;
  currency: string;
  description?: string;
};

export type UpdateAccountInput = Partial<CreateAccountInput>;

export interface AccountRepository {
  getAll(): Promise<Account[]>;
  getById(id: string): Promise<Account | null>;
  create(input: CreateAccountInput): Promise<Account>;
  update(id: string, input: UpdateAccountInput): Promise<Account | null>;
  delete(id: string): Promise<boolean>;
}
