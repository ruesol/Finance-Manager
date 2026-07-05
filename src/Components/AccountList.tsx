import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../config';

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  accountNumber: string | null;
}

export function AccountList() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const { t } = useTranslation();
  const [accountsList, setAccountsList] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    type: 'CHECKING' as const,
    balance: '',
    currency: 'EUR',
    description: '',
    icon: '🏦',
    color: '#3B82F6',
    accountNumber: ''
  });

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      loadAccounts();
    } else if (isLoaded && !isSignedIn) {
      setLoading(false);
      setError(t('accounts.loginRequired'));
    }
  }, [isLoaded, isSignedIn]);

  async function loadAccounts() {
    try {
      setLoading(true);
      setError(null);

      const token = await getToken();
      const response = await fetch(`${API_URL}/accounts`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!response.ok) throw new Error('Failed to fetch accounts');

      const result = await response.json();
      setAccountsList(result);
    } catch (error) {
      console.error('Error loading accounts:', error);
      setError(t('accounts.loadFailed'));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const balanceInCents = Math.round(parseFloat(formData.balance || '0') * 100);

      const payload = {
        name: formData.name,
        type: formData.type,
        balance: balanceInCents,
        currency: formData.currency,
        description: formData.description || null,
        icon: formData.icon || null,
        color: formData.color || null,
        accountNumber: formData.accountNumber || null
      };

      const token = await getToken();

      if (editingAccount) {
        // Update
        const response = await fetch(`${API_URL}/accounts/${editingAccount.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` })
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error('Failed to update account');
      } else {
        // Create
        const response = await fetch(`${API_URL}/accounts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` })
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error('Failed to create account');
      }

      // Reset form
      resetForm();
      loadAccounts();
    } catch (error) {
      console.error('Error saving account:', error);
      alert(t('accounts.saveFailed'));
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(t('accounts.confirmDelete'))) return;

    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/accounts/${id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (!response.ok) throw new Error('Failed to delete account');

      loadAccounts();
    } catch (error) {
      console.error('Error deleting account:', error);
      alert(t('accounts.deleteError'));
    }
  }

  function startEdit(account: Account) {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      type: account.type as any,
      balance: (account.balance / 100).toString(),
      currency: account.currency,
      description: account.description || '',
      icon: account.icon || '🏦',
      color: account.color || '#3B82F6',
      accountNumber: account.accountNumber || ''
    });
    setShowForm(true);
  }

  function resetForm() {
    setFormData({
      name: '',
      type: 'CHECKING',
      balance: '',
      currency: 'EUR',
      description: '',
      icon: '🏦',
      color: '#3B82F6',
      accountNumber: ''
    });
    setEditingAccount(null);
    setShowForm(false);
  }

  function formatCurrency(cents: number, currency: string = 'EUR'): string {
    const amount = cents / 100;
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency
    }).format(amount);
  }

  const accountTypeLabels: Record<string, string> = {
    CHECKING: t('accounts.checking'),
    SAVINGS: t('accounts.savings'),
    WALLET: t('accounts.wallet'),
    INVESTMENT: t('accounts.investment'),
    CREDIT_CARD: t('accounts.creditCard')
  };

  const iconOptions = ['🏦', '💰', '💳', '👛', '📈', '🏡', '🚗', '💎', '🎯'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96">
        <div className="text-6xl mb-4">⚠️</div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">{t('accounts.connError')}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">{error}</p>
        <button
          onClick={loadAccounts}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {t('accounts.retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
            <span className="text-5xl">🏦</span>
            <span>{t('accounts.title')}</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2 text-lg">{t('accounts.subtitle')}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`px-6 py-3 rounded-lg font-semibold shadow-lg transition-all duration-200 transform hover:scale-105 ${showForm
              ? 'bg-gray-500 hover:bg-gray-600 text-white'
              : 'bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white'
            }`}
        >
          {showForm ? t('accounts.cancel') : t('accounts.newAccount')}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            {editingAccount ? t('accounts.editAccount') : t('accounts.newAccount')}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('accounts.formName')} *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t('accounts.formNameExample')}
                />
              </div>

              <div>
                <label htmlFor="account-type" className="block text-sm font-medium text-gray-700 mb-1">
                  {t('accounts.formType')} *
                </label>
                <select
                  id="account-type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="CHECKING">{t('accounts.checking')}</option>
                  <option value="SAVINGS">{t('accounts.savings')}</option>
                  <option value="WALLET">{t('accounts.wallet')}</option>
                  <option value="INVESTMENT">{t('accounts.investment')}</option>
                  <option value="CREDIT_CARD">{t('accounts.creditCard')}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('accounts.formBalance')} *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('accounts.formCurrency')} *
                </label>
                <select
                  aria-label={t('accounts.formCurrency')}
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="EUR">EUR (€)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('accounts.formIcon')}
                </label>
                <div className="flex gap-2 flex-wrap">
                  {iconOptions.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon })}
                      className={`w-10 h-10 text-2xl rounded-lg border-2 transition-colors ${formData.icon === icon
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-300 hover:border-blue-400'
                        }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('accounts.formColor')}
                </label>
                <input
                  type="color"
                  aria-label={t('accounts.formColor')}
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-full h-10 rounded-lg border border-gray-300 cursor-pointer"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('accounts.formNumber')}
                </label>
                <input
                  type="text"
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="es. IT60X0542811101000000123456"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('accounts.formDesc')}
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                  placeholder="Note opzionali..."
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t('accounts.cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                {editingAccount ? t('accounts.saveChanges') : t('accounts.createAccount')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accountsList.map(account => (
          <div
            key={account.id}
            className="bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow"
            style={{ borderLeftWidth: '4px', borderLeftColor: account.color || '#3B82F6' }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{account.icon || '💰'}</span>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">{account.name}</h3>
                  <span className="text-xs text-gray-500 uppercase">
                    {accountTypeLabels[account.type] || account.type}
                  </span>
                </div>
              </div>
            </div>

            {account.description && (
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{account.description}</p>
            )}

            {account.accountNumber && (
              <p className="text-xs text-gray-500 mb-3 font-mono">{account.accountNumber}</p>
            )}

            <div className={`text-2xl font-bold mb-4 ${account.balance >= 0 ? 'text-gray-900 dark:text-gray-100' : 'text-red-600'}`}>
              {formatCurrency(account.balance, account.currency)}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => startEdit(account)}
                className="flex-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                ✏️ {t('accounts.edit')}
              </button>
              <button
                onClick={() => handleDelete(account.id)}
                className="flex-1 px-3 py-1.5 text-sm bg-red-50 text-red-700 rounded hover:bg-red-100 transition-colors"
              >
                🗑️ {t('accounts.delete')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {accountsList.length === 0 && !showForm && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🏦</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">{t('accounts.emptyTitle')}</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">{t('accounts.emptySubtitle')}</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            {t('accounts.createFirstAccount')}
          </button>
        </div>
      )}
    </div>
  );
}
