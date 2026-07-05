import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useServices } from '../context/ServiceContext';
import { Transaction } from '../domain/Transaction';
import { AccountState } from '../domain/Account';
import { colors, spacing, radius, typography, shadow } from '../theme';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'TransactionDetail'>;

const TEST_USER_ID = 'test-user-123';

export default function TransactionDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<Props['route']>();
  const { transactionRepository, accountRepository } = useServices();

  const { transactionId } = route.params;

  const [transaction, setTransaction] = React.useState<Transaction | null>(null);
  const [account, setAccount] = React.useState<AccountState | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const load = async () => {
      try {
        const tx = await transactionRepository.getById(transactionId, TEST_USER_ID);
        setTransaction(tx);
        if (tx) {
          const acc = await accountRepository.getById(tx.accountId);
          setAccount(acc);
        }
      } catch (err) {
        console.error('TransactionDetail load error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [transactionId, transactionRepository, accountRepository]);

  const handleDelete = () => {
    Alert.alert(
      'Elimina transazione',
      'Sei sicuro di voler eliminare questa transazione?',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Elimina',
          style: 'destructive',
          onPress: async () => {
            await transactionRepository.delete(transactionId, TEST_USER_ID);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount);

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat('it-IT', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(date));

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!transaction) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFound}>Transazione non trovata</Text>
      </View>
    );
  }

  const isIncome = transaction.type === 'income';
  const accentColor = isIncome ? colors.income : colors.expense;
  const accentBg = isIncome ? colors.incomeLight : colors.expenseLight;

  return (
    <ScrollView style={styles.container}>
      {/* Hero amount */}
      <View style={[styles.hero, { backgroundColor: accentBg }]}>
        <View style={[styles.heroDot, { backgroundColor: accentColor }]}>
          <Text style={styles.heroDotText}>{isIncome ? '↑' : '↓'}</Text>
        </View>
        <Text style={[styles.heroAmount, { color: accentColor }]}>
          {isIncome ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount.getAmount()))}
        </Text>
        <Text style={styles.heroType}>{isIncome ? 'Entrata' : 'Spesa'}</Text>
      </View>

      <View style={styles.card}>
        <DetailRow label="Descrizione" value={transaction.description ?? '—'} />
        <DetailRow label="Data" value={formatDate(transaction.date)} />
        <DetailRow label="Conto" value={account?.name ?? transaction.accountId} />
        <DetailRow label="Categoria" value={transaction.categoryId ?? 'Nessuna'} last />
      </View>

      <View style={styles.metaCard}>
        <Text style={styles.metaText}>ID: {transaction.id}</Text>
        <Text style={styles.metaText}>
          Creato: {new Intl.DateTimeFormat('it-IT').format(new Date(transaction.createdAt))}
        </Text>
        <Text style={styles.metaText}>
          Aggiornato: {new Intl.DateTimeFormat('it-IT').format(new Date(transaction.updatedAt))}
        </Text>
      </View>

      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteButtonText}>Elimina transazione</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function DetailRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.detailRow, !last && styles.detailRowBorder]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  notFound: { fontSize: typography.lg, color: colors.textSecondary },

  hero: {
    alignItems: 'center',
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xxxl,
  },
  heroDot: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  heroDotText: { fontSize: 26, color: colors.textInverse, fontWeight: 'bold' },
  heroAmount: { fontSize: typography.display, fontWeight: 'bold', marginBottom: spacing.xs },
  heroType: { fontSize: typography.md, color: colors.textSecondary },

  card: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
    borderRadius: radius.lg,
    ...shadow.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  detailRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  detailLabel: { fontSize: typography.sm, color: colors.textSecondary },
  detailValue: { fontSize: typography.base, color: colors.textPrimary, fontWeight: '500', flex: 1, textAlign: 'right' },

  metaCard: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  metaText: { fontSize: typography.xs, color: colors.textTertiary, marginBottom: 2 },

  deleteButton: {
    margin: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.expenseLight,
    borderWidth: 1,
    borderColor: colors.expense,
    alignItems: 'center',
  },
  deleteButtonText: { color: colors.expense, fontSize: typography.base, fontWeight: '600' },
});
