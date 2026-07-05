import type { TransactionType } from './Transaction';

export interface Category {
  id: string;
  label: string;
  icon: string;
  color: string;
  type: TransactionType;
}

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'food', label: 'Cibo e Spesa', icon: 'shopping-cart', color: '#F59E0B', type: 'expense' },
  { id: 'transport', label: 'Trasporti', icon: 'truck', color: '#3B82F6', type: 'expense' },
  { id: 'housing', label: 'Casa', icon: 'home', color: '#8B5CF6', type: 'expense' },
  { id: 'utilities', label: 'Bollette', icon: 'zap', color: '#EF4444', type: 'expense' },
  { id: 'health', label: 'Salute', icon: 'heart', color: '#EC4899', type: 'expense' },
  { id: 'entertainment', label: 'Svago', icon: 'film', color: '#10B981', type: 'expense' },
  { id: 'shopping', label: 'Shopping', icon: 'shopping-bag', color: '#F97316', type: 'expense' },
  { id: 'education', label: 'Istruzione', icon: 'book-open', color: '#06B6D4', type: 'expense' },
  { id: 'other_expense', label: 'Altro', icon: 'more-horizontal', color: '#6B7280', type: 'expense' },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salary', label: 'Stipendio', icon: 'briefcase', color: '#10B981', type: 'income' },
  { id: 'freelance', label: 'Lavoro Autonomo', icon: 'edit-3', color: '#3B82F6', type: 'income' },
  { id: 'gift', label: 'Regalo', icon: 'gift', color: '#EC4899', type: 'income' },
  { id: 'investment_return', label: 'Investimenti', icon: 'trending-up', color: '#8B5CF6', type: 'income' },
  { id: 'other_income', label: 'Altro', icon: 'more-horizontal', color: '#6B7280', type: 'income' },
];

export const ALL_CATEGORIES: Category[] = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategoriesByType(type: TransactionType): Category[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export function getCategoryById(id?: string): Category | undefined {
  if (!id) return undefined;
  return ALL_CATEGORIES.find(c => c.id === id);
}

export function getCategoryLabel(id?: string): string {
  return getCategoryById(id)?.label ?? 'Generale';
}
