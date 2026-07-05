import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, RefreshControl, Platform,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useServices } from '@/context/ServiceContext';
import { Transaction } from '@/domain/Transaction';
import { useColors } from '@/hooks/useColors';
import { formatCents } from '@/domain/Money';
import { getCategoryLabel } from '@/domain/Category';

const fmt = formatCents;

const MONTHS = ['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago','Set','Ott','Nov','Dic'];
type Period = 'month' | 'quarter' | 'year';

export default function StatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactionRepository } = useServices();

  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [period, setPeriod] = React.useState<Period>('month');

  const load = useCallback(async () => {
    const data = await transactionRepository.getAll();
    setTransactions(data);
    setLoading(false);
    setRefreshing(false);
  }, [transactionRepository]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const onRefresh = useCallback(() => { setRefreshing(true); void load(); }, [load]);

  const now = new Date();
  const filtered = transactions.filter(t => {
    const d = new Date(t.date);
    if (period === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    if (period === 'quarter') return Math.floor(d.getMonth() / 3) === Math.floor(now.getMonth() / 3) && d.getFullYear() === now.getFullYear();
    return d.getFullYear() === now.getFullYear();
  });

  const income = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount.getAmountInCents(), 0);
  const expense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount.getAmountInCents(), 0);
  const balance = income - expense;

  const catMap: Record<string, number> = {};
  filtered.filter(t => t.type === 'expense').forEach(t => {
    const k = getCategoryLabel(t.categoryId);
    catMap[k] = (catMap[k] ?? 0) + t.amount.getAmountInCents();
  });
  const cats = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
  const totalCat = cats.reduce((s, [, v]) => s + v, 0);

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const txs = transactions.filter(t => {
      const td = new Date(t.date);
      return td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear();
    });
    return {
      label: MONTHS[d.getMonth()],
      income: txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount.getAmountInCents(), 0),
      expense: txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount.getAmountInCents(), 0),
    };
  });
  const maxBar = Math.max(...monthlyData.flatMap(m => [m.income, m.expense]), 1);

  const periodLabel: Record<Period, string> = {
    month: MONTHS[now.getMonth()],
    quarter: `Q${Math.floor(now.getMonth() / 3) + 1}`,
    year: `${now.getFullYear()}`,
  };

  const isWeb = Platform.OS === 'web';
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const s = makeStyles(colors, topPad);

  if (loading) return <View style={[s.container, s.centered]}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <ScrollView
      style={s.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      contentContainerStyle={{ paddingBottom: bottomPad + 24 }}
    >
      <View style={s.hero}>
        <Text style={s.heroTitle}>Statistiche</Text>
        <Text style={s.heroSub}>{periodLabel[period]}</Text>
      </View>

      {/* Period selector */}
      <View style={s.periodRow}>
        {(['month', 'quarter', 'year'] as Period[]).map(p => (
          <TouchableOpacity key={p} style={[s.periodBtn, period === p && s.periodBtnActive]} onPress={() => setPeriod(p)}>
            <Text style={[s.periodText, period === p && s.periodTextActive]}>
              {p === 'month' ? 'Mese' : p === 'quarter' ? 'Trimestre' : 'Anno'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Summary */}
      <View style={s.summaryRow}>
        {[
          { label: 'Entrate', value: income, color: colors.income },
          { label: 'Uscite', value: expense, color: colors.expense },
          { label: 'Saldo', value: balance, color: balance >= 0 ? colors.income : colors.expense },
        ].map(({ label, value, color }) => (
          <View key={label} style={[s.summaryCard, { borderTopColor: color }]}>
            <Text style={s.summaryLabel}>{label}</Text>
            <Text style={[s.summaryValue, { color }]}>{fmt(value)}</Text>
          </View>
        ))}
      </View>

      {/* Bar chart */}
      <View style={s.chartCard}>
        <Text style={s.cardTitle}>Ultimi 6 mesi</Text>
        <View style={s.chart}>
          {monthlyData.map((m, i) => (
            <View key={i} style={s.chartCol}>
              <View style={s.bars}>
                <View style={[s.bar, s.barIncome, { height: Math.max((m.income / maxBar) * 80, 2) }]} />
                <View style={[s.bar, s.barExpense, { height: Math.max((m.expense / maxBar) * 80, 2) }]} />
              </View>
              <Text style={s.chartLabel}>{m.label}</Text>
            </View>
          ))}
        </View>
        <View style={s.legend}>
          {[{ label: 'Entrate', color: colors.income }, { label: 'Uscite', color: colors.expense }].map(l => (
            <View key={l.label} style={s.legendItem}>
              <View style={[s.legendDot, { backgroundColor: l.color }]} />
              <Text style={s.legendText}>{l.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Category breakdown */}
      {cats.length > 0 && (
        <View style={s.chartCard}>
          <Text style={s.cardTitle}>Spese per categoria</Text>
          {cats.map(([label, amount]) => (
            <View key={label} style={s.catRow}>
              <View style={s.catInfo}>
                <Text style={s.catLabel}>{label}</Text>
              </View>
              <View style={s.catRight}>
                <Text style={s.catAmount}>{fmt(amount)}</Text>
                <View style={s.catBarBg}>
                  <View style={[s.catBarFill, { width: `${totalCat > 0 ? (amount / totalCat) * 100 : 0}%` }]} />
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {filtered.length === 0 && (
        <View style={s.empty}>
          <Feather name="bar-chart-2" size={40} color={colors.mutedForeground} />
          <Text style={s.emptyTitle}>Nessun dato</Text>
          <Text style={s.emptySub}>Aggiungi transazioni per vedere le statistiche</Text>
        </View>
      )}
    </ScrollView>
  );
}

const makeStyles = (colors: ReturnType<typeof useColors>, topPad: number) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    centered: { justifyContent: 'center', alignItems: 'center' },
    hero: {
      backgroundColor: colors.primary, paddingTop: topPad + 16,
      paddingBottom: 24, paddingHorizontal: 20,
    },
    heroTitle: { fontSize: 28, fontWeight: '700' as const, color: '#fff' },
    heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
    periodRow: {
      flexDirection: 'row' as const, margin: 20, marginBottom: 8,
      backgroundColor: colors.card, borderRadius: 12, padding: 4,
      shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1,
    },
    periodBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' as const },
    periodBtnActive: { backgroundColor: colors.primary },
    periodText: { fontSize: 13, fontWeight: '600' as const, color: colors.mutedForeground },
    periodTextActive: { color: '#fff' },
    summaryRow: { flexDirection: 'row' as const, marginHorizontal: 20, marginBottom: 12, gap: 8 },
    summaryCard: {
      flex: 1, backgroundColor: colors.card, borderRadius: 10, padding: 12, borderTopWidth: 3,
      shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1,
    },
    summaryLabel: { fontSize: 11, color: colors.mutedForeground, marginBottom: 4 },
    summaryValue: { fontSize: 13, fontWeight: '700' as const },
    chartCard: {
      backgroundColor: colors.card, marginHorizontal: 20, marginBottom: 12, borderRadius: 12, padding: 16,
      shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1,
    },
    cardTitle: { fontSize: 15, fontWeight: '700' as const, color: colors.text, marginBottom: 16 },
    chart: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'flex-end' as const },
    chartCol: { alignItems: 'center' as const, flex: 1 },
    bars: { flexDirection: 'row' as const, alignItems: 'flex-end' as const, gap: 2, height: 80 },
    bar: { width: 8, borderRadius: 4 },
    barIncome: { backgroundColor: '#10B981' },
    barExpense: { backgroundColor: '#EF4444' },
    chartLabel: { fontSize: 10, color: colors.mutedForeground, marginTop: 6 },
    legend: { flexDirection: 'row' as const, justifyContent: 'center' as const, gap: 20, marginTop: 14 },
    legendItem: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6 },
    legendDot: { width: 8, height: 8, borderRadius: 4 },
    legendText: { fontSize: 12, color: colors.mutedForeground },
    catRow: {
      flexDirection: 'row' as const, justifyContent: 'space-between' as const,
      alignItems: 'center' as const, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    catInfo: { flex: 1 },
    catLabel: { fontSize: 14, fontWeight: '500' as const, color: colors.text },
    catRight: { alignItems: 'flex-end' as const, flex: 1 },
    catAmount: { fontSize: 13, fontWeight: '700' as const, color: colors.expense, marginBottom: 4 },
    catBarBg: { width: 80, height: 4, backgroundColor: colors.destructiveLight, borderRadius: 2 },
    catBarFill: { height: 4, backgroundColor: colors.expense, borderRadius: 2 },
    empty: { alignItems: 'center' as const, paddingVertical: 48, gap: 10 },
    emptyTitle: { fontSize: 17, color: colors.mutedForeground, fontWeight: '600' as const },
    emptySub: { fontSize: 14, color: colors.mutedForeground, textAlign: 'center' as const },
  });
