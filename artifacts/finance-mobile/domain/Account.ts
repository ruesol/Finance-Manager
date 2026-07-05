import { Money } from './Money';

export enum AccountType {
  Checking = 'CHECKING',
  Savings = 'SAVINGS',
  Wallet = 'WALLET',
  Investment = 'INVESTMENT',
  CreditCard = 'CREDIT_CARD',
}

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  [AccountType.Checking]: 'Conto Corrente',
  [AccountType.Savings]: 'Risparmio',
  [AccountType.Wallet]: 'Portafoglio',
  [AccountType.Investment]: 'Investimento',
  [AccountType.CreditCard]: 'Carta di Credito',
};

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: Money;
  currency: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}
