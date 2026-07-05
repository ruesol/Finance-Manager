import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, RefreshControl, Platform,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useServices } from '@/context/ServiceContext';
import { Transaction } from '@/domain/Transaction';
import { Account } from '@/domain/Account';
import { useColors } from '@/hooks/useColors';
import { formatCents } from '@/domain/Money';

const fmt = formatCents;
const fmtShort = (iso: string) =>
  new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: 'short' }).format(new Date(iso));

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { transactionRepository, accountRepository } = useServices();

  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [accounts, setAccounts] = React.useState<Account[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = useCallback(async () => {
    const [txs, accs] = await Promise.all([
      transactionRepository.getAll(),
      accountRepository.getAll(),
    ]);
    setTransactions(txs);
    setAccounts(accs);
    setLoading(false);
    setRefreshing(false);
  }, [transactionRepository, accountRepository]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const onRefresh = useCallback(() => { setRefreshing(true); void load(); }, [load]);

  const now = new Date();
  const thisMonth = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthIncome = thisMonth.filter(t => t.type === 'income').reduce((s, t) => s + t.amount.getAmountInCents(), 0);
  const monthExpense = thisMonth.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount.getAmountInCents(), 0);
  const totalBalance = accounts.reduce((s, a) => s + a.balance.getAmountInCents(), 0);
  const recent = transactions.slice(0, 15);

  const accountName = (id: string) => accounts.find(a => a.id === id)?.name ?? 'Conto';

  const isWeb = Platform.OS === 'web';
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const styles = makeStyles(colors, topPad, bottomPad);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={recent}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={() => (
          <>
            {/* Hero header */}
            <View style={styles.hero}>
              <Text style={styles.heroLabel}>Saldo totale</Text>
              <Text style={styles.heroBalance}>{fmt(totalBalance)}</Text>
              <View style={styles.monthRow}>
                <View style={styles.monthItem}>
                  <View style={styles.monthIconRow}>
                    <Feather name="arrow-up-circle" size={14} color={colors.incomeLight} />
                    <Text style={styles.monthItemLabel}>  Entrate</Text>
                  </View>
                  <Text style={[styles.monthItemValue, { color: colors.incomeLight }]}>
                    {fmt(monthIncome)}
                  </Text>
                </View>
                <View style={styles.monthDivider} />
                <View style={styles.monthItem}>
                  <View style={styles.monthIconRow}>
                    <Feather name="arrow-down-circle" size={14} color={colors.expenseLight} />
                    <Text style={styles.monthItemLabel}>  Uscite</Text>
                  </View>
                  <Text style={[styles.monthItemValue, { color: colors.expenseLight }]}>
                    {fmt(monthExpense)}
                  </Text>
                </View>
              </View>
            </View>

            {/* FAB */}
            <TouchableOpacity
              style={styles.fab}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/add-transaction');
              }}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={styles.fabText}>Nuova Transazione</Text>
            </TouchableOpacity>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recenti</Text>
            </View>

            {recent.length === 0 && (
              <View style={styles.empty}>
                <Feather name="inbox" size={40} color={colors.mutedForeground} />
                <Text style={styles.emptyTitle}>Nessuna transazione</Text>
                <Text style={styles.emptySub}>Premi + per aggiungerne una</Text>
              </View>
            )}
          </>
        )}
        renderItem={({ item }) => {
          const isIncome = item.type === 'income';
          return (
            <TouchableOpacity
              style={styles.txCard}
              onPress={() => router.push({ pathname: '/transaction-[id]', params: { id: item.id } })}
              activeOpacity={0.7}
            >
              <View style={[styles.txDot, { backgroundColor: isIncome ? colors.incomeLight : colors.expenseLight }]}>
                <Feather name={isIncome ? 'arrow-up' : 'arrow-down'} size={16} color={isIncome ? colors.income : colors.expense} />
              </View>
              <View style={styles.txInfo}>
                <Text style={styles.txDesc} numberOfLines={1}>{item.description ?? 'Senza descrizione'}</Text>
                <Text style={styles.txMeta}>{accountName(item.accountId)} · {fmtShort(item.date)}</Text>
              </View>
              <Text style={[styles.txAmount, { color: isIncome ? colors.income : colors.expense }]}>
                {isIncome ? '+' : '-'}{fmt(Math.abs(item.amount.getAmountInCents()))}
              </Text>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={{ paddingBottom: bottomPad + 24 }}
      />
    </View>
  );
}

const makeStyles = (colors: ReturnType<typeof useColors>, topPad: number, bottomPad: number) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    centered: { justifyContent: 'center', alignItems: 'center' },

    hero: {
      backgroundColor: colors.primary,
      paddingTop: topPad + 16,
      paddingBottom: 28,
      paddingHorizontal: 20,
    },
    heroLabel: { fontSize: 12, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
    heroBalance: { fontSize: 40, fontWeight: '700' as const, color: '#fff', marginBottom: 20 },
    monthRow: {
      flexDirection: 'row' as const,
      backgroundColor: 'rgba(255,255,255,0.15)',
      borderRadius: 12,
      padding: 14,
    },
    monthItem: { flex: 1, alignItems: 'center' as const },
    monthIconRow: { flexDirection: 'row' as const, alignItems: 'center' as const, marginBottom: 4 },
    monthDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.25)' },
    monthItemLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
    monthItemValue: { fontSize: 15, fontWeight: '700' as const },

    fab: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.primary,
      marginHorizontal: 20,
      marginTop: 16,
      marginBottom: 4,
      padding: 14,
      borderRadius: 12,
      gap: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    fabText: { color: '#fff', fontSize: 15, fontWeight: '700' as const },

    sectionHeader: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
    sectionTitle: { fontSize: 17, fontWeight: '700' as const, color: colors.text },

    txCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.card,
      marginHorizontal: 20,
      marginBottom: 8,
      padding: 14,
      borderRadius: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 2,
      elevation: 1,
    },
    txDot: {
      width: 40, height: 40, borderRadius: 20,
      justifyContent: 'center' as const, alignItems: 'center' as const,
      marginRight: 12,
    },
    txInfo: { flex: 1, marginRight: 8 },
    txDesc: { fontSize: 15, fontWeight: '500' as const, color: colors.text, marginBottom: 2 },
    txMeta: { fontSize: 12, color: colors.mutedForeground },
    txAmount: { fontSize: 15, fontWeight: '700' as const },

    empty: { alignItems: 'center' as const, paddingVertical: 48, gap: 10 },
    emptyTitle: { fontSize: 17, color: colors.mutedForeground, fontWeight: '600' as const },
    emptySub: { fontSize: 14, color: colors.mutedForeground },
  });
