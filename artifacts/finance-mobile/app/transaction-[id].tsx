import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useServices } from '@/context/ServiceContext';
import { Transaction } from '@/domain/Transaction';
import { Account } from '@/domain/Account';
import { useColors } from '@/hooks/useColors';
import { formatCents } from '@/domain/Money';
import { getCategoryLabel } from '@/domain/Category';

const fmt = formatCents;
const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat('it-IT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso));

export default function TransactionDetailScreen() {
  const colors = useColors();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { transactionRepository, accountRepository } = useServices();

  const [transaction, setTransaction] = React.useState<Transaction | null>(null);
  const [account, setAccount] = React.useState<Account | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!id) return;
    (async () => {
      const tx = await transactionRepository.getById(id);
      setTransaction(tx);
      if (tx) {
        const acc = await accountRepository.getById(tx.accountId);
        setAccount(acc);
      }
      setLoading(false);
    })();
  }, [id, transactionRepository, accountRepository]);

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert('Elimina', 'Eliminare questa transazione?', [
      { text: 'Annulla', style: 'cancel' },
      {
        text: 'Elimina', style: 'destructive',
        onPress: async () => {
          await transactionRepository.delete(id!);
          router.back();
        },
      },
    ]);
  };

  const s = makeStyles(colors);

  if (loading) return <View style={[s.container, s.centered]}><ActivityIndicator size="large" color={colors.primary} /></View>;
  if (!transaction) return <View style={[s.container, s.centered]}><Text style={{ color: colors.mutedForeground }}>Transazione non trovata</Text></View>;

  const isIncome = transaction.type === 'income';
  const accentColor = isIncome ? colors.income : colors.expense;
  const accentBg = isIncome ? colors.incomeLight : colors.destructiveLight;

  return (
    <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Hero */}
      <View style={[s.hero, { backgroundColor: accentBg }]}>
        <View style={[s.heroDot, { backgroundColor: accentColor }]}>
          <Feather name={isIncome ? 'arrow-up' : 'arrow-down'} size={28} color="#fff" />
        </View>
        <Text style={[s.heroAmount, { color: accentColor }]}>
          {isIncome ? '+' : '-'}{fmt(Math.abs(transaction.amount.getAmountInCents()))}
        </Text>
        <Text style={s.heroType}>{isIncome ? 'Entrata' : 'Spesa'}</Text>
      </View>

      {/* Detail card */}
      <View style={s.card}>
        <DetailRow label="Descrizione" value={transaction.description ?? '—'} colors={colors} />
        <DetailRow label="Data" value={fmtDate(transaction.date)} colors={colors} />
        <DetailRow label="Conto" value={account?.name ?? transaction.accountId} colors={colors} />
        <DetailRow label="Categoria" value={getCategoryLabel(transaction.categoryId)} last colors={colors} />
      </View>

      {/* Meta */}
      <View style={s.metaCard}>
        <Text style={s.metaText}>ID: {transaction.id}</Text>
        <Text style={s.metaText}>Creato: {new Intl.DateTimeFormat('it-IT').format(new Date(transaction.createdAt))}</Text>
      </View>

      {/* Delete */}
      <TouchableOpacity style={s.deleteBtn} onPress={handleDelete}>
        <Feather name="trash-2" size={16} color={colors.expense} />
        <Text style={[s.deleteBtnText, { color: colors.expense }]}>Elimina transazione</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function DetailRow({ label, value, last, colors }: { label: string; value: string; last?: boolean; colors: any }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border }}>
      <Text style={{ fontSize: 14, color: colors.mutedForeground }}>{label}</Text>
      <Text style={{ fontSize: 14, color: colors.text, fontWeight: '500', flex: 1, textAlign: 'right' }} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const makeStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    centered: { justifyContent: 'center', alignItems: 'center' },
    hero: { alignItems: 'center', paddingVertical: 40 },
    heroDot: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    heroAmount: { fontSize: 40, fontWeight: '700' as const, marginBottom: 4 },
    heroType: { fontSize: 15, color: '#6B7280' },
    card: {
      backgroundColor: colors.card, marginHorizontal: 20, marginTop: 24, borderRadius: 14,
      shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    },
    metaCard: {
      backgroundColor: colors.secondary, marginHorizontal: 20, marginTop: 12,
      borderRadius: 10, padding: 12, borderWidth: 1, borderColor: colors.border,
    },
    metaText: { fontSize: 11, color: colors.mutedForeground, marginBottom: 2 },
    deleteBtn: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      margin: 20, gap: 8, padding: 14, borderRadius: 12,
      backgroundColor: colors.destructiveLight, borderWidth: 1, borderColor: colors.expense,
    },
    deleteBtnText: { fontSize: 14, fontWeight: '600' as const },
  });
