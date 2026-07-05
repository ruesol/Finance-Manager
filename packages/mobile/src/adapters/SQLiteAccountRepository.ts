import * as SQLite from 'expo-sqlite';
import { AccountState, AccountType } from '../domain/Account';
import { Money } from '../domain/Money';
import { AccountRepository, CreateAccountInput, UpdateAccountInput } from '../ports/AccountRepository';

export class SQLiteAccountRepository implements AccountRepository {
  private db: SQLite.SQLiteDatabase;
  private initialized = false;

  constructor() {
    this.db = SQLite.openDatabaseSync('financeManager.db');
  }

  private async ensureInitialized(): Promise<void> {
    if (this.initialized) return;

    await this.db.runAsync(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        balance REAL NOT NULL DEFAULT 0,
        currency TEXT NOT NULL DEFAULT 'EUR',
        description TEXT,
        icon TEXT,
        color TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    `);

    await this.db.runAsync(
      'CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(type)'
    );

    this.initialized = true;
  }

  async getAll(): Promise<AccountState[]> {
    await this.ensureInitialized();
    const rows = await this.db.getAllAsync<RawAccount>(
      'SELECT * FROM accounts ORDER BY name ASC'
    );
    return rows.map(mapRowToAccount);
  }

  async getById(id: string): Promise<AccountState | null> {
    await this.ensureInitialized();
    const row = await this.db.getFirstAsync<RawAccount>(
      'SELECT * FROM accounts WHERE id = ?',
      [id]
    );
    return row ? mapRowToAccount(row) : null;
  }

  async create(input: CreateAccountInput): Promise<AccountState> {
    await this.ensureInitialized();
    const id = generateId();
    const now = new Date().toISOString();

    await this.db.runAsync(
      `INSERT INTO accounts (id, name, type, balance, currency, description, icon, color, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.name,
        input.type,
        input.balance.getAmount(),
        input.currency,
        input.description ?? null,
        input.icon ?? null,
        input.color ?? null,
        now,
        now,
      ]
    );

    return {
      id,
      ...input,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    };
  }

  async update(id: string, updates: UpdateAccountInput): Promise<AccountState | null> {
    await this.ensureInitialized();
    const existing = await this.getById(id);
    if (!existing) return null;

    const now = new Date().toISOString();
    const setClauses: string[] = [];
    const values: unknown[] = [];

    if (updates.name !== undefined) {
      setClauses.push('name = ?');
      values.push(updates.name);
    }
    if (updates.type !== undefined) {
      setClauses.push('type = ?');
      values.push(updates.type);
    }
    if (updates.balance !== undefined) {
      setClauses.push('balance = ?');
      values.push(updates.balance.getAmount());
    }
    if (updates.currency !== undefined) {
      setClauses.push('currency = ?');
      values.push(updates.currency);
    }
    if (updates.description !== undefined) {
      setClauses.push('description = ?');
      values.push(updates.description ?? null);
    }
    if (updates.icon !== undefined) {
      setClauses.push('icon = ?');
      values.push(updates.icon ?? null);
    }
    if (updates.color !== undefined) {
      setClauses.push('color = ?');
      values.push(updates.color ?? null);
    }

    setClauses.push('updatedAt = ?');
    values.push(now);
    values.push(id);

    await this.db.runAsync(
      `UPDATE accounts SET ${setClauses.join(', ')} WHERE id = ?`,
      values as SQLite.SQLiteBindValue[]
    );

    return this.getById(id);
  }

  async delete(id: string): Promise<boolean> {
    await this.ensureInitialized();
    const result = await this.db.runAsync(
      'DELETE FROM accounts WHERE id = ?',
      [id]
    );
    return result.changes > 0;
  }
}

interface RawAccount {
  id: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  createdAt: string;
  updatedAt: string;
}

function mapRowToAccount(row: RawAccount): AccountState {
  return {
    id: row.id,
    name: row.name,
    type: row.type as AccountType,
    balance: new Money(row.balance, row.currency),
    currency: row.currency,
    description: row.description ?? undefined,
    icon: row.icon ?? undefined,
    color: row.color ?? undefined,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  };
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
