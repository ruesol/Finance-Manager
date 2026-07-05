import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useServices } from '../context/ServiceContext';
import { Transaction } from '../domain/Transaction';
import { AccountState } from '../domain/Account';
import { colors, spacing, radius, typography, shadow } from '../theme';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const TEST_USER_ID = 'test-user-123';

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { transactionRepository, accountRepository } = useServices();

  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [accounts, setAccounts] = React.useState<AccountState[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = useCallback(async () => {
    try {
      const [txs, accs] = await Promise.all([
        transactionRepository.getAll(TEST_USER_ID),
        accountRepository.getAll(),
      ]);
      setTransactions(txs);
      setAccounts(accs);
    } catch (err) {
      console.error('HomeScreen load error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [transactionRepository, accountRepository]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, [load]);

  const now = new Date();
  const thisMonth = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const monthlyIncome = thisMonth
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + t.amount.getAmount(), 0);

  const monthlyExpense = thisMonth
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + t.amount.getAmount(), 0);

  const totalBalance = accounts.reduce((s, a) => s + a.balance.getAmount(), 0);

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount);

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: 'short' }).format(new Date(date));

  const accountName = (accountId: string) =>
    accounts.find(a => a.id === accountId)?.name ?? 'Conto';

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={recentTransactions}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={() => (
          <>
            {/* Header blu */}
            <View style={styles.header}>
              <Text style={styles.headerLabel}>Saldo Totale</Text>
              <Text style={styles.headerBalance}>{formatCurrency(totalBalance)}</Text>
              <View style={styles.monthRow}>
                <View style={styles.monthItem}>
                  <Text style={styles.monthItemLabel}>Entrate</Text>
                  <Text style={[styles.monthItemValue, { color: colors.incomeLight }]}>
                    +{formatCurrency(monthlyIncome)}
                  </Text>
                </View>
                <View style={styles.monthDivider} />
                <View style={styles.monthItem}>
                  <Text style={styles.monthItemLabel}>Uscite</Text>
                  <Text style={[styles.monthItemValue, { color: colors.expenseLight }]}>
                    -{formatCurrency(monthlyExpense)}
                  </Text>
                </View>
              </View>
            </View>

            {/* FAB aggiunta transazione */}
            <View style={styles.fabContainer}>
              <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AddTransaction', {})}
                activeOpacity={0.85}
              >
                <Text style={styles.fabText}>+ Nuova Transazione</Text>
              </TouchableOpacity>
            </View>

            {/* Sezione transazioni recenti */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Transazioni recenti</Text>
            </View>

            {recentTransactions.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>Nessuna transazione</Text>
                <Text style={styles.emptySubtitle}>
                  Premi "Nuova Transazione" per iniziare
                </Text>
              </View>
            )}
          </>
        )}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.txCard}
            onPress={() => navigation.navigate('TransactionDetail', { transactionId: item.id })}
            activeOpacity={0.75}
          >
            <View style={[styles.txDot, {
              backgroundColor: item.type === 'income' ? colors.incomeLight : colors.expenseLight,
            }]}>
              <Text style={{ fontSize: 16 }}>
                {item.type === 'income' ? '↑' : '↓'}
              </Text>
            </View>
            <View style={styles.txInfo}>
              <Text style={styles.txDescription} numberOfLines={1}>
                {item.description || 'Senza descrizione'}
              </Text>
              <Text style={styles.txMeta}>
                {accountName(item.accountId)} · {formatDate(item.date)}
              </Text>
            </View>
            <Text style={[
              styles.txAmount,
              { color: item.type === 'income' ? colors.income : colors.expense },
            ]}>
              {item.type === 'income' ? '+' : '-'}{formatCurrency(Math.abs(item.amount.getAmount()))}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },

  header: {
    backgroundColor: colors.primary,
    paddingTop: 56,
    paddingBottom: 32,
    paddingHorizontal: spacing.xl,
  },
  headerLabel: {
    fontSize: typography.sm,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  headerBalance: {
    fontSize: typography.display,
    fontWeight: 'bold',
    color: colors.textInverse,
    marginBottom: spacing.xl,
  },
  monthRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  monthItem: { flex: 1, alignItems: 'center' },
  monthDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  monthItemLabel: { fontSize: typography.xs, color: 'rgba(255,255,255,0.7)', marginBottom: 2 },
  monthItemValue: { fontSize: typography.md, fontWeight: '700' },

  fabContainer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  fab: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    ...shadow.md,
  },
  fabText: {
    color: colors.textInverse,
    fontSize: typography.md,
    fontWeight: '700',
  },

  sectionHeader: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  listContent: { paddingBottom: spacing.xxxl },

  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    ...shadow.sm,
  },
  txDot: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  txInfo: { flex: 1, marginRight: spacing.sm },
  txDescription: {
    fontSize: typography.md,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  txMeta: { fontSize: typography.sm, color: colors.textSecondary },
  txAmount: { fontSize: typography.md, fontWeight: '700' },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: { fontSize: typography.lg, color: colors.textSecondary, marginBottom: spacing.sm },
  emptySubtitle: { fontSize: typography.base, color: colors.textTertiary, textAlign: 'center' },
});
