import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useServices } from '../context/ServiceContext';
import { AccountState, AccountType } from '../domain/Account';
import { colors, spacing, radius, typography, shadow } from '../theme';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  [AccountType.Checking]: 'Conto Corrente',
  [AccountType.Savings]: 'Conto Risparmio',
  [AccountType.Wallet]: 'Portafoglio',
  [AccountType.Investment]: 'Investimento',
  [AccountType.CreditCard]: 'Carta di Credito',
};

const ACCOUNT_TYPE_ICONS: Record<AccountType, string> = {
  [AccountType.Checking]: '🏦',
  [AccountType.Savings]: '🐷',
  [AccountType.Wallet]: '👛',
  [AccountType.Investment]: '📈',
  [AccountType.CreditCard]: '💳',
};

export default function AccountsScreen() {
  const navigation = useNavigation<Nav>();
  const { accountRepository } = useServices();

  const [accounts, setAccounts] = React.useState<AccountState[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = useCallback(async () => {
    try {
      const data = await accountRepository.getAll();
      setAccounts(data);
    } catch (err) {
      console.error('AccountsScreen load error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accountRepository]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, [load]);

  const handleDelete = (account: AccountState) => {
    Alert.alert(
      'Elimina conto',
      `Sei sicuro di voler eliminare "${account.name}"?`,
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Elimina',
          style: 'destructive',
          onPress: async () => {
            await accountRepository.delete(account.id);
            load();
          },
        },
      ]
    );
  };

  const totalBalance = accounts.reduce((s, a) => s + a.balance.getAmount(), 0);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount);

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
        data={accounts}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={() => (
          <>
            <View style={styles.header}>
              <Text style={styles.headerLabel}>Patrimonio netto</Text>
              <Text style={styles.headerBalance}>{formatCurrency(totalBalance)}</Text>
              <Text style={styles.headerSub}>{accounts.length} {accounts.length === 1 ? 'conto' : 'conti'}</Text>
            </View>

            <View style={styles.addButtonContainer}>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('AddAccount')}
                activeOpacity={0.85}
              >
                <Text style={styles.addButtonText}>+ Nuovo Conto</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>I tuoi conti</Text>
            </View>

            {accounts.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>Nessun conto</Text>
                <Text style={styles.emptySubtitle}>Aggiungi il tuo primo conto per iniziare</Text>
              </View>
            )}
          </>
        )}
        renderItem={({ item }) => {
          const accentColor = colors.accountColors[item.type] ?? colors.primary;
          return (
            <TouchableOpacity
              style={styles.accountCard}
              onPress={() => navigation.navigate('EditAccount', { accountId: item.id })}
              onLongPress={() => handleDelete(item)}
              activeOpacity={0.75}
            >
              <View style={[styles.accountIcon, { backgroundColor: accentColor + '22' }]}>
                <Text style={{ fontSize: 22 }}>{ACCOUNT_TYPE_ICONS[item.type] ?? '🏦'}</Text>
              </View>
              <View style={styles.accountInfo}>
                <Text style={styles.accountName}>{item.name}</Text>
                <Text style={styles.accountType}>{ACCOUNT_TYPE_LABELS[item.type]}</Text>
              </View>
              <View style={styles.accountRight}>
                <Text style={[
                  styles.accountBalance,
                  { color: item.balance.getAmount() < 0 ? colors.expense : colors.textPrimary },
                ]}>
                  {formatCurrency(item.balance.getAmount())}
                </Text>
                <Text style={styles.accountCurrency}>{item.currency}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={() =>
          accounts.length > 0 ? (
            <Text style={styles.longPressHint}>Tieni premuto per eliminare un conto</Text>
          ) : null
        }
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
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
  },
  headerBalance: {
    fontSize: typography.xxxl,
    fontWeight: 'bold',
    color: colors.textInverse,
    marginBottom: spacing.xs,
  },
  headerSub: { fontSize: typography.sm, color: 'rgba(255,255,255,0.7)' },

  addButtonContainer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    ...shadow.md,
  },
  addButtonText: { color: colors.textInverse, fontSize: typography.md, fontWeight: '700' },

  sectionHeader: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  sectionTitle: { fontSize: typography.lg, fontWeight: '700', color: colors.textPrimary },

  listContent: { paddingBottom: spacing.xxxl },

  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    ...shadow.sm,
  },
  accountIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  accountInfo: { flex: 1 },
  accountName: { fontSize: typography.md, fontWeight: '600', color: colors.textPrimary, marginBottom: 2 },
  accountType: { fontSize: typography.sm, color: colors.textSecondary },
  accountRight: { alignItems: 'flex-end' },
  accountBalance: { fontSize: typography.md, fontWeight: '700' },
  accountCurrency: { fontSize: typography.xs, color: colors.textTertiary, marginTop: 2 },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: { fontSize: typography.lg, color: colors.textSecondary, marginBottom: spacing.sm },
  emptySubtitle: { fontSize: typography.base, color: colors.textTertiary, textAlign: 'center' },

  longPressHint: {
    textAlign: 'center',
    fontSize: typography.xs,
    color: colors.textTertiary,
    paddingVertical: spacing.md,
    paddingBottom: spacing.xl,
  },
});
