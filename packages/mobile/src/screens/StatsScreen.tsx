import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useServices } from '../context/ServiceContext';
import { Transaction } from '../domain/Transaction';
import { colors, spacing, radius, typography, shadow } from '../theme';

const TEST_USER_ID = 'test-user-123';

const MONTHS = [
  'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
  'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre',
];

type Period = 'month' | 'quarter' | 'year';

interface CategoryStat {
  label: string;
  amount: number;
  count: number;
  percentage: number;
}

export default function StatsScreen() {
  const { transactionRepository } = useServices();

  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [period, setPeriod] = React.useState<Period>('month');

  const load = useCallback(async () => {
    try {
      const data = await transactionRepository.getAll(TEST_USER_ID);
      setTransactions(data);
    } catch (err) {
      console.error('StatsScreen load error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [transactionRepository]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, [load]);

  const now = new Date();

  const filteredTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    if (period === 'month') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    } else if (period === 'quarter') {
      const currentQ = Math.floor(now.getMonth() / 3);
      const txQ = Math.floor(d.getMonth() / 3);
      return txQ === currentQ && d.getFullYear() === now.getFullYear();
    } else {
      return d.getFullYear() === now.getFullYear();
    }
  });

  const income = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + t.amount.getAmount(), 0);

  const expense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + t.amount.getAmount(), 0);

  const balance = income - expense;

  const expenseTxs = filteredTransactions.filter(t => t.type === 'expense');
  const categoryMap: Record<string, number> = {};
  expenseTxs.forEach(t => {
    const key = t.categoryId ?? 'Senza categoria';
    categoryMap[key] = (categoryMap[key] ?? 0) + t.amount.getAmount();
  });
  const totalExpense = Object.values(categoryMap).reduce((s, v) => s + v, 0);
  const categoryStats: CategoryStat[] = Object.entries(categoryMap)
    .map(([label, amount]) => ({
      label,
      amount,
      count: expenseTxs.filter(t => (t.categoryId ?? 'Senza categoria') === label).length,
      percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const txs = transactions.filter(t => {
      const td = new Date(t.date);
      return td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear();
    });
    const inc = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount.getAmount(), 0);
    const exp = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount.getAmount(), 0);
    return { month: MONTHS[d.getMonth()].slice(0, 3), income: inc, expense: exp };
  });

  const maxBar = Math.max(...monthlyData.flatMap(m => [m.income, m.expense]), 1);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount);

  const periodLabel: Record<Period, string> = {
    month: MONTHS[now.getMonth()],
    quarter: `Q${Math.floor(now.getMonth() / 3) + 1} ${now.getFullYear()}`,
    year: `${now.getFullYear()}`,
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Statistiche</Text>
        <Text style={styles.headerSub}>{periodLabel[period]}</Text>
      </View>

      {/* Period selector */}
      <View style={styles.periodRow}>
        {(['month', 'quarter', 'year'] as Period[]).map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.periodBtn, period === p && styles.periodBtnActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.periodBtnText, period === p && styles.periodBtnTextActive]}>
              {p === 'month' ? 'Mese' : p === 'quarter' ? 'Trimestre' : 'Anno'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Summary cards */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderTopColor: colors.income }]}>
          <Text style={styles.summaryLabel}>Entrate</Text>
          <Text style={[styles.summaryValue, { color: colors.income }]}>
            {formatCurrency(income)}
          </Text>
        </View>
        <View style={[styles.summaryCard, { borderTopColor: colors.expense }]}>
          <Text style={styles.summaryLabel}>Uscite</Text>
          <Text style={[styles.summaryValue, { color: colors.expense }]}>
            {formatCurrency(expense)}
          </Text>
        </View>
        <View style={[styles.summaryCard, { borderTopColor: balance >= 0 ? colors.income : colors.expense }]}>
          <Text style={styles.summaryLabel}>Saldo</Text>
          <Text style={[styles.summaryValue, { color: balance >= 0 ? colors.income : colors.expense }]}>
            {formatCurrency(balance)}
          </Text>
        </View>
      </View>

      {/* Mini bar chart — ultimi 6 mesi */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Ultimi 6 mesi</Text>
        <View style={styles.chart}>
          {monthlyData.map((m, i) => (
            <View key={i} style={styles.chartCol}>
              <View style={styles.chartBars}>
                <View style={[styles.chartBar, styles.chartBarIncome, { height: Math.max((m.income / maxBar) * 80, 2) }]} />
                <View style={[styles.chartBar, styles.chartBarExpense, { height: Math.max((m.expense / maxBar) * 80, 2) }]} />
              </View>
              <Text style={styles.chartLabel}>{m.month}</Text>
            </View>
          ))}
        </View>
        <View style={styles.chartLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.income }]} />
            <Text style={styles.legendText}>Entrate</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.expense }]} />
            <Text style={styles.legendText}>Uscite</Text>
          </View>
        </View>
      </View>

      {/* Spese per categoria */}
      {categoryStats.length > 0 && (
        <View style={styles.categoriesCard}>
          <Text style={styles.chartTitle}>Spese per categoria</Text>
          {categoryStats.map((cat, i) => (
            <View key={i} style={styles.catRow}>
              <View style={styles.catInfo}>
                <Text style={styles.catLabel}>{cat.label}</Text>
                <Text style={styles.catCount}>{cat.count} transazioni</Text>
              </View>
              <View style={styles.catRight}>
                <Text style={styles.catAmount}>{formatCurrency(cat.amount)}</Text>
                <View style={styles.catBarBg}>
                  <View style={[styles.catBarFill, { width: `${cat.percentage}%` }]} />
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {filteredTransactions.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Nessun dato</Text>
          <Text style={styles.emptySubtitle}>Aggiungi transazioni per vedere le statistiche</Text>
        </View>
      )}

      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },

  header: {
    backgroundColor: colors.primary,
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: spacing.xl,
  },
  headerTitle: { fontSize: typography.xxl, fontWeight: 'bold', color: colors.textInverse },
  headerSub: { fontSize: typography.sm, color: 'rgba(255,255,255,0.75)', marginTop: 4 },

  periodRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 4,
    ...shadow.sm,
  },
  periodBtn: { flex: 1, paddingVertical: spacing.sm, borderRadius: radius.md, alignItems: 'center' },
  periodBtnActive: { backgroundColor: colors.primary },
  periodBtnText: { fontSize: typography.sm, fontWeight: '600', color: colors.textSecondary },
  periodBtnTextActive: { color: colors.textInverse },

  summaryRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderTopWidth: 3,
    ...shadow.sm,
  },
  summaryLabel: { fontSize: typography.xs, color: colors.textSecondary, marginBottom: 4 },
  summaryValue: { fontSize: typography.base, fontWeight: '700' },

  chartCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.sm,
  },
  chartTitle: { fontSize: typography.md, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.md },
  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  chartCol: { alignItems: 'center', flex: 1 },
  chartBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 80 },
  chartBar: { width: 8, borderRadius: 4 },
  chartBarIncome: { backgroundColor: colors.income },
  chartBarExpense: { backgroundColor: colors.expense },
  chartLabel: { fontSize: typography.xs, color: colors.textTertiary, marginTop: spacing.xs },
  chartLegend: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendDot: { width: 8, height: 8, borderRadius: radius.full },
  legendText: { fontSize: typography.xs, color: colors.textSecondary },

  categoriesCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.sm,
  },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  catInfo: { flex: 1 },
  catLabel: { fontSize: typography.base, fontWeight: '500', color: colors.textPrimary },
  catCount: { fontSize: typography.xs, color: colors.textTertiary },
  catRight: { alignItems: 'flex-end', flex: 1 },
  catAmount: { fontSize: typography.sm, fontWeight: '700', color: colors.expense, marginBottom: 4 },
  catBarBg: { width: 80, height: 4, backgroundColor: colors.expenseLight, borderRadius: radius.full },
  catBarFill: { height: 4, backgroundColor: colors.expense, borderRadius: radius.full },

  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyTitle: { fontSize: typography.lg, color: colors.textSecondary, marginBottom: spacing.sm },
  emptySubtitle: { fontSize: typography.base, color: colors.textTertiary },
});
