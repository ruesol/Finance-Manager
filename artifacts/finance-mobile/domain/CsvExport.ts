import { Transaction } from './Transaction';
import { Account } from './Account';
import { getCategoryLabel } from './Category';

function escapeCsvField(value: string): string {
  if (/[",\n;]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

const CSV_HEADER = ['Data', 'Tipo', 'Descrizione', 'Categoria', 'Conto', 'Importo', 'Valuta'];

/**
 * Builds a CSV string from transactions. Amounts are exported in major
 * units (e.g. 10.99) using a fixed dot decimal separator regardless of
 * locale, since CSV is a machine-readable interchange format.
 */
export function transactionsToCsv(transactions: Transaction[], accounts: Account[]): string {
  const accountName = (id: string) => accounts.find(a => a.id === id)?.name ?? id;

  const rows = transactions.map(t => {
    const majorAmount = (t.amount.getAmountInCents() / 100).toFixed(2);
    const signedAmount = t.type === 'expense' ? `-${majorAmount}` : majorAmount;
    return [
      t.date.slice(0, 10),
      t.type === 'income' ? 'Entrata' : 'Spesa',
      t.description ?? '',
      getCategoryLabel(t.categoryId),
      accountName(t.accountId),
      signedAmount,
      t.amount.getCurrency(),
    ].map(escapeCsvField).join(',');
  });

  return [CSV_HEADER.join(','), ...rows].join('\n');
}
