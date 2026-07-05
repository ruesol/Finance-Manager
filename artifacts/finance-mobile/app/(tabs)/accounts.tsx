import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, Alert, RefreshControl, Platform,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useServices } from '@/context/ServiceContext';
import { Account, AccountType, ACCOUNT_TYPE_LABELS } from '@/domain/Account';
import { useColors } from '@/hooks/useColors';
import { formatCents } from '@/domain/Money';

const fmt = formatCents;

const TYPE_ICONS: Record<AccountType, string> = {
  [AccountType.Checking]: 'credit-card',
  [AccountType.Savings]: 'percent',
  [AccountType.Wallet]: 'shopping-bag',
  [AccountType.Investment]: 'trending-up',
  [AccountType.CreditCard]: 'credit-card',
};

const TYPE_COLORS: Record<AccountType, string> = {
  [AccountType.Checking]: '#3B82F6',
  [AccountType.Savings]: '#10B981',
  [AccountType.Wallet]: '#F59E0B',
  [AccountType.Investment]: '#8B5CF6',
  [AccountType.CreditCard]: '#EF4444',
};

export default function AccountsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { accountRepository } = useServices();

  const [accounts, setAccounts] = React.useState<Account[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = useCallback(async () => {
    const data = await accountRepository.getAll();
    setAccounts(data);
    setLoading(false);
    setRefreshing(false);
  }, [accountRepository]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const onRefresh = useCallback(() => { setRefreshing(true); void load(); }, [load]);

  const handleDelete = (account: Account) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert('Elimina conto', `Eliminare "${account.name}"?`, [
      { text: 'Annulla', style: 'cancel' },
      {
        text: 'Elimina', style: 'destructive',
        onPress: async () => { await accountRepository.delete(account.id); load(); },
      },
    ]);
  };

  const totalBalance = accounts.reduce((s, a) => s + a.balance.getAmountInCents(), 0);
  const isWeb = Platform.OS === 'web';
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const s = makeStyles(colors, topPad, bottomPad);

  if (loading) return <View style={[s.container, s.centered]}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={s.container}>
      <FlatList
        data={accounts}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={() => (
          <>
            <View style={s.hero}>
              <Text style={s.heroLabel}>Patrimonio netto</Text>
              <Text style={s.heroBalance}>{fmt(totalBalance)}</Text>
              <Text style={s.heroSub}>{accounts.length} {accounts.length === 1 ? 'conto' : 'conti'}</Text>
            </View>
            <TouchableOpacity
              style={s.addBtn}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push('/add-account'); }}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={s.addBtnText}>Nuovo Conto</Text>
            </TouchableOpacity>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>I tuoi conti</Text>
            </View>
            {accounts.length === 0 && (
              <View style={s.empty}>
                <Feather name="credit-card" size={40} color={colors.mutedForeground} />
                <Text style={s.emptyTitle}>Nessun conto</Text>
                <Text style={s.emptySub}>Aggiungi il tuo primo conto</Text>
              </View>
            )}
          </>
        )}
        renderItem={({ item }) => {
          const accent = TYPE_COLORS[item.type] ?? colors.primary;
          const isNeg = item.balance.getAmountInCents() < 0;
          return (
            <TouchableOpacity
              style={s.card}
              onPress={() => router.push({ pathname: '/edit-account-[id]', params: { id: item.id } })}
              onLongPress={() => handleDelete(item)}
              activeOpacity={0.7}
            >
              <View style={[s.cardIcon, { backgroundColor: accent + '22' }]}>
                <Feather name={TYPE_ICONS[item.type] as any} size={20} color={accent} />
              </View>
              <View style={s.cardInfo}>
                <Text style={s.cardName}>{item.name}</Text>
                <Text style={s.cardType}>{ACCOUNT_TYPE_LABELS[item.type]}</Text>
              </View>
              <View style={s.cardRight}>
                <Text style={[s.cardBalance, { color: isNeg ? colors.expense : colors.text }]}>
                  {fmt(item.balance.getAmountInCents(), item.currency)}
                </Text>
                <Text style={s.cardCurrency}>{item.currency}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListFooterComponent={() =>
          accounts.length > 0
            ? <Text style={s.hint}>Tieni premuto per eliminare</Text>
            : null
        }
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
      backgroundColor: colors.primary, paddingTop: topPad + 16,
      paddingBottom: 28, paddingHorizontal: 20,
    },
    heroLabel: { fontSize: 12, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
    heroBalance: { fontSize: 36, fontWeight: '700' as const, color: '#fff', marginBottom: 4 },
    heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
    addBtn: {
      flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const,
      backgroundColor: colors.primary, margin: 20, marginBottom: 4, padding: 14, borderRadius: 12, gap: 8,
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
    },
    addBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' as const },
    sectionHeader: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
    sectionTitle: { fontSize: 17, fontWeight: '700' as const, color: colors.text },
    card: {
      flexDirection: 'row' as const, alignItems: 'center' as const,
      backgroundColor: colors.card, marginHorizontal: 20, marginBottom: 8, padding: 14, borderRadius: 12,
      shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1,
    },
    cardIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center' as const, alignItems: 'center' as const, marginRight: 12 },
    cardInfo: { flex: 1 },
    cardName: { fontSize: 15, fontWeight: '600' as const, color: colors.text, marginBottom: 2 },
    cardType: { fontSize: 12, color: colors.mutedForeground },
    cardRight: { alignItems: 'flex-end' as const },
    cardBalance: { fontSize: 15, fontWeight: '700' as const },
    cardCurrency: { fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
    empty: { alignItems: 'center' as const, paddingVertical: 48, gap: 10 },
    emptyTitle: { fontSize: 17, color: colors.mutedForeground, fontWeight: '600' as const },
    emptySub: { fontSize: 14, color: colors.mutedForeground },
    hint: { textAlign: 'center' as const, fontSize: 12, color: colors.mutedForeground, paddingVertical: 16 },
  });
